// Pictures of the base mockup. Serve the repo on port 8130, three in /home/claude/work/node_modules; SIZE=390x844 node mockups/base/shot.mjs OUTDIR 'name=JS' ...
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [out, ...L] = process.argv.slice(2), size = (process.env.SIZE || '1200x800').split('x').map(Number);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
await p.route(/^https:/, (r) => { const m = r.request().url().match(/npm\/three@[^/]+\/(.*)/); m ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/home/claude/work/node_modules/three/' + m[1]) }) : r.abort(); });
await p.goto('http://localhost:8130/mockups/base/index.html'); await p.waitForFunction('window.T', null, { timeout: 60000 });
for (const l of L) { const i = l.indexOf('='), n = l.slice(0, i); console.log(n, JSON.stringify(await p.evaluate(`(() => { const S = () => T.F.S; ${l.slice(i + 1)}; const q = T.settle(); return [q, 'overflow', document.documentElement.scrollWidth - innerWidth]; })()`))); await p.screenshot({ path: `${out}/${n}.png` }); }
await b.close();
