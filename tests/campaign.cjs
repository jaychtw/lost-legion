// Run directly with Node. No browser, timers, fixtures or third-party packages.
'use strict';
const assert = require('node:assert/strict');
require('../src/game.js');
const { Campaign } = globalThis.Legion;
const expected = [['2', '3', '4'], ['1', '4', '2'], ['3', '1', '24'],
                  ['4', '32', '14'], ['23', '41', '243']];
const windows = [3.5, 2.5, 2, 1.6, 1.3];
const near = (actual, value) => assert.ok(Math.abs(actual - value) < 1e-8, actual + ' vs ' + value);

function approach(c) {
  assert.equal(c.s.phase, 'march');
  c.step(3.4);
  assert.equal(c.s.phase, 'threat');
}
function resolve(c) {
  c.step(c.s.window);
  assert.equal(c.s.locked, true);
  c.step(c.s.follow + 1e-6);
}
function freeze(c) {
  c.s.paused = true;
  const before = { ...c.s };
  assert.equal(c.order(1), false);
  c.step(60);
  assert.deepEqual(c.s, before);
  c.s.paused = false;
}

// Reach each threat through the campaign with all four orders unlocked.
for (let threat = 1; threat <= 4; threat++) {
  for (let stance = 1; stance <= 4; stance++) {
    const c = new Campaign(), s = c.s;
    c.start([0, 2, 2, 3, 4][threat]);
    if (threat === 2) {
      for (const counter of [1, 4]) {
        assert.ok(c.order(counter)); // pre-position while marching
        approach(c);
        resolve(c);
        assert.equal(s.phase, 'impact');
        c.step(1.65);
      }
    }
    approach(c);
    assert.equal(s.threat, threat);
    assert.ok(c.order(stance));
    const hits = s.hits, won = stance === threat;
    resolve(c);
    assert.equal(s.phase, won ? 'impact' : 'rout');
    assert.equal(s.hits, hits + Number(won));
    assert.equal(s.losses, Number(!won));
    assert.equal(c.order(threat), false);
    if (!won) {
      const level = s.level;
      c.step(1.549);
      assert.equal(s.phase, 'rout');
      c.step(.002);
      assert.deepEqual([s.phase, s.level, s.wave, s.stance, s.distance, s.shift, s.locked],
                       ['march', level, 1, 1, 0, 0, false]);
    }
  }
}

// Tutorial gates, pause, last legal input, and a late order during follow-through.
{
  const c = new Campaign(), s = c.s;
  c.step(12);
  assert.equal(s.t, 0);
  assert.equal(c.order(1), false);
  c.start();
  for (const bad of [0, -1, 1.2, '1', NaN, 2, 3, 4, 5]) assert.equal(c.order(bad), false);
  freeze(c);
  approach(c);
  assert.equal(s.unlocked, 2);
  c.step(s.window - .001);
  assert.ok(s.left > 0);
  freeze(c);
  assert.ok(c.order(2));
  c.step(.001);
  assert.equal(s.left, 0);
  assert.equal(s.locked, true);
  assert.equal(c.order(1), false);
  near(s.follow, .689);
  freeze(c);
  c.step(s.follow - .001);
  assert.equal(s.phase, 'threat');
  c.step(.002);
  assert.equal(s.phase, 'impact');
  freeze(c);
  c.start(5);
  approach(c);
  assert.equal(s.feint, true);
  c.step(s.window);
  assert.equal(s.threat, 3);
  assert.ok(c.order(2)); // keeping the decoy's counter must fail
  c.step(s.window);
  assert.equal(c.order(3), false);
  c.step(.2);
  assert.equal(s.phase, 'rout');
  freeze(c);
  c.restart();
  assert.deepEqual([s.level, s.wave, s.shift, s.feint, s.losses], [5, 1, 0, false, 1]);
}

// Every signal, including both changes in the last wave, in both timing modes.
for (const assist of [false, true]) {
  const events = [];
  const c = new Campaign(e => events.push(e)), s = c.s;
  s.assist = assist;
  s.reduce = assist;
  c.start();
  for (let l = 0; l < 5; l++) for (let w = 0; w < 3; w++) {
    assert.deepEqual([s.level, s.wave], [l + 1, w + 1]);
    approach(c);
    const signals = expected[l][w];
    for (let j = 0; j < signals.length; j++) {
      const decoy = j < signals.length - 1;
      assert.deepEqual([s.phase, s.shift, s.threat, s.feint, s.locked, s.left],
                       ['threat', j, Number(signals[j]), decoy, false, 1]);
      assert.equal(s.unlocked, l === 0 ? w + 2 : 4);
      near(s.window, (decoy ? 1.42 - (l + 1) * .106 : windows[l]) * (assist ? 1.55 : 1));
      assert.ok(c.order(s.threat));
      if (decoy) {
        freeze(c);
        c.step(s.window);
        assert.equal(s.hits, 3 * l + w);
      } else resolve(c);
    }
    assert.equal(s.phase, 'impact');
    assert.equal(s.hits, 3 * l + w + 1);
    c.step(1.65);
  }
  assert.deepEqual([s.phase, s.hits, s.losses], ['end', 15, 0]);
  assert.equal(c.order(1), false);
  for (const [name, count] of [['threat', 22], ['commit', 15], ['impact', 15], ['rout', 0], ['end', 1]])
    assert.equal(events.filter(e => e === name).length, count);
  c.start();
  assert.deepEqual([s.level, s.wave, s.stance, s.hits, s.unlocked], [1, 1, 1, 0, 1]);
}
console.log('PASS — 16 counters, 15 waves, 22 signals, normal/assist timing, pause, retry and victory.');
