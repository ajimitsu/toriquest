import { STATUS_LABELS } from '../engine/battleEngine.js';

export class DqWindow {
  constructor() {
    this.msgEl = document.getElementById('dqMessage');
    this.cmdEl = document.getElementById('dqCommands');
    this.partyEl = document.getElementById('partyHud');
    this.infoEl = document.getElementById('envHud');
  }

  setMessage(text) {
    this.msgEl.textContent = text;
  }

  renderHud(state) {
    const timeLabels = { morning: '朝', day: '昼', evening: '夕', night: '夜' };
    const weatherLabels = { clear: '晴れ', fog: '濃霧', high_wind: '強風', storm: '雷雨' };
    const loc = state.mode === 'world' ? '日本列島マップ' : state.currentMap?.name || '探索中';
    const dawnTag = state.sunriseBuff ? ' 🌅ご来光祝福' : '';

    this.infoEl.innerHTML = `
      <span>📍 ${loc}</span>
      <span>🕒 ${timeLabels[state.timeOfDay]}</span>
      <span>🌤 ${weatherLabels[state.weather]}</span>
      <span>🌰 ${state.gold}どんぐり</span>
      <span>${state.moveMode === 'fly' ? '🪽飛ぶ' : '🐾歩く'} 羽ST:${state.wingStamina ?? 10}/10</span>
      <span>✨ 絆${state.bondGauge}%${dawnTag}</span>
      <span>🏷 v1.5.1</span>
    `;

    this.partyEl.innerHTML = state.party.map((b) => {
      const st = b.status ? `<span class="badge-status">${STATUS_LABELS[b.status]}</span>` : '';
      const hpPct = Math.max(0, Math.min(100, Math.round((b.hp / b.maxHp) * 100)));
      const mpPct = Math.max(0, Math.min(100, Math.round((b.mp / Math.max(1, b.maxMp)) * 100)));
      const pinch = b.hp > 0 && hpPct <= 25 ? 'pinch' : '';
      return `
        <div class="bird-card ${b.hp <= 0 ? 'dead' : ''} ${pinch}">
          <div class="bird-name">${b.name} Lv.${b.level} <span class="bond-tag">♥${b.bondLevel || 1}</span> ${st}</div>
          <div class="bar-row">
            <span>HP ${b.hp}/${b.maxHp}</span>
            <div class="bar-track"><div class="bar-fill-hp" style="width:${hpPct}%"></div></div>
          </div>
          <div class="bar-row">
            <span>MP ${b.mp}/${b.maxMp}</span>
            <div class="bar-track"><div class="bar-fill-mp" style="width:${mpPct}%"></div></div>
          </div>
        </div>
      `;
    }).join('');
  }

  setCommands(buttons) {
    this.cmdEl.innerHTML = '';
    buttons.forEach((btn) => {
      const el = document.createElement('button');
      el.className = 'dq-btn';
      el.textContent = btn.label;
      el.disabled = Boolean(btn.disabled);
      el.onclick = btn.onClick;
      this.cmdEl.appendChild(el);
    });
  }
}
