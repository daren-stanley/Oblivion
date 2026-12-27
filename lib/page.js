// Oblivion page UI: everything a player without a headset needs (the VR HUD's twin).
// Knows nothing about the battle: index.html supplies getState() and handles press(id).
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
const hullColor = (h) => (h > 0.5 ? '#6ff0a4' : h > 0.25 ? '#ffbb33' : '#ff5a45');

const store = (r, gain) => `<div style="--c:${r.color}"><b>${gain ? '+' + r.got : r.amount}</b> ${r.name}${!gain && r.got ? ` <em>+${r.got}</em>` : ''}${gain ? '' : `<small>${r.use}</small><small>${r.from}</small>`}</div>`;
function storesHtml(b) {
  let h = '', group = '';
  for (const r of b.stores) {
    if (r.group !== group) h += `${group ? '</div>' : ''}<h3>${group = r.group}</h3><div class="stores">`;
    h += store(r);
  }
  return h + '</div>';
}
const costHtml = (cost) => cost.map((c) => `<span${c.short ? ' class="no"' : ''}>${c.n} ${c.name}</span>`).join(', ');
const pips = (n, max, what) => `<span class="pips" aria-label="${what} ${n} of ${max}">${'●'.repeat(n)}${'○'.repeat(max - n)}</span>`;
// What to do next: the Hyperdrive first, then the colonies calling for help
function callsHtml(b) {
  const o = b.ops;
  let h = '';
  if (!o.drive.have) {
    h += `<h3>First upgrade</h3><p class="guide">${o.guide}</p>`
      + `<div class="call"><span><strong>Hyperdrive</strong> for the Mothership<small>Jump to other colonies, with your Kestrels aboard</small><small>${costHtml(o.drive.cost)}</small></span><button data-id="drive"${o.drive.can ? '' : ' disabled'}>${o.drive.can ? 'Fit' : 'Too dear'}</button></div>`;
    if (o.watch) h += '<div class="call"><span><strong>Stand watch</strong><small>Wait for the next Brakk raid on Last Orders. They send a light force: fewer ships than yours</small></span><button data-id="watch">Defend</button></div>';
  } else {
    h += '<h3>Calls for help</h3>' + (o.guide ? `<p class="guide">${o.guide}</p>` : '');
    for (const c of o.calls) h += `<div class="call"><span><strong>${c.name}</strong><small>${c.what}</small><span class="foe">${c.foe}, ${c.tier.toLowerCase()} attack: ${c.fleet}</span><small>May send thanks in ${c.thanks}</small></span><button data-id="${c.id}" aria-label="Send aid to ${c.name}"${c.can ? '' : ' disabled'}>Send aid</button></div>`;
  }
  if (o.hull.pct < 100) h += `<div class="call"><span><strong>Mothership hull ${o.hull.pct}%</strong><small>Mended for free in ${o.hull.left}, or at once for ${costHtml(o.hull.cost)}</small></span><button data-id="repair"${o.hull.can ? '' : ' disabled'}>Repair</button></div>`;
  return h;
}
function fleetHtml(b) {
  let h = '<h3>Your ships</h3>';
  for (const s of b.yard) {
    h += `<div class="tech"><span><strong>${s.name}</strong>${pips(s.n, s.max, 'You own')}${s.note}${s.lost ? ` <span class="no">${s.lost} lost</span>` : ''}<small>${costHtml(s.cost) || 'Hangar full'}</small></span>`
      + `<button data-id="${s.id}" aria-label="Build ${s.name}"${s.can ? '' : ' disabled'}>${s.full ? 'Full' : s.can ? 'Build' : 'Too dear'}</button></div>`;
  }
  return `${h}<p class="note">New ships fly from your next battle. The Mothership is never lost, but if her hull runs out you forfeit the battle.</p>`;
}
function pilotHtml(b) {
  return `<h3>Hero pilot</h3><p><b class="hero"><span class="nm">★ ${b.pilot.name}</span></b>: ${b.pilot.state}. Flies your first Kestrel and gives it ${b.pilot.buffs.join(', ')}.</p>`;
}
function techHtml(b) {
  const open = b.branches.find((x) => x.kind === b.tab) || b.branches[0];
  let h = `<h3>Tech tree</h3>${b.ops.drive.have ? '' : '<p class="note">Opens once the Hyperdrive is fitted.</p>'}<p>${b.battles}. ${b.threat}. Upgrades fly from your next battle. ▲ marks where you can afford one.</p><div class="tabs">`;
  for (const x of b.branches) h += `<button data-id="${x.id}" aria-pressed="${x === open}">${x.name}${x.ready ? ' <b>▲</b>' : ''}</button>`;
  h += '</div>';
  for (const r of open.rows) {
    const cost = costHtml(r.cost);
    h += `<div class="tech"><span><strong>${r.name}</strong>${pips(r.level, r.max, 'Level')}${r.now}${r.next ? ' → <b>' + r.next + '</b>' : ''}<small>${cost || r.what}</small></span>`
      + `<button data-id="${r.id}" aria-label="Upgrade ${r.name}"${r.can ? '' : ' disabled'}>${!r.next ? 'Max' : r.locked ? 'Locked' : r.can ? 'Upgrade' : 'Too dear'}</button></div>`;
  }
  return h;
}
function unitsHtml(b) {
  let h = '<h3>Your units</h3><table class="stats"><tr><th></th>';
  h += b.units.map((u) => `<th${u.hero ? ' class="h"' : ''}>${u.name.replace('-', '&shy;')}</th>`).join('') + '</tr>';
  for (const [k, name, what, unit = ''] of b.rows) h += `<tr><th>${name}<small>${what}</small></th>${b.units.map((u) => `<td${u.hero ? ' class="h"' : ''}>${u.stats[k]}${unit}</td>`).join('')}</tr>`;
  return h + '</table>';
}

export function createPage({ getState, getBase, press }) {
  const rows = { fleet: new Map(), foes: new Map() };
  let shown = null; // 'help', 'end', 'base' or null
  // Each part is only replaced when it changes, so a clock ticking in one can't swallow a tap in another
  const parts = [['baseCalls', callsHtml], ['baseFleet', fleetHtml], ['basePilot', pilotHtml], ['baseStores', storesHtml], ['baseTech', techHtml], ['baseUnits', unitsHtml]].map(([id, html]) => ({ box: $(id), html, was: '' }));
  function drawBase() {
    const b = getBase();
    for (const p of parts) {
      const h = p.html(b);
      if (h === p.was) continue;
      const f = p.box.contains(document.activeElement) && document.activeElement.dataset.id;
      p.box.innerHTML = p.was = h;
      const again = f && p.box.querySelector(`[data-id="${f}"]`);
      if (again) ((again.disabled ? p.box.querySelector('[aria-pressed=true]') : again) || $('bBaseClose')).focus({ preventScroll: true });
    }
  }
  for (const id of ['baseCalls', 'baseTech', 'baseFleet']) $(id).onclick = (e) => { const x = e.target.closest('button[data-id]'); if (x) { press(x.dataset.id); refresh(); } };
  const txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };

  // Rows are kept and updated, never rebuilt, so a tap can't land on a button being replaced
  function fill(side, list) {
    const map = rows[side], box = $(side), ids = new Set(list.map((s) => s.id));
    for (const [id, r] of map) if (!ids.has(id)) { r.b.remove(); map.delete(id); }
    list.forEach((s, i) => {
      let r = map.get(s.id);
      if (!r) {
        const b = el('button', 'row');
        const nm = el('span', 'nm'), tag = el('span', 'tag'), bars = el('span', 'bars');
        const sh = el('i', 'sh'), hp = el('i', 'hp');
        bars.append(sh, hp); b.append(nm, tag, bars);
        if (side === 'fleet') b.title = `Shortcut: ${i + 1}`;
        b.onclick = () => press('ship:' + s.id);
        box.append(b);
        r = { b, nm, tag, bars, sh, hp };
        map.set(s.id, r);
      }
      txt(r.nm, s.name);
      r.b.classList.toggle('away', !s.alive);
      txt(r.tag, !s.alive ? s.gone : s.docked ? 'Repairing' : '');
      r.b.disabled = !s.alive;
      r.b.classList.toggle('hero', s.hero);
      r.b.classList.toggle('sel', !!s.selected);
      r.b.setAttribute('aria-pressed', String(!!s.selected));
      r.sh.style.width = s.shield * 100 + '%';
      r.hp.style.width = s.hull * 100 + '%';
      r.hp.style.background = hullColor(s.hull);
    });
  }

  function refresh() {
    const s = getState();
    fill('fleet', s.fleet);
    fill('foes', s.foes);
    txt($('best'), s.target ? 'Best attacker: ' + s.target.best : '');
    document.body.classList.toggle('story', !!s.story);
    $('story').hidden = !s.story;
    if (s.story && $('story').firstChild.textContent !== s.story.text) {
      const p = $('story').firstChild;
      p.textContent = s.story.text;
      p.classList.remove('new'); void p.offsetWidth; p.classList.add('new'); // fades in again
    }
    $('radio').hidden = !s.radio;
    if (s.radio) { txt($('radio').firstChild, s.radio.who + ':'); txt($('radio').lastChild, s.radio.line); }
    $('alert').hidden = !s.alert || !!shown;
    if (s.alert) txt($('alert').firstElementChild, s.alert.text);
    txt($('foeName'), s.foeName);
    txt($('soft'), s.soft);
    s.tactics.forEach((t, i) => {
      const b = $(['bForm', 'bStance', 'bHeight'][i]);
      txt(b.querySelector('span'), t.value);
      b.classList.toggle('on', t.on);
    });
    txt($('msg'), s.message);
    txt($('bPause'), s.paused ? 'Resume' : 'Pause');
    $('bPause').classList.toggle('on', s.paused);
    $('paused').hidden = !s.paused || !!shown;
    if (shown === 'base') drawBase();
  }

  function open(name) {
    shown = name;
    $('help').hidden = name !== 'help';
    $('end').hidden = name !== 'end';
    $('base').hidden = name !== 'base';
    refresh();
    if (name) { $(name).querySelector('.go').focus({ preventScroll: true }); $(name).scrollTop = 0; }
    else if (document.activeElement) document.activeElement.blur();
  }

  return {
    refresh, open,
    get shown() { return shown; },
    result(title, won, facts, next) {
      $('endTitle').textContent = title;
      $('endTitle').className = won ? 'win' : 'lose';
      $('endText').textContent = facts;
      $('endLoot').innerHTML = getBase().stores.filter((r) => r.got).map((r) => store(r, true)).join('');
      $('bAgain').textContent = next;
      open('end');
    },
    tip(name, x, y) {
      const t = $('tip');
      t.hidden = !name;
      if (name) { txt(t, name); t.style.transform = `translate(${Math.min(x + 14, innerWidth - 190)}px, ${y + 16}px)`; }
    },
  };
}
