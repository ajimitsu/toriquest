import assert from 'node:assert/strict';
import fs from 'node:fs';

const monsters = JSON.parse(fs.readFileSync(new URL('../data/monsters.json', import.meta.url), 'utf8'));
const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const mrSrc = fs.readFileSync(new URL('../src/engine/mapRenderer.js', import.meta.url), 'utf8');

// 1. Verify enemy & boss rebalancing (no 1-shot pushovers!)
assert.ok(monsters.urushi_slime.hp >= 35, `urushi_slime HP should be >=35, got ${monsters.urushi_slime.hp}`);
assert.ok(monsters.ezo_abu.hp >= 70, `ezo_abu HP should be >=70, got ${monsters.ezo_abu.hp}`);
assert.ok(monsters.maruyama_aodaisho.hp >= 100, `maruyama_aodaisho HP should be >=100, got ${monsters.maruyama_aodaisho.hp}`);
assert.ok(monsters.yotei_eagle_king.hp >= 490, `yotei_eagle_king HP should be >=490, got ${monsters.yotei_eagle_king.hp}`);
assert.ok(monsters.rishiri_sea_eagle.hp >= 800, `rishiri_sea_eagle HP should be >=800, got ${monsters.rishiri_sea_eagle.hp}`);

// 2. Verify DQ-style battle result phase (no instant snap-back!)
assert.ok(mainSrc.includes("this.battle.phase = 'victory'"), 'main.js must enter victory phase instead of instant snap-back');
assert.ok(mainSrc.includes("this.battle.phase = 'defeat'"), 'main.js must enter defeat phase instead of instant snap-back');
assert.ok(mainSrc.includes('フィールドへ戻る（つぎへ）'), 'Victory screen must present explicit continue button');
assert.ok(mrSrc.includes("battle.phase === 'victory'"), 'mapRenderer.js must render victory overlay');

// 3. Verify unmistakable Boss tile sprite, BOSS! badge & directional guide banner
assert.ok(mrSrc.includes('drawMiniBossOnTile'), 'mapRenderer.js must draw mini boss sprite on B tiles');
assert.ok(mrSrc.includes("ctx.fillText('BOSS!'"), 'mapRenderer.js must draw BOSS! badge above boss tile');
assert.ok(mrSrc.includes('ヌシ出現中：'), 'mapRenderer.js must display directional boss guide banner');

console.log('ALL v1.3 BATTLE BALANCE, VICTORY RESULT SCREEN & BOSS VISIBILITY TESTS PASSED!');

// 4. Verify v1.4 UX polish: どんぐり currency, SkyGlide purpose guide, Sunrise explanation, async battle pacing & enemyHit SFX
const dqSrc = fs.readFileSync(new URL('../src/ui/dqWindow.js', import.meta.url), 'utf8');
const auSrc = fs.readFileSync(new URL('../src/engine/audioSynth.js', import.meta.url), 'utf8');
assert.ok(dqSrc.includes('どんぐり'), 'HUD must display どんぐり currency');
assert.ok(!dqSrc.includes('${state.gold}G'), 'HUD must not show legacy G currency');
assert.ok(mainSrc.includes('大空滑空のあそび方＆目的'), 'SkyGlide must show clear purpose briefing');
assert.ok(mainSrc.includes('山頂のご来光とは？'), 'Sunrise must show clear purpose & +15% buff explanation');
assert.ok(mainSrc.includes('async executeBattleRound') && mainSrc.includes('await this.battleDelay(480)'), 'Battle round must pace each actor asynchronously with ~480ms beat');
assert.ok(auSrc.includes("case 'enemyHit':") && mainSrc.includes("playSfx('enemyHit')"), 'Enemy attacks must trigger distinct enemyHit SFX');
console.log('ALL v1.4 DONGURI CURRENCY, GLIDE/SUNRISE GUIDES & ASYNC BATTLE PACING TESTS PASSED!');

// 5. Verify v1.4.1 perch rest command & context-aware adventure hint + how-to-play guide
assert.ok(mainSrc.includes('openPerchRest()') && mainSrc.includes('restOnPerch()'), 'main.js must include perch rest command & sleep recovery');
assert.ok(mainSrc.includes('🌙 止まり木で休む（眠い！朝まで回復）'), 'Nighttime must promote perch rest button with sleep prompt');
assert.ok(mainSrc.includes('openAdventureHint()') && mainSrc.includes('openHowToPlayGuide()'), 'main.js must include context-aware adventure hint & how-to-play guide');
console.log('ALL v1.4.1 PERCH REST & ADVENTURE HINT TESTS PASSED!');

// 6. Verify v1.4.2 HUD version badge & Version Info menu
assert.ok(dqSrc.includes('🏷 v1.6.0'), 'HUD must display always-visible version badge');
assert.ok(mainSrc.includes('openVersionInfo(') && mainSrc.includes('🏷 バージョン情報'), 'main.js must provide Version Info command & dialog');
console.log('ALL v1.4.2 VERSION BADGE & INFO SCREEN TESTS PASSED!');

// 7. Verify v1.6.0 mobile D-pad placement & 3 onboarding tutorials
const htmlSrc = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const stageStart = htmlSrc.indexOf('<section class="stage-col">');
const stageEnd = htmlSrc.indexOf('</section>', stageStart);
const stageHtml = htmlSrc.slice(stageStart, stageEnd);
assert.ok(stageHtml.includes('class="mobile-pad"'), 'mobile-pad must be placed inside stage-col right beneath the map canvas!');
assert.ok(stageHtml.includes('id="btnQuickHint"'), 'mobile-pad must include quick Hint button!');
assert.ok(mainSrc.startsWith('import '), 'main.js must start cleanly with import statement (no stray top-level code!)');
assert.ok(mainSrc.includes('showOpeningTutorial(') && mainSrc.includes('showWorldMapTutorial(') && mainSrc.includes('showYoteiTutorial('), 'main.js must include all 3 early-game onboarding tutorials!');
console.log('ALL v1.6.0 MOBILE D-PAD LAYOUT & EARLY-GAME TUTORIAL TESTS PASSED!');
