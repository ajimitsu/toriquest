import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Minimal real-browser mock DOM + localStorage + fetch
function makeEl(id = '') {
  const listeners = {};
  return {
    id,
    textContent: '読み込み中...',
    _html: '',
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = v; if (v === '') this.children = []; },
    className: '',
    disabled: false,
    dataset: {},
    children: [],
    style: {},
    width: 640,
    height: 440,
    getContext() {
      return {
        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: 'left', globalAlpha: 1,
        save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
        fillRect() {}, strokeRect() {}, clearRect() {}, beginPath() {}, closePath() {},
        moveTo() {}, lineTo() {}, quadraticCurveTo() {}, bezierCurveTo() {}, arc() {}, ellipse() {},
        fill() {}, stroke() {}, fillText() {}, setLineDash() {},
        createLinearGradient() { return { addColorStop() {} }; },
        createRadialGradient() { return { addColorStop() {} }; }
      };
    },
    appendChild(child) { this.children.push(child); return child; },
    addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    click() { if (this.onclick) this.onclick(); (listeners.click || []).forEach((f) => f()); }
  };
}

const elements = {};
for (const id of ['gameCanvas', 'dqMessage', 'dqCommands', 'partyHud', 'envHud', 'layoutToggleBtn', 'btnUp', 'btnDown', 'btnLeft', 'btnRight', 'btnQuickHint', 'btnQuickMenu', 'btnQuickSave']) {
  elements[id] = makeEl(id);
}

const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k)
};
globalThis.document = {
  body: makeEl('body'),
  getElementById: (id) => elements[id] || null,
  createElement: () => makeEl(),
  addEventListener: () => {}
};
globalThis.window = {
  addEventListener: () => {},
  innerWidth: 390,
  innerHeight: 844
};
globalThis.requestAnimationFrame = () => 1;
globalThis.fetch = async (url) => {
  const rel = url.replace(/^\.\//, '');
  const full = path.join(ROOT, rel);
  const txt = fs.readFileSync(full, 'utf8');
  return { ok: true, json: async () => JSON.parse(txt) };
};

// Actually import and boot src/main.js (executes new ToriQuestGame().init()!)
await import('../src/main.js');
await new Promise((r) => setTimeout(r, 80));

// 1. Verify it exited '読み込み中...' into the Title Screen!
assert.ok(!elements.dqMessage.textContent.includes('読み込み中'), `Game stuck on loading! msg=${elements.dqMessage.textContent}`);
assert.ok(elements.dqMessage.textContent.includes('とりクエスト'), `Expected title screen, got: ${elements.dqMessage.textContent}`);
assert.ok(elements.dqCommands.children.length >= 2, 'Title screen must show command buttons');

// 2. Click Version Info button from title & return cleanly
const verBtn = elements.dqCommands.children.find((b) => b.textContent.includes('バージョン情報'));
assert.ok(verBtn, 'Title must have Version Info button');
verBtn.click();
assert.ok(elements.dqMessage.textContent.includes('v1.5.1'), 'Version info must display v1.5.1');
elements.dqCommands.children[0].click(); // back to title!
assert.ok(elements.dqMessage.textContent.includes('とりクエスト'), 'Back button from Version Info must return to title cleanly');

// 3. Start New Game -> Gacha -> Opening Tutorial 1 -> Tutorial 2 -> Explore -> Hint -> Perch Rest!
elements.dqCommands.children[0].click(); // はじめから（ガチャ）
elements.dqCommands.children[0].click(); // この鳥で冒険をはじめる -> Opening Tutorial 1
assert.ok(elements.dqMessage.textContent.includes('はじめての登山ガイド ①/2'), 'Must show Opening Tutorial 1');
elements.dqCommands.children[0].click(); // -> Opening Tutorial 2
assert.ok(elements.dqMessage.textContent.includes('はじめての登山ガイド ②/2'), 'Must show Opening Tutorial 2');
elements.dqCommands.children[0].click(); // -> Maruyama explore!
assert.ok(elements.envHud.innerHTML.includes('🏷 v1.5.1'), 'HUD must render v1.5.1 badge');
elements.btnQuickHint.click(); // Mobile quick Hint button!
assert.ok(elements.dqMessage.textContent.includes('冒険のヒント'), 'Quick Hint button must open Adventure Hint');

console.log('PASS: REAL RUNTIME BOOT & FULL MOBILE/TUTORIAL FLOW SMOKE TEST PASSED!');
process.exit(0);
