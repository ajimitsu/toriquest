// Living Birds Daily Life Engine:
// - Perching on branches, Water Bathing near 'W' tiles, Caching nuts (Yamagara/Hoshigarasu)
// - Pair Affinity tracking between specific companions
// - Dynamic combinatorial dialogue generator across all 14 birds

const VOICE_STYLE = {
  shijukara:      { call: 'ツピー！', topic: '風の匂いが変わってきたよ', reply: 'さすがだね、よく見てる！' },
  yamagara:       { call: 'ニーニー♪', topic: 'あそこの幹、木の実を隠すのに最高だよ', reply: 'あとで一緒に掘り出そうね！' },
  higara:         { call: 'ツピン！', topic: '高い針葉樹の上から見晴らしてみようよ', reply: 'いい眺めになりそうだね！' },
  kogara:         { call: 'ヂーヂー', topic: '朽ち木があったら巣穴を掘って休めるね', reply: '頼もしいなぁ、助かるよ！' },
  enaga_proto:    { call: 'ジュリ♪', topic: 'みんなで寄り添って歩くのが一番楽しいね', reply: '心がぽかぽかしてくるね♪' },
  kisekirei:      { call: 'チチン！', topic: 'きれいな水辺があると尾羽がうずいちゃうよ', reply: '水浴びしてさっぱりしよう！' },
  shimaenaga:     { call: 'ジュリリ♪', topic: 'ふわもこパワーで今日も元気いっぱいだよ〜', reply: '見てるだけで癒やされるよ！' },
  hoshigarasu:    { call: 'ガァー！', topic: 'ハイマツの実の隠し場所、まだ覚えてるぜ', reply: '記憶力ばつぐんだな！' },
  misosazai:      { call: 'チリリリ♪', topic: '森の奥まで届く歌をうたおうか？', reply: 'きれいな声で元気が出るよ！' },
  kawagarasu:     { call: 'ビッ！', topic: '冷たい沢の水ならオレに任せな！', reply: '水しぶきが気持ちよさそう！' },
  yamasemi:       { call: 'キャラッ！', topic: '川面をじっと見ていると集中できるんだ', reply: 'その眼差し、かっこいいよ！' },
  iwahibari:      { call: 'チリッ！', topic: '稜線の強い風も翼の角度しだいさ', reply: '山の知恵ってすごいね！' },
  raicho:         { call: 'グェー', topic: '霧の向こうにも確かな道があるのじゃ', reply: '師匠がいると心強いです！' },
  kibatan:        { call: 'ギャハハ！', topic: 'オレの冠羽、今日もバッチリ立ってるぜ！', reply: '最高に目立ってるよ！' },
  youmu:          { call: 'ハロー♪', topic: 'さっき聞いた野鳥の声、録音みたいに覚えたよ', reply: '本当にものまね上手だね！' },
  botaninko:      { call: 'ピピッ♥', topic: 'みんなと一緒だと絆がどんどん強くなるね', reply: 'これからもずっと一緒だよ♥' },
  onagahirohashi: { call: 'ピュー♪', topic: '深い緑の森はぼくたちのステージさ', reply: '羽の色がすごく映えてるね！' },
  buyumushikui:   { call: 'チチッ！', topic: '飛んでる虫を見つけたら一瞬で捕まえるよ', reply: '素早くて頼りになるなぁ！' }
};

export function pairKey(idA, idB) {
  return [idA, idB].sort().join('__');
}

export function increasePairAffinity(state, amount = 5) {
  state.pairAffinity = state.pairAffinity || {};
  const logs = [];
  const party = state.party || [];
  for (let i = 0; i < party.length; i++) {
    for (let j = i + 1; j < party.length; j++) {
      const a = party[i];
      const b = party[j];
      const key = pairKey(a.id, b.id);
      const prev = state.pairAffinity[key] || 0;
      const next = prev + amount;
      state.pairAffinity[key] = next;
      if (prev < 25 && next >= 25) {
        logs.push(`💕 ${a.name} と ${b.name} がすっかり仲良しになった！（仲良し度UP）`);
      } else if (prev < 60 && next >= 60) {
        logs.push(`💖 ${a.name} と ${b.name} は最高の相棒になった！`);
      }
    }
  }
  return logs;
}

export function checkTileLifeBehavior(state, map, x, y) {
  // Check adjacent tiles for water ('W') or forest canopy ('#')
  const dirs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  let nearWater = false;
  let nearTrees = false;
  for (const [dx, dy] of dirs) {
    const ny = y + dy;
    const nx = x + dx;
    if (ny >= 0 && ny < map.height && nx >= 0 && nx < map.width) {
      const t = map.grid[ny][nx];
      if (t === 'W') nearWater = true;
      if (t === '#') nearTrees = true;
    }
  }

  // 1. Water Bathing!
  if (nearWater) {
    state.party.forEach((b) => {
      b.hp = Math.min(b.maxHp, b.hp + 4);
      b.mp = Math.min(b.maxMp, b.mp + 2);
    });
    const bather = state.party.find((b) => ['kisekirei', 'kawagarasu', 'shimaenaga'].includes(b.id)) || state.party[0];
    return {
      action: 'bath',
      bubble: `💦 ${bather.name}: 水浴び中！`,
      message: `💦【水辺のひととき】${bather.name}たちが清らかな水辺で気持ちよさそうに水浴びを始めた！（全員 HP+4 / MP+2）`
    };
  }

  // 2. Nut Caching by Yamagara or Hoshigarasu!
  const cacher = state.party.find((b) => b.id === 'yamagara' || b.id === 'hoshigarasu');
  if (cacher && nearTrees && Math.random() < 0.14) {
    state.stashedNuts = (state.stashedNuts || 0) + 1;
    return {
      action: 'cache',
      bubble: `🌰 ${cacher.name}: 木の実を隠した！`,
      message: `🌰【貯食行動】${cacher.name}が木の根元にこっそり木の実を隠した！（隠した木の実：合計${state.stashedNuts}個・休憩時に回復ボーナス）`
    };
  }

  // 3. Perching on branch to rest
  if (nearTrees && Math.random() < 0.12) {
    const rester = state.party[Math.floor(Math.random() * state.party.length)];
    return {
      action: 'perch',
      bubble: `🌿 ${rester.name}: 枝でひと休み`,
      message: null
    };
  }

  return null;
}

export function generateDynamicBanter(state, staticBanters) {
  const party = state.party || [];
  const ids = party.map((b) => b.id);

  // 50% chance to pick a matching crafted static banter if available
  const matching = (staticBanters || []).filter((b) => {
    if (b.weather && b.weather !== state.weather) return false;
    if (b.time && b.time !== state.timeOfDay) return false;
    if (b.mountain && b.mountain !== 'any' && b.mountain !== state.currentMountainId) return false;
    return (b.requires || []).every((r) => ids.includes(r));
  });

  if (party.length >= 2 && Math.random() < 0.65) {
    // Dynamic 2-bird natural exchange based on their personalities + pair affinity + weather/time!
    const a = party[Math.floor(Math.random() * party.length)];
    const others = party.filter((p) => p.id !== a.id);
    const b = others[Math.floor(Math.random() * others.length)];
    const va = VOICE_STYLE[a.id] || VOICE_STYLE.shijukara;
    const vb = VOICE_STYLE[b.id] || VOICE_STYLE.shimaenaga;
    const aff = (state.pairAffinity || {})[pairKey(a.id, b.id)] || 0;
    const moodNote = aff >= 60 ? '（最高の相棒同士で息ぴったり！）' : aff >= 25 ? '（すっかり仲良し！）' : '';
    const envPrefix = state.weather === 'storm'
      ? '雨で羽をふっくらさせながら、'
      : state.timeOfDay === 'night'
        ? '少し眠そうにまぶたをこすりながら、'
        : '軽やかに羽ばたきながら、';

    return `${envPrefix}${a.name}と${b.name}がおしゃべりしている。${moodNote}\n${a.name}『${va.call} ${va.topic}』\n${b.name}『${vb.call} ${vb.reply}』`;
  }

  const pick = matching[Math.floor(Math.random() * matching.length)] || staticBanters[staticBanters.length - 1];
  return pick.text;
}
