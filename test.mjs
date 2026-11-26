import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Engine = require('./dist/game.js');

// 1. Seed determinism check (procedural-gen §1 & roguelike §7)
const a5 = Engine.generateLevel(5, 'normal', ['cleaner'], ['curse_decoy'], 4242);
const b5 = Engine.generateLevel(5, 'normal', ['cleaner'], ['curse_decoy'], 4242);
assert.deepEqual(a5, b5, 'same seed must generate identical level');

// 2. 200-seed sweep x 15 levels = 3,000 generated levels (procedural-gen Pattern 4)
const modeHistogram = {};
let bossCount = 0;
let multiTargetCount = 0;
for (let seed = 1; seed <= 200; seed += 1) {
  let prevMode = null;
  for (let lv = 1; lv <= 15; lv += 1) {
    const data = Engine.generateLevel(lv, 'normal', ['cleaner'], lv >= 4 ? ['curse_decoy', 'curse_alive'] : [], seed * 37);
    assert.ok(data.oddIndices.length >= 1, 'at least 1 anomaly target');
    assert.equal(new Set(data.oddIndices).size, data.oddIndices.length, 'oddIndices must be unique');
    for (const idx of data.oddIndices) {
      assert.ok(idx >= 0 && idx < data.total, 'oddIndex in bounds');
      assert.equal(data.eliminated[idx], undefined, 'oddIndex never eliminated');
    }
    if (lv >= 4) {
      assert.notEqual(data.modeId, prevMode, `no back-to-back duplicate mode at seed=${seed} lv=${lv}`);
    }
    prevMode = data.modeId;
    modeHistogram[data.modeId] = (modeHistogram[data.modeId] || 0) + 1;
    if (data.boss) bossCount += 1;
    if (data.oddIndices.length >= 2) multiTargetCount += 1;
    if (data.modeId === 'word' && !data.isAlive) {
      assert.notEqual(data.payload.normalText, data.payload.oddText);
    }
    if (data.modeId === 'color') {
      assert.notEqual(data.payload.normalColor, data.payload.oddColor);
    }
  }
}
assert.equal(Object.keys(modeHistogram).length, 6, 'all 6 gameplay modes exercised');
assert.ok(bossCount > 0 && multiTargetCount > 500, 'boss and multi-target levels active');

// 3. Difficulty & mandatory curse cadence check (level-design + roguelike)
assert.equal(Engine.isBossLevel(5, 'normal'), true);
assert.equal(Engine.isBossLevel(10, 'normal'), true);
assert.equal(Engine.isBossLevel(3, 'hell'), true);
assert.equal(Engine.isBossLevel(6, 'easy'), true);
assert.equal(Engine.calcScoreMultiplier('normal', []), 1.0);
assert.equal(Engine.calcScoreMultiplier('hell', ['curse_flashlight', 'curse_harsh']), 2.7);

// Check casual readability guarantees (3x3 through lv3, color delta >= 16)
assert.equal(Engine.getGridSize(3, 'easy'), 3);
for (let s = 1; s <= 40; s += 1) {
  const lv = Engine.generateLevel(10, 'easy', [], [], s * 17);
  if (lv.modeId === 'color') assert.ok(lv.payload.delta >= 16, 'easy color delta stays readable');
}

// 4. Buff & curse pick uniqueness
const buffs = Engine.pickBuffChoices(['gold_eye', 'shield'], Engine.createRng(99));
assert.equal(buffs.length, 3);
assert.equal(new Set(buffs.map((x) => x.id)).size, 3);
const curses = Engine.pickCurseChoices(['curse_flashlight'], Engine.createRng(99));
assert.equal(curses.length, 2);
assert.ok(curses.every((c) => c.id !== 'curse_flashlight'));

// 5. Game-feel trauma decay check (game-feel §7)
let trauma = 0.8;
for (let f = 0; f < 30; f += 1) trauma = Engine.stepTrauma(trauma, 1.8, 1 / 30);
assert.equal(trauma, 0, 'trauma decays cleanly to 0 within 1s');

console.log('ALL V2 CHECKS PASSED:', {
  sweptLevels: 3000,
  modes: modeHistogram,
  multiTargetLevels: multiTargetCount
});
