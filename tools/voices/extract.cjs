// Collect every (speaker, text) pair the game can speak, from the source files.
// usage: node extract.cjs <repo>/src  > lines.json
//        node extract.cjs <repo>/src --js <repo>/src/98_voice_lines.js   (the table Settings > Voices records from)
const fs = require('fs'), path = require('path');
const acorn = require('acorn'), walk = require('acorn-walk');
const dir = process.argv[2];
const files = fs.readdirSync(dir).filter(f => /^\d+_.*\.js$/.test(f) && f !== '98_voice_lines.js' && f !== '65_voicelab.js').sort();   // (never its own output, nor the page that lists the cast)
const all = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const SPK = new Set();
for (const m of all.matchAll(/^\s*([A-Z][A-Z_]+): \{ name: '/gm)) SPK.add(m[1]);
for (const m of all.matchAll(/\{ ([A-Z][A-Z_]+): \{ name: '/g)) SPK.add(m[1]);

const out = new Map(); const misses = [];
function add(spk, text, file) {
  if (typeof text !== 'string' || !/[a-z]/i.test(text)) return;
  const k = spk + '\u0000' + text;
  if (!out.has(k)) out.set(k, { s: spk, t: text, f: file });
}
// all string values a node can evaluate to (literal, template without holes, ?:, ||, + of literals)
function strs(n) {
  if (!n) return null;
  if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
  if (n.type === 'TemplateLiteral') return n.expressions.length ? null : [n.quasis.map(q => q.value.cooked).join('')];
  if (n.type === 'ConditionalExpression') { const a = strs(n.consequent), b = strs(n.alternate); return a || b ? [...(a || []), ...(b || [])] : null; }
  if (n.type === 'LogicalExpression') { const a = strs(n.left), b = strs(n.right); return a || b ? [...(a || []), ...(b || [])] : null; }
  if (n.type === 'BinaryExpression' && n.operator === '+') { const a = strs(n.left), b = strs(n.right); if (a && b && a.length === 1 && b.length === 1) return [a[0] + b[0]]; return null; }
  return null;
}
const isSpk = n => n && n.type === 'Literal' && typeof n.value === 'string' && SPK.has(n.value);
function pairs(list, file) {
  for (let i = 0; i < list.length - 1; i++) {
    if (isSpk(list[i])) { const t = strs(list[i + 1]); if (t) t.forEach(x => add(list[i].value, x, file)); else if (list[i + 1] && list[i + 1].type === 'TemplateLiteral') misses.push(file + ': template for ' + list[i].value); }
  }
}
// arrays (possibly nested) of strings or [speaker, text] pairs under a known speaker
function underSpeaker(spk, n, file) {
  if (!n) return;
  if (n.type === 'ArrayExpression') {
    if (isSpk(n.elements[0])) { pairs(n.elements, file); return; }
    for (const e of n.elements) { const t = strs(e); if (t) t.forEach(x => add(spk, x, file)); else underSpeaker(spk, e, file); }
  }
}
// line tables of plain strings that one speaker always says (the call site picks a line at run time)
const TABLES = { USHER_NAME_LINES: 'USHER', USHER_MONITOR_LINES: 'USHER', USHER_LINES: 'USHER', USHER_YARD_LINES: 'USHER', HB_LINES: 'USHER',
  WATCH_LINES: 'SPOOLWRIGHT', HOST_UV: 'HARLAN', HOST_DARK: 'HARLAN', HOST_HINT: 'HARLAN', HOST_LORE: 'HARLAN', COMPANION_LINES: 'THIMBLE', BUDDY_LINES: 'THIMBLE', SERAPH_LINES: 'SERAPH', BELFRY_LINES: 'CHERUB' };
function table(spk, n, file) {
  if (!n) return;
  const t = strs(n); if (t) { t.forEach(x => add(spk, x, file)); return; }
  if (n.type === 'ArrayExpression') { if (isSpk(n.elements[0])) return; n.elements.forEach(e => table(spk, e, file)); }
  else if (n.type === 'ObjectExpression') n.properties.forEach(p => p.type === 'Property' && table(spk, p.value, file));
}
for (const f of files) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true }); }
  catch (e) { console.error('parse fail', f, e.message); continue; }
  walk.full(ast, n => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && TABLES[n.id.name]) table(TABLES[n.id.name], n.init, f);
    if (n.type === 'CallExpression' || n.type === 'NewExpression') pairs(n.arguments, f);
    else if (n.type === 'ArrayExpression') pairs(n.elements, f);
    else if (n.type === 'ObjectExpression') {
      const P = {};
      for (const p of n.properties) if (p.type === 'Property') { const k = p.key.name || p.key.value; P[k] = p.value; if (SPK.has(k)) underSpeaker(k, p.value, f); }
      for (const vk of ['voice', 'speaker', 'who', 'spk', 'by']) {
        if (isSpk(P[vk])) {
          const def = P[vk].value, over = {};
          if (P.voices && P.voices.type === 'ObjectExpression') for (const p of P.voices.properties) { const k = p.key.value !== undefined ? p.key.value : p.key.name; if (isSpk(p.value)) over[k] = p.value.value; }
          for (const lk of ['lines', 'text', 'line', 'say']) {
            const L = P[lk]; if (!L) continue;
            if (L.type === 'ArrayExpression') L.elements.forEach((e, i) => { const t = strs(e); if (t) t.forEach(x => add(over[i] || def, x, f)); });
            else { const t = strs(L); if (t) t.forEach(x => add(def, x, f)); }
          }
        }
      }
    }
  });
}
// the name-reveal rewrite (see nameless() in 18_characters.js)
function nameless(speaker, text) {
  const who = speaker === 'USHER' || speaker === 'STAFF' ? 'employee' : speaker === 'THIMBLE' ? 'bud' : speaker === 'SPOOLWRIGHT' || speaker === 'SERAPH' ? 'little worker' : speaker === 'CHERUB' || speaker === 'CHERUB_COLD' ? 'sweetie' : 'friend';
  return text.replace(/\bMr\.? Loveitz\b/g, speaker === 'USHER' ? 'employee' : who).replace(/\bR\. Loveitz\b/g, 'R. L-something').replace(/\bRichard\b/g, who).replace(/\bRich\b/g, who);
}
for (const v of [...out.values()]) { const n = nameless(v.s, v.t); if (n !== v.t) add(v.s, n, v.f); }
const res = [...out.values()];
console.error('speakers', [...SPK].join(' '));
console.error('lines', res.length, 'misses', misses.length);
const byS = {}; for (const r of res) byS[r.s] = (byS[r.s] || 0) + 1; console.error(JSON.stringify(byS));
const byF = {}; for (const r of res) byF[r.f] = (byF[r.f] || 0) + 1; console.error(JSON.stringify(byF));
const js = process.argv.indexOf('--js');
if (js > 0) {
  // who never speaks aloud: Starby only shows what he feels, and Samuel and the cherub are not in the levels
  const SILENT = new Set(['PIP', 'SERAPH', 'CHERUB', 'CHERUB_COLD']), T = {};
  for (const r of res) if (!SILENT.has(r.s)) (T[r.s] = T[r.s] || []).push(r.t);
  let o = '// GENERATED by tools/voices/extract.cjs --js - do not edit by hand.\n// Every line the cast says aloud, by speaker: what Settings > Voices records (see 65_voicelab.js).\nconst VOICE_LINES = {\n';
  for (const k of Object.keys(T)) o += k + ': [\n' + T[k].map(t => '  ' + JSON.stringify(t)).join(',\n') + '\n],\n';
  fs.writeFileSync(process.argv[js + 1], o.replace(/,\n$/, '\n') + '};\n');
} else process.stdout.write(JSON.stringify(res));
