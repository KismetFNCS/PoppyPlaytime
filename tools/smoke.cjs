// Fast smoke test: boot, then start every stage from level select, let each run a few seconds in gameplay,
// and report page errors per stage. usage: node tools/smoke.cjs [index.html] [seconds per stage] [shotDir]
const { chromium } = require('playwright');
const path = require('path');
const file = path.resolve(process.argv[2] || 'index.html'), secs = parseFloat(process.argv[3] || '4'), shots = process.argv[4];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  let errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await p.goto('file://' + file);
  await p.waitForFunction('window.__TEST__ && window.__TEST__.ready === true', null, { timeout: 180000 });
  console.log('boot errors:', errs.length ? errs : 'none'); errs = [];
  const stages = await p.evaluate(() => [...document.querySelectorAll('[data-act^="level:"]')].map(e => [e.getAttribute('data-act').slice(6), e.textContent.trim()]));
  let bad = 0;
  for (const [n, name] of stages) {
    await p.evaluate(n => { Game.uiAction('level:' + n); }, n);
    for (let t = 0; t < secs; t += 0.5) {
      await p.waitForTimeout(500);
      // skip cutscenes / tapes so the stage itself runs
      await p.evaluate(() => { try { if (typeof Cutscene !== 'undefined' && Cutscene.active && Cutscene.skip) Cutscene.skip(); if (state === STATE.CINEMATIC_VHS && typeof Game.uiAction === 'function') Game.uiAction('skip'); } catch (e) {} });
    }
    const st = await p.evaluate(() => ({ state, stage: Game.stage, sector: typeof Streaming !== 'undefined' ? Streaming.current : -1 }));
    if (shots) await p.screenshot({ path: path.join(shots, 'stage-' + n + '.png') });
    console.log((errs.length ? 'ERR  ' : 'ok   ') + 'level:' + n + ' ' + name + ' -> ' + JSON.stringify(st) + (errs.length ? '\n     ' + [...new Set(errs)].slice(0, 4).join('\n     ') : ''));
    if (errs.length) bad++; errs = [];
  }
  console.log(bad ? bad + ' stage(s) with errors' : 'all stages clean');
  await b.close(); process.exit(bad ? 1 : 0);
})();
