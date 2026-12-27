import { drawBirdRearView } from './birdSprites.js';

export function getFlightStyle(bird) {
  const id = bird?.id || 'shijukara';
  if (['shimaenaga', 'enaga_proto', 'raicho'].includes(id)) {
    return { kind: 'fluffy', label: 'ふわもこ浮遊型（降下がとても緩やか）', steer: 2.5, drag: 0.89, climb: 2.1, sink: 0.18, magnet: 36 };
  }
  if (['hoshigarasu', 'iwahibari', 'yamasemi'].includes(id)) {
    return { kind: 'soarer', label: '上昇気流マスター（気流で一気に上昇！）', steer: 2.7, drag: 0.90, climb: 3.2, sink: 0.34, magnet: 36 };
  }
  if (['kibatan', 'youmu', 'onagahirohashi', 'kawagarasu'].includes(id)) {
    return { kind: 'glider', label: '大翼グライダー型（滑らかな大旋回＆拾いやすい）', steer: 2.2, drag: 0.94, climb: 2.4, sink: 0.28, magnet: 46 };
  }
  return { kind: 'acrobat', label: '軽快アクロバット型（小回りが利く！）', steer: 3.4, drag: 0.85, climb: 2.3, sink: 0.32, magnet: 36 };
}

export const GLIDE_THEMES = {
  maruyama: {
    name: '円山', startAlt: 120, minAlt: 100, targetAlt: 320, maxCap: 330, altScale: 1 / 3,
    windDrift: 0.0, thermalBoost: 1.0, windLabel: '穏やかな森の微風',
    discoveryId: 'maru_sky', landmark: 'maruyama_sapporo',
    groundTop: '#4d7c0f', groundMid: '#2f7a32', groundBot: '#14532d',
    stages: [
      [320, '🗻 遠くに蝦夷富士・羊蹄山＆石狩湾！'],
      [220, '🏙 札幌の街並みと石狩平野が開けた！'],
      [145, '🌳 大通公園とさっぽろテレビ塔が見える！'],
      [0,   '🌲 円山原始林の上空へ上昇中…']
    ]
  },
  yoteizan: {
    name: '羊蹄山', startAlt: 1200, minAlt: 1100, targetAlt: 1950, maxCap: 2050, altScale: 1.0,
    windDrift: 0.08, thermalBoost: 1.0, windLabel: '独立峰の力強い山風',
    discoveryId: 'yotei_sky', landmark: 'yotei_crater',
    groundTop: '#365314', groundMid: '#1f5e2c', groundBot: '#14532d',
    stages: [
      [1950, '🗻 蝦夷富士の火口壁＆洞爺湖・噴火湾の絶景！'],
      [1650, '☁️ 広がる雲海とニセコ連峰が見える！'],
      [1350, '🌲 後志の樹海と半月湖が見えてきた！'],
      [0,    '🌲 羊蹄山の樹林帯から上昇中…']
    ]
  },
  daisetsuzan: {
    name: '大雪山（旭岳）', startAlt: 1550, minAlt: 1450, targetAlt: 2300, maxCap: 2400, altScale: 1.0,
    windDrift: -0.06, thermalBoost: 1.08, windLabel: '高山帯の澄んだ上昇風',
    discoveryId: 'daisetsu_sky', landmark: 'daisetsu_flowers',
    groundTop: '#65a30d', groundMid: '#4d7c0f', groundBot: '#365314',
    stages: [
      [2300, '🌸 神々の遊ぶ庭・大雪山系の大パノラマ！'],
      [2050, '💨 旭岳の噴気孔と姿見の池が眼下に広がる！'],
      [1750, '🌼 色とりどりの高山お花畑が見えてきた！'],
      [0,    '🌲 大雪山・旭岳の麓から上昇中…']
    ]
  },
  rishirizan: {
    name: '利尻山', startAlt: 1000, minAlt: 900, targetAlt: 1750, maxCap: 1850, altScale: 1.0,
    windDrift: 0.22, thermalBoost: 1.05, windLabel: '海上飛行の潮風（右へ流れる）',
    discoveryId: 'rishiri_sky', landmark: 'rishiri_island',
    groundTop: '#0369a1', groundMid: '#0284c7', groundBot: '#075985',
    stages: [
      [1750, '🌊 360度日本海に浮かぶ利尻富士＆礼文島の絶景！'],
      [1480, '🏝 青い海原とサロベツ原野の水平線が開けた！'],
      [1200, '🌲 海に囲まれた利尻島の稜線が見えてきた！'],
      [0,    '🌊 利尻山の海風に乗って上昇中…']
    ]
  },
  akandake: {
    name: '阿寒岳', startAlt: 850, minAlt: 780, targetAlt: 1520, maxCap: 1620, altScale: 1.0,
    windDrift: 0.0, thermalBoost: 1.12, windLabel: '湖畔と火山のぬくもり気流',
    discoveryId: 'akan_sky', landmark: 'akan_lake',
    groundTop: '#15803d', groundMid: '#166534', groundBot: '#14532d',
    stages: [
      [1520, '💎 五色沼オンネトーと雌阿寒岳の青い火口湖！'],
      [1300, '💨 硫黄の噴気と阿寒の原生林が広がる！'],
      [1050, '💧 神秘の湖オンネトーがきらめき始めた！'],
      [0,    '🌲 阿寒岳の原生林から上昇中…']
    ]
  },
  sharidake: {
    name: '斜里岳', startAlt: 900, minAlt: 820, targetAlt: 1580, maxCap: 1680, altScale: 1.0,
    windDrift: -0.10, thermalBoost: 1.0, windLabel: '羽衣の滝の涼やかな谷風',
    discoveryId: 'shari_sky', landmark: 'shari_falls',
    groundTop: '#15803d', groundMid: '#1e6b3a', groundBot: '#14532d',
    stages: [
      [1580, '🌊 オホーツク海と知床連山を一望する大展望！'],
      [1350, '🌾 広大な斜里の畑と清流の渓谷が開けた！'],
      [1100, '💧 段々の白糸「羽衣の滝」が足元に光る！'],
      [0,    '💧 斜里岳の清流から上昇中…']
    ]
  },
  tokachidake: {
    name: '十勝岳', startAlt: 1350, minAlt: 1250, targetAlt: 2100, maxCap: 2200, altScale: 1.0,
    windDrift: 0.14, thermalBoost: 1.25, windLabel: '活火山の強い熱上昇気流（上昇UP!）',
    discoveryId: 'tokachi_sky', landmark: 'tokachi_volcano',
    groundTop: '#9a3412', groundMid: '#7c2d12', groundBot: '#431407',
    stages: [
      [2100, '🌋 グラウンド火口の噴煙と富良野盆地の大展望！'],
      [1820, '💨 赤褐色の火山礫と十勝連峰の稜線が開けた！'],
      [1550, '🔥 活火山の熱い上昇気流が吹き上がる！'],
      [0,    '🌋 十勝岳の火山帯から上昇中…']
    ]
  },
  tomuraushi: {
    name: 'トムラウシ山', startAlt: 1400, minAlt: 1300, targetAlt: 2150, maxCap: 2250, altScale: 1.0,
    windDrift: -0.05, thermalBoost: 0.95, windLabel: '霧海に漂う静かな高山風',
    discoveryId: 'tomuraushi_sky', landmark: 'tomuraushi_rocks',
    groundTop: '#64748b', groundMid: '#475569', groundBot: '#334155',
    stages: [
      [2150, '☁️ 霧海を越えて大雪〜十勝の大縦走路を一望！'],
      [1900, '🪨 巨岩のロックガーデンとトムラウシ公園が見える！'],
      [1620, '🌫 幻想的な白い霧の上へ抜け出した！'],
      [0,    '🪨 トムラウシ山の岩場から上昇中…']
    ]
  },
  poroshiri: {
    name: '幌尻岳', startAlt: 1300, minAlt: 1200, targetAlt: 2080, maxCap: 2180, altScale: 1.0,
    windDrift: 0.08, thermalBoost: 1.05, windLabel: '氷河カールから吹き上がる気流',
    discoveryId: 'poroshiri_sky', landmark: 'poroshiri_cirque',
    groundTop: '#334155', groundMid: '#166534', groundBot: '#052e16',
    stages: [
      [2080, '🏔 おわん形の七つ沼カールと日高の山並み！'],
      [1800, '💧 カール底に点在する青い氷河湖が眼下に光る！'],
      [1520, '🌲 日高の深い原生林と額平川が開けてきた！'],
      [0,    '💧 幌尻岳の沢筋から上昇中…']
    ]
  },
  rausudake: {
    name: '羅臼岳', startAlt: 950, minAlt: 880, targetAlt: 1680, maxCap: 1780, altScale: 1.0,
    windDrift: -0.20, thermalBoost: 1.08, windLabel: '知床の海風（左へ流れる）',
    discoveryId: 'rausu_sky', landmark: 'rausu_shiretoko',
    groundTop: '#0e7490', groundMid: '#166534', groundBot: '#14532d',
    stages: [
      [1680, '🌊 知床半島の尾根越しにオホーツク海＆国後島！'],
      [1420, '🏔 羅臼平と知床連山の雄大な稜線が開けた！'],
      [1180, '🌲 秘境・知床の原生林と大沢の雪渓が見える！'],
      [0,    '🌲 羅臼岳の知床の森から上昇中…']
    ]
  }
};

export function getGlideTheme(mountainId) {
  return GLIDE_THEMES[mountainId] || GLIDE_THEMES.yoteizan;
}

export class SkyGlideSession {
  constructor(mountainId, party, onCollect, onAltitudeMilestone, remainingLoot = 5) {
    this.mountainId = mountainId;
    this.theme = getGlideTheme(mountainId);
    this.party = party;
    this.style = getFlightStyle(party[0]);
    this.onCollect = onCollect;
    this.onAltitudeMilestone = onAltitudeMilestone;
    this.birdX = 320;
    this.vx = 0;
    this.altitude = this.theme.startAlt;
    this.altitudeScale = this.theme.altScale;
    this.maxAltCap = this.theme.maxCap;
    this.maxAltitude = this.altitude;
    this.elapsedSec = 0;
    this.collected = { feathers: 0, nuts: 0 };
    this.remainingLoot = Math.max(0, remainingLoot);
    this.totalPicked = 0;
    this.milestoneReached = false;
    this.inThermal = false;

    this.thermals = [
      { x: 160, y: 360, w: 68 },
      { x: 460, y: 210, w: 68 },
      { x: 310, y: 80, w: 68 }
    ];

    const allSlots = [
      { x: 180, y: 120, kind: 'feather', taken: false },
      { x: 440, y: 240, kind: 'nut', taken: false },
      { x: 300, y: 40, kind: 'feather', taken: false },
      { x: 240, y: -90, kind: 'nut', taken: false },
      { x: 480, y: -180, kind: 'feather', taken: false }
    ];
    this.pickups = allSlots.slice(0, this.remainingLoot);
  }

  steer(dir) {
    this.vx = Math.max(-8, Math.min(8, this.vx + dir * this.style.steer));
  }

  getVistaStage() {
    for (const [minAlt, label] of this.theme.stages) {
      if (this.altitude >= minAlt) return label;
    }
    return this.theme.stages[this.theme.stages.length - 1][1];
  }

  // Delta-time normalized update (dt in seconds; 1/60s => step=1.0, 1/120s => step=0.5)
  update(dt = 1 / 60) {
    const clampedDt = Math.max(0.001, Math.min(0.05, dt));
    const step = clampedDt * 60;
    this.elapsedSec += clampedDt;

    const windDrift = this.theme.windDrift || 0;
    this.birdX = Math.max(44, Math.min(596, this.birdX + (this.vx + windDrift) * step));
    this.vx *= Math.pow(this.style.drag, step);

    let inThermal = false;
    this.thermals.forEach((th) => {
      th.y += 1.4 * step;
      if (th.y > 470) {
        th.y = -40;
        th.x = 70 + Math.floor(Math.random() * 500);
      }
      if (Math.abs(this.birdX - th.x) < th.w * 0.65 && Math.abs(220 - th.y) < 58) {
        inThermal = true;
      }
    });

    this.inThermal = inThermal;
    if (inThermal) {
      const boost = this.theme.thermalBoost || 1.0;
      this.altitude = Math.min(this.maxAltCap, this.altitude + this.style.climb * this.altitudeScale * boost * step);
    } else {
      this.altitude = Math.max(this.theme.minAlt, this.altitude - this.style.sink * this.altitudeScale * step);
    }

    if (this.altitude > this.maxAltitude) this.maxAltitude = this.altitude;

    if (!this.milestoneReached && this.altitude >= this.theme.targetAlt) {
      this.milestoneReached = true;
      if (this.onAltitudeMilestone) this.onAltitudeMilestone(Math.round(this.altitude), this.theme.discoveryId);
    }

    this.pickups.forEach((pk) => {
      if (pk.taken) return;
      pk.y += 1.55 * step;
      if (pk.y > 465) {
        pk.y = -40;
        pk.x = 70 + Math.floor(Math.random() * 500);
      }
      if (this.totalPicked < this.remainingLoot && Math.hypot(this.birdX - pk.x, 220 - pk.y) < this.style.magnet) {
        pk.taken = true;
        this.totalPicked++;
        if (pk.kind === 'feather') this.collected.feathers++;
        else this.collected.nuts++;
        if (this.onCollect) this.onCollect(pk.kind);
      }
    });
  }

  render(ctx, canvas, dt = 1 / 60) {
    this.update(dt);
    const W = canvas.width;
    const H = canvas.height;
    const animTick = Math.floor(this.elapsedSec * 60);
    const altSpan = Math.max(100, this.theme.maxCap - this.theme.minAlt);
    const climbRatio = Math.max(0, Math.min(1, (this.altitude - this.theme.minAlt) / altSpan));
    const panX = (this.birdX - W / 2) * 0.24;
    const vpX = W / 2 - panX;
    const horizonY = Math.round(168 - climbRatio * 24);
    const groundH = H - horizonY;
    const scrollPhase = (this.elapsedSec * 1.15) % 1;

    // 1. Sky dome
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, climbRatio > 0.55 ? '#0369a1' : '#0284c7');
    skyGrad.addColorStop(0.6, climbRatio > 0.55 ? '#38bdf8' : '#7dd3fc');
    skyGrad.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY + 2);

    // Drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 155 + this.elapsedSec * (14 + (i % 3) * 5) - panX * 0.4) % (W + 100) + (W + 100)) % (W + 100) - 50;
      const cy = 28 + (i % 3) * 28;
      ctx.fillRect(cx, cy, 56, 13);
      ctx.fillRect(cx + 10, cy - 7, 34, 9);
    }

    // 2. Ground base gradient
    const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    gGrad.addColorStop(0, this.theme.groundTop);
    gGrad.addColorStop(0.45, this.theme.groundMid);
    gGrad.addColorStop(1, this.theme.groundBot);
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, horizonY, W, groundH);

    // 3. Per-mountain distinct visual landmarks!
    const lm = this.theme.landmark;
    if (lm === 'maruyama_sapporo') {
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.moveTo(0, horizonY); ctx.lineTo(140 - panX * 0.2, horizonY - 18);
      ctx.lineTo(320 - panX * 0.2, horizonY - 12); ctx.lineTo(W, horizonY - 14);
      ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();

      if (this.altitude >= 270) {
        const a3 = Math.min(1, (this.altitude - 270) / 50);
        ctx.fillStyle = `rgba(14, 116, 144, ${a3 * 0.85})`;
        ctx.fillRect(0, horizonY - 6, Math.max(0, vpX - 40), 8);
        const yx = vpX + 165;
        ctx.fillStyle = `rgba(51, 65, 85, ${a3 * 0.92})`;
        ctx.beginPath(); ctx.moveTo(yx - 95, horizonY); ctx.lineTo(yx, horizonY - 68 * a3); ctx.lineTo(yx + 95, horizonY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(255, 255, 255, ${a3 * 0.95})`;
        ctx.beginPath(); ctx.moveTo(yx - 22, horizonY - 52 * a3); ctx.lineTo(yx, horizonY - 68 * a3); ctx.lineTo(yx + 22, horizonY - 52 * a3); ctx.closePath(); ctx.fill();
      }

      if (this.altitude >= 220) {
        const a2 = Math.min(1, (this.altitude - 220) / 45);
        ctx.fillStyle = `rgba(100, 116, 139, ${a2 * 0.88})`;
        for (let i = -5; i <= 5; i++) {
          if (i === 0) continue;
          const bx = vpX + i * 26 - 9;
          const bh = 10 + ((Math.abs(i) * 7 + 5) % 18);
          ctx.fillRect(bx, horizonY - bh, 18, bh);
        }
      }

      if (this.altitude >= 145) {
        const a1 = Math.min(1, (this.altitude - 145) / 38);
        const tx = vpX;
        ctx.fillStyle = `rgba(220, 38, 38, ${a1})`;
        ctx.beginPath(); ctx.moveTo(tx - 10, horizonY); ctx.lineTo(tx - 3, horizonY - 40); ctx.lineTo(tx + 3, horizonY - 40); ctx.lineTo(tx + 10, horizonY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${a1})`;
        ctx.fillRect(tx - 9, horizonY - 26, 18, 7);
        ctx.fillStyle = `rgba(15, 23, 42, ${a1 * 0.85})`;
        ctx.fillRect(tx - 5, horizonY - 24, 10, 3);
        ctx.fillStyle = `rgba(248, 250, 252, ${a1})`;
        ctx.fillRect(tx - 1, horizonY - 50, 2, 11);
      }

      const forestEdgeY = horizonY + Math.round(groundH * (0.58 - climbRatio * 0.10));
      const cityAlpha = Math.max(0, Math.min(1, (this.altitude - 140) / 70));
      if (cityAlpha > 0.05) {
        ctx.fillStyle = `rgba(100, 116, 139, ${cityAlpha * 0.72})`;
        ctx.fillRect(0, horizonY, W, forestEdgeY - horizonY);
        for (let i = 0; i < 6; i++) {
          const z0 = (i + scrollPhase) / 6;
          const y0 = horizonY + Math.pow(z0, 1.5) * (forestEdgeY - horizonY);
          const bh = Math.max(3, 5 + z0 * 10);
          ctx.fillStyle = `rgba(226, 232, 240, ${cityAlpha * 0.3})`;
          ctx.fillRect(0, y0, W, 1);
          for (let col = -4; col <= 4; col++) {
            if (col === 0) continue;
            const spread = 0.28 + z0 * 0.85;
            const bx = vpX + col * 56 * spread;
            const bw = Math.max(6, 30 * spread);
            ctx.fillStyle = `rgba(148, 163, 184, ${cityAlpha * 0.85})`;
            ctx.fillRect(bx - bw / 2, y0 + 1, bw, bh);
          }
        }
        ctx.fillStyle = `rgba(74, 222, 128, ${cityAlpha * 0.88})`;
        ctx.beginPath();
        ctx.moveTo(vpX - 8, horizonY); ctx.lineTo(vpX + 8, horizonY);
        ctx.lineTo(vpX + 36, forestEdgeY); ctx.lineTo(vpX - 36, forestEdgeY);
        ctx.closePath(); ctx.fill();
      }

      ctx.fillStyle = '#1b5e20';
      ctx.beginPath();
      ctx.moveTo(0, forestEdgeY + 12); ctx.lineTo(W * 0.25, forestEdgeY - 8);
      ctx.lineTo(W * 0.5, forestEdgeY - 14); ctx.lineTo(W * 0.75, forestEdgeY - 8);
      ctx.lineTo(W, forestEdgeY + 12); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      for (let t = 0; t < 18; t++) {
        const z = ((t / 18) + scrollPhase * 0.9) % 1;
        const ty = forestEdgeY - 4 + Math.pow(z, 1.35) * (H - forestEdgeY + 8);
        const side = (t % 2 === 0 ? -1 : 1);
        const lane = 0.12 + ((t * 37) % 100) / 100 * 0.86;
        const tx = vpX + side * lane * (45 + z * 300);
        const r = 7 + z * 14;
        ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(tx, ty + 2, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = t % 3 === 0 ? '#22c55e' : '#16a34a'; ctx.beginPath(); ctx.arc(tx - r * 0.15, ty - r * 0.15, r * 0.78, 0, Math.PI * 2); ctx.fill();
      }
    } else if (lm === 'daisetsu_flowers') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, horizonY); ctx.lineTo(160 - panX * 0.2, horizonY - 42);
      ctx.lineTo(vpX, horizonY - 56); ctx.lineTo(W - 120 - panX * 0.2, horizonY - 36);
      ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      for (let s = 0; s < 4; s++) {
        const sy = horizonY - 22 - ((animTick + s * 16) % 52);
        ctx.beginPath(); ctx.arc(vpX - 28 + s * 16, sy, 10 + s * 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(vpX + 75, horizonY + 38, 22, 0, Math.PI * 2); ctx.fill();
      const flowerColors = ['#fde047', '#f472b6', '#ffffff', '#c084fc'];
      for (let t = 0; t < 30; t++) {
        const z = ((t / 30) + scrollPhase) % 1;
        const ty = horizonY + 12 + Math.pow(z, 1.7) * (groundH - 12);
        const side = t % 2 === 0 ? -1 : 1;
        const lane = 0.08 + ((t * 43) % 100) / 100 * 0.88;
        const tx = vpX + side * lane * (35 + z * 310);
        ctx.fillStyle = flowerColors[t % flowerColors.length];
        ctx.beginPath(); ctx.arc(tx, ty, 3 + z * 7, 0, Math.PI * 2); ctx.fill();
      }
    } else if (lm === 'rishiri_island') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
      for (let i = 0; i < 12; i++) {
        const z = ((i / 12) + scrollPhase) % 1;
        const wy = horizonY + 8 + Math.pow(z, 1.65) * (groundH - 10);
        const wx = ((i * 137 - panX * 0.5) % W + W) % W;
        ctx.fillRect(wx - 28, wy, 56, 2 + z * 2);
      }
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(40, horizonY); ctx.lineTo(95, horizonY - 18); ctx.lineTo(160, horizonY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(vpX - 150, H); ctx.lineTo(vpX - 85, horizonY + 52);
      ctx.lineTo(vpX, horizonY + 24); ctx.lineTo(vpX + 85, horizonY + 52);
      ctx.lineTo(vpX + 150, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(vpX, horizonY + 75, 42, 0, Math.PI * 2); ctx.fill();
    } else if (lm === 'akan_lake') {
      // Mt. Meakan volcanic cone with crater notch + sulfur plume on horizon!
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.moveTo(vpX - 150, horizonY + 12); ctx.lineTo(vpX - 42, horizonY - 54);
      ctx.lineTo(vpX - 18, horizonY - 42); ctx.lineTo(vpX + 18, horizonY - 58);
      ctx.lineTo(vpX + 145, horizonY + 12); ctx.closePath(); ctx.fill();
      // Volcanic sulfur steam plume
      ctx.fillStyle = 'rgba(255, 255, 255, 0.80)';
      for (let s = 0; s < 4; s++) {
        const sy = horizonY - 46 - ((animTick + s * 14) % 44);
        ctx.beginPath(); ctx.arc(vpX - 16 + s * 9, sy, 8 + s * 2, 0, Math.PI * 2); ctx.fill();
      }
      // Onneto Goshikinuma (emerald-to-sapphire crescent lake nestled at the volcano's foot!)
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.moveTo(vpX - 185, horizonY + 95); ctx.lineTo(vpX - 95, horizonY + 42);
      ctx.lineTo(vpX + 65, horizonY + 54); ctx.lineTo(vpX + 135, horizonY + 115);
      ctx.lineTo(vpX - 25, horizonY + 145); ctx.lineTo(vpX - 165, horizonY + 135);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.moveTo(vpX - 130, horizonY + 92); ctx.lineTo(vpX - 55, horizonY + 56);
      ctx.lineTo(vpX + 45, horizonY + 68); ctx.lineTo(vpX + 80, horizonY + 110);
      ctx.lineTo(vpX - 30, horizonY + 122); ctx.closePath(); ctx.fill();
      // Shoreline spruce trees
      for (let t = 0; t < 12; t++) {
        const tx = vpX - 220 + t * 40;
        const ty = horizonY + 150 + (t % 2) * 28;
        ctx.fillStyle = '#14532d'; ctx.beginPath(); ctx.arc(tx, ty, 12, 0, Math.PI * 2); ctx.fill();
      }
    } else if (lm === 'shari_falls') {
      // Distant Okhotsk Sea blue strip on horizon
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, horizonY - 6, W, 10);
      // 3-Tiered Hagoromo-no-Taki Waterfall cascading down dark rocky cliff terraces!
      for (let tier = 0; tier < 3; tier++) {
        const ty = horizonY + 18 + tier * 68;
        const tw = 90 + tier * 58;
        // Dark rocky cliff ledge
        ctx.fillStyle = '#475569';
        ctx.fillRect(vpX - tw, ty, tw * 2, 20);
        // Cascading white-blue waterfall curtain
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(vpX - tw * 0.45, ty + 14, tw * 0.9, 54);
        // Animated white water streaks & foamy splash pool
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        const fOff = (animTick * 2 + tier * 11) % 24;
        for (let s = -2; s <= 2; s++) {
          ctx.fillRect(vpX + s * (tw * 0.14) - 2, ty + 16 + fOff * 0.6, 4, 24);
        }
        ctx.beginPath();
        ctx.arc(vpX - tw * 0.25, ty + 66, 12, 0, Math.PI * 2);
        ctx.arc(vpX, ty + 68, 15, 0, Math.PI * 2);
        ctx.arc(vpX + tw * 0.25, ty + 66, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (lm === 'poroshiri_cirque') {
      // Hidaka ridge silhouette
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(0, horizonY); ctx.lineTo(130 - panX * 0.2, horizonY - 38);
      ctx.lineTo(vpX, horizonY - 48); ctx.lineTo(W - 110 - panX * 0.2, horizonY - 34);
      ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();
      // Bowl-shaped Glacial Cirque (おわん形の七つ沼カール!)
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(vpX - 240, horizonY + 10);
      ctx.lineTo(vpX - 180, horizonY + 135);
      ctx.lineTo(vpX - 85, horizonY + 178);
      ctx.lineTo(vpX + 85, horizonY + 178);
      ctx.lineTo(vpX + 180, horizonY + 135);
      ctx.lineTo(vpX + 240, horizonY + 10);
      ctx.closePath(); ctx.fill();
      // Inner lush alpine bowl floor
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(vpX - 175, horizonY + 34);
      ctx.lineTo(vpX - 130, horizonY + 125);
      ctx.lineTo(vpX - 65, horizonY + 158);
      ctx.lineTo(vpX + 65, horizonY + 158);
      ctx.lineTo(vpX + 130, horizonY + 125);
      ctx.lineTo(vpX + 175, horizonY + 34);
      ctx.closePath(); ctx.fill();
      // Glacial cirque lakes (七つ沼: multiple sparkling blue tarns nested in the bowl!)
      const tarns = [[-68, 78, 22], [12, 92, 28], [76, 82, 20], [-28, 128, 18], [48, 126, 16]];
      tarns.forEach(([ox, oy, r]) => {
        ctx.fillStyle = '#0284c7';
        ctx.beginPath(); ctx.arc(vpX + ox, horizonY + oy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.arc(vpX + ox - r * 0.25, horizonY + oy - r * 0.25, r * 0.35, 0, Math.PI * 2); ctx.fill();
      });
    } else if (lm === 'tokachi_volcano') {
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath(); ctx.arc(vpX, horizonY + 62, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.arc(vpX, horizonY + 62, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let s = 0; s < 5; s++) {
        ctx.beginPath(); ctx.arc(vpX + s * 12, horizonY - 10 - ((animTick + s * 14) % 58), 12 + s * 2, 0, Math.PI * 2); ctx.fill();
      }
    } else if (lm === 'tomuraushi_rocks') {
      for (let r = 0; r < 14; r++) {
        const z = ((r / 14) + scrollPhase) % 1;
        const ry = horizonY + 12 + Math.pow(z, 1.7) * (groundH - 12);
        const rx = vpX + (r % 2 === 0 ? -1 : 1) * (30 + ((r * 59) % 240));
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(rx - 8, ry - 5, 16 + z * 12, 10 + z * 8);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(0, horizonY + 6, W, 36);
    } else if (lm === 'rausu_shiretoko') {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(vpX, horizonY, W - vpX, groundH);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(vpX + 90, horizonY); ctx.lineTo(vpX + 185, horizonY - 24); ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(0, horizonY); ctx.lineTo(140 - panX * 0.2, horizonY - 34);
      ctx.lineTo(300 - panX * 0.2, horizonY - 18); ctx.lineTo(480 - panX * 0.2, horizonY - 38);
      ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();
      if (this.altitude >= 1600) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillRect(0, horizonY + 4, W, 34);
      }
      if (this.altitude >= 1900) {
        ctx.fillStyle = 'rgba(2, 132, 199, 0.85)';
        ctx.fillRect(vpX + 70, horizonY + 22, 150, 22);
      }
    }

    // 4. Rising Thermal Updraft Columns
    this.thermals.forEach((th) => {
      const depth = Math.max(0.15, Math.min(1.2, (th.y + 40) / 360));
      const drawY = horizonY + 18 + depth * (H - horizonY - 85);
      const colW = th.w * (0.45 + depth * 0.65);
      const colH = 68 * (0.5 + depth * 0.6);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(th.x - colW / 2, drawY - colH / 2, colW, colH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const wy = drawY + colH * 0.35 - ((animTick * 2 + k * 22) % Math.max(20, Math.floor(colH * 0.85)));
        ctx.beginPath();
        ctx.moveTo(th.x - colW * 0.28, wy); ctx.lineTo(th.x, wy - 7); ctx.lineTo(th.x + colW * 0.28, wy);
        ctx.stroke();
      }
    });

    // 5. Floating Pickups
    this.pickups.forEach((pk) => {
      if (pk.taken) return;
      const depth = Math.max(0.2, Math.min(1.15, (pk.y + 40) / 360));
      const drawY = horizonY + 24 + depth * (H - horizonY - 90);
      const r = Math.max(7, Math.round(9 * (0.65 + depth * 0.45)));
      ctx.fillStyle = pk.kind === 'feather' ? '#fef08a' : '#d97706';
      ctx.beginPath(); ctx.arc(pk.x, drawY, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText(pk.kind === 'feather' ? '🪶' : '🌰', pk.x, drawY + 4);
    });

    if (this.inThermal) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      for (let s = 0; s < 6; s++) {
        const sx = (s * 113 + animTick * 7) % W;
        const sy = (s * 79 + animTick * 14) % H;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 26); ctx.stroke();
      }
    }

    // 6. Behind-the-Bird Party V-Formation
    const drawOrder = this.party.map((b, i) => ({ b, i })).reverse();
    drawOrder.forEach(({ b, i }) => {
      const ox = i === 0 ? 0 : (i % 2 === 1 ? -58 * Math.ceil(i / 2) : 58 * Math.ceil(i / 2));
      const oy = i === 0 ? 0 : -24 * Math.ceil(i / 2);
      const sprSize = i === 0 ? 64 : 48;
      const bx = this.birdX + ox - sprSize / 2;
      const by = 296 + oy - sprSize / 2;
      const bStyle = getFlightStyle(b);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath();
      ctx.arc(this.birdX + ox, by + sprSize + 24 + climbRatio * 12, sprSize * 0.25, 0, Math.PI * 2);
      ctx.fill();

      drawBirdRearView(ctx, bx, by, sprSize, b, {
        tick: animTick + i * 9,
        bankAngle: Math.max(-0.42, Math.min(0.42, this.vx * 0.065)),
        inThermal: Boolean(this.inThermal),
        flightKind: bStyle.kind
      });
    });

    // 7. Sky HUD with Mountain Name, Wind Character & Vista Stage!
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(10, 10, 480, 98);
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    ctx.fillText(`🌬 ${this.theme.name} 大空滑空 | 風: ${this.theme.windLabel}`, 18, 28);
    ctx.fillStyle = '#86efac';
    ctx.fillText(`景色: ${this.getVistaStage()}`, 18, 46);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(`飛行特性: ${this.style.label}`, 18, 64);
    ctx.fillStyle = '#ffffff';
    const altCapMark = this.altitude >= this.maxAltCap - 1 ? '（最高到達）' : '';
    ctx.fillText(`高度: ${Math.round(this.altitude)}m / 目標${this.theme.targetAlt}m${altCapMark}  残り拾得:${Math.max(0, this.remainingLoot - this.totalPicked)}  🪶羽:${this.collected.feathers}  🌰どんぐり:${this.collected.nuts * 15}`, 18, 82);
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 11px monospace';
    ctx.fillText('目的: 白い気流に乗って目標高度で「空の発見」登録＆羽(素材)・木の実(どんぐり)を拾おう！', 18, 100);
  }
}
