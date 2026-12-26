/* OPERATOR: the story game inside ITECHIE//OS. Common part; every chapter has its own file (story-1-airlock.js ...).
   The engine is in os.js (GAME). Progress stays in the visitor's browser (localStorage itos.game), nothing is sent anywhere.
   Testing: /OS/?new starts from the beginning. Raise version when old progress no longer fits; everybody then starts again.

   A step:  say   = what they write, one after another: 'text', or { t: 'text', wait: ms before, fx: 'dim' }
            ask   = ready answers [text, next step, trust +/-]
            file  = files that can be dropped or pasted into the chat { path: next step, '*': any other file }
            text  = what they say when the visitor types something else (only in steps with file)
            wait  = [seconds, text] when nothing happens; clearer every time
            set   = remember something for later chapters, for example { key: true }
            go    = straight on to this step,  end = chapter over */
window.STORY = {
  version: 3,
  who: 'user_0412',
  start: 'start',
  away: 'you were gone {time}. i counted',
  nokey: 'not now. first tell me if you can help',
  chapters: [],
};
