// Bakes the title song (assets/music/its_playwright.mp3, the player's own recording) into src/48_playwright_data.js.
// usage: node tools/ost/bake_song.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const mp3 = readFileSync(join(root, 'assets', 'music', 'its_playwright.mp3'));
writeFileSync(join(root, 'src', '48_playwright_data.js'), "// \"It's Playwright\": the title song, the player's own recording (assets/music/its_playwright.mp3), baked in by\n// tools/ost/bake_song.mjs. If a browser cannot decode it, MenuTheme renders the old synthesised record instead.\nconst PLAYWRIGHT_MP3 = '" + mp3.toString('base64') + "';\n");
console.log('baked', mp3.length, 'bytes');
