import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

// Old Android WebViews (the Retroid Pocket 3 on Android 11 can be stuck around Chrome 83-86) lack:
//  - the `inset` shorthand (Chrome 87): Tailwind's `inset-0` is how every modal is positioned
//  - `:where()` (Chrome 88): one unsupported selector invalidates the WHOLE rule (Tailwind's button reset)
// This plugin rewrites both into long-supported equivalents at build time.
const oldWebViewCompat = () => ({
  postcssPlugin: 'old-webview-compat',
  Declaration(decl) {
    if (decl.prop !== 'inset') return;
    const parts = decl.value.trim().split(/\s+/);
    if (parts.length !== 1) throw new Error('old-webview-compat: unsupported multi-value inset: ' + decl.value);
    for (const side of ['top', 'right', 'bottom', 'left']) decl.cloneBefore({ prop: side, value: parts[0] });
    decl.remove();
  },
  Rule(rule) {
    if (rule.selector.includes(':where(')) rule.selector = rule.selector.replace(/:where\(((?:[^()]|\([^()]*\))*)\)/g, '$1');
  }
});
oldWebViewCompat.postcss = true;

export default { plugins: [tailwindcss, autoprefixer, oldWebViewCompat()] };
