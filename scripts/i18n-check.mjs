// Lista os textos da interface que ainda não têm tradução em content/ui-strings.js.
// Uso: node scripts/i18n-check.mjs   (sai com código 1 se faltar alguma tradução)
import fs from 'node:fs';
import path from 'node:path';
import { UI } from '../content/ui-strings.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dirs = ['pages', 'components', 'utils'];
const extra = ['scripts/prerender.mjs'];
const files = [path.join(root, 'App.tsx'), ...extra.map((f) => path.join(root, f))];
for (const d of dirs) {
    for (const f of fs.readdirSync(path.join(root, d))) {
        if (/\.(tsx?|mjs|js)$/.test(f)) files.push(path.join(root, d, f));
    }
}

// t('...') e tr('...') com o texto em português entre aspas simples ou duplas.
const re = /\b(?:t|tr)\(\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
const missing = new Map();
for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(re)) {
        const key = m[2].replace(/\\(.)/g, '$1');
        const entry = UI[key];
        if (!entry || !entry.en || !entry.es) {
            if (!missing.has(key)) missing.set(key, path.relative(root, f));
        }
    }
}

if (missing.size === 0) {
    console.log('Todos os textos da interface têm tradução em inglês e espanhol.');
} else {
    console.log(`${missing.size} texto(s) sem tradução em content/ui-strings.js:`);
    for (const [k, f] of missing) console.log(`- ${JSON.stringify(k)} (${f})`);
    process.exitCode = 1;
}
