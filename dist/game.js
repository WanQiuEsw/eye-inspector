/* 《这图不对劲 v2》难度分层 + 6大玩法防重复 + 必选诅咒肉鸽 + Trauma手感引擎 (ES2017 / Chrome 61) */
(function (global) {
  'use strict';

  // ===== 1. 难度配置（真机试玩校准：前几关顺滑爽过，中后期逐步拉高紧张感） =====
  var DIFFICULTIES = {
    easy: {
      id: 'easy', label: '休闲摸鱼', scoreMult: 0.8,
      startTime: 26, maxTime: 34, clearBase: 4.5, clearDecay: 0.08, clearMin: 2.8,
      subTargetTime: 2.5, wrongPenalty: 1.5, curseEvery: 6, buffEvery: 3,
      startGrid: 3, decoyFrom: 8, multiFrom: 6, colorFloor: 16
    },
    normal: {
      id: 'normal', label: '标准质检', scoreMult: 1.0,
      startTime: 22, maxTime: 30, clearBase: 3.6, clearDecay: 0.08, clearMin: 2.2,
      subTargetTime: 2.0, wrongPenalty: 2.5, curseEvery: 5, buffEvery: 3,
      startGrid: 3, decoyFrom: 6, multiFrom: 5, colorFloor: 13
    },
    hell: {
      id: 'hell', label: '炼狱散光', scoreMult: 1.6,
      startTime: 16, maxTime: 24, clearBase: 2.6, clearDecay: 0.08, clearMin: 1.6,
      subTargetTime: 1.5, wrongPenalty: 3.5, curseEvery: 3, buffEvery: 3,
      startGrid: 4, decoyFrom: 3, multiFrom: 3, colorFloor: 10
    }
  };

  // ===== 2. 6 大玩法模式（矩阵伪人 + 左右双图找不同 + 魔鬼色感 + 错字词海 + 奶茶 + 团子） =====
  var MODES = {
    cat: { id: 'cat', name: '喵星伪人', layout: 'grid' },
    spot: { id: 'spot', name: '双图找不同', layout: 'twin' },
    word: { id: 'word', name: '摸鱼错字', layout: 'grid' },
    color: { id: 'color', name: '魔鬼色感', layout: 'grid' },
    boba: { id: 'boba', name: '奶茶质检', layout: 'grid' },
    ghost: { id: 'ghost', name: '深夜团子', layout: 'grid' }
  };

  var MODE_ORDER = ['cat', 'spot', 'word', 'color', 'boba', 'ghost'];

  var WORD_PAIRS = [
    ['摸鱼', '模鱼'], ['暴富', '暴负'], ['已读', '已毒'], ['下班', '下斑'],
    ['加薪', '加辛'], ['早睡', '早税'], ['好运', '好晕'], ['放假', '放价'],
    ['发财', '发才'], ['躺平', '躺苹'], ['带薪', '带辛'], ['升职', '升织'],
    ['上岸', '上炭'], ['干饭', '干反'], ['有钱', '有浅'], ['开心', '开必'],
    ['真香', '真查'], ['周日', '周曰'], ['猫猫', '锚锚'], ['奶茶', '奶荼'],
    ['加班', '加斑'], ['不卷', '不券'], ['打卡', '打卞'], ['准点', '准占'],
    ['稳住', '稳往'], ['摆烂', '摆兰'], ['冲鸭', '中鸭'], ['绝了', '绝孑'],
    ['内耗', '内毛'], ['离谱', '离普'], ['上头', '上斗'], ['爆单', '爆军']
  ];

  var CAT_PALETTES = [
    { fur: '#FFD79B', ear: '#FF9E9E', bg: '#FFF4E0' },
    { fur: '#E8E3F5', ear: '#F7A8C4', bg: '#F4F1FC' },
    { fur: '#F7C9B6', ear: '#FF8A80', bg: '#FFF0EA' },
    { fur: '#CDECE0', ear: '#FF9EAA', bg: '#ECF9F3' },
    { fur: '#FFE4A3', ear: '#FFA6C1', bg: '#FFF9E6' }
  ];

  var BOBA_PALETTES = [
    { tea: '#E6B88A', lid: '#FF8BA7', straw: '#FF2442', bg: '#FFF2E8' },
    { tea: '#B9DFC4', lid: '#6EC89B', straw: '#1E1B2E', bg: '#EEFAF2' },
    { tea: '#F6C8D6', lid: '#FF7096', straw: '#FFB020', bg: '#FFF0F5' },
    { tea: '#D7C4F3', lid: '#9B72F2', straw: '#FF5C8A', bg: '#F4EEFF' }
  ];

  var GHOST_PALETTES = [
    { body: '#FFFFFF', cheek: '#FF9EAA', bg: '#EEF2FF' },
    { body: '#FFF3C4', cheek: '#FF8A65', bg: '#FFF8E1' },
    { body: '#DCFCE7', cheek: '#FF8FAB', bg: '#ECFDF5' }
  ];

  var CODEX_LIST = [
    { id: 'cat_smirk', icon: '😼', name: '邪魅一笑猫', desc: '大家都在卖萌，只有它在偷偷冷笑' },
    { id: 'cat_sideeye', icon: '😒', name: '斜眼心虚猫', desc: '眼珠往旁边偷瞄，明显有鬼' },
    { id: 'cat_third_eye', icon: '👁️', name: '三眼伪猫', desc: '额头悄悄多长了一只眼' },
    { id: 'cat_ear_flip', icon: '😈', name: '折耳破绽猫', desc: '左耳突然塌下去，露馅了' },
    { id: 'cat_no_whisker', icon: '🐱', name: '缺须精致猫', desc: '右边胡须被剃光了，极其隐蔽！' },
    { id: 'cat_alive_wink', icon: '😉', name: '偷动眨眼伪人', desc: '静止时一模一样，隔两秒偷偷眨眼' },
    { id: 'spot_color', icon: '🎨', name: '双图变色块', desc: '上下对照图里悄悄换了马甲色' },
    { id: 'spot_shape', icon: '🔷', name: '双图偷换形', desc: '对照图里一个图形被掉包了' },
    { id: 'spot_missing', icon: '🕳️', name: '双图凭空消失', desc: '对照图里少了一个细节装饰点' },
    { id: 'spot_flip', icon: '🔄', name: '双图反转箭', desc: '方向悄悄转了 180 度，专治粗心' },
    { id: 'word_typo', icon: '📝', name: '混子错别字', desc: '一字之差，摸鱼变模鱼，暴富变暴负' },
    { id: 'word_tilt', icon: '📐', name: '微斜伪便利贴', desc: '字形相近还伴随胶带变色' },
    { id: 'word_alive_shiver', icon: '🫣', name: '心虚发抖字', desc: '字一模一样，但隔两秒心虚发抖' },
    { id: 'color_tint', icon: '🌈', name: '魔鬼微色差', desc: '马卡龙色块里藏着一点点色阶偏移' },
    { id: 'boba_straw', icon: '🥤', name: '反插吸管杯', desc: '别人吸管朝右，它偏偏朝左插' },
    { id: 'boba_sweat', icon: '😅', name: '冷汗心虚杯', desc: '杯身小表情挂着一滴冷汗' },
    { id: 'boba_pearls', icon: '🧋', name: '偷工减料杯', desc: '珍珠少放了三颗，质检严查！' },
    { id: 'boba_alive_hop', icon: '🫧', name: '蹦迪珍珠杯', desc: '静止完美伪装，珍珠会偷偷上浮' },
    { id: 'ghost_halo', icon: '😇', name: '丢光环团子', desc: '头顶少了个金光环' },
    { id: 'ghost_alive_blink', icon: '👻', name: '红眼偷瞄灵', desc: '隔两秒突然红眼瞪你一下！' }
  ];

  // 正面护眼/构筑词条（第 3、6、9... 关三选一）
  var BUFF_POOL = [
    { id: 'gold_eye', icon: '👁️', name: '钛合金狗眼', rarity: 'buff', label: '护眼', desc: '每关前 2.2 秒，有 1 个异常所在行微泛金光' },
    { id: 'coffee', icon: '☕', name: '续命冰美式', rarity: 'buff', label: '护眼', desc: '立即 +5 秒，后续每过 1 关额外 +0.8 秒' },
    { id: 'cleaner', icon: '🧹', name: '强迫症清理', rarity: 'buff', label: '护眼', desc: '矩阵关自动打叉排除 20% 干扰格' },
    { id: 'shield', icon: '🛡️', name: '防手抖护盾', rarity: 'buff', label: '护眼', desc: '每关免疫首次点错（不扣时间不断连击）' },
    { id: 'freeze_pack', icon: '❄️', name: '摸鱼暂停键', rarity: 'buff', label: '道具', desc: '立即获得 2 次【冻结时间 5 秒】技能' },
    { id: 'hint_pack', icon: '🔍', name: '高倍放大镜', rarity: 'buff', label: '道具', desc: '立即获得 2 次【缩小范围】技能' },
    { id: 'combo_king', icon: '🔥', name: '连击狂魔', rarity: 'rare', label: '稀有', desc: '连击得分加成翻倍，越顺手越爆分' },
    { id: 'clutch', icon: '⚡', name: '绝境续命', rarity: 'rare', label: '稀有', desc: '剩余 < 4.5 秒过关，额外 +4.5 秒与 +280 分' },
    { id: 'speed_crit', icon: '🚀', name: '三秒神眼', rarity: 'rare', label: '稀有', desc: '3 秒内过关触发【神速暴击】得分 ×1.5' }
  ];

  // 强制诅咒池（每过 Boss 节点必选 1 道！兼顾戏剧感与真机可玩性）
  var CURSE_POOL = [
    { id: 'curse_flashlight', icon: '🔦', name: '深夜手电筒', multAdd: 0.5, desc: '棋盘变暗，移动手指即可照亮大范围区域！总分 +0.5x' },
    { id: 'curse_sway', icon: '🌀', name: '晕头转向', multAdd: 0.4, desc: '所有图案持续轻晃微旋，增加干扰感！总分 +0.4x' },
    { id: 'curse_decoy', icon: '🎭', name: '花里胡哨干扰', multAdd: 0.5, desc: '正常格子混入随机配色与微倾角干扰！总分 +0.5x' },
    { id: 'curse_haste', icon: '⏳', name: '沙漏加速', multAdd: 0.5, desc: '倒计时流速加快 18%，节奏更紧凑！总分 +0.5x' },
    { id: 'curse_harsh', icon: '💣', name: '高压严审', multAdd: 0.6, desc: '点错额外多扣 1.5 秒且触发震屏！总分 +0.6x' },
    { id: 'curse_alive', icon: '👁️‍🗨️', name: '伪人觉醒', multAdd: 0.4, desc: '动态偷动伪人更常出没，盯紧屏幕！总分 +0.4x' }
  ];

  // ===== 3. 确定性 PRNG 与防重复洗牌袋（遵循 procedural-gen 规范） =====
  function createRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashSeed(baseSeed, salt) {
    var h = (baseSeed ^ (salt * 2654435761)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function pickRand(arr, rng) {
    return arr[Math.floor(rng() * arr.length) % arr.length];
  }

  function shuffleCopy(arr, rng) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // 锯齿节奏：第 1 关教学，第 2 关双图找不同惊喜，随后洗牌袋永不连续重复同一模式
  function pickModeForLevel(level, runSeed) {
    if (level === 1) return 'cat';
    if (level === 2) return 'spot';
    if (level === 3) return 'word';
    var bagIndex = Math.floor((level - 4) / MODE_ORDER.length);
    var posInBag = (level - 4) % MODE_ORDER.length;
    var bagRng = createRng(hashSeed(runSeed, 900 + bagIndex));
    var bag = shuffleCopy(MODE_ORDER, bagRng);
    // 整袋统一做跨袋去重规范化，确保同袋内每个 posInBag 看到一致的洗牌结果
    var prevMode = bagIndex === 0
      ? 'word'
      : shuffleCopy(MODE_ORDER, createRng(hashSeed(runSeed, 900 + bagIndex - 1)))[MODE_ORDER.length - 1];
    if (bag[0] === prevMode) {
      var swap = bag[0];
      bag[0] = bag[1];
      bag[1] = swap;
    }
    return bag[posInBag];
  }

  function getGridSize(level, diffId) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    if (cfg.id === 'easy') {
      if (level <= 3) return 3;
      if (level <= 7) return 4;
      if (level <= 12) return 5;
      return 6;
    }
    if (cfg.startGrid === 4) {
      if (level <= 2) return 4;
      if (level <= 5) return 5;
      if (level <= 9) return 6;
      return 7;
    }
    if (level <= 2) return 3;
    if (level <= 5) return 4;
    if (level <= 9) return 5;
    if (level <= 14) return 6;
    return 7;
  }

  function isBossLevel(level, diffId) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    return level > 0 && level % cfg.curseEvery === 0;
  }

  function shouldOfferBuff(level, diffId) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    return level > 0 && level % cfg.buffEvery === 0;
  }

  function generateLevel(level, diffId, buffs, curses, runSeed) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    var seed = runSeed || 1337;
    var rng = createRng(hashSeed(seed, level * 97 + 13));
    var modeId = pickModeForLevel(level, seed);
    var mode = MODES[modeId];
    var boss = isBossLevel(level, diffId);
    var hasCurseDecoy = !!(curses && curses.indexOf('curse_decoy') !== -1);
    var hasCurseAlive = !!(curses && curses.indexOf('curse_alive') !== -1);
    var useDecoys = level >= cfg.decoyFrom || hasCurseDecoy;

    // 多目标按难度门槛渐进开放，避免休闲模式前期就被多目标卡死
    var targetCount = 1;
    if (level >= cfg.multiFrom) {
      if (boss) targetCount = level >= 15 ? 3 : 2;
      else if (level >= cfg.multiFrom + 4 && rng() < 0.4) targetCount = 2;
      else if (level >= 16) targetCount = 3;
    }

    if (mode.layout === 'twin') {
      // 双图找不同模式（上下两块对照画板，每块 cols x rows）
      var cols = level <= 4 ? 3 : (level <= 10 ? 4 : 5);
      var rows = level <= 7 ? 2 : 3;
      var halfTotal = cols * rows;
      var diffCount = Math.min(targetCount, Math.max(1, halfTotal - 2));
      if (level >= cfg.multiFrom + 2 && diffCount < 2) diffCount = 2;
      if (level >= 14) diffCount = 3;

      var allIdx = [];
      for (var ti = 0; ti < halfTotal; ti += 1) allIdx.push(ti);
      var oddIndices = shuffleCopy(allIdx, rng).slice(0, diffCount).sort(function (a, b) { return a - b; });
      var oddMap = {};
      var diffKinds = ['spot_color', 'spot_shape', 'spot_missing', 'spot_flip'];
      var items = [];
      var shapes = ['circle', 'square', 'triangle', 'star', 'heart', 'arrow'];
      var palette = ['#FF6B81', '#FFB020', '#16B877', '#38BDF8', '#9B72F2', '#FF8A65'];
      for (var k = 0; k < halfTotal; k += 1) {
        var shape = pickRand(shapes, rng);
        var color = pickRand(palette, rng);
        var rot = Math.floor(rng() * 4);
        var hasDot = rng() < 0.7;
        items.push({ shape: shape, color: color, rot: rot, hasDot: hasDot });
      }

      var primaryAnomaly = 'spot_color';
      oddIndices.forEach(function (idx, pos) {
        var kind = diffKinds[(level + pos + Math.floor(rng() * 4)) % diffKinds.length];
        if (pos === 0) primaryAnomaly = kind;
        var orig = items[idx];
        var alt = Object.assign({}, orig);
        if (kind === 'spot_color') {
          var others = palette.filter(function (c) { return c !== orig.color; });
          alt.color = pickRand(others, rng);
        } else if (kind === 'spot_shape') {
          var oShapes = shapes.filter(function (s) { return s !== orig.shape; });
          alt.shape = pickRand(oShapes, rng);
        } else if (kind === 'spot_missing') {
          alt.hasDot = !orig.hasDot;
        } else {
          alt.shape = 'arrow';
          orig.shape = 'arrow';
          alt.rot = (orig.rot + 2) % 4;
        }
        oddMap[idx] = { kind: kind, alt: alt };
      });

      return {
        level: level,
        boss: boss,
        modeId: modeId,
        layout: 'twin',
        themeName: (boss ? '🚨 BOSS · ' : '') + mode.name,
        mission: '对照上下两图，找出 ' + diffCount + ' 处不同',
        cols: cols,
        rows: rows,
        total: halfTotal,
        oddIndices: oddIndices,
        foundMap: {},
        oddMap: oddMap,
        items: items,
        anomalyId: primaryAnomaly,
        anomalyName: findCodexName(primaryAnomaly),
        isAlive: false,
        eliminated: {},
        payload: {}
      };
    }

    // 矩阵模式（喵星 / 错字 / 魔鬼色感 / 奶茶 / 深夜团子）
    var grid = getGridSize(level, diffId);
    var total = grid * grid;
    var maxTargets = Math.min(targetCount, Math.max(1, Math.floor(total / 5)));
    if (modeId === 'color' && level <= 5) maxTargets = 1;

    var poolIdx = [];
    for (var i = 0; i < total; i += 1) poolIdx.push(i);
    var oddList = shuffleCopy(poolIdx, rng).slice(0, maxTargets).sort(function (a, b) { return a - b; });
    var oddSet = {};
    oddList.forEach(function (idx) { oddSet[idx] = true; });

    var allowAlive = (level >= 4 || hasCurseAlive) && modeId !== 'color';
    var aliveChance = hasCurseAlive ? 0.55 : (boss ? 0.45 : (level >= 6 ? 0.3 : 0.18));
    var useAlive = allowAlive && rng() < aliveChance;

    var anomalyId = '';
    var payload = { useDecoys: useDecoys, cellMeta: [] };

    if (modeId === 'cat') {
      var catTypes = useAlive
        ? ['cat_alive_wink']
        : (level <= 6 ? ['cat_smirk', 'cat_third_eye', 'cat_ear_flip', 'cat_sideeye'] : ['cat_smirk', 'cat_sideeye', 'cat_third_eye', 'cat_ear_flip', 'cat_no_whisker']);
      anomalyId = pickRand(catTypes, rng);
      var basePal = pickRand(CAT_PALETTES, rng);
      payload.palette = basePal;
      for (var ci = 0; ci < total; ci += 1) {
        payload.cellMeta.push({
          palette: useDecoys ? pickRand(CAT_PALETTES, rng) : basePal,
          tilt: useDecoys ? (rng() - 0.5) * 0.1 : 0
        });
      }
    } else if (modeId === 'word') {
      var pair = pickRand(WORD_PAIRS, rng);
      anomalyId = useAlive ? 'word_alive_shiver' : (level >= 6 && rng() < 0.3 ? 'word_tilt' : 'word_typo');
      payload.normalText = pair[0];
      payload.oddText = anomalyId === 'word_alive_shiver' ? pair[0] : pair[1];
      var noteColors = ['#FFF3B0', '#D9F9E6', '#FFE3EC', '#E3EEFF'];
      var baseNote = pickRand(noteColors, rng);
      payload.oddTape = anomalyId === 'word_tilt' ? '#FF2442' : '#FFB020';
      for (var wi = 0; wi < total; wi += 1) {
        payload.cellMeta.push({
          noteColor: useDecoys ? pickRand(noteColors, rng) : baseNote,
          tilt: useDecoys ? (rng() - 0.5) * 0.08 : 0
        });
      }
    } else if (modeId === 'color') {
      anomalyId = 'color_tint';
      var hue = Math.floor(rng() * 360);
      var sat = 58 + Math.floor(rng() * 20);
      var light = 50 + Math.floor(rng() * 14);
      // 手机屏幕清晰可读色差曲线，按难度设保护下限
      var delta = Math.max(cfg.colorFloor, Math.round(25 - level * 0.85 - (diffId === 'hell' ? 3 : 0)));
      var dir = rng() < 0.5 ? 1 : -1;
      payload.normalColor = 'hsl(' + hue + ', ' + sat + '%, ' + light + '%)';
      payload.oddColor = 'hsl(' + ((hue + dir * Math.round(delta * 0.85) + 360) % 360) + ', ' + sat + '%, ' + Math.max(24, Math.min(82, light + dir * delta)) + '%)';
      payload.delta = delta;
    } else if (modeId === 'boba') {
      var bobaTypes = useAlive ? ['boba_alive_hop'] : ['boba_straw', 'boba_sweat', 'boba_pearls'];
      anomalyId = pickRand(bobaTypes, rng);
      var bPal = pickRand(BOBA_PALETTES, rng);
      for (var bi = 0; bi < total; bi += 1) {
        payload.cellMeta.push({
          palette: useDecoys ? pickRand(BOBA_PALETTES, rng) : bPal,
          tilt: useDecoys ? (rng() - 0.5) * 0.1 : 0
        });
      }
    } else {
      anomalyId = useAlive ? 'ghost_alive_blink' : 'ghost_halo';
      var gPal = pickRand(GHOST_PALETTES, rng);
      for (var gi = 0; gi < total; gi += 1) {
        payload.cellMeta.push({
          palette: useDecoys ? pickRand(GHOST_PALETTES, rng) : gPal,
          tilt: useDecoys ? (rng() - 0.5) * 0.12 : 0
        });
      }
    }

    // 强迫症清理词条：绝不误删任何异常目标
    var eliminated = {};
    if (buffs && buffs.indexOf('cleaner') !== -1) {
      var removeTarget = Math.max(1, Math.floor((total - oddList.length) * 0.2));
      var safeCells = [];
      for (var si = 0; si < total; si += 1) {
        if (!oddSet[si]) safeCells.push(si);
      }
      shuffleCopy(safeCells, rng).slice(0, removeTarget).forEach(function (idx) {
        eliminated[idx] = true;
      });
    }

    var missionBase = modeId === 'color'
      ? ('找出 ' + oddList.length + ' 块色号不对的色卡')
      : (useAlive
        ? ('盯紧！有 ' + oddList.length + ' 个在偷偷动')
        : ('找出 ' + oddList.length + ' 个混进来的异常' + (useDecoys ? '（忽略花色干扰）' : '')));

    return {
      level: level,
      boss: boss,
      modeId: modeId,
      layout: 'grid',
      themeName: (boss ? '🚨 BOSS · ' : '') + mode.name,
      mission: missionBase,
      grid: grid,
      total: total,
      oddIndices: oddList,
      foundMap: {},
      anomalyId: anomalyId,
      anomalyName: findCodexName(anomalyId),
      isAlive: useAlive,
      eliminated: eliminated,
      payload: payload
    };
  }

  function findCodexName(id) {
    for (var i = 0; i < CODEX_LIST.length; i += 1) {
      if (CODEX_LIST[i].id === id) return CODEX_LIST[i].name;
    }
    return '神秘伪人';
  }

  function calcScoreMultiplier(diffId, curses) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    var mult = cfg.scoreMult;
    if (curses && curses.length) {
      for (var i = 0; i < curses.length; i += 1) {
        for (var j = 0; j < CURSE_POOL.length; j += 1) {
          if (CURSE_POOL[j].id === curses[i]) {
            mult += CURSE_POOL[j].multAdd;
            break;
          }
        }
      }
    }
    return Math.round(mult * 10) / 10;
  }

  function calcClearReward(level, diffId, boss, combo, elapsedSec, remainSec, buffs, curses) {
    var cfg = DIFFICULTIES[diffId] || DIFFICULTIES.normal;
    var hasComboKing = buffs.indexOf('combo_king') !== -1;
    var hasSpeedCrit = buffs.indexOf('speed_crit') !== -1;
    var hasClutch = buffs.indexOf('clutch') !== -1;
    var hasCoffee = buffs.indexOf('coffee') !== -1;

    var base = (90 + level * 30) * (boss ? 1.5 : 1.0);
    var comboFactor = 1 + Math.min(12, combo - 1) * (hasComboKing ? 0.28 : 0.14);
    var mult = calcScoreMultiplier(diffId, curses);
    var speedBonus = elapsedSec < 3.0 ? (hasSpeedCrit ? 1.5 : 1.15) : 1.0;
    var scoreGain = Math.round(base * comboFactor * mult * speedBonus);

    var timeGain = Math.max(cfg.clearMin, cfg.clearBase - level * cfg.clearDecay) + (boss ? 3.5 : 0) + (hasCoffee ? 1.0 : 0);
    var clutchTriggered = false;
    if (hasClutch && remainSec < 4.5) {
      timeGain += 4.5;
      scoreGain += 280;
      clutchTriggered = true;
    }

    return {
      scoreGain: scoreGain,
      timeGain: Math.round(timeGain * 10) / 10,
      fastCrit: elapsedSec < 3.0 && hasSpeedCrit,
      clutchTriggered: clutchTriggered
    };
  }

  function pickBuffChoices(ownedBuffs, rng) {
    var rand = rng || Math.random;
    var repeatable = { freeze_pack: true, hint_pack: true, coffee: true };
    var avail = BUFF_POOL.filter(function (c) {
      return repeatable[c.id] || ownedBuffs.indexOf(c.id) === -1;
    });
    return shuffleCopy(avail, rand).slice(0, 3);
  }

  function pickCurseChoices(ownedCurses, rng) {
    var rand = rng || Math.random;
    var avail = CURSE_POOL.filter(function (c) {
      return ownedCurses.indexOf(c.id) === -1;
    });
    if (avail.length === 0) return [];
    return shuffleCopy(avail, rand).slice(0, Math.min(2, avail.length));
  }

  function stepTrauma(trauma, decay, dt) {
    return Math.max(0, trauma - decay * dt);
  }

  function getDiagnosis(level, curseCount, anomalyName) {
    if (level >= 15 || curseCount >= 3) return { grade: '5.3 绝世鹰眼', roast: '身背 ' + curseCount + ' 道诅咒冲到第 ' + level + ' 关，你是人类吗！' };
    if (level >= 10) return { grade: '5.1 质检战神', roast: '顶着 ' + curseCount + ' 道诅咒打到第 ' + level + ' 关，败给「' + anomalyName + '」' };
    if (level >= 5) return { grade: '4.9 摸鱼老手', roast: '第 ' + level + ' 关翻车！被「' + anomalyName + '」彻底拿捏' };
    if (level >= 3) return { grade: '4.6 熬夜轻散光', roast: '第 ' + level + ' 关阵亡，快放下手机滴眼药水！' };
    return { grade: '4.2 电子盲人', roast: '第 ' + level + ' 关就被「' + anomalyName + '」骗到了哈哈哈哈' };
  }

  var Engine = {
    DIFFICULTIES: DIFFICULTIES,
    MODES: MODES,
    CODEX_LIST: CODEX_LIST,
    BUFF_POOL: BUFF_POOL,
    CURSE_POOL: CURSE_POOL,
    createRng: createRng,
    pickModeForLevel: pickModeForLevel,
    getGridSize: getGridSize,
    isBossLevel: isBossLevel,
    shouldOfferBuff: shouldOfferBuff,
    generateLevel: generateLevel,
    calcScoreMultiplier: calcScoreMultiplier,
    calcClearReward: calcClearReward,
    pickBuffChoices: pickBuffChoices,
    pickCurseChoices: pickCurseChoices,
    stepTrauma: stepTrauma,
    getDiagnosis: getDiagnosis
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
    return;
  }

  // ===== 4. Canvas 2D 矢量绘图（6大玩法渲染 + 手电筒光束 + 晕头微晃） =====
  function fillRoundRect(ctx, x, y, w, h, r) {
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

  function drawCatTile(ctx, cx, cy, size, palette, anomalyId, isOdd, alivePhase) {
    var r = size * 0.34;
    var lw = Math.max(1.4, size * 0.032);
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#1E1B2E';

    var leftEarOdd = isOdd && anomalyId === 'cat_ear_flip';
    ctx.fillStyle = palette.fur;
    ctx.beginPath();
    if (leftEarOdd) {
      ctx.moveTo(cx - r * 0.85, cy - r * 0.25);
      ctx.lineTo(cx - r * 0.92, cy - r * 0.68);
      ctx.lineTo(cx - r * 0.22, cy - r * 0.82);
    } else {
      ctx.moveTo(cx - r * 0.82, cy - r * 0.25);
      ctx.lineTo(cx - r * 0.78, cy - r * 1.12);
      ctx.lineTo(cx - r * 0.16, cy - r * 0.82);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + r * 0.82, cy - r * 0.25);
    ctx.lineTo(cx + r * 0.78, cy - r * 1.12);
    ctx.lineTo(cx + r * 0.16, cy - r * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.ear;
    if (!leftEarOdd) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.68, cy - r * 0.42);
      ctx.lineTo(cx - r * 0.66, cy - r * 0.9);
      ctx.lineTo(cx - r * 0.32, cy - r * 0.72);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.68, cy - r * 0.42);
    ctx.lineTo(cx + r * 0.66, cy - r * 0.9);
    ctx.lineTo(cx + r * 0.32, cy - r * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = palette.fur;
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.08, r * 0.98, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 118, 146, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.54, cy + r * 0.24, r * 0.18, r * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.54, cy + r * 0.24, r * 0.18, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();

    var eyeY = cy - r * 0.02;
    var eyeR = Math.max(1.7, r * 0.14);
    var sideShift = (isOdd && anomalyId === 'cat_sideeye') ? r * 0.13 : 0;
    var isWinking = isOdd && anomalyId === 'cat_alive_wink' && alivePhase > 0.5;

    ctx.fillStyle = '#1E1B2E';
    if (isWinking) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.48, eyeY);
      ctx.quadraticCurveTo(cx - r * 0.36, eyeY - r * 0.14, cx - r * 0.24, eyeY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx - r * 0.36 + sideShift, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx + r * 0.36 + sideShift, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();

    if (isOdd && anomalyId === 'cat_third_eye') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.44, r * 0.18, r * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E1B2E';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.44, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    if (isOdd && anomalyId === 'cat_smirk') {
      ctx.moveTo(cx - r * 0.2, cy + r * 0.34);
      ctx.quadraticCurveTo(cx + r * 0.08, cy + r * 0.42, cx + r * 0.28, cy + r * 0.2);
    } else {
      ctx.moveTo(cx - r * 0.22, cy + r * 0.28);
      ctx.quadraticCurveTo(cx - r * 0.1, cy + r * 0.44, cx, cy + r * 0.28);
      ctx.quadraticCurveTo(cx + r * 0.1, cy + r * 0.44, cx + r * 0.22, cy + r * 0.28);
    }
    ctx.stroke();

    ctx.lineWidth = Math.max(1.1, lw * 0.72);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.72, cy + r * 0.12); ctx.lineTo(cx - r * 1.05, cy + r * 0.06);
    ctx.moveTo(cx - r * 0.72, cy + r * 0.28); ctx.lineTo(cx - r * 1.04, cy + r * 0.32);
    if (!(isOdd && anomalyId === 'cat_no_whisker')) {
      ctx.moveTo(cx + r * 0.72, cy + r * 0.12); ctx.lineTo(cx + r * 1.05, cy + r * 0.06);
      ctx.moveTo(cx + r * 0.72, cy + r * 0.28); ctx.lineTo(cx + r * 1.04, cy + r * 0.32);
    }
    ctx.stroke();
  }

  function drawBobaTile(ctx, cx, cy, size, palette, anomalyId, isOdd, alivePhase) {
    var w = size * 0.56;
    var h = size * 0.62;
    var lw = Math.max(1.4, size * 0.032);
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#1E1B2E';

    var strawTilt = (isOdd && anomalyId === 'boba_straw') ? -w * 0.22 : w * 0.22;
    ctx.fillStyle = palette.straw;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.08, cy - h * 0.25);
    ctx.lineTo(cx - w * 0.08 + strawTilt, cy - h * 0.72);
    ctx.lineTo(cx + w * 0.08 + strawTilt, cy - h * 0.72);
    ctx.lineTo(cx + w * 0.08, cy - h * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.tea;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.48, cy - h * 0.22);
    ctx.lineTo(cx + w * 0.48, cy - h * 0.22);
    ctx.lineTo(cx + w * 0.36, cy + h * 0.52);
    ctx.lineTo(cx - w * 0.36, cy + h * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    var pearlLift = (isOdd && anomalyId === 'boba_alive_hop' && alivePhase > 0.5) ? -h * 0.24 : 0;
    var pearlCount = (isOdd && anomalyId === 'boba_pearls') ? 1 : 4;
    ctx.fillStyle = '#2B2238';
    for (var p = 0; p < pearlCount; p += 1) {
      var px = cx - w * 0.21 + p * (w * 0.14);
      var py = cy + h * 0.39 + (p % 2 === 0 ? 0 : -h * 0.05) + (p === 1 ? pearlLift : 0);
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.8, size * 0.042), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = palette.lid;
    fillRoundRect(ctx, cx - w * 0.54, cy - h * 0.34, w * 1.08, h * 0.16, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E1B2E';
    ctx.beginPath();
    ctx.arc(cx - w * 0.16, cy + h * 0.04, Math.max(1.5, size * 0.032), 0, Math.PI * 2);
    ctx.arc(cx + w * 0.16, cy + h * 0.04, Math.max(1.5, size * 0.032), 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + h * 0.09, w * 0.11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    if (isOdd && anomalyId === 'boba_sweat') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(cx + w * 0.31, cy - h * 0.09);
      ctx.quadraticCurveTo(cx + w * 0.42, cy + h * 0.07, cx + w * 0.31, cy + h * 0.11);
      ctx.quadraticCurveTo(cx + w * 0.2, cy + h * 0.07, cx + w * 0.31, cy - h * 0.09);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawGhostTile(ctx, cx, cy, size, palette, anomalyId, isOdd, alivePhase) {
    var r = size * 0.34;
    var lw = Math.max(1.4, size * 0.032);
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#1E1B2E';

    if (!(isOdd && anomalyId === 'ghost_halo')) {
      ctx.strokeStyle = '#FFB020';
      ctx.lineWidth = Math.max(1.8, lw * 1.1);
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 1.02, r * 0.44, r * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = lw;
    ctx.fillStyle = palette.body;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.05, r * 0.85, Math.PI, 0, false);
    ctx.lineTo(cx + r * 0.85, cy + r * 0.72);
    ctx.quadraticCurveTo(cx + r * 0.42, cy + r * 0.92, cx, cy + r * 0.72);
    ctx.quadraticCurveTo(cx - r * 0.42, cy + r * 0.92, cx - r * 0.85, cy + r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = palette.cheek;
    ctx.beginPath();
    ctx.arc(cx - r * 0.46, cy + r * 0.16, r * 0.14, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.46, cy + r * 0.16, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    var wideEyes = isOdd && anomalyId === 'ghost_alive_blink' && alivePhase > 0.5;
    var eyeR = wideEyes ? r * 0.22 : r * 0.12;
    ctx.fillStyle = wideEyes ? '#FF2442' : '#1E1B2E';
    ctx.beginPath();
    ctx.arc(cx - r * 0.28, cy - r * 0.04, Math.max(1.6, eyeR), 0, Math.PI * 2);
    ctx.arc(cx + r * 0.28, cy - r * 0.04, Math.max(1.6, eyeR), 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1E1B2E';
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.16, r * 0.17, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawWordTile(ctx, cx, cy, size, payload, cellMeta, anomalyId, isOdd, alivePhase) {
    var box = size * 0.8;
    var shiver = (isOdd && anomalyId === 'word_alive_shiver' && alivePhase > 0.5)
      ? Math.sin(alivePhase * Math.PI * 6) * (size * 0.045)
      : 0;

    ctx.save();
    ctx.translate(cx + shiver, cy);
    var rot = (cellMeta ? cellMeta.tilt : 0) + (isOdd && anomalyId === 'word_tilt' ? 0.1 : 0);
    if (rot) ctx.rotate(rot);

    fillRoundRect(ctx, -box / 2, -box / 2, box, box, Math.max(6, size * 0.12));
    ctx.fillStyle = cellMeta ? cellMeta.noteColor : '#FFF3B0';
    ctx.fill();
    ctx.lineWidth = Math.max(1.4, size * 0.028);
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    ctx.fillStyle = isOdd ? payload.oddTape : '#FFB020';
    ctx.fillRect(-box * 0.22, -box * 0.54, box * 0.44, Math.max(3.5, box * 0.11));

    var label = isOdd ? payload.oddText : payload.normalText;
    var fontSize = Math.max(12, Math.floor(box * 0.36));
    ctx.fillStyle = '#1E1B2E';
    ctx.font = '900 ' + fontSize + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, box * 0.04);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawColorSwatch(ctx, cx, cy, size, color) {
    var r = size * 0.36;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(1.4, size * 0.03);
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    // 高光小月牙增加马卡龙质感
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpotItem(ctx, cx, cy, size, item) {
    var r = size * 0.3;
    var lw = Math.max(1.6, size * 0.035);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((item.rot || 0) * Math.PI * 0.5);
    ctx.fillStyle = item.color;
    ctx.strokeStyle = '#1E1B2E';
    ctx.lineWidth = lw;

    if (item.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (item.shape === 'square') {
      fillRoundRect(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.3);
      ctx.fill();
      ctx.stroke();
    } else if (item.shape === 'triangle') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.05);
      ctx.lineTo(r * 0.98, r * 0.82);
      ctx.lineTo(-r * 0.98, r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.shape === 'star') {
      ctx.beginPath();
      for (var i = 0; i < 10; i += 1) {
        var rad = i % 2 === 0 ? r * 1.05 : r * 0.48;
        var a = (Math.PI * i) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (item.shape === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.82);
      ctx.bezierCurveTo(-r * 1.2, r * 0.1, -r * 1.0, -r * 0.95, 0, -r * 0.28);
      ctx.bezierCurveTo(r * 1.0, -r * 0.95, r * 1.2, r * 0.1, 0, r * 0.82);
      ctx.fill();
      ctx.stroke();
    } else {
      // arrow
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.0);
      ctx.lineTo(r * 0.85, -r * 0.05);
      ctx.lineTo(r * 0.32, -r * 0.05);
      ctx.lineTo(r * 0.32, r * 0.95);
      ctx.lineTo(-r * 0.32, r * 0.95);
      ctx.lineTo(-r * 0.32, -r * 0.05);
      ctx.lineTo(-r * 0.85, -r * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    if (item.hasDot) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ===== 5. 主控制器（含 game-feel Trauma 震屏、Hit-Stop、聚光手电筒） =====
  var STORAGE_KEY = 'eye_inspector_save_v2';
  var state = {
    screen: 'home',
    diffId: 'normal',
    runSeed: 1001,
    seedCode: 'A1B2',
    running: false,
    paused: false,
    level: 1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: 16,
    maxTime: 24,
    levelStartAt: 0,
    freezeUntil: 0,
    hints: 1,
    freezes: 0,
    shieldReady: false,
    hintHighlightHalf: null,
    buffs: [],
    curses: [],
    current: null,
    clearLockUntil: 0,
    pendingNext: null,
    hitStopUntil: 0,
    trauma: 0,
    shakeClock: 0,
    flashPointer: null,
    particles: [],
    revealAnswer: false,
    posterDataUrl: '',
    rafId: 0,
    lastFrameAt: 0,
    lastTickSec: 99,
    save: { bestLevel: 0, bestScore: 0, codex: [] },
    caps: {}
  };

  var dom = {};
  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { dom.toast.hidden = true; }, 2200);
  }

  function switchScreen(name) {
    state.screen = name;
    var map = { home: dom.screenHome, play: dom.screenPlay, result: dom.screenResult };
    Object.keys(map).forEach(function (k) {
      map[k].classList.toggle('is-active', k === name);
    });
  }

  function updateHomeStats() {
    dom.homeBest.textContent = '最高第 ' + state.save.bestLevel + ' 关 · ' + state.save.bestScore + ' 分';
    dom.codexCount.textContent = state.save.codex.length + '/' + CODEX_LIST.length;
  }

  function unlockCodex(id) {
    if (!id || state.save.codex.indexOf(id) !== -1) return;
    state.save.codex.push(id);
  }

  function persistSave() {
    global.XHSBridge.setLocalData(STORAGE_KEY, state.save);
  }

  function addTrauma(amount) {
    state.trauma = Math.min(1, state.trauma + amount);
  }

  function spawnBurst(x, y, count) {
    var colors = ['#FF2442', '#FFB020', '#16B877', '#7C4DFF'];
    var n = count || 12;
    for (var i = 0; i < n; i += 1) {
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.35;
      var spd = 75 + Math.random() * 125;
      state.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        r: 3 + Math.random() * 3.5,
        life: 1,
        color: colors[i % colors.length]
      });
    }
  }

  function initTeaser() {
    var canvas = dom.teaserCanvas;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = 192 * dpr;
    canvas.height = 192 * dpr;
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var oddIdx = 4;
    var palette = CAT_PALETTES[0];

    function paintTeaser(found) {
      ctx.fillStyle = '#FFF9F0';
      ctx.fillRect(0, 0, 192, 192);
      var cell = 56;
      var pad = 12;
      for (var i = 0; i < 9; i += 1) {
        var r = Math.floor(i / 3);
        var c = i % 3;
        var x = pad + c * cell;
        var y = 6 + r * cell;
        fillRoundRect(ctx, x + 3, y + 3, cell - 6, cell - 6, 12);
        ctx.fillStyle = found && i === oddIdx ? '#FFF1A8' : palette.bg;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = found && i === oddIdx ? '#FF2442' : '#E7DACB';
        ctx.stroke();
        drawCatTile(ctx, x + cell / 2, y + cell / 2, cell - 4, palette, 'cat_smirk', i === oddIdx, 0);
      }
    }

    paintTeaser(false);
    dom.teaserFallback.style.display = 'none';

    dom.teaserWrap.addEventListener('pointerdown', function (ev) {
      var rect = canvas.getBoundingClientRect();
      var col = Math.floor(((ev.clientX - rect.left) / rect.width) * 3);
      var row = Math.floor(((ev.clientY - rect.top) / rect.height) * 3);
      var idx = row * 3 + col;
      if (idx === oddIdx) {
        global.XHSBridge.sfx.hit(3);
        global.XHSBridge.vibrate('light');
        paintTeaser(true);
        dom.teaserTip.textContent = '✨ 热身成功！选个难度挑战诅咒关';
      } else {
        global.XHSBridge.sfx.miss();
        dom.teaserTip.textContent = '👀 看中间那只的嘴角～';
      }
    });
  }

  function resizeGameCanvas() {
    var stage = dom.boardStage;
    var maxW = Math.min(stage.clientWidth || 340, 380);
    var maxH = Math.max(220, (stage.clientHeight || 340) - 32);
    var side = Math.floor(Math.min(maxW, maxH));
    dom.boardFrame.style.width = side + 'px';
    dom.boardFrame.style.height = side + 'px';

    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    dom.gameCanvas.width = side * dpr;
    dom.gameCanvas.height = side * dpr;
    state.boardSide = side;
    state.boardDpr = dpr;
  }

  function getTwinLayout(width, cols, rows) {
    var pad = Math.max(8, Math.floor(width * 0.028));
    var divider = 22;
    var halfH = (width - pad * 2 - divider) / 2;
    var cellW = (width - pad * 2) / cols;
    var cellH = halfH / rows;
    var cell = Math.min(cellW, cellH);
    var gridW = cell * cols;
    var gridH = cell * rows;
    var ox = (width - gridW) / 2;
    var topY = pad + (halfH - gridH) / 2;
    var botY = pad + halfH + divider + (halfH - gridH) / 2;
    return { pad: pad, dividerY: pad + halfH + divider / 2, cell: cell, ox: ox, topY: topY, botY: botY, gridW: gridW, gridH: gridH };
  }

  function drawBoard(ctx, width, levelData, nowMs, revealAnswer, applyCurses) {
    ctx.save();
    // Trauma 平方平滑震屏（遵循 game-feel Pattern 1）
    if (applyCurses && state.trauma > 0) {
      var shake = state.trauma * state.trauma;
      var sx = 10 * shake * Math.sin(state.shakeClock * 1.7);
      var sy = 7 * shake * Math.sin(state.shakeClock * 2.3);
      ctx.translate(sx, sy);
    }

    ctx.fillStyle = '#FFFBF5';
    ctx.fillRect(-16, -16, width + 32, width + 32);

    var swayOn = applyCurses && state.curses.indexOf('curse_sway') !== -1;
    var aliveCurse = applyCurses && state.curses.indexOf('curse_alive') !== -1;
    var period = aliveCurse ? 2200 : 1900;
    var revealThreshold = aliveCurse ? 0.68 : 0.6;
    var cycle = (nowMs % period) / period;
    var alivePhase = cycle > revealThreshold ? (cycle - revealThreshold) / (1 - revealThreshold) : 0;

    if (levelData.layout === 'twin') {
      drawTwinBoard(ctx, width, levelData, nowMs, revealAnswer, swayOn);
    } else {
      drawGridBoard(ctx, width, levelData, nowMs, revealAnswer, swayOn, alivePhase);
    }

    // 粒子特效层
    if (!revealAnswer && state.particles.length > 0) {
      for (var p = 0; p < state.particles.length; p += 1) {
        var pt = state.particles[p];
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 深夜手电筒诅咒（扩大光圈半径并降低边缘压暗，保证手机可玩性）
    if (applyCurses && !revealAnswer && state.curses.indexOf('curse_flashlight') !== -1) {
      var lx = state.flashPointer ? state.flashPointer.x : (width * 0.5 + Math.cos(nowMs * 0.0012) * width * 0.26);
      var ly = state.flashPointer ? state.flashPointer.y : (width * 0.5 + Math.sin(nowMs * 0.0016) * width * 0.26);
      var grad = ctx.createRadialGradient(lx, ly, width * 0.22, lx, ly, width * 0.54);
      grad.addColorStop(0, 'rgba(18, 12, 32, 0)');
      grad.addColorStop(0.58, 'rgba(18, 12, 32, 0.36)');
      grad.addColorStop(1, 'rgba(18, 12, 32, 0.68)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, width);
    }

    ctx.restore();
  }

  function drawTwinBoard(ctx, width, levelData, nowMs, revealAnswer, swayOn) {
    var L = getTwinLayout(width, levelData.cols, levelData.rows);
    var elapsedSec = (nowMs - state.levelStartAt) / 1000;
    var goldRowHint = state.buffs.indexOf('gold_eye') !== -1 && elapsedSec < 2.2 && !revealAnswer;
    var firstUnfound = -1;
    for (var fi = 0; fi < levelData.oddIndices.length; fi += 1) {
      if (!levelData.foundMap[levelData.oddIndices[fi]]) {
        firstUnfound = levelData.oddIndices[fi];
        break;
      }
    }

    // 上下分栏底框
    [L.topY, L.botY].forEach(function (baseY, half) {
      fillRoundRect(ctx, L.ox - 6, baseY - 6, L.gridW + 12, L.gridH + 12, 14);
      ctx.fillStyle = half === 0 ? '#FFF4E6' : '#EEF6FF';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1E1B2E';
      ctx.stroke();

      for (var i = 0; i < levelData.total; i += 1) {
        var r = Math.floor(i / levelData.cols);
        var c = i % levelData.cols;
        var cx = L.ox + c * L.cell + L.cell / 2;
        var cy = baseY + r * L.cell + L.cell / 2;
        var diffEntry = levelData.oddMap[i];
        var item = (half === 1 && diffEntry) ? diffEntry.alt : levelData.items[i];

        if (goldRowHint && i === firstUnfound && half === 1) {
          fillRoundRect(ctx, cx - L.cell * 0.44, cy - L.cell * 0.44, L.cell * 0.88, L.cell * 0.88, 8);
          ctx.fillStyle = 'rgba(255, 176, 32, 0.35)';
          ctx.fill();
        }

        ctx.save();
        if (state.hintHighlightHalf && !revealAnswer) {
          var inHalf = state.hintHighlightHalf === 'left' ? c < Math.ceil(levelData.cols / 2) : c >= Math.ceil(levelData.cols / 2);
          if (!inHalf) ctx.globalAlpha = 0.25;
        }
        if (swayOn) {
          ctx.translate(cx, cy);
          ctx.rotate(Math.sin(nowMs * 0.005 + i) * 0.12);
          drawSpotItem(ctx, 0, 0, L.cell, item);
        } else {
          drawSpotItem(ctx, cx, cy, L.cell, item);
        }
        ctx.restore();

        if (levelData.foundMap[i]) {
          ctx.strokeStyle = '#16B877';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, L.cell * 0.41, 0, Math.PI * 2);
          ctx.stroke();
        } else if (revealAnswer && diffEntry) {
          ctx.strokeStyle = '#FF2442';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, L.cell * 0.41, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    });

    // 中间对比标签
    ctx.fillStyle = '#1E1B2E';
    ctx.font = '900 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▲ 原图  VS  质检图 ▼', width / 2, L.dividerY);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawGridBoard(ctx, width, levelData, nowMs, revealAnswer, swayOn, alivePhase) {
    var grid = levelData.grid;
    var pad = Math.max(8, Math.floor(width * 0.028));
    var gap = Math.max(4, Math.floor(width * 0.015));
    var cell = (width - pad * 2 - gap * (grid - 1)) / grid;

    var elapsedSec = (nowMs - state.levelStartAt) / 1000;
    var goldRowHint = state.buffs.indexOf('gold_eye') !== -1 && elapsedSec < 2.2 && !revealAnswer;
    var targetRow = -1;
    for (var ti = 0; ti < levelData.oddIndices.length; ti += 1) {
      if (!levelData.foundMap[levelData.oddIndices[ti]]) {
        targetRow = Math.floor(levelData.oddIndices[ti] / grid);
        break;
      }
    }

    for (var i = 0; i < levelData.total; i += 1) {
      var r = Math.floor(i / grid);
      var c = i % grid;
      var x = pad + c * (cell + gap);
      var y = pad + r * (cell + gap);
      var isOdd = levelData.oddIndices.indexOf(i) !== -1;
      var isFound = !!levelData.foundMap[i];
      var isElim = !!levelData.eliminated[i];
      var meta = levelData.payload.cellMeta ? levelData.payload.cellMeta[i] : null;

      var tileBg = '#FFFFFF';
      if (meta && meta.palette && meta.palette.bg) tileBg = meta.palette.bg;
      if (goldRowHint && r === targetRow) tileBg = '#FFF1B8';
      else if (state.hintHighlightHalf && !revealAnswer) {
        var inHalf = state.hintHighlightHalf === 'top' ? r < Math.ceil(grid / 2) : r >= Math.ceil(grid / 2);
        if (!inHalf) tileBg = '#EFEAE4';
      }

      fillRoundRect(ctx, x, y, cell, cell, Math.max(6, cell * 0.16));
      ctx.fillStyle = isElim ? '#F1ECE6' : tileBg;
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, cell * 0.025);
      ctx.strokeStyle = (goldRowHint && r === targetRow) ? '#FFB020' : '#E5D8CA';
      ctx.stroke();

      if (isElim) {
        ctx.strokeStyle = '#C7BCB0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + cell * 0.28, y + cell * 0.28); ctx.lineTo(x + cell * 0.72, y + cell * 0.72);
        ctx.moveTo(x + cell * 0.72, y + cell * 0.28); ctx.lineTo(x + cell * 0.28, y + cell * 0.72);
        ctx.stroke();
        continue;
      }

      ctx.save();
      if (state.hintHighlightHalf && !revealAnswer) {
        var active = state.hintHighlightHalf === 'top' ? r < Math.ceil(grid / 2) : r >= Math.ceil(grid / 2);
        if (!active) ctx.globalAlpha = 0.25;
      }

      var cx = x + cell / 2;
      var cy = y + cell / 2;
      if (swayOn) {
        var dx = Math.sin(nowMs * 0.0042 + i * 1.1) * (cell * 0.03);
        var dy = Math.cos(nowMs * 0.0038 + i * 0.9) * (cell * 0.03);
        ctx.translate(cx + dx, cy + dy);
        ctx.rotate(Math.sin(nowMs * 0.0035 + i) * 0.065 + (meta ? meta.tilt : 0));
        drawGridEntity(ctx, 0, 0, cell, levelData, meta, isOdd, alivePhase);
      } else if (meta && meta.tilt && levelData.modeId !== 'word') {
        ctx.translate(cx, cy);
        ctx.rotate(meta.tilt);
        drawGridEntity(ctx, 0, 0, cell, levelData, meta, isOdd, alivePhase);
      } else {
        drawGridEntity(ctx, cx, cy, cell, levelData, meta, isOdd, alivePhase);
      }
      ctx.restore();

      if (isFound) {
        ctx.strokeStyle = '#16B877';
        ctx.lineWidth = Math.max(3, cell * 0.075);
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.44, 0, Math.PI * 2);
        ctx.stroke();
      } else if (revealAnswer && isOdd) {
        ctx.strokeStyle = '#FF2442';
        ctx.lineWidth = Math.max(3, cell * 0.075);
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.44, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawGridEntity(ctx, cx, cy, size, levelData, meta, isOdd, alivePhase) {
    if (levelData.modeId === 'cat') {
      drawCatTile(ctx, cx, cy, size, meta.palette, levelData.anomalyId, isOdd, alivePhase);
    } else if (levelData.modeId === 'boba') {
      drawBobaTile(ctx, cx, cy, size, meta.palette, levelData.anomalyId, isOdd, alivePhase);
    } else if (levelData.modeId === 'ghost') {
      drawGhostTile(ctx, cx, cy, size, meta.palette, levelData.anomalyId, isOdd, alivePhase);
    } else if (levelData.modeId === 'color') {
      drawColorSwatch(ctx, cx, cy, size, isOdd ? levelData.payload.oddColor : levelData.payload.normalColor);
    } else {
      drawWordTile(ctx, cx, cy, size, levelData.payload, meta, levelData.anomalyId, isOdd, alivePhase);
    }
  }

  function countFound(levelData) {
    var n = 0;
    for (var i = 0; i < levelData.oddIndices.length; i += 1) {
      if (levelData.foundMap[levelData.oddIndices[i]]) n += 1;
    }
    return n;
  }

  function renderHud() {
    var cur = state.current;
    dom.hudLevel.textContent = '第 ' + state.level + ' 关';
    dom.hudBossBadge.hidden = !(cur && cur.boss);
    dom.boardFrame.classList.toggle('is-boss', !!(cur && cur.boss));
    dom.hudTheme.textContent = cur ? cur.themeName : '';
    dom.hudScore.textContent = String(state.score);
    dom.hudMission.textContent = cur ? cur.mission : '';
    dom.hudTarget.textContent = cur ? (countFound(cur) + '/' + cur.oddIndices.length) : '0/1';
    dom.hintCount.textContent = String(state.hints);
    dom.freezeCount.textContent = String(state.freezes);
    dom.btnSkillHint.disabled = state.hints <= 0 || !!state.hintHighlightHalf || state.paused;
    dom.btnSkillFreeze.disabled = state.freezes <= 0 || Date.now() < state.freezeUntil || state.paused;
    dom.hudMult.textContent = '×' + calcScoreMultiplier(state.diffId, state.curses).toFixed(1);

    if (state.combo >= 2) {
      dom.comboBanner.hidden = false;
      dom.comboBanner.textContent = '🔥 连击 x' + state.combo + (state.shieldReady ? ' · 🛡️护盾就绪' : '');
    } else if (state.shieldReady) {
      dom.comboBanner.hidden = false;
      dom.comboBanner.textContent = '🛡️ 本关防手抖护盾已激活';
    } else {
      dom.comboBanner.hidden = true;
    }
  }

  function renderBuffStrip() {
    dom.buffStrip.innerHTML = '';
    if (!state.buffs.length && !state.curses.length) {
      var cfg = DIFFICULTIES[state.diffId];
      var empty = document.createElement('span');
      empty.className = 'buff-empty';
      empty.textContent = '第 ' + cfg.buffEvery + ' 关抽护眼词条 · 第 ' + cfg.curseEvery + ' 关必接首道诅咒';
      dom.buffStrip.appendChild(empty);
      return;
    }
    state.curses.forEach(function (id) {
      for (var i = 0; i < CURSE_POOL.length; i += 1) {
        if (CURSE_POOL[i].id === id) {
          var tag = document.createElement('span');
          tag.className = 'buff-tag is-curse';
          tag.textContent = CURSE_POOL[i].icon + ' ' + CURSE_POOL[i].name;
          dom.buffStrip.appendChild(tag);
          break;
        }
      }
    });
    var seen = {};
    state.buffs.forEach(function (id) {
      if (seen[id]) return;
      seen[id] = true;
      for (var i = 0; i < BUFF_POOL.length; i += 1) {
        if (BUFF_POOL[i].id === id) {
          var tag = document.createElement('span');
          tag.className = 'buff-tag' + (BUFF_POOL[i].rarity === 'rare' ? ' is-rare' : '');
          tag.textContent = BUFF_POOL[i].icon + ' ' + BUFF_POOL[i].name;
          dom.buffStrip.appendChild(tag);
          break;
        }
      }
    });
  }

  function spawnFloat(x, y, text, good) {
    var el = document.createElement('span');
    el.className = 'float-tip ' + (good ? 'is-good' : 'is-bad');
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    dom.floatLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 660);
  }

  function startLevel(num) {
    state.level = num;
    state.current = generateLevel(num, state.diffId, state.buffs, state.curses, state.runSeed);
    state.levelStartAt = Date.now();
    state.hintHighlightHalf = null;
    state.flashPointer = null;
    state.shieldReady = state.buffs.indexOf('shield') !== -1;
    renderHud();
  }

  function startGame() {
    var cfg = DIFFICULTIES[state.diffId] || DIFFICULTIES.normal;
    state.runSeed = (Date.now() & 0xFFFF) ^ Math.floor(Math.random() * 0xFFFF);
    state.seedCode = state.runSeed.toString(16).toUpperCase().padStart(4, '0').slice(-4);
    state.running = true;
    state.paused = false;
    state.level = 1;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.timeLeft = cfg.startTime;
    state.maxTime = cfg.maxTime;
    state.freezeUntil = 0;
    state.hints = state.diffId === 'hell' ? 1 : 2;
    state.freezes = state.diffId === 'hell' ? 0 : 1;
    state.buffs = [];
    state.curses = [];
    state.clearLockUntil = 0;
    state.pendingNext = null;
    state.hitStopUntil = 0;
    state.trauma = 0;
    state.particles = [];
    state.revealAnswer = false;
    state.lastTickSec = 99;

    switchScreen('play');
    resizeGameCanvas();
    renderBuffStrip();
    startLevel(1);
    global.XHSBridge.setKeepScreenOn(true);
    global.XHSBridge.setCloseRetention(true);
    state.lastFrameAt = Date.now();
    cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function gameLoop() {
    if (!state.running) return;
    var now = Date.now();
    var realDt = Math.min(0.1, (now - state.lastFrameAt) / 1000);
    state.lastFrameAt = now;

    // Trauma 震屏始终按真实时间衰减（遵循 game-feel 规范）
    if (state.trauma > 0) {
      state.trauma = stepTrauma(state.trauma, 1.8, realDt);
      state.shakeClock += realDt * 34;
    }

    if (!state.paused) {
      var inHitStop = now < state.hitStopUntil;
      var inClearLock = now < state.clearLockUntil;
      var frozen = now < state.freezeUntil || inClearLock || inHitStop;
      dom.freezeVeil.classList.toggle('is-on', now < state.freezeUntil);

      if (!frozen) {
        var timeSpeed = state.curses.indexOf('curse_haste') !== -1 ? 1.18 : 1.0;
        state.timeLeft -= realDt * timeSpeed;
      }

      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endGame();
        return;
      }

      if (state.particles.length > 0 && !inHitStop) {
        for (var pi = state.particles.length - 1; pi >= 0; pi -= 1) {
          var pt = state.particles[pi];
          pt.x += pt.vx * realDt;
          pt.y += pt.vy * realDt;
          pt.vy += 280 * realDt;
          pt.life -= realDt * 2.4;
          if (pt.life <= 0) state.particles.splice(pi, 1);
        }
      }

      if (state.pendingNext && now >= state.clearLockUntil) {
        var action = state.pendingNext;
        state.pendingNext = null;
        advanceFlow(action);
      }

      var ratio = Math.max(0, Math.min(1, state.timeLeft / state.maxTime));
      dom.timerFill.style.width = (ratio * 100).toFixed(1) + '%';
      dom.timerFill.className = 'timer-fill' + (now < state.freezeUntil ? ' is-frozen' : (state.timeLeft < 5 ? ' is-danger' : (state.timeLeft < 9 ? ' is-warn' : '')));
      dom.hudTime.textContent = state.timeLeft.toFixed(1) + 's';
      dom.hudTime.classList.toggle('is-danger', state.timeLeft < 5 && now >= state.freezeUntil);

      if (state.timeLeft < 5 && !frozen) {
        var whole = Math.ceil(state.timeLeft);
        if (whole < state.lastTickSec) {
          state.lastTickSec = whole;
          global.XHSBridge.sfx.tick();
        }
      } else {
        state.lastTickSec = 99;
      }

      var ctx = dom.gameCanvas.getContext('2d');
      ctx.setTransform(state.boardDpr, 0, 0, state.boardDpr, 0, 0);
      drawBoard(ctx, state.boardSide, state.current, now, false, true);
    }

    state.rafId = requestAnimationFrame(gameLoop);
  }

  function advanceFlow(nextStep) {
    if (nextStep === 'buff') {
      openChoiceModal('buff', function () {
        // 如果下一关刚好是 Boss 诅咒节点，紧接着触发必选诅咒
        if (isBossLevel(state.level + 1, state.diffId) && pickCurseChoices(state.curses).length > 0) {
          openChoiceModal('curse', function () { startLevel(state.level + 1); });
        } else {
          startLevel(state.level + 1);
        }
      });
    } else if (nextStep === 'curse') {
      openChoiceModal('curse', function () { startLevel(state.level + 1); });
    } else {
      startLevel(state.level + 1);
    }
  }

  function hitTestIndex(lx, ly, rectWidth, cur) {
    if (cur.layout === 'twin') {
      var L = getTwinLayout(rectWidth, cur.cols, cur.rows);
      var inTop = ly >= L.topY && ly <= L.topY + L.gridH;
      var inBot = ly >= L.botY && ly <= L.botY + L.gridH;
      if ((!inTop && !inBot) || lx < L.ox || lx > L.ox + L.gridW) return -1;
      var baseY = inTop ? L.topY : L.botY;
      var col = Math.floor((lx - L.ox) / L.cell);
      var row = Math.floor((ly - baseY) / L.cell);
      if (col < 0 || col >= cur.cols || row < 0 || row >= cur.rows) return -1;
      return row * cur.cols + col;
    }
    var grid = cur.grid;
    var pad = Math.max(8, Math.floor(rectWidth * 0.028));
    var gap = Math.max(4, Math.floor(rectWidth * 0.015));
    var cell = (rectWidth - pad * 2 - gap * (grid - 1)) / grid;
    var col = Math.floor((lx - pad) / (cell + gap));
    var row = Math.floor((ly - pad) / (cell + gap));
    if (col < 0 || col >= grid || row < 0 || row >= grid) return -1;
    if ((lx - pad) - col * (cell + gap) > cell || (ly - pad) - row * (cell + gap) > cell) return -1;
    return row * grid + col;
  }

  function handleBoardTap(ev) {
    if (!state.running || state.paused || !state.current || state.pendingNext) return;
    var rect = dom.gameCanvas.getBoundingClientRect();
    var lx = ev.clientX - rect.left;
    var ly = ev.clientY - rect.top;
    // 手电筒诅咒时，点击处立即照亮
    state.flashPointer = { x: lx, y: ly };

    var cur = state.current;
    var idx = hitTestIndex(lx, ly, rect.width, cur);
    if (idx < 0 || cur.eliminated[idx] || cur.foundMap[idx]) return;

    if (cur.oddIndices.indexOf(idx) !== -1) {
      cur.foundMap[idx] = true;
      var foundNow = countFound(cur);
      var needTotal = cur.oddIndices.length;

      if (foundNow < needTotal) {
        // 多目标部分命中：立即补时防时间透支（Small Tier 反馈）
        var subCfg = DIFFICULTIES[state.diffId] || DIFFICULTIES.normal;
        state.timeLeft = Math.min(state.maxTime, state.timeLeft + subCfg.subTargetTime);
        global.XHSBridge.sfx.partial();
        global.XHSBridge.vibrate('light');
        addTrauma(0.18);
        spawnBurst(lx, ly, 8);
        spawnFloat(lx, ly, '+' + subCfg.subTargetTime + 's · 还差 ' + (needTotal - foundNow), true);
        renderHud();
        return;
      }

      // 整关过关！
      var elapsed = (Date.now() - state.levelStartAt) / 1000;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      var reward = calcClearReward(state.level, state.diffId, cur.boss, state.combo, elapsed, state.timeLeft, state.buffs, state.curses);
      state.score += reward.scoreGain;
      state.timeLeft = Math.min(state.maxTime, state.timeLeft + reward.timeGain);
      unlockCodex(cur.anomalyId);

      if (cur.boss) {
        global.XHSBridge.sfx.bossClear();
        global.XHSBridge.vibrate('medium');
        addTrauma(0.65);
        state.hitStopUntil = Date.now() + 85;
        spawnBurst(lx, ly, 22);
      } else {
        global.XHSBridge.sfx.hit(state.combo);
        global.XHSBridge.vibrate('light');
        addTrauma(0.28);
        state.hitStopUntil = Date.now() + 40;
        spawnBurst(lx, ly, 12);
      }

      var tip = '+' + reward.scoreGain + (cur.boss ? ' BOSS!' : (reward.fastCrit ? ' 神眼!' : (reward.clutchTriggered ? ' 绝境!' : '')));
      spawnFloat(lx, ly, tip, true);

      var nextLv = state.level + 1;
      var nextStep = 'next';
      if (shouldOfferBuff(state.level, state.diffId)) {
        nextStep = 'buff';
      } else if (isBossLevel(nextLv, state.diffId) && pickCurseChoices(state.curses).length > 0) {
        nextStep = 'curse';
      }

      state.pendingNext = nextStep;
      state.clearLockUntil = Date.now() + (cur.boss ? 280 : 190);
      renderHud();
    } else {
      if (state.shieldReady) {
        state.shieldReady = false;
        global.XHSBridge.sfx.skill();
        addTrauma(0.22);
        spawnFloat(lx, ly, '🛡️ 护盾挡下！', true);
        renderHud();
        return;
      }
      var cfg = DIFFICULTIES[state.diffId] || DIFFICULTIES.normal;
      var extraHarsh = state.curses.indexOf('curse_harsh') !== -1 ? 1.5 : 0;
      var penalty = cfg.wrongPenalty + extraHarsh;
      state.combo = 0;
      state.timeLeft = Math.max(0.1, state.timeLeft - penalty);
      global.XHSBridge.sfx.miss();
      global.XHSBridge.vibrate('medium');
      addTrauma(extraHarsh ? 0.8 : 0.48);
      spawnFloat(lx, ly, '眼花了 -' + penalty + 's', false);
      renderHud();
    }
  }

  function openChoiceModal(kind, onDone) {
    state.paused = true;
    var isCurse = kind === 'curse';
    var rng = createRng(hashSeed(state.runSeed, state.level * 31 + (isCurse ? 777 : 333)));
    var choices = isCurse ? pickCurseChoices(state.curses, rng) : pickBuffChoices(state.buffs, rng);
    if (!choices.length) {
      state.paused = false;
      onDone();
      return;
    }

    dom.modalRogueSheet.classList.toggle('is-curse-mode', isCurse);
    if (isCurse) {
      global.XHSBridge.sfx.curse();
      dom.roguePill.className = 'tag-pill tag-curse';
      dom.roguePill.textContent = '⚠️ 异常失控 · BOSS 必选诅咒';
      dom.rogueTitle.textContent = '必须承接 1 道诅咒进入第 ' + (state.level + 1) + ' 关';
      dom.rogueSub.textContent = '难度升级但总分倍率永久暴涨，挑一个你敢接的！';
    } else {
      dom.roguePill.className = 'tag-pill tag-gold';
      dom.roguePill.textContent = '✨ 阶段质检奖励';
      dom.rogueTitle.textContent = '选 1 张护眼词条继续冲关';
      dom.rogueSub.textContent = '已连过 ' + state.level + ' 关，武装自己迎接下一波高压';
    }

    dom.rogueCards.innerHTML = '';
    choices.forEach(function (card) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rogue-card' + (isCurse ? ' is-curse' : (card.rarity === 'rare' ? ' is-rare' : ''));
      var badge = isCurse ? ('必选 +' + card.multAdd + 'x') : card.label;
      btn.innerHTML =
        '<span class="rogue-ico">' + card.icon + '</span>' +
        '<span class="rogue-info">' +
          '<span class="rogue-head"><span class="rogue-name">' + card.name + '</span><span class="rogue-rarity">' + badge + '</span></span>' +
          '<span class="rogue-desc">' + card.desc + '</span>' +
        '</span>';
      btn.addEventListener('click', function () {
        if (isCurse) {
          state.curses.push(card.id);
          global.XHSBridge.sfx.curse();
          showToast('😈 已背负诅咒：' + card.name + '（倍率 +' + card.multAdd + 'x）');
        } else {
          applyBuffCard(card);
        }
        renderBuffStrip();
        dom.modalRogue.hidden = true;
        state.paused = false;
        state.lastFrameAt = Date.now();
        onDone();
      });
      dom.rogueCards.appendChild(btn);
    });

    dom.modalRogue.hidden = false;
  }

  function applyBuffCard(card) {
    global.XHSBridge.sfx.pick();
    if (card.id === 'freeze_pack') {
      state.freezes += 2;
    } else if (card.id === 'hint_pack') {
      state.hints += 2;
    } else if (card.id === 'coffee') {
      state.timeLeft = Math.min(state.maxTime, state.timeLeft + 5);
      if (state.buffs.indexOf('coffee') === -1) state.buffs.push('coffee');
    } else if (state.buffs.indexOf(card.id) === -1) {
      state.buffs.push(card.id);
    }
    showToast('已装备：' + card.icon + ' ' + card.name);
  }

  function buildPoster(revealed) {
    var snap = document.createElement('canvas');
    snap.width = 480;
    snap.height = 480;
    var sctx = snap.getContext('2d');
    drawBoard(sctx, 480, state.current, 1950, revealed, false);

    var diag = getDiagnosis(state.level, state.curses.length, state.current.anomalyName);
    var buffNames = state.buffs.map(function (id) {
      for (var i = 0; i < BUFF_POOL.length; i += 1) { if (BUFF_POOL[i].id === id) return BUFF_POOL[i].name; }
      return '';
    }).filter(Boolean);
    var curseNames = state.curses.map(function (id) {
      for (var i = 0; i < CURSE_POOL.length; i += 1) { if (CURSE_POOL[i].id === id) return CURSE_POOL[i].name; }
      return '';
    }).filter(Boolean);

    state.posterDataUrl = global.XHSBridge.renderPoster(dom.posterCanvas, snap, {
      diffLabel: DIFFICULTIES[state.diffId].label,
      seedCode: state.seedCode,
      level: state.level,
      score: state.score,
      maxCombo: state.maxCombo,
      curseCount: state.curses.length,
      grade: diag.grade,
      roast: diag.roast,
      buffNames: buffNames,
      curseNames: curseNames,
      revealed: revealed
    });
    return diag;
  }

  function endGame() {
    state.running = false;
    cancelAnimationFrame(state.rafId);
    global.XHSBridge.sfx.over();
    global.XHSBridge.vibrate('medium');
    global.XHSBridge.setKeepScreenOn(false);
    global.XHSBridge.setCloseRetention(false);

    var isNewRecord = false;
    if (state.level > state.save.bestLevel) { state.save.bestLevel = state.level; isNewRecord = true; }
    if (state.score > state.save.bestScore) { state.save.bestScore = state.score; isNewRecord = true; }
    persistSave();
    updateHomeStats();
    global.XHSBridge.submitRankScore(state.score);

    state.revealAnswer = false;
    var diag = buildPoster(false);
    dom.resGradeStamp.textContent = diag.grade;
    dom.resTitle.textContent = isNewRecord ? '🎉 刷新个人纪录！' : '时间到，质检结束！';
    dom.resRoast.textContent = diag.roast;
    dom.resLevel.textContent = '第 ' + state.level + ' 关';
    dom.resScore.textContent = String(state.score);
    dom.resCurses.textContent = state.curses.length + ' 道';
    dom.btnReveal.textContent = '👀 揭晓卡关答案';

    switchScreen('result');
  }

  function openCodexPanel() {
    dom.panelTitle.textContent = '异常图鉴（' + state.save.codex.length + '/' + CODEX_LIST.length + '）';
    dom.panelBody.innerHTML = '';
    CODEX_LIST.forEach(function (item) {
      var unlocked = state.save.codex.indexOf(item.id) !== -1;
      var row = document.createElement('div');
      row.className = 'codex-item' + (unlocked ? '' : ' is-locked');
      row.innerHTML =
        '<span class="codex-ico">' + (unlocked ? item.icon : '❓') + '</span>' +
        '<div class="codex-meta"><strong>' + (unlocked ? item.name : '未发现的异常体') + '</strong>' +
        '<span>' + (unlocked ? item.desc : '继续质检即可解锁此伪人档案') + '</span></div>';
      dom.panelBody.appendChild(row);
    });
    dom.modalPanel.hidden = false;
  }

  async function openRankPanel() {
    dom.panelTitle.textContent = '🏆 今日质检高分榜';
    dom.panelBody.innerHTML = '<p class="modal-sub">正在加载今日榜单…</p>';
    dom.modalPanel.hidden = false;
    var res = await global.XHSBridge.fetchRankList();
    dom.panelBody.innerHTML = '';
    if (!res.ok) {
      dom.panelBody.innerHTML = '<p class="modal-sub">排行榜暂未授权或未就绪，稍后再试试～</p>';
      return;
    }
    if (!res.list.length) {
      dom.panelBody.innerHTML = '<p class="modal-sub">今日虚位以待，快来抢占榜一！</p>';
      return;
    }
    res.list.slice(0, 20).forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'rank-row';
      row.innerHTML = '<span>#' + item.rank + ' ' + (item.nickname || '神秘小红薯') + '</span><span>' + item.score + ' 分</span>';
      dom.panelBody.appendChild(row);
    });
  }

  function bindEvents() {
    dom.diffPicker.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.diff-btn') : ev.target;
      if (!btn || !btn.getAttribute('data-diff')) return;
      state.diffId = btn.getAttribute('data-diff');
      var all = dom.diffPicker.querySelectorAll('.diff-btn');
      for (var i = 0; i < all.length; i += 1) {
        all[i].classList.toggle('is-selected', all[i] === btn);
      }
      global.XHSBridge.sfx.partial();
    });

    dom.btnStart.addEventListener('click', startGame);
    dom.btnRetry.addEventListener('click', startGame);
    dom.btnHomeFromRes.addEventListener('click', function () { switchScreen('home'); });

    dom.btnBack.addEventListener('click', function () {
      state.running = false;
      state.pendingNext = null;
      state.particles = [];
      cancelAnimationFrame(state.rafId);
      global.XHSBridge.setKeepScreenOn(false);
      global.XHSBridge.setCloseRetention(false);
      switchScreen('home');
    });

    dom.gameCanvas.addEventListener('pointerdown', handleBoardTap);
    dom.gameCanvas.addEventListener('pointermove', function (ev) {
      if (!state.running || state.curses.indexOf('curse_flashlight') === -1) return;
      var rect = dom.gameCanvas.getBoundingClientRect();
      state.flashPointer = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
    });

    dom.btnSkillHint.addEventListener('click', function () {
      if (state.hints <= 0 || state.hintHighlightHalf || !state.current || state.paused) return;
      var cur = state.current;
      var first = -1;
      for (var i = 0; i < cur.oddIndices.length; i += 1) {
        if (!cur.foundMap[cur.oddIndices[i]]) { first = cur.oddIndices[i]; break; }
      }
      if (first < 0) return;
      state.hints -= 1;
      if (cur.layout === 'twin') {
        var col = first % cur.cols;
        state.hintHighlightHalf = col < Math.ceil(cur.cols / 2) ? 'left' : 'right';
      } else {
        var row = Math.floor(first / cur.grid);
        state.hintHighlightHalf = row < Math.ceil(cur.grid / 2) ? 'top' : 'bottom';
      }
      global.XHSBridge.sfx.skill();
      showToast('🔍 有异常藏在高亮半区里！');
      renderHud();
    });

    dom.btnSkillFreeze.addEventListener('click', function () {
      if (state.freezes <= 0 || state.paused) return;
      state.freezes -= 1;
      state.freezeUntil = Date.now() + 5000;
      global.XHSBridge.sfx.skill();
      showToast('❄️ 时间已冻结 5 秒！');
      renderHud();
    });

    function toggleSound() {
      var next = !global.XHSBridge.sfx.isEnabled();
      global.XHSBridge.sfx.setEnabled(next);
      dom.btnSound.textContent = next ? '🔊' : '🔇';
      dom.btnSoundHome.textContent = next ? '🔊 音效开' : '🔇 音效关';
    }
    dom.btnSound.addEventListener('click', toggleSound);
    dom.btnSoundHome.addEventListener('click', toggleSound);

    dom.btnReveal.addEventListener('click', function () {
      state.revealAnswer = !state.revealAnswer;
      buildPoster(state.revealAnswer);
      dom.btnReveal.textContent = state.revealAnswer ? '🙈 重新隐藏答案（适合晒图）' : '👀 揭晓卡关答案';
    });

    dom.btnSavePoster.addEventListener('click', async function () {
      var res = await global.XHSBridge.savePosterToAlbum(state.posterDataUrl);
      showToast(res.ok ? '✅ 诊断书已存至相册' : res.reason);
    });

    dom.btnCommentPk.addEventListener('click', async function () {
      if (state.revealAnswer) { state.revealAnswer = false; buildPoster(false); }
      var diffName = DIFFICULTIES[state.diffId].label;
      var text = '我在《这图不对劲》' + diffName + '背着' + state.curses.length + '道诅咒死在第 ' + state.level + ' 关（' + state.score + '分），评论区大神帮我圈出异常！';
      var res = await global.XHSBridge.postCommentWithImage(state.posterDataUrl, text, { level: state.level, score: state.score });
      showToast(res.ok ? '已拉起评论区' : res.reason);
    });

    dom.btnPostNote.addEventListener('click', async function () {
      var title = '背着' + state.curses.length + '道诅咒看瞎了！第' + state.level + '关谁能过？';
      var content = '挑战《这图不对劲》' + DIFFICULTIES[state.diffId].label + '模式拿到 ' + state.score + ' 分，手电筒+晕头诅咒太上头了😂 答案就在图里！#这图不对劲 #小红书小工具';
      var res = await global.XHSBridge.postNoteWithImage(state.posterDataUrl, title, content);
      showToast(res.ok ? '已拉起笔记发布页' : res.reason);
    });

    dom.btnShareImg.addEventListener('click', async function () {
      var res = await global.XHSBridge.sharePosterImage(state.posterDataUrl);
      if (!res.ok) showToast(res.reason);
    });

    dom.btnReward.addEventListener('click', async function () {
      var res = await global.XHSBridge.rewardAuthor();
      showToast(res.ok ? '谢谢请喝奶茶！祝你把把鹰眼✨' : res.reason);
    });

    dom.btnCodex.addEventListener('click', openCodexPanel);
    dom.btnRank.addEventListener('click', openRankPanel);
    dom.btnClosePanel.addEventListener('click', function () { dom.modalPanel.hidden = true; });
    dom.modalPanel.addEventListener('click', function (ev) {
      if (ev.target === dom.modalPanel) dom.modalPanel.hidden = true;
    });

    global.addEventListener('resize', function () {
      if (state.screen === 'play') resizeGameCanvas();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state.running) {
        state.paused = true;
      } else if (!document.hidden && state.running && dom.modalRogue.hidden) {
        state.paused = false;
        state.lastFrameAt = Date.now();
      }
    });
  }

  async function boot() {
    dom.screenHome = $('screen-home');
    dom.screenPlay = $('screen-play');
    dom.screenResult = $('screen-result');
    dom.homeBest = $('home-best-badge');
    dom.codexCount = $('codex-count');
    dom.teaserWrap = $('teaser-wrap');
    dom.teaserCanvas = $('teaser-canvas');
    dom.teaserFallback = $('teaser-fallback');
    dom.teaserTip = $('teaser-tip');
    dom.diffPicker = $('diff-picker');
    dom.btnStart = $('btn-start');
    dom.btnCodex = $('btn-codex');
    dom.btnRank = $('btn-rank');
    dom.btnSoundHome = $('btn-sound-home');
    dom.startupStatus = $('startup-status');
    dom.btnBack = $('btn-back');
    dom.hudLevel = $('hud-level');
    dom.hudBossBadge = $('hud-boss-badge');
    dom.hudTheme = $('hud-theme');
    dom.hudScore = $('hud-score');
    dom.btnSound = $('btn-sound');
    dom.timerFill = $('timer-fill');
    dom.hudMission = $('hud-mission');
    dom.hudTarget = $('hud-target');
    dom.hudTime = $('hud-time');
    dom.buffStrip = $('buff-strip');
    dom.boardStage = $('board-stage');
    dom.boardFrame = $('board-frame');
    dom.gameCanvas = $('game-canvas');
    dom.freezeVeil = $('freeze-veil');
    dom.floatLayer = $('float-layer');
    dom.comboBanner = $('combo-banner');
    dom.btnSkillHint = $('btn-skill-hint');
    dom.btnSkillFreeze = $('btn-skill-freeze');
    dom.hintCount = $('hint-count');
    dom.freezeCount = $('freeze-count');
    dom.hudMult = $('hud-mult');
    dom.resGradeStamp = $('res-grade-stamp');
    dom.resTitle = $('res-title');
    dom.resRoast = $('res-roast');
    dom.resLevel = $('res-level');
    dom.resScore = $('res-score');
    dom.resCurses = $('res-curses');
    dom.posterCanvas = $('poster-canvas');
    dom.btnReveal = $('btn-reveal');
    dom.btnSavePoster = $('btn-save-poster');
    dom.btnCommentPk = $('btn-comment-pk');
    dom.btnPostNote = $('btn-post-note');
    dom.btnShareImg = $('btn-share-img');
    dom.btnRetry = $('btn-retry');
    dom.btnHomeFromRes = $('btn-home-from-res');
    dom.btnReward = $('btn-reward');
    dom.modalRogue = $('modal-rogue');
    dom.modalRogueSheet = $('modal-rogue-sheet');
    dom.roguePill = $('rogue-pill');
    dom.rogueTitle = $('rogue-title');
    dom.rogueSub = $('rogue-sub');
    dom.rogueCards = $('rogue-cards');
    dom.modalPanel = $('modal-panel');
    dom.panelTitle = $('panel-title');
    dom.panelBody = $('panel-body');
    dom.btnClosePanel = $('btn-close-panel');
    dom.toast = $('toast');

    bindEvents();
    initTeaser();
    dom.startupStatus.textContent = 'v2 已就绪 · 选难度开启诅咒挑战';

    await global.XHSBridge.applyWindowAvoidance();
    var saved = await global.XHSBridge.getLocalData(STORAGE_KEY, null);
    if (saved && typeof saved.bestLevel === 'number') {
      state.save = {
        bestLevel: saved.bestLevel || 0,
        bestScore: saved.bestScore || 0,
        codex: Array.isArray(saved.codex) ? saved.codex : []
      };
    }
    updateHomeStats();

    state.caps = await global.XHSBridge.detectCapabilities();
    if (state.caps.canRank) dom.btnRank.hidden = false;
    if (state.caps.canShare) dom.btnShareImg.hidden = false;
    if (state.caps.canReward) dom.btnReward.hidden = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}(typeof window !== 'undefined' ? window : {}));
