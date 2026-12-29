// The base on the page, for players without a headset: draws the plain data from lib/rooms.js as HTML. Its twin in VR is in lib/hud.js.
const { clock } = await import('./rooms.js' + new URL(import.meta.url).search);
const CSS = `
#hm{--back:rgba(3,22,13,.93);--line:#3a9a66;--head:#86f7ac;--text:#e6fff0;--dim:#a5cdb4;--sun:#ffbb33;--ink:#1c1200;--bad:#ff9a80;font:600 16px/1.35 "Saira Semi Condensed",system-ui,sans-serif;color:var(--text)}
#hm *{box-sizing:border-box;min-width:0}#hm button{font:inherit;color:var(--text);background:#0e3f29;border:1px solid var(--line);border-radius:7px;min-height:44px;padding:6px 14px}
#hm button:disabled{opacity:.5;cursor:default}#hm .hgo{background:var(--sun);border-color:var(--sun);color:var(--ink);font-weight:700;font-size:18px;width:100%;min-height:50px}
#hm h2,#hm h3,#hm p{margin:0}#hm h2{font-size:26px;line-height:1.1;font-weight:700;color:var(--head)}#hm h3{font-size:19px;line-height:1.2}
#hm small{display:block;font-size:14px;color:var(--dim);line-height:1.3}#hm .no{color:var(--bad)}
#hm .crt{background:var(--back);border:1px solid var(--line);border-radius:10px}#hm .crt::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:repeating-linear-gradient(rgba(0,14,6,.2) 0 1px,transparent 1px 3px)}
#hmTick{position:fixed;left:0;right:0;top:0;height:36px;overflow:hidden;background:rgba(32,16,3,.88);border-bottom:1px solid #b9762a;z-index:4;white-space:nowrap}
#hmTick div{display:inline-flex;animation:hmCrawl linear infinite}#hmTick:hover div,#hmTick:focus-within div{animation-play-state:paused}@keyframes hmCrawl{to{transform:translateX(-50%)}}
#hmTick button{min-height:35px;padding:0 34px 0 0;background:none;border:0;border-radius:0;color:#ffc56b;flex:none}#hmTick b{color:#ff8a6a}#hmTick time{color:#fff;margin-left:8px}
#hmPow{position:fixed;top:48px;left:50%;transform:translateX(-50%);width:min(430px,calc(100vw - 700px));min-width:330px;display:grid;grid-template-columns:auto 1fr;gap:3px 14px;align-items:center;padding:8px 16px!important;text-align:left;z-index:4;background:rgba(3,22,13,.78)!important;border-radius:10px!important}
#hmPow .net{grid-row:1/4;text-align:center;font-size:30px;line-height:1;font-weight:700;color:#6ff0a4}#hmPow .net small{font-size:13px;margin-top:3px}#hmPow.short .net{color:var(--bad)}#hmPow .ln{display:flex;justify-content:space-between;font-size:15px;line-height:1.2}
#hmPow i{height:10px;border-radius:5px;background:#6ff0a4;overflow:hidden;display:block}#hmPow.short i{background:#ff5a45}#hmPow i b{display:block;height:100%;background:var(--sun)}#hmPow em{font-style:normal;color:#ffe066}
#hmRes{position:fixed;right:14px;top:48px;width:214px;padding:10px 14px;z-index:3;font-size:15px;background:rgba(3,22,13,.6)!important}#hmRes h3{color:var(--head);margin-bottom:6px}
#hmRes button{display:grid;grid-template-columns:1fr auto;gap:1px 8px;width:100%;min-height:0;padding:5px 0;background:none;border:0;border-radius:4px;text-align:left}
#hmRes i{grid-column:1/-1;height:6px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}#hmRes i b{display:block;height:100%;background:var(--c)}#hmRes .full em{color:var(--sun)}#hmRes em{font-style:normal}#hmRes small{grid-column:1/-1}#hmRes .sym{display:none}
#hmPanel{position:fixed;left:14px;top:48px;bottom:88px;width:360px;display:flex;flex-direction:column;z-index:4;max-height:660px;height:fit-content}
#hmPanel header{display:flex;justify-content:space-between;gap:10px;padding:14px 14px 8px 18px}#hmPanel header>div{flex:1}#hmPanel header button{width:44px;padding:0;font-size:22px;flex:none}#hmPanel #hmBack{width:auto;padding:0 12px;font-size:16px}
#hmBody{padding:4px 18px 12px;overflow-y:auto;display:grid;gap:10px;align-content:start;grid-auto-rows:max-content}#hmFoot{padding:10px 18px 16px;display:grid;gap:6px;border-top:1px solid #1c5c3d;text-align:center}#hmFoot:empty{display:none}
#hm .hrow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;width:100%;text-align:left;padding:10px 12px;border:1px solid #1c5c3d;border-radius:7px;background:rgba(14,63,41,.45)}
#hm .hrow[aria-pressed=true]{border-color:var(--sun);background:#124a30}#hm .hrow>small{grid-column:1/-1;display:flex;justify-content:space-between;gap:10px}#hm .hrow>small>span:first-child{flex:1}#hm .hrow>em{font-style:normal;white-space:nowrap}
#hm .hbar{grid-column:1/-1;height:8px;border-radius:4px;background:#1c3a30;overflow:hidden}#hm .hbar b{display:block;height:100%}#hm .tick{display:inline-block;width:20px;height:20px;margin-right:8px;border:2px solid var(--line);border-radius:4px;vertical-align:-4px;text-align:center;line-height:16px;color:var(--ink)}#hm [aria-pressed=true] .tick{background:var(--sun);border-color:var(--sun)}
#hm .hrow,#hm .htabs button{position:relative}#hm .pips{display:inline-flex;gap:3px;margin-left:9px;vertical-align:2px}#hm .pips i{width:7px;height:7px;border-radius:50%;border:1px solid #5fb98a}#hm .pips .on{background:#6ff0a4;border-color:#6ff0a4}
#hm .two{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px;text-align:center}#hm .two button{padding:0;font-size:22px}#hm .hstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}#hm .hstats b{display:block;font-size:22px}
#hm .htabs{display:grid;grid-template-columns:repeat(4,auto);gap:5px}#hm .htabs button{padding:4px;font-size:14px}#hm .htabs [aria-pressed=true]{background:var(--sun);color:var(--ink);border-color:var(--sun)}
#hmNav{position:fixed;left:0;right:0;bottom:0;padding:10px 10px 16px;display:flex;justify-content:center;gap:8px;z-index:5;pointer-events:none}#hmNav button{pointer-events:auto;position:relative}#hmNav [aria-pressed=true]{background:#1c5c3d;border-color:var(--head)}
#hm .dot::before{content:"";position:absolute;right:-4px;top:-4px;width:13px;height:13px;border-radius:50%;background:var(--sun);border:2px solid #050811;z-index:2}
#hmCard{position:fixed;inset:0;display:grid;place-items:center;padding:14px;z-index:9;overflow:auto;background:rgba(2,5,12,.5)}#hmCard>div{position:relative;width:min(460px,100%);padding:22px;display:grid;gap:14px}
#hmCard ul{margin:0;padding:0;list-style:none;display:grid;gap:9px}#hmCard li{display:grid;grid-template-columns:62px 1fr auto;gap:0 10px;align-items:baseline}#hmCard li b{font-size:24px;text-align:right;color:var(--c)}#hmCard li small{grid-column:2/-1}#hmCard mark{background:var(--sun);color:var(--ink);border-radius:4px;padding:1px 7px;font-size:14px}#hm .hint{color:var(--sun)}
#hmCard form{display:grid;gap:12px}#hmCard .fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}#hmCard label{font-size:14px;color:var(--dim)}#hmCard label.big{grid-column:1/-1}#hmCard input{display:block;width:100%;margin-top:3px;padding:9px 11px;min-height:44px;font:600 17px "Saira Semi Condensed",system-ui,sans-serif;color:#fff;background:#06251a;border:1px solid var(--line);border-radius:7px}#hmCard .alt2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#hm button:focus-visible,#hm input:focus-visible{outline:3px solid #fff;outline-offset:2px}
body.home #allies,body.home #hostiles,body.home #hud,body.home .fight{display:none!important}body.home #bar{left:auto;right:4px;padding:10px 10px 16px;gap:6px}body.home #notices{top:auto;bottom:88px;z-index:6}
@media(min-width:941px){body.open #hmNav{left:384px;right:330px;gap:6px;flex-wrap:wrap-reverse}body.open #notices{left:calc(50% + 190px);max-width:calc(100vw - 420px)}}
@media(min-width:941px) and (max-width:1560px){body.home #bar{bottom:60px}body.open #hmNav{right:8px}}
@media(max-width:940px){
#hmTick{height:32px}#hmTick button{min-height:31px;font-size:15px}
#hmPow{top:38px;left:8px;right:8px;transform:none;width:auto;min-width:0;padding:5px 12px!important;gap:2px 12px}#hmPow .net{font-size:24px}#hmPow i{height:7px}#hmPow .ln{font-size:14px}
#hmRes{left:8px;right:8px;top:calc(42px + var(--pow,60px));width:auto;padding:3px 8px;display:flex;flex-wrap:wrap;gap:0 4px;font-size:14px}#hmRes h3{display:none}#hmRes button{width:auto;flex:1 0 21%;min-height:30px;padding:3px 4px}#hmRes i{height:4px}#hmRes .of,#hmRes small{display:none}#hmRes .sym{color:var(--c)}#hmRes.few .sym{display:none}#hmRes.many .nm{display:none}#hmRes.many .sym{display:inline}
#hmRes button[aria-expanded=true]{flex-basis:100%;order:9}#hmRes button[aria-expanded=true] :is(small,.nm,.of){display:inline}#hmRes button[aria-expanded=true] .sym{display:none}
#hmPanel{left:0;right:0;top:auto;bottom:var(--nav,120px);width:auto;max-height:min(46vh,430px);border-radius:14px 14px 0 0!important}#hmPanel header{padding:8px 10px 4px 16px}#hmPanel header button{min-height:40px}#hmBody{padding:4px 16px 10px}#hmFoot{padding:8px 16px 10px}#hm h2{font-size:22px}
#hmNav{pointer-events:auto;padding:8px 8px calc(56px + env(safe-area-inset-bottom));background:rgba(5,8,17,.97);gap:6px}#hmNav.many{display:grid;grid-template-columns:repeat(3,1fr)}#hmNav button{padding:4px 10px;font-size:14px;min-height:42px;white-space:nowrap}
body.home #bar{left:0;right:0;display:flex;padding:0 8px calc(8px + env(safe-area-inset-bottom));z-index:6;flex-wrap:nowrap}body.home #bar button{flex:1;height:38px;padding:0 4px;font-size:12px}body.home #notices{bottom:calc(var(--nav,120px) + var(--pan,0px) + 8px)}
}
@media(prefers-reduced-motion:reduce){#hmTick div{animation:none}#hmTick{overflow-x:auto}}`;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const costs = (l) => l.map((c) => `<span class="${c.short ? 'no' : ''}">${c.n} ${c.name}</span>`).join(', ');
const col = (c) => (c ? ` style="color:${c}"` : '');
const note = (x) => (x.cost ? `<small><span>${costs(x.cost)}</span></small>` : `<small${x.bad ? ' class="no"' : col(x.color)}><span>${esc(x.text)}</span>${x.right ? `<span>${esc(x.right)}</span>` : ''}</small>`);
const ITEM = {
  p: (x) => `<p${col(x.color)}>${esc(x.text)}</p>`, h: (x) => `<h3>${esc(x.text)}</h3>`, btn: (x) => `<button data-a="${x.id}">${esc(x.text)}</button>`,
  two: (x) => `<div class="two"><button data-a="${x.prev}" aria-label="Previous">‹</button><div><h3>${esc(x.title)}</h3><small>${esc(x.sub)}</small></div><button data-a="${x.next}" aria-label="Next">›</button></div>`,
  stats: (x) => `<div class="hstats">${x.list.map((s) => `<div><b>${s.v}</b><small>${s.name}</small></div>`).join('')}</div>`,
  tabs: (x) => `<div class="htabs">${x.list.map((t) => `<button data-a="${t.id}" aria-pressed="${!!t.on}"${t.dot ? ' class="dot"' : ''}>${t.text}</button>`).join('')}</div>`,
  row(x) {
    const tag = x.id ? 'button' : 'div', tick = x.check === undefined || x.check === null ? '' : `<span class="tick" aria-hidden="true">${x.check ? '✓' : ''}</span>`;
    return `<${tag} class="hrow${x.dot ? ' dot' : ''}"${x.id ? ` data-a="${x.id}" aria-pressed="${!!x.on}"` : ''}><strong${col(x.aColor)}>${tick}${esc(x.a)}${x.pips ? `<span class="pips" role="img" aria-label="Level ${x.pips[0]} of ${x.pips[1]}">${Array.from({ length: x.pips[1] }, (_, i) => `<i${i < x.pips[0] ? ' class="on"' : ''}></i>`).join('')}</span>` : ''}</strong><em${col(x.bColor)}>${esc(x.b || '')}</em>${x.bar ? `<div class="hbar"><b style="width:${Math.round(Math.max(0, Math.min(1, x.bar.v)) * 100)}%;background:${x.bar.color}"></b></div>` : ''}${(x.sub || []).map(note).join('')}</${tag}>`;
  },
};

export function createHomePage({ press, getView }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const root = Object.assign(document.createElement('div'), { id: 'hm', hidden: true });
  root.innerHTML = '<div id="hmTick" role="group" aria-label="Calls for help" hidden></div><button id="hmPow" class="crt" data-a="room:base"></button><aside id="hmRes" class="crt"></aside><section id="hmPanel" class="crt" hidden><header><div><h2></h2><small></small></div><button id="hmBack" hidden></button><button data-a="close" aria-label="Close">×</button></header><div id="hmBody"></div><div id="hmFoot"></div></section><nav id="hmNav"></nav><div id="hmCard" hidden></div>';
  document.body.append(root);
  const $ = (id) => document.getElementById(id), was = {}, vars = document.body.style;
  let pressing = false, openRes = null, crawl = '', last = null, naming = false;
  addEventListener('pointerdown', () => { pressing = true; }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => { pressing = false; }, 60), true); // a redraw must never swallow a tap
  const put = (id, html) => { if (was[id] === html) return false; was[id] = $(id).innerHTML = html; return true; };

  function ticker(v) {
    const el = $('hmTick'), list = v.ticker; el.hidden = !list.length || !!v.card; if (el.hidden) { crawl = ''; return; }
    const key = list.map((c) => c.name + c.text).join() + innerWidth;
    if (key !== crawl) {
      crawl = key;
      const one = (dup) => list.map((c, i) => `<button data-a="${c.id}"${dup ? ' tabindex="-1" aria-hidden="true"' : ''}><b>SOS</b>&nbsp;${esc(c.name)}: ${esc(c.text)}<time data-t="${i}"></time></button>`).join(''), n = Math.max(1, Math.ceil(innerWidth / 480 / list.length));
      el.innerHTML = `<div>${Array.from({ length: n * 2 }, (_, i) => one(i > 0)).join('')}</div>`; el.firstChild.style.animationDuration = el.firstChild.scrollWidth / 2 / 55 + 's'; // 55 px a second
    }
    el.querySelectorAll('time').forEach((t) => { const l = list[t.dataset.t].left, x = l === null ? '' : clock(l); if (t.textContent !== x) t.textContent = x; });
  }
  function namesCard(q) {
    if (naming) return; naming = true;
    $('hmCard').innerHTML = `<div class="crt"><h2>${q.first ? 'Who are you?' : 'A new name'}</h2>${q.first ? '<p>Name your base and the Magpies. You can change all of them later.</p>' : ''}<form><div class="fields">${q.fields.map((f, i) => `<label class="${i ? '' : 'big'}">${f.label}<input data-i="${i}" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(f.value)}"></label>`).join('')}</div><button class="hgo">${q.first ? 'That’s us' : 'Save'}</button><div class="${q.first ? '' : 'alt2'}"><button type="button" style="width:100%" data-a="name:shuffle">Surprise me</button>${q.first ? '' : '<button type="button" data-a="name:cancel">Cancel</button>'}</div></form></div>`;
    $('hmCard').querySelector('form').onsubmit = (e) => { e.preventDefault(); press('name:ok'); };
  }
  const summary = (c) => `<div class="crt"><h2${c.bad ? ' class="no"' : ''}>${esc(c.title)}</h2><p>${esc(c.line)}</p>${c.rows.length ? `<ul>${c.rows.map((x) => `<li style="--c:${x.color}"><b>+${x.got}</b><strong>${x.name}</strong>${x.isNew ? '<mark>New</mark>' : '<span></span>'}<small>${x.use}</small>${x.lost ? `<small class="no">${x.lost} didn’t fit and drifted away</small>` : ''}</li>`).join('')}</ul>` : ''}${c.extra.map((t) => `<p>${esc(t)}</p>`).join('')}${c.hint ? `<p class="hint">${esc(c.hint)}</p>` : ''}<button class="hgo" data-a="continue">${c.button}</button></div>`;

  function draw(v) { // v: view() from lib/rooms.js, or null when not at home
    const names = v && v.naming; root.hidden = !v;
    if (!v) return;
    for (const id of ['hmPow', 'hmRes', 'hmNav']) $(id).hidden = !!v.card || v.only;
    if (v.only) $('hmTick').hidden = true;
    document.body.classList.toggle('open', !!v.panel && !v.only);
    $('hmCard').hidden = !names && !v.card;
    if (names) namesCard(names); else { if (naming) { naming = false; was.hmCard = null; } if (v.card && put('hmCard', summary(v.card))) $('hmCard').querySelector('button').focus({ preventScroll: true }); }
    if (v.only) { $('hmPanel').hidden = true; return; }
    ticker(v);
    const p = v.power, top = Math.max(p.up, p.down), pow = $('hmPow'); pow.classList.toggle('short', p.net < 0); pow.classList.toggle('dot', p.dot);
    put('hmPow', `<span class="net">${p.net >= 0 ? '+' : '−'}${Math.abs(p.net)}<small>a minute</small></span><span class="ln"><span>Uses ${p.down}</span><span>Makes ${p.up}</span></span><i><b style="width:${Math.min(p.up, p.down) / top * 100}%"></b></i><span class="ln"><em>Energy stored</em><em>${p.stored} / ${p.limit}</em></span>`);
    $('hmRes').hidden ||= !v.res.length; $('hmRes').className = 'crt ' + (v.res.length > 3 ? 'many' : 'few');
    put('hmRes', '<h3>Resources</h3>' + v.res.map((r) => `<button data-r="${r.k}" class="${r.n >= r.limit ? 'full' : ''}" style="--c:${r.color}" aria-expanded="${openRes === r.k}"><span><span class="nm">${r.name}</span><span class="sym">${r.sym}</span></span><em>${r.n}<span class="of"> / ${r.limit}</span></em><i><b style="width:${Math.min(100, r.n / r.limit * 100)}%"></b></i>${openRes === r.k ? `<small>${r.use}. ${r.from}</small>` : ''}</button>`).join(''));
    $('hmNav').className = v.nav.length > 3 ? 'many' : '';
    put('hmNav', v.nav.map((n) => `<button data-a="${n.id}" aria-pressed="${n.on}" class="${n.dot ? 'dot' : ''}">${n.text}</button>`).join(''));
    const q = v.panel, el = $('hmPanel'); el.hidden = !q || !!v.card;
    if (q) {
      const act = document.activeElement, focus = el.contains(act) && act.dataset.a, at = $('hmBody').scrollTop;
      el.querySelector('h2').textContent = q.title; el.querySelector('small').textContent = q.ask;
      const bk = $('hmBack'); bk.hidden = !q.back; if (q.back) { bk.dataset.a = q.back.id; bk.textContent = '‹ ' + q.back.text; }
      const a = put('hmBody', q.items.map((x) => ITEM[x.t](x)).join('')), b = put('hmFoot', !q.foot ? '' : (q.foot.btn ? `<button class="hgo" data-a="${q.foot.btn.id}"${q.foot.btn.can ? '' : ' disabled'}>${esc(q.foot.btn.text)}</button>` : '') + (q.foot.notes || []).map(note).join(''));
      if (a) $('hmBody').scrollTop = last === q.id ? at : 0;
      if ((a || b) && focus) el.querySelector(`[data-a="${focus}"]`)?.focus({ preventScroll: true });
    }
    last = q && q.id;
    for (const [k, id] of [['--pow', 'hmPow'], ['--nav', 'hmNav'], ['--pan', 'hmPanel']]) vars.setProperty(k, ($(id).offsetHeight || 0) + 'px');
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.r) openRes = openRes === b.dataset.r ? null : b.dataset.r;
    else if (b.dataset.a) { press(b.dataset.a); if (b.dataset.a === 'name:shuffle') { const q = getView().naming; root.querySelectorAll('input').forEach((x) => { x.value = q.fields[x.dataset.i].value; }); } }
    else return;
    pressing = false; draw(getView());
  });
  root.addEventListener('input', (e) => { if (e.target.dataset.i) press('type:' + e.target.dataset.i + ':' + e.target.value); });
  return {
    refresh() { if (!pressing) draw(getView()); },
    // How much of the window the screens leave free: left, right, top and bottom
    free() {
      const w = innerWidth, open = !$('hmPanel').hidden;
      return w <= 940 ? { l: 0, r: 0, t: 44 + $('hmPow').offsetHeight + $('hmRes').offsetHeight, b: $('hmNav').offsetHeight + (open ? $('hmPanel').offsetHeight : 30) } : { l: open ? 374 : 0, r: 228, t: 130, b: 80 };
    },
  };
}
