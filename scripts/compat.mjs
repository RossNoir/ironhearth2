// Guard against features the Retroid Pocket 3's old Android WebView (Android 11, ~Chrome 84-86) can't handle.
// Run after `npm run build`. CI runs it before building the APK.
import { readFileSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const bad = [];
const dir = 'dist/assets/';
for (const f of readdirSync(dir).filter(f => f.endsWith('.css'))) {
  const css = readFileSync(dir + f, 'utf8');
  if (/(^|[^a-z-])inset\s*:/.test(css)) bad.push('CSS: `inset` shorthand (Chrome 87+). Modals vanish without it.');
  if (css.includes(':where(') || css.includes(':is(')) bad.push('CSS: :where()/:is() (Chrome 88+). One bad selector drops the whole rule.');
  if (css.includes('aspect-ratio')) bad.push('CSS: aspect-ratio (Chrome 88+).');
}
// every game source file (v0.23.3: main.js is split into folders under src/)
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.js') ? [d + e.name] : []);
const js = walk('src/').map(f => readFileSync(f, 'utf8')).join('\n');
for (const [pat, why] of [[/\.roundRect\(/, 'ctx.roundRect (Chrome 99+)'], [/structuredClone\(/, 'structuredClone (Chrome 98+)'],
  [/\.replaceAll\(/, 'String.replaceAll (Chrome 85+)'], [/\.at\(-?\d/, 'Array.at (Chrome 92+)'], [/Object\.hasOwn\(/, 'Object.hasOwn (Chrome 93+)']]) {
  if (pat.test(js)) bad.push('JS: ' + why);
}
try { execSync('npx es-check es2019 "dist/assets/*.js"', { stdio: 'pipe' }); } catch (e) { bad.push('JS: bundle is not ES2019-compatible'); }

if (bad.length) { console.error('COMPAT FAIL\n - ' + bad.join('\n - ')); process.exit(1); }
console.log('COMPAT OK (no inset/:where/roundRect/newer-API issues; ES2019 bundle)');
