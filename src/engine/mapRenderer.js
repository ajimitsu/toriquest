import { drawDetailedBird } from './birdSprites.js';

function tileHash(x, y) {
  return ((x * 73 + y * 137 + x * y * 19) & 0x7fffffff) % 100;
}

export class MapRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.tick = 0;
  }

  renderSunriseLineup(party, alpha) {
    const { ctx, canvas } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, `rgba(255, 130, 50, ${Math.min(0.92, alpha)})`);
    grad.addColorStop(0.55, `rgba(255, 215, 110, ${Math.min(0.9, alpha)})`);
    grad.addColorStop(1, `rgba(40, 30, 55, ${Math.min(0.85, alpha)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fff7cc';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 165, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d243b';
    ctx.fillRect(0, 290, canvas.width, 150);

    const spacing = 110;
    const startX = (canvas.width - (party.length - 1) * spacing) / 2 - 28;
    party.forEach((b, i) => {
      drawDetailedBird(ctx, startX + i * spacing, 244, 56, b, { tick: this.tick + i * 7 });
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🌅 山頂のご来光 — 仲間たちと朝日を見つめる', canvas.width / 2, 56);
  }

  renderWorldMap(state) {
    const { ctx, canvas } = this;
    this.tick++;

    // Rich layered ocean gradient
    const ocean = ctx.createLinearGradient(0, 0, 0, canvas.height);
    ocean.addColorStop(0, '#0b3566');
    ocean.addColorStop(0.5, '#134e8a');
    ocean.addColorStop(1, '#0c2f59');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle animated pixel wave glints
    ctx.fillStyle = 'rgba(125, 211, 252, 0.22)';
    for (let y = 20; y < canvas.height; y += 26) {
      const drift = ((this.tick >> 3) + (y % 3) * 17) % 52;
      for (let x = drift; x < canvas.width; x += 64) {
        ctx.fillRect(x, y, 12, 2);
        ctx.fillRect(x + 4, y + 3, 6, 1);
      }
    }

    // Helper for shallow coastal glow
    const drawHokkaidoPath = () => {
      ctx.beginPath();
      ctx.moveTo(395, 56);   // Cape Soya
      ctx.lineTo(445, 78);   // Okhotsk coast
      ctx.lineTo(494, 106);  // Abashiri
      ctx.lineTo(540, 100);  // Shiretoko base
      ctx.lineTo(582, 84);   // Shiretoko cape
      ctx.lineTo(568, 124);  // Nemuro
      ctx.lineTo(546, 152);  // Kushiro
      ctx.lineTo(492, 168);  // Tokachi
      ctx.lineTo(458, 200);  // Cape Erimo
      ctx.lineTo(426, 180);  // Hidaka
      ctx.lineTo(396, 174);  // Tomakomai
      ctx.lineTo(372, 194);  // Funka Bay
      ctx.lineTo(344, 208);  // Oshima Peninsula
      ctx.lineTo(334, 176);  // Matsumae
      ctx.lineTo(338, 152);  // Shakotan
      ctx.lineTo(368, 138);  // Ishikari Bay
      ctx.lineTo(382, 112);  // Rumoi
      ctx.closePath();
    };

    // Honshu / Shikoku / Kyushu muted emerald islands with shallow water rim
    ctx.fillStyle = 'rgba(56, 189, 248, 0.20)';
    ctx.fillRect(96, 330, 58, 54);
    ctx.fillRect(150, 332, 56, 34);
    ctx.fillRect(142, 304, 136, 36);
    ctx.fillRect(222, 280, 98, 60);
    ctx.fillRect(292, 212, 64, 104);

    ctx.fillStyle = '#245e3b';
    ctx.fillRect(102, 336, 46, 42);
    ctx.fillRect(114, 384, 14, 10);
    ctx.fillRect(156, 338, 44, 22);
    ctx.fillRect(148, 310, 124, 24);
    ctx.fillRect(228, 286, 86, 48);
    ctx.fillRect(298, 218, 52, 92);
    // Honshu mountain spine highlights
    ctx.fillStyle = '#2f7a4d';
    ctx.fillRect(158, 316, 104, 10);
    ctx.fillRect(240, 294, 62, 26);
    ctx.fillRect(308, 228, 30, 72);

    // Hokkaido coastal turquoise halo
    ctx.save();
    drawHokkaidoPath();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Hokkaido rich landmass gradient
    const landGrad = ctx.createLinearGradient(340, 60, 570, 200);
    landGrad.addColorStop(0, '#4ade80');
    landGrad.addColorStop(0.5, '#2f8f4e');
    landGrad.addColorStop(1, '#24733e');
    ctx.fillStyle = landGrad;
    ctx.fill();
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Clip inside Hokkaido to paint topographical highlands & forest textures!
    ctx.clip();
    // Central Daisetsu & Hidaka highland relief
    ctx.fillStyle = 'rgba(20, 83, 45, 0.48)';
    ctx.beginPath(); ctx.ellipse(462, 124, 48, 28, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(450, 174, 24, 32, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(535, 118, 38, 22, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(362, 166, 26, 20, 0.1, 0, Math.PI * 2); ctx.fill();
    // Little sunlit forest clusters
    ctx.fillStyle = 'rgba(134, 239, 172, 0.25)';
    [[412, 98], [430, 138], [488, 146], [516, 132], [380, 152], [468, 104]].forEach(([fx, fy]) => {
      ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    // Rishiri Island with turquoise rim & mountain cone
    ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.beginPath(); ctx.arc(392, 54, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38a156';
    ctx.beginPath(); ctx.arc(392, 54, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 1.5; ctx.stroke();

    // Soft drifting pixel clouds over ocean
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let c = 0; c < 4; c++) {
      const cx = ((this.tick * 0.25 + c * 175) % (canvas.width + 80)) - 40;
      const cy = 74 + c * 88;
      ctx.fillRect(cx, cy, 34, 8);
      ctx.fillRect(cx + 6, cy - 4, 20, 6);
    }

    // Dotted migration route toward Honshu / Mt. Fuji
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(392, 54); ctx.lineTo(452, 112); ctx.lineTo(388, 146);
    ctx.lineTo(352, 168); ctx.lineTo(334, 250); ctx.lineTo(286, 332); ctx.lineTo(118, 388);
    ctx.stroke();
    ctx.restore();

    // Glowing trail links between unlocked Hokkaido mountains
    const nodeById = Object.fromEntries(state.worldNodes.map((n) => [n.id, n]));
    const links = [
      ['maruyama', 'yoteizan'], ['maruyama', 'akandake'], ['yoteizan', 'daisetsuzan'],
      ['yoteizan', 'tokachidake'], ['akandake', 'sharidake'], ['daisetsuzan', 'tomuraushi'],
      ['daisetsuzan', 'poroshiri'], ['sharidake', 'rausudake'], ['daisetsuzan', 'rishirizan']
    ];
    links.forEach(([aId, bId]) => {
      const a = nodeById[aId], b = nodeById[bId];
      if (!a || !b) return;
      const active = !a.locked && !b.locked;
      ctx.strokeStyle = (a.cleared && b.cleared) ? 'rgba(250, 204, 21, 0.85)' : active ? 'rgba(255, 255, 255, 0.55)' : 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = active ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });

    // Future chapter beacons
    const futureRegions = [
      { label: '東北14座(第2章)', x: 326, y: 252 },
      { label: '富士山3776m(終章)', x: 286, y: 332 },
      { label: '屋久島(第7章)', x: 118, y: 388 }
    ];
    futureRegions.forEach((r) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath(); ctx.arc(r.x, r.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(r.label, r.x, r.y + 14);
    });

    // Draw all 10 Hokkaido mountain nodes as crisp snow-capped peaks!
    const pulse = 0.5 + 0.5 * Math.sin(this.tick * 0.12);
    state.worldNodes.forEach((node, idx) => {
      const selected = idx === state.worldCursor;
      // Soft halo for cleared or selected
      if (node.cleared) {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.beginPath(); ctx.arc(node.x, node.y, 13, 0, Math.PI * 2); ctx.fill();
      } else if (!node.locked) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + pulse * 0.18})`;
        ctx.beginPath(); ctx.arc(node.x, node.y, 12 + pulse * 2, 0, Math.PI * 2); ctx.fill();
      }

      // Mountain base shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.beginPath(); ctx.ellipse(node.x, node.y + 8, 12, 4, 0, 0, Math.PI * 2); ctx.fill();

      // Mountain peak body
      ctx.fillStyle = node.cleared ? '#eab308' : node.locked ? '#475569' : '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 11);
      ctx.lineTo(node.x - 11, node.y + 7);
      ctx.lineTo(node.x + 11, node.y + 7);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = node.cleared ? '#fef08a' : node.locked ? '#94a3b8' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 11);
      ctx.lineTo(node.x - 5, node.y - 2);
      ctx.lineTo(node.x, node.y - 4);
      ctx.lineTo(node.x + 5, node.y - 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = selected ? '#ff5252' : '#0f172a';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 11);
      ctx.lineTo(node.x - 11, node.y + 7);
      ctx.lineTo(node.x + 11, node.y + 7);
      ctx.closePath();
      ctx.stroke();

      if (selected) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.strokeRect(node.x - 15, node.y - 15, 30, 26);
      }
    });

    // Selected node label pill & perched leader bird
    const cur = state.worldNodes[state.worldCursor] || state.worldNodes[0];
    const lblX = Math.max(8, Math.min(canvas.width - 158, cur.x - 75));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(lblX, cur.y + 12, 150, 22);
    ctx.strokeStyle = cur.cleared ? '#facc15' : cur.locked ? '#64748b' : '#7dd3fc';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lblX, cur.y + 12, 150, 22);
    ctx.fillStyle = cur.locked ? '#cbd5e1' : '#fef08a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cur.label + (cur.cleared ? ' ★' : cur.locked ? ' 🔒' : ''), lblX + 75, cur.y + 27);

    // Leader bird hovering/perched above selected peak
    const hoverY = Math.sin(this.tick * 0.14) * 2;
    drawDetailedBird(ctx, cur.x - 16, cur.y - 42 + hoverY, 32, state.party[0], {
      tick: this.tick, isRaining: state.weather === 'storm', isNight: state.timeOfDay === 'night'
    });

    // Top-left Archipelago Progress HUD
    const hyakuCleared = state.worldNodes.filter((n) => n.isHyakumeizan && n.cleared).length;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(10, 10, 304, 58);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, 304, 58);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('🗺 日本列島ワールドマップ（第1章・北海道編）', 18, 29);
    ctx.fillStyle = '#86efac';
    ctx.fillText(`百名山 制覇: ${hyakuCleared}/9座  仲間: ${state.party.length + state.cage.length}羽`, 18, 49);

    this.applyTimeAndWeather(state.timeOfDay, state.weather);
  }

  renderMountainMap(mapData, player, party, trail, timeOfDay, weather, sunriseAlpha = 0, bubble = null, extra = {}) {
    const { ctx, canvas } = this;
    this.tick++;
    ctx.fillStyle = '#0d151c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = mapData.width;
    const rows = mapData.height;
    const tile = Math.min(Math.floor(canvas.width / cols), Math.floor(canvas.height / rows));
    const offsetX = Math.floor((canvas.width - cols * tile) / 2);
    const offsetY = Math.floor((canvas.height - rows * tile) / 2);
    const env = mapData.environment || [];
    const isAlpine = env.includes('alpine');
    const isVolcanic = extra.mountainId === 'tokachidake' || extra.mountainId === 'akandake';

    // Helper: draw rich base ground tile with natural texture
    const drawGround = (px, py, x, y) => {
      const h = tileHash(x, y);
      // Base sunlit trail color
      ctx.fillStyle = isVolcanic ? '#7c6b5e' : isAlpine ? '#a89f91' : '#b79668';
      ctx.fillRect(px, py, tile, tile);

      // Subtle checkerboard soil variation for crisp readability
      ctx.fillStyle = isVolcanic ? 'rgba(40,30,25,0.12)' : isAlpine ? 'rgba(255,255,255,0.08)' : 'rgba(139,105,60,0.16)';
      if ((x + y) % 2 === 0) ctx.fillRect(px, py, tile, tile);

      // Tiny stepping pebbles / sunlit flecks
      if (h < 35) {
        ctx.fillStyle = isAlpine ? '#d6cfc2' : '#d6ba8b';
        ctx.fillRect(px + (h % 14) + 4, py + ((h * 3) % 14) + 5, 4, 3);
      } else if (h < 58) {
        ctx.fillStyle = isVolcanic ? '#574a40' : isAlpine ? '#78716c' : '#8f6f44';
        ctx.fillRect(px + (h % 16) + 3, py + ((h * 5) % 16) + 4, 3, 2);
      } else if (!isAlpine && h > 84) {
        // Tiny stray grass sprout beside trail
        ctx.fillStyle = '#5c9e47';
        ctx.fillRect(px + 5, py + tile - 8, 2, 4);
        ctx.fillRect(px + 8, py + tile - 7, 2, 3);
      }

      // Soft shadow from wall above for 3D depth!
      if (y > 0 && mapData.grid[y - 1][x] === '#') {
        ctx.fillStyle = 'rgba(10, 18, 24, 0.24)';
        ctx.fillRect(px, py, tile, 5);
      }
    };

    // Helper: draw rich pixel-art Pine / Birch tree or Alpine Crag!
    const drawWall = (px, py, x, y, isHidden = false) => {
      const h = tileHash(x, y);
      if (isVolcanic && isAlpine) {
        // Volcanic basalt ridge
        ctx.fillStyle = '#3b2f2f';
        ctx.fillRect(px, py, tile, tile);
        ctx.fillStyle = '#57433f';
        ctx.fillRect(px + 2, py + 2, tile - 4, tile - 6);
        ctx.fillStyle = '#785a50';
        ctx.fillRect(px + 4, py + 3, tile - 10, 6);
        if (h % 5 === 0) {
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(px + tile / 2 - 2, py + tile / 2, 5, 2);
        }
      } else if (isAlpine) {
        // Sculpted alpine rock crag with snow cap
        ctx.fillStyle = '#334155';
        ctx.fillRect(px, py, tile, tile);
        ctx.fillStyle = '#475569';
        ctx.fillRect(px + 2, py + 4, tile - 4, tile - 6);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(px + 4, py + 3, tile - 10, tile / 2 - 2);
        // Snow cap highlight
        if (h < 55) {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px + 5, py + 2, tile - 12, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 7, py + 2, tile - 16, 3);
        }
      } else {
        // Forest floor under tree
        ctx.fillStyle = '#183d25';
        ctx.fillRect(px, py, tile, tile);
        // Soft ground shadow
        ctx.fillStyle = 'rgba(8, 22, 14, 0.55)';
        ctx.fillRect(px + 4, py + tile - 7, tile - 8, 5);
        if (h % 3 === 0) {
          // Hokkaido White Birch (シラカバ)!
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px + tile / 2 - 3, py + tile - 13, 6, 10);
          ctx.fillStyle = '#475569';
          ctx.fillRect(px + tile / 2 - 2, py + tile - 10, 3, 1);
          ctx.fillRect(px + tile / 2, py + tile - 6, 3, 1);
          // Leafy round canopy
          ctx.fillStyle = '#22663a';
          ctx.fillRect(px + 3, py + 5, tile - 6, tile - 15);
          ctx.fillStyle = '#35964f';
          ctx.fillRect(px + 5, py + 3, tile - 10, tile - 17);
          ctx.fillStyle = '#65c466';
          ctx.fillRect(px + 7, py + 4, tile - 16, 5);
        } else {
          // Layered Ezo Pine (エゾマツ)!
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(px + tile / 2 - 2, py + tile - 9, 5, 7);
          // Bottom bough
          ctx.fillStyle = '#164d2c';
          ctx.fillRect(px + 2, py + tile - 15, tile - 4, 8);
          // Mid bough
          ctx.fillStyle = '#1f6b3b';
          ctx.fillRect(px + 5, py + tile - 22, tile - 10, 9);
          // Top crown
          ctx.fillStyle = '#2e8b4e';
          ctx.fillRect(px + 9, py + 3, tile - 18, 9);
          // Sunlit needle highlight
          ctx.fillStyle = '#68c978';
          ctx.fillRect(px + 10, py + 4, Math.max(4, tile - 22), 3);
        }
      }

      // Subtle firefly glint on hidden passage '?'
      if (isHidden) {
        const glow = 0.45 + 0.5 * Math.sin(this.tick * 0.14 + x + y);
        ctx.fillStyle = `rgba(254, 240, 138, ${glow})`;
        ctx.fillRect(px + tile / 2 - 2, py + tile / 2 - 2, 5, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + tile / 2 - 1, py + tile / 2 - 1, 2, 2);
      }
    };

    for (let y = 0; y < rows; y++) {
      const row = mapData.grid[y];
      for (let x = 0; x < cols; x++) {
        const ch = row[x];
        const px = offsetX + x * tile;
        const py = offsetY + y * tile;
        const h = tileHash(x, y);

        if (ch === '#') {
          drawWall(px, py, x, y, false);
          continue;
        }
        if (ch === '?') {
          drawWall(px, py, x, y, true);
          continue;
        }

        // Draw textured walkable ground underneath
        drawGround(px, py, x, y);

        if (ch === 'G') {
          // Lush meadow tall grass + swaying wildflowers!
          ctx.fillStyle = isAlpine ? '#3c7a57' : '#3d8b40';
          ctx.fillRect(px + 1, py + 1, tile - 2, tile - 2);
          ctx.fillStyle = isAlpine ? '#519e72' : '#56ad52';
          ctx.fillRect(px + 3, py + 3, tile - 6, tile - 6);
          const sway = Math.round(Math.sin(this.tick * 0.08 + x * 0.7 + y) * 1.2);
          ctx.fillStyle = '#1f5425';
          ctx.fillRect(px + 5 + sway, py + 7, 3, 8);
          ctx.fillRect(px + tile / 2 + sway, py + 11, 3, 8);
          ctx.fillRect(px + tile - 10 + sway, py + 6, 3, 8);
          // Cute wildflowers!
          if (h < 42) {
            ctx.fillStyle = h < 14 ? '#fef08a' : h < 28 ? '#f9a8d4' : '#ffffff';
            ctx.fillRect(px + 7 + sway, py + 8, 3, 3);
            ctx.fillRect(px + tile - 11 + sway, py + tile - 11, 3, 3);
          }
        } else if (ch === 'N') {
          // Cozy woven bird nest with golden glow!
          ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
          ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2, tile * 0.48, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 4, py + 10, tile - 8, tile - 14);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + 6, py + 8, tile - 12, tile - 14);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px + 8, py + 10, tile - 16, 6);
          // Tiny cozy eggs / straw rim
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(px + tile / 2 - 4, py + 11, 3, 4);
          ctx.fillRect(px + tile / 2 + 1, py + 11, 3, 4);
          ctx.fillStyle = 'rgba(15,23,42,0.82)';
          ctx.fillRect(px + 4, py + tile - 12, tile - 8, 11);
          ctx.fillStyle = '#fef08a'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText('巣', px + tile / 2, py + tile - 3);
        } else if (ch === 'H') {
          // Charming wooden mountain refuge hut with warm glowing window!
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.fillRect(px + 3, py + tile - 5, tile - 6, 4);
          // Timber cabin walls
          ctx.fillStyle = '#92400e';
          ctx.fillRect(px + 5, py + 11, tile - 10, tile - 15);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + 7, py + 12, tile - 14, tile - 17);
          // Pitched red-brown shingled roof
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.moveTo(px + tile / 2, py + 2);
          ctx.lineTo(px + 2, py + 13);
          ctx.lineTo(px + tile - 2, py + 13);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(px + 7, py + 8, tile - 14, 3);
          // Warm lantern window
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + tile / 2 - 4, py + 15, 8, 6);
          ctx.fillStyle = 'rgba(15,23,42,0.82)';
          ctx.fillRect(px + 2, py + tile - 12, tile - 4, 11);
          ctx.fillStyle = '#fef08a'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText('小屋', px + tile / 2, py + tile - 3);
        } else if (ch === '^') {
          // Detailed mossy boulder or fallen log (flyable obstacle!)
          ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.fillRect(px + 4, py + tile - 7, tile - 8, 4);
          if (isAlpine) {
            ctx.fillStyle = '#475569'; ctx.fillRect(px + 4, py + 8, tile - 8, tile - 13);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(px + 6, py + 9, tile - 12, 6);
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(px + 8, py + 10, 6, 3);
          } else {
            // Fallen log with bark grain & moss
            ctx.fillStyle = '#6b3a19'; ctx.fillRect(px + 3, py + 10, tile - 6, tile - 17);
            ctx.fillStyle = '#9a5828'; ctx.fillRect(px + 5, py + 11, tile - 10, 5);
            ctx.fillStyle = '#4d9e48'; ctx.fillRect(px + 8, py + 9, 8, 4);
          }
        } else if (ch === 'W') {
          // Sparkling mountain stream with shoreline edge!
          ctx.fillStyle = '#0369a1'; ctx.fillRect(px, py, tile, tile);
          ctx.fillStyle = '#0ea5e9'; ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
          const rip = (this.tick >> 3) % 8;
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(px + 4 + rip, py + 7, 9, 2);
          ctx.fillRect(px + Math.max(3, tile - 13 - rip), py + tile - 10, 9, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 6 + rip, py + 7, 3, 1);
        } else if (ch === 'U') {
          // Rising wind-spiral updraft!
          const lift = (this.tick >> 1) % 8;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
          ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2, tile * 0.44, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2 + 2 - lift * 0.5, tile * 0.28, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + tile / 2 - 2, py + tile - 10 - lift, 4, 7);
          ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
          ctx.fillText('空▲', px + tile / 2, py + tile - 2);
        } else if (ch === 'T' || ch === 'C') {
          // Classic DQ Treasure Chest (open if already looted!)
          const cKey = `${extra.mountainId || ''}_${extra.currentTier || mapData.tier || 1}_${x},${y}`;
          const opened = Boolean(extra.flags && extra.flags[cKey]);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
          ctx.fillRect(px + 6, py + tile - 7, tile - 12, 4);
          if (opened) {
            ctx.fillStyle = '#78350f'; ctx.fillRect(px + 6, py + 12, tile - 12, tile - 18);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(px + 8, py + 13, tile - 16, 6);
          } else {
            ctx.fillStyle = '#92400e'; ctx.fillRect(px + 5, py + 9, tile - 10, tile - 15);
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(px + 5, py + 9, tile - 10, 4);
            ctx.fillRect(px + 5, py + tile - 9, tile - 10, 3);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(px + tile / 2 - 2, py + 13, 5, 5);
            if ((this.tick >> 3) % 2 === 0) {
              ctx.fillStyle = '#ffffff'; ctx.fillRect(px + 7, py + 7, 3, 3);
            }
          }
        } else if (ch === 'F' || ch === 'R' || ch === 'Q') {
          // Cute interactive signpost / wild bird / shrine with gentle bobbing marker!
          const bob = Math.sin(this.tick * 0.14 + x) * 2;
          const col = ch === 'R' ? '#f472b6' : ch === 'Q' ? '#c084fc' : '#38bdf8';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.fillRect(px + 8, py + tile - 7, tile - 16, 4);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(px + tile / 2, py + tile / 2 + 2, tile * 0.28, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
          ctx.fillText(ch === 'Q' ? '!' : '♪', px + tile / 2, py + 11 + bob);
        } else if (ch === 'B') {
          const bKey = `${extra.mountainId || ''}_${extra.currentTier || mapData.tier || 1}_${x},${y}`;
          const defeated = Boolean(extra.flags && extra.flags[bKey]);
          const cx = px + tile / 2;
          const cy = py + tile / 2;
          if (defeated) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
            ctx.beginPath(); ctx.arc(cx, cy, tile * 0.46, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px + 6, py + 6, tile - 12, tile - 12);
            ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 6, py + 6, tile - 12, tile - 12);
            ctx.fillStyle = '#1e293b'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
            ctx.fillText('山頂', cx, cy + 4);
          } else {
            const pulse = 0.5 + 0.5 * Math.sin(this.tick * 0.14);
            ctx.fillStyle = `rgba(220, 38, 38, ${0.22 + pulse * 0.24})`;
            ctx.beginPath(); ctx.arc(cx, cy, tile * (0.48 + pulse * 0.14), 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, tile * (0.44 + pulse * 0.08), 0, Math.PI * 2); ctx.stroke();

            const ev = mapData.events && mapData.events[`${x},${y}`];
            const bossMon = ev && extra.monstersDb ? extra.monstersDb[ev.bossId] : null;
            this.drawMiniBossOnTile(cx, cy, tile, bossMon);

            const bobY = Math.sin(this.tick * 0.16) * 2.5;
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - 22, py - 15 + bobY, 44, 14);
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(cx - 22, py - 15 + bobY, 44, 14);
            ctx.fillStyle = '#fef08a';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('BOSS!', cx, py - 5 + bobY);
          }
        } else if (ch === 'S' || ch === 'P' || ch === 'E') {
          // Stone trail stairs / wooden exit signpost!
          ctx.fillStyle = '#ca8a04'; ctx.fillRect(px + 3, py + 3, tile - 6, tile - 6);
          ctx.fillStyle = '#facc15'; ctx.fillRect(px + 5, py + 5, tile - 10, tile - 10);
          ctx.fillStyle = '#1e293b'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText(ch === 'S' ? '次▲' : ch === 'P' ? '戻▼' : '下山', px + tile / 2, py + tile / 2 + 3);
        }
      }
    }

    // Draw trailing companion birds first (with soft ground shadows!), then leader on top!
    const isRaining = weather === 'storm';
    const isNight = timeOfDay === 'night';
    for (let i = party.length - 1; i >= 1; i--) {
      const pos = trail[i - 1];
      if (!pos) continue;
      const tx = offsetX + pos.x * tile;
      const ty = offsetY + pos.y * tile;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath(); ctx.ellipse(tx + tile / 2, ty + tile - 4, tile * 0.28, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      drawDetailedBird(ctx, tx + 2, ty + 1, tile - 4, party[i], {
        tick: this.tick + i * 11, isRaining, isNight, facing: pos.facing || 1
      });
    }

    const ppx = offsetX + player.x * tile;
    const ppy = offsetY + player.y * tile;
    const walkBob = Math.sin(this.tick * 0.18) * 1.5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath(); ctx.ellipse(ppx + tile / 2, ppy + tile - 3, tile * 0.32, 4, 0, 0, Math.PI * 2); ctx.fill();
    drawDetailedBird(ctx, ppx, ppy - 2 + walkBob, tile, party[0], {
      tick: this.tick, isRaining, isNight, facing: player.facing || 1
    });

    // Floating living speech bubble!
    if (bubble) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
      ctx.fillRect(Math.max(8, ppx - 42), Math.max(8, ppy - 30), 152, 22);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.max(8, ppx - 42), Math.max(8, ppy - 30), 152, 22);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(bubble, Math.max(14, ppx - 36), Math.max(23, ppy - 15));
    }

    this.applyTimeAndWeather(timeOfDay, weather);

    // Directional Boss Guide Banner whenever an undefeated Boss exists on this map tier!
    let bossPos = null;
    for (let y = 0; y < rows; y++) {
      const bxIdx = mapData.grid[y].indexOf('B');
      if (bxIdx !== -1) {
        const bKey = `${extra.mountainId || ''}_${extra.currentTier || mapData.tier || 1}_${bxIdx},${y}`;
        if (!(extra.flags && extra.flags[bKey])) {
          const ev = mapData.events && mapData.events[`${bxIdx},${y}`];
          const bossMon = ev && extra.monstersDb ? extra.monstersDb[ev.bossId] : null;
          bossPos = { x: bxIdx, y, name: bossMon?.name || '山のヌシ' };
        }
      }
    }
    if (bossPos) {
      const dx = bossPos.x - player.x;
      const dy = bossPos.y - player.y;
      const dir = Math.abs(dy) >= Math.abs(dx)
        ? (dy < 0 ? '北（↑）' : '南（↓）')
        : (dx < 0 ? '西（←）' : '東（→）');
      const byBar = canvas.height - 32;
      ctx.fillStyle = 'rgba(127, 29, 29, 0.90)';
      ctx.fillRect(10, byBar, Math.min(canvas.width - 20, 420), 26);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, byBar, Math.min(canvas.width - 20, 420), 26);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`★ ヌシ出現中：${dir}の「BOSS!」へ（${bossPos.name}）`, 18, byBar + 17);
    }

    if (sunriseAlpha > 0) this.renderSunriseLineup(party, sunriseAlpha);
  }

  drawMiniBossOnTile(cx, cy, tile, bossMon) {
    const { ctx } = this;
    const r = tile * 0.34;
    const col = bossMon?.color || '#dc2626';
    ctx.fillStyle = col;
    if (bossMon?.shape === 'boss_eagle' || bossMon?.shape === 'bird') {
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.25, cy - r * 0.15);
      ctx.quadraticCurveTo(cx - r * 0.5, cy - r * 0.9, cx, cy - r * 0.2);
      ctx.quadraticCurveTo(cx + r * 0.5, cy - r * 0.9, cx + r * 1.25, cy - r * 0.15);
      ctx.lineTo(cx + r * 0.45, cy + r * 0.75);
      ctx.lineTo(cx - r * 0.45, cy + r * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(cx, cy - r * 0.05, r * 0.22, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - r * 0.42, cy - r * 0.25, 3, 3);
    ctx.fillRect(cx + r * 0.18, cy - r * 0.25, 3, 3);
  }

  renderBattleScene(battle, party, timeOfDay, weather, terrainLabel) {
    const { ctx, canvas } = this;
    this.tick++;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1b263b';
    ctx.beginPath();
    ctx.moveTo(0, 260); ctx.lineTo(180, 110); ctx.lineTo(350, 200);
    ctx.lineTo(500, 90); ctx.lineTo(640, 240); ctx.lineTo(640, 440); ctx.lineTo(0, 440);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(10, 10, 300, 26);
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`地形: ${terrainLabel || '山道'}`, 18, 27);

    if (battle.comboCount >= 2) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`🔥 ${battle.comboCount} COMBO! (+${Math.min(35, battle.comboCount * 8)}%)`, canvas.width - 16, 30);
    }

    const alive = battle.enemies.filter((e) => e.hp > 0);
    const spacing = Math.min(185, canvas.width / Math.max(1, alive.length + 1));
    const startX = (canvas.width - spacing * (alive.length - 1)) / 2;

    alive.forEach((enemy, i) => {
      const shakeX = enemy.hitFlash > 0 ? Math.sin(this.tick * 1.8) * 7 : 0;
      if (enemy.hitFlash > 0) enemy.hitFlash--;
      const cx = startX + i * spacing + shakeX;
      const cy = 200 + Math.sin(this.tick * 0.1 + i) * 4;
      this.drawMonsterSprite(cx, cy, enemy);
      if (enemy.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fillRect(cx - 38, cy - 38, 76, 76);
      }
      if (enemy.charging) {
        ctx.fillStyle = '#dc2626'; ctx.fillRect(cx - 76, cy - 74, 152, 22);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(`⚠ 予兆: ${enemy.telegraph.name}`, cx, cy - 59);
      }
      const barW = enemy.isBoss ? 116 : 84;
      const barX = cx - barW / 2;
      const barY = cy + 44;
      const hpRatio = Math.max(0, Math.min(1, enemy.hp / Math.max(1, enemy.maxHp)));
      ctx.fillStyle = '#1e293b'; ctx.fillRect(barX, barY, barW, 8);
      ctx.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#eab308' : '#ef4444';
      ctx.fillRect(barX + 1, barY + 1, Math.round((barW - 2) * hpRatio), 6);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.strokeRect(barX, barY, barW, 8);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${enemy.displayName} (${enemy.hp}/${enemy.maxHp})`, cx, cy + 68);
    });

    if (battle.phase === 'victory' || battle.phase === 'defeat') {
      const isWin = battle.phase === 'victory';
      const boxW = Math.min(canvas.width - 60, 440);
      const boxX = (canvas.width - boxW) / 2;
      const boxY = 128;
      ctx.fillStyle = isWin ? 'rgba(15, 23, 42, 0.92)' : 'rgba(30, 27, 46, 0.92)';
      ctx.fillRect(boxX, boxY, boxW, 112);
      ctx.strokeStyle = isWin ? '#facc15' : '#94a3b8';
      ctx.lineWidth = 3;
      ctx.strokeRect(boxX, boxY, boxW, 112);

      ctx.fillStyle = isWin ? '#fef08a' : '#cbd5e1';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(battle.resultBanner || (isWin ? '★ 戦闘勝利！ ★' : 'パーティは力尽きた…'), canvas.width / 2, boxY + 42);

      if (battle.resultSub) {
        ctx.fillStyle = isWin ? '#86efac' : '#f8fafc';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(battle.resultSub, canvas.width / 2, boxY + 72);
      }
      ctx.fillStyle = '#7dd3fc';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('▼ 下のボタン（または Enter）で次へ進む', canvas.width / 2, boxY + 98);
    }

    party.forEach((bird, i) => {
      if (bird.hp <= 0) return;
      const bx = 85 + i * 130;
      const hop = battle.phase === 'victory' ? Math.abs(Math.sin(this.tick * 0.22 + i)) * -12 : 0;
      const by = 335 + hop;
      drawDetailedBird(ctx, bx, by, 54, bird, {
        tick: this.tick + i * 9, isRaining: weather === 'storm', isNight: timeOfDay === 'night'
      });
      if (bird.defending) {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.strokeRect(bx - 4, by - 4, 62, 62);
      }
    });

    if (battle.allyHitFlash > 0) {
      battle.allyHitFlash--;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
    }
    if (party.some((p) => p.hp > 0 && p.hp <= p.maxHp * 0.25)) {
      const pulse = 0.12 + 0.1 * Math.sin(this.tick * 0.25);
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse * 3})`;
      ctx.lineWidth = 10; ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    }

    this.applyTimeAndWeather(timeOfDay, weather);
  }

  drawMonsterSprite(cx, cy, enemy) {
    const { ctx } = this;
    const size = enemy.isBoss ? 78 : 50;
    ctx.fillStyle = enemy.color || '#ef4444';
    if (enemy.shape === 'slime' || enemy.shape === 'mushroom') {
      ctx.beginPath(); ctx.arc(cx, cy + 4, size * 0.46, Math.PI, 0);
      ctx.lineTo(cx + size * 0.46, cy + size * 0.38); ctx.lineTo(cx - size * 0.46, cy + size * 0.38);
      ctx.closePath(); ctx.fill();
    } else if (enemy.shape === 'boss_eagle' || enemy.shape === 'bird') {
      ctx.fillRect(cx - size * 0.72, cy - size * 0.2, size * 1.44, size * 0.34);
      ctx.fillRect(cx - size * 0.32, cy - size * 0.42, size * 0.64, size * 0.78);
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(cx - 8, cy - 2, 16, 10);
    } else if (enemy.shape === 'boss_snake' || enemy.shape === 'snake') {
      ctx.fillRect(cx - size * 0.4, cy + size * 0.12, size * 0.8, size * 0.26);
      ctx.fillRect(cx - size * 0.18, cy - size * 0.38, size * 0.36, size * 0.56);
    } else {
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
    }
    ctx.strokeStyle = enemy.charging ? '#facc15' : '#ffffff';
    ctx.lineWidth = enemy.charging ? 3 : 2;
    ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - size * 0.22, cy - size * 0.16, 8, 8);
    ctx.fillRect(cx + size * 0.08, cy - size * 0.16, 8, 8);
    ctx.fillStyle = '#111111';
    ctx.fillRect(cx - size * 0.19, cy - size * 0.13, 4, 4);
    ctx.fillRect(cx + size * 0.11, cy - size * 0.13, 4, 4);
  }

  applyTimeAndWeather(timeOfDay, weather) {
    const { ctx, canvas } = this;
    const timeTints = {
      morning: 'rgba(255, 220, 150, 0.10)', day: 'rgba(0, 0, 0, 0)',
      evening: 'rgba(255, 110, 50, 0.18)', night: 'rgba(10, 20, 55, 0.36)'
    };
    if (timeTints[timeOfDay]) { ctx.fillStyle = timeTints[timeOfDay]; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    if (weather === 'fog') { ctx.fillStyle = 'rgba(235, 242, 248, 0.26)'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    else if (weather === 'high_wind') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      for (let i = 0; i < 14; i++) ctx.fillRect((this.tick * 9 + i * 73) % canvas.width, (i * 37) % canvas.height, 22, 2);
    } else if (weather === 'storm') {
      ctx.fillStyle = 'rgba(20, 30, 60, 0.25)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(147, 197, 253, 0.65)';
      for (let i = 0; i < 26; i++) ctx.fillRect((i * 53 + this.tick * 4) % canvas.width, (i * 41 + this.tick * 12) % canvas.height, 2, 10);
    }
  }
}
