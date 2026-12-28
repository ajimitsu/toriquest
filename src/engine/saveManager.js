export const SAVE_KEY = 'tori_quest_v160_save';
export const LEGACY_KEYS = [
  'tori_quest_v151_save',
  'tori_quest_v15_save',
  'tori_quest_v142_save',
  'tori_quest_v141_save',
  'tori_quest_v14_save',
  'tori_quest_v13_save',
  'tori_quest_v121_save',
  'tori_quest_v12_save',
  'tori_quest_v11_save', 'tori_quest_v10_save', 'tori_quest_v09_save', 'tori_quest_v08_save', 'tori_quest_v07_save',
  'tori_quest_v06_save', 'tori_quest_v05_save', 'tori_quest_v04_save', 'tori_quest_v03_save',
  'tori_quest_v02_save', 'tori_quest_v01_save'
];

export const DEFAULT_WORLD_NODES = [
  { id: 'maruyama', label: '円山(225m)', chapter: 0, isHyakumeizan: false, x: 388, y: 146, locked: false, cleared: false },
  { id: 'yoteizan', label: '羊蹄山(1898m)', chapter: 1, isHyakumeizan: true, x: 352, y: 168, locked: true, cleared: false },
  { id: 'akandake', label: '阿寒岳(1499m)', chapter: 1, isHyakumeizan: true, x: 510, y: 136, locked: true, cleared: false },
  { id: 'sharidake', label: '斜里岳(1547m)', chapter: 1, isHyakumeizan: true, x: 546, y: 116, locked: true, cleared: false },
  { id: 'daisetsuzan', label: '大雪山(2291m)', chapter: 1, isHyakumeizan: true, x: 452, y: 112, locked: true, cleared: false },
  { id: 'tokachidake', label: '十勝岳(2077m)', chapter: 1, isHyakumeizan: true, x: 442, y: 142, locked: true, cleared: false },
  { id: 'tomuraushi', label: 'トムラウシ(2141m)', chapter: 1, isHyakumeizan: true, x: 476, y: 128, locked: true, cleared: false },
  { id: 'poroshiri', label: '幌尻岳(2052m)', chapter: 1, isHyakumeizan: true, x: 446, y: 182, locked: true, cleared: false },
  { id: 'rausudake', label: '羅臼岳(1661m)', chapter: 1, isHyakumeizan: true, x: 566, y: 92, locked: true, cleared: false },
  { id: 'rishirizan', label: '利尻山(1721m)', chapter: 1, isHyakumeizan: true, x: 392, y: 54, locked: true, cleared: false }
];

export class SaveManager {
  static hasSave() {
    if (localStorage.getItem(SAVE_KEY)) return true;
    return LEGACY_KEYS.some((k) => Boolean(localStorage.getItem(k)));
  }

  static save(state) {
    const payload = { version: '1.6.0', savedAt: new Date().toISOString(), state };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return payload.savedAt;
  }

  static mergeWorldNodes(oldNodes) {
    const oldMap = new Map((oldNodes || []).map((n) => [n.id === 'rishiri' ? 'rishirizan' : n.id, n]));
    const nodes = DEFAULT_WORLD_NODES.map((base) => {
      const prev = oldMap.get(base.id);
      if (!prev) return { ...base };
      return { ...base, locked: Boolean(prev.locked), cleared: Boolean(prev.cleared) };
    });
    // Ensure unlock cascades from legacy clears (e.g., if Maruyama or Yotei was already cleared)
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    if (byId.maruyama?.cleared) {
      byId.yoteizan.locked = false;
      byId.akandake.locked = false;
    }
    if (byId.yoteizan?.cleared) {
      byId.daisetsuzan.locked = false;
      byId.tokachidake.locked = false;
      byId.sharidake.locked = false;
    }
    if (byId.daisetsuzan?.cleared) {
      byId.tomuraushi.locked = false;
      byId.poroshiri.locked = false;
      byId.rausudake.locked = false;
    }
    if (byId.rausudake?.cleared || nodes.filter((n) => n.isHyakumeizan && n.cleared).length >= 5) {
      byId.rishirizan.locked = false;
    }
    return nodes;
  }

  static migrateState(st) {
    if (!st) return null;
    const worldNodes = this.mergeWorldNodes(st.worldNodes);
    const worldCursor = Math.min(worldNodes.length - 1, Math.max(0, st.worldCursor || 0));
    return {
      ...st,
      worldNodes,
      worldCursor,
      materials: st.materials || { mat_feather: 1, mat_spring: 1 },
      questsDone: st.questsDone || [],
      trail: st.trail || [],
      seenBondEvents: st.seenBondEvents || [],
      sunriseAchieved: st.sunriseAchieved || [],
      sunriseBuff: Boolean(st.sunriseBuff),
      pairAffinity: st.pairAffinity || {},
      stashedNuts: st.stashedNuts || 0,
      moveMode: st.moveMode || 'walk',
      wingStamina: typeof st.wingStamina === 'number' ? st.wingStamina : 10,
      maxWingStamina: st.maxWingStamina || 10,
      discoveries: st.discoveries || [],
      glideLootCount: st.glideLootCount || {},
      party: (st.party || []).map((b) => ({
        ...b,
        spriteKey: b.spriteKey || b.id,
        bondLevel: b.bondLevel || 1,
        bondExp: b.bondExp || 0,
        defending: false
      })),
      cage: (st.cage || []).map((b) => ({
        ...b,
        spriteKey: b.spriteKey || b.id,
        bondLevel: b.bondLevel || 1,
        bondExp: b.bondExp || 0,
        defending: false
      }))
    };
  }

  static load() {
    let raw = localStorage.getItem(SAVE_KEY);
    let migratedFrom = null;
    if (!raw) {
      for (const k of LEGACY_KEYS) {
        const legacy = localStorage.getItem(k);
        if (legacy) { raw = legacy; migratedFrom = k; break; }
      }
    }
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      const state = this.migrateState(parsed.state || null);
      if (state && migratedFrom) {
        this.save(state);
      }
      return state;
    } catch {
      return null;
    }
  }

  static exportJson(state) {
    const blob = new Blob([JSON.stringify({ version: '1.6.0', state }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'tori-quest-v16-save.json'; a.click();
    URL.revokeObjectURL(url);
  }
}
