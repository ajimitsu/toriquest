import { drawDetailedBird } from './birdSprites.js';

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

    // Rising sun over sea of clouds
    ctx.fillStyle = '#fff7cc';
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 165, 58, 0, Math.PI * 2);
    ctx.fill();

    // Mountain ridge & clouds
    ctx.fillStyle = '#2d243b';
    ctx.fillRect(0, 290, canvas.width, 150);

    // All party birds lined up side-by-side watching sunrise!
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
    // Deep Japan Sea & Pacific Ocean background
    ctx.fillStyle = '#0f3d73';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1e5aa0';
    for (let y = 16; y < canvas.height; y += 28) {
      for (let x = ((this.tick >> 2) % 32); x < canvas.width; x += 56) ctx.fillRect(x, y, 14, 2);
    }

    // Japan Archipelago silhouettes (Kyushu -> Shikoku -> Honshu -> Hokkaido highlighted!)
    // Kyushu & Yakushima
    ctx.fillStyle = '#255c38';
    ctx.fillRect(102, 336, 46, 42);
    ctx.fillRect(114, 384, 14, 10);
    // Shikoku
    ctx.fillRect(156, 338, 44, 22);
    // Honshu (Chugoku -> Kinki -> Chubu/Alps -> Kanto -> Tohoku)
    ctx.fillRect(148, 310, 124, 24);
    ctx.fillRect(228, 286, 86, 48);
    ctx.fillRect(298, 218, 52, 92);
    // Highlighted Hokkaido (Chapter 1 playable region!)
    ctx.fillStyle = '#3b9b52';
    ctx.beginPath();
    ctx.moveTo(395, 58);   // Cape Soya
    ctx.lineTo(492, 106);  // Abashiri
    ctx.lineTo(578, 86);   // Shiretoko
    ctx.lineTo(548, 152);  // Kushiro/Nemuro
    ctx.lineTo(458, 198);  // Cape Erimo
    ctx.lineTo(396, 174);  // Tomakomai
    ctx.lineTo(344, 206);  // Oshima Peninsula
    ctx.lineTo(336, 156);  // Shakotan
    ctx.lineTo(382, 114);  // Rumoi
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Rishiri Island
    ctx.beginPath();
    ctx.arc(392, 54, 10, 0, Math.PI * 2);
    ctx.fill();

    // Migration wind dashed route from Hokkaido toward Honshu & Mt. Fuji
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 54);
    ctx.lineTo(452, 112);
    ctx.lineTo(388, 146);
    ctx.lineTo(352, 168);
    ctx.lineTo(334, 250);
    ctx.lineTo(286, 332);
    ctx.lineTo(118, 388);
    ctx.stroke();

    // Future chapter beacons (Honshu / Mt. Fuji / Yakushima)
    const futureRegions = [
      { label: '東北14座(第2章)', x: 326, y: 252 },
      { label: '富士山3776m(終章)', x: 286, y: 332 },
      { label: '屋久島(第7章)', x: 118, y: 388 }
    ];
    futureRegions.forEach((r) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(r.label, r.x, r.y + 14);
    });

    // Draw all 10 playable Hokkaido mountain nodes
    state.worldNodes.forEach((node, idx) => {
      const selected = idx === state.worldCursor;
      ctx.fillStyle = node.cleared ? '#ffd54f' : node.locked ? '#64748b' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 10);
      ctx.lineTo(node.x - 10, node.y + 7);
      ctx.lineTo(node.x + 10, node.y + 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = selected ? '#ff5252' : '#0f172a';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
    });

    // Selected node label & party leader sprite
    const cur = state.worldNodes[state.worldCursor] || state.worldNodes[0];
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(Math.max(8, Math.min(canvas.width - 148, cur.x - 70)), cur.y + 11, 140, 20);
    ctx.fillStyle = cur.locked ? '#cbd5e1' : '#fef08a';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cur.label + (cur.cleared ? ' ★' : cur.locked ? ' 🔒' : ''), Math.max(78, Math.min(canvas.width - 78, cur.x)), cur.y + 25);

    drawDetailedBird(ctx, cur.x - 16, cur.y - 40, 32, state.party[0], {
      tick: this.tick, isRaining: state.weather === 'storm', isNight: state.timeOfDay === 'night'
    });

    // Top-left Archipelago Progress HUD
    const hyakuCleared = state.worldNodes.filter((n) => n.isHyakumeizan && n.cleared).length;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(10, 10, 286, 54);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('🗺 日本列島ワールドマップ（第1章・北海道編）', 18, 28);
    ctx.fillStyle = '#86efac';
    ctx.fillText(`日本百名山 制覇: ${hyakuCleared} / 100座（北海道 ${hyakuCleared}/9座）`, 18, 48);

    this.applyTimeAndWeather(state.timeOfDay, state.weather);
  }

  renderMountainMap(mapData, player, party, trail, timeOfDay, weather, sunriseAlpha = 0, bubble = null, extra = {}) {
    const { ctx, canvas } = this;
    this.tick++;
    ctx.fillStyle = '#111820';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = mapData.width;
    const rows = mapData.height;
    const tile = Math.min(Math.floor(canvas.width / cols), Math.floor(canvas.height / rows));
    const offsetX = Math.floor((canvas.width - cols * tile) / 2);
    const offsetY = Math.floor((canvas.height - rows * tile) / 2);
    const isAlpine = (mapData.environment || []).includes('alpine');

    for (let y = 0; y < rows; y++) {
      const row = mapData.grid[y];
      for (let x = 0; x < cols; x++) {
        const ch = row[x];
        const px = offsetX + x * tile;
        const py = offsetY + y * tile;

        if (ch === '#') {
          ctx.fillStyle = isAlpine ? '#4a5568' : '#1b4d2b';
          ctx.fillRect(px, py, tile, tile);
          ctx.fillStyle = isAlpine ? '#2d3748' : '#12361d';
          ctx.fillRect(px + 4, py + 4, tile - 8, tile - 8);
        } else if (ch === '?') {
          ctx.fillStyle = isAlpine ? '#515e73' : '#215933';
          ctx.fillRect(px, py, tile, tile);
          ctx.fillStyle = 'rgba(255,255,200,0.4)';
          ctx.fillRect(px + tile / 2 - 2, py + tile / 2 - 2, 4, 4);
        } else {
          ctx.fillStyle = isAlpine ? '#8d8376' : '#8b6f47';
          ctx.fillRect(px, py, tile, tile);
        }

        if (ch === 'G') {
          ctx.fillStyle = isAlpine ? '#3c7a57' : '#3d8b40';
          ctx.fillRect(px + 2, py + 2, tile - 4, tile - 4);
          ctx.fillStyle = '#245c27';
          ctx.fillRect(px + 6, py + 8, 4, 6);
          ctx.fillRect(px + tile - 12, py + 12, 4, 6);
        } else if (ch === 'N' || ch === 'H') {
          ctx.fillStyle = '#c97a3d'; ctx.fillRect(px + 4, py + 8, tile - 8, tile - 12);
          ctx.fillStyle = '#8b2f2f'; ctx.fillRect(px + 2, py + 4, tile - 4, 8);
          ctx.fillStyle = '#fef08a'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText(ch === 'H' ? '小屋' : '巣', px + tile / 2, py + tile - 6);
        } else if (ch === '^') {
          ctx.fillStyle = isAlpine ? '#64748b' : '#78350f';
          ctx.fillRect(px + 2, py + 6, tile - 4, tile - 10);
          ctx.fillStyle = isAlpine ? '#94a3b8' : '#b45309';
          ctx.fillRect(px + 5, py + 8, tile - 10, 5);
        } else if (ch === 'W') {
          ctx.fillStyle = '#0284c7'; ctx.fillRect(px, py, tile, tile);
          ctx.fillStyle = '#7dd3fc';
          const rip = (this.tick >> 3) % 6;
          ctx.fillRect(px + 4 + rip, py + 8, 8, 2);
          ctx.fillRect(px + 8 - rip, py + tile - 10, 8, 2);
        } else if (ch === 'U') {
          ctx.fillStyle = '#63d2ff'; ctx.fillRect(px + 6, py + 6, tile - 12, tile - 12);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(px + tile / 2 - 2, py + 8 - (this.tick % 6), 4, 8);
        } else if (ch === 'T' || ch === 'C') {
          ctx.fillStyle = ch === 'C' ? '#f59e0b' : '#eab308';
          ctx.fillRect(px + 7, py + 9, tile - 14, tile - 14);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(px + 10, py + 12, tile - 20, 4);
        } else if (ch === 'F' || ch === 'R' || ch === 'Q') {
          ctx.fillStyle = ch === 'R' ? '#f472b6' : ch === 'Q' ? '#a855f7' : '#38bdf8';
          ctx.fillRect(px + 8, py + 8, tile - 16, tile - 16);
        } else if (ch === 'B') {
          const bKey = `${extra.mountainId || ''}_${extra.currentTier || mapData.tier || 1}_${x},${y}`;
          const defeated = Boolean(extra.flags && extra.flags[bKey]);
          const cx = px + tile / 2;
          const cy = py + tile / 2;
          if (defeated) {
            // Golden cleared summit monument
            ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
            ctx.beginPath(); ctx.arc(cx, cy, tile * 0.46, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px + 8, py + 8, tile - 16, tile - 16);
            ctx.fillStyle = '#1e293b'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
            ctx.fillText('山頂', cx, cy + 4);
          } else {
            // Pulsing crimson/gold boss aura + boss silhouette + floating BOSS badge!
            const pulse = 0.5 + 0.5 * Math.sin(this.tick * 0.14);
            ctx.fillStyle = `rgba(220, 38, 38, ${0.22 + pulse * 0.24})`;
            ctx.beginPath(); ctx.arc(cx, cy, tile * (0.48 + pulse * 0.14), 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, tile * (0.44 + pulse * 0.08), 0, Math.PI * 2); ctx.stroke();

            const ev = mapData.events && mapData.events[`${x},${y}`];
            const bossMon = ev && extra.monstersDb ? extra.monstersDb[ev.bossId] : null;
            this.drawMiniBossOnTile(cx, cy, tile, bossMon);

            // Bouncing BOSS label above tile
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
          ctx.fillStyle = '#facc15'; ctx.fillRect(px + 5, py + 5, tile - 10, tile - 10);
          ctx.fillStyle = '#1e293b'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText(ch === 'S' ? '次▲' : ch === 'P' ? '戻▼' : '下山', px + tile / 2, py + tile / 2 + 3);
        }
      }
    }

    // Draw trailing companion birds first, then leader on top! (DQ party follow feel)
    const isRaining = weather === 'storm';
    const isNight = timeOfDay === 'night';
    for (let i = party.length - 1; i >= 1; i--) {
      const pos = trail[i - 1];
      if (!pos) continue;
      drawDetailedBird(ctx, offsetX + pos.x * tile + 2, offsetY + pos.y * tile + 2, tile - 4, party[i], {
        tick: this.tick + i * 11, isRaining, isNight, facing: pos.facing || 1
      });
    }

    const ppx = offsetX + player.x * tile;
    const ppy = offsetY + player.y * tile;
    drawDetailedBird(ctx, ppx, ppy, tile, party[0], {
      tick: this.tick, isRaining, isNight, facing: player.facing || 1
    });

    // Floating living speech bubble!
    if (bubble) {
      ctx.fillStyle = 'rgba(0,0,0,0.82)';
      ctx.fillRect(Math.max(8, ppx - 42), Math.max(8, ppy - 28), 140, 22);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.max(8, ppx - 42), Math.max(8, ppy - 28), 140, 22);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(bubble, Math.max(14, ppx - 36), Math.max(23, ppy - 13));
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
      // Spread wings silhouette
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
    // Glowing fierce eyes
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
      // Crisp enemy HP bar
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

    // Celebratory Victory / Defeat Banner when battle finishes (stays visible until player clicks!)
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

    // Draw 16x16 Party Birds along bottom (hopping happily on Victory!)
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
