/* CHAPTER 1: AIRLOCK. Goal: air. The key only starts the air, nobody gets out before the end of the game. Then a door deeper inside, with a password. */
window.STORY.chapters.push({
  id: 'airlock', title: 'Airlock',
  // the terminal somebody left open
  term: [
    ['~/scripts', 'mkdir keys'],
    ['~/scripts', 'cd keys'],
    ['~/scripts/keys', 'ssh-keygen -f airlock', 'Generating public/private key pair.\nYour private key has been saved in airlock.private\nYour public key has been saved in airlock.public'],
  ],
  half: 'cat /et',
  before: [],
  fs: { type: 'dir', children: {
    etc: { type: 'dir', children: {
      passwd: { type: 'file', content: 'operator:x:1000:/home/operator:away\nguest:x:1001:/home/guest:you\nuser_0411:x:411:/bunker:closed\nuser_0412:x:412:/bunker:airlock jammed' },
    } },
    home: { type: 'dir', children: { operator: { type: 'dir', children: { Desktop: { type: 'dir', children: {
      'not_a_password.txt': { type: 'file', content: 'room 2\n\nmaraschino' },
    } }, scripts: { type: 'dir', children: {
      keys: { type: 'dir', children: {
        'airlock.private': { type: 'file', content: 'AIRLOCK 01 / MANUAL OVERRIDE\nprivate key. never give this to anyone.\n\n7f3a 09c1 e4d2 55b8 1b6e a0f7 c93d 2284\n6e11 d8f0 37ac 9b42 f05d 81ce 4a97 b3e6\n0412 c7d9 2ef8 6a13 958b e02c 74f1 dd50' },
        'airlock.public': { type: 'file', content: 'AIRLOCK 01 / MANUAL OVERRIDE\npublic key. this one is for everybody.\n\n19be 44a7 d06c' },
      } },
    } } } } } },
  } },
  steps: {
    // --- first contact
    start: { say: [{ t: 'you there?', wait: 2000 }],
      ask: [['Yes.', 'here', 1], ['Who is this?', 'who']],
      wait: [[5, 'can you help me'], [60, 'hello?'], [150, 'please']] },
    here: { say: ['oh thank god', 'i need help'], go: 'help' },
    who: { say: ["user_0412. that's what it says on this thing", "i didn't pick it", 'i need help'], go: 'help' },
    help: { say: [],
      ask: [['What happened?', 'air', 1], ['Is this your computer?', 'his']],
      wait: [[60, 'still there?'], [180, 'say something. anything']] },
    his: { say: ["you're on his computer", 'he said if something happens, someone would sit down there'],
      ask: [['Who is he?', 'he'], ['Why should I trust you?', 'trust', -1], ['What happened?', 'air', 1]],
      wait: [[90, 'still there?'], [240, 'say something. anything']] },
    he: { say: ['the operator. he built all of this', 'he went to check the other door. two days ago'], go: 'air' },
    trust: { say: ["you shouldn't", "i wouldn't either"], go: 'air' },
    // --- the problem
    air: { say: ['i\'m locked in. but that\'s not the problem right now', 'the airlock is jammed and there is no new air coming in', 'i have enough for a while. not forever'],
      ask: [['Where are you?', 'where'], ['What do you need?', 'need', 1]],
      wait: [[90, 'are you reading this'], [240, "i'm trying to stay calm. help me with that"]] },
    where: { say: ['under you i think', "when it's really windy i can hear it"], go: 'need' },
    need: { say: ['he made a key before he left. two files', 'with the private one i can start the air by hand', 'will you send it?'],
      ask: [["Yes. I'll send it.", 'yes', 1], ['No. Private keys stay private.', 'no', -1]],
      wait: [[90, 'i know how that sounds'], [240, 'i need an answer. yes or no']] },
    // --- YES
    yes: { say: ["thank you", "it's in scripts, in keys. drag it over here, or paste what's inside"], go: 'key' },
    key: { say: [],
      file: { '/home/operator/scripts/keys/airlock.private': 'got', '/home/operator/scripts/keys/airlock.public': 'public', '*': 'wrong' },
      text: "that's not it. scripts, then keys. airlock.private",
      wait: [[120, 'did you find it? open Files, then scripts'], [240, 'scripts is on the left side. inside is a folder called keys'], [420, 'airlock.private. hold it and pull it into this window'], [660, '…are you still there?']] },
    public: { say: ["that's the public one. everybody can have that", 'the other one. airlock.private'], go: 'key' },
    wrong: { say: ['what is this', 'no. the key. scripts, then keys'], go: 'key' },
    got: { set: { key: true }, say: ['got it', { t: 'wait', wait: 1500 }, { t: "it's turning", wait: 5000, fx: 'dim' }, { t: 'i can hear the fan', wait: 4500 }, { t: 'i can breathe. thank you', wait: 2000 }], go: 'behind' },
    // --- NO
    no: { say: ['he said you would say that', 'ok. go and read it. scripts, then keys', 'then tell me again'],
      ask: [["Ok. I'll send it.", 'yes'], ['Still no.', 'no2', -1]],
      wait: [[120, 'did you read it?'], [300, "i'm not going anywhere. that's the problem"]] },
    no2: { say: ['i get it', { t: "i wouldn't send it either", wait: 1800 }, { t: "it's getting hard to breathe in here", wait: 3500 }],
      ask: [["Wait. I'll send it.", 'yes'], ["I'm sorry. I can't.", 'alone', -2]],
      wait: [[60, 'say something'], [180, 'ok. then i have to do it without you']] },
    alone: { set: { key: false }, say: ['ok', { t: 'then i turn it by hand', wait: 2500 }, { t: 'it moved', wait: 9000, fx: 'dim' }, { t: 'there is some air. not much. my hand is bad', wait: 6000 }, { t: 'i did that alone. remember it', wait: 2500 }], go: 'behind' },
    // --- both ways meet here: the second door
    behind: { say: [{ t: 'now i can see more', wait: 3000 }, 'there is a door. not the way out. it goes deeper', 'it wants a password', 'he never remembers those. he writes them down', 'is there something on his desktop?'], go: 'pass' },
    pass: { say: [],
      file: { '/home/operator/Desktop/not_a_password.txt': 'room2', '/home/operator/Desktop/passwords.txt': 'joke', '*': 'nopass' },
      text: 'no. it says wrong',
      wait: [[120, 'anything that looks like a password?'], [240, 'look at the names of the files. he thinks he is funny'], [420, 'not_a_password.txt. open it and tell me the word'], [660, '…are you still there?']] },
    joke: { say: ['i know that one', "that's his idea of a joke. there must be another file"], go: 'pass' },
    nopass: { say: ["that doesn't help", 'it must be on the desktop'], go: 'pass' },
    room2: { say: ['trying', { t: "it's open", wait: 4000, fx: 'dim' }, { t: "it's dark in here. give me a minute", wait: 3000 }], end: true },
  },
});
