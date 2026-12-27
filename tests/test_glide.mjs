import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SkyGlideSession } from '../src/engine/glideMode.js';

// 1. Verify 60Hz vs 120Hz delta-time invariance!
const g60 = new SkyGlideSession('maruyama', [{ id: 'shijukara' }], null, null, 5);
const g120 = new SkyGlideSession('maruyama', [{ id: 'shijukara' }], null, null, 5);
g60.thermals = [{ x: 320, y: 220, w: 200 }];
g120.thermals = [{ x: 320, y: 220, w: 200 }];
g60.steer(1); g120.steer(1);

for (let i = 0; i < 30; i++) g60.update(1 / 60);
for (let i = 0; i < 60; i++) g120.update(1 / 120);

assert.ok(Math.abs(g60.altitude - g120.altitude) < 0.2, `Altitude should match across 60Hz (${g60.altitude}) and 120Hz (${g120.altitude})`);
assert.ok(Math.abs(g60.birdX - g120.birdX) < 1.5, `X pos should match across 60Hz (${g60.birdX}) and 120Hz (${g120.birdX})`);
console.log('PASS: 60Hz vs 120Hz delta-time glide invariance verified!');

// 2. Verify strict per-mountain remainingLoot cap (0 remaining => 0 pickups spawned)
const gZero = new SkyGlideSession('maruyama', [{ id: 'shijukara' }], null, null, 0);
assert.equal(gZero.pickups.length, 0, 'Zero remaining loot must spawn 0 pickups');
const gTwo = new SkyGlideSession('maruyama', [{ id: 'shijukara' }], null, null, 2);
assert.equal(gTwo.pickups.length, 2, '2 remaining loot must spawn exactly 2 pickups');
console.log('PASS: Per-mountain glide loot cap verified!');

// 3. Verify Maruyama Vista progression (Odori -> Sapporo -> Yotei)
g60.altitude = 150; assert.ok(g60.getVistaStage().includes('大通公園'));
g60.altitude = 230; assert.ok(g60.getVistaStage().includes('札幌の街並み'));
g60.altitude = 325; assert.ok(g60.getVistaStage().includes('羊蹄山'));
console.log('PASS: Layered Maruyama panoramic vista progression verified!');

// 4. Verify softlock guard exists in main.js
const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
assert.ok(mainSrc.includes('!this.battle && !this.glide'), 'Quick buttons must be disabled during glide');
assert.ok(mainSrc.includes('if (this.glide) return;'), 'openBanter/quickSave must guard against glide');
console.log('PASS: Glide softlock guards verified in src/main.js!');

// 5. Verify Maruyama 1/3 vertical pacing (1 thermal -> Stage 1 Odori, 2 thermals -> Stage 2 Sapporo, 4 thermals -> Stage 3 Yotei)
const gMaru = new SkyGlideSession('maruyama', [{ id: 'shijukara' }], null, null, 5);
assert.ok(Math.abs(gMaru.altitudeScale - (1 / 3)) < 1e-6, 'Maruyama altitudeScale must be 1/3');

// Simulate 1 full thermal pass (~1.38s = 83 frames at 60fps)
gMaru.thermals = [{ x: gMaru.birdX, y: 163, w: 80 }];
for (let i = 0; i < 83; i++) gMaru.update(1 / 60);
assert.ok(
  gMaru.altitude >= 145 && gMaru.altitude < 220,
  `1 thermal on Maruyama should land in Stage 1 (145-220m), got ${gMaru.altitude.toFixed(1)}m`
);
assert.ok(gMaru.getVistaStage().includes('大通公園'), `Expected Odori stage after 1 thermal, got ${gMaru.getVistaStage()}`);

// Simulate 2nd thermal pass
gMaru.thermals = [{ x: gMaru.birdX, y: 163, w: 80 }];
for (let i = 0; i < 83; i++) gMaru.update(1 / 60);
assert.ok(
  gMaru.altitude >= 220 && gMaru.altitude < 320,
  `2 thermals on Maruyama should land in Stage 2 (220-320m), got ${gMaru.altitude.toFixed(1)}m`
);
assert.ok(gMaru.getVistaStage().includes('札幌の街並み'), `Expected Sapporo stage after 2 thermals, got ${gMaru.getVistaStage()}`);

// Simulate 3rd & 4th thermal passes -> reach Stage 3 (>= 320m)
for (let t = 0; t < 2; t++) {
  gMaru.thermals = [{ x: gMaru.birdX, y: 163, w: 80 }];
  for (let i = 0; i < 83; i++) gMaru.update(1 / 60);
}
assert.ok(gMaru.altitude >= 320, `4 thermals on Maruyama should reach Stage 3 (>=320m), got ${gMaru.altitude.toFixed(1)}m`);
assert.ok(gMaru.getVistaStage().includes('羊蹄山'), `Expected Yotei vista after 4 thermals, got ${gMaru.getVistaStage()}`);
console.log(`PASS: Maruyama 1/3 gradual panorama pacing verified (final ${gMaru.altitude.toFixed(1)}m)!`);

// 6. Verify Yotei retains full 1.0 climb scale
const gYotei = new SkyGlideSession('yotei', [{ id: 'shijukara' }], null, null, 5);
assert.equal(gYotei.altitudeScale, 1.0, 'Yotei altitudeScale must remain 1.0');
gYotei.thermals = [{ x: gYotei.birdX, y: 163, w: 80 }];
for (let i = 0; i < 83; i++) gYotei.update(1 / 60);
assert.ok(gYotei.altitude > 1350 && gYotei.altitude < 1450, `1 thermal on Yotei should gain ~190m from 1200m, got ${gYotei.altitude.toFixed(1)}m`);
console.log(`PASS: Yotei full-speed thermal climb preserved (${gYotei.altitude.toFixed(1)}m after 1 thermal)!`);

// 7. Verify upper altitude cap on Maruyama (330m) and Yotei (2050m) even after many thermals
assert.ok(gMaru.altitude <= 330, `Maruyama altitude must not exceed 330m, got ${gMaru.altitude}`);
for (let t = 0; t < 5; t++) {
  gMaru.thermals = [{ x: gMaru.birdX, y: 163, w: 80 }];
  for (let i = 0; i < 82; i++) gMaru.update(1 / 60);
}
assert.equal(gMaru.altitude, 330, `Maruyama must cap cleanly at 330m, got ${gMaru.altitude}`);

for (let t = 0; t < 10; t++) {
  gYotei.thermals = [{ x: gYotei.birdX, y: 163, w: 80 }];
  for (let i = 0; i < 82; i++) gYotei.update(1 / 60);
}
assert.equal(gYotei.altitude, 2050, `Yotei must cap cleanly at 2050m, got ${gYotei.altitude}`);
console.log('PASS: Altitude caps verified (Maruyama 330m, Yotei 2050m)!');

// 8. Verify unified v1.4.2 / 1.4.2 version strings across package.json, index.html, main.js, saveManager.js & README.md
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const saveMgr = fs.readFileSync(new URL('../src/engine/saveManager.js', import.meta.url), 'utf8');
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
assert.equal(pkg.version, '1.4.2', 'package.json version must be 1.4.2');
assert.ok(html.includes('v1.4.2'), 'index.html must show v1.4.2');
assert.ok(mainSrc.includes('『とりクエスト』v1.4.2'), 'title message in main.js must show v1.4.2');
assert.ok(mainSrc.includes('冒険の書（v1.4.2）'), 'save message in main.js must show v1.4.2');
assert.ok(saveMgr.includes("version: '1.4.2'"), 'saveManager.js payload version must be 1.4.2');
assert.ok(readme.includes('v1.4.2'), 'README.md must show v1.4.2');
assert.ok(!html.includes('v0.9'), 'index.html must have no stale v0.9');
assert.ok(!mainSrc.includes('v0.9'), 'src/main.js must have no stale v0.9');
console.log('PASS: Unified v1.4.2 / 1.4.2 release version strings verified across all files!');

// 9. Verify all 10 Hokkaido mountains have unique glide themes, non-Yotei vista text & unique discoveryId
const hokkaidoIds = ['maruyama', 'yoteizan', 'daisetsuzan', 'rishirizan', 'akandake', 'sharidake', 'tokachidake', 'tomuraushi', 'poroshiri', 'rausudake'];
const seenDisc = new Set();
for (const mid of hokkaidoIds) {
  const g = new SkyGlideSession(mid, [{ id: 'shijukara' }], null, null, 5);
  assert.ok(g.theme && g.theme.name, `${mid} must have a glide theme`);
  if (mid !== 'yoteizan') {
    assert.ok(!g.getVistaStage().includes('羊蹄山'), `${mid} must not show Yotei start vista, got ${g.getVistaStage()}`);
    assert.notEqual(g.theme.discoveryId, 'yotei_sky', `${mid} must not register yotei_sky`);
  }
  seenDisc.add(g.theme.discoveryId);
}
assert.equal(seenDisc.size, 10, 'All 10 Hokkaido mountains must map to 10 distinct glide discoveryIds');
console.log('PASS: All 10 Hokkaido mountain glide themes & unique discovery IDs verified!');

// 10. Verify all 10 mountains have unique landmarks, distinct wind labels & strict *_sky discovery IDs
const landmarks = new Set();
for (const mid of hokkaidoIds) {
  const g = new SkyGlideSession(mid, [{ id: 'shijukara' }], null, null, 5);
  assert.ok(g.theme.discoveryId.endsWith('_sky'), `${mid} sky discoveryId must end with _sky, got ${g.theme.discoveryId}`);
  assert.ok(g.theme.windLabel && g.theme.windLabel.length > 0, `${mid} must have a windLabel`);
  landmarks.add(g.theme.landmark);
}
assert.equal(landmarks.size, 10, 'All 10 Hokkaido mountains must have 10 unique visual landmarks!');
console.log('PASS: All 10 unique Hokkaido landmarks, wind profiles & separated sky discovery IDs verified!');
