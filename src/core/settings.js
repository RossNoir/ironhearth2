// Project Ironhearth · core/settings.js: Device settings (volumes, XP rate, effects...) kept in localStorage.
import * as Sfx from '../sfx.js';

// XP rate (Options slider) is a device-wide setting
export const SETTINGS_KEY = 'ironhearth_settings';
export const settings = { xpRate: 1, musicVol: 0.7, musicMuted: false, v: 2, sfxVol: 0.7, shake: true, effects: 'full', atmo: 'full' };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}); } catch (_) {}
Sfx.setVolume(settings.sfxVol ?? 0.7); Sfx.init();
if ((settings.v || 1) < 2) { settings.xpRate = 1; settings.v = 2; } // v0.8: 1× is now the designed pace
export function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (_) {} }
