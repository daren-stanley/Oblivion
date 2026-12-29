#!/usr/bin/env python3
"""Battle balance simulator: plays the real index.html headless and counts results.

Setup (once):  npm install --prefix /tmp/oblivion-sim three@0.170.0
               pip install playwright   (plus a Chromium: playwright install chromium)
Run:           python3 tools/sim.py [battles per approach, default 120] [raid, or brakk|pirate and a tier: brakk:light, pirate:heavy ...] [hero|nohero] [wins] [tech] [tactics] [fleet]
               wins: battles won so far, which makes the enemy tougher (default 0)
               tech: your levels: one number for every stat (default 0), or JSON like {"fighter":{"evasion":2}}
               tactics: formation,stance,height for your whole fleet (default loose,steady,level)
               fleet: Kestrels,Corvettes you send (default 3,1)
               HULL=0.5, LEVEL=5, MODEL=kf2 in the environment: hull they start with, pilot level, Kestrel model
               SALVO=1 in the environment: presses the Salvo button whenever it can
               AWAY=1 in the environment: Last Orders alone, with the fleet out

It injects a hook at the final `if (storySeen)` line of index.html and stops the
draw loop. If those lines change, update HOOK / page_source below.
Battles run in small batches on fresh pages because Restart leaks memory.
"""
import collections, json, mimetypes, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE = os.environ.get('THREE_DIR', '/tmp/oblivion-sim/node_modules/three')
BATCH, CAP, DT = 10, 900, 1 / 36   # battles per page, seconds cap, timestep
HOOK = '\nwindow.T={ships,st,tickBattle,startBattle,focusTargetOnAll,fireSalvo,orderAttack,orderDock,C,BASE};'

SIM = """async([mode,n,cap,dt,foeName,hero,wins,tech,tac,fleet])=>{const AWAY=%d,SALVO=%s;const {ships,st}=T,out=[],HULL=%h,xp=T.BASE.LEVELS[%l-1],MODEL='%m';
const UNITS=(f,hero)=>{const c=(n)=>Array.from({length:n},(_,i)=>({id:'x'+i,name:'x',xp,out:0,hero:null})),l=[{id:'m',kind:'mothership',model:null,n:1,hull:HULL,wreck:false,crew:[]}];for(let i=0;i<f.fighter;i++)l.push({id:'k'+(i+1),kind:'fighter',model:MODEL,n:i+1,hull:HULL,wreck:false,crew:i||!hero?c(1):[{...c(1)[0],hero:'magpie1'}]});for(let i=0;i<f.corvette;i++)l.push({id:'c'+(i+1),kind:'corvette',model:'corvette',n:i+1,hull:HULL,wreck:false,crew:c(3)});return l};
const foe=(k)=>ships.find(s=>s.alive&&s.team==='enemy'&&(!k||s.kind===k));
const focus=(e)=>{if(e){st.selectedEnemy=e;T.focusTargetOnAll()}};
for(let k=0;k<n;k++){await new Promise(r=>setTimeout(r,30));const [foeKind,tier]=foeName.split(':');T.startBattle({mission:foeKind==='raid'?T.C.raidMission():{kind:'assist',foe:foeKind,fleet:T.C.TIERS[tier||'heavy'].fleet,tier:tier||'heavy',colony:'halfway'},units:UNITS(fleet,hero),wins,tech});if(AWAY)for(const a of ships)if(a.team==='ally'&&a.kind!=='station'){a.alive=false;a.root.visible=false}for(const a of ships)if(a.team==='ally')[a.form,a.stance,a.height]=tac;

 if(mode==='focus mothership once')focus(foe('mothership'));
 let t=0,i=0,last=0;while(!st.winner&&t<cap){T.tickBattle(dt);t+=dt;
  if(SALVO&&st.time-(last||0)>2){last=st.time;T.fireSalvo()}
  if(mode==='focus fighters one by one'&&++i%72===0)focus(foe('fighter')||foe());
  if(mode==='use counters and dock'&&++i%72===0)for(const a of ships){
   if(!a.alive||a.team!=='ally'||a.docking||a.docked||a.kind==='station')continue;
   if(a.kind!=='mothership'&&(a.hp<a.maxHp*.45||(a.kind==='fighter'&&!a.torp&&!foe('fighter')&&foe('mothership')))){T.orderDock(a);continue}
   const want={fighter:['fighter','mothership','corvette'],corvette:['fighter','corvette','mothership'],mothership:['corvette','mothership','fighter']}[a.kind];
   T.orderAttack(a,want.map(foe).find(Boolean));}}
 out.push([(st.winner==='enemy'&&st.report.why)||st.winner||'unfinished',t,ships.filter(s=>!s.alive&&s.team==='ally'&&(s.kind==='fighter'||s.kind==='corvette')).length]);
 for(const s of ships)for(const k in s.hitOn||{}){const h=(window.H=window.H||{ally:{},enemy:{}})[s.team];h[k]=(h[k]||0)+s.hitOn[k]}
 for(const s of ships)if(s.shots){const c=(window.C=window.C||{})[(s.hero?'hero':s.team+' '+s.kind)]||=[0,0];c[0]+=s.shots;c[1]+=s.hits||0;}}
return out}""".replace('%s', os.environ.get('SALVO', '0')).replace('%d', os.environ.get('AWAY', '0')).replace('%h', os.environ.get('HULL', '1')).replace('%l', os.environ.get('LEVEL', '1')).replace('%m', os.environ.get('MODEL', 'kf1'))

def page_source():
    s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    loop = 'renderer.setAnimationLoop((now'
    i = s.rfind('if (storySeen) begin(); else playStory();')
    if i < 0 or loop not in s:
        sys.exit('index.html changed: update the hook in tools/sim.py')
    s = s[:i] + HOOK + s[i + len('if (storySeen) begin(); else playStory();'):]
    return s.replace(loop, 'window.LOOP=((now').encode()

def serve(route):
    u = route.request.url.split('?')[0]
    if u == 'http://localhost/':
        return route.fulfill(body=page_source(), content_type='text/html')
    p = (os.path.join(THREE, u.split('three@0.170.0/')[1]) if 'three@0.170.0/' in u
         else os.path.join(ROOT, u.replace('http://localhost/', '')))
    if not os.path.isfile(p):
        return route.fulfill(status=404, body='')
    route.fulfill(body=open(p, 'rb').read(), content_type=mimetypes.guess_type(p)[0] or 'text/plain')

def main():
    total = int(sys.argv[1]) if len(sys.argv) > 1 else 120
    foe = sys.argv[2] if len(sys.argv) > 2 else 'brakk'
    hero = (sys.argv[3] if len(sys.argv) > 3 else 'hero') == 'hero'
    wins = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    tech = json.loads(sys.argv[5]) if len(sys.argv) > 5 else 0
    tac = (sys.argv[6] if len(sys.argv) > 6 else 'loose,steady,level').split(',')
    fleet = dict(zip(['fighter', 'corvette'], map(int, (sys.argv[7] if len(sys.argv) > 7 else '3,1').split(','))))
    if isinstance(tech, int):
        stats = ['firepower', 'integrity', 'shield', 'critRate', 'critDamage', 'accuracy', 'evasion', 'speed']
        tech = {k: dict.fromkeys(stats, tech) for k in ['fighter', 'corvette', 'mothership', 'station']}
    print(f'{foe}, {"with" if hero else "without"} the hero, {total} battles each, after {wins} wins, {" ".join(tac)}, fleet {fleet["fighter"]}+{fleet["corvette"]}', flush=True)
    if not os.path.isdir(THREE):
        sys.exit('three not found: see Setup at the top of this file')
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        for mode in ['do nothing', 'focus mothership once', 'focus fighters one by one', 'use counters and dock']:
            res = []
            while len(res) < total:
                pg = b.new_page(viewport={'width': 300, 'height': 200})
                pg.route('**/*', serve)
                pg.goto('http://localhost/?sky=0.05')
                pg.wait_for_function('window.T')
                res += pg.evaluate(SIM, [mode, min(BATCH, total - len(res)), CAP, DT, foe, hero, wins, tech, tac, fleet])
                pg.close()
            c = collections.Counter(r[0] for r in res)
            lost = sum(r[2] for r in res) / len(res)
            med = sorted(r[1] for r in res)[len(res) // 2]
            pct = lambda k: f'{100 * c[k] / len(res):.0f}%'
            print(f"{mode:27} win {pct('ally'):>4}  forfeit {pct('forfeit'):>4}  station lost {pct('station'):>4}  unfinished {pct('unfinished'):>4}  median {med:.0f}s  ships lost {lost:.1f}", flush=True)
        b.close()

if __name__ == '__main__':
    main()
