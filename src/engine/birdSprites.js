// 16x16 Species-Specific Morphological Bird Sprite Engine
// Distinct archetypes: tit_agile, plump_ball, slender_wagtail, parrot_hook, kingfisher_spear, tiny_wren, dipper_stout

const SPECS = {
  shijukara:      { shape: 'tit_agile',        head: '#1a1d24', cheek: '#f8fafc', back: '#7f8c7a', wing: '#52606d', belly: '#f1f5f9', tie: '#111827', beak: '#f59e0b' },
  yamagara:       { shape: 'tit_agile',        head: '#1e242b', cheek: '#f5dec2', back: '#c26d38', wing: '#64748b', belly: '#e69b5c', tie: '#1e242b', beak: '#f59e0b' },
  higara:         { shape: 'tit_agile',        head: '#1e293b', cheek: '#f8fafc', back: '#64748b', wing: '#475569', belly: '#e2e8f0', tie: '#1e293b', beak: '#f59e0b', crest: '#1e293b' },
  kogara:         { shape: 'tit_agile',        head: '#26211e', cheek: '#f3efe8', back: '#9c9286', wing: '#78716c', belly: '#f3efe8', tie: '#26211e', beak: '#f59e0b' },
  shimaenaga:     { shape: 'plump_ball',       head: '#ffffff', cheek: '#fff1f2', back: '#ffffff', wing: '#334155', belly: '#ffffff', beak: '#f59e0b', longTail: true },
  raicho:         { shape: 'plump_ball',       head: '#f8fafc', cheek: '#ffffff', back: '#e7e5e4', wing: '#d6d3d1', belly: '#ffffff', beak: '#1f2937', redBrow: true },
  kisekirei:      { shape: 'slender_wagtail',  head: '#64748b', cheek: '#f8fafc', back: '#475569', wing: '#334155', belly: '#fde047', beak: '#f59e0b' },
  onagahirohashi: { shape: 'slender_wagtail',  head: '#111827', cheek: '#fde047', back: '#10b981', wing: '#059669', belly: '#34d399', beak: '#38bdf8' },
  buyumushikui:   { shape: 'slender_wagtail',  head: '#65a30d', cheek: '#ecfccb', back: '#4d7c0f', wing: '#3f6212', belly: '#fef9c3', beak: '#d97706' },
  kibatan:        { shape: 'parrot_hook',      head: '#ffffff', cheek: '#fef9c3', back: '#f8fafc', wing: '#e2e8f0', belly: '#ffffff', beak: '#334155', crest: '#facc15' },
  youmu:          { shape: 'parrot_hook',      head: '#94a3b8', cheek: '#e2e8f0', back: '#64748b', wing: '#475569', belly: '#cbd5e1', beak: '#1e293b', redTail: true },
  botaninko:      { shape: 'parrot_hook',      head: '#ef4444', cheek: '#fb923c', back: '#22c55e', wing: '#16a34a', belly: '#fde047', beak: '#f97316' },
  yamasemi:       { shape: 'kingfisher_spear', head: '#1e293b', cheek: '#f8fafc', back: '#1f2937', wing: '#334155', belly: '#f8fafc', beak: '#475569', crest: '#f8fafc', spot: '#ffffff' },
  hoshigarasu:    { shape: 'kingfisher_spear', head: '#3e2723', cheek: '#5d4037', back: '#4e342e', wing: '#271c19', belly: '#5d4037', beak: '#1f2937', spot: '#ffffff' },
  misosazai:      { shape: 'tiny_wren',        head: '#7c4a2d', cheek: '#9c6644', back: '#6f4518', wing: '#583101', belly: '#b08968', beak: '#d97706', spot: '#3d2208' },
  kawagarasu:     { shape: 'dipper_stout',     head: '#3b2418', cheek: '#4a2e1f', back: '#2b1b12', wing: '#1c110b', belly: '#3b2418', beak: '#475569' },
  iwahibari:      { shape: 'dipper_stout',     head: '#6b7280', cheek: '#9ca3af', back: '#57534e', wing: '#44403c', belly: '#b45309', beak: '#f59e0b', spot: '#e5e7eb' }
};

export function drawDetailedBird(ctx, x, y, size, bird, opts = {}) {
  const key = bird?.spriteKey || 'shijukara';
  const s = SPECS[key] || SPECS.shijukara;
  const tick = opts.tick || 0;
  const isRaining = Boolean(opts.isRaining);
  const isNight = Boolean(opts.isNight);
  const facing = opts.facing || 1;
  const gliding = Boolean(opts.gliding);
  const bankAngle = opts.bankAngle || 0;
  const inThermal = Boolean(opts.inThermal);
  const flightKind = opts.flightKind || 'acrobat';

  const u = size / 16;
  // Distinct wingbeat cadence per flight style during gliding!
  const flapPeriod = gliding
    ? (flightKind === 'acrobat' ? 5 : flightKind === 'glider' ? 20 : flightKind === 'soarer' ? 16 : 12)
    : 11;
  const flap = Math.floor(tick / flapPeriod) % 2 === 0;
  const dipperBob = (!gliding && s.shape === 'dipper_stout') ? Math.round(Math.abs(Math.sin(tick * 0.22)) * u * 1.4) : 0;
  const hop = gliding
    ? Math.round(Math.sin(tick * (flightKind === 'fluffy' ? 0.08 : 0.16)) * u * (inThermal ? 1.3 : 0.6))
    : (dipperBob || Math.round(Math.sin(tick * 0.16) * u * 0.7));
  const peck = !gliding && (tick % 135) > 120 && !isNight;

  ctx.save();
  ctx.translate(x + size / 2, y + size / 2 + hop);
  if (gliding && bankAngle) ctx.rotate(bankAngle);
  if (facing < 0) ctx.scale(-1, 1);
  if (peck) ctx.rotate(0.18);
  ctx.translate(-size / 2, -size / 2);

  const px = (gx, gy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(gx * u), Math.floor(gy * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const puff = isRaining ? 1 : 0;

  if (s.shape === 'plump_ball') {
    // Round cotton-ball / ptarmigan silhouette!
    if (s.longTail) px(0, 9 + (flap ? -1 : 0), 4, 2, '#1f2937');
    else px(1, 10, 3, 2, s.wing);
    px(3 - puff, 3, 10 + puff * 2, 10 + puff, s.head);
    px(4 - puff, 2, 8 + puff * 2, 11 + puff, s.belly);
    px(4, 7 + (flap ? 0 : 1), 4, 3, s.wing);
    if (s.redBrow) px(9, 3, 3, 1, '#dc2626');
    // Cute tiny eye & tiny beak
    if (isNight) px(10, 6, 2, 1, '#111827');
    else { px(10, 5, 2, 2, '#111827'); px(10, 5, 1, 1, '#ffffff'); }
    px(13, 6, 2, 1, s.beak);
    px(6, 13, 1, 2, '#d97706'); px(9, 13, 1, 2, '#d97706');

  } else if (s.shape === 'slender_wagtail') {
    // Sleek horizontal body + long animated wagging tail!
    const wag = Math.round(Math.sin(tick * 0.32) * 1.4);
    px(0, 8 + wag, 5, 2, s.wing);
    px(1, 9 + wag, 4, 1, s.belly);
    px(4 - puff, 7, 8 + puff, 4 + puff, s.back);
    px(5 - puff, 9, 7 + puff, 3 + puff, s.belly);
    px(5, 7 + (flap ? 0 : 1), 5, 2, s.wing);
    px(8, 3, 5, 4, s.head);
    px(10, 5, 3, 2, s.cheek);
    if (isNight) px(11, 4, 2, 1, '#111827');
    else { px(11, 4, 1, 1, '#111827'); }
    px(13, 5, 3, 1, s.beak);
    px(7 + (flap ? 0 : 1), 12, 1, 3, '#d97706'); px(10 - (flap ? 0 : 1), 12, 1, 3, '#d97706');

  } else if (s.shape === 'parrot_hook') {
    // Upright parrot posture + animated crest + curved hooked beak!
    px(2, 10, 3, 5, s.redTail ? '#dc2626' : s.wing);
    px(4 - puff, 5, 7 + puff * 2, 8 + puff, s.back);
    px(6 - puff, 6, 5 + puff, 7 + puff, s.belly);
    px(4, 6 + (flap ? 0 : 1), 4, 5, s.wing);
    px(6, 2, 6, 4, s.head);
    if (s.crest) {
      // Animated crest fan opens & closes!
      const open = (tick % 70) < 35;
      px(5, 0, open ? 5 : 3, 2, s.crest);
      if (open) px(4, 1, 2, 2, s.crest);
    }
    if (isNight) px(10, 3, 2, 1, '#111827');
    else { px(10, 3, 2, 2, '#111827'); px(10, 3, 1, 1, '#ffffff'); }
    // Curved hooked beak
    px(12, 3, 2, 2, s.beak);
    px(13, 5, 1, 2, s.beak);
    px(6, 13, 1, 2, '#64748b'); px(9, 13, 1, 2, '#64748b');

  } else if (s.shape === 'kingfisher_spear') {
    // Large crested head + long spear-like dagger beak + spotted wings!
    px(1, 9, 3, 2, s.wing);
    px(4 - puff, 6, 7 + puff * 2, 6 + puff, s.back);
    px(5, 8, 6, 4, s.belly);
    px(4, 7 + (flap ? 0 : 1), 5, 3, s.wing);
    if (s.spot) { px(5, 8, 1, 1, s.spot); px(7, 9, 1, 1, s.spot); px(9, 8, 1, 1, s.spot); }
    px(5, 2, 6, 5, s.head);
    if (s.crest) { px(4, 1, 3, 2, s.crest); px(6, 0, 2, 2, s.crest); }
    if (isNight) px(9, 4, 2, 1, '#111827');
    else { px(9, 3, 2, 2, '#111827'); px(9, 3, 1, 1, '#ffffff'); }
    // Long spear beak!
    px(11, 4, 5, 2, s.beak);
    px(6, 12, 1, 3, '#334155'); px(9, 12, 1, 3, '#334155');

  } else if (s.shape === 'tiny_wren') {
    // Compact wren with sharply upturned perky tail!
    px(2, 5 + (flap ? -1 : 0), 2, 4, s.wing);
    px(4 - puff, 7, 7 + puff * 2, 5 + puff, s.back);
    px(5, 9, 6, 3, s.belly);
    px(5, 8 + (flap ? 0 : 1), 4, 2, s.wing);
    px(7, 4, 5, 4, s.head);
    if (isNight) px(10, 5, 2, 1, '#111827');
    else { px(10, 5, 1, 2, '#111827'); }
    px(12, 6, 3, 1, s.beak);
    px(6, 12, 1, 3, '#b45309'); px(9, 12, 1, 3, '#b45309');

  } else if (s.shape === 'dipper_stout') {
    // Chunky compact stream-diver silhouette
    px(2, 8, 2, 2, s.wing);
    px(4 - puff, 5, 8 + puff * 2, 7 + puff, s.back);
    px(6, 7, 6, 5, s.belly);
    px(4, 6 + (flap ? 0 : 1), 5, 4, s.wing);
    if (s.spot) { px(6, 8, 1, 1, s.spot); px(8, 9, 1, 1, s.spot); }
    px(6, 2, 6, 4, s.head);
    if (isNight) px(10, 3, 2, 1, '#111827');
    else { px(10, 3, 2, 2, '#111827'); px(10, 3, 1, 1, '#ffffff'); }
    px(12, 4, 3, 2, s.beak);
    px(6, 12, 1, 3, '#475569'); px(9, 12, 1, 3, '#475569');

  } else {
    // tit_agile (Shijukara, Yamagara, Higara, Kogara)
    px(1, 9, 3, 2, s.wing);
    px(4 - puff, 6, 8 + puff * 2, 6 + puff, s.back);
    px(5 - puff, 8, 7 + puff * 2, 4 + puff, s.belly);
    if (s.tie) px(8, 7, 2, 5, s.tie);
    px(6, 2, 6, 5, s.head);
    px(8, 4, 4, 2, s.cheek);
    if (s.crest) { px(7, 1, 3, 1, s.crest); px(8, 0, 2, 1, s.crest); }
    px(4, 6 + (flap ? 0 : 1), 5, 3, s.wing);
    if (isNight) px(10, 4, 2, 1, '#111827');
    else { px(10, 3, 2, 2, '#111827'); px(10, 3, 1, 1, '#ffffff'); }
    px(12, 4, 3, 2, s.beak);
    px(6 + (flap ? 0 : 1), 12, 1, 3, '#d97706'); px(9 - (flap ? 0 : 1), 12, 1, 3, '#d97706');
  }

  if (gliding) {
    // Species-specific outstretched gliding wings!
    const wingSpan = flightKind === 'glider' ? 6 : flightKind === 'soarer' ? 5 : 4;
    const wingY = (inThermal || flap) ? 4 : 7;
    px(3 - Math.floor(wingSpan / 2), wingY, wingSpan, 2, s.wing);
    px(11, wingY, wingSpan - 1, 2, s.wing);
    if (flightKind === 'acrobat' && Math.abs(bankAngle) > 0.06) {
      px(0, 10, 3, 1, 'rgba(255,255,255,0.75)');
    }
  }

  ctx.restore();

  if (isNight && (tick % 60) < 35) {
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('zZ', x + size - 4, y - 2 - (tick % 8));
  } else if (isRaining && (tick % 80) < 35) {
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('💧', x + size - 6, y - 2);
  }
}


// Behind-the-bird chase-camera sprite (cute plump body, rounded wingtips & expressive up/down flapping!)
export function drawBirdRearView(ctx, x, y, size, bird, opts = {}) {
  const key = bird?.spriteKey || bird?.id || 'shijukara';
  const s = SPECS[key] || SPECS.shijukara;
  const tick = opts.tick || 0;
  const bankAngle = opts.bankAngle || 0;
  const inThermal = Boolean(opts.inThermal);
  const flightKind = opts.flightKind || 'acrobat';

  const R = size * 0.5;
  const flapSpeed = flightKind === 'acrobat' ? 0.34 : flightKind === 'glider' ? 0.16 : flightKind === 'soarer' ? 0.20 : 0.26;
  const rawWave = Math.sin(tick * flapSpeed);
  // Upstroke (-1): wings sweep high into a cute V; Mid (0): gentle glide; Downstroke (+1): wings scoop down
  const flapPhase = inThermal ? (-0.52 + rawWave * 0.38) : rawWave;
  // Body bobs slightly opposite the wingbeat (lifts as wings push down)
  const bob = -flapPhase * R * (inThermal ? 0.10 : 0.16);
  const isPlump = s.shape === 'plump_ball';

  ctx.save();
  ctx.translate(x + R, y + R + bob);
  if (bankAngle) ctx.rotate(bankAngle);

  const outline = '#1e293b';
  const lw = Math.max(1.4, size * 0.032);
  const tailColor = s.redTail ? '#dc2626' : (s.longTail ? '#1f2937' : s.wing);
  const barCol = s.spot || s.cheek || '#f8fafc';

  // 1. Cute Fanned Tail Feathers (behind torso)
  const tailLift = -flapPhase * R * 0.08;
  ctx.save();
  ctx.translate(0, 0.36 * R + tailLift);
  if (s.longTail) {
    // Graceful long fluffy tail for Shimaenaga
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = outline;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(0, 0.36 * R, 0.16 * R, 0.42 * R, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = tailColor;
    ctx.beginPath();
    ctx.ellipse(0, 0.38 * R, 0.09 * R, 0.36 * R, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Three overlapping rounded spoon-shaped tail feathers
    const angles = [-0.34, 0.34, 0];
    for (const ang of angles) {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = tailColor;
      ctx.strokeStyle = outline;
      ctx.lineWidth = lw * 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0.22 * R, 0.13 * R, 0.26 * R, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Soft feather tip accent
      ctx.fillStyle = barCol;
      ctx.beginPath();
      ctx.arc(0, 0.39 * R, 0.055 * R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  // 2. Organic Rounded Flapping Wings (sweep smoothly up & down with round tips — zero airplane corners!)
  const drawWing = (side) => {
    const spanScale = flightKind === 'glider' ? 1.18 : flightKind === 'soarer' ? 1.10 : isPlump ? 0.96 : 1.04;
    const fold = 1 - Math.abs(flapPhase) * 0.16;

    const shX = side * 0.18 * R;
    const shY = -0.02 * R;

    const midX = side * 0.66 * R * spanScale * fold;
    const midY = (-0.16 + flapPhase * 0.44) * R;

    const tipX = side * 1.18 * R * spanScale * fold;
    const tipY = (-0.06 + flapPhase * 0.86) * R;

    const backX = side * 0.22 * R;
    const backY = 0.30 * R;

    // Main curved wing silhouette with lush rounded wingtip
    ctx.fillStyle = s.wing;
    ctx.strokeStyle = outline;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(shX, shY - 0.10 * R);
    // Leading edge arches smoothly toward rounded tip
    ctx.bezierCurveTo(
      midX * 0.72, midY - 0.30 * R,
      tipX * 0.98, tipY - 0.26 * R,
      tipX, tipY
    );
    // Soft round outer tip curving into trailing edge
    ctx.bezierCurveTo(
      tipX * 1.04, tipY + 0.28 * R,
      midX * 0.86, midY + 0.34 * R,
      backX, backY
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft rounded primary feather scallops at the tip
    ctx.fillStyle = s.wing;
    ctx.beginPath();
    ctx.arc(tipX * 0.91, tipY + 0.06 * R, 0.13 * R, 0, Math.PI * 2);
    ctx.fill();

    // Curved wingbar highlight (adds cute plumage detail)
    ctx.strokeStyle = barCol;
    ctx.lineWidth = Math.max(1.8, size * 0.042);
    ctx.beginPath();
    ctx.moveTo(shX + side * 0.12 * R, shY + 0.04 * R);
    ctx.quadraticCurveTo(
      midX * 0.80, midY + 0.02 * R,
      tipX * 0.76, tipY + 0.02 * R
    );
    ctx.stroke();
  };

  drawWing(-1);
  drawWing(1);

  // 3. Cute Plump Bird Torso (soft oval)
  const bodyRx = isPlump ? 0.44 * R : 0.35 * R;
  const bodyRy = isPlump ? 0.46 * R : 0.45 * R;
  ctx.fillStyle = s.back;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(0, 0.12 * R, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gentle back highlight for round 3D softness
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0.04 * R, bodyRx * 0.56, bodyRy * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  // 4. Cute Round Head & Species Details (seen from behind)
  const headR = isPlump ? 0.35 * R : 0.29 * R;
  const headY = -0.34 * R;

  // Tiny cute beak peeking forward at the top of the head
  ctx.fillStyle = s.beak || '#f59e0b';
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw * 0.8;
  ctx.beginPath();
  ctx.moveTo(-0.09 * R, headY - headR * 0.78);
  ctx.lineTo(0, headY - headR * 1.24);
  ctx.lineTo(0.09 * R, headY - headR * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Round head dome
  ctx.fillStyle = s.head;
  ctx.strokeStyle = outline;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy white/cream cheek patches peeking out on both sides (Tit signature!)
  if (s.cheek && (s.shape === 'tit_agile' || key === 'shijukara' || key === 'yamagara' || key === 'higara' || key === 'kogara')) {
    ctx.fillStyle = s.cheek;
    ctx.beginPath();
    ctx.ellipse(-headR * 0.72, headY + headR * 0.12, headR * 0.34, headR * 0.44, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headR * 0.72, headY + headR * 0.12, headR * 0.34, headR * 0.44, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute crown crest tuft (Higara / Kibatan / Yamasemi)
  if (s.crest) {
    ctx.fillStyle = s.crest;
    ctx.strokeStyle = outline;
    ctx.lineWidth = lw * 0.75;
    ctx.beginPath();
    ctx.ellipse(0, headY - headR * 0.85, 0.10 * R, 0.18 * R, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Raicho red eyebrow accent
  if (s.redBrow) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(-headR * 0.45, headY - headR * 0.25, headR * 0.22, headR * 0.11, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headR * 0.45, headY - headR * 0.25, headR * 0.22, headR * 0.11, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
