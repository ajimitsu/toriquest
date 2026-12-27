import assert from 'node:assert/strict';
import { SaveManager, SAVE_KEY } from '../src/engine/saveManager.js';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear()
};

const legacyCases = [
  { key: 'tori_quest_v01_save', ver: '0.1', state: { mountainId: 'maruyama', x: 5, y: 12, party: [{ id: 'shijukara', name: 'シジュウカラ', hp: 20, maxHp: 20 }] } },
  { key: 'tori_quest_v02_save', ver: '0.2', state: { mountainId: 'maruyama', x: 6, y: 10, materials: { mat_feather: 3 }, party: [{ id: 'yamagara', name: 'ヤマガラ', hp: 24, maxHp: 24 }] } },
  { key: 'tori_quest_v03_save', ver: '0.3', state: { mountainId: 'yotei', x: 8, y: 9, seenBondEvents: ['ev1'], party: [{ id: 'shimaenaga', name: 'シマエナガ', bondLevel: 2, hp: 22, maxHp: 22 }] } },
  { key: 'tori_quest_v04_save', ver: '0.4', state: { mountainId: 'yotei', x: 9, y: 8, sunriseAchieved: ['maruyama'], party: [{ id: 'kisekirei', name: 'キセキレイ', bondLevel: 3, hp: 26, maxHp: 26 }] } },
  { key: 'tori_quest_v05_save', ver: '0.5', state: { mountainId: 'maruyama', x: 4, y: 7, pairAffinity: { 'shijukara_shimaenaga': 4 }, stashedNuts: 2, party: [{ id: 'higara', name: 'ヒガラ', hp: 21, maxHp: 21 }] } },
  { key: 'tori_quest_v06_save', ver: '0.6', state: { mountainId: 'maruyama', x: 3, y: 6, moveMode: 'fly', wingStamina: 7, discoveries: ['maru_jizo'], party: [{ id: 'kogara', name: 'コガラ', hp: 23, maxHp: 23 }] } },
  { key: 'tori_quest_v07_save', ver: '0.7', state: { mountainId: 'yotei', x: 10, y: 5, discoveries: ['maru_jizo', 'yotei_hut'], party: [{ id: 'hoshigarasu', name: 'ホシガラス', hp: 30, maxHp: 30 }] } },
  { key: 'tori_quest_v08_save', ver: '0.8', state: { mountainId: 'yotei', x: 11, y: 4, discoveries: ['maru_summit', 'yotei_crater'], party: [{ id: 'raicho', name: 'ライチョウ', hp: 34, maxHp: 34 }] } },
  { key: 'tori_quest_v09_save', ver: '0.9.3', state: { mountainId: 'maruyama', x: 7, y: 3, discoveries: ['maru_jizo', 'maru_summit'], glideLootCount: { maruyama: 3, yotei: 1 }, party: [{ id: 'shijukara', name: 'シジュウカラ', hp: 28, maxHp: 28 }] } },
  { key: 'tori_quest_v10_save', ver: '1.0.0', state: { mountainId: 'yoteizan', x: 4, y: 4, worldNodes: [{ id: 'maruyama', cleared: true, locked: false }, { id: 'yoteizan', cleared: true, locked: false }], discoveries: ['maru_jizo', 'yotei_hut'], glideLootCount: { maruyama: 5 }, party: [{ id: 'shijukara', name: 'シジュウカラ', hp: 32, maxHp: 32 }] } },
  { key: 'tori_quest_v11_save', ver: '1.2.1', state: { mountainId: 'rishirizan', x: 3, y: 5, discoveries: ['maru_sky', 'rishiri_sea_vista'], glideLootCount: { maruyama: 5, rishirizan: 2 }, party: [{ id: 'shijukara', name: 'シジュウカラ', hp: 36, maxHp: 36 }] } },
  { key: 'tori_quest_v12_save', ver: '1.2.1', state: { mountainId: 'sharidake', x: 4, y: 6, discoveries: ['maru_sky', 'shari_falls_sky'], glideLootCount: { maruyama: 5, sharidake: 3 }, party: [{ id: 'shijukara', name: 'シジュウカラ', hp: 36, maxHp: 36 }] } }
];

for (const tc of legacyCases) {
  store.clear();
  localStorage.setItem(tc.key, JSON.stringify({ version: tc.ver, state: tc.state }));
  assert.equal(SaveManager.hasSave(), true, `hasSave must detect ${tc.key}`);
  const loaded = SaveManager.load();
  assert.ok(loaded, `load must succeed for ${tc.key}`);
  assert.equal(loaded.mountainId, tc.state.mountainId);
  assert.ok(Array.isArray(loaded.discoveries), 'discoveries array normalized');
  assert.ok(typeof loaded.glideLootCount === 'object', 'glideLootCount normalized');
  assert.ok(typeof loaded.wingStamina === 'number', 'wingStamina normalized');
  assert.equal(loaded.party[0].spriteKey, tc.state.party[0].id);
  if (tc.state.glideLootCount) {
    assert.deepEqual(loaded.glideLootCount, tc.state.glideLootCount, 'v0.9 glideLootCount must be preserved');
  }
  const savedV10 = JSON.parse(localStorage.getItem(SAVE_KEY));
  assert.equal(savedV10.version, '1.4.2', 'migrated save must be written as version 1.1.0');
  assert.equal(loaded.worldNodes.length, 10, 'migrated save must upgrade to 10 Hokkaido playable worldNodes');
  console.log(`PASS: ${tc.key} -> ${SAVE_KEY} migration verified!`);
}

console.log('ALL 16 LEGACY SAVE MIGRATION TESTS (v0.1..v1.4.1 -> v1.4.2) PASSED!');
