import { AudioSynth } from './engine/audioSynth.js';
import { SaveManager, DEFAULT_WORLD_NODES } from './engine/saveManager.js';
import { MapRenderer } from './engine/mapRenderer.js';
import {
  STATUS_LABELS,
  getElementMultiplier,
  getEffectiveStats,
  spawnEnemyGroup,
  chooseAiAction,
  addBondExp,
  awardExpAndLevelUp
} from './engine/battleEngine.js';
import { DqWindow } from './ui/dqWindow.js';
import { increasePairAffinity, checkTileLifeBehavior, generateDynamicBanter } from './engine/birdLife.js';
import { SkyGlideSession } from './engine/glideMode.js';

const TIMES = ['morning', 'day', 'evening', 'night'];
const WEATHERS = ['clear', 'fog', 'high_wind', 'storm'];

const STARTER_HINTS = {
  shijukara: '★初心者おすすめ！攻守のバランスが良く、1羽旅でも安定して戦える万能リーダー',
  yamagara: '★1羽旅に強い！HPが高く「木の実回復」で粘り強く戦えるタフな守り役',
  higara: '★スピード型！先手を取りやすく全体風技でザコ戦がサクサク進む',
  kogara: '★耐寒・堅実型！寒い高山でもバテにくく、北海道の山々にぴったり',
  enaga_proto: '★回復・魔力型！回復じゅもんが得意で、仲間が増えてからさらに頼もしい'
};

const MILESTONE_RECRUITS = {
  yoteizan: { id: 'shimaenaga', hint: '全体回復＆寒さバリアの頼れるヒーラー！高山の連戦がぐっと楽になるよ！' },
  akandake: { id: 'kisekirei', hint: '圧倒的な素早さ＆水技のスピードアタッカー！先手で敵を削れるよ！' },
  daisetsuzan: { id: 'hoshigarasu', hint: '高山・強風に強い高火力アタッカー！大雪山系の強敵に大活躍！' },
  poroshiri: { id: 'kawagarasu', hint: '高いHPと防御を誇る頼もしいタンク役！ボスの大技も耐えやすいよ！' },
  rausudake: { id: 'raicho', hint: '高山帯の守護神！悪天候に強く攻守ともにトップクラスの切り札！' }
};

const TACTIC_LABELS = {
  aggressive: 'ガンガンいこうぜ',
  heal: 'いのちだいじに',
  no_mp: 'MPせつやく'
};


class ToriQuestGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new MapRenderer(this.canvas);
    this.audio = new AudioSynth();
    this.ui = new DqWindow();
    this.db = {};
    this.state = null;
    this.battle = null;
    this.sunriseAlpha = 0;
    this.activeBubble = null;
    this.bubbleTimer = null;
    this.glide = null;
    this.lastFrameTs = null;
  }

  async init() {
    try {
    const [
      birds, skills, items, monsters, discoveries,
      maruyama, yoteizan, daisetsuzan, tomuraushi, tokachidake,
      poroshiri, akandake, sharidake, rausudake, rishirizan
    ] = await Promise.all([
      fetch('./data/birds.json').then((r) => r.json()),
      fetch('./data/skills.json').then((r) => r.json()),
      fetch('./data/items.json').then((r) => r.json()),
      fetch('./data/monsters.json').then((r) => r.json()),
      fetch('./data/discoveries.json').then((r) => r.json()),
      fetch('./data/mountains/000_maruyama.json').then((r) => r.json()),
      fetch('./data/mountains/001_yoteizan.json').then((r) => r.json()),
      fetch('./data/mountains/002_daisetsuzan.json').then((r) => r.json()),
      fetch('./data/mountains/003_tomuraushi.json').then((r) => r.json()),
      fetch('./data/mountains/004_tokachidake.json').then((r) => r.json()),
      fetch('./data/mountains/005_poroshiri.json').then((r) => r.json()),
      fetch('./data/mountains/006_akandake.json').then((r) => r.json()),
      fetch('./data/mountains/007_sharidake.json').then((r) => r.json()),
      fetch('./data/mountains/008_rausudake.json').then((r) => r.json()),
      fetch('./data/mountains/009_rishirizan.json').then((r) => r.json())
    ]);
    this.db = {
      birds, skills, items, monsters, discoveries,
      mountains: {
        maruyama, yoteizan, daisetsuzan, tomuraushi, tokachidake,
        poroshiri, akandake, sharidake, rausudake, rishirizan
      }
    };
    this.bindInputs();
    this.showTitleScreen();
    requestAnimationFrame((ts) => this.loop(ts));
    } catch (err) {
      console.error('Init failed:', err);
      this.ui.setMessage(`読み込みエラーが発生しました：${err?.message || err}\nブラウザを再読み込みしてみてください。`);
    }
  }

  createBirdInstance(template) {
    return {
      ...template,
      level: 1, exp: 0, bondLevel: 1, bondExp: 0,
      maxHp: template.baseStats.hp, hp: template.baseStats.hp,
      maxMp: template.baseStats.mp, mp: template.baseStats.mp,
      atk: template.baseStats.atk, def: template.baseStats.def,
      spd: template.baseStats.spd, mag: template.baseStats.mag,
      status: null, tactic: 'aggressive', envShieldTurns: 0, defending: false,
      equip: { weapon: null, armor: null, accessory: null }
    };
  }

  showTitleScreen() {
    this.state = null;
    this.ui.setMessage('『とりクエスト』v1.6.0（第1章・北海道9座完結版）へようこそ！\n最初は1羽からスタート！装備を整え、色々な山をクリアしながら仲間と北海道百名山をめぐろう！');
    const btns = [{ label: '🐣 はじめから（最初の1羽を選ぶ）', onClick: () => this.openStarterSelect() }];
    if (SaveManager.hasSave()) btns.push({ label: '💾 つづきから', onClick: () => this.loadSavedGame() });
    btns.push({ label: '🏷 バージョン情報 (v1.6.0)', onClick: () => this.openVersionInfo(true) });
    btns.push({ label: '🔊 音ON/OFF', onClick: () => this.toggleAudio() });
    this.ui.setCommands(btns);
  }

  openStarterSelect() {
    const pool = this.db.birds.gacha_protagonists;
    const hintList = pool.map((b) => `・${b.name}：${STARTER_HINTS[b.id] || b.role}`).join('\n');
    this.ui.setMessage(
      `【🐣 最初の1羽を選ぼう！（1羽旅スタート）】\n` +
      `最初は1羽だけで円山から出発します！迷ったら『シジュウカラ』か『ヤマガラ』がおすすめだよ。\n${hintList}`
    );
    const btns = pool.map((b) => ({
      label: `🐦 ${b.name}（${b.role}）`,
      onClick: () => this.confirmStarter(b)
    }));
    btns.push({ label: '🎲 ガチャでおまかせ決定', onClick: () => this.runGacha() });
    btns.push({ label: '↩ タイトルへ戻る', onClick: () => this.showTitleScreen() });
    this.ui.setCommands(btns);
  }

  confirmStarter(picked) {
    this.audio.playSfx('chirp');
    const tip = STARTER_HINTS[picked.id] || picked.bio;
    this.ui.setMessage(
      `【最初の相棒】『${picked.name}（${picked.role}）』\n` +
      `💡ヒント：${tip}\n` +
      `能力：HP${picked.baseStats.hp} / MP${picked.baseStats.mp} / 攻${picked.baseStats.atk} / 守${picked.baseStats.def} / 速${picked.baseStats.spd}\n` +
      `${picked.bio}`
    );
    this.ui.setCommands([
      { label: `▶ ${picked.name} で1羽旅をはじめる！`, onClick: () => this.startNewGame(picked) },
      { label: '↩ ほかの鳥も見る', onClick: () => this.openStarterSelect() }
    ]);
  }

  runGacha() {
    this.audio.playSfx('chirp');
    const pool = this.db.birds.gacha_protagonists;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    this.confirmStarter(picked);
  }

  startNewGame(protagonistTemplate) {
    const hero = this.createBirdInstance(protagonistTemplate);
    this.state = {
      mode: 'mountain', chapter: 1,
      party: [hero], cage: [], gold: 80, bondGauge: 25, steps: 0,
      timeOfDay: 'morning', weather: 'clear', sunriseBuff: false,
      inventory: { yakuso: 3, dokukeshi: 1 },
      materials: { mat_feather: 1, mat_spring: 1 },
      ownedGear: [], dex: [hero.id], flags: {}, questsDone: [],
      worldCursor: 0,
      worldNodes: DEFAULT_WORLD_NODES.map((n) => ({ ...n })),
      currentMountainId: 'maruyama', currentTier: 1, selectedCourse: null,
      currentMap: this.db.mountains.maruyama,
      player: { ...this.db.mountains.maruyama.start, facing: 1 },
      trail: [],
      seenBondEvents: [],
      sunriseAchieved: [],
      pairAffinity: {},
      stashedNuts: 0,
      moveMode: 'walk',
      wingStamina: 10,
      maxWingStamina: 10,
      discoveries: [],
      glideLootCount: {}
    };
    this.audio.playBgm('mountain');
    this.showOpeningTutorial(1);
  }

  loadSavedGame() {
    const loaded = SaveManager.load();
    if (!loaded) return;
    this.state = loaded;
    if (this.state.mode === 'mountain') { this.syncCurrentMap(); this.audio.playBgm('mountain'); }
    else this.audio.playBgm('field');
    this.enterExploreUi('冒険の書を読み込みました！');
  }

  syncCurrentMap() {
    const m = this.db.mountains[this.state.currentMountainId];
    this.state.currentMap = m.tiers ? (m.tiers.find((t) => t.tier === this.state.currentTier) || m.tiers[0]) : m;
  }

  enterExploreUi(msg) {
    this.ui.renderHud(this.state);
    if (msg) this.ui.setMessage(msg);
    if (this.state.mode === 'world') {
      this.ui.setCommands([
        { label: '◀ 前の山', onClick: () => this.moveWorldCursor(-1) },
        { label: '▶ 次の山', onClick: () => this.moveWorldCursor(1) },
        { label: '⛰ この山に入る', onClick: () => this.enterSelectedMountain() },
        { label: '⚔ そうび（武器/防具/アクセ）', onClick: () => this.openEquipMenu() },
        { label: '🏪 どんぐり商店', onClick: () => this.openShopMenu('world') },
        { label: '🐦 パーティ・作戦', onClick: () => this.openPartyMenu() },
        { label: '💡 冒険のヒント', onClick: () => this.openAdventureHint() },
        { label: '📖 野鳥図鑑', onClick: () => this.openDex() },
        { label: '💾 セーブ', onClick: () => this.quickSave() },
        { label: '🏷 バージョン情報', onClick: () => this.openVersionInfo(false) }
      ]);
    } else {
      const btns = [
        { label: '💬 なかまトーク', onClick: () => this.openBanter() },
        { label: this.state.moveMode === 'fly' ? '🐾 歩くに切替' : '🪽 飛ぶに切替', onClick: () => this.toggleMoveMode() },
        { label: '🌳 止まり木で休む', onClick: () => this.openPerchRest() },
        { label: '💡 冒険のヒント', onClick: () => this.openAdventureHint() },
        { label: '👂 鳴き声観察', onClick: () => this.startBirdwatching() },
        { label: '📒 発見手帳', onClick: () => this.openDiscoveries() },
        { label: '⚔ そうび（武器/防具/アクセ）', onClick: () => this.openEquipMenu() },
        { label: '🐦 パーティ・作戦', onClick: () => this.openPartyMenu() },
        { label: '🎒 どうぐ・素材', onClick: () => this.openInventoryMenu() },
        { label: '📜 クエスト・図鑑', onClick: () => this.openDex() },
        { label: '💾 セーブ', onClick: () => this.quickSave() },
        { label: '🔊 音ON/OFF', onClick: () => this.toggleAudio() },
        { label: '🏷 バージョン情報', onClick: () => this.openVersionInfo(false) }
      ];
      if (this.state.timeOfDay === 'night') {
        btns.unshift({ label: '🌙 止まり木で休む（眠い！朝まで回復）', onClick: () => this.openPerchRest() });
      }
      // If standing on cleared summit, allow Sunrise Event!
      const key = `${this.state.player.x},${this.state.player.y}`;
      const ev = this.state.currentMap.events?.[key];
      if (ev?.hasSunrise && this.state.flags[`${this.state.currentMountainId}_${this.state.currentTier}_${key}`]) {
        btns.unshift({ label: '🌅 ご来光を待つ（効果・全回復＆全能力+15%）', onClick: () => this.openSunriseGuide() });
      }
      if (this.hasPendingBondEvent()) {
        btns.unshift({ label: '💖 絆イベント発生！', onClick: () => this.playBondEvent() });
      }
      this.ui.setCommands(btns);
    }
  }

  recordDiscovery(discId) {
    this.state.discoveries = this.state.discoveries || [];
    if (!this.state.discoveries.includes(discId)) {
      this.state.discoveries.push(discId);
      const entry = this.db.discoveries?.entries.find((e) => e.id === discId);
      if (entry) this.showBubble(`📒 発見: ${entry.name}`);
    }
  }

  toggleMoveMode() {
    if (this.state.moveMode === 'fly') {
      this.state.moveMode = 'walk';
      this.audio.playSfx('step');
      this.enterExploreUi('🐾「歩く」モードに切替！足元の発見や水辺の観察がしやすく、はねスタミナも回復するよ。');
    } else {
      if ((this.state.wingStamina ?? 10) <= 0) {
        this.enterExploreUi('はねスタミナが0だよ！少し歩いて羽を休めよう。');
        return;
      }
      this.state.moveMode = 'fly';
      this.audio.playSfx('chirp');
      this.enterExploreUi('🪽「飛ぶ」モードに切替！沢や岩場をスイスイ越えられるよ（強風の日は流されやすいので注意！）。');
    }
  }

  showOpeningTutorial(step = 1) {
    this.ui.renderHud(this.state);
    const hero = this.state.party[0];
    if (step === 1) {
      this.ui.setMessage(
        `【🐣 はじめての登山ガイド ①/2】\n` +
        `${hero.name}の冒険スタート！このゲームの目標は、各山の頂上にいる赤く光る「BOSS!（山のヌシ）」を倒して日本百名山を制覇することだよ！\n` +
        `・移動：スマホはマップすぐ下の十字キー（またはスワイプ）、PCは矢印キー／WASD\n` +
        `・黄色「次▲」＝上の階層へ / 赤い「BOSS!」＝頂上のボス / 「巣・小屋」＝全回復`
      );
      this.ui.setCommands([
        { label: '▶ わかった！次へ（②/2）', onClick: () => this.showOpeningTutorial(2) }
      ]);
    } else {
      this.ui.setMessage(
        `【🐣 はじめての登山ガイド ②/2】\n` +
        `迷ったときや困ったときは、いつでも下のボタンを使おう！\n` +
        `・💡 冒険のヒント：今どこへ行けばいいか方角つきで案内！\n` +
        `・🌳 止まり木で休む：夜に眠くなったり体力が減ったら全回復＆朝にできる！\n` +
        `・⚔ そうび＆🏪 売店：巣やワールドマップで武器・防具・アクセを買って自由に装備できるよ！\n` +
        `・🐦 仲間づくり：最初は1羽旅だけど、色々な山をクリアしていくとたまに頼もしい野鳥が仲間になってくれるよ！`
      );
      this.ui.setCommands([
        { label: '🪽 さあ、円山の冒険へ出発！', onClick: () => this.enterExploreUi('まずは円山の森を探索して、北の山頂「BOSS!」を目指そう！（困ったら「💡 冒険のヒント」を押してね）') }
      ]);
    }
  }

  showWorldMapTutorial() {
    this.ui.renderHud(this.state);
    this.ui.setMessage(
      `【🗺 日本列島マップの見方（初回ガイド）】\n` +
      `・金色の三角＋★ ＝ クリア済みの山（頂上ボス撃破済み）\n` +
      `・白色の三角 ＝ 今から登れる解放済みの山\n` +
      `・灰色の三角＋🔒 ＝ 未解放の山（白い山をクリアすると順に解放！）\n` +
      `「◀ 前の山 / ▶ 次の山」で白い山を選び、「⛰ この山に入る」で出発しよう！`
    );
    this.ui.setCommands([
      { label: '▶ わかった！山を選ぶ', onClick: () => this.enterExploreUi('日本列島マップ！白い三角の山を選んで百名山へ挑もう！') }
    ]);
  }

  showYoteiTutorial(courseName) {
    this.ui.renderHud(this.state);
    this.ui.setMessage(
      `【🗻 羊蹄山（百名山）のクリア手順ガイド】\n` +
      `${courseName}から出発！羊蹄山は3階層になっているよ。\n` +
      `① 第1層（樹林帯）→ 一番上の黄色い「次▲」から第2層へ！\n` +
      `② 第2層（森林限界）→ 左の「小屋」で回復・装備を整え、一番上の「次▲」から第3層へ！\n` +
      `③ 第3層（山頂）→ 最北端の赤い「BOSS!（オジロワシ）」を倒せばクリアだよ！`
    );
    this.ui.setCommands([
      { label: '▶ わかった！羊蹄山を登る', onClick: () => this.enterExploreUi(`【${courseName}】で羊蹄山（第1層）スタート！まずは北の黄色い「次▲」を目指そう！`) }
    ]);
  }

  openVersionInfo(fromTitle = false) {
    this.ui.setMessage(
      '【🏷 バージョン情報】\n' +
      '・現在のバージョン：とりクエスト v1.6.0 (Build 1.6.0)\n' +
      '・セーブデータ形式：v1.6.0（v0.1〜v1.5.1からの自動引き継ぎ対応）\n' +
      '・最近の更新：v1.6.0 ドット絵マップ刷新＆武器・防具・アクセ全30種＆DQ風そうび/商店＆1羽スタート・山クリアでたまに仲間加入＆最初の鳥選びヒント / v1.5.1 起動修正＆十字キー改善 / v1.4 どんぐり通貨＆戦闘演出\n' +
      '※更新後に古い番号が出る場合は、ブラウザを再読み込みしてください。'
    );
    this.ui.setCommands([
      { label: '↩ もどる', onClick: () => (fromTitle ? this.showTitleScreen() : this.enterExploreUi('冒険を続けよう！')) }
    ]);
  }

  openPerchRest() {
    const isNight = this.state.timeOfDay === 'night';
    const mood = isNight
      ? '🌙 夜になって鳥たちが眠そうにしています（zZ）。'
      : '🌳 いつでも木の枝（止まり木）にとまって羽を休められます。';
    this.ui.setMessage(
      `【🌳 止まり木で休む（眠気回復＆休憩）】\n${mood}\n` +
      `・パーティ全員のHP・MP・状態異常・はねスタミナが全回復！\n` +
      `・夜の場合はさわやかな「朝」になり、眠気もスッキリします。（マップの「巣」「小屋」マスでも同じように休めます）`
    );
    this.ui.setCommands([
      { label: isNight ? '🌳 朝までぐっすり休む（全回復）' : '🌳 止まり木でひと休みする（全回復）', onClick: () => this.restOnPerch() },
      { label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('まだ元気いっぱい！先に進もう。') }
    ]);
  }

  restOnPerch() {
    const wasNight = this.state.timeOfDay === 'night';
    this.state.party.forEach((b) => { b.hp = b.maxHp; b.mp = b.maxMp; b.status = null; });
    this.state.wingStamina = 10;
    if (wasNight) this.state.timeOfDay = 'morning';
    this.audio.playSfx('heal');
    this.showBubble(wasNight ? '☀ おはよう！元気満タン！' : '🌳 羽を休めてスッキリ！');
    this.enterExploreUi(
      wasNight
        ? '🌳 止まり木で肩を寄せ合ってぐっすり眠った！さわやかな朝になり、HP・MP・はねスタミナが全回復した！'
        : '🌳 止まり木でひと休みして羽づくろいした！HP・MP・はねスタミナが全回復した！'
    );
  }

  openAdventureHint() {
    const lines = [];
    if (this.state.mode === 'world') {
      const nextTargets = this.state.worldNodes.filter((n) => !n.locked && !n.cleared);
      if (nextTargets.length > 0) {
        lines.push(`🎯【次のおすすめの山】まだ制覇していない『${nextTargets.map((n) => n.name).join('・')}』に挑もう！`);
        lines.push('👉「◀ 前の山 / ▶ 次の山」で選んで「⛰ この山に入る」を押すと登山スタート！');
      } else {
        lines.push('👑 解放済みの山はすべて制覇済み！各山の「📒 発見手帳（地上＆空）」コンプリートや「📖 野鳥図鑑」集めも楽しめます！');
      }
    } else {
      const map = this.state.currentMap;
      const mId = this.state.currentMountainId;
      const tier = this.state.currentTier || map.tier || 1;
      const findTile = (ch) => {
        for (let y = 0; y < map.height; y++) {
          const x = map.grid[y].indexOf(ch);
          if (x !== -1) return { x, y };
        }
        return null;
      };
      const dirTo = (pos) => {
        const dx = pos.x - this.state.player.x;
        const dy = pos.y - this.state.player.y;
        return Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? '北（上↑）' : '南（下↓）') : (dx < 0 ? '西（左←）' : '東（右→）');
      };

      const bossPos = findTile('B');
      const nextPos = findTile('S');
      const updraftPos = findTile('U');
      const exitPos = findTile('E');
      const bossKey = bossPos ? `${mId}_${tier}_${bossPos.x},${bossPos.y}` : null;

      if (bossPos && !this.state.flags[bossKey]) {
        const ev = map.events?.[`${bossPos.x},${bossPos.y}`];
        const bMon = ev ? this.db.monsters[ev.bossId] : null;
        const weakMap = { water: '水', wind: '風', sound: '音', physical: '物理' };
        const weakStr = (bMon?.weak || []).map((w) => weakMap[w] || w).join('・') || '特技';
        lines.push(`👑【今の目標】${dirTo(bossPos)}にある赤く光る「BOSS!」マスへ進もう！（${bMon?.name || '山のヌシ'}）`);
        lines.push(`⚔【攻略のコツ】弱点は「${weakStr}」！ボスが『行動予告』を出したら「🛡 ぼうぎょ」で耐えるのが安全だよ！`);
      } else if (nextPos) {
        lines.push(`⛰【今の目標】${dirTo(nextPos)}の黄色い「次▲」マスへ進むと、さらに上の階層へ登れます！`);
      } else if (bossPos && this.state.flags[bossKey]) {
        lines.push('🏆【山頂クリア済み】金色の「山頂」マスに立って「🌅 ご来光を待つ」を選ぶと、全回復＆初回『ご来光の祝福（全能力+15%）』がもらえます！');
        if (exitPos) lines.push(`🗺 別の山へ行くには${dirTo(exitPos)}の「下山」マス（または下の階層経由）から日本列島マップへ戻ろう！`);
      }

      if (updraftPos) {
        lines.push(`🌬【大空滑空ヒント】${dirTo(updraftPos)}の水色マスに乗ると大空滑空に挑戦でき、空の発見手帳やどんぐり・羽が手に入るよ！`);
      }
      if (this.state.timeOfDay === 'night') {
        lines.push('🌙【眠気対策】夜で鳥たちが眠そう！「🌙 止まり木で休む」を押せば朝までぐっすり休んで全回復できます！');
      } else if (this.state.party.some((p) => p.hp < p.maxHp * 0.5) || (this.state.wingStamina ?? 10) <= 2) {
        lines.push('💚【回復のコツ】体力が減ったり羽が疲れたら「🌳 止まり木で休む」か「巣・小屋」マスで全回復しよう！');
      }
    }

    this.ui.setMessage(`【💡 冒険のヒント】\n${lines.join('\n')}`);
    this.ui.setCommands([
      { label: '📖 あそび方まとめ（止まり木・滑空・ご来光）', onClick: () => this.openHowToPlayGuide() },
      { label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('ヒントを胸に冒険を続けよう！') }
    ]);
  }

  openHowToPlayGuide() {
    this.ui.setMessage(
      '【📖 とりクエスト あそび方まとめ】\n' +
      '・🌳 止まり木で休む：夜に眠くなったり体力が減ったらメニューからいつでも全回復＆朝にできる！\n' +
      '・🌬 大空滑空：水色の気流マスから空へ！白い気流で高度を上げると『空の発見』登録＆羽(素材)・木の実(どんぐり)集めができる！\n' +
      '・🌅 ご来光：ボス撃破後の山頂で朝日を待つと全員全回復＆初回『全能力+15%』の祝福＋ノゴマ図鑑登録！\n' +
      '・🐾 歩く／🪽 飛ぶ：飛ぶと沢や岩場を越えられる（スタミナ消費）。歩くとスタミナ回復＆足元の発見がしやすい！'
    );
    this.ui.setCommands([
      { label: '💡 今のヒントに戻る', onClick: () => this.openAdventureHint() },
      { label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('準備OK！冒険を続けよう！') }
    ]);
  }

  openDiscoveries() {
    const found = this.state.discoveries || [];
    const list = this.db.discoveries.entries.map((e) => {
      const ok = found.includes(e.id);
      const tag = e.category === 'sky' ? '空' : '地上';
      return ok ? `✅ [${e.mountain}/${tag}] ${e.name}：${e.desc}` : `⬜ [${e.mountain}/${tag}] ？？？`;
    });
    this.ui.setMessage(`【📒 山歩きの発見手帳 ${found.length}/${this.db.discoveries.entries.length}】\n${list.join('\n')}`);
    this.ui.setCommands([{ label: '↩ もどる', onClick: () => this.enterExploreUi('探索に戻ります。') }]);
  }

  startSkyGlide(landingTarget, introText) {
    this.glideLanding = landingTarget;
    this.ui.setMessage(
      `【🌬 大空滑空のあそび方＆目的】\n${introText}\n` +
      `① 📖 空の発見あつめ：白い上昇気流（▲）に乗って目標高度に届くと『空の発見手帳』に登録！\n` +
      `② 🌰 どんぐり＆素材あつめ：空中の「🪶羽(クラフト素材)」「🌰木の実(やくそう＋15どんぐり)」を拾える！\n` +
      `③ 🏔 ショートカット：敵は出ないので安全に山頂付近へひとっ飛び！（左右で操作・いつでも着地OK）`
    );
    this.ui.setCommands([
      { label: '🪽 わかった！大空へ飛び立つ', onClick: () => this.launchSkyGlide(landingTarget, introText) },
      { label: '↩ 歩いて登る（やめる）', onClick: () => this.enterExploreUi('歩いて景色を楽しみながら登ろう！') }
    ]);
  }

  launchSkyGlide(landingTarget, introText) {
    this.audio.playSfx('sunrise');
    this.glideLanding = landingTarget;
    this.state.glideLootCount = this.state.glideLootCount || {};
    const mId = this.state.currentMountainId;
    const alreadyPicked = this.state.glideLootCount[mId] || 0;
    const remaining = Math.max(0, 5 - alreadyPicked);

    this.glide = new SkyGlideSession(
      mId,
      this.state.party,
      (kind) => {
        this.audio.playSfx('chirp');
        this.state.glideLootCount[mId] = (this.state.glideLootCount[mId] || 0) + 1;
        if (kind === 'feather') {
          this.state.materials.mat_feather = (this.state.materials.mat_feather || 0) + 1;
        } else {
          this.state.inventory.yakuso = (this.state.inventory.yakuso || 0) + 1;
          this.state.gold += 15;
        }
      },
      (alt, discId) => {
        this.audio.playSfx('levelup');
        if (discId) this.recordDiscovery(discId);
        this.ui.setMessage(`✨ 高度${alt}mに到達！この山ならではの絶景が開けた！（空の発見手帳に登録！）`);
      },
      remaining
    );
    this.ui.setMessage(`🌬【大空滑空中】白い気流に乗って目標高度をめざそう！（🪶羽＝素材 / 🌰木の実＝やくそう＋15どんぐり）`);
    this.ui.setCommands([
      { label: '◀ 左へ旋回', onClick: () => this.glide && this.glide.steer(-1.8) },
      { label: '▶ 右へ旋回', onClick: () => this.glide && this.glide.steer(1.8) },
      { label: '🛬 山頂付近へ着地する', onClick: () => this.endSkyGlide() }
    ]);
  }

  endSkyGlide() {
    if (!this.glide) return;
    const acornGain = this.glide.collected.nuts * 15;
    const summary = `最高高度${Math.round(this.glide.maxAltitude)}mまで滑空！羽x${this.glide.collected.feathers}、木の実x${this.glide.collected.nuts}（＋${acornGain}どんぐり）を拾って着地した！`;
    this.glide = null;
    this.lastFrameTs = null;
    this.state.player = { ...this.glideLanding, facing: 1 };
    this.audio.playSfx('heal');
    this.enterExploreUi(summary);
  }

  openBanter() {
    if (this.glide) return;
    this.audio.playSfx('chirp');
    const text = generateDynamicBanter(this.state, this.db.birds.banter);
    const bondLogs = addBondExp(this.state.party, 8);
    const pairLogs = increasePairAffinity(this.state, 8);
    this.showBubble('💬 仲良くおしゃべり♪');
    this.enterExploreUi(`【なかまトーク】\n${text} ${[...bondLogs, ...pairLogs].join(' ')}`);
  }

  showBubble(text) {
    this.activeBubble = text;
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => { this.activeBubble = null; }, 2200);
  }

  hasPendingBondEvent() {
    return this.state.party.some((b) => {
      if (!b.bondEvents) return false;
      return Object.keys(b.bondEvents).some((lv) => (b.bondLevel || 1) >= Number(lv) && !this.state.seenBondEvents.includes(`${b.id}_${lv}`));
    });
  }

  playBondEvent() {
    for (const b of this.state.party) {
      if (!b.bondEvents) continue;
      for (const [lv, text] of Object.entries(b.bondEvents)) {
        const key = `${b.id}_${lv}`;
        if ((b.bondLevel || 1) >= Number(lv) && !this.state.seenBondEvents.includes(key)) {
          this.state.seenBondEvents.push(key);
          b.atk += 2; b.mag += 2; b.spd += 2;
          this.audio.playSfx('levelup');
          this.showBubble(`${b.name} ♥絆UP!`);
          this.enterExploreUi(`${text}
（絆が深まり ${b.name} の能力がアップした！）`);
          return;
        }
      }
    }
  }

  startBirdwatching() {
    this.ui.setMessage('【👂 野鳥の鳴き声観察】モードを選んでください！\n「耳だけで当てる」は文字ヒントなしの本格観察モード（絆EXP 2倍）です！');
    this.ui.setCommands([
      { label: '🎧 耳だけで当てる（上級・絆2倍）', onClick: () => this.runBirdwatchingQuiz(true) },
      { label: '📖 文字ヒント付きで観察', onClick: () => this.runBirdwatchingQuiz(false) },
      { label: '↩ もどる', onClick: () => this.enterExploreUi('探索に戻ります。') }
    ]);
  }

  runBirdwatchingQuiz(earOnly) {
    const pool = this.db.birds.wild_dex_species;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const decoys = pool.filter((p) => p.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 2);
    const choices = [target, ...decoys].sort(() => Math.random() - 0.5);
    this.audio.playBirdCall(target.audioProfile, target.id);
    const hintLine = earOnly
      ? '（耳だけモード：音をよく聞いて当てよう！何度でも聞き直せます）'
      : `鳴き声ヒント：「${target.call}」`;
    this.ui.setMessage(`【${earOnly ? '🎧 耳だけ観察' : '📖 ガイド観察'}】森の奥から鳴き声が聞こえる…\n${hintLine}\n声の主はどの野鳥かな？`);
    const btns = choices.map((c) => ({
      label: `🐦 ${c.name}`,
      onClick: () => {
        if (c.id === target.id) {
          const isNew = !this.state.dex.includes(target.id);
          if (isNew) this.state.dex.push(target.id);
          const rewardBond = earOnly ? 24 : 12;
          const bLogs = addBondExp(this.state.party, rewardBond);
          this.audio.playSfx('levelup');
          this.showBubble(`発見！${target.name}`);
          this.enterExploreUi(`大正解！『${target.name}』（${target.call}）を観察した！${isNew ? '（図鑑に新規登録！）' : ''}${earOnly ? ' 🎧耳だけ観察ボーナス！' : ''} ${bLogs.join(' ')}`);
        } else {
          this.audio.playSfx('escape');
          this.enterExploreUi(`おしい！声の主は『${target.name}』（${target.call}）だったようだ。また耳をすませてみよう！`);
        }
      }
    }));
    btns.push({ label: '🔊 もういちど聞く', onClick: () => this.audio.playBirdCall(target.audioProfile, target.id) });
    btns.push({ label: '↩ やめる', onClick: () => this.enterExploreUi('探索に戻ります。') });
    this.ui.setCommands(btns);
  }

  openSunriseGuide() {
    const mId = this.state.currentMountainId;
    const firstTime = !this.state.sunriseAchieved.includes(mId);
    const firstNote = firstTime
      ? '✨【初回限定ご利益】パーティ全員の全ステータス（攻撃・防御・素早さ・魔力）が＋15％アップする『ご来光の祝福』を獲得＆絆大幅UP＆野鳥図鑑に『ノゴマ』登録！'
      : '✨【何度でもOK】パーティ全員のHP・MP・状態異常を全回復し、仲間と朝日を眺める特別演出を見られます！';
    this.ui.setMessage(
      `【🌅 山頂のご来光とは？】\nボス撃破後の山頂で朝日を待つ特別な休憩＆パワーアップイベントです。\n${firstNote}`
    );
    this.ui.setCommands([
      { label: '🌅 みんなで朝日を待つ！', onClick: () => this.triggerSunriseEvent() },
      { label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('またいつでも山頂で朝日を見よう！') }
    ]);
  }

  triggerSunriseEvent() {
    const mId = this.state.currentMountainId;
    const firstTime = !this.state.sunriseAchieved.includes(mId);
    this.state.timeOfDay = 'morning';
    this.state.party.forEach((b) => { b.hp = b.maxHp; b.mp = b.maxMp; b.status = null; });
    this.audio.playSfx('sunrise');
    this.sunriseAlpha = 1.0;
    const fade = setInterval(() => {
      this.sunriseAlpha = Math.max(0, this.sunriseAlpha - 0.025);
      if (this.sunriseAlpha <= 0) clearInterval(fade);
    }, 110);

    if (firstTime) {
      this.state.sunriseAchieved.push(mId);
      this.state.sunriseBuff = true;
      if (!this.state.dex.includes('nogoma')) this.state.dex.push('nogoma');
      const bLogs = addBondExp(this.state.party, 35);
      this.enterExploreUi(`🌅【初回達成：山頂のご来光】仲間全員が並んで黄金の朝日を見つめている！紅い喉の『ノゴマ』が祝福のさえずりを届けた！全員全回復＋初回報酬『ご来光の祝福』＆絆大幅UP！ ${bLogs.join(' ')}`);
    } else {
      this.enterExploreUi('🌅【山頂のご来光】仲間たちと並んで美しい朝日を眺めた。心が洗われ、HPとMPが全回復した！');
    }
  }

  moveWorldCursor(delta) {
    const n = this.state.worldNodes.length;
    this.state.worldCursor = (this.state.worldCursor + delta + n) % n;
    const node = this.state.worldNodes[this.state.worldCursor];
    this.enterExploreUi(`${node.label} を選択中。${node.locked ? '（まだ解放されていません）' : '入山できます！'}`);
  }

  enterSelectedMountain() {
    const node = this.state.worldNodes[this.state.worldCursor];
    if (node.locked) { this.ui.setMessage(`${node.label} はまだ解放されていません。`); return; }
    if (node.id === 'yoteizan') {
      this.openYoteiCourseSelector();
    } else if (this.db.mountains[node.id]) {
      const m = this.db.mountains[node.id];
      this.state.mode = 'mountain'; this.state.currentMountainId = node.id; this.state.currentTier = 1;
      this.state.selectedCourse = null; this.syncCurrentMap();
      this.state.player = { ...this.state.currentMap.start, facing: 1 };
      this.state.weather = this.state.currentMap.defaultWeather || 'clear';
      this.audio.playBgm('mountain');
      this.enterExploreUi(`${m.name}（標高${m.elevation_m}m・推奨Lv.${m.recommendedLevel || 1}）に入山しました！`);
    }
  }

  openYoteiCourseSelector() {
    const yotei = this.db.mountains.yoteizan;
    this.ui.setMessage('【羊蹄山 登山口選択】実在4コースからルートを選んでください！');
    const btns = yotei.courses.map((c) => ({
      label: `${c.name}（${c.difficulty}）`,
      onClick: () => {
        this.state.mode = 'mountain'; this.state.currentMountainId = 'yoteizan';
        this.state.currentTier = 1; this.state.selectedCourse = c;
        this.syncCurrentMap();
        this.state.player = { ...this.state.currentMap.start };
        this.state.weather = this.state.currentMap.defaultWeather;
        this.state.inventory[c.startItem] = (this.state.inventory[c.startItem] || 0) + 1;
        this.audio.playBgm('mountain');
        if (!this.state.flags.tut_yotei_seen) {
          this.state.flags.tut_yotei_seen = true;
          this.showYoteiTutorial(c.name);
        } else {
          this.enterExploreUi(`${c.name}から羊蹄山へ入山！${c.desc}`);
        }
      }
    }));
    btns.push({ label: '↩ もどる', onClick: () => this.enterExploreUi('日本列島マップに戻りました。') });
    this.ui.setCommands(btns);
  }

  movePlayer(dx, dy) {
    if (this.glide) {
      if (dx !== 0) this.glide.steer(dx);
      return;
    }
    if (!this.state || this.state.mode !== 'mountain' || this.battle) return;
    const map = this.state.currentMap;
    let nx = this.state.player.x + dx;
    let ny = this.state.player.y + dy;
    if (ny < 0 || ny >= map.height || nx < 0 || nx >= map.width) return;
    let tile = map.grid[ny][nx];
    if (tile === '#') return;

    // Walk vs Fly Mechanics!
    if (this.state.moveMode === 'fly') {
      if ((this.state.wingStamina ?? 10) <= 0) {
        this.state.moveMode = 'walk';
        this.enterExploreUi('はねスタミナが切れた！自動的に「🐾歩く」に切り替わったよ。');
        return;
      }
      this.state.wingStamina = Math.max(0, (this.state.wingStamina ?? 10) - 1);
      // High wind pushes flying birds gently sideways!
      if (this.state.weather === 'high_wind' && Math.random() < 0.35) {
        const driftX = nx + 1;
        if (driftX < map.width && map.grid[ny][driftX] !== '#') {
          nx = driftX;
          tile = map.grid[ny][nx];
          this.showBubble('🍃 強風に流された！');
        }
      }
    } else {
      // Walking cannot cross deep stream ('W') or low rock/fallen log ('^') — switch to Fly!
      if (tile === 'W' || tile === '^') {
        if (tile === 'W') {
          this.recordDiscovery(this.state.currentMountainId === 'maruyama' ? 'maru_stream' : 'yotei_spring');
        }
        this.enterExploreUi(tile === 'W'
          ? 'ここは深い沢だ！「🪽 飛ぶ」に切り替えれば上を飛び越えられるよ！'
          : 'ここは岩場・倒木だ！「🪽 飛ぶ」に切り替えれば飛び越えて近道できるよ！');
        return;
      }
      // Walking recovers wing stamina!
      this.state.wingStamina = Math.min(this.state.maxWingStamina || 10, (this.state.wingStamina ?? 10) + 1);
    }

    this.state.trail = [{ x: this.state.player.x, y: this.state.player.y, facing: this.state.player.facing || 1 }, ...(this.state.trail || [])].slice(0, 4);
    this.state.player.x = nx; this.state.player.y = ny;
    if (dx !== 0) this.state.player.facing = dx > 0 ? 1 : -1;
    this.state.steps++;
    if (this.state.steps % 9 === 0 && this.state.party.length > 1) {
      const mate = this.state.party[1 + Math.floor(Math.random() * (this.state.party.length - 1))];
      this.showBubble(this.state.weather === 'storm' ? `${mate.name}: 羽ふっくら💧` : this.state.timeOfDay === 'night' ? `${mate.name}: ねむい…zZ` : `${mate.name}: ぴぴっ♪`);
      if (this.state.timeOfDay === 'night') {
        this.ui.setMessage('🌙 夜になって鳥たちが眠たそうだ…「🌙 止まり木で休む」を押すか、巣・小屋（🏠）に入ると朝までぐっすり休んで全回復できるよ！');
      }
    }
    this.audio.playSfx('step');

    const life = checkTileLifeBehavior(this.state, map, nx, ny);
    if (life) {
      if (life.bubble) this.showBubble(life.bubble);
      if (life.message) this.ui.setMessage(life.message);
      if (life.action === 'bath') { this.audio.playSfx('heal'); this.recordDiscovery(this.state.currentMountainId === 'maruyama' ? 'maru_stream' : 'yotei_spring'); }
      if (life.action === 'cache') this.audio.playSfx('chirp');
    }

    if (tile === '?') {
      this.ui.setMessage('おや…茂みのすき間に「隠し通路」を見つけた！奥に何かありそうだ！');
    }

    if (this.state.steps % 16 === 0) {
      this.state.timeOfDay = TIMES[(TIMES.indexOf(this.state.timeOfDay) + 1) % TIMES.length];
      if (this.state.currentMountainId === 'yoteizan' && this.state.currentTier >= 2) {
        this.state.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      }
      // Night-only wild bird sighting!
      if (this.state.timeOfDay === 'night' && map.nightDex) {
        map.nightDex.forEach((id) => {
          if (!this.state.dex.includes(id)) {
            this.state.dex.push(id);
            const sp = this.db.birds.wild_dex_species.find((s) => s.id === id);
            if (sp) this.ui.setMessage(`🌙 夜限定の野鳥『${sp.name}』を発見し図鑑に登録した！`);
          }
        });
      }
    }

    const key = `${nx},${ny}`;
    if (map.events && map.events[key]) { this.triggerEvent(key, map.events[key]); return; }
    if (tile === 'G' && Math.random() < 0.22) { this.startBattle(null); return; }
    this.ui.renderHud(this.state);
  }

  triggerEvent(key, ev) {
    const flagKey = `${this.state.currentMountainId}_${this.state.currentTier}_${key}`;
    if (ev.dexUnlock) ev.dexUnlock.forEach((id) => { if (!this.state.dex.includes(id)) this.state.dex.push(id); });

    if (ev.type === 'nest' || ev.type === 'hut') {
      this.state.party.forEach((b) => { b.hp = b.maxHp; b.mp = b.maxMp; b.status = null; });
      this.state.cage.forEach((b) => { b.hp = b.maxHp; b.mp = b.maxMp; b.status = null; });
      this.audio.playSfx('heal');
      SaveManager.save(this.state);
      if (ev.type === 'hut' && this.state.currentMountainId === 'yoteizan') this.recordDiscovery('yotei_hut');
      this.openBaseMenu(ev.type === 'hut', ev.text);
    } else if (ev.type === 'flock') {
      this.recordDiscovery('maru_jizo');
      this.audio.playSfx('chirp');
      if (ev.rewardSkill && !this.state.party[0].skills.includes(ev.rewardSkill)) this.state.party[0].skills.push(ev.rewardSkill);
      this.enterExploreUi(ev.text);
    } else if (ev.type === 'guide') {
      this.audio.playSfx('chirp');
      this.enterExploreUi(`【${ev.title}】${ev.text}`);
    } else if (ev.type === 'quest') {
      if (ev.questId === 'yotei_pika') this.recordDiscovery('yotei_pika');
      if (ev.discoveryId) this.recordDiscovery(ev.discoveryId);
      if (this.state.questsDone.includes(ev.questId)) { this.enterExploreUi(`${ev.title} は達成済みだ！`); return; }
      this.state.questsDone.push(ev.questId);
      this.state.gold += ev.rewardGold || 0;
      if (ev.rewardMat) this.state.materials[ev.rewardMat] = (this.state.materials[ev.rewardMat] || 0) + 1;
      const bLogs = addBondExp(this.state.party, 20);
      this.audio.playSfx('levelup');
      this.enterExploreUi(`${ev.text} ${bLogs.join(' ')}`);
    } else if (ev.type === 'secret_chest' || ev.type === 'forage') {
      if (this.state.flags[flagKey]) { this.enterExploreUi(`${ev.title} はすでに調べた後だ。`); return; }
      this.state.flags[flagKey] = true;
      this.audio.playSfx(ev.type === 'secret_chest' ? 'levelup' : 'heal');
      if (ev.isGear) this.state.ownedGear.push(ev.itemId);
      else if (ev.itemId) this.state.inventory[ev.itemId] = (this.state.inventory[ev.itemId] || 0) + 1;
      if (ev.matId) this.state.materials[ev.matId] = (this.state.materials[ev.matId] || 0) + 1;
      if (ev.itemId === 'yotei_bell') this.recordDiscovery('yotei_flower');
      if (ev.discoveryId) this.recordDiscovery(ev.discoveryId);
      if (ev.itemId === 'mangetsuso' && this.state.currentMountainId === 'yoteizan') this.recordDiscovery('yotei_crater');
      this.enterExploreUi(ev.text);
    } else if (ev.type === 'recruit') {
      if (this.state.flags[flagKey]) { this.enterExploreUi('仲間と出会った思い出の場所だ。'); return; }
      this.state.flags[flagKey] = true;
      const tmpl = this.db.birds.companions.find((c) => c.id === ev.companionId);
      if (tmpl) {
        const nb = this.createBirdInstance(tmpl);
        if (this.state.party.length < 4) this.state.party.push(nb); else this.state.cage.push(nb);
        this.audio.playSfx('levelup');
      }
      this.enterExploreUi(ev.text);
    } else if (ev.type === 'updraft') {
      this.startSkyGlide(ev.target, ev.text);
    } else if (ev.type === 'next_tier' || ev.type === 'prev_tier') {
      this.state.currentTier = ev.nextTier;
      this.syncCurrentMap();
      this.state.player = { ...this.state.currentMap.start };
      this.state.weather = this.state.currentMap.defaultWeather;
      this.enterExploreUi(ev.text);
    } else if (ev.type === 'exit_world') {
      this.state.mode = 'world'; this.audio.playBgm('field');
      if (!this.state.flags.tut_world_seen) {
        this.state.flags.tut_world_seen = true;
        this.showWorldMapTutorial();
      } else {
        this.enterExploreUi(ev.text);
      }
    } else if (ev.type === 'boss') {
      if (this.state.currentMountainId === 'maruyama') this.recordDiscovery('maru_summit');
      if (this.state.currentMountainId === 'yoteizan') this.recordDiscovery('yotei_crater');
      if (this.state.flags[flagKey]) {
        this.enterExploreUi(`${ev.title} の頂上だ！「🌅 ご来光を待つ」で全回復＆初回『ご来光の祝福（全能力+15%）』がもらえるよ！`);
        return;
      }
      this.ui.setMessage(ev.preText);
      this.audio.playSfx('boss');
      this.startBattle(ev.bossId, () => {
        this.state.flags[flagKey] = true;
        const curNode = this.state.worldNodes.find((n) => n.id === this.state.currentMountainId);
        if (curNode) curNode.cleared = true;
        const unlock = (id) => { const t = this.state.worldNodes.find((n) => n.id === id); if (t) t.locked = false; };
        if (this.state.currentMountainId === 'maruyama') {
          this.state.chapter = 1; unlock('yoteizan'); unlock('akandake');
        } else if (this.state.currentMountainId === 'yoteizan') {
          unlock('daisetsuzan'); unlock('tokachidake'); unlock('sharidake');
        } else if (this.state.currentMountainId === 'daisetsuzan') {
          unlock('tomuraushi'); unlock('poroshiri'); unlock('rausudake');
        } else if (this.state.currentMountainId === 'rausudake') {
          unlock('rishirizan');
        }
        if (this.state.worldNodes.filter((n) => n.isHyakumeizan && n.cleared).length >= 5) {
          unlock('rishirizan');
        }
        SaveManager.save(this.state);
        this.tryPostClearRecruit(this.state.currentMountainId, ev.postText);
      });
    }
  }

  openBaseMenu(isHut, introText) {
    this.ui.setMessage(introText);
    const btns = [
      { label: '🏪 どんぐり商店（武器・防具・アクセ・道具）', onClick: () => this.openShopMenu(isHut ? 'hut' : 'nest') },
      { label: '⚔ そうびを変更する', onClick: () => this.openEquipMenu() },
      { label: '🔨 素材クラフト', onClick: () => this.openCraftMenu(isHut) },
      { label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('準備万端！出発しよう。') }
    ];
    this.ui.setCommands(btns);
  }

  openCraftMenu(isHut) {
    const matSummary = Object.entries(this.db.items.materials)
      .map(([id, m]) => `${m.name}:${this.state.materials[id] || 0}`).join(' / ');
    this.ui.setMessage(`【素材クラフト】所持素材 → ${matSummary}`);
    const btns = this.db.items.recipes.map((rec) => {
      const canCraft = Object.entries(rec.cost).every(([mId, need]) => (this.state.materials[mId] || 0) >= need);
      const costStr = Object.entries(rec.cost).map(([mId, n]) => `${this.db.items.materials[mId].name}x${n}`).join('+');
      return {
        label: `${rec.name} (${costStr})`,
        disabled: !canCraft,
        onClick: () => {
          Object.entries(rec.cost).forEach(([mId, n]) => { this.state.materials[mId] -= n; });
          if (rec.resultType === 'gear') this.state.ownedGear.push(rec.resultId);
          else this.state.inventory[rec.resultId] = (this.state.inventory[rec.resultId] || 0) + rec.qty;
          this.audio.playSfx('levelup');
          this.openCraftMenu(isHut);
        }
      };
    });
    btns.push({ label: '↩ もどる', onClick: () => this.openBaseMenu(isHut, 'ほかに用はあるかな？') });
    this.ui.setCommands(btns);
  }

  openHutShop(introText) {
    this.ui.setMessage(`${introText}\n所持どんぐり: ${this.state.gold}どんぐり`);
    const shopItems = [...this.db.items.consumables, this.db.items.weapons[1], this.db.items.armors[1], this.db.items.armors[2]];
    const btns = shopItems.map((it) => ({
      label: `${it.name} (${it.price}どんぐり)`,
      disabled: this.state.gold < it.price,
      onClick: () => {
        this.state.gold -= it.price;
        if (it.effect) this.state.inventory[it.id] = (this.state.inventory[it.id] || 0) + 1;
        else this.state.ownedGear.push(it.id);
        this.audio.playSfx('chirp');
        this.openHutShop(`${it.name} を購入した！`);
      }
    }));
    btns.push({ label: '↩ もどる', onClick: () => this.openBaseMenu(true, '避難小屋でひと休み。') });
    this.ui.setCommands(btns);
  }

  startBattle(bossId = null, onVictory = null) {
    const map = this.state.currentMap;
    const enemies = spawnEnemyGroup(map.encounters, this.db.monsters, bossId, this.state.party.length);
    this.battle = { enemies, bossId, onVictory, comboCount: 0, phase: 'active', resultBanner: '', resultSub: '', onConfirmResult: null };
    this.audio.playBgm(bossId ? 'boss' : 'battle');
    this.promptPlayerBattleCommand(`${enemies.map((e) => e.displayName).join('、')} があらわれた！`);
  }

  getAvailableCombos() {
    const ids = this.state.party.filter((b) => b.hp > 0).map((b) => b.id);
    return this.db.skills.combos.filter((c) => c.requires.every((r) => ids.includes(r)));
  }

  promptPlayerBattleCommand(msg) {
    this.ui.renderHud(this.state);
    const active = this.state.party[0];
    this.ui.setMessage(msg);
    this.ui.setCommands([
      { label: '⚔ たたかう', onClick: () => this.executeBattleRound({ type: 'attack' }) },
      { label: '🛡 ぼうぎょ', onClick: () => this.executeBattleRound({ type: 'defend' }) },
      { label: '✨ じゅもん・特技', onClick: () => this.openBattleSkills(active) },
      { label: '🤝 れんけい技', disabled: this.state.bondGauge < 100, onClick: () => this.openBattleCombos() },
      { label: '🎒 どうぐ', onClick: () => this.openBattleItems() },
      { label: '💨 にげる', disabled: Boolean(this.battle.bossId), onClick: () => this.attemptEscape() }
    ]);
  }

  openBattleCombos() {
    const combos = this.getAvailableCombos();
    const btns = combos.map((c) => ({
      label: c.name,
      onClick: () => this.executeBattleRound({ type: 'combo', combo: c })
    }));
    btns.push({ label: '↩ もどる', onClick: () => this.promptPlayerBattleCommand('コマンドを選んでください。') });
    this.ui.setMessage('【固有の連携技】発動する連携を選んでください！');
    this.ui.setCommands(btns);
  }

  openBattleSkills(bird) {
    const btns = (bird.skills || []).map((id) => {
      const sk = this.db.skills.skills[id];
      return { label: `${sk.name} (MP${sk.mp})`, disabled: bird.mp < sk.mp, onClick: () => this.executeBattleRound({ type: 'skill', skill: { id, ...sk } }) };
    });
    btns.push({ label: '↩ もどる', onClick: () => this.promptPlayerBattleCommand('コマンドを選んでください。') });
    this.ui.setCommands(btns);
  }

  openBattleItems() {
    const btns = Object.entries(this.state.inventory).filter(([, c]) => c > 0).map(([id, c]) => {
      const it = this.db.items.consumables.find((x) => x.id === id);
      return { label: `${it.name} x${c}`, onClick: () => this.executeBattleRound({ type: 'item', item: it }) };
    });
    btns.push({ label: '↩ もどる', onClick: () => this.promptPlayerBattleCommand('コマンドを選んでください。') });
    this.ui.setCommands(btns);
  }

  attemptEscape() {
    this.audio.playSfx('escape');
    const logs = ['パーティはうまく逃げ出した！'];
    if (this.state.chapter === 1) {
      const lvlLogs = awardExpAndLevelUp(this.state.party, this.state.cage, 9, false);
      logs.push('親鳥の教えどおり危機回避に成功！経験値9を獲得！', ...lvlLogs);
    }
    this.battle = null; this.audio.playBgm('mountain');
    this.enterExploreUi(logs.join(' '));
  }

  battleDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async executeBattleRound(heroAction) {
    if (!this.battle || this.battle.animating || this.battle.phase !== 'active') return;
    this.battle.animating = true;
    this.ui.setCommands([{ label: '⚔ 行動中…', disabled: true, onClick: () => {} }]);
    const logs = [];
    const map = this.state.currentMap;
    const env = map.environment || [];
    const terrain = map.terrain || 'forest';
    const weather = this.state.weather;

    this.state.party.forEach((p) => { p.defending = false; });

    const actors = [
      ...this.state.party.filter((b) => b.hp > 0).map((b, i) => ({
        side: 'ally', unit: b, isHero: i === 0,
        stats: getEffectiveStats(b, this.db.items, env, weather, this.state.sunriseBuff)
      })),
      ...this.battle.enemies.filter((e) => e.hp > 0).map((e) => ({
        side: 'enemy', unit: e, stats: { atk: e.atk, def: e.def, spd: e.spd }
      }))
    ].sort((a, b) => b.stats.spd - a.stats.spd);

    for (const act of actors) {
      if (act.unit.hp <= 0) continue;
      const aliveEnemies = this.battle.enemies.filter((e) => e.hp > 0);
      const aliveAllies = this.state.party.filter((p) => p.hp > 0);
      if (aliveEnemies.length === 0 || aliveAllies.length === 0) break;

      if (act.side === 'ally') {
        const bird = act.unit;
        if (act.stats.envDebuff) bird.mp = Math.max(0, bird.mp - 1);
        if (bird.status === 'poison') { bird.hp = Math.max(1, bird.hp - 4); logs.push(`${bird.name}はどくで4ダメージ！`); }
        if (bird.status === 'paralyze' && Math.random() < 0.4) { logs.push(`${bird.name}はしびれて動けない！`); continue; }
        if (bird.envShieldTurns > 0) bird.envShieldTurns--;

        const action = act.isHero ? heroAction : chooseAiAction(bird, this.state.party, this.battle.enemies, this.db.skills);
        const targetEnemy = aliveEnemies[0];
        const comboBonus = 1 + Math.min(0.35, this.battle.comboCount * 0.08);

        if (action.type === 'defend') {
          this.state.party.forEach((p) => { p.defending = true; });
          this.audio.playSfx('defend');
          logs.push('パーティは羽をすぼめて防御態勢をとった！（被ダメージ半減）');
        } else if (action.type === 'combo') {
          this.state.bondGauge = 0;
          const c = action.combo;
          this.audio.playSfx(c.type === 'combo_heal_shield' ? 'heal' : 'weak');
          if (c.type === 'combo_heal_shield') {
            this.state.party.forEach((p) => { if (p.hp > 0) { p.hp = Math.min(p.maxHp, p.hp + c.power); p.status = null; p.envShieldTurns = 4; } });
            logs.push(`【${c.name}】全員HP大回復＆4ターン鉄壁バリア！`);
          } else {
            aliveEnemies.forEach((e) => {
              const { mult } = getElementMultiplier(c.element, e, terrain);
              const dmg = Math.floor((act.stats.atk * c.power + act.stats.mag) * mult);
              e.hp = Math.max(0, e.hp - dmg); e.hitFlash = 14;
            });
            this.battle.comboCount += 2;
            logs.push(`【${c.name}】敵全体に超威力の連携ダメージ！`);
          }
        } else if (action.type === 'item') {
          this.state.inventory[action.item.id]--;
          this.audio.playSfx('heal');
          const it = action.item;
          if (it.effect === 'heal_hp') bird.hp = Math.min(bird.maxHp, bird.hp + it.power);
          else if (it.effect === 'heal_mp') bird.mp = Math.min(bird.maxMp, bird.mp + it.power);
          else if (it.effect === 'cure_status') bird.status = null;
          else if (it.effect === 'cure_cold_heal') { bird.status = null; bird.hp = Math.min(bird.maxHp, bird.hp + it.power); }
          else if (it.effect === 'heal_all_hp') { this.state.party.forEach((p) => { if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + it.power); }); }
          logs.push(`${bird.name}は${it.name}を使った！`);
        } else if (action.type === 'skill') {
          const sk = action.skill;
          bird.mp = Math.max(0, bird.mp - sk.mp);
          this.audio.playSfx(sk.type.includes('heal') ? 'heal' : 'spell');
          if (sk.type === 'heal_all') {
            this.state.party.forEach((p) => { if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + sk.power + Math.floor(act.stats.mag * 0.5)); });
            logs.push(`${bird.name}の${sk.name}！みんなのHPが回復！`);
          } else if (sk.type === 'heal_one') {
            bird.hp = Math.min(bird.maxHp, bird.hp + sk.power);
            logs.push(`${bird.name}の${sk.name}！HP回復！`);
          } else if (sk.type === 'env_shield') {
            this.state.party.forEach((p) => { p.envShieldTurns = sk.turns; if (p.status === 'cold') p.status = null; });
            logs.push(`${bird.name}の${sk.name}！環境デバフ＆大技を軽減！`);
          } else if (sk.type === 'buff_all') {
            this.state.party.forEach((p) => { p[`${sk.stat}Buff`] = sk.power; });
            logs.push(`${bird.name}の${sk.name}！味方全体の力が高まった！`);
          } else if (sk.type === 'magic_all' || sk.type === 'phys_all') {
            aliveEnemies.forEach((e) => {
              const { mult, note } = getElementMultiplier(sk.element, e, terrain);
              const base = sk.type === 'magic_all' ? (sk.power + act.stats.mag * 0.8) : (act.stats.atk * sk.power);
              const dmg = Math.max(5, Math.floor((base - e.def / 3) * mult * comboBonus));
              e.hp = Math.max(0, e.hp - dmg); e.hitFlash = 14;
              if (note) this.audio.playSfx('weak');
            });
            this.battle.comboCount++;
            logs.push(`${bird.name}の${sk.name}！敵全体にダメージ！`);
          } else {
            const { mult, note } = getElementMultiplier(sk.element, targetEnemy, terrain);
            const dmg = Math.max(6, Math.floor((act.stats.atk * (sk.power || 1.45) - targetEnemy.def / 2) * mult * comboBonus));
            targetEnemy.hp = Math.max(0, targetEnemy.hp - dmg); targetEnemy.hitFlash = 14;
            this.battle.comboCount++;
            if (note) this.audio.playSfx('weak');
            logs.push(`${bird.name}の${sk.name}！${note}${targetEnemy.displayName}に${dmg}ダメージ！`);
          }
        } else {
          this.audio.playSfx('attack');
          const { mult, note } = getElementMultiplier('physical', targetEnemy, terrain);
          const dmg = Math.max(2, Math.floor((act.stats.atk * 1.15 - targetEnemy.def / 2 + Math.random() * 3) * mult * comboBonus));
          targetEnemy.hp = Math.max(0, targetEnemy.hp - dmg); targetEnemy.hitFlash = 14;
          this.battle.comboCount++;
          this.state.bondGauge = Math.min(100, this.state.bondGauge + 15);
          logs.push(`${bird.name}の攻撃！${note}${targetEnemy.displayName}に${dmg}ダメージ！`);
        }
      } else {
        const enemy = act.unit;
        // Boss Telegraph Execution or Start Charging
        if (enemy.isBoss && enemy.telegraph) {
          if (enemy.charging) {
            enemy.charging = false;
            const targets = enemy.telegraph.all ? aliveAllies : [aliveAllies[Math.floor(Math.random() * aliveAllies.length)]];
            targets.forEach((t) => {
              const tStats = getEffectiveStats(t, this.db.items, env, weather, this.state.sunriseBuff);
              let dmg = Math.max(3, Math.floor(enemy.atk * enemy.telegraph.mult - tStats.def / 2));
              if (t.defending) dmg = Math.floor(dmg * 0.45);
              if (t.envShieldTurns > 0) dmg = Math.floor(dmg * 0.75);
              t.hp = Math.max(0, t.hp - dmg);
            });
            this.battle.comboCount = 0;
            this.audio.playSfx('boss');
            this.battle.allyHitFlash = 16;
            logs.push(`💥 ${enemy.displayName}の『${enemy.telegraph.name}』が炸裂！`);
            continue;
          } else if (Math.random() < 0.42) {
            enemy.charging = true;
            this.audio.playSfx('charge');
            logs.push(`⚠ 【行動予告】${enemy.displayName}は${enemy.telegraph.warn}`);
            continue;
          }
        }

        if (enemy.canCallAlly && this.battle.enemies.length < 3 && Math.random() < 0.22) {
          const tmpl = this.db.monsters[enemy.callPool || enemy.id];
          this.battle.enemies.push({ ...tmpl, maxHp: tmpl.hp, displayName: `${tmpl.name}増援`, charging: false, uid: `ally_${Date.now()}` });
          logs.push(`${enemy.displayName}は なかまを よんだ！`);
          continue;
        }
        const target = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
        const tStats = getEffectiveStats(target, this.db.items, env, weather, this.state.sunriseBuff);
        let dmg = Math.max(1, Math.floor(enemy.atk - tStats.def / 2 + Math.random() * 3));
        if (target.defending) dmg = Math.max(1, Math.floor(dmg * 0.5));
        target.hp = Math.max(0, target.hp - dmg);
        this.audio.playSfx('enemyHit');
        this.battle.allyHitFlash = 12;
        const pinchBonus = target.hp > 0 && target.hp <= target.maxHp * 0.25 ? 25 : 10;
        this.state.bondGauge = Math.min(100, this.state.bondGauge + pinchBonus);
        logs.push(`${enemy.displayName}の攻撃！${target.name}に${dmg}ダメージ！`);
        if (enemy.ailment && !target.status && !target.defending && !(tStats.statusResists && tStats.statusResists.has(enemy.ailment.type)) && Math.random() < enemy.ailment.chance) {
          target.status = enemy.ailment.type;
          logs.push(`${enemy.ailment.msg}${target.name}は『${STATUS_LABELS[enemy.ailment.type]}』になった！`);
        }
      }

      // Live step-by-step combat pacing: show this action's log + sound + pause before next actor!
      this.ui.renderHud(this.state);
      this.ui.setMessage(logs.slice(-3).join('\n'));
      await this.battleDelay(480);
    }
    if (!this.battle) return;
    this.battle.animating = false;

    if (this.battle.enemies.every((e) => e.hp <= 0)) {
      const mult = this.state.selectedCourse?.expMult || 1.0;
      const totalExp = Math.floor(this.battle.enemies.reduce((s, e) => s + e.exp, 0) * mult);
      const totalGold = this.battle.enemies.reduce((s, e) => s + e.gold, 0);
      this.state.gold += totalGold;
      // Material drop!
      const dropLog = [];
      this.battle.enemies.forEach((e) => {
        if (e.dropMat && Math.random() < 0.45) {
          this.state.materials[e.dropMat] = (this.state.materials[e.dropMat] || 0) + 1;
          dropLog.push(`素材『${this.db.items.materials[e.dropMat].name}』`);
        }
      });
      const lvlLogs = awardExpAndLevelUp(this.state.party, this.state.cage, totalExp, this.state.currentMountainId === 'yoteizan');
      const bondLogs = [...addBondExp(this.state.party, this.battle.bossId ? 25 : 8), ...increasePairAffinity(this.state, this.battle.bossId ? 15 : 5)];
      if (lvlLogs.length || bondLogs.length) this.audio.playSfx('levelup');
      const cb = this.battle.onVictory;
      const isBossWin = Boolean(this.battle.bossId);
      const rewardLine = `EXP+${totalExp} / +${totalGold}どんぐり${dropLog.length ? ' / ' + dropLog.join('、') : ''}`;
      const finalHit = logs.slice(-2).join(' ');
      const extraLogs = [...lvlLogs, ...bondLogs].join(' ');
      const finishVictory = () => {
        this.battle = null;
        this.audio.playBgm('mountain');
        if (cb) cb();
        else this.enterExploreUi(`魔物をたおした！${rewardLine} ${extraLogs}`.trim());
      };

      this.battle.phase = 'victory';
      this.battle.resultBanner = isBossWin ? '★ ヌシ撃破！勝利！ ★' : '★ 戦闘勝利！ ★';
      this.battle.resultSub = rewardLine;
      this.battle.onConfirmResult = finishVictory;
      this.audio.playSfx('levelup');
      this.ui.renderHud(this.state);
      this.ui.setMessage(
        `${finalHit ? finalHit + '\n' : ''}${isBossWin ? '🏆 強敵・山のヌシを打ち倒した！' : '🏆 魔物をたおした！'} ${rewardLine}${extraLogs ? '\n' + extraLogs : ''}`
      );
      this.ui.setCommands([
        { label: isBossWin ? '👑 頂上へ戻る（つぎへ）' : '▶ フィールドへ戻る（つぎへ）', onClick: finishVictory }
      ]);
      return;
    }

    if (this.state.party.every((p) => p.hp <= 0)) {
      const finishDefeat = () => {
        this.battle = null;
        this.state.party.forEach((p) => { p.hp = p.maxHp; p.mp = p.maxMp; p.status = null; });
        this.state.player = { ...this.state.currentMap.start };
        this.audio.playBgm('mountain');
        this.enterExploreUi('パーティは力尽きた…安全な登山口まで運ばれ体力を回復した！');
      };
      this.battle.phase = 'defeat';
      this.battle.resultBanner = 'パーティは力尽きた…';
      this.battle.resultSub = '安全な登山口まで運ばれます';
      this.battle.onConfirmResult = finishDefeat;
      this.ui.renderHud(this.state);
      this.ui.setMessage(`${logs.slice(-2).join('\n')}\nパーティは力尽きてしまった…`);
      this.ui.setCommands([
        { label: '▶ 登山口へ戻る', onClick: finishDefeat }
      ]);
      return;
    }

    this.promptPlayerBattleCommand(logs.slice(-4).join('\n'));
  }

  getGearById(gid) {
    return this.db.items.weapons.find((x) => x.id === gid)
      || this.db.items.armors.find((x) => x.id === gid)
      || this.db.items.accessories.find((x) => x.id === gid)
      || null;
  }

  getGearSlot(gid) {
    if (this.db.items.weapons.some((x) => x.id === gid)) return 'weapon';
    if (this.db.items.armors.some((x) => x.id === gid)) return 'armor';
    if (this.db.items.accessories.some((x) => x.id === gid)) return 'accessory';
    return null;
  }

  formatGearBonus(item) {
    if (!item) return 'なし';
    const parts = [];
    if (item.atk) parts.push(`攻+${item.atk}`);
    if (item.def) parts.push(`守+${item.def}`);
    if (item.spd) parts.push(`速+${item.spd}`);
    if (item.mag) parts.push(`魔+${item.mag}`);
    if (item.hpBonus) parts.push(`HP+${item.hpBonus}`);
    if (item.mpBonus) parts.push(`MP+${item.mpBonus}`);
    if (item.resist?.length) parts.push('天候耐性');
    if (item.resistStatus?.length) parts.push('異常耐性');
    return parts.length ? parts.join(' ') : '';
  }

  openEquipMenu(selectedIdx = null) {
    if (selectedIdx === null && this.state.party.length === 1) {
      this.openBirdEquipDetail(0);
      return;
    }
    if (selectedIdx !== null) {
      this.openBirdEquipDetail(selectedIdx);
      return;
    }
    const lines = this.state.party.map((b) => {
      const w = this.getGearById(b.equip?.weapon)?.name || 'なし';
      const a = this.getGearById(b.equip?.armor)?.name || 'なし';
      const ac = this.getGearById(b.equip?.accessory)?.name || 'なし';
      return `・${b.name}：武[${w}] 防[${a}] 飾[${ac}]`;
    });
    this.ui.setMessage(`【⚔ そうび】だれ の そうび を 変えますか？（ふくろ内の装備: ${this.state.ownedGear.length}個）\n${lines.join('\n')}`);
    const btns = this.state.party.map((b, i) => ({
      label: `🐦 ${b.name}（Lv.${b.level}）`,
      onClick: () => this.openBirdEquipDetail(i)
    }));
    btns.push({ label: '↩ もどる', onClick: () => this.enterExploreUi('冒険に戻ります。') });
    this.ui.setCommands(btns);
  }

  openBirdEquipDetail(birdIdx) {
    const bird = this.state.party[birdIdx];
    if (!bird) { this.enterExploreUi(); return; }
    const st = getEffectiveStats(bird, this.db.items, [], 'clear', this.state.sunriseBuff);
    const w = this.getGearById(bird.equip?.weapon);
    const a = this.getGearById(bird.equip?.armor);
    const ac = this.getGearById(bird.equip?.accessory);
    this.ui.setMessage(
      `【⚔ ${bird.name} のそうび】攻:${st.atk} / 守:${st.def} / 速:${st.spd} / 魔:${st.mag}\n` +
      `🗡 武器：${w ? `${w.name}（${this.formatGearBonus(w)}）` : 'なし'}\n` +
      `🛡 防具：${a ? `${a.name}（${this.formatGearBonus(a)}）` : 'なし'}\n` +
      `💍 アクセ：${ac ? `${ac.name}（${this.formatGearBonus(ac)}）` : 'なし'}`
    );
    const btns = [
      { label: '🗡 武器をかえる', onClick: () => this.openEquipSlotPicker(birdIdx, 'weapon') },
      { label: '🛡 防具をかえる', onClick: () => this.openEquipSlotPicker(birdIdx, 'armor') },
      { label: '💍 アクセサリーをかえる', onClick: () => this.openEquipSlotPicker(birdIdx, 'accessory') },
      { label: '✨ おすすめ一括そうび', onClick: () => this.autoEquipBest(birdIdx) }
    ];
    if (this.state.party.length > 1) {
      btns.push({ label: '↩ 仲間の選択へ', onClick: () => this.openEquipMenu() });
    }
    btns.push({ label: '↩ 探索に戻る', onClick: () => this.enterExploreUi('装備を整えた！') });
    this.ui.setCommands(btns);
  }

  equipItemToBird(bird, slot, newGearId) {
    const prevId = bird.equip?.[slot] || null;
    if (newGearId) {
      const bagIdx = this.state.ownedGear.indexOf(newGearId);
      if (bagIdx !== -1) this.state.ownedGear.splice(bagIdx, 1);
    }
    if (prevId) this.state.ownedGear.push(prevId);
    bird.equip[slot] = newGearId;
  }

  autoEquipBest(birdIdx) {
    const bird = this.state.party[birdIdx];
    const score = (it, slot) => {
      if (!it) return -1;
      if (slot === 'weapon') return (it.atk || 0) * 2 + (it.mag || 0) + (it.spd || 0) + (it.def || 0);
      if (slot === 'armor') return (it.def || 0) * 2 + (it.hpBonus || 0) * 0.5 + (it.resist?.length || 0) * 4 + (it.mag || 0);
      return (it.atk || 0) + (it.def || 0) + (it.spd || 0) + (it.mag || 0) + (it.hpBonus || 0) * 0.4 + (it.mpBonus || 0) * 0.4 + (it.resistStatus?.length || 0) * 3;
    };
    ['weapon', 'armor', 'accessory'].forEach((slot) => {
      const cur = this.getGearById(bird.equip?.[slot]);
      let bestId = null;
      let bestScore = score(cur, slot);
      for (const gid of this.state.ownedGear) {
        if (this.getGearSlot(gid) !== slot) continue;
        const it = this.getGearById(gid);
        const s = score(it, slot);
        if (s > bestScore) { bestScore = s; bestId = gid; }
      }
      if (bestId) this.equipItemToBird(bird, slot, bestId);
    });
    this.audio.playSfx('levelup');
    this.openBirdEquipDetail(birdIdx);
  }

  openEquipSlotPicker(birdIdx, slot) {
    const bird = this.state.party[birdIdx];
    const slotLabel = slot === 'weapon' ? '武器' : slot === 'armor' ? '防具' : 'アクセサリー';
    const curStats = getEffectiveStats(bird, this.db.items, [], 'clear', this.state.sunriseBuff);
    const matching = [...new Set(this.state.ownedGear.filter((gid) => this.getGearSlot(gid) === slot))];
    this.ui.setMessage(
      `【${bird.name} の ${slotLabel} を選ぶ】\n` +
      (matching.length ? 'ふくろから装備するアイテムを選んでね（カッコ内は能力変化）！' : `ふくろに装備できる${slotLabel}がありません。「🏪 どんぐり商店」や宝箱で手に入れよう！`)
    );
    const btns = matching.map((gid) => {
      const it = this.getGearById(gid);
      const count = this.state.ownedGear.filter((x) => x === gid).length;
      const previewBird = { ...bird, equip: { ...bird.equip, [slot]: gid } };
      const nextStats = getEffectiveStats(previewBird, this.db.items, [], 'clear', this.state.sunriseBuff);
      const diffs = [];
      if (nextStats.atk !== curStats.atk) diffs.push(`攻${curStats.atk}→${nextStats.atk}`);
      if (nextStats.def !== curStats.def) diffs.push(`守${curStats.def}→${nextStats.def}`);
      if (nextStats.spd !== curStats.spd) diffs.push(`速${curStats.spd}→${nextStats.spd}`);
      if (nextStats.mag !== curStats.mag) diffs.push(`魔${curStats.mag}→${nextStats.mag}`);
      return {
        label: `${it.name}${count > 1 ? ` x${count}` : ''} [${diffs.join(' ') || this.formatGearBonus(it)}]`,
        onClick: () => {
          this.equipItemToBird(bird, slot, gid);
          this.audio.playSfx('chirp');
          this.openBirdEquipDetail(birdIdx);
        }
      };
    });
    if (bird.equip?.[slot]) {
      btns.push({
        label: `❌ ${slotLabel}をはずす`,
        onClick: () => {
          this.equipItemToBird(bird, slot, null);
          this.audio.playSfx('step');
          this.openBirdEquipDetail(birdIdx);
        }
      });
    }
    btns.push({ label: '↩ もどる', onClick: () => this.openBirdEquipDetail(birdIdx) });
    this.ui.setCommands(btns);
  }

  getShopTier() {
    const cleared = this.state.worldNodes.filter((n) => n.cleared).length;
    if (cleared >= 6) return 4;
    if (cleared >= 4) return 3;
    if (cleared >= 2) return 2;
    if (cleared >= 1) return 1;
    return 0;
  }

  openShopMenu(origin = 'world', feedback = '') {
    const tier = this.getShopTier();
    const intro = feedback || 'いらっしゃい！どんぐりで武器・防具・アクセサリーや道具を自由にそろえられるよ！';
    this.ui.setMessage(`【🏪 どんぐり商店（品ぞろえLv.${tier + 1}）】\n${intro}\n所持どんぐり：🌰 ${this.state.gold}どんぐり`);
    this.ui.setCommands([
      { label: '🗡 武器を買う', onClick: () => this.openShopCategory(origin, 'weapons') },
      { label: '🛡 防具を買う', onClick: () => this.openShopCategory(origin, 'armors') },
      { label: '💍 アクセサリーを買う', onClick: () => this.openShopCategory(origin, 'accessories') },
      { label: '🎒 どうぐを買う', onClick: () => this.openShopCategory(origin, 'consumables') },
      { label: '💰 ふくろの装備を売る', onClick: () => this.openShopSell(origin) },
      { label: '⚔ 買った装備をすぐ着ける', onClick: () => this.openEquipMenu() },
      { label: '↩ 店を出る', onClick: () => (origin === 'world' ? this.enterExploreUi('またのお越しを！') : this.openBaseMenu(origin === 'hut', 'またいつでも寄ってね！')) }
    ]);
  }

  openShopCategory(origin, cat, feedback = '') {
    const tier = this.getShopTier();
    const titles = { weapons: '🗡 武器コーナー', armors: '🛡 防具コーナー', accessories: '💍 アクセサリーコーナー', consumables: '🎒 どうぐコーナー' };
    const list = (this.db.items[cat] || []).filter((it) => it.price > 0 && (it.tier ?? 0) <= tier);
    this.ui.setMessage(
      `【${titles[cat]}】所持：🌰 ${this.state.gold}どんぐり（山をクリアするとさらに強い装備が入荷！）\n${feedback || '買いたいものを選んでね！'}`
    );
    const btns = list.map((it) => {
      const statStr = cat === 'consumables' ? it.desc : this.formatGearBonus(it);
      return {
        label: `${it.name} (${it.price}🌰) ${statStr}`,
        disabled: this.state.gold < it.price,
        onClick: () => {
          this.state.gold -= it.price;
          if (cat === 'consumables') this.state.inventory[it.id] = (this.state.inventory[it.id] || 0) + 1;
          else this.state.ownedGear.push(it.id);
          this.audio.playSfx('chirp');
          this.openShopCategory(origin, cat, `✅『${it.name}』を買った！（「⚔ そうび」から着けられるよ）`);
        }
      };
    });
    btns.push({ label: '↩ 売場メニューへ', onClick: () => this.openShopMenu(origin) });
    this.ui.setCommands(btns);
  }

  openShopSell(origin, feedback = '') {
    const unique = [...new Set(this.state.ownedGear)];
    this.ui.setMessage(`【💰 装備の売却】所持：🌰 ${this.state.gold}どんぐり\n${feedback || (unique.length ? 'ふくろに入っている不要な装備を半額で買い取るよ！' : '売れる装備がふくろにありません。')}`);
    const btns = unique.map((gid) => {
      const it = this.getGearById(gid);
      if (!it || !it.price) return null;
      const sellPrice = Math.max(10, Math.floor(it.price / 2));
      return {
        label: `${it.name} を売る（+${sellPrice}🌰）`,
        onClick: () => {
          const idx = this.state.ownedGear.indexOf(gid);
          if (idx !== -1) this.state.ownedGear.splice(idx, 1);
          this.state.gold += sellPrice;
          this.audio.playSfx('chirp');
          this.openShopSell(origin, `『${it.name}』を ${sellPrice}どんぐりで売った！`);
        }
      };
    }).filter(Boolean);
    btns.push({ label: '↩ 売場メニューへ', onClick: () => this.openShopMenu(origin) });
    this.ui.setCommands(btns);
  }

  openPartyMenu() {
    const pCount = this.state.party.length;
    const hasHealer = this.state.party.some((b) => (b.skills || []).some((s) => this.db.skills.skills[s]?.type?.includes('heal')));
    let partyHint = '';
    if (pCount === 1) {
      partyHint = '💡ヒント：いまは1羽旅！装備を整えつつ色々な山をクリアしていくと、たまに頼もしい野鳥が仲間になってくれるよ！';
    } else if (!hasHealer) {
      partyHint = '💡ヒント：回復役がいると高山の連戦が安心！羊蹄山クリアで仲間にできる『シマエナガ』がおすすめだよ！';
    } else {
      partyHint = '💡ヒント：攻め役＋回復役のバランスがバッチリ！仲間の「作戦」を変えるとさらに戦いやすくなるよ！';
    }
    const membersLine = this.state.party.map((b, i) => `${i === 0 ? '★先頭' : `${i + 1}番目`}:${b.name}(${b.role} / 作戦:${TACTIC_LABELS[b.tactic || 'aggressive']})`).join('\n');
    this.ui.setMessage(`【🐦 パーティ＆作戦】前衛:${pCount}/4羽 / 鳥かご待機:${this.state.cage.length}羽\n${partyHint}\n${membersLine}`);
    const btns = [
      { label: '⚔ そうびを変更する', onClick: () => this.openEquipMenu() }
    ];
    this.state.party.forEach((b, idx) => {
      if (idx > 0) {
        btns.push({
          label: `🎯 ${b.name}の作戦変更（今:${TACTIC_LABELS[b.tactic || 'aggressive']}）`,
          onClick: () => {
            const order = ['aggressive', 'heal', 'no_mp'];
            b.tactic = order[(order.indexOf(b.tactic || 'aggressive') + 1) % order.length];
            this.audio.playSfx('chirp');
            this.openPartyMenu();
          }
        });
        btns.push({
          label: `👑 ${b.name}を先頭にする`,
          onClick: () => {
            const picked = this.state.party.splice(idx, 1)[0];
            this.state.party.unshift(picked);
            this.audio.playSfx('chirp');
            this.openPartyMenu();
          }
        });
      }
    });
    this.state.cage.forEach((cb, idx) => {
      btns.push({
        label: `🔄 ${cb.name}（${cb.role}）を前衛へ`,
        onClick: () => {
          if (this.state.party.length < 4) {
            this.state.party.push(this.state.cage.splice(idx, 1)[0]);
          } else {
            const out = this.state.party.pop();
            this.state.party.push(this.state.cage.splice(idx, 1)[0]);
            this.state.cage.push(out);
          }
          this.audio.playSfx('chirp');
          this.openPartyMenu();
        }
      });
    });
    btns.push({ label: '↩ もどる', onClick: () => this.enterExploreUi('冒険に戻ります。') });
    this.ui.setCommands(btns);
  }

  tryPostClearRecruit(mountainId, clearPostText) {
    const ownedIds = new Set([...this.state.party.map((b) => b.id), ...this.state.cage.map((b) => b.id)]);
    let candidate = null;
    let roleHint = '';

    // 1. Key milestone mountains invite signature companions (not every mountain!)
    const milestone = MILESTONE_RECRUITS[mountainId];
    if (milestone && !ownedIds.has(milestone.id)) {
      candidate = this.db.birds.companions.find((c) => c.id === milestone.id) || null;
      roleHint = milestone.hint;
    } else if (mountainId !== 'maruyama') {
      // 2. Other mountains: occasional 35% chance for a wild bird to admire your flight & offer to join!
      const pool = this.db.birds.companions.filter((c) => !ownedIds.has(c.id));
      if (pool.length > 0 && Math.random() < 0.35) {
        candidate = pool[Math.floor(Math.random() * pool.length)];
        roleHint = `${candidate.bio}（役割：${candidate.role}）`;
      }
    }

    if (!candidate) {
      this.enterExploreUi(clearPostText);
      return;
    }

    this.audio.playSfx('levelup');
    this.ui.renderHud(this.state);
    this.ui.setMessage(
      `${clearPostText}\n\n` +
      `✨【仲間イベント！】『${candidate.name}（${candidate.role}）』が あなたの戦いに感動して 仲間になりたそうに こちらを見ている！\n` +
      `💡ヒント：${roleHint}`
    );
    this.ui.setCommands([
      {
        label: `🤝 ${candidate.name} を仲間にする！`,
        onClick: () => {
          const nb = this.createBirdInstance(candidate);
          // Match new companion level gently near hero level so they're immediately useful!
          const targetLv = Math.max(1, (this.state.party[0]?.level || 1) - 1);
          while (nb.level < targetLv) {
            nb.level++;
            nb.maxHp += nb.growth.hp; nb.hp = nb.maxHp;
            nb.maxMp += nb.growth.mp; nb.mp = nb.maxMp;
            nb.atk += nb.growth.atk; nb.def += nb.growth.def;
            nb.spd += nb.growth.spd; nb.mag += nb.growth.mag;
          }
          const toFront = this.state.party.length < 4;
          if (toFront) this.state.party.push(nb); else this.state.cage.push(nb);
          if (!this.state.dex.includes(candidate.id)) this.state.dex.push(candidate.id);
          SaveManager.save(this.state);
          this.audio.playSfx('levelup');
          this.showBubble(`${candidate.name}が仲間に！`);
          this.enterExploreUi(`🎉 ${candidate.name}（Lv.${nb.level}）が仲間に加わった！${toFront ? '（パーティの前衛に参加！）' : '（鳥かごで待機中。「🐦 パーティ・作戦」から交代できるよ！）'}`);
        }
      },
      {
        label: '👋 今回は見送る（今のメンバーで進む）',
        onClick: () => this.enterExploreUi(`${candidate.name} は応援のさえずりを残して空へ飛び立った！また別の山で出会えるかも！`)
      }
    ]);
  }

  openInventoryMenu() {
    const mats = Object.entries(this.db.items.materials).map(([id, m]) => `${m.name}:${this.state.materials[id] || 0}`).join(' / ');
    const btns = Object.entries(this.state.inventory).filter(([, c]) => c > 0).map(([id, c]) => {
      const it = this.db.items.consumables.find((x) => x.id === id);
      return {
        label: `${it.name} x${c}`,
        onClick: () => {
          this.state.inventory[id]--;
          const b = this.state.party[0];
          if (it.effect === 'heal_hp') b.hp = Math.min(b.maxHp, b.hp + it.power);
          if (it.effect === 'heal_mp') b.mp = Math.min(b.maxMp, b.mp + it.power);
          if (it.effect === 'cure_status' || it.effect === 'cure_cold_heal') b.status = null;
          this.audio.playSfx('heal'); this.openInventoryMenu();
        }
      };
    });
    btns.push({ label: '↩ もどる', onClick: () => this.enterExploreUi('冒険に戻ります。') });
    this.ui.setMessage(`【どうぐ＆素材】素材：${mats}`);
    this.ui.setCommands(btns);
  }

  openDex() {
    const entries = this.db.birds.wild_dex_species
      .filter((s) => this.state.dex.includes(s.id))
      .map((s) => `・${s.name}（${s.area}/${s.time}）：${s.note}`);
    this.ui.setMessage(`【日本野鳥図鑑 ${entries.length}/${this.db.birds.wild_dex_species.length}種】【達成クエスト ${this.state.questsDone.length}/10】\n${entries.join('\n')}`);
    this.ui.setCommands([{ label: '↩ もどる', onClick: () => this.enterExploreUi('探索に戻ります。') }]);
  }

  quickSave() {
    if (this.glide) return;
    SaveManager.save(this.state);
    this.audio.playSfx('heal');
    this.ui.setMessage('冒険の書（v1.6.0）に記録しました！');
    this.ui.setCommands([
      { label: '⬇ JSONセーブ書き出し', onClick: () => SaveManager.exportJson(this.state) },
      { label: '↩ もどる', onClick: () => this.enterExploreUi('冒険を再開します。') }
    ]);
  }

  toggleAudio() {
    const muted = this.audio.toggleMute();
    this.ui.setMessage(muted ? 'サウンドをOFFにしました。' : 'サウンドをONにしました。');
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowUp' || e.key === 'w') this.movePlayer(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's') this.movePlayer(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a') this.movePlayer(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd') this.movePlayer(1, 0);
      if (this.glide && (e.key === 'Escape' || e.key === 'Enter')) this.endSkyGlide();
    });

    const bindHold = (id, dx, dy) => {
      const el = document.getElementById(id);
      if (!el) return;
      let timer = null;
      const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault(); this.movePlayer(dx, dy); stop();
        timer = setInterval(() => this.movePlayer(dx, dy), 160);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, stop));
    };
    bindHold('btnUp', 0, -1); bindHold('btnDown', 0, 1);
    bindHold('btnLeft', -1, 0); bindHold('btnRight', 1, 0);

    const quickMenu = document.getElementById('btnQuickMenu');
    document.getElementById('btnQuickHint')?.addEventListener('click', () => this.state && !this.battle && !this.glide && this.openAdventureHint());
    const quickSave = document.getElementById('btnQuickSave');
    if (quickMenu) quickMenu.onclick = () => { if (this.state && !this.battle && !this.glide) this.openBanter(); };
    if (quickSave) quickSave.onclick = () => { if (this.state && !this.battle && !this.glide) this.quickSave(); };

    let touchStart = null;
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    this.canvas.addEventListener('touchend', (e) => {
      if (!touchStart || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.hypot(dx, dy) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) this.movePlayer(dx > 0 ? 1 : -1, 0);
      else this.movePlayer(0, dy > 0 ? 1 : -1);
    }, { passive: true });

    const layoutBtn = document.getElementById('layoutToggleBtn');
    const modes = ['auto', 'mobile', 'desktop'];
    const labels = { auto: '表示: 自動', mobile: '表示: 📱スマホ', desktop: '表示: 💻PC' };
    if (layoutBtn) {
      layoutBtn.onclick = () => {
        const cur = document.body.dataset.layout || 'auto';
        const next = modes[(modes.indexOf(cur) + 1) % modes.length];
        document.body.dataset.layout = next;
        layoutBtn.textContent = labels[next];
      };
    }
  }

  loop(ts = performance.now()) {
    const dt = this.lastFrameTs ? (ts - this.lastFrameTs) / 1000 : 1 / 60;
    this.lastFrameTs = ts;
    if (this.state) {
      if (this.glide) {
        this.glide.render(this.renderer.ctx, this.canvas, dt);
      } else if (this.battle) {
        this.renderer.renderBattleScene(this.battle, this.state.party, this.state.timeOfDay, this.state.weather, this.state.currentMap?.terrainLabel);
      } else if (this.state.mode === 'world') {
        this.renderer.renderWorldMap(this.state);
      } else {
        this.renderer.renderMountainMap(
          this.state.currentMap, this.state.player, this.state.party, this.state.trail || [],
          this.state.timeOfDay, this.state.weather, this.sunriseAlpha, this.activeBubble,
          { flags: this.state.flags, mountainId: this.state.currentMountainId, currentTier: this.state.currentTier, monstersDb: this.db.monsters }
        );
      }
    }
    requestAnimationFrame((ts) => this.loop(ts));
  }
}

new ToriQuestGame().init();
