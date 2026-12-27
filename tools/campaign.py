#!/usr/bin/env python3
"""Campaign simulator: plays battle after battle with the real save, rebuilding lost ships first and then buying upgrades.
It answers: can a player get stuck, and does rebuilding slow the tech tree too much? Setup as in tools/sim.py.
Run: python3 tools/campaign.py [battles, default 24] [good|fair|poor] [new|broke]
  good: counters and docking, answers the hardest call (an easier one after a defeat).  fair: the same orders only every 8 seconds, never docks, answers the middle call.
  poor: fighters one by one, answers the light call.  All of them jump home when Last Orders is raided
  new: a fresh save.  broke: 15 wins, one level of every upgrade, no ships, empty stores and a recovering hero
"""
import sys
import sim
from playwright.sync_api import sync_playwright

sim.HOOK = '\nwindow.T={ships,st,tickBattle,startBattle,focusTargetOnAll,orderAttack,orderDock,state,U,C,sendAid,jumpHome,goHome};'
RUN = """async([n,skill,start])=>{const {ships,st,state,U}=T,log=[],real=Date.now.bind(Date);let skip=0;Date.now=()=>real()+skip;
const kinds=Object.keys(U.BRANCHES);
if(start==='broke'){const tech={};for(const k of kinds){tech[k]={};for(const s of U.branchStats(k))tech[k][s]=1}
 localStorage['oblivion.save']=JSON.stringify({battles:15,wins:15,drive:true,assists:9,hull:{share:0,at:Date.now()},tech,fleet:{fighter:0,corvette:0},res:{energy:0},heroes:{magpie1:Date.now()+3e5}})}
const foe=(k)=>ships.find(s=>s.alive&&s.team==='enemy'&&(!k||s.kind===k)),every=skill==='good'?72:288;
for(let b=0;b<n;b++){await new Promise(r=>setTimeout(r,20));
 T.goHome(false);if(!state.get().drive)state.fitDrive();while(state.hull()<T.C.DRIVE.minHull)skip+=5000;
 for(let more=true;more;){more=false;for(const k of ['fighter','corvette']){const v=state.get();if(v.fleet[k]<U.BUILD[k].fly&&state.build(k,U.buildCost(k,v.res)))more=true}}
 for(;;){const v=state.get();let best=null;for(const k of kinds)for(const s of U.branchStats(k)){const c=U.techCost(k,s,(v.tech[k]||{})[s]||0);if(!c||!state.canPay(c,v))continue;const p=Object.values(c).reduce((a,x)=>a+x,0);if(!best||p<best[3])best=[k,s,c,p]}
  if(!best||!v.drive)break;state.buy(...best)}
 const v=state.get(),had=v.fleet.fighter+'+'+v.fleet.corvette;const jumped=()=>{for(let g=0;st.jump&&g<400;g++)T.tickBattle(1/36);if(st.jump)throw Error('stuck in a jump')};let kind='h';
 if(v.drive){const c=state.calls(),pick=Math.max(0,{good:2,fair:1,poor:0}[skill]-v.rough);kind=c[pick].tier.slice(0,2);T.sendAid(pick);jumped()}else T.startBattle({mission:T.C.raidMission()});const hero=ships.some(s=>s.hero);let t=0,i=0;
 while(!st.winner&&t<600){T.tickBattle(1/36);t+=1/36;if(st.alert){T.jumpHome();jumped();kind+='>h';continue}if(++i%every)continue;
  if(skill==='poor'){st.selectedEnemy=foe('fighter')||foe();if(st.selectedEnemy)T.focusTargetOnAll();continue}
  for(const a of ships){if(!a.alive||a.team!=='ally'||a.docking||a.docked||a.kind==='station')continue;
   if(skill==='good'&&a.kind!=='mothership'&&a.hp<a.maxHp*.45){T.orderDock(a);continue}
   const want={fighter:['fighter','mothership','corvette'],corvette:['fighter','corvette','mothership'],mothership:['corvette','mothership','fighter']}[a.kind];
   T.orderAttack(a,want.map(foe).find(Boolean))}}
 skip+=(t+60)*1000;
 log.push((st.winner==='ally'?'W':st.report&&st.report.why==='forfeit'?'f':'-')+kind+had+(hero?'*':' '))}
const v=state.get();return [log.join(' '),v.wins+' of '+n+', stores '+Object.values(v.res).map(Math.floor).join('/'),kinds.reduce((a,k)=>a+Object.values(v.tech[k]||{}).reduce((x,y)=>x+y,0),0)]}"""

n = int(sys.argv[1]) if len(sys.argv) > 1 else 24
skill = sys.argv[2] if len(sys.argv) > 2 else 'fair'
start = sys.argv[3] if len(sys.argv) > 3 else 'new'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    print(f'{skill} player, {start} save. W won, f forfeited, - station lost; h home raid, li fa he se sm sk call tier, >h jumped home; Kestrels+Corvettes owned, * hero flying', flush=True)
    for _ in range(3):
        c = b.new_context(viewport={'width': 300, 'height': 200})
        pg = c.new_page()
        pg.route('**/*', sim.serve)
        pg.goto('http://localhost/')
        pg.wait_for_function('window.T')
        log, wins, tech = pg.evaluate(RUN, [n, skill, start])
        print(f'{log}  wins {wins}, upgrades {tech}', flush=True)
        c.close()
    b.close()
