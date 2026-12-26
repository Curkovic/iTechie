/* CHAPTER 2: SPAM. No clock, no terminal. He tells how he got locked in, then asks for mail; the letter from his wife is in Mail, Spam. */
window.STORY.chapters.push({
  id: 'spam', title: 'Spam',
  fs: { type: 'dir', children: {} },
  // in the Mail app from this step on; the letter is old, so it is there from the start
  mail: [{ step: 'start', id: 'letter', box: 'spam', from: 'Ana', addr: 'ana@home.end', to: 'user_0412', when: '2026-01-14T23:41', subj: 'just in case',
    body: `I know you won't read this. I'm writing just in case.

We got out. All of us. I kept looking back at the stairs.

They wrote "Released" in your file, same as ours. They said it's easier that way.

They told us about the reactor. That the door only closes from your side, and that you knew it when you went down. Everybody here knows it was you.

I was angry for a while. Somebody else could have gone. Then I remember who I married.

She still sets a plate for you. I let her.

I hope it was quick.

Ana` }],
  steps: {
    wake: { say: [{ t: '{name}?', wait: 3000 }, 'i slept', 'there is still air'],
      ask: [['How did you get locked in?', 'reactor', 1], ['What do you need?', 'askme']],
      wait: [[60, 'are you there?'], [240, '{name}?']] },
    askme: { say: ['nothing you can send me', 'just talk to me. ask me something'],
      ask: [['How did you get locked in?', 'reactor', 1]],
      wait: [[90, 'you can ask. i remember everything']] },
    reactor: { say: [{ t: 'the reactor broke. the one inside', wait: 5000 }, 'everybody ran up. somebody had to go down', { t: "i'm the engineer", wait: 2500 }, { t: 'that door only closes from the inside', wait: 5000 }, 'i counted them on the speaker. seven. then my wife and my girl', { t: 'all out', wait: 4000 }],
      ask: [['Did anybody come back for you?', 'waited', 1], ['You saved everyone.', 'saved', 1]],
      wait: [[90, '{name}?']] },
    saved: { say: ['i closed a door'], go: 'waited' },
    waited: { say: [{ t: 'i thought they would come back', wait: 6000 }, { t: 'can i ask you something stupid', wait: 7000 }, 'is there any mail for me?', 'my family. maybe they wrote'], go: 'mail' },
    // --- the letter
    mail: { say: [],
      ask: [["There's one. From your wife.", 'one', 1], ["There's nothing.", 'spam']],
      wait: [[60, 'open Mail. the envelope at the bottom'], [150, 'look in spam. her mails always end up in spam'], [420, '{name}?']] },
    spam: { say: ['look in spam', 'her mails always end up in spam'], go: 'look' },
    look: { say: [],
      ask: [["There's one. From your wife.", 'one', 1], ["There's nothing.", 'lied', -2]],
      wait: [[60, 'open Mail. the envelope at the bottom. then Spam'], [240, '{name}?']] },
    lied: { say: [{ t: 'you took too long to say no', wait: 5000 }, 'send it to me'], go: 'send' },
    one: { say: [{ t: 'what does she say', wait: 3000 }, "no. don't tell me", 'send it to me'], go: 'send' },
    send: { say: [],
      ask: [["I'm sending it.", 'sent', 1], ["Maybe you shouldn't read it.", 'insist']],
      wait: [[90, 'please']] },
    insist: { say: ['she wrote it to me'], go: 'send' },
    // --- two minutes of nothing, then the end of chapter two
    sent: { set: { letter: true }, say: [{ t: "she thinks i'm dead", wait: 120000 }, { t: 'a plate', wait: 12000 }, { t: "don't write to her", wait: 8000 }, 'i want to tell her myself', { t: '{name}', wait: 5000 }, 'get me out'], end: true },
  },
});
