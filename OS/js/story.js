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
  chapters: [],
};
