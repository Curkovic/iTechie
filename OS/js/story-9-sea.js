/* CHAPTER 9: THE SEA. Luka waits on the beach. His phone uses the visitor's computer one last time, and in a group chat "someone" tells what really happened:
   an asteroid with a small chance to hit, bunkers all over the world, and the day everybody was sent home. Photos are AI made. */
window.STORY.chapters.push({
  id: 'sea', title: 'The sea',
  fs: { type: 'dir', children: {} },
  steps: {
    beach: { say: [{ t: 'i can hear the sea', wait: 20000 }, { t: 'give me a second', wait: 3000 }], go: 'beachsky' },
    beachsky: { sky: ['beachday', 'beachnight'] },
    beachday: { say: [{ t: 'sea.jpg', img: 'https://pub-c4c2e4c9b31545cc9b89b57ae2b0c70a.r2.dev/os/beach-day.jpg', tall: true, wait: 12000, type: 4000 }], go: 'lasthelp' },
    beachnight: { say: [{ t: 'sea.jpg', img: 'https://pub-c4c2e4c9b31545cc9b89b57ae2b0c70a.r2.dev/os/beach-night.jpg', tall: true, wait: 12000, type: 4000 }], go: 'lasthelp' },
    lasthelp: { say: [{ t: 'they are coming to pick me up', wait: 9000 }, { t: 'my phone has no internet. can i use your computer one last time?', wait: 6000 }, 'there is someone who knows what really happened', "i'll add you to the group. you should hear it too"],
      ask: [['Of course.', 'relay2', 1], ['Who is it?', 'whoisit', 1]],
      wait: [[60, '{name}?']] },
    whoisit: { say: ['i never got a name. nobody did'], go: 'relay2' },
    relay2: { early: true, say: ['you know this one. **relay on**'], go: 'relay2cmd' },
    relay2cmd: { say: [], cmd: { 'relay on': 'group1' }, start: 'phone -> itechie -> internet', bars: ['relay'], out: 'relay: on', half: 'relay: what? try: relay on',
      wait: [[60, 'in the Terminal. **relay on**'], [240, '{name}?']] },
    // --- the group chat
    group1: { group: true, set: { group: true }, say: [
      { t: 'user_0412 created the group', sys: true, wait: 5000 }, { t: 'user_0412 added {name}', sys: true, wait: 1500 }, { t: 'someone joined', sys: true, wait: 5000 },
      { t: 'Luka?', who: 'someone', wait: 3000 }, { t: 'yes', who: 'user_0412', wait: 2000 }, { t: 'they told me. i did not believe it', who: 'someone', wait: 3000 },
      { t: 'who is {name}?', who: 'someone', wait: 4000 },
      { t: 'someone special who helped me', who: 'user_0412', wait: 3000 }, { t: 'someone i can trust', who: 'user_0412', wait: 2000 }, { t: 'someone who clicks on every link on the internet', who: 'user_0412', wait: 3500 }, { t: 'and opened my cloud computer by accident', who: 'user_0412', wait: 2500 }],
      ask: [['Hello.', 'group2', 1], ['I just clicked a link.', 'group2', 1]] },
    group2: { group: true, say: [
      { t: 'then you should both hear it', who: 'someone', wait: 3000 },
      { t: 'three years ago we found an asteroid', who: 'someone', wait: 4000 },
      { t: 'there was a small chance that it hits us. very small', who: 'someone', wait: 2500 },
      { t: 'too small to tell everybody. too big to do nothing', who: 'someone', wait: 3000 },
      { t: 'so countries all over the world built bunkers and sent people in. quietly', who: 'someone', wait: 3500 },
      { t: 'if it happened, somebody had to survive', who: 'someone', wait: 3000 }],
      ask: [["Why didn't you tell them?", 'group3', 1], ['Did it come?', 'group4', 1]] },
    group3: { group: true, say: [{ t: 'we told them something was coming', who: 'someone', wait: 3000 }, { t: 'we were afraid of what people do when they know the rest', who: 'someone', wait: 3000 }], go: 'group4' },
    group4: { group: true, say: [
      { t: 'last December we knew for sure. it will miss us', who: 'someone', wait: 4000 },
      { t: 'so we sent everybody home. all bunkers, the same day', who: 'someone', wait: 3000 },
      { t: 'that morning my reactor broke', who: 'user_0412', wait: 5000 },
      { t: 'they told us one man stayed behind that door', who: 'someone', wait: 5000 },
      { t: 'we thought nobody could survive it. so we wrote "released" and closed the file', who: 'someone', wait: 3500 },
      { t: 'nobody checked', who: 'someone', wait: 3000, type: 5000 },
      { t: 'so i closed that door for nothing', who: 'user_0412', wait: 9000, type: 7000 },
      { t: 'no', who: 'someone', wait: 3000 },
      { t: 'nine people went home that day because you closed it', who: 'someone', wait: 2000 }],
      ask: [['He waited a whole year.', 'group5', 1], ['He counted them.', 'group5', 1]] },
    group5: { group: true, say: [
      { t: 'i know', who: 'someone', wait: 5000 }, { t: "i'm sorry, Luka", who: 'someone', wait: 3000, type: 5000 },
      { t: 'a car is on the way to you. it will take you to your family', who: 'someone', wait: 4000 },
      { t: 'someone left the group', sys: true, wait: 6000 }], go: 'nowweknow' },
    nowweknow: { say: [{ t: 'so now we know', wait: 9000 }, { t: 'nothing ever came', wait: 6000, type: 5000 }], go: 'home' },
    // --- the end: the photo from the car, his message, then the computer destroys itself (only on the screen) and leaves a link to the homepage
    home: { say: [{ t: 'home.jpg', img: 'https://pub-c4c2e4c9b31545cc9b89b57ae2b0c70a.r2.dev/os/car.jpg', tall: true, wait: 6000, type: 4000 }, { t: '{name}', wait: 12000 }, { t: 'you are capable of much more than you think', wait: 4000, type: 8000 }, { t: 'do not lose trust in yourself', wait: 5000, type: 6000 }], end: true, destroy: 20000 },
  },
});
