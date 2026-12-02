// Project Ironhearth · render/fx.js: Particles and spell effects.
import * as Sfx from '../sfx.js';
import { ctx } from '../core/canvas.js';
import { state } from '../core/state.js';
import { settings } from '../core/settings.js';
import { CLASS_DEFS } from '../data/classes.js';

// ==================== VISUAL EFFECTS ====================
// Particles glow additively; `state.fx` holds shaped effects (rings, beams, slashes, lines, meteors, heal columns).
export const reducedFx = () => settings.effects === 'reduced';
export function burst(x, y, color, n, o = {}) {
  if (state.particles.length > (reducedFx() ? 160 : 520)) return;
  if (reducedFx()) n = Math.ceil(n * 0.4);
  for (let i = 0; i < n; i++) {
    const a = o.angle != null ? o.angle + (Math.random() - 0.5) * (o.spread ?? 6.28) : Math.random() * 6.28, sp = (o.speed || 110) * (0.4 + Math.random() * 0.8);
    const life = (o.life || 0.5) * (0.6 + Math.random() * 0.7);
    state.particles.push({ x: x + (o.jitter ? (Math.random() - 0.5) * o.jitter : 0), y: y + (o.jitterY ? (Math.random() - 0.5) * o.jitterY : 0),
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (o.vy || 0), color, size: (o.size || 3) * (0.6 + Math.random() * 0.8), life, maxLife: life,
      grav: o.grav || 0, drag: o.drag || 0, glow: o.glow !== false });
  }
}
export function addFx(o) { if (state.fx.length > 70) state.fx.shift(); o.t = 0; state.fx.push(o); return o; }
export const ring = (x, y, color, r0, r1, dur = 0.45, width = 3, ground = true) => addFx({ type: 'ring', x, y, color, r0, r1, dur, width, ground });
export function healFx(m, big) { addFx({ type: 'column', m, dur: big ? 0.8 : 0.55, color: '#4ade80', h: big ? 90 : 60 }); burst(m.x, m.y + 10, '#86efac', big ? 12 : 6, { angle: -Math.PI / 2, spread: 1.2, speed: 70, life: 0.7, size: 3, jitter: 26 }); }
export function levelBeam(m, small = false) {
  addFx({ type: 'beam', m, dur: small ? 1.4 : 2.4, w: small ? 16 : 28, h: small ? 150 : 300, color: '#fde047' });
  ring(m.x, m.y + 14, '#fde047', 10, small ? 60 : 110, 0.8, 4);
  if (!small) state.delayed.push({ t: 0.45, fn: () => ring(m.x, m.y + 14, '#fef9c3', 10, 140, 0.9, 3) });
}
export function shake(mag = 4, dur = 0.14) { if (settings.shake === false) return; state.shakeT = dur; state.shakeMag = mag; }
// Per-ability look & sound (called once a skill actually fires)
export function castFx(caster, id, target) {
  const tx = target ? target.x : caster.x, ty = target ? target.y : caster.y;
  switch (id) {
    case 'shieldSlam': addFx({ type: 'slash', x: tx, y: ty, ang: Math.atan2(ty - caster.y, tx - caster.x), r: 34, dur: 0.2, color: '#fcd34d', w: 6 }); burst(tx, ty, '#f59e0b', 10, { speed: 160 }); Sfx.play('hit_heavy'); break;
    case 'cleave': addFx({ type: 'slash', x: caster.x, y: caster.y, ang: caster.facing > 0 ? 0 : Math.PI, r: 70, arc: 2.4, dur: 0.22, color: '#e2e8f0', w: 7 }); Sfx.play('cleave'); break;
    case 'battleShout': ring(caster.x, caster.y + 10, '#fbbf24', 20, 170, 0.6, 5); burst(caster.x, caster.y, '#fde68a', 16, { speed: 200, life: 0.5 }); Sfx.play('shout'); break;
    case 'taunt': if (target) { addFx({ type: 'line', a: caster, b: target, dur: 0.4, color: '#ef4444' }); ring(tx, ty + 10, '#ef4444', 6, 46, 0.4, 3); } Sfx.play('taunt'); break;
    case 'shieldBash': burst(tx, ty, '#fde047', 8, { speed: 140 }); Sfx.play('hit_heavy'); break;
    case 'aegisWall': ring(caster.x, caster.y, '#60a5fa', 30, 60, 0.5, 4, false); burst(caster.x, caster.y, '#93c5fd', 14, { speed: 90 }); Sfx.play('aegis'); break;
    case 'fireball': burst(caster.x + caster.facing * 14, caster.y - 6, '#fb923c', 8, { speed: 60 }); Sfx.play('fireball'); break;
    case 'frostNova': {
      const r = CLASS_DEFS.arcanist.skills.find(k => k.id === 'frostNova').range || 140;
      ring(caster.x, caster.y + 10, '#bae6fd', 12, r, 0.5, 6); ring(caster.x, caster.y + 10, '#ffffff', 8, r * 0.7, 0.4, 2);
      burst(caster.x, caster.y, '#e0f2fe', 26, { speed: 260, life: 0.45, size: 3.5 }); Sfx.play('frost'); break;
    }
    case 'blinkBarrier': ring(caster.x, caster.y, '#c084fc', 28, 40, 0.4, 4, false); Sfx.play('shield'); break;
    case 'counterspell': burst(tx, ty, '#c084fc', 10, { speed: 150 }); break;
    case 'meteor': break; // meteor fx is spawned with its delayed impact
    case 'smite': Sfx.play('smite'); break;
    case 'renew': Sfx.play('renew'); break;
    case 'prayerOfHealing': ring(caster.x, caster.y + 10, '#86efac', 20, 190, 0.7, 5); Sfx.play('prayer'); break;
    case 'silenceDispel': burst(tx, ty, '#fef08a', 8, { speed: 120 }); break;
    case 'divineHalo': ring(caster.x, caster.y + 10, '#fde047', 20, 220, 0.8, 6); ring(caster.x, caster.y + 10, '#ffffff', 10, 160, 0.6, 2); Sfx.play('halo'); break;
  }
}
export function impactFx(pr) {
  const t = pr.target;
  if (pr.kind === 'fire') { burst(t.x, t.y, '#fb923c', 18, { speed: 170, life: 0.45 }); burst(t.x, t.y, '#fde047', 8, { speed: 90 }); ring(t.x, t.y + 8, '#f97316', 6, 44, 0.35, 3); Sfx.play('fire_hit'); }
  else if (pr.kind === 'arcane') { burst(t.x, t.y, '#d8b4fe', 9, { speed: 120, life: 0.35 }); Sfx.play('arcane_hit'); }
  else if (pr.kind === 'holy') { burst(t.x, t.y, '#fef08a', 12, { speed: 130 }); ring(t.x, t.y + 8, '#fde047', 4, 34, 0.3, 2); Sfx.play('holy_hit'); }
  else burst(t.x, t.y, pr.color, 6, { speed: 100, life: 0.3 });
}
export function updateFx(dt) {
  if (state.shakeT > 0) state.shakeT -= dt;
  for (let i = state.fx.length - 1; i >= 0; i--) {
    const f = state.fx[i]; f.t += dt;
    if (f.type === 'beam' && f.m && !reducedFx()) {   // sparkles rising through the beam
      f.acc = (f.acc || 0) + dt;
      while (f.acc > 0.03) { f.acc -= 0.03; burst(f.m.x + (Math.random() - 0.5) * f.w * 1.6, f.m.y + 10, Math.random() < 0.5 ? '#fde047' : '#ffffff', 1, { angle: -Math.PI / 2, spread: 0.3, speed: 220, life: 0.8, size: 3 }); }
    }
    if (f.type === 'meteor' && f.t >= f.dur && !f.done) { f.done = true; f.onHit && f.onHit(); }
    if (f.t >= f.dur + (f.type === 'meteor' ? 0.05 : 0)) state.fx.splice(i, 1);
  }
}
export function drawFx(ground) {
  for (const f of state.fx) {
    const k = Math.min(1, f.t / f.dur);
    if (f.type === 'ring' && f.ground === ground) {
      const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - k, 2));
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = f.color; ctx.lineWidth = f.width * (1 - k * 0.5);
      ctx.beginPath(); if (ground) ctx.ellipse(f.x, f.y, r, r * 0.5, 0, 0, Math.PI * 2); else ctx.arc(f.x, f.y, r, 0, Math.PI * 2); ctx.stroke();
    } else if (ground) continue;
    else if (f.type === 'beam') {
      const m = f.m, a = k < 0.12 ? k / 0.12 : k > 0.7 ? (1 - k) / 0.3 : 1, w = f.w * (0.85 + Math.sin(f.t * 18) * 0.15);
      const g = ctx.createLinearGradient(0, m.y - f.h, 0, m.y + 16);
      g.addColorStop(0, 'rgba(253, 224, 71, 0)'); g.addColorStop(0.35, 'rgba(253, 224, 71, 0.45)'); g.addColorStop(0.8, 'rgba(254, 249, 195, 0.5)'); g.addColorStop(1, 'rgba(254, 249, 195, 0.25)');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
      ctx.fillStyle = g; ctx.fillRect(m.x - w, m.y - f.h, w * 2, f.h + 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'; ctx.fillRect(m.x - w * 0.2, m.y - f.h * 0.9, w * 0.4, f.h * 0.9 - 30);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + 14, w * 2.2, w * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else if (f.type === 'column') {
      const m = f.m, a = (1 - k) * 0.7, g = ctx.createLinearGradient(0, m.y - f.h, 0, m.y + 16);
      g.addColorStop(0, 'rgba(74, 222, 128, 0)'); g.addColorStop(1, 'rgba(134, 239, 172, 0.8)');
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(m.x - 14, m.y - f.h, 28, f.h + 16);
      ctx.globalCompositeOperation = 'source-over';
    } else if (f.type === 'slash') {
      const arc = f.arc || 1.6, a0 = f.ang - arc / 2 + arc * k * 0.3;
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = f.w * (1 - k * 0.6); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.8 + k * 0.3), a0, a0 + arc * Math.min(1, k * 2.5)); ctx.stroke(); ctx.lineCap = 'butt';
    } else if (f.type === 'arrowdrop') {   // v0.17 Volley: an arrow falling into the ground
      const y = f.y - 90 * (1 - k); ctx.globalAlpha = k < 0.85 ? 1 : (1 - k) / 0.15;
      ctx.strokeStyle = '#7d5232'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x - 4, y - 18); ctx.lineTo(f.x, y); ctx.stroke();
      ctx.strokeStyle = '#d9f99d'; ctx.beginPath(); ctx.moveTo(f.x - 7, y - 18); ctx.lineTo(f.x - 4, y - 18); ctx.lineTo(f.x - 2, y - 22); ctx.stroke();
    } else if (f.type === 'line') {
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y - 8); ctx.lineTo(f.b.x, f.b.y - 8); ctx.stroke();
    } else if (f.type === 'meteor') {
      const sx = f.x - 160, sy = f.y - 340, x = sx + (f.x - sx) * k, y = sy + (f.y - sy) * k;
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
      for (let j = 1; j <= 5; j++) { const kk = Math.max(0, k - j * 0.04); ctx.fillStyle = `rgba(249, 115, 22, ${0.35 - j * 0.05})`; ctx.beginPath(); ctx.arc(sx + (f.x - sx) * kk, sy + (f.y - sy) * kk, 14 - j, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.25 + k * 0.4; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y + 8, 125 * k, 62 * k, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
// Casting runes under anyone mid-cast (you and enemies)
export function drawRunes(x, y, color, t, r = 22) {
  ctx.save(); ctx.translate(x, y + 14); ctx.scale(1, 0.5); ctx.rotate(t * 2.2);
  ctx.globalAlpha = 0.75; ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.fillStyle = color; ctx.fillRect(Math.cos(a) * r * 0.82 - 2, Math.sin(a) * r * 0.82 - 2, 4, 4); }
  ctx.restore(); ctx.globalAlpha = 1;
}
