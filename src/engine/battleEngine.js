export const STATUS_LABELS = {
  poison: 'どく',
  rash: 'かぶれ',
  paralyze: 'まひ',
  cold: 'こごえ',
  confuse: 'こんらん'
};

export function expForNextLevel(level) {
  return Math.floor(18 * Math.pow(level, 1.55));
}

export function getElementMultiplier(element, enemy, terrain) {
  let mult = 1.0;
  let note = '';
  if (element && (enemy.weak || []).includes(element)) {
    mult *= 1.5;
    note = '【弱点ヒット！】';
  } else if (element && (enemy.resist || []).includes(element)) {
    mult *= 0.65;
    note = '（耐性あり）';
  }
  if (terrain === 'stream' && element === 'water') mult *= 1.25;
  if (terrain === 'alpine_rock' && element === 'wind') mult *= 1.25;
  return { mult, note };
}

export function getEffectiveStats(bird, itemsDb, envList = [], weather = 'clear', sunriseBuff = false) {
  const bondBonus = 1 + ((bird.bondLevel || 1) - 1) * 0.05;
  let atk = Math.floor(bird.atk * bondBonus);
  let def = Math.floor(bird.def * bondBonus);
  let spd = Math.floor(bird.spd * bondBonus);
  let mag = Math.floor(bird.mag * bondBonus);
  let hpBonus = 0;
  let mpBonus = 0;
  const resists = new Set();
  const statusResists = new Set();

  if (bird.equip?.weapon) {
    const w = itemsDb.weapons.find((x) => x.id === bird.equip.weapon);
    if (w) {
      atk += w.atk || 0;
      def += w.def || 0;
      spd += w.spd || 0;
      mag += w.mag || 0;
      hpBonus += w.hpBonus || 0;
      mpBonus += w.mpBonus || 0;
    }
  }
  if (bird.equip?.armor) {
    const a = itemsDb.armors.find((x) => x.id === bird.equip.armor);
    if (a) {
      atk += a.atk || 0;
      def += a.def || 0;
      spd += a.spd || 0;
      mag += a.mag || 0;
      hpBonus += a.hpBonus || 0;
      mpBonus += a.mpBonus || 0;
      (a.resist || []).forEach((r) => resists.add(r));
    }
  }
  if (bird.equip?.accessory) {
    const ac = itemsDb.accessories.find((x) => x.id === bird.equip.accessory);
    if (ac) {
      atk += ac.atk || 0;
      def += ac.def || 0;
      spd += ac.spd || 0;
      mag += ac.mag || 0;
      hpBonus += ac.hpBonus || 0;
      mpBonus += ac.mpBonus || 0;
      (ac.resist || []).forEach((r) => resists.add(r));
      (ac.resistStatus || []).forEach((r) => statusResists.add(r));
    }
  }
  if (sunriseBuff) {
    atk = Math.floor(atk * 1.15);
    def = Math.floor(def * 1.15);
    spd = Math.floor(spd * 1.15);
    mag = Math.floor(mag * 1.15);
  }

  let envDebuff = false;
  const activeHazards = [...envList, weather].filter((e) => ['high_wind', 'cold', 'fog', 'storm'].includes(e));
  if (activeHazards.length > 0 && !(bird.envShieldTurns > 0)) {
    const preferred = new Set(bird.preferredEnv || []);
    for (const h of activeHazards) {
      if (!preferred.has(h) && !resists.has(h)) { envDebuff = true; break; }
    }
  }
  if (envDebuff) spd = Math.max(1, Math.floor(spd * 0.85));
  if (bird.status === 'rash') atk = Math.max(1, Math.floor(atk * 0.85));
  if (bird.status === 'cold') spd = Math.max(1, Math.floor(spd * 0.75));
  if (bird.atkBuff) atk = Math.floor(atk * bird.atkBuff);
  if (bird.spdBuff) spd = Math.floor(spd * bird.spdBuff);

  return {
    atk, def, spd, mag,
    hpBonus, mpBonus,
    maxHp: (bird.maxHp || 25) + hpBonus,
    maxMp: (bird.maxMp || 10) + mpBonus,
    envDebuff,
    statusResists
  };
}

export function spawnEnemyGroup(poolIds, monstersDb, forcedBossId = null, partySize = 2) {
  if (forcedBossId) {
    const b = monstersDb[forcedBossId];
    return [{ ...b, maxHp: b.hp, displayName: b.name, charging: false, uid: 'boss_0' }];
  }
  // Solo players face 1-2 enemies (70% 1, 30% 2) so 1-bird exploration feels great!
  const count = partySize <= 1
    ? (Math.random() < 0.72 ? 1 : 2)
    : (1 + Math.floor(Math.random() * 3));
  const group = [];
  const counts = {};
  for (let i = 0; i < count; i++) {
    const id = poolIds[Math.floor(Math.random() * poolIds.length)];
    const m = monstersDb[id];
    counts[id] = (counts[id] || 0) + 1;
    const suffix = count > 1 ? String.fromCharCode(64 + counts[id]) : '';
    group.push({ ...m, maxHp: m.hp, displayName: `${m.name}${suffix}`, charging: false, uid: `${id}_${i}` });
  }
  return group;
}

export function chooseAiAction(bird, party, enemies, skillsDb) {
  const tactic = bird.tactic || 'aggressive';
  const aliveEnemies = enemies.filter((e) => e.hp > 0);
  const target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
  const birdSkills = (bird.skills || []).map((id) => ({ id, ...skillsDb.skills[id] })).filter((s) => s.name);

  if (tactic === 'no_mp') return { type: 'attack', target };
  if (tactic === 'heal') {
    const hurt = party.find((p) => p.hp > 0 && p.hp < p.maxHp * 0.65);
    const healSkill = birdSkills.find((s) => (s.type === 'heal_all' || s.type === 'heal_one') && bird.mp >= s.mp);
    if (hurt && healSkill) return { type: 'skill', skill: healSkill, target: hurt };
  }
  if (tactic === 'aggressive') {
    const dmgSkill = birdSkills.find(
      (s) => ['magic_all', 'phys_all', 'phys_one', 'magic_one'].includes(s.type) && bird.mp >= s.mp
    );
    if (dmgSkill && Math.random() < 0.6) return { type: 'skill', skill: dmgSkill, target };
  }
  return { type: 'attack', target };
}

export function addBondExp(party, amount = 10) {
  const logs = [];
  party.forEach((b) => {
    b.bondLevel = b.bondLevel || 1;
    b.bondExp = (b.bondExp || 0) + amount;
    if (b.bondExp >= b.bondLevel * 40 && b.bondLevel < 5) {
      b.bondExp = 0;
      b.bondLevel++;
      logs.push(`💖 ${b.name} の絆レベルが Lv.${b.bondLevel} に上がった！`);
    }
  });
  return logs;
}

export function awardExpAndLevelUp(party, cage, totalExp, isDungeon = false) {
  const logs = [];
  const cageRate = isDungeon ? 0.75 : 1.0;
  const processBird = (bird, gained) => {
    if (bird.hp <= 0) return;
    bird.exp += gained;
    while (bird.exp >= expForNextLevel(bird.level) && bird.level < 99) {
      bird.exp -= expForNextLevel(bird.level);
      bird.level++;
      bird.maxHp += bird.growth.hp; bird.hp = bird.maxHp;
      bird.maxMp += bird.growth.mp; bird.mp = bird.maxMp;
      bird.atk += bird.growth.atk; bird.def += bird.growth.def;
      bird.spd += bird.growth.spd; bird.mag += bird.growth.mag;
      logs.push(`${bird.name} は Lv.${bird.level} に上がった！`);
    }
  };
  party.forEach((b) => processBird(b, totalExp));
  cage.forEach((b) => processBird(b, Math.max(1, Math.floor(totalExp * cageRate))));
  return logs;
}
