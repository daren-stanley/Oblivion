// What every screen of the base says and what its buttons do, as plain data: lib/homepage.js draws it on the page, lib/hud.js in VR.
// Knows nothing about drawing or the battle. press(id) handles a button; index.html supplies `act` for what happens outside these screens.
const at = new URL(import.meta.url).search; // same version as the page asked for
const { STAT_INFO, HEROES, SOFT_SPOT, unitStats, techCost, techShares, branchStats, TECH_MAX } = await import('./units.js' + at);
const { COLONIES, placeName, TIERS, DRIVE, HOME_RAID, fleetWords } = await import('./colonies.js' + at);
const { RESOURCES } = await import('./state.js' + at);
const B = await import('./base.js' + at);

export const clock = (t) => { t = Math.ceil(t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = (x) => String(x).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${m}:${p(t % 60)}`; };
export const span = (t) => (t < 60 ? `${t} s` : t < 3600 ? `${t / 60} min` : t < 86400 ? `${t / 3600} hour${t === 3600 ? '' : 's'}` : `${t / 86400} day${t === 86400 ? '' : 's'}`);
const KIND = { fighter: 'Kestrel', corvette: 'Corvette', mothership: 'Mothership', station: 'Station' };
const SUN = '#ffbb33', BAD = '#ff9a80', HEAD = '#86f7ac', AMBER = '#ffc56b', DIM = '#a5cdb4';
export const hullColor = (h) => (h > 0.6 ? '#6ff0a4' : h > 0.3 ? SUN : '#ff5a45');
const pct = (h) => Math.round(h * 100) + '%';
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

export function createRooms({ state, act }) {
  // room: the open one. bay: the ship looked at in the Hangar, null for the list of all of them. launch: the call being answered, while ships are picked. card: the summary. naming: the names card
  const ui = { room: null, launch: null, picks: [], target: 0, bay: null, more: false, order: null, lab: 'fighter', stat: 'evasion', cls: null, card: null, naming: null };
  const cost = (s, c) => ({ cost: Object.entries(c).map(([k, n]) => ({ n, name: RESOURCES[k].name, sym: RESOURCES[k].sym, color: RESOURCES[k].color, short: (s.res[k] || 0) < n })) });
  const lack = (s, c) => { const e = Object.entries(c).find(([k, n]) => (s.res[k] || 0) < n); return e ? [{ text: e[1] > B.limit(s, e[0]) ? `The Stores can’t hold ${e[1]} ${RESOURCES[e[0]].name}. Expand them first.` : `${Math.ceil(e[1] - s.res[e[0]])} more ${RESOURCES[e[0]].name} needed. ${RESOURCES[e[0]].from}.` }] : []; };
  const p = (text, color) => ({ t: 'p', text, color }), h = (text) => ({ t: 'h', text });
  const job = (j) => ({ t: 'row', a: j.name, b: clock(j.left), bar: { v: 1 - j.left / j.time, color: SUN } });
  const names = (crew) => crew.map((m) => `${m.hero ? '★ ' : ''}${m.name}${B.levelOf(m) > 1 ? ' L' + B.levelOf(m) : ''}`).join(', ');
  const ready = (s) => { const r = B.roster(s); return s.ships.filter((x) => x.kind !== 'mothership' && r[x.id].ok); };
  const used = (s) => ui.picks.reduce((a, id) => a + B.BAYS[B.shipOf(s, id).kind], 0);

  const PANEL = {
    base(s) {
      const w = B.power(s), g = B.panels(s), j = s.jobs.base, out = j ? [job(j)] : [];
      out.push(w.net < 0 ? p('The base uses more than it makes, so your stored Energy is draining. If it runs out, building takes twice as long.', SUN) : p(`The base makes ${w.net} more than it uses. That fills your Energy store.`));
      const sums = [['Makes', w.makes, w.up], ['Uses', w.uses, w.down]].map(([a, l, n]) => ({ t: 'row', a, b: n + ' a minute', sub: l.map((x) => ({ text: x[0], right: String(x[1]) })) }));
      let foot = null;
      if (B.step(s) >= 7) {
        const want = ui.cls ?? s.cls, c = B.CLASSES[want - 1], next = want === s.cls + 1;
        out.push(h(`What ${s.names.base} can become`), p(s.cls < B.CLASSES.length ? 'Pick a step to see it. Each is built on the one before.' : 'Nothing left to add. She is finished.'));
        B.CLASSES.forEach((x, i) => i + 1 >= s.cls && out.push({ t: 'row', id: 'cls:' + (i + 1), on: want === i + 1, a: x.name, b: i + 1 === s.cls ? 'Now' : span(x.time), dot: i === s.cls && !j && B.canGrow(s), sub: want === i + 1 || (want === s.cls && i === s.cls) ? [{ text: x.what }, ...(x.cost && i + 1 > s.cls ? [cost(s, x.cost)] : [])] : [] }));
        if (want > s.cls) foot = { btn: { id: 'job:class', text: 'Build the ' + c.name, can: next && !j && B.canPay(s, c.cost) && !B.lockText(s, 'class:' + want) }, notes: next && B.lockText(s, 'class:' + want) ? [{ text: B.lockText(s, 'class:' + want), bad: true }] : next ? lack(s, c.cost) : [{ text: `Build the ${B.CLASSES[s.cls].name} first.` }] };
        out.push(h('Power'));
      }
      out.push(...sums);
      if (!foot && g && !j && B.step(s) >= 6) foot = { btn: { id: 'job:panels', text: `Add solar panels: +${g.more} a minute`, can: B.canPay(s, g.cost) }, notes: [cost(s, g.cost), { text: span(g.time) }, ...lack(s, g.cost)] };
      out.push({ t: 'btn', id: 'rename:base', text: 'Rename the base' });
      return { items: out, foot };
    },
    deck(s) {
      const calls = state.calls(), full = s.seen.filter((k) => k !== 'energy' && s.res[k] >= B.limit(s, k)), ms = s.ships[0], fit = ms.hull >= DRIVE.minHull;
      if (!calls[ui.target]) ui.target = 0;
      const out = calls.map((c, i) => { const x = COLONIES[c.colony], t = TIERS[c.tier]; return { t: 'row', id: 'call:' + i, on: calls.length > 1 && i === ui.target, a: placeName(c.colony), b: c.left === null ? '' : clock(c.left), sub: [{ text: x.what }, ...(B.isNew(s, c.colony) ? [{ text: 'New: nobody from Earth has been there for eleven years', color: HEAD }] : []), { text: `${c.foe === 'pirate' ? 'Pirates' : 'Brakk'}, ${t.name.toLowerCase()} attack: ${fleetWords(t.fleet)}`, color: AMBER }, ...(c.tier === 'siege' && B.bays(s) < 7 ? [{ text: 'Too many for one jump of 5. A bigger base can send more ships.', color: SUN }] : []), { text: x.far ? `Sends thanks in ${RESOURCES[x.thanks].name} and Platinum` : 'Often sends thanks in ' + RESOURCES[x.thanks].name }] }; });
      if (full.length) out.push(p(`${list(full.map((k) => RESOURCES[k].name))} ${full.length > 1 ? 'are' : 'is'} full. Anything more you win will drift away.`, SUN));
      const n = ready(s).length;
      return { items: out, foot: { btn: { id: 'accept', text: 'Answer, and pick your ships', can: fit && n > 0 }, notes: !fit ? [{ text: `The Mothership is too badly damaged to jump: ${pct(ms.hull)} hull, and she needs ${DRIVE.minHull * 100}%.`, bad: true }] : n ? [] : [{ text: 'Nobody can fly right now. See the Living Quarters.', bad: true }] } };
    },
    launch(s) {
      const c = ui.launch, x = COLONIES[c.colony], t = TIERS[c.tier], r = B.roster(s), full = B.bays(s), n = used(s), ms = s.ships[0], stay = ready(s).filter((o) => !ui.picks.includes(o.id));
      const out = [p(`${c.foe === 'pirate' ? 'Pirates' : 'Brakk'}, ${t.name.toLowerCase()} attack: ${fleetWords(t.fleet)}. Soft spot: ${SOFT_SPOT[c.foe]}.`, AMBER), { t: 'row', a: `Room aboard: ${n} of ${full}`, b: `Reluctant ${pct(ms.hull)}`, bar: { v: n / full, color: SUN }, sub: [{ text: 'A Kestrel takes 1, a Corvette takes 2. The Mothership always goes.' }] }];
      for (const o of s.ships) {
        if (o.kind === 'mothership') continue;
        const ok = r[o.id].ok, on = ui.picks.includes(o.id);
        out.push({ t: 'row', id: ok ? 'pick:' + o.id : null, on, check: ok ? on : null, a: B.shipName(o), b: ok ? pct(o.hull) : 'Can’t fly', bColor: ok ? hullColor(o.hull) : BAD, bar: { v: o.hull, color: hullColor(o.hull) }, sub: [{ text: ok ? names(r[o.id].crew) : r[o.id].back ? `Crew back in ${clock(r[o.id].back)}` : 'No crew', color: ok ? HEAD : BAD }] });
      }
      return { title: 'Hangar', ask: `Who goes to ${x.name}?`, items: out, foot: { btn: { id: 'go', text: 'Hyperdrive to ' + x.name, can: n > 0 }, notes: [{ text: !n ? 'Pick at least one ship.' : stay.length ? `${list(stay.map(B.shortName))} will guard ${s.names.base}.` : `Nobody stays to guard ${s.names.base}.` }] } };
    },
    hangar(s) {
      if (ui.bay === null) return fleetList(s);
      const n = s.ships.length; ui.bay = (ui.bay + n) % n;
      const x = s.ships[ui.bay], r = B.roster(s)[x.id], hurt = B.hurt(x), c = B.rushCost(x), m = B.model(x), hero = r.crew.find((o) => o.hero);
      const v = unitStats('remnant', x.kind, hero ? HEROES[hero.hero] : null, techShares(s.tech[x.kind]), x.model, B.skill(r.crew)), all = STAT_INFO.filter(([k]) => v[k]).map(([k, name, , u = '']) => ({ v: v[k] + u, name }));
      const out = [{ t: 'two', prev: 'bay:-1', next: 'bay:1', title: B.shipName(x), sub: x.wreck ? 'A patched-up wreck, never above half hull' : x.kind === 'mothership' ? 'EOS Reluctant, your Mothership' : m.what },
        { t: 'row', a: 'Hull', b: pct(x.hull), bar: { v: x.hull, color: hullColor(x.hull) }, sub: [{ text: hurt ? `${x.wreck ? 'Patched' : 'Mended'} in ${clock(B.mending(x, s))}` : x.wreck ? 'Build a new one in the Workshop' : 'Ready to fly' }] }];
      if (x.kind === 'fighter') out.push({ t: 'row', id: 'pilot:' + x.id, a: r.crew.length ? names(r.crew) : 'No pilot', b: 'Change', sub: [{ text: r.back ? `Its own pilot is back in ${clock(r.back)}` : m.level > 1 ? `Needs a pilot of level ${m.level} or more` : hero ? 'Your ace makes any Kestrel better at everything' : `Level ${r.crew[0] ? B.levelOf(r.crew[0]) : 1}: +${B.skill(r.crew)}% accuracy`, color: r.crew.length ? null : BAD }] });
      else if (x.kind === 'corvette') out.push({ t: 'row', a: r.crew.length ? names(r.crew) : 'No crew', b: `${r.crew.length} of ${r.need}`, bColor: r.ok ? null : BAD, sub: [{ text: r.back ? `Back in ${clock(r.back)}` : `Crew skill: +${B.skill(r.crew)}% accuracy` }] });
      out.push({ t: 'stats', list: ui.more ? all : all.slice(0, 3) }, { t: 'btn', id: 'more', text: ui.more ? 'Fewer stats' : 'All stats' });
      return { id: 'craft', back: { id: 'fleet', text: 'All ships' }, ask: `Ship ${ui.bay + 1} of ${n}`, items: out, foot: hurt ? { btn: { id: 'rush:' + x.id, text: 'Finish repairs now', can: B.canPay(s, c) }, notes: [cost(s, c)] } : x.wreck ? { btn: { id: 'room:workshop', text: 'Go to the Workshop', can: true } } : null };
    },
    workshop(s) {
      const j = s.jobs.workshop, all = B.builds(s); if (!all.some((b) => b.id === ui.order)) ui.order = all[0]?.id;
      const b = all.find((x) => x.id === ui.order);
      if (j) return { items: [job(j), p(j.what === 'build:drive' ? 'A minute’s work. Look around while it is fitted.' : 'One job at a time. It goes on while you fight.')] };
      if (!b) return B.step(s) < 2 ? { items: [p('The Hyperdrive is in. The Command Deck has a call for help.')], foot: { btn: { id: 'room:deck', text: 'Go to the Command Deck', can: true } } } : { items: [p('Nothing to build. The fleet is complete, for now.')] };
      const can = B.canPay(s, b.cost) && !b.lock, out = all.map((x) => ({ t: 'row', id: 'order:' + x.id, on: all.length > 1 && x.id === ui.order, dot: !x.lock && B.canPay(s, x.cost), a: x.name, b: span(x.time), sub: [{ text: x.what }, ...(x.lock ? [{ text: x.lock, bad: true, color: BAD }] : []), cost(s, x.cost)] }));
      if (b.id === 'drive' && !can) out.push(p('You are a little short. The next Brakk raid will bring what you need.'), { t: 'btn', id: 'watch', text: 'Stand watch for the next raid' });
      return { items: out, foot: { btn: { id: 'job:build:' + b.id, text: b.id === 'drive' ? 'Fit the Hyperdrive' : 'Build ' + b.name, can }, notes: b.lock ? [{ text: b.lock, bad: true }] : lack(s, b.cost) } };
    },
    labs(s) {
      const kinds = B.labKinds(s), rows = labRows(s), j = s.jobs.labs; if (!rows.some((x) => x.id === ui.stat)) ui.stat = rows.some((x) => x.id === 'evasion') ? 'evasion' : 'shield';
      const b = rows.find((x) => x.id === ui.stat), out = j ? [job(j)] : [];
      if (kinds.length > 1) out.push({ t: 'tabs', list: kinds.map((k) => ({ id: 'lab:' + k, text: KIND[k], on: k === ui.lab, dot: branchStats(k).some((x) => B.canImprove(s, k, x)) })) });
      const n = rows.filter((x) => x.can).length;
      out.push(p(`An upgrade counts for every ${KIND[ui.lab]}. ${n ? `A dot marks the ${n > 1 ? n + ' you' : 'one you'} can pay for${j ? ' when the Labs are free' : ' now'}.` : 'Nothing here you can pay for yet.'}`));
      for (const x of rows) out.push({ t: 'row', id: 'stat:' + x.id, on: x.id === ui.stat, dot: x.can, a: x.name, pips: [x.level, TECH_MAX], b: x.next ? `${x.now} → ${x.next}` : x.now, sub: x.id === ui.stat ? [{ text: `${x.what}. Level ${x.level} of ${TECH_MAX}${x.cost ? ', next one ' + span(x.time) : ''}` }, ...(x.lock ? [{ text: x.lock, bad: true, color: BAD }] : []), ...(x.cost ? [cost(s, x.cost)] : [])] : [] });
      out.push({ t: 'btn', id: 'tree', text: 'See the whole tech tree', page: true });
      return { items: out, foot: b.cost ? { btn: { id: `job:tech:${ui.lab}:${b.id}`, text: 'Improve ' + b.name.toLowerCase(), can: !j && b.can }, notes: j ? [{ text: 'The Labs are busy with one job.' }] : b.lock ? [{ text: b.lock, bad: true }] : lack(s, b.cost) } : null };
    },
    stores(s) {
      const g = B.grow(s, 'stores'), j = s.jobs.stores;
      const out = [...(j ? [job(j)] : []), ...s.seen.map((k) => { const l = B.limit(s, k), q = RESOURCES[k]; return { t: 'row', a: q.name, aColor: q.color, b: `${Math.floor(s.res[k])} / ${l}${g ? ` → ${B.limit(s, k, s.size.stores + 1)}` : ''}`, bar: { v: s.res[k] / l, color: q.color }, sub: [{ text: `${q.use}. ${q.from}` }] }; })];
      return { items: out, foot: growFoot(s, 'stores', g, j) };
    },
    quarters(s) {
      const g = B.grow(s, 'quarters'), j = s.jobs.quarters, beds = B.beds(s), r = B.roster(s), idle = s.ships.filter((x) => !r[x.id].ok);
      const out = [...(j ? [job(j)] : []), { t: 'row', a: 'Beds', b: `${s.crew.length} of ${beds}${g ? ` → ${B.beds(s, s.size.quarters + 1)}` : ''}`, bar: { v: s.crew.length / beds, color: '#9fe8ff' }, sub: [{ text: s.crew.length >= beds ? 'No free bed. A volunteer from the next colony can’t stay.' : 'Every colony you save sends one volunteer.' }] }];
      for (const x of idle) out.push(p(`${B.shipName(x)} stays docked: ${r[x.id].back ? 'its crew is still recovering' : 'nobody can fly it'}.`, SUN));
      out.push(p('Win and come home, and a pilot learns: 1% accuracy a level. Pick a name to change it.'));
      for (const m of s.crew) { const l = B.levelOf(m), to = B.nextLevel(m), from = B.LEVELS[l - 1], on = m.on && B.shipOf(s, m.on); out.push({ t: 'row', id: 'rename:' + m.id, a: (m.hero ? '★ ' : '') + m.name, aColor: m.hero ? '#ffd24a' : null, b: m.out ? clock(m.out) : `Level ${l}`, bColor: m.out ? BAD : null, bar: { v: to ? (m.xp - from) / (to - from) : 1, color: '#9fe8ff' }, sub: [{ text: m.out ? 'Recovering after an escape pod ride' : on ? B.shipName(on) : 'Spare, steps in for anyone recovering' }] }); }
      return { items: out, foot: growFoot(s, 'quarters', g, j) };
    },
  };
  // The Hangar's first page: every ship in one line, with how it is and who flies it. Pick one for its own page
  function fleetList(s) {
    const r = B.roster(s), can = s.ships.filter((x) => r[x.id].ok && (x.kind !== 'mothership' || x.hull >= DRIVE.minHull)).length;
    return { ask: can === s.ships.length ? 'Every ship can fly. Pick one to see more.' : `${can} of ${s.ships.length} can fly. Pick one to see more.`, items: s.ships.map((x) => {
      const q = r[x.id], hurt = B.hurt(x), grounded = !q.ok, [b, color] = grounded ? [q.back ? 'Crew back ' + clock(q.back) : x.kind === 'fighter' ? 'No pilot' : 'Needs crew', BAD] : hurt ? [(x.wreck ? 'Patching ' : 'Mending ') + clock(B.mending(x, s)), SUN] : x.wreck ? ['Wreck', SUN] : ['Ready', HEAD];
      return { t: 'row', id: 'craft:' + x.id, a: B.shipName(x), b, bColor: color, bar: { v: x.hull, color: hullColor(x.hull) }, sub: [{ text: x.kind === 'mothership' ? 'Your Mothership' : names(q.crew) || 'Nobody aboard', right: `${pct(x.hull)} hull` }] };
    }) };
  }
  const growFoot = (s, id, g, j) => (!g || j ? null : { btn: { id: 'job:grow:' + id, text: `Expand to size ${s.size[id] + 1}`, can: B.canPay(s, g.cost) }, notes: [cost(s, g.cost), { text: `${span(g.time)}. Uses ${B.SIZE_USE} more power a minute` }, ...lack(s, g.cost)] });
  function labRows(s) {
    const kind = ui.lab, lv = s.tech[kind] || {}, now = unitStats('remnant', kind, null, techShares(lv));
    return branchStats(kind).map((k) => { const level = Math.min(TECH_MAX, lv[k] || 0), c = techCost(kind, k, level), [, name, what, u = ''] = STAT_INFO.find((x) => x[0] === k); return { id: k, name, what, level, now: now[k] + u, next: c && unitStats('remnant', kind, null, techShares({ ...lv, [k]: level + 1 }))[k] + u, cost: c, lock: c && B.lockText(s, `${kind}:${k}:${level + 1}`), can: B.canImprove(s, kind, k), time: B.labTime(level) }; });
  }
  const pickStat = (s) => { const q = labRows(s), ok = (x) => x.can; ui.stat = (q.find((x) => x.id === ui.stat && ok(x)) || q.find(ok) || q[0]).id; };

  function enter(id) {
    const s = state.get(); if (!B.isOpen(s, id)) return;
    if (ui.room !== id) { ui.more = false; ui.cls = null; }
    ui.launch = null;
    ui.bay = null;
    if (id === 'labs') pickStat(s);
    ui.room = id; state.look(id); act.turn(id);
  }
  function close() { if (ui.launch) { ui.launch = null; ui.room = 'deck'; act.turn('deck'); return; } ui.room = null; ui.cls = null; }
  // Accepting a call goes to the Hangar with a good default ticked: the Corvette first, then whoever is in the best shape
  function accept() {
    const s = state.get(), call = state.calls()[ui.target]; if (!call || s.ships[0].hull < DRIVE.minHull || !ready(s).length) return;
    ui.launch = { ...call }; ui.picks = []; ui.room = 'hangar';
    for (const x of ready(s).sort((a, b) => (a.kind === 'corvette' ? 0 : 1) - (b.kind === 'corvette' ? 0 : 1) || b.hull - a.hull)) if (used(s) + B.BAYS[x.kind] <= B.bays(s) && !(x.kind === 'corvette' && ui.picks.length)) ui.picks.push(x.id);
    act.turn('hangar'); act.say('pick');
  }
  function toggle(id) {
    const s = state.get(), x = B.shipOf(s, id), i = ui.picks.indexOf(id); if (!x || !ready(s).some((o) => o.id === id)) return;
    if (i >= 0) ui.picks.splice(i, 1); else if (used(s) + B.BAYS[x.kind] <= B.bays(s)) ui.picks.push(id); else act.msg(`No room aboard for ${B.shipName(x)}. Leave another ship behind first.`);
  }

  // ---------- names ----------
  function askNames(ids, done = null, first = false) { // ids: 'base' or crew ids
    const s = state.get();
    ui.naming = { first, done, at: 0, fresh: true, fields: ids.map((id) => { const m = s.crew.find((c) => c.id === id), on = m && m.on && B.shipOf(s, m.on); return { id, label: id === 'base' ? 'Your base' : m.hero ? 'Your ace pilot' : on && on.kind === 'corvette' ? 'Corvette crew' : 'Pilot', value: id === 'base' ? s.names.base : m.name }; }) };
  }
  function endNames(save) {
    const q = ui.naming; if (!q) return; ui.naming = null;
    if (save || q.first) state.rename({ base: q.fields.find((f) => f.id === 'base')?.value, crew: Object.fromEntries(q.fields.filter((f) => f.id !== 'base').map((f) => [f.id, f.value])) });
    act.named(); if (q.done) q.done();
  }
  function typeKey(k) {
    const q = ui.naming, f = q && q.fields[q.at]; if (!f) return;
    if (k === 'del') f.value = q.fresh ? '' : f.value.slice(0, -1);
    else if (f.value.length < B.NAME_MAX || q.fresh) { const was = q.fresh ? '' : f.value, c = k === 'space' ? ' ' : k; f.value = was + (was && !was.endsWith(' ') ? c.toLowerCase() : c); }
    q.fresh = false;
  }

  const DO = {
    room: (id) => (ui.room === id && !ui.launch && !(id === 'hangar' && ui.bay !== null) ? close() : enter(id)), close, call: (i) => { ui.target = +i; }, answer: (i) => { ui.target = +i; enter('deck'); }, accept, pick: toggle,
    go() { const s = state.get(), ids = ui.picks.filter((id) => ready(s).some((x) => x.id === id)), call = ui.launch; if (!call || !ids.length) return; ui.room = ui.launch = null; act.launch(call, ids); },
    bay: (d) => { ui.bay += +d; }, craft: (id) => { ui.bay = Math.max(0, state.get().ships.findIndex((x) => x.id === id)); }, fleet: () => { ui.bay = null; }, more: () => { ui.more = !ui.more; }, order: (i) => { ui.order = i; }, lab: (k) => { ui.lab = k; pickStat(state.get()); }, stat: (k) => { ui.stat = k; }, cls: (i) => { ui.cls = +i; act.turn('base'); },
    job(...a) { if (state.job(a.join(':'))) act.sound('job'); if (a[0] === 'class') ui.cls = null; }, rush: (id) => { if (state.rush(id)) act.sound('job'); }, pilot: (id) => { if (!state.pilot(id)) act.msg('Nobody else can fly this one yet.'); else act.crew(); },
    watch() { ui.room = null; act.watch(); }, tree: () => act.tree(), continue: () => { ui.card = null; act.home(); },
    rename: (id) => askNames([id]),
    name(what, i) { const q = ui.naming; if (!q) return; if (what === 'ok') endNames(true); else if (what === 'cancel') endNames(false); else if (what === 'field') { q.at = +i; q.fresh = true; } else if (what === 'shuffle') { const n = B.shuffleNames(q.fields.length); q.fields.forEach((f, k) => { f.value = f.id === 'base' ? n.base : state.get().crew.find((m) => m.id === f.id).hero ? n.crew[0] : n.crew[k] || n.crew[1]; }); q.fresh = true; } },
    key: typeKey, type: (i, ...v) => { const f = ui.naming && ui.naming.fields[+i]; if (f) f.value = v.join(':').slice(0, B.NAME_MAX); },
  };
  return {
    ui, enter, close, askNames, endNames,
    // True if the button was one of these
    press(id) { const [a, ...v] = id.split(':'); if (!Object.hasOwn(DO, a)) return false; DO[a](...v); return true; },
    pickShip(id) { if (ui.launch) toggle(id); else if (B.isOpen(state.get(), 'hangar')) { enter('hangar'); DO.craft(id); } },
    reset() { ui.room = ui.launch = ui.card = ui.naming = ui.cls = null; ui.target = 0; },
    // A call that ran out while its ships were being picked
    check() { if (ui.launch && !state.calls().some((c) => c.colony === ui.launch.colony && c.tier === ui.launch.tier)) { ui.launch = null; ui.room = 'deck'; } },
    // Everything on screen at home
    view() {
      const s = state.get(), w = B.power(s), open = B.openRooms(s), id = ui.launch ? 'launch' : ui.room, calls = B.isOpen(s, 'deck') ? state.calls() : [];
      return {
        name: s.names.base, card: ui.card, naming: ui.naming && { first: ui.naming.first, at: ui.naming.at, fields: ui.naming.fields.map((f) => ({ ...f })) },
        panel: id && { id, title: id === 'base' ? s.names.base : B.ROOMS[id]?.[0], ask: B.ROOMS[id]?.[1], foot: null, ...PANEL[id](s) },
        nav: open.map((r) => ({ id: 'room:' + r, text: B.ROOMS[r][0], on: ui.room === r, dot: B.marker(s, r) })),
        power: { net: w.net, up: w.up, down: w.down, stored: Math.floor(s.res.energy), limit: B.limit(s, 'energy'), dot: B.marker(s, 'base'), on: ui.room === 'base' },
        res: s.seen.filter((k) => k !== 'energy').map((k) => ({ k, name: RESOURCES[k].name, sym: RESOURCES[k].sym, color: RESOURCES[k].color, n: Math.floor(s.res[k]), limit: B.limit(s, k), use: RESOURCES[k].use, from: RESOURCES[k].from })),
        ticker: calls.map((c, i) => ({ id: 'answer:' + i, name: placeName(c.colony), text: `${c.foe === 'pirate' ? 'Pirates' : 'Brakk'}, ${TIERS[c.tier].name.toLowerCase()} attack. Thanks in ${RESOURCES[COLONIES[c.colony].thanks].name}${COLONIES[c.colony].far ? ' and Platinum' : ''}`, left: c.left })),
      };
    },
    // For the 3D base: which rooms are lit, new or busy
    lights() {
      const s = state.get();
      return { size: s.size, cls: (ui.room === 'base' && ui.cls) || s.cls, solar: s.solar, rooms: Object.fromEntries(Object.keys(B.ROOMS).filter((r) => r !== 'base').map((r) => [r, { open: B.isOpen(s, r), mark: B.marker(s, r), fresh: B.fresh(s, r), job: s.jobs[r] ? clock(s.jobs[r].left) : '', name: B.ROOMS[r][0], on: ui.room === r }])) };
    },
    guardTime: (s) => HOME_RAID.time + HOME_RAID.guard * ready(s).filter((x) => !s.away.includes(x.id)).length,
    ready, list,
  };
}
