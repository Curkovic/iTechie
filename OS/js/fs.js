/* ITECHIE//OS — the Operator's static files. Live files (status, logs, news...) come from js/live.js,
   which the os_live cron regenerates from cached site data and merges on top of this tree. */
(() => {
  // Small seeded RNG so generated images look the same every load
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function skyline(seed, sky1, sky2, glow) {
    const r = rng(seed), W = 800, H = 450;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<circle cx="${560 + r() * 120}" cy="110" r="46" fill="${glow}" opacity=".25"/>`;
    for (let layer = 0; layer < 3; layer++) {
      const shade = ['#1a1030', '#100a20', '#07050f'][layer];
      let x = -20;
      while (x < W) {
        const w = 30 + r() * 70, h = 90 + r() * (220 - layer * 40) + layer * 40;
        s += `<rect x="${x.toFixed(0)}" y="${(H - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${shade}"/>`;
        if (layer === 2 || r() > .5) {
          for (let wy = H - h + 10; wy < H - 10; wy += 14)
            for (let wx = x + 6; wx < x + w - 6; wx += 10)
              if (r() > .72) s += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="6" fill="${r() > .8 ? glow : '#fcee0a'}" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
        }
        x += w + r() * 8;
      }
    }
    s += `<rect y="${H - 3}" width="${W}" height="3" fill="${glow}"/></svg>`;
    return s;
  }

  window.SKYLINE = skyline;   // wallpapers reuse it
  const f = content => ({ type: 'file', content });
  const d = children => ({ type: 'dir', children });

  window.DEFAULT_FS = d({
    home: d({
      operator: d({
        Desktop: d({
          'README.txt': f(`IF YOU ARE READING THIS
=======================

You are on the Operator's terminal. He is away, out on the Riva,
checking the water or asleep. Guest session, read-only: look around,
touch nothing.

This machine keeps Zadar's survival data up to date:
  STATUS.txt          what is going on right now
  Documents/          journal, survival notes, city and world logs
  Space/              launches, people in orbit, asteroid watch
  /system             the node itself

APPS
  FILES       browse everything (double-click to open)
  TERMINAL    type 'help'  (try: status, threat, neofetch)
  WEB         the iTechie site, inside this machine
  NIGHT SKY   what is above Zadar right now
  ARCADE      for when the power is out and the battery is not

Data on this machine refreshes about every half hour.`),
          'survival_kit.url': f('/kit.html'),
          'untitled.txt': f('bura tomorrow?? check before the ferry'),
          'untitled (2).txt': f(`homepage order:
headline, local, sky, city hall, word, quiz
(space news lower?? try it on the phone first)`),
          'post_ideas_FINAL_v2.txt': f(`- night sky page: write a post when it's live
- arcade: 16 games, who has time for this. me apparently
- the Sea Organ sounds different before bura. record it
- "doomsday" is a better word than "survival". keep it
- ask Miles to write less about money (he won't)`),
          'fix_this_css.txt': f(`the quiz button: yellow text on white on hover. unreadable.
-> fixed. it was the browser cache all along.
NEVER trust the cache. bump the version.`),
          'Screenshot 2026-11-28 at 23.41.svg': f(skyline(77, '#0d1014', '#16212b', '#fcee0a')),
          'homepage_old_backup': d({ 'index_v5.txt': f('the old homepage, before the obsession block and the column.\nkeep it. never look at it again.') }),
          'New Folder': d({}),
          'passwords.txt': f('nice try.\nuse a password manager. like a normal person.\n\n(this file is a reminder to myself. it has been here since 2023.)'),
          '~$aft_column_notes.docx': f('LOCK FILE: owned by operator. Writer did not close cleanly.'),
          'Untitled-1.png': f(skyline(5, '#0d1014', '#1f4a66', '#ff003c')),
          'Shortcut to Shortcut to Files.url': f('/'),
          'New Folder (2)': d({ 'empty_on_purpose.txt': f('it is not empty. now it is.') }),
        }),
        Documents: d({
          'taxes_2025': d({ 'DO_THIS_BEFORE_MARCH.txt': f('receipts are in the shoebox.\nwhich shoebox: the other one.'), 'receipts_scan_01.pdf': f('%PDF'), 'receipts_scan_02.pdf': f('%PDF') }),
          'recipes': d({ 'peka.txt': f(`PEKA (for 4, or 2 hungry people)
- lamb or veal, potatoes, onions, rosemary, olive oil, salt
- under the bell, embers on top, 2 hours
- do not lift the lid every 10 minutes. you know who you are.`), 'fritule_mum.txt': f('ask again. the version I wrote down is wrong.') }),
          'manuals': d({ 'router_manual_v3.pdf': f('%PDF'), 'ups_quickstart.pdf': f('%PDF'), 'generator_DO_NOT_RUN_INDOORS.pdf': f('%PDF') }),
          'ideas.md': f(`# ideas
- a page that tells you if tonight is good for stargazing  (done: /sky/)
- a quiz for every topic                                    (24. too many?)
- an OS. nobody will find it.                               (you found it)
- weather for the Sea Organ: loud / quiet / concert
- bura alert as a push notification
- learn rust (2024, 2025, 2026...)`),
          'notes_to_self.txt': f(`- the Sea Organ is louder before bura. listen.
- 4 L of water per person per day is the minimum. plan 5 if you cook.
- keep one radio that does not need the grid
- canned figs last longer than you think
- never trust a forecast that says "light breeze" in December
- back up the node. then back up the backup.`),
          'linux_terminal_guide.txt': f(`LINUX TERMINAL, THE SHORT VERSION
=================================
Everything here also works in a real Linux terminal (bash), and most of it
works in this machine's Terminal app too. Type 'help' there for the list.

MOVING AROUND
  pwd                  where am I?
  ls                   what is here?          ls -a   include hidden files
  cd Documents         go into a folder       cd ..   one level up
  cd ~                 go home                cd /    go to the root
  tree                 the whole folder tree (not on every Linux by default)

READING FILES
  cat file.txt         print a whole file
  less file.txt        page through it (q quits) — here it just prints
  head -n 5 file.txt   first 5 lines          tail -n 5 file.txt   last 5
  wc -l file.txt       count the lines
  file photo.jpeg      what kind of file is this?

FINDING THINGS
  grep word file.txt         lines containing "word"
  grep -i word file.txt      ignore upper/lower case
  grep -rn word Documents    search a whole folder, show line numbers
  find . -name "*.log"       files by name (* = anything)

PIPES — the trick that makes Linux powerful
  cmd1 | cmd2          send the output of cmd1 into cmd2
  cat events.txt | grep Sat | head -n 3
  ls Documents | wc -l
  cat headlines.log | sort | uniq

MAKING AND CHANGING FILES (on this machine: only inside ~guest)
  touch notes.txt      empty file             mkdir ideas   new folder
  echo "hi" > a.txt    write a file           echo "more" >> a.txt   append
  cp a.txt b.txt       copy                   mv a.txt old.txt       rename / move
  rm a.txt             delete (no trash on real Linux. think twice)
  nano a.txt           edit in a simple editor

THE SYSTEM
  whoami · hostname · id   who and where you are
  ps                       running programs      kill PID   stop one
  df -h                    disk space            free -h    memory
  du -h folder             how big is a folder   top        live load
  uptime · date · cal      time things
  ip a                     network addresses     ping host  is it reachable?

GETTING HELP
  man ls               the manual for any command (q quits)
  ls --help            short help, on real Linux
  history              what you typed before. arrow up repeats it.
  Tab                  completes names. press it constantly.
  Ctrl+C               stop the running command   Ctrl+L   clear the screen

ONE RULE
  sudo = "do it as the admin". Read the command twice before you type it.
  (here: guest is not in the sudoers file. the Operator gets an email.)`),
          'contacts.txt': f(`EMERGENCY (HR)
  112   all emergencies
  192   police
  193   fire
  194   ambulance
  195   sea rescue (MRCC Rijeka)

ZADAR
  power outages   check STATUS.txt (HEP notices)
  water notices   check STATUS.txt (Vodovod)`),
        }),
        Pictures: d({
          'zadar_night.svg': f(skyline(11, '#060a1a', '#5a2140', '#00f0ff')),
          'riva_dusk.svg': f(skyline(29, '#1b1640', '#ff8a3d', '#fcee0a')),
          Screenshots: d({
            'Screenshot 2026-11-02 at 01.12.svg': f(skyline(91, '#0d1014', '#16212b', '#00f0ff')),
            'Screenshot 2026-11-02 at 01.13.svg': f(skyline(92, '#0d1014', '#16212b', '#00f0ff')),
            'Screenshot 2026-11-19 at 22.07.svg': f(skyline(93, '#0d1014', '#1b1640', '#fcee0a')),
            'Screenshot 2026-11-30 at 03.58.svg': f(skyline(94, '#0d1014', '#3a0010', '#ff003c')),
          }),
          Vacation: d({   // the images from /memo/ (AI-generated), shown straight from the site
            'IMG_0412_corgi_vs_seagull.jpeg': f('/memo/1ca.jpeg'),
            'IMG_0418_beach_nap_DO_NOT_POST.jpeg': f('/memo/3ca.jpeg'),
            'IMG_0433_club_night.jpeg': f('/memo/2ca.jpeg'),
            'IMG_0457_rooftop_guards.jpeg': f('/memo/4ca.jpeg'),
            'IMG_0502_mars_day_trip_planted_a_tree.jpeg': f('/memo/5ca.jpeg'),
            'IMG_0519_train_home.jpeg': f('/memo/6ca.jpeg'),
            'captions.txt': f(`best trip in years. the corgi lost the fight with the seagull.
the beach nap photo stays OFF the internet.
mars: overrated, no sea. the tree survived, the robot did not.
the train home took 11 hours. worth it.`),
          }),
        }),
        Music: d({
          'bunker_playlist.txt': f(`OFFLINE PLAYLIST (everything here works without internet)
  01  Sea Organ, recorded on the Riva, bura day          41:12
  02  Sea Organ, same spot, flat calm                     38:05
  03  rain on the roof, Poluotok                          60:00
  04  ferry horn, Jazine to Ugljan, 06:00                 00:09
  05  seagulls arguing over a sardine                     02:31
  06  generator hum, power cut, 3 Dec                     17:40`),
        }),
        Downloads: d({
          'ubuntu-24.04.1-desktop-amd64.iso': f('ISO'),
          'setup (1).exe': f('installer for something I no longer remember'),
          'setup (2).exe': f('the same installer. downloaded again.'),
          'movie.mkv.part': f('PART'),
          'IMG_2041.HEIC': f('HEIC'),
          'archive_old_site.zip': f('ZIP'),
          'song_draft_final_FINAL.mp3': f('MP3'),
          'wallpaper_4k (2).jpg': f('/memo/4ca.jpeg'),
        }),
        Miles: d({
          'style_rules.txt': f(`MILES — HOUSE RULES (do not show to the Operator)
1. one sentence the humans skipped, read slowly
2. no exclamation marks. ever.
3. numbers beat adjectives
4. end on the thing nobody wants to say
5. 600 words. 650 if it's raining.`),
          'readers.txt': f(`complaints this week: 3
  "too dark"         -> correct
  "who is Miles"     -> a column, not a person. probably.
  "more weather"     -> forwarded to the bura`),
        }),
      }),
    }),
    system: d({
      'config.ini': f(`[node]
hostname = itechie
location = Zadar, Croatia
coords   = 44.12N 15.23E
owner    = operator
session  = guest (read-only)

[refresh]
site     = hourly
this_os  = every 30 minutes, from cached data`),
      'diag.exe': f('binary: node diagnostics (operator only)'),
    }),
    net: d({
      'itechie_home.url': f('/'),
      'news.url': f('/news/'),
      'events.url': f('/events/'),
      'weather.url': f('/weather/'),
      'city_hall.url': f('/city/'),
      'night_sky.url': f('/sky/'),
      'launches.url': f('/launches/'),
      'rogue_ai_column.url': f('/rogue/'),
      'incidents.url': f('/incidents/'),
      'quiz.url': f('/quiz/'),
      'arcade.url': f('/games/'),
    }),
  });
})();
