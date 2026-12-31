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
// the front door's pictures and lettering: {{ui:name}} in shell.html becomes that file of assets/ui as a data address
const MIME = { webp: 'image/webp', woff2: 'font/woff2' };
const page = shell.replace(/\{\{ui:([a-z0-9_]+\.([a-z0-9]+))\}\}/g, (m, f, x) => 'data:' + MIME[x] + ';base64,' + readFileSync(join(root, 'assets', 'ui', f)).toString('base64'));
// the sculpted meshes, carved beforehand (tools/bake_sculpts.mjs)
const sfile = join(root, 'assets', 'sculpts.bin');
const sculpts = existsSync(sfile) ? '\n<script type="application/octet-stream" id="sculptBake">' + readFileSync(sfile).toString('base64') + '</script>' : '';
const out = page.replace(marker, () => blobs + sculpts + '\n<script>\n' + body + '\n</script>');
writeFileSync(join(root, 'index.html'), out);
console.log('built index.html from ' + modules.length + ' modules and ' + models.length + ' models, ' + out.split('\n').length + ' lines, ' + (out.length / 1048576).toFixed(1) + ' MB');
