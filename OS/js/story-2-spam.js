/* CHAPTER 2: SPAM. No clock, no terminal. He tells how he got locked in, then asks for mail; the letter from his wife is in Mail, Spam. */
window.STORY.chapters.push({
  id: 'spam', title: 'Spam',
  fs: { type: 'dir', children: { home: { type: 'dir', children: { operator: { type: 'dir', children: { Pictures: { type: 'dir', children: {
    'my_girl.heic': { type: 'file', content: 'ftypheic mif1 8f3c21d07e' },   // nothing on this computer opens it, only he sees it
  } } } } } } } },
  // in the Mail app from this step on; the letter is old, so it is there from the start
  mail: [{ step: 'start', id: 'letter', box: 'spam', from: 'Ana', addr: 'ana@home.end', to: 'user_0412', fwd: 'user_0412@bunker.end', when: '2026-01-14T23:41', subj: 'just in case',
    body: `Luka,

I know you won't read this. I'm writing just in case.

We got out. All of us. I kept looking back at the stairs.

They wrote "Released" in your file, same as ours. They said it's easier that way.

They told us about the reactor. That the door only closes from your side, and that you knew it when you went down. Everybody here knows it was you.

I was angry for a while. Somebody else could have gone. Then I remember who I married.

She still sets a plate for you. I let her.

I hope it was quick.

Ana` }],
  steps: {
    wake: { say: [{ t: '{name}?', wait: 3000 }, 'i slept', 'there is still air', "you should know why i'm down here"], go: 'reactor' },
    awake: { say: ['no', "you should know why i'm down here"], go: 'reactor' },   // no rest: straight on
    reactor: { say: [{ t: 'the reactor broke. the one inside', wait: 5000 }, 'everybody ran up. somebody had to go down', { t: "i'm the engineer", wait: 2500 }, { t: 'that door only closes from the inside', wait: 5000 }, 'i counted them on the speaker. seven. then my wife and my girl', { t: 'all out', wait: 4000 }],
      ask: [['Did anybody come back for you?', 'waited', 1], ['You saved everyone.', 'saved', 1]],
      wait: [[90, '{name}?']] },
    saved: { say: ['i closed a door'], go: 'waited' },
    waited: { say: [{ t: 'i thought they would come back', wait: 6000 }, { t: 'can i ask you something stupid', wait: 7000 }, 'is there any mail for me?', 'my family. maybe they wrote'], go: 'mail' },
    // --- the letter
    mail: { fwd: 'sent', say: [],
      ask: [["There's one. From your wife.", 'one', 1], ["There's nothing.", 'spam']],
      wait: [[60, 'open Mail. the envelope at the bottom'], [150, 'look in spam. her mails always end up in spam'], [420, '{name}?']] },
    spam: { fwd: 'sent', say: ['look in spam', 'her mails always end up in spam'], go: 'look' },
    look: { fwd: 'sent', say: [],
      ask: [["There's one. From your wife.", 'one', 1], ["There's nothing.", 'lied', -2]],
      wait: [[60, 'open Mail. the envelope at the bottom. then Spam'], [240, '{name}?']] },
    lied: { fwd: 'sent', say: [{ t: 'you took too long to say no', wait: 5000 }, 'forward it to me', 'i have no internet, but mail between our two computers works'], go: 'send' },
    one: { fwd: 'sent', say: [{ t: 'what does she say', wait: 3000 }, "no. don't tell me", 'forward it to me', 'i have no internet, but mail between our two computers works'], go: 'send' },
    send: { fwd: 'sent', say: [],
      ask: [["Maybe you shouldn't read it.", 'insist']],
      wait: [[45, 'open her mail. Forward, then Send'], [180, 'please']] },
    insist: { fwd: 'sent', say: ['she wrote it to me', 'open her mail. Forward, then Send'], go: 'please' },
    please: { fwd: 'sent', say: [], wait: [[120, 'please'], [360, '{name}?']] },
    // --- a minute of nothing, then the photo; no answer to refuse it
    sent: { set: { letter: true }, say: ['i have it', 'give me a minute', { t: "she thinks i'm dead", wait: 60000, type: 8000 }, { t: 'a plate', wait: 12000 }, { t: "don't write to her", wait: 8000 }, 'i want to tell her myself'], go: 'girl' },
    girl: { say: [{ t: 'there is a photo of my girl on that computer', wait: 9000 }, "it's in Pictures. send it to me"], go: 'photo' },
    photo: { nobox: true, say: [],
      file: { '/home/operator/Pictures/my_girl.heic': 'seen', '*': 'notgirl' },
      wait: [[60, 'open Files, then Pictures'], [150, 'my_girl.heic. hold it and pull it into this window'], [420, '{name}?']] },
    notgirl: { say: ["that's not her", 'my_girl.heic. in Pictures'], go: 'photo' },
    seen: { say: [{ t: 'she has my jacket on', wait: 6000, type: 8000 }, { t: "it's too big for her", wait: 5000 }, { t: 'what is it like outside right now?', wait: 9000 }],
      ask: [["It's {now}. {weather}.", 'where_is_she', 1], ["It's {now}. {sunset}.", 'where_is_she', 1]],
      wait: [[60, 'just tell me what you see']] },
    // --- real hour, real sun, real weather in Zadar
    where_is_she: { world: { night: 'asleep', dark: 'table', rain: 'window', day: 'outside' } },
    asleep: { say: [{ t: "then she's asleep now", wait: 5000 }], go: 'out' },
    table: { say: [{ t: "then they're at the table now", wait: 5000 }, 'with my plate'], go: 'out' },
    window: { say: [{ t: "then she's at the window", wait: 5000 }, 'she likes rain'], go: 'out' },
    outside: { say: [{ t: "then she's outside", wait: 5000 }, 'she never wants to come in'], go: 'out' },
    out: { say: [{ t: '{name}', wait: 7000 }, 'get me out'], go: 'skills' },
  },
});
