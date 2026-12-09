// Concatenates the engine modules (src/NN_*.js, in numeric order) into the single-file game.
// Usage: node tools/build.mjs   ->  writes index.html at the repository root.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const shell = readFileSync(join(src, 'shell.html'), 'utf8');
const modules = readdirSync(src).filter(f => /^\d\d_.*\.js$/.test(f)).sort();
const body = modules.map(f => '// ===== module: ' + f + ' =====\n' + readFileSync(join(src, f), 'utf8').trimEnd()).join('\n\n');
const marker = '<!--@@SCRIPTS@@-->';
if (!shell.includes(marker)) throw new Error('shell.html is missing the script marker');
// the player's own models (assets/models/*.glb, see tools/shrink_models.mjs): baked in as base64 blocks that
// Models (src/50_models.js) decodes at boot
const mdir = join(root, 'assets', 'models');
const models = existsSync(mdir) ? readdirSync(mdir).filter(f => /^[a-z0-9_]+\.glb$/.test(f)).sort() : [];
const blobs = models.map(f => '<script type="application/octet-stream" class="glb-model" data-name="' + f.replace(/\.glb$/, '') + '">' + readFileSync(join(mdir, f)).toString('base64') + '</script>').join('\n');
const out = shell.replace(marker, () => blobs + '\n<script>\n' + body + '\n</script>');
writeFileSync(join(root, 'index.html'), out);
console.log('built index.html from ' + modules.length + ' modules and ' + models.length + ' models, ' + out.split('\n').length + ' lines, ' + (out.length / 1048576).toFixed(1) + ' MB');
