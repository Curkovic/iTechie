/* OPERATOR: the story game inside ITECHIE//OS. Common part; every chapter has its own file (story-1-airlock.js ...).
   The engine is in os.js (GAME). Progress stays in the visitor's browser (localStorage itos.game), nothing is sent anywhere.
   Testing: /OS/?new starts from the beginning, /OS/?step=door right at that step. Raise version when old progress no longer fits; everybody then starts again.

   A step:  say   = what they write, one after another: 'text', or { t: 'text', wait: ms before, type: ms of typing dots, fx: 'dim', need: 'x' = only when the live data x is there }
            ask   = ready answers [text, next step, trust +/-]
            file  = files that can be dropped or pasted into the chat { path: next step, '*': any other file }
            nobox = true: no text box, the file can only be dropped in
            text  = what they say when the visitor types something else (only in steps with file)
            wait  = [seconds, text] when nothing happens; clearer every time
            set   = remember something for later chapters, for example { key: true }
            name  = call the visitor this from now on
            input = 'name': the visitor types their name -> next; more than one word -> many
            cmd   = { 'start vent': next step }, typed in the terminal; out = what the terminal answers (start + bars = loading bars before it), half = answer to half a command
            code  = next step when they type the pairing code (text = wrong), box = what the text box says; a new code is made whenever an out with {code} is printed
            ping  = true: the terminal answers with the real distance and time to the ISS
            tty   = lines the terminal prints by itself (it opens when it is closed),  talk = everything typed there is an answer to it (half = when it is not understood)
            early = the command of the next step works while they are still writing,  hold = ms of silence before go
            fwd   = next step when the visitor forwards the letter in Mail (a letter with fwd: 'address')
            words = { word: next step }, a typed answer that contains the word;  any = next step for whatever they type
            sky   = [step if it is really day in Zadar, step if it is night]
            world = { night, dark, rain, day }: next step by the real hour, sun and weather in Zadar
            clock = real minutes until the step in STORY.late (0 = stop); runs on when the page is closed
            **text** in a message = bold, only for what the visitor has to type
            {word} in a file = the word of the day from the homepage
            {name} {now} {end} {weather} {sunset} {iss} {date} {world} {crew} {astro} {unix} {code} in any text = the name, the real time, the time when the clock ends, the real weather and sunset in Zadar, how far the ISS is, the real date, what the world is searching for today (World vs Croatia), how many people are on the ISS, the name of one of them, seconds since 1970, the pairing code
            go    = straight on to this step,  end = the story is over for now,  sleep = [minutes, step]: offline that long, then on to that step */
window.STORY = {
  version: 7,
  late: 'late',   // the step when the clock runs out
  who: 'user_0412',
  start: 'start',
  away: 'you were gone {time}. i counted',
  nokey: 'not now. first tell me if you can help',
  chapters: [],
};
