// Every line of story in the game. Longer notes, and why things are the way they are: docs/STORY.md
export const OPENING = [
  'The Brakk came through the Warp Gate on a Tuesday.',
  'We had the cleverest fleet ever built. Ships that could think. They switched them all off in four minutes.',
  'Then they opened the Earth like an egg.',
  'That was eleven years ago. There are still people down there, under the ash. Once each orbit we pass over them, and we listen, and somebody always answers.',
  'So we stayed.',
  'We went through the museums and the scrapyards, and we took everything too old and too stupid for the Brakk to switch off. Valves. Levers. Green screens.',
  'A freighter called the Reluctant, with every gun we could find bolted to her. And the Kestrel: a jet that can stand up and throw a punch.',
  'We are the Earth Orbital Remnant. A handful of bases still turning in the dark, each a few hundred people and a radio.',
  'Ours is called Last Orders. It has a bar, and a squadron of thieves called the Magpies.',
  'Everything we need is out there, inside somebody else\u2019s ship.',
  'Humanity faces Oblivion. Our last hopes for survival rest with you.',
  'They\u2019re coming round the Moon now. Your fleet\u2019s awake.',
];
export const readTime = (s) => 1.9 + s.length * 0.052; // seconds

// [who, line]. once: only the first time ever; the rest are heard whenever they happen. now: cuts in on whoever is talking
export const RADIO = {
  contacts: { once: true, say: [['Control', 'Contacts, far side of the Moon. Brakk. They\u2019ve seen our lights.']] },
  order: { once: true, say: [['Magpie One', 'Magpie One, moving. Nice to have someone in the chair again.']] },
  shape: { once: true, say: [['Magpie Two', 'Going to WADDLE. Nobody laugh.']] },
  scratch: { once: true, say: [['Magpie One', 'Scratch one. Mind the bits, we\u2019re keeping those.']] },
  shields: { say: [['Control', 'Shields are gone. Bar\u2019s still open. Hurry up.']] },
  down: { now: true, say: [['Control', 'Magpie One is down. \u2026Beacon\u2019s lit. She\u2019s alive. Go and win this.']] },
  victory: { once: true, say: [['Control', 'Sky\u2019s clear. Passing over Earth now. Quiet, please, everyone.'], ['Earth', '\u2026still here.']] },
  forfeit: { now: true, say: [['Control', 'The Reluctant can\u2019t take any more. Everyone aboard, leave the glasses. We go again.']] },
  drive: { once: true, say: [['Control', 'She\u2019ll jump. She\u2019ll complain, but she\u2019ll jump. Put the radio on: we\u2019re not the only ones up here.']] },
  aid: { once: true, say: [['Magpie One', 'Kestrels aboard. First time out of our own orbit in eleven years. Nobody touch anything.']] },
  arrive: { say: [['*', 'Is that\u2026 the Reluctant? We thought you were a story. Help!']] },
  saved: { say: [['*', 'You came. Nobody ever comes. Thank you.']] },
  alarm: { now: true, say: [['Control', 'Brakk at Last Orders! We\u2019re alone here. We can hold for about a minute.']] },
  overrun: { now: true, say: [['Control', 'They\u2019ve been through the stores. We\u2019re alive. The bar isn\u2019t.']] },
};
