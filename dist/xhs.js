/* 小红书小工具容器桥接 + Web Audio 合成音效 + 3:4 诊断战报渲染 (ES2017 / Chrome 61) */
(function (global) {
  'use strict';

  var cachedBuildVersion = -1;
  var memoryStore = {};
  var audioCtx = null;
  var soundEnabled = true;

  function getMiniTool() {
    return global.xhs && global.xhs.miniTool ? global.xhs.miniTool : null;
  }

  function readBuildVersionFrom(opts) {
    var env = opts && opts.miniToolEnv;
    return Number(env && env.buildVersion) || 0;
  }

  async function getBuildVersion() {
    if (cachedBuildVersion >= 0) return cachedBuildVersion;
    var xhs = global.xhs;
    var syncVer = readBuildVersionFrom(xhs && xhs.launchOptions);
    if (syncVer > 0) {
      cachedBuildVersion = syncVer;
      return syncVer;
    }
    var mt = getMiniTool();
    if (!mt || typeof mt.getLaunchOptions !== 'function') {
      cachedBuildVersion = 0;
      return 0;
    }
    try {
      var opts = await mt.getLaunchOptions();
      cachedBuildVersion = readBuildVersionFrom(opts);
      return cachedBuildVersion;
    } catch (err) {
      cachedBuildVersion = 0;
      return 0;
    }
  }

  function isClientAtLeast(buildVersion, minVer) {
    return Math.floor((Number(buildVersion) || 0) / 1000) >= minVer;
  }

  async function applyWindowAvoidance() {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.getWindowInfo !== 'function' || !isClientAtLeast(ver, 9490)) {
      return null;
    }
    try {
      var info = await mt.getWindowInfo();
      var safeTop = (info && info.safeArea && info.safeArea.top) || 0;
      var menuButtons = (info && info.menuButtons) || {};
      var capsule = menuButtons.capsule;
      var rects = [];
      if (capsule && capsule.width > 0 && capsule.height > 0) {
        rects.push(capsule);
      } else {
        ['back', 'me', 'share'].forEach(function (k) {
          var r = menuButtons[k];
          if (r && r.width > 0 && r.height > 0) rects.push(r);
        });
      }
      var top = safeTop;
      for (var i = 0; i < rects.length; i += 1) {
        if (rects[i].bottom > top) top = rects[i].bottom;
      }
      if (top > 0) {
        document.documentElement.style.setProperty('--content-top', (top + 6) + 'px');
      }
      return info;
    } catch (err) {
      return null;
    }
  }

  // 严格使用官方 Storage (9.46+)，低版本或外部预览降级为内存，不读写浏览器存储
  async function setLocalData(key, value) {
    memoryStore[key] = value;
    var serialized;
    try {
      serialized = JSON.stringify(value);
    } catch (err) {
      return false;
    }
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.setStorage !== 'function' || !isClientAtLeast(ver, 9460)) {
      return false;
    }
    try {
      var res = await mt.setStorage({ key: key, data: serialized });
      return !!(res && res.errMsg === 'setStorage:ok');
    } catch (err) {
      return false;
    }
  }

  async function getLocalData(key, fallback) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.getStorage !== 'function' || !isClientAtLeast(ver, 9460)) {
      return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : fallback;
    }
    try {
      var res = await mt.getStorage({ key: key });
      if (!res || res.data === null || typeof res.data === 'undefined') {
        return fallback;
      }
      return JSON.parse(res.data);
    } catch (err) {
      return fallback;
    }
  }

  async function setKeepScreenOn(enabled) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.setKeepScreenOn !== 'function' || !isClientAtLeast(ver, 9550)) return;
    try {
      await mt.setKeepScreenOn({ keepScreenOn: !!enabled });
    } catch (err) { /* ignore unsupported */ }
  }

  async function setCloseRetention(enabled) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.setCloseRetentionEnabled !== 'function' || !isClientAtLeast(ver, 9533)) return;
    try {
      await mt.setCloseRetentionEnabled({ enabled: !!enabled });
    } catch (err) { /* ignore unsupported */ }
  }

  function vibrate(type) {
    var mt = getMiniTool();
    if (!mt || typeof mt.vibrateShort !== 'function') return;
    try {
      mt.vibrateShort({ type: type || 'light' });
    } catch (err) { /* optional haptic */ }
  }

  async function detectCapabilities() {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    return {
      inContainer: !!mt,
      canComment: !!(mt && typeof mt.interactionOpenApi === 'function' && isClientAtLeast(ver, 9490)),
      canPostNote: !!(mt && typeof mt.postNote === 'function'),
      canSaveAlbum: !!(mt && typeof mt.saveImageToPhotosAlbum === 'function'),
      canShare: !!(mt && typeof mt.share === 'function' && isClientAtLeast(ver, 9530)),
      canRank: !!(mt && typeof mt.submitScore === 'function' && typeof mt.getRankList === 'function' && isClientAtLeast(ver, 9510)),
      canReward: !!(mt && typeof mt.rewardAuthor === 'function' && isClientAtLeast(ver, 9533))
    };
  }

  async function toTempFile(dataUrl) {
    var mt = getMiniTool();
    if (!mt || typeof mt.writeTempFile !== 'function') return null;
    var res = await mt.writeTempFile({ data: dataUrl });
    return res && res.filePath ? res.filePath : null;
  }

  async function postCommentWithImage(dataUrl, content, snapshot) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.interactionOpenApi !== 'function' || !isClientAtLeast(ver, 9490)) {
      return { ok: false, reason: '请在小红书 App 内打开以带图发评论' };
    }
    try {
      var filePath = await toTempFile(dataUrl);
      if (!filePath) return { ok: false, reason: '生成战报临时图失败' };
      var payload = {
        action: 'post_comment',
        content: content,
        media_bean: [{ media_type: 'image', cover_image_url: filePath }]
      };
      if (snapshot) {
        var str = JSON.stringify(snapshot);
        if (str.length < 1800) payload.miniToolSnapshotInfo = str;
      }
      await mt.interactionOpenApi({ payload: payload, saveToAlbum: true });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: (err && err.errMsg) || '唤起评论区失败' };
    }
  }

  async function postNoteWithImage(dataUrl, title, content) {
    var mt = getMiniTool();
    if (!mt || typeof mt.postNote !== 'function') {
      return { ok: false, reason: '请在小红书 App 内打开以发布战报笔记' };
    }
    try {
      var filePath = await toTempFile(dataUrl);
      var url = filePath || dataUrl;
      await mt.postNote({
        title: title.slice(0, 20),
        content: content.slice(0, 1000),
        pageType: 'photo_publish',
        mediaInfo: { image_resources: [{ url: url }] }
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: (err && err.errMsg) || '唤起发布页失败' };
    }
  }

  async function savePosterToAlbum(dataUrl) {
    var mt = getMiniTool();
    if (!mt || typeof mt.saveImageToPhotosAlbum !== 'function') {
      return { ok: false, reason: '当前为预览模式，请直接截图或在小红书内保存' };
    }
    try {
      var filePath = await toTempFile(dataUrl);
      await mt.saveImageToPhotosAlbum({ filePath: filePath || dataUrl });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: (err && err.errMsg) || '保存相册失败' };
    }
  }

  async function sharePosterImage(dataUrl) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.share !== 'function' || !isClientAtLeast(ver, 9530)) {
      return { ok: false, reason: '请在小红书 App 全屏模式下使用分享' };
    }
    try {
      var filePath = await toTempFile(dataUrl);
      await mt.share({ type: 'image', image_resource: filePath || dataUrl });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: (err && err.errMsg) || '暂无法拉起分享' };
    }
  }

  async function submitRankScore(score) {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.submitScore !== 'function' || !isClientAtLeast(ver, 9510)) return null;
    var safeScore = Math.max(0, Math.min(1000000, Math.round(score)));
    try {
      return await mt.submitScore({ board: 1, score: safeScore });
    } catch (err) {
      return null;
    }
  }

  async function fetchRankList() {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.getRankList !== 'function' || !isClientAtLeast(ver, 9510)) {
      return { ok: false, list: [] };
    }
    try {
      var res = await mt.getRankList({ board: 1, period: 'day' });
      return { ok: true, list: (res && res.data) || [] };
    } catch (err) {
      return { ok: false, list: [] };
    }
  }

  async function rewardAuthor() {
    var mt = getMiniTool();
    var ver = await getBuildVersion();
    if (!mt || typeof mt.rewardAuthor !== 'function' || !isClientAtLeast(ver, 9533)) {
      return { ok: false, reason: '当前版本暂不支持赞赏' };
    }
    try {
      await mt.rewardAuthor();
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: (err && err.errMsg) || '赞赏未完成' };
    }
  }

  // ===== 纯 Web Audio 合成音效 =====
  function ensureAudio() {
    if (!soundEnabled) return null;
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try { audioCtx = new Ctx(); } catch (err) { return null; }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, delay) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var start = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume || 0.14, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  var SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];

  var sfx = {
    setEnabled: function (v) { soundEnabled = !!v; },
    isEnabled: function () { return soundEnabled; },
    partial: function () {
      playTone(659.25, 0.1, 'triangle', 0.14, 0);
      playTone(880, 0.12, 'sine', 0.1, 0.03);
    },
    hit: function (combo) {
      var idx = Math.min(SCALE.length - 1, Math.max(0, (combo || 1) - 1));
      playTone(SCALE[idx], 0.16, 'triangle', 0.18, 0);
      playTone(SCALE[idx] * 1.5, 0.18, 'sine', 0.11, 0.04);
    },
    bossClear: function () {
      playTone(523.25, 0.14, 'triangle', 0.16, 0);
      playTone(659.25, 0.14, 'triangle', 0.16, 0.07);
      playTone(783.99, 0.14, 'triangle', 0.16, 0.14);
      playTone(1046.5, 0.28, 'triangle', 0.2, 0.21);
    },
    curse: function () {
      playTone(260, 0.22, 'sawtooth', 0.1, 0);
      playTone(195, 0.28, 'sawtooth', 0.11, 0.12);
    },
    miss: function () {
      playTone(190, 0.14, 'sawtooth', 0.11, 0);
      playTone(135, 0.18, 'sawtooth', 0.1, 0.07);
    },
    pick: function () {
      playTone(523.25, 0.12, 'triangle', 0.14, 0);
      playTone(659.25, 0.12, 'triangle', 0.14, 0.06);
      playTone(783.99, 0.2, 'triangle', 0.16, 0.12);
    },
    skill: function () {
      playTone(880, 0.14, 'sine', 0.12, 0);
      playTone(1318.5, 0.22, 'sine', 0.12, 0.06);
    },
    tick: function () {
      playTone(660, 0.05, 'square', 0.04, 0);
    },
    over: function () {
      playTone(392, 0.18, 'triangle', 0.14, 0);
      playTone(329.63, 0.18, 'triangle', 0.14, 0.13);
      playTone(261.63, 0.34, 'triangle', 0.15, 0.26);
    }
  };

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderPoster(canvas, boardCanvas, info) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width;
    var H = canvas.height;

    ctx.fillStyle = '#FFF7EE';
    ctx.fillRect(0, 0, W, H);

    roundRectPath(ctx, 26, 22, W - 52, 88, 22);
    ctx.fillStyle = '#FF2442';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('这图不对劲 · 视力诊断书', 46, 62);

    ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillStyle = '#FFE5EA';
    ctx.fillText(info.diffLabel + ' · 第 ' + info.level + ' 关 ｜ ' + info.score + '分 ｜ 种子 #' + info.seedCode, 46, 94);

    roundRectPath(ctx, 26, 124, W - 52, 70, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    ctx.fillStyle = '#1E1B2E';
    ctx.font = '900 23px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText('评级：' + info.grade + '（背负 ' + info.curseCount + ' 道诅咒）', 46, 158);

    ctx.fillStyle = '#5A546E';
    ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(info.roast.slice(0, 29), 46, 184);

    var boxSize = 440;
    var bx = Math.floor((W - boxSize) / 2);
    var by = 210;
    roundRectPath(ctx, bx - 6, by - 6, boxSize + 12, boxSize + 12, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    if (boardCanvas) {
      ctx.save();
      roundRectPath(ctx, bx, by, boxSize, boxSize, 16);
      ctx.clip();
      ctx.drawImage(boardCanvas, bx, by, boxSize, boxSize);
      ctx.restore();
    }

    roundRectPath(ctx, 26, 674, W - 52, 100, 20);
    ctx.fillStyle = '#1E1B2E';
    ctx.fill();

    ctx.fillStyle = '#FFB020';
    ctx.font = '900 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    var footerMain = info.revealed ? '👆 异常答案已用红圈标出！你刚才看到了吗？' : '🆘 还有未找到的异常！评论区大神帮我圈出来';
    ctx.fillText(footerMain, W / 2, 716);

    ctx.fillStyle = '#E6E2F0';
    ctx.font = '700 15.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    var tagLine = info.curseNames.length
      ? ('身背诅咒：' + info.curseNames.slice(0, 3).join(' · '))
      : (info.buffNames.length ? ('护眼词条：' + info.buffNames.slice(0, 3).join(' · ')) : '点击笔记下方「用一用」挑战你的火眼金睛');
    ctx.fillText(tagLine.slice(0, 34), W / 2, 750);

    ctx.textAlign = 'left';
    return canvas.toDataURL('image/png');
  }

  global.XHSBridge = {
    applyWindowAvoidance: applyWindowAvoidance,
    setLocalData: setLocalData,
    getLocalData: getLocalData,
    setKeepScreenOn: setKeepScreenOn,
    setCloseRetention: setCloseRetention,
    vibrate: vibrate,
    detectCapabilities: detectCapabilities,
    postCommentWithImage: postCommentWithImage,
    postNoteWithImage: postNoteWithImage,
    savePosterToAlbum: savePosterToAlbum,
    sharePosterImage: sharePosterImage,
    submitRankScore: submitRankScore,
    fetchRankList: fetchRankList,
    rewardAuthor: rewardAuthor,
    sfx: sfx,
    renderPoster: renderPoster
  };
}(window));
