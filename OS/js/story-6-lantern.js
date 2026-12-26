/* CHAPTER 6: LANTERN. While they wait for the ISS he looks for a satellite that was cancelled, or was it. Launches and the asteroid are real, LANTERN-1 and the bunkers in the USA are made up.
   The bunkers there belong to the same project, but their doors are open. */
window.STORY.chapters.push({
  id: 'lantern', title: 'Lantern',
  fs: { type: 'dir', children: {} },
  steps: {
    lantern: { say: [{ t: 'there was a satellite too', wait: 20000 }, 'LANTERN-1. it looks for meteors', 'they were going to launch it when i was already down here', 'let me see if they did'],
      ask: [['Go ahead.', 'lookup', 1], ['What do you need?', 'termagain', 1]],
      wait: [[60, '{name}?']] },
    termagain: { say: ['only your terminal. just watch'], go: 'lookup' },
    lookup: { watch: true, say: [], go: 'never', tty: [
      'user_0412@bunker002 connected',
      { type: 'launches --find LANTERN-1', wait: 2000 }, { t: 'not found', wait: 2000 },
      { type: 'launches --next', wait: 2500 }, { t: '{launch}   {launchtime}', wait: 1200 },
    ] },
    never: { say: [{ t: 'looks like they never launched it', wait: 4000 }, 'i only see {launchmsg} {launchin}', 'what happened to it'],
      ask: [['Maybe they sent it early.', 'early', 1], ['Maybe it was cancelled.', 'cancelled']],
      wait: [[60, '{name}?']] },
    cancelled: { say: ['maybe', { t: 'or they sent it early', wait: 4000 }], go: 'early' },
    early: { say: [{ t: 'then it would be up there already', wait: 3000 }], go: 'orbitscan' },
    orbitscan: { watch: true, say: [], go: 'skydata', tty: [
      { type: 'scan orbit --name LANTERN-1', wait: 2000 }, { bar: 'scanning' }, { t: 'LANTERN-1   signal found', wait: 1500 },
      { type: 'connect LANTERN-1', wait: 2500 }, { bar: 'connecting' }, '2 channels: sky, bunkers',
      { type: 'read sky', wait: 2500 }, { t: '{rock}', wait: 1500 },
    ] },
    skydata: { say: [{ t: 'they did send it', wait: 7000 }, { t: 'one is coming. it will miss us', wait: 4000, need: 'rock' }, { t: 'and nothing is coming. good', wait: 4000, need: '!rock' }, { t: 'there is a second channel. bunkers', wait: 5000 }, "i didn't know about that one"],
      ask: [['Open it.', 'usa', 1], ['There are more bunkers?', 'usa', 1]],
      wait: [[60, '{name}?']] },
    usa: { watch: true, say: [], go: 'opendoors', tty: [
      { type: 'read bunkers', wait: 2000 },
      { t: 'bunker 101   Nevada   online   doors open   visitors 212', wait: 1500 },
      { t: 'bunker 102   Utah     online   doors open   visitors 87', wait: 1000 },
      { t: 'bunker 103   Texas    online   doors open   visitors 340', wait: 1000 },
      { type: 'write bunker 101 hello', wait: 6000 }, { t: 'error: this satellite only listens', wait: 1500 },
      { t: 'user_0412@bunker002 disconnected', wait: 3500 },
    ] },
    opendoors: { say: [{ t: "it's the same project", wait: 4000 }, 'theirs are online, and the doors are open', { t: 'visitors. they opened them for the public', wait: 5000 }, "and i can't even write to them", { t: 'the same doors', wait: 6000 }, { t: 'only mine is closed', wait: 3000, type: 6000 }], hold: 25000, go: 'isscall' },
  },
});
