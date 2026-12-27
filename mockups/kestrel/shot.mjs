// Pictures of the Kestrel. Serve the repo on port 8130, three in /home/claude/work/node_modules; node mockups/kestrel/shot.mjs OUTDIR name=JSON ...
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const [out, ...L] = process.argv.slice(2), size = (process.env.SIZE || '900x800').split('x').map(Number);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
await p.route(/^https:/, (r) => { const m = r.request().url().match(/npm\/three@[^/]+\/(.*)/); m ? r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync('/home/claude/work/node_modules/three/' + m[1]) }) : r.abort(); });
await p.addInitScript(() => { self.KBASE = '../../'; }); await p.goto('http://localhost:8130/mockups/kestrel/index.html'); await p.waitForFunction('window.T', null, { timeout: 60000 });
for (const l of L) { const i = l.indexOf('='), n = l.slice(0, i); console.log(n, await p.evaluate((o) => T.shot(o), JSON.parse(l.slice(i + 1)))); await p.screenshot({ path: `${out}/${n}.png` }); }
await b.close();
