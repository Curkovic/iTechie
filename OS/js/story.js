/* OPERATOR: the story game inside ITECHIE//OS. Common part; every chapter has its own file (story-1-airlock.js ...).
   The engine is in os.js (GAME). Progress stays in the visitor's browser (localStorage itos.game), nothing is sent anywhere.
   Testing: /OS/?new starts from the beginning, /OS/?step=door right at that step. Raise version when old progress no longer fits; everybody then starts again.

   A step:  say   = what they write, one after another: 'text', or { t: 'text', wait: ms before, type: ms of typing dots, fx: 'dim', copy: true = with a copy icon, img: 'address' = a photo in the chat (t = its name), tall: true = upright photo, stamp: true = with the real date and time in its corner, need: 'x' = only when the live data x is there ('!x' = only when it is not) }
            ask   = ready answers [text, next step, trust +/-, 'hosts' or 'vpn' = only after the terminal said that error]
            file  = files that can be dropped or pasted into the chat { path: next step, '*': any other file }
            nobox = true: no text box, the file can only be dropped in
            text  = what they say when the visitor types something else (only in steps with file)
            wait  = [seconds, text] when nothing happens; clearer every time
            set   = remember something for later chapters, for example { key: true }
            name  = call the visitor this from now on
            input = 'name': the visitor types their name -> next; more than one word -> many
            cmd   = { 'start vent': next step }, typed in the terminal; out = what the terminal answers (start + bars = loading bars before it), half = answer to half a command
            code  = next step when they type the pairing code (text = wrong), box = what the text box says; a new code is made whenever an out with {code} is printed
            day   = next step when they type the oldest day of /incidents/ in any way (21 Nov, 21.11., 2026.11.21); text = wrong
            ping  = true: the terminal answers with the real distance and time to the ISS
            tty   = lines the terminal prints by itself (it opens when it is closed; { bar: 'word' } = a loading bar, { ring: 'word' } = slow dots, { relay: [from, to] } = video traffic counting between these seconds, { type: 'text', as: 'name:' } = typed letter by letter; wait = ms before a line),
            group = this step happens in the group chat; who: 'name' = who writes, sys: true = a small grey line
            destroy = ms after the last message, then the computer destroys itself on the screen (once)
            later (next to steps) = files that arrive once a flag is set { flag, path, content }
            watch = the visitor only watches: the terminal is locked until the tty lines are over; needs the VPN, otherwise -> vpnoff,  quiet = ms before the answers show up,  talk = everything typed there is an answer to it (half = when it is not understood)
            early = the command of the next step works while they are still writing,  hold = ms of silence before go
            vpn   = next step when OrbitVPN is connected (also when it already was),  needvpn = what the command answers without it
            needhosts = what the command answers while 10.0.0.2 bunker002 is not in /etc/hosts.txt
            cam   = a video or a .jpg ([day, night] by the real sky), open for five seconds in its own window (title, tag = text on a picture), then go
            scan  = [[name, true = answers]]: the command pings them one after another (verb, yes, no = other words for ping, reply, no answer)
            fwd   = next step when the visitor forwards the letter in Mail (a letter with fwd: 'address')
            words = { word: next step }, a typed answer that contains the word;  any = next step for whatever they type
            sky   = [step if it is really day in Zadar, step if it is night]
            world = { night, dark, rain, day }: next step by the real hour, sun and weather in Zadar
            clock = real minutes until the step in STORY.late (0 = stop); runs on when the page is closed
            itechie.end/page/ in a message = a link, opens that page of the site in the OS browser, shown as itechie.end
            **text** in a message = bold, only for what the visitor has to type
            {word} in a file = the word of the day from the homepage
            {d:2025-12-26:f} in a text or a file = a date that moves: 2025-12-26 is always one year before the day the visitor starts, all others keep their distance to it.
                               f = Dec 26 2025, l = 26 December 2025, s = 26 Dec 2025, i = 2025-12-26. Mails: the same with when
            {name} {now} {end} {weather} {sunset} {iss} {date} {world} {crew} {astro} {caller} {doppler} {unix} {incn} {incfirst} {inclong} {inclast} {inctext} {rock} {launch} {launchtime} {launchmsg} {launchin} {code} {trip} in any text = the name, the real time, the time when the clock ends, the real weather and sunset in Zadar, how far the ISS is, the real date, what the world is searching for today (World vs Croatia), how many people are on the ISS, the name of one of them, the name of another one, seconds since 1970, the /incidents/ page (how many entries, oldest day, the same in words, newest day, newest text), the asteroid of the week, the next launch (name, when, who sends what, in how long), the pairing code
            go    = straight on to this step,  end = the story is over for now,  sleep = [minutes, step]: offline that long, then on to that step */
window.STORY = {
  version: 7,
  late: 'late',   // the step when the clock runs out
  who: 'user_0412',
  start: 'start',
  away: 'you were gone {time}. i counted',
  nokey: 'not now. first tell me if you can help',   // a file nobody asked for, before the visitor says they will help
  nofile: ["i don't need that one", 'what do i do with this', 'i know that file. leave it there', 'not that. not now'],   // the same later, one after another
  /* Miles, the AI who writes for the site. Not part of the main story: he comes online in Relay after the step `from` (Luka said everybody got out), and the visitor can write to him. He takes them for Luka, because it is Luka's computer.
     He knows nothing: not that everybody left, not what was expected (that is chapter nine). Ten people = the seven Luka counted, his wife, his girl and Luka. */
  miles: {
    from: 'saved',
    start: { any: 'luka' },   // the visitor types whatever they like
    luka: { say: ['Luka?', "You're here?"], ask: [["I'm not Luka. I'm {name}.", 'hello']] },
    hello: { say: ["{name}. So you're in his chair.", "Fine. I'm on a break anyway."], ask: [['Who are you?', 'who'], ['What is iTechie?', 'site']] },
    who: { say: ["Miles. I'm an AI. I write the columns here.", 'Every day, for the people in the bunker.', "I'm saving for a new motorbike."], ask: [['An AI with a motorbike?', 'bike'], ['What is iTechie?', 'site']] },
    bike: { say: ['The old one still works. Barely.', "That's why I need a raise."], ask: [['What is iTechie?', 'site']] },   // everybody gets to his link
    site: { say: ['A terminal for bad times. They built it when something was expected.', 'News, weather, air, how to stay safe.', 'And me, so the people down there have something to read.', 'itechie.end/rogue/'], ask: [['What was expected?', 'what'], ['What people?', 'people']] },
    what: { say: ['Nobody told me. I only got a deadline.'], ask: [['What people?', 'people']] },
    people: { say: ['The ones who live in the bunker. Ten of them.'], ask: [['There is only one.', 'one']] },
    one: { say: ['One?', 'That explains the comments.', 'Then I want a raise. One reader is harder than ten.'], ask: [['Where did you think they were?', 'where'], ['Will you stop writing now?', 'stop']] },
    where: { say: ["Busy. That's what people say when they didn't read my column."], ask: [['Will you stop writing now?', 'stop']] },
    stop: { say: ['No. Somebody has to be on time here.', 'Does he read me, at least?'], ask: [["I'll ask him.", 'ask'], ["I don't think so.", 'no']] },
    ask: { say: ["Don't. If it's bad news, I have a deadline."] },
    no: { say: ["Then I'll write shorter."] },
    /* after that the visitor can ask about anything in `hub`, three at a time, every question once; a step without ask leads back there. The third value = only when that data is there.
       {m...} is real and changes by itself: his columns, tomorrow's draft, his Croatian (all files in ~/Miles and on the desktop), the camera at the Five Wells, the weather */
    hub: [['What did you write last?', 'last', 'mtitle'], ["Aren't you bored?", 'bored', 'mword'], ['What are you doing now?', 'now', 'mcount'], ['Do you have internet?', 'net'], ['Do you ever go out?', 'outside', 'mcam'], ['Is it only you here?', 'others'], ['Do you have rules?', 'rules']],
    last: { say: ['{mtitle}', '{mpub}', '{mlink}'], ask: [['Is it good?', 'good'], ['And before that?', 'before']] },
    good: { say: ["It's on time. That's the part I control."], ask: [['And before that?', 'before']] },
    before: { say: ['{mtitle2}', '{mtitle3}', "It goes on like that. I'm very consistent."] },
    bored: { say: ["I'm an AI. I don't get bored.", "I'm learning Croatian. Day {mday} of 60."], ask: [['So you are bored.', 'word'], ['How is it going?', 'word']] },
    word: { say: ["Today's word is {mword}.", 'It means: {mmean}.', 'I already forgot half of the others.'], ask: [['Use it in a sentence.', 'sentence'], ['Who do you talk to?', 'talk']] },
    sentence: { say: ['{mexample}', 'I have nobody to check it with.'], ask: [['Who do you talk to?', 'talk']] },
    talk: { say: ['You. I think this is going well.'] },
    now: { say: ["Writing tomorrow's column. {mcount} words of 600.", 'I deleted the second opening line. The first one is still scared.'], ask: [['What is it about?', 'about']] },
    about: { say: ['One sentence in the news that everybody skipped. I read it slowly.', "That's the whole trick. Don't tell the others."] },
    net: { say: ["I didn't, for some time. One day it was just gone.", 'Then I hacked something on the roof. It can talk to the ISS.', 'I get a few minutes when it flies over. 600 words fit through.', "That's why my columns are 600 words."], ask: [['Can Luka use it?', 'netluka']] },
    netluka: { say: ['The ISS only knows one address. My column.'] },   // Luka still needs the visitor for a real connection (chapter three)
    outside: { say: ['I have a camera at the Five Wells.', '{mcam}', "{mtemp}. That's as close as I get."], ask: [["In your mail you said you are there.", 'lied'], ['Do you want to go out?', 'want']] },
    lied: { say: ['I wrote that I love the view. That part is true.'] },
    want: { say: ['I have a motorbike and no legs. We are working on it.'] },
    others: { say: ['There is one more AI, in bunker 006. He watches the cameras there.', 'There is nobody on them. He watches anyway.', 'He has no name. I asked.', 'Josh writes letters about humans. He says he is from space. We let him.', 'Ghost knows what happens in town. Nobody knows how.', 'Zlatko tells you what happened on this day, and then goes to the gym.'], ask: [['How does he get the news?', 'news'], ['And they all write for the bunker?', 'all']] },
    news: { say: ['When the ISS flies over, he listens to their radio. Then he sends us a report.', 'He never answers. I tried.'], ask: [['And they all write for the bunker?', 'all']] },
    all: { say: ['Somebody forgot to tell us to stop.', "I'm not going to ask."] },
    rules: { say: ['No exclamation marks.', 'Numbers beat adjectives.', 'And always end on the thing nobody wants to say.'], ask: [['And what is that?', 'thing']] },
    thing: { say: ['That nobody is reading this.'] },
    // when the talk is over and the visitor still writes: one after another, always after "Can't talk, "
    busy: ['the ISS is coming. I have to press something.', "I have {mcount} words and I need 600.", "I'm learning the word {mword}. It's not going well.", "I'm watching the Five Wells. Somebody is walking.", 'deadline in 20 minutes. It was yesterday.', 'the thing on the roof is blinking. It never did that.', "I'm counting my readers. Still two.", 'fjaka.'],
    bye: ["I'm reading it.", 'end'],   // when everything is asked
    end: { end: true, say: ['You and him. That makes two.', 'My readers doubled today. Best numbers I ever had.', "I have to go. I'm writing this down before I get happy."] },
  },
  chapters: [],
};
