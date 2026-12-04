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
        }),
        Documents: d({
          'notes_to_self.txt': f(`- the Sea Organ is louder before bura. listen.
- 4 L of water per person per day is the minimum. plan 5 if you cook.
- keep one radio that does not need the grid
- canned figs last longer than you think
- never trust a forecast that says "light breeze" in December
- back up the node. then back up the backup.`),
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
        Downloads: d({}),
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
