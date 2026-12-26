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

export function createPage({ getState, press }) {
  const rows = { fleet: new Map(), foes: new Map() };
  let shown = null; // 'help', 'end' or null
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
      txt(r.tag, !s.alive ? 'Lost' : s.docked ? 'Repairing' : '');
      r.b.disabled = !s.alive;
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
    txt($('msg'), s.message);
    txt($('bPause'), s.paused ? 'Resume' : 'Pause');
    $('bPause').classList.toggle('on', s.paused);
    $('paused').hidden = !s.paused || !!shown;
  }

  function open(name) {
    shown = name;
    $('help').hidden = name !== 'help';
    $('end').hidden = name !== 'end';
    refresh();
    if (name) $(name).querySelector('.go').focus({ preventScroll: true });
    else if (document.activeElement) document.activeElement.blur();
  }

  return {
    refresh, open,
    get shown() { return shown; },
    result(won, facts) {
      $('endTitle').textContent = won ? 'Victory' : 'Defeat';
      $('endTitle').className = won ? 'win' : 'lose';
      $('endText').textContent = facts;
      open('end');
    },
    tip(name, x, y) {
      const t = $('tip');
      t.hidden = !name;
      if (name) { txt(t, name); t.style.transform = `translate(${Math.min(x + 14, innerWidth - 190)}px, ${y + 16}px)`; }
    },
  };
}
