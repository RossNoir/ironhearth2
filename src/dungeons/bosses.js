// Project Ironhearth · dungeons/bosses.js: BOSS_AI: every scripted boss.
import * as Sfx from '../sfx.js';
import { TILE } from '../core/canvas.js';
import { state } from '../core/state.js';
import { MD, SN } from '../world/maps.js';
import { dist, spawnText } from '../core/helpers.js';
import { rnd } from '../party/party.js';
import { addFx, burst, ring, shake } from '../render/fx.js';
import { snSpawnAdds } from './shaft-nine.js';
import { blockedAt, damagePartyMember, getTopThreatMember } from '../world/movement.js';
import { mdClampToRoom, mdRoomOf, mdSpawnAdds, partyAlive, shSpawnDiggers, tgPush, yell } from './dungeons.js';
import { showTip } from '../ui/tips.js';

// ---- boss scripts: return true when the boss is busy (winding up, charging, channelling) this frame
export const BOSS_AI = {
  // v0.16 Shift-Boss Krell (Slagborn Hollow mini-boss): brings the roof down on everyone, calls his diggers at half health
  krell(e, dt, target) {
    const H = e.hard;
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 8 : 11;   // v0.18.2: was 7 / 9, and x1.7 damage
      yell(e, rnd(['BRING IT DOWN!', 'Pull the props!', 'Mind your heads!']), '#fdba74'); shake(3, 0.2);
      partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 56, duration: H ? 1.5 : 1.75, damage: e.damage * 1.3, owner: e.id }));
      showTip('telegraph');
    }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; yell(e, 'Diggers! Get in here!', '#fdba74'); Sfx.play('boss_phase'); shSpawnDiggers(e, H ? 2 : 1); }
    return false;
  },
  // ---- v0.18 Shaft Nine
  hagan(e, dt, target) {   // Rope-Boss Hagan: hooks the furthest of you in, lashes the rope across the ledge, then drops the supply crates
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; e.t3 = 1.2; yell(e, 'Cut the rope! Let it ALL come down!', '#fdba74'); Sfx.play('boss_phase'); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.phase2) {
      e.t3 -= dt;
      if (e.t3 <= 0) {
        e.t3 = H ? 5 : 6; const n = H ? 5 : 4, R = SN.rooms.ledge;
        for (let i = 0; i < n; i++) { const m = partyAlive()[i % Math.max(1, partyAlive().length)], far = i >= partyAlive().length;
          const x = far ? (R.x1 + 2 + Math.random() * (R.x2 - R.x1 - 4)) * TILE : m.x, y = far ? (R.y1 + 2 + Math.random() * (R.y2 - R.y1 - 4)) * TILE : m.y + 8;
          tgPush({ x, y, radius: 62, duration: 1.8 + i * 0.08, damage: e.damage * 1.8, owner: e.id }); }
        spawnText(SN.ropeAt[0] * TILE, SN.ropeAt[1] * TILE + 40, 'SUPPLY CRATES FALLING!', '#fdba74', 14);
      }
    }
    if (e.t1 <= 0) {
      e.t1 = H ? 9 : 11;
      const top = getTopThreatMember(e), v = partyAlive().filter(m => m !== top).sort((a, b) => dist(b, e) - dist(a, e))[0];
      if (v && dist(v, e) > 90) {
        addFx({ type: 'line', a: e, b: v, dur: 0.5, color: '#d6b46a' }); yell(e, `Get over HERE, ${v.name.split(' ')[0]}!`, '#fdba74');
        state.delayed.push({ t: 0.45, fn: () => {
          if (!e.alive || v.hp <= 0 || state.mapId !== 'shaft_nine') return;
          const ang = Math.atan2(v.y - e.y, v.x - e.x), nx = e.x + Math.cos(ang) * 46, ny = e.y + Math.sin(ang) * 46;
          if (!blockedAt(nx, ny)) { v.x = nx; v.y = ny; }
          damagePartyMember(v, e.damage * 1.4); spawnText(v.x, v.y - 40, 'HOOKED!', '#fdba74', 14); shake(3, 0.15); Sfx.play('hit_heavy');
        } });
        e.act = { kind: 'hook', t: 0, dur: 0.6 }; return true;
      }
      e.t1 = 3;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 6.5 : 8; const alive = partyAlive(); if (!alive.length) return false;
      const v = rnd(alive), ang = Math.atan2(v.y - e.y, v.x - e.x), L = 520;
      tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2: e.x + Math.cos(ang) * L, y2: e.y + 6 + Math.sin(ang) * L, width: 60, duration: H ? 1.4 : 1.7, damage: e.damage * 2.0, owner: e.id });
      yell(e, 'ROPE LASH!', '#fdba74'); e.act = { kind: 'lash', t: 0, dur: 0.5 }; return true;
    }
    return false;
  },
  auger(e, dt, target) {   // the Silver Auger: drill lines, cave-ins, and draw-cells crawling in to refuel it
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt; e.t2 -= dt; e.t3 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 7.5 : 9;
      const picks = partyAlive().slice().sort(() => Math.random() - 0.5).slice(0, H ? 3 : 2);
      picks.forEach((v, i) => { const ang = Math.atan2(v.y - e.y, v.x - e.x); tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2: e.x + Math.cos(ang) * 560, y2: e.y + 6 + Math.sin(ang) * 560, width: 64, duration: (H ? 1.5 : 1.8) + i * 0.15, damage: e.damage * 2.2, owner: e.id }); });
      spawnText(e.x, e.y - 84, 'THE AUGER BITES!', '#b8d4ff', 15); Sfx.play('steam'); e.act = { kind: 'drill', t: 0, dur: 0.6 }; return true;
    }
    if (e.t2 <= 0) { e.t2 = H ? 10 : 12; partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 58, duration: H ? 1.5 : 1.75, damage: e.damage * 1.6, owner: e.id })); shake(3, 0.2); spawnText(e.x, e.y - 84, 'CAVE-IN!', '#cbd5e1', 15); }
    if (e.t3 <= 0) { e.t3 = H ? 13 : 16; snSpawnAdds(e, 'drawcell', H ? 3 : 2); spawnText(e.x, e.y - 100, 'DRAW-CELLS! Break them before they feed it!', '#67e8f9', 14); }
    return false;
  },
  aurel(e, dt, target) {   // Factor Aurel: a silver ward to break, a Requiem to interrupt, riflemen on call
    const H = e.hard;
    if (!e.wardUp) { e.wardUp = true; e.ward = Math.round(e.maxHp * 0.2); yell(e, 'Halcyon thanks you for the demonstration.', '#e2e8f0'); }
    if (!e.phase2 && e.hp / e.maxHp < 0.5) { e.phase2 = true; e.ward = Math.round(e.maxHp * 0.2); yell(e, 'Ward. And again: ward.', '#b8d4ff'); Sfx.play('boss_phase'); e.t3 = Math.min(e.t3, 2); }
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt; e.t2 -= dt; e.t3 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 12 : 14;
      e.cast = { name: 'Silver Requiem', timer: 0, duration: H ? 2.6 : 3.2, type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) damagePartyMember(m, en.damage * (H ? 2.6 : 2.3)); });
        ring(en.x, en.y + 8, '#b8d4ff', 20, 560, 0.7, 6); burst(en.x, en.y - 10, '#e0f2fe', 30, { speed: 260, life: 0.5 }); shake(5, 0.25); Sfx.play('holy_hit'); yell(en, 'REQUIEM.', '#b8d4ff');
      } };
      return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 8 : 10; const alive = partyAlive().slice().sort(() => Math.random() - 0.5).slice(0, H ? 3 : 2);
      alive.forEach((m, i) => tgPush({ x: m.x, y: m.y + 8, radius: 60, duration: 1.7 + i * 0.1, damage: e.damage * 1.7, owner: e.id }));
      spawnText(e.x, e.y - 60, 'SILVER SHARDS', '#b8d4ff', 13); e.act = { kind: 'shards', t: 0, dur: 0.5 }; return true;
    }
    if (e.t3 <= 0) { e.t3 = H ? 18 : 22; snSpawnAdds(e, 'rifleman', 2); yell(e, 'Riflemen. The ones still standing.', '#e2e8f0'); }
    return false;
  },
  oldnine(e, dt, target) {
    const H = e.hard, a = e.act;
    if (a) {
      a.t += dt;
      if (a.kind === 'ramWind') { if (a.t >= a.dur) { e.act = { kind: 'ram', t: 0, x2: a.x2, y2: a.y2, hit: {} }; Sfx.play('hit_heavy'); } return true; }
      if (a.kind === 'ram') {
        const dx = a.x2 - e.x, dy = a.y2 - e.y, d = Math.hypot(dx, dy), sp = 660 * dt;
        if (d <= sp || a.t > 1.6) { e.x = a.x2; e.y = a.y2; e.act = { kind: 'rest', t: 0, dur: H ? 0.7 : 1.1 }; burst(e.x, e.y + 12, '#a8a29e', 18, { speed: 130, glow: false, life: 0.6 }); shake(4, 0.18); Sfx.play('hit_heavy'); }
        else { e.x += dx / d * sp; e.y += dy / d * sp; e.facing = dx > 0 ? 1 : -1; if (Math.random() < 0.7) burst(e.x - dx / d * 20, e.y + 16, '#78716c', 2, { speed: 50, glow: false, life: 0.45 }); }
        for (const m of state.party) if (m.hp > 0 && !a.hit[m.id] && dist(m, e) < 46) { a.hit[m.id] = 1; damagePartyMember(m, e.damage * (H ? 2.8 : 2.5)); spawnText(m.x, m.y - 42, 'RAMMED!', '#f87171', 13); }
        return true;
      }
      if (a.t >= a.dur) e.act = null;
      return true;
    }
    const low = e.hp / e.maxHp < 0.5;
    if (low && !e.phase2) { e.phase2 = true; yell(e, 'BOILER OVERPRESSURE!', '#fb923c'); Sfx.play('boss_phase'); burst(e.x, e.y - 30, '#e2e8f0', 20, { speed: 90, glow: false, vy: -40, life: 0.9, size: 5 }); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) {
      e.t1 = (low ? 6.5 : 9) * (H ? 0.82 : 1);
      const ang = Math.atan2(target.y - e.y, target.x - e.x), dur = H ? 1.25 : 1.5;
      const cone = an => tgPush({ shape: 'cone', x: e.x, y: e.y + 6, ang: an, arc: H ? 1.5 : 1.2, radius: 215, duration: dur, damage: e.damage * (H ? 2.3 : 2.1), owner: e.id });
      cone(ang); if (low && H) cone(ang + Math.PI);
      e.facing = Math.cos(ang) >= 0 ? 1 : -1; e.act = { kind: 'vent', t: 0, dur: dur + 0.2 };
      yell(e, 'STEAM VENT!', '#fdba74'); return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 11.5 : 14;
      const alive = partyAlive(), top = getTopThreatMember(e), pick = alive.filter(m => m !== top), v = pick.length ? rnd(pick) : target;
      // a straight charge that stops where it first meets the room wall
      const ang = Math.atan2(v.y - e.y, v.x - e.x), ux = Math.cos(ang), uy = Math.sin(ang), r = mdRoomOf(e.homeX, e.homeY), pad = 40;
      let L = 440;
      if (r) {
        if (ux > 0.001) L = Math.min(L, (r.x2 * TILE - pad - e.x) / ux); else if (ux < -0.001) L = Math.min(L, (r.x1 * TILE + pad - e.x) / ux);
        if (uy > 0.001) L = Math.min(L, (r.y2 * TILE - pad - e.y) / uy); else if (uy < -0.001) L = Math.min(L, (r.y1 * TILE + pad - e.y) / uy);
      }
      if (L < 90) { e.t2 = 3; return false; }
      const x2 = e.x + ux * L, y2 = e.y + uy * L, dur = H ? 1.35 : 1.7;
      tgPush({ shape: 'line', x: e.x, y: e.y + 6, x2, y2: y2 + 6, width: 74, duration: dur, damage: 0, owner: e.id, silent: true });
      e.act = { kind: 'ramWind', t: 0, dur, x2, y2 }; e.facing = ux >= 0 ? 1 : -1;
      yell(e, `RAM → ${v.name.split(' ')[0]}!`, '#f87171'); return true;
    }
    return false;
  },
  ivet(e, dt, target) {
    const H = e.hard;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    if (e.hp / e.maxHp < 0.4 && !e.phase2) { e.phase2 = true; yell(e, 'Techs! Get those racks back online!', '#7dd3fc'); Sfx.play('boss_phase'); mdSpawnAdds(e, 'celltech', H ? 2 : 1); }
    e.t1 -= dt; e.t2 -= dt;
    if (e.t1 <= 0) {
      e.t1 = H ? 10 : 13;
      e.cast = { name: 'Overcharge', timer: 0, duration: H ? 2.4 : 3.0, type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) damagePartyMember(m, en.damage * (H ? 2.0 : 1.8)); });
        ring(en.x, en.y + 8, '#59e6ff', 20, 560, 0.6, 6); burst(en.x, en.y - 10, '#59e6ff', 30, { speed: 260, life: 0.5 }); shake(6, 0.25); Sfx.play('zap'); yell(en, 'OVERCHARGE!', '#67e8f9');
      } };
      return true;
    }
    if (e.t2 <= 0) {
      e.t2 = H ? 8.5 : 11; const dur = H ? 1.6 : 1.9;
      partyAlive().forEach(m => tgPush({ x: m.x, y: m.y + 8, radius: 64, duration: dur, damage: e.damage * (H ? 1.9 : 1.7), owner: e.id }));
      e.act = { kind: 'arc', t: 0, dur: 0.6 }; yell(e, 'ARC FIELD!', '#7dd3fc'); Sfx.play('zap'); return true;
    }
    return false;
  },
  prest(e, dt, target) {
    const H = e.hard, pct = e.hp / e.maxHp, ph = pct > 0.6 ? 1 : pct > 0.3 ? 2 : 3;
    if (ph > (e.ph || 1)) {
      e.ph = ph; Sfx.play('boss_phase'); shake(5, 0.3);
      if (ph === 2) { yell(e, 'The cells are rupturing! Feed them to the engine!', '#67e8f9'); mdSpawnAdds(e, 'drawcell', H ? 3 : 2); e.t3 = 2.5; e.t4 = 18; }
      else { yell(e, 'Overpressure! Faster! FASTER!', '#fb923c'); e.t1 = Math.min(e.t1, 2.5); e.t3 = Math.min(e.t3, 1.5); }
    }
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; return true; }
    e.t1 -= dt;
    if (e.t1 <= 0) {
      e.t1 = (ph === 1 ? 8 : ph === 2 ? 11 : 6.5) * (H ? 0.82 : 1);
      e.cast = { name: 'Grid Discharge', timer: 0, duration: ph === 3 ? (H ? 1.6 : 1.9) : (H ? 2.2 : 2.6), type: 'special', onDone: en => {
        state.party.forEach(m => { if (m.hp > 0) { damagePartyMember(m, en.damage * (H ? 1.75 : 1.55)); addFx({ type: 'line', x1: MD.rig.x, y1: MD.rig.y - 90, x2: m.x, y2: m.y - 10, color: '#59e6ff', dur: 0.35, width: 4 }); } });
        burst(en.x, en.y - 20, '#59e6ff', 24, { speed: 220, life: 0.5 }); shake(5, 0.22); Sfx.play('zap'); yell(en, 'GRID DISCHARGE!', '#67e8f9');
      } };
      return true;
    }
    if (ph >= 2) {
      e.t3 -= dt; e.t4 -= dt;
      if (e.t3 <= 0) {
        e.t3 = (ph === 2 ? 5 : 3.5) * (H ? 0.8 : 1);
        const alive = partyAlive(), n = (ph === 2 ? 3 : 4) + (H ? 1 : 0), dur = H ? 1.5 : 1.8;
        for (let i = 0; i < n && alive.length; i++) {
          const m = alive[i % alive.length], far = i >= alive.length, a = Math.random() * Math.PI * 2, r = far ? 70 + Math.random() * 150 : Math.random() * 24;
          const p = mdClampToRoom(e, m.x + Math.cos(a) * r, m.y + 8 + Math.sin(a) * r, 30);
          tgPush({ x: p.x, y: p.y, radius: 72, duration: dur + i * 0.06, damage: e.damage * (H ? 1.9 : 1.7), owner: e.id });
        }
        e.act = { kind: 'rupture', t: 0, dur: 0.4 }; spawnText(MD.rig.x, MD.rig.y - 130, 'CELL RUPTURE!', '#67e8f9', 14); return true;
      }
      if (e.t4 <= 0) { e.t4 = H ? 15 : 18; mdSpawnAdds(e, 'drawcell', 2); yell(e, 'More cells! Feed the engine!', '#67e8f9'); }
    }
    return false;
  }
};
