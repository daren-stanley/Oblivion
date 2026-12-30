// What unlocks what. The game asks this file before it lets you improve or build something; tree.html shows it and lets Daren change it.
// An id is one step: 'fighter:firepower:3' (a level of an upgrade), 'ship:kf2', 'class:4' (a size of the base) or 'idea:...' (not in the game yet).
// Always true, and not listed here: a level needs the level before it, and the base grows one class at a time.
const at = new URL(import.meta.url).search;
const { STAT_INFO, BRANCHES, TECH_MAX, branchStats } = await import('./units.js' + at);

// ---------- the tree itself: to make changes from tree.html permanent, put them here ----------
export const TREE = {
  v: 2,               // 2: the base grows in ten steps
  needs: {},          // { 'ship:kf2': ['fighter:integrity:2'] }: everything on the right must be done first
  ideas: [            // tab: the branch it is drawn in
    { id: 'idea:kf3', tab: 'base', name: 'KF-3 Merlin', what: 'The light one: hardest to hit, thin armour. Design only.', needs: ['ship:kf2'] },
    { id: 'idea:kf4', tab: 'base', name: 'KF-4 Peregrine', what: 'The last word in Kestrels. Design only.', needs: ['idea:kf3', 'class:7'] },
  ],
};

const SHIPS = { kf1: 'KF-1 Kestrel', kf2: 'KF-2 Kestrel' }, CLASS = ['Outpost', 'Spine', 'Lifeline', 'Tug', 'Skeleton', 'Hull', 'Armour', 'Ark', 'Warship', 'Wandering Fortress'], OLD = [0, 1, 5, 7, 8, 10]; // OLD: where the five sizes went (OLD_CLS in base.js)
export const TABS = { ...Object.fromEntries(Object.entries(BRANCHES).map(([k, b]) => [k, b.name])), base: 'Base' };
const KIND = { fighter: 'Kestrel', corvette: 'Corvette', mothership: 'Mothership', station: 'Station' };
export const isIdea = (id) => id.startsWith('idea:');
export function known(id, tree = now) {
  const [a, b, c] = id.split(':');
  return a === 'idea' ? tree.ideas.some((x) => x.id === id) : a === 'ship' ? Object.hasOwn(SHIPS, b) : a === 'class' ? +b >= 1 && +b <= CLASS.length : !!BRANCHES[a] && branchStats(a).includes(b) && +c >= 1 && +c <= TECH_MAX;
}
export function label(id, tree = now) {
  const [a, b, c] = id.split(':');
  return a === 'idea' ? tree.ideas.find((x) => x.id === id)?.name || 'An idea' : a === 'ship' ? SHIPS[b] : a === 'class' ? CLASS[b - 1] : `${KIND[a]} ${STAT_INFO.find((x) => x[0] === b)[1].toLowerCase()} ${c}`;
}
export const tabOf = (id, tree = now) => (isIdea(id) ? tree.ideas.find((x) => x.id === id)?.tab : BRANCHES[id.split(':')[0]] ? id.split(':')[0] : 'base');
// The step that always comes first, or null
export function before(id) {
  const [a, b, c] = id.split(':');
  if (a === 'ship' || a === 'idea') return null;
  if (a === 'class') return +b > 1 ? `class:${b - 1}` : null;
  return +c > 1 ? `${a}:${b}:${c - 1}` : null;
}
export const needs = (id, tree = now) => (isIdea(id) ? tree.ideas.find((x) => x.id === id)?.needs : tree.needs[id]) || [];
// Whether `id` has to wait for `goal`, however many steps in between
export function waitsFor(id, goal, tree = now, seen = new Set()) {
  if (id === goal) return true; if (seen.has(id)) return false; seen.add(id);
  return [before(id), ...needs(id, tree)].some((x) => x && waitsFor(x, goal, tree, seen));
}
// A copy with only what makes sense: known steps, and nothing that waits for itself
export function tidy(raw) {
  if (raw && raw.v !== 2) { const up = (id) => String(id).replace(/^class:([1-5])$/, (_, n) => 'class:' + OLD[n]), all = (l) => (Array.isArray(l) ? l.map(up) : l); raw = { ...raw, ideas: Array.isArray(raw.ideas) ? raw.ideas.map((x) => ({ ...x, needs: all(x?.needs) })) : [], needs: Object.fromEntries(Object.entries(raw.needs || {}).map(([k, l]) => [up(k), all(l)])) }; }
  const out = { v: 2, needs: {}, ideas: [] }, text = (x, n) => String(x ?? '').slice(0, n);
  for (const x of Array.isArray(raw?.ideas) ? raw.ideas : []) if (/^idea:[\w-]+$/.test(x?.id) && !out.ideas.some((y) => y.id === x.id)) out.ideas.push({ id: x.id, tab: Object.hasOwn(TABS, x.tab) ? x.tab : 'base', name: text(x.name, 40) || 'New idea', what: text(x.what, 300), needs: [] });
  const add = (id, list, to) => { for (const n of Array.isArray(list) ? list : []) if (typeof n === 'string' && known(n, out) && !to.includes(n) && !waitsFor(n, id, out)) to.push(n); };
  for (const x of out.ideas) add(x.id, raw.ideas.find((y) => y.id === x.id).needs, x.needs);
  for (const [id, list] of Object.entries(raw?.needs || {})) if (known(id, out) && !isIdea(id)) { const to = out.needs[id] = []; add(id, list, to); if (!to.length) delete out.needs[id]; }
  return out;
}

// Changes made in tree.html on this device replace the tree above
export const KEY = 'oblivion.tree';
let now = tidy(TREE);
export function reload() { now = tidy(TREE); try { const s = typeof localStorage !== 'undefined' && localStorage.getItem(KEY); if (s) now = tidy(JSON.parse(s)); } catch { /* keep the built-in tree */ } return now; }
reload();
if (typeof addEventListener === 'function') addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) reload(); }); // changed in another tab
export const current = () => now;

// ---------- the player's save against the tree ----------
export function has(s, id) {
  const [a, b, c] = id.split(':');
  return a === 'ship' ? s.ships.some((x) => x.model === b) : a === 'class' ? s.cls >= +b : a === 'idea' ? false : ((s.tech[a] || {})[b] || 0) >= +c;
}
// What still has to be done first. Ideas don't count: nothing in the game may wait for something that isn't in it
export const missing = (s, id) => needs(id).filter((x) => !isIdea(x) && !has(s, x));
