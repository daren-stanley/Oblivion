#!/usr/bin/env python3
"""Campaign simulator: plays battle after battle with the real save, base and all: jobs, repairs, power, crew and levels.
It answers: can a player get stuck, and is there always something to do? Setup as in tools/sim.py.
Run: python3 tools/campaign.py [battles, default 24] [good|fair|poor] [new|broke|tug] [minutes at home between battles, default 5]
  good: counters and docking, answers the hardest call (an easier one after a defeat).  fair: the same orders only every 8 seconds, never docks, answers the middle call.
  poor: fighters one by one, answers the light call.  All of them jump home when the base is raided, and start every job they can pay for
  new: a fresh save.  broke: 15 wins, everything a wreck, empty stores.  tug: the base has just got its engines; goes to the planets, and saves up for the next steps
"""
import sys
import sim
from playwright.sync_api import sync_playwright

sim.HOOK = '\nwindow.T={ships,st,rooms,tickBattle,startBattle,focusTargetOnAll,fireSalvo,orderAttack,orderDock,state,U,C,BASE,sendAid,jumpHome,goHome};'
RUN = """async([n,skill,start,rest])=>{const {ships,st,state,U,BASE:B}=T,log=[];
state.rename({});
if(start==='broke')state.edit(s=>{s.battles=s.wins=15;s.assists=9;s.drive=true;s.size={stores:2,quarters:2};s.res.energy=0;for(const x of s.ships){x.hull=0;if(x.kind!=='mothership')x.wreck=true}for(const k of ['fighter','corvette','mothership'])s.tech[k]=Object.fromEntries(U.branchStats(k).map(q=>[q,1]))});
if(start==='tug')state.edit(s=>{s.battles=s.wins=14;s.assists=10;s.drive=true;s.cls=4;s.solar=3;s.size={stores:3,quarters:2};for(const m of s.crew)m.xp=14;for(const k of ['fighter','corvette','mothership'])s.tech[k]=Object.fromEntries(U.branchStats(k).map(q=>[q,2]))});
const foe=(k)=>ships.find(s=>s.alive&&s.team==='enemy'&&(!k||s.kind===k)),every=skill==='good'?72:288;let spill=0,dry=0;
const jobs=()=>{const s=state.get(),L=['build:drive',...B.builds(s).filter(b=>s.ships.some(x=>x.wreck&&x.model===b.id)).map(b=>'build:'+b.id),'panels','grow:stores','grow:quarters','build:kf2','build:kf1','build:corvette'];
 if(start==='tug'){L.length=0;L.push('class',...B.builds(s).filter(b=>s.ships.some(x=>x.wreck&&x.model===b.id)).map(b=>'build:'+b.id));if(s.jobs.base||!B.nextClass(s))L.push('build:kf1','grow:quarters');if(s.cls>4)L.push('build:kf1','build:corvette')}for(const j of L)state.job(j);const v=state.get();if(start==='tug'&&B.nextClass(v)&&!v.jobs.base)return;let best=null;for(const k of B.labKinds(v))for(const q of U.branchStats(k)){const c=U.techCost(k,q,(v.tech[k]||{})[q]||0);if(!c)continue;const p=Object.values(c).reduce((a,x)=>a+x,0);if(B.canPay(v,c)&&(!best||p<best[1]))best=['tech:'+k+':'+q,p]}if(best)state.job(best[0])};
for(let b=0;b<n;b++){await new Promise(r=>setTimeout(r,20));
 T.goHome(false);
 for(let m=0;m<rest*4;m++){jobs();state.edit(s=>B.advance(s,15));state.news()}
 for(let g=0;g<400&&(state.get().ships[0].hull<.25||!T.rooms.ready(state.get()).length);g++)state.edit(s=>B.advance(s,15));
 let v=state.get(),kind='h';if(B.power(v).net<0)dry++;
 const jumped=()=>{for(let g=0;st.jump&&g<400;g++)T.tickBattle(1/36);if(st.jump)throw Error('stuck in a jump')};
 if(v.drive){const c=state.calls();let pick=Math.min(c.length-1,Math.max(0,{good:2,fair:1,poor:0}[skill]-v.rough));if(start==='tug')pick=v.rough?0:c[1].tier==='siege'&&B.bays(v)<7?2:1;kind=c[pick].tier.slice(0,2)+(T.C.COLONIES[c[pick].colony].far?'@'+c[pick].colony.slice(0,2):'');T.rooms.ui.target=pick;T.rooms.ui.room='deck';T.rooms.press('accept');T.rooms.press('go');jumped()}else T.startBattle({mission:T.C.raidMission()});
 v=state.get();const had=v.ships.filter(x=>v.away.includes(x.id)&&x.kind!=='mothership'),tag=had.filter(x=>!x.wreck).length+(had.some(x=>x.wreck)?'+'+had.filter(x=>x.wreck).length+'W':'');let t=0,i=0;
 while(!st.winner&&t<600){T.tickBattle(1/36);t+=1/36;if(st.alert){T.jumpHome();jumped();kind+='>h';continue}if(++i%every)continue;if(skill!=='poor')T.fireSalvo();
  if(skill==='poor'){st.selectedEnemy=foe('fighter')||foe();if(st.selectedEnemy)T.focusTargetOnAll();continue}
  for(const a of ships){if(!a.alive||a.team!=='ally'||a.docking||a.docked||a.kind==='station')continue;
   if(skill==='good'&&a.kind!=='mothership'&&a.hp<a.maxHp*.35){T.orderDock(a);continue}
   const want={fighter:['fighter','mothership','corvette'],corvette:['fighter','corvette','mothership'],mothership:['corvette','mothership','fighter']}[a.kind];
   T.orderAttack(a,want.map(foe).find(Boolean))}}
 state.edit(s=>B.advance(s,t));if(st.report)for(const r of st.report.rows)spill+=r.lost;
 {const c=state.get().cls;if(start==='tug'&&c!==window.CC){window.CC=c;log.push('['+c+']')}}
 log.push((st.winner==='ally'?'W':st.report&&st.report.why==='forfeit'?'f':'-')+kind+tag)}
const v=state.get(),lv=v.crew.map(B.levelOf).sort((a,b)=>b-a);return [log.join(' '),v.wins+' of '+n+', step '+v.cls+', planets '+v.far.join('/')+', upgrades '+Object.values(v.tech).reduce((a,k)=>a+Object.values(k).reduce((x,y)=>x+y,0),0)+', ships '+v.ships.slice(1).map(B.shortName).join('/')+', crew levels '+lv.join('')+', stores size '+v.size.stores+', beds '+B.beds(v)+', solar '+v.solar+', drifted away '+spill+', short of power '+dry+'x, energy '+Math.floor(v.res.energy)]}"""

n = int(sys.argv[1]) if len(sys.argv) > 1 else 24
skill = sys.argv[2] if len(sys.argv) > 2 else 'fair'
start = sys.argv[3] if len(sys.argv) > 3 else 'new'
rest = float(sys.argv[4]) if len(sys.argv) > 4 else 5
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    print(f'{skill} player, {start} save, {rest:g} min at home. W won, f forfeited, - station lost; h home raid, li fa he se sm sk call tier, >h jumped home; ships sent, W wrecks', flush=True)
    for _ in range(3):
        c = b.new_context(viewport={'width': 300, 'height': 200})
        pg = c.new_page()
        pg.route('**/*', sim.serve)
        pg.goto('http://localhost/?sky=0.05')
        pg.wait_for_function('window.T')
        log, rest_ = pg.evaluate(RUN, [n, skill, start, rest])
        print(f'{log}\n   wins {rest_}', flush=True)
        c.close()
    b.close()
