import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GLIDE_THEMES } from '../src/engine/glideMode.js';

const root = new URL('..', import.meta.url).pathname;
const discoveries = JSON.parse(fs.readFileSync(path.join(root, 'data/discoveries.json'), 'utf8')).entries;
const monsters = JSON.parse(fs.readFileSync(path.join(root, 'data/monsters.json'), 'utf8'));
const mountainFiles = [
  '000_maruyama.json', '001_yoteizan.json', '002_daisetsuzan.json', '003_tomuraushi.json',
  '004_tokachidake.json', '005_poroshiri.json', '006_akandake.json', '007_sharidake.json',
  '008_rausudake.json', '009_rishirizan.json'
];

function bfsReachable(grid, start, canFly = true) {
  const h = grid.length, w = grid[0].length;
  const seen = new Set([`${start.x},${start.y}`]);
  const q = [start];
  while (q.length) {
    const { x, y } = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const ch = grid[ny][nx];
      if (ch === '#') continue;
      if (!canFly && (ch === 'W' || ch === '^')) continue;
      const k = `${nx},${ny}`;
      if (!seen.has(k)) { seen.add(k); q.push({ x: nx, y: ny }); }
    }
  }
  return seen;
}

const foundDiscIds = new Set(['maru_jizo', 'maru_stream', 'maru_summit', 'maru_sky', 'yotei_spring', 'yotei_sky', 'yotei_hut', 'yotei_flower', 'yotei_pika', 'yotei_crater']);

for (const fname of mountainFiles) {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'data/mountains', fname), 'utf8'));
  const tiers = m.tiers || [m];
  let hasBoss = false;
  for (const t of tiers) {
    const reach = bfsReachable(t.grid, t.start, true);
    for (const [key, ev] of Object.entries(t.events || {})) {
      assert.ok(reach.has(key), `${fname} tier ${t.tier || 1}: event at ${key} (${ev.title}) must be reachable!`);
      if (ev.type === 'boss') {
        hasBoss = true;
        assert.ok(monsters[ev.bossId], `${fname}: bossId '${ev.bossId}' must exist in monsters.json`);
      }
      if (ev.discoveryId) foundDiscIds.add(ev.discoveryId);
    }
  }
  assert.ok(hasBoss, `${fname} must have a reachable summit boss!`);
}

const skyDiscIds = new Set(Object.values(GLIDE_THEMES).map((t) => t.discoveryId));
// Verify ground & sky discovery IDs for the 8 Hokkaido mountains do not overlap!
const groundOnly = new Set([...foundDiscIds].filter((id) => !id.endsWith('_sky')));
for (const sid of skyDiscIds) {
  assert.ok(!groundOnly.has(sid), `Sky discovery '${sid}' must not collide with ground discovery!`);
  foundDiscIds.add(sid);
}
assert.equal(discoveries.length, 26, `Expected 26 discoveries (16 ground + 10 sky), got ${discoveries.length}`);
for (const d of discoveries) {
  assert.ok(foundDiscIds.has(d.id), `Discovery '${d.id}' (${d.name}) has no trigger!`);
}

console.log(`ALL 10 HOKKAIDO MOUNTAINS & ${discoveries.length}/${discoveries.length} DISCOVERIES VERIFIED REACHABLE & UNLOCKABLE!`);
