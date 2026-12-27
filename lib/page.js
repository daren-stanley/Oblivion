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
  return `${h}</div><h3>Heroes</h3><p>★ ${b.hero}.</p>`;
}
function techHtml(b) {
  const open = b.branches.find((x) => x.kind === b.tab) || b.branches[0];
  let h = `<h3>Tech tree</h3><p>${b.battles}. ${b.threat}. Upgrades fly from your next battle. ▲ marks where you can afford one.</p><div class="tabs">`;
  for (const x of b.branches) h += `<button data-id="${x.id}" aria-pressed="${x === open}">${x.name}${x.ready ? ' <b>▲</b>' : ''}</button>`;
  h += '</div>';
  for (const r of open.rows) {
    const cost = r.cost.map((c) => `<span${c.short ? ' class="no"' : ''}>${c.n} ${c.name}</span>`).join(', ');
    h += `<div class="tech"><span><strong>${r.name}</strong><span class="pips" aria-label="Level ${r.level} of ${r.max}">${'●'.repeat(r.level)}${'○'.repeat(r.max - r.level)}</span>${r.now}${r.next ? ' → <b>' + r.next + '</b>' : ''}<small>${cost || r.what}</small></span>`
      + `<button data-id="${r.id}" aria-label="Upgrade ${r.name}"${r.can ? '' : ' disabled'}>${!r.next ? 'Max' : r.can ? 'Upgrade' : 'Too dear'}</button></div>`;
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
  const parts = [['baseStores', storesHtml], ['baseTech', techHtml], ['baseUnits', unitsHtml]].map(([id, html]) => ({ box: $(id), html, was: '' }));
  function drawBase() {
    const b = getBase();
    for (const p of parts) {
      const h = p.html(b);
      if (h === p.was) continue;
      const f = p.box.contains(document.activeElement) && document.activeElement.dataset.id;
      p.box.innerHTML = p.was = h;
      const again = f && p.box.querySelector(`[data-id="${f}"]`);
      if (again) (again.disabled ? p.box.querySelector('[aria-pressed=true]') : again).focus({ preventScroll: true });
    }
  }
  $('baseTech').onclick = (e) => { const x = e.target.closest('button[data-id]'); if (x) { press(x.dataset.id); refresh(); } };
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
    txt($('foeName'), s.foeName);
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
    result(won, facts, ready) {
      $('endTitle').textContent = won ? 'Victory' : 'Defeat';
      $('endTitle').className = won ? 'win' : 'lose';
      $('endText').textContent = facts;
      $('endLoot').innerHTML = getBase().stores.filter((r) => r.got).map((r) => store(r, true)).join('');
      $('bEndBase').textContent = ready ? 'Upgrades' : 'Base';
      open('end');
    },
    tip(name, x, y) {
      const t = $('tip');
      t.hidden = !name;
      if (name) { txt(t, name); t.style.transform = `translate(${Math.min(x + 14, innerWidth - 190)}px, ${y + 16}px)`; }
    },
  };
}
