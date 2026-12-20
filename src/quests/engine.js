// Project Ironhearth · quests/engine.js: Quest state and progress, NPC quest markers, accepting and turning in.
import * as Sfx from '../sfx.js';
import { giverFaction } from '../factions.js';
import { G } from '../core/g.js';
import { state } from '../core/state.js';
import { getPlayer, isAnyModalOpen, questGold, showToast, spawnParticles, spawnText } from '../core/helpers.js';
import { QUEST_GIVERS } from '../data/npcs.js';
import { QUEST_DEFS } from '../data/quests.js';
import { QUEST_ORDER, WORLD_OBJECTS, questXp } from '../data/quest-index.js';
import { talentPointsFree, trainable } from '../party/party.js';
import { addRep } from '../party/reputation.js';
import { saveGame } from '../core/game.js';
import { openNpcQuestModal, renderQuestTracker } from './quest-ui.js';
import { earnGold, gainXp } from '../combat/combat.js';
import { PROF_TIERS, addMat, openProfession } from '../items/professions.js';
import { closeModals } from '../ui/hud.js';
import { refreshBagBadge } from '../ui/bag.js';
import { showTip } from '../ui/tips.js';
import { openTrainer } from '../ui/panels.js';

// ==================== QUEST ENGINE ====================
export function isQuestObjectivesDone(qId) {
  const def = QUEST_DEFS[qId], act = state.quests.active[qId];
  if (!def || !act) return false;
  return def.objectives.every(o => (act.progress[o.id] || 0) >= o.required);
}

export function isQuestAvailable(qId) {
  const def = QUEST_DEFS[qId];
  if (!def || state.quests.active[qId]) return false;
  if (!def.repeatable && state.quests.completed[qId]) return false;
  if (def.prereq && !state.quests.completed[def.prereq]) return false;
  if (def.minLevel && state.level < def.minLevel) return false;   // v0.20: the Quarry breadcrumb waits for Lv 15
  return true;
}

G.questVersion = 0; export const _qsCache = {};
export function getNpcQuestStatus(npcId) {
  const c = _qsCache[npcId]; if (c && c.v === G.questVersion) return c.s;
  const s = _computeNpcQuestStatus(npcId); _qsCache[npcId] = { v: G.questVersion, s }; return s;
}
// v0.23.1: everything still open on this quest is "talk to npcId" (talking to them finishes it)
export function talkLeft(q, npcId) {
  const act = state.quests.active[q.id]; if (!act) return false;
  return q.objectives.every(o => (act.progress[o.id] || 0) >= o.required || (o.type === 'talk' && o.target === npcId));
}
// v0.27.4 everything one giver has for you right now, in the order the dialogue defaults to: turn-ins, new quests, bounties, then ones in progress
export function npcQuestOptions(npcId) {
  const all = QUEST_ORDER.map(id => QUEST_DEFS[id]).filter(Boolean), out = [], seen = new Set();
  const add = (q, mode) => { if (!seen.has(q.id)) { seen.add(q.id); out.push({ questId: q.id, mode }); } };
  for (const q of all) if ((q.turnInId || q.giverId) === npcId && state.quests.active[q.id] && (isQuestObjectivesDone(q.id) || talkLeft(q, npcId))) add(q, 'turnIn');
  const mine = all.filter(q => q.giverId === npcId);
  for (const q of mine) if (isQuestAvailable(q.id) && !q.repeatable) add(q, 'offer');
  for (const q of mine) if (isQuestAvailable(q.id) && q.repeatable) add(q, 'offer');
  for (const q of mine) if (state.quests.active[q.id]) add(q, 'progress');
  return out;
}
export function _computeNpcQuestStatus(npcId) {
  const all = QUEST_ORDER.map(id => QUEST_DEFS[id]);
  for (const q of all) if ((q.turnInId || q.giverId) === npcId && state.quests.active[q.id] && (isQuestObjectivesDone(q.id) || talkLeft(q, npcId))) return { marker: '?', color: '#facc15', questId: q.id, mode: 'turnIn' };
  // v0.23.1: someone you've been sent to talk to (Ketta's chain-cutters, Brin's rope) shows the gold ? too
  for (const q of all) if (state.quests.active[q.id] && q.objectives.some(o => o.type === 'talk' && o.target === npcId && (state.quests.active[q.id].progress[o.id] || 0) < o.required)) return { marker: '?', color: '#facc15', questId: null, mode: 'talk' };
  const npcQuests = all.filter(q => q.giverId === npcId);
  for (const q of npcQuests) if (isQuestAvailable(q.id) && !q.repeatable) return { marker: '!', color: '#facc15', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (isQuestAvailable(q.id) && q.repeatable) return { marker: '!', color: '#38bdf8', questId: q.id, mode: 'offer' };
  for (const q of npcQuests) if (state.quests.active[q.id]) return { marker: '?', color: '#cbd5e1', questId: q.id, mode: 'progress' };
  const npc = QUEST_GIVERS.find(n => n.id === npcId);
  if (npc && npc.kind === 'trainer' && (trainable().length || talentPointsFree() > 0)) return { marker: '✚', color: '#4ade80', questId: null, mode: 'idle' };
  if (npc && npc.prof) {
    const pr = state.prof, next = PROF_TIERS[pr.tier + 1];
    if (!pr.id && state.level >= 2) return { marker: '⚒', color: '#c084fc', questId: null, mode: 'idle' };
    if (pr.id === npc.prof && next && state.level >= next.lv) return { marker: '⚒', color: '#c084fc', questId: null, mode: 'idle' };
  }
  return { marker: null, color: null, questId: null, mode: 'idle' };
}

export function updateQuestProgress(eventType, targetKey) {
  let changed = false;
  Object.keys(state.quests.active).forEach(qId => {
    const def = QUEST_DEFS[qId], act = state.quests.active[qId];
    if (!def || !act) return;
    const wasDone = isQuestObjectivesDone(qId);
    def.objectives.forEach(obj => {
      if (obj.type === eventType && obj.target === targetKey) {
        const cur = act.progress[obj.id] || 0;
        if (cur < obj.required) {
          act.progress[obj.id] = cur + 1; Sfx.play(act.progress[obj.id] >= obj.required ? 'quest_complete' : 'quest_progress');
          changed = true;
        }
      }
    });
    if (!wasDone && isQuestObjectivesDone(qId)) {
      const p = getPlayer();
      showToast(`⭐ Quest Ready to Turn In: ${def.title}!`);
    }
  });
  if (changed) { renderQuestTracker(); saveGame(false); }
}

export function acceptQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestAvailable(qId)) return;
  Sfx.play('quest_accept');
  const progress = {};
  def.objectives.forEach(o => {
    // Auto-credit Ranger's Rest visit if already discovered
    if (o.type === 'visit' && o.target === 'ww_rangers' && state.wayshrines.rangers_rest) progress[o.id] = 1;
    else progress[o.id] = 0;
  });
  state.quests.active[qId] = { progress };
  WORLD_OBJECTS.forEach(o => { if (o.quest === qId && o.kind !== 'waystone') delete state.objectsUsed[o.id]; });
  if (def.tip) setTimeout(() => showTip(def.tip), 700);
  renderQuestTracker(); saveGame(false); closeModals();
}

export function turnInQuest(qId) {
  const def = QUEST_DEFS[qId]; if (!def || !isQuestObjectivesDone(qId)) return;
  const questXpDue = questXp(def);   // before marking it done, so a repeatable's first turn-in pays in full
  delete state.quests.active[qId];
  state.quests.completed[qId] = (state.quests.completed[qId] || 0) + 1;
  const r = def.rewards;
  let goldNote = '';
  if (r.gold) { const g = earnGold(questGold(r.gold)); goldNote = g.cut ? ` (party cut −${g.cut}g)` : ''; }
  if (r.tokens) state.tokens += r.tokens;
  if (r.potions) state.potions += r.potions;
  if (r.mats) { addMat('hearthbloom', r.mats.herb || 0); addMat('copper', r.mats.ore || 0); }
  let gearName = null;
  if (typeof r.gear === 'function') { const item = r.gear(); state.bag.push(item); gearName = item.name; refreshBagBadge(); }
  Sfx.play('quest_complete');
  const xpGot = gainXp(questXpDue);
  if (qId === 'hg7_gatewall') setTimeout(() => showTip('done'), 1200);
  const p = getPlayer();
  spawnParticles(p.x, p.y, '#facc15', 22);
  spawnText(p.x, p.y - 54, 'QUEST COMPLETE', '#facc15', 16); spawnText(p.x, p.y - 36, `+${xpGot} XP`, '#c084fc', 13);   // v0.18.2: no pill
  addRep(giverFaction(def.giverId), def.repeatable ? 75 : 150);
  const chatNpc = state.activeQuestModalCtx && state.activeQuestModalCtx.npcId, chatMap = state.mapId;
  renderQuestTracker(); saveGame(false); closeModals();
  // v0.27.4 a story quest's follow-up from the same giver opens by itself (other quests and bounties don't)
  let popped = false;
  if (chatNpc && def.type === 'story' && !def.repeatable) {
    const nx = npcQuestOptions(chatNpc).find(o => o.mode === 'offer' && QUEST_DEFS[o.questId].type === 'story' && !QUEST_DEFS[o.questId].optional && QUEST_DEFS[o.questId].prereq === qId);
    popped = !!nx;
    if (nx) setTimeout(() => {
      if (state.mapId !== chatMap || isAnyModalOpen()) return;
      const npc = QUEST_GIVERS.find(n => n.id === chatNpc), pl = getPlayer();
      if (npc && npc.x != null && pl && Math.hypot(npc.x - pl.x, npc.y - pl.y) > 190) return;
      openNpcQuestModal(chatNpc, nx.questId);
    }, 500);
  }
  // v0.27.5 when the story carries on with someone else (Mott and Brin end their legs; Hild holds the main thread), say who
  if (def.type === 'story' && !def.repeatable && !popped) {
    const nxt = Object.values(QUEST_DEFS).find(q => q.type === 'story' && !q.repeatable && !q.optional && q.prereq === qId && q.giverId !== chatNpc && isQuestAvailable(q.id));
    const tid = def.thenSee || (nxt && nxt.giverId), npc = tid && QUEST_GIVERS.find(n => n.id === tid);
    if (npc && npc.id !== chatNpc) setTimeout(() => showToast(`➡ The story continues with ${npc.name}`), 900);
  }
}

export function openNpc(npcId) {
  updateQuestProgress('talk', npcId);
  const npc = QUEST_GIVERS.find(n => n.id === npcId);
  const mode = getNpcQuestStatus(npcId).mode;
  if (npc && npc.kind === 'trainer' && mode !== 'turnIn' && mode !== 'offer') { openTrainer(npcId); return; }
  if (npc && npc.prof && mode !== 'turnIn' && mode !== 'offer') { openProfession(npc.prof); return; }
  openNpcQuestModal(npcId);
}
