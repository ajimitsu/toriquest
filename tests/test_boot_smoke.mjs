import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const els = new Map();
function makeEl(id) {
  const el = {
    id, textContent: '', _ih: '', dataset: {}, disabled: false,
    get innerHTML() { return this._ih; },
    set innerHTML(v) { this._ih = String(v); if (v === '') this.children = []; },
    children: [], listeners: {},
    appendChild(c) { this.children.push(c); return c; },
    addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); },
    getContext() {
      const noop = () => {};
      return new Proxy({
        canvas: { width: 640, height: 440 },
        createLinearGradient: () => ({ addColorStop: noop })
      }, { get: (t, p) => (p in t ? t[p] : noop) });
    }
  };
  els.set(id, el);
  return el;
}

['gameCanvas','dqMessage','dqCommands','partyHud','envHud','btnUp','btnDown','btnLeft','btnRight','btnQuickMenu','btnQuickHint','btnQuickSave','layoutToggleBtn'].forEach(makeEl);

globalThis.window = { addEventListener() {}, AudioContext: null, webkitAudioContext: null };
globalThis.document = {
  body: { dataset: {} },
  getElementById: (id) => els.get(id) || null,
  createElement: () => makeEl('dyn_' + Math.random())
};
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
globalThis.performance = { now: () => 0 };
globalThis.requestAnimationFrame = () => 1;
globalThis.fetch = async (url) => {
  const p = path.join(root, url.replace(/^\.\//, ''));
  const txt = fs.readFileSync(p, 'utf8');
  return { ok: true, json: async () => JSON.parse(txt) };
};

// Verify 30 gear items in items.json
const itemsDb = JSON.parse(fs.readFileSync(path.join(root, 'data/items.json'), 'utf8'));
assert.equal(itemsDb.weapons.length, 10, 'Expected 10 weapons');
assert.equal(itemsDb.armors.length, 10, 'Expected 10 armors');
assert.equal(itemsDb.accessories.length, 10, 'Expected 10 accessories');

await import('../src/main.js');
await new Promise((r) => setTimeout(r, 80));

const msg = els.get('dqMessage').textContent;
assert.match(msg, /v1\.6\.0/, 'Title screen should show v1.6.0, got: ' + msg);

const cmds = els.get('dqCommands').children;
assert.ok(cmds.length >= 3, 'Title screen should render command buttons');

// Test Starter Selection with Hints -> Confirm -> Solo Start
cmds[0].onclick();
assert.match(els.get('dqMessage').textContent, /最初の1羽を選ぼう/, 'Starter selection should show hints');
els.get('dqCommands').children[0].onclick(); // pick shijukara
assert.match(els.get('dqMessage').textContent, /シジュウカラ/, 'Confirm screen should show chosen starter');
els.get('dqCommands').children[0].onclick(); // start solo game
assert.match(els.get('dqMessage').textContent, /はじめての登山ガイド/, 'Opening tutorial should show');

// Advance tutorial to mountain exploration
els.get('dqCommands').children[0].onclick();
els.get('dqCommands').children[0].onclick();

// Verify solo start (1 bird in partyHud)
assert.match(els.get('partyHud').innerHTML, /シジュウカラ/, 'Hero should be in partyHud');
assert.ok(!els.get('dqCommands').children.some((b) => b.textContent.includes('全18羽')), 'Instant 18-bird summon should be removed');

// Open Equipment screen and verify it works cleanly
const equipBtn = els.get('dqCommands').children.find((b) => b.textContent.includes('そうび'));
assert.ok(equipBtn, 'Equip button should exist');
equipBtn.onclick();
assert.match(els.get('dqMessage').textContent, /そうび/, 'Equip detail screen should open');

console.log('test_boot_smoke (v1.6.0) PASS');
process.exit(0);
