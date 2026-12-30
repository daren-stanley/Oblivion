// Every line of story in the game. Longer notes, and why things are the way they are: docs/STORY.md
// {base}, {ace}, {two} and {three} are the names the player has chosen. NAMING: the line that waits until they have
export const NAMING = 8;
export const OPENING = [
  'The Brakk came through the Warp Gate on a Tuesday.',
  'We had the cleverest fleet ever built. Ships that could think. They switched them all off in four minutes.',
  'Then they opened the Earth like an egg.',
  'That was eleven years ago. There are still people down there, under the ash. Once each orbit we pass over them, and we listen, and somebody always answers.',
  'So we stayed.',
  'We went through the museums and the scrapyards, and we took everything too old and too stupid for the Brakk to switch off. Valves. Levers. Green screens.',
  'A freighter called the Reluctant, with every gun we could find bolted to her. And the Kestrel: a jet that can stand up and throw a punch.',
  'We are the Earth Orbital Remnant. A handful of bases still turning in the dark, each a few hundred people and a radio.',
  'Ours is called {base}. It has a bar, and a squadron of thieves called the Magpies.',
  '{ace} leads them. {two} and {three} fly on either side, and nobody has ever made them fill in a form.',
  'Everything we need is out there, inside somebody else\u2019s ship.',
  'Humanity faces Oblivion. Our last hopes for survival rest with you.',
  'They\u2019re coming round the Moon now. Your fleet\u2019s awake.',
];
export const readTime = (s) => 1.9 + s.length * 0.052; // seconds

// [who, line]. once: only the first time ever; the rest are heard whenever they happen. now: cuts in on whoever is talking
export const RADIO = {
  contacts: { once: true, say: [['Control', 'Contacts, far side of the Moon. Brakk. They\u2019ve seen our lights.']] },
  order: { once: true, say: [['{ace}', '{ace}, moving. Nice to have someone in the chair again.']] },
  shape: { once: true, say: [['{who}', 'Going to WADDLE. Nobody laugh.']] },
  salvo: { once: true, say: [['Control', 'Every Kestrel has a Spaghetti Salvo loaded. Press Salvo, and don\u2019t blink.']] },
  incoming: { once: true, now: true, say: [['{ace}', 'Missiles! Lots of missiles! They\u2019ve stolen our best idea!']] },
  grand: { once: true, say: [['{who}', 'That\u2019s all of them. All twenty-four. I\u2019ll need to dock, and possibly to apologise.']] },
  torpedo: { once: true, say: [['{who}', 'Torpedo away! Only the one, mind. I\u2019ll have to dock for another.']] },
  inbound: { once: true, now: true, say: [['Control', 'Torpedoes coming in! Corvette, that\u2019s your job. Shoot them down.']] },
  swarmed: { once: true, say: [['{who}', 'They\u2019re all on me! I can\u2019t shake this many!']] },
  scratch: { once: true, say: [['{ace}', 'Scratch one. Mind the bits, we\u2019re keeping those.']] },
  shields: { say: [['Control', 'Shields are gone. Bar\u2019s still open. Hurry up.']] },
  down: { now: true, say: [['Control', '{ace} is down. \u2026Beacon\u2019s lit. Pilot\u2019s alive. Go and win this.']] },
  victory: { once: true, say: [['Control', 'Sky\u2019s clear. Passing over Earth now. Quiet, please, everyone.'], ['Earth', '\u2026still here.']] },
  forfeit: { now: true, say: [['Control', 'The Reluctant can\u2019t take any more. Everyone aboard, leave the glasses. We go again.']] },
  drive: { once: true, say: [['Control', 'She\u2019ll jump. She\u2019ll complain, but she\u2019ll jump. Put the radio on: we\u2019re not the only ones up here.']] },
  aid: { once: true, say: [['{ace}', 'Kestrels aboard. First time out of our own orbit in eleven years. Nobody touch anything.']] },
  // First time at each planet
  at_mars: { once: true, say: [['{ace}', 'That\u2019s Mars. That\u2019s actually Mars. Somebody take a picture.']] },
  at_belt: { once: true, say: [['{ace}', 'Everything out here is a rock, except the ones shooting at us.']] },
  at_jupiter: { once: true, say: [['{ace}', 'Nobody told me it would be moving.']] },
  at_saturn: { once: true, say: [['{ace}', 'Right. Everyone gets ten seconds to look. Then we work.']] },
  at_neptune: { once: true, say: [['{ace}', 'I can\u2019t find the Sun. Oh. It\u2019s that one.']] },
  arrive: { say: [['*', 'Is that\u2026 the Reluctant? We thought you were a story. Help!']] },
  saved: { say: [['*', 'You came. Nobody ever comes. Thank you.']] },
  alarm: { now: true, say: [['Control', 'Brakk at {base}! We\u2019re alone here. We can hold for about a minute.']] },
  overrun: { now: true, say: [['Control', 'They\u2019ve been through the stores. We\u2019re alive. The bar isn\u2019t.']] },
  pod: { now: true, say: [['{who}', 'I\u2019m out, I\u2019m out. Pod\u2019s flying. Somebody put the kettle on.']] },
  pick: { once: true, say: [['Control', 'Tick who\u2019s going. Anyone who stays behind guards the base.']] },
};
// The first time home: which way the base turns, which rooms light up
export const TOUR = [
  { say: 'That\u2019s home. What\u2019s left of it.', yaw: -0.5, lit: ['deck', 'quarters', 'hangar', 'workshop', 'labs', 'stores'] },
  { say: 'Command Deck on top. Living Quarters below it, and the bar.', yaw: -0.2, lit: ['deck', 'quarters'] },
  { say: 'Four docks: Hangar, Labs, Stores and Workshop.', yaw: 0.4, lit: ['hangar', 'workshop', 'labs', 'stores'] },
  { say: 'Only the Workshop has power. Fit the Hyperdrive there, and we can answer calls.', yaw: -1.0, lit: ['workshop'] },
];
