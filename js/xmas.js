/* DimiBot – Χριστούγεννα (1 Δεκεμβρίου – 7 Ιανουαρίου): χιόνι, μέτρηση μέρες ως τα Χριστούγεννα με
   χριστουγεννιάτικη μελωδία στο άνοιγμα, και δωρεάν χριστουγεννιάτικες εμφανίσεις για τον DimiBot. */
window.DB = window.DB || {};
(function () {
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const season = m === 11 || (m === 0 && d <= 7);
  const PR = DB.progress, V = DB.voice, S = DB.settings;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffleA = a => DB.content.shuffle(a);

  /* δωρεάν εμφανίσεις (0 αστέρια, ανοιχτές όλο τον χρόνο αφού τις πάρει) */
  const ADD = {
    hat: [{ id: 'santa', name: 'Σκούφος Αϊ-Βασίλη', e: '🎅', price: 0 }, { id: 'antlers', name: 'Κέρατα ταράνδου', e: '🦌', price: 0 }],
    shirt: [{ id: 'xmas', name: 'Χριστουγεννιάτικη κόκκινη', c: ['#D62828', '#1B7F3B'], price: 0 }, { id: 'xmasg', name: 'Χριστουγεννιάτικη πράσινη', c: ['#1B7F3B', '#FFFFFF'], price: 0 }],
    tattoo: [{ id: 'tree', name: 'Δεντράκι', e: '🎄', price: 0 }, { id: 'snowman', name: 'Χιονάνθρωπος', e: '⛄', price: 0 }, { id: 'gift', name: 'Δωράκι', e: '🎁', price: 0 },
      { id: 'reindeer', name: 'Τάρανδος', e: '🦌', price: 0 }, { id: 'bell', name: 'Καμπανάκι', e: '🔔', price: 0 }, { id: 'flake', name: 'Χιονονιφάδα', e: '❄️', price: 0 }, { id: 'santaT', name: 'Αϊ-Βασίλης', e: '🎅', price: 0 }]
  };
  Object.keys(ADD).forEach(k => ADD[k].forEach(it => {
    if (!PR.ITEMS[k].some(x => x.id === it.id)) PR.ITEMS[k].push(it);
    if (season && !PR.owns(k, it.id)) PR.own(k, it.id);
  }));
  PR.save();
  if (!season) return;

  /* χιόνι */
  document.documentElement.classList.add('xmas');
  const snow = document.createElement('div'); snow.className = 'snow'; snow.setAttribute('aria-hidden', 'true');
  snow.innerHTML = Array.from({ length: 36 }, () => { const s = 6 + Math.random() * 14; return `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${7 + Math.random() * 9}s,${3 + Math.random() * 3}s;animation-delay:-${Math.random() * 14}s,-${Math.random() * 3}s;opacity:${.5 + Math.random() * .5}"></i>`; }).join('');
  document.body.appendChild(snow);

  /* πόσες μέρες για τα Χριστούγεννα */
  const xm = new Date(now.getFullYear() + (m === 0 ? -1 : 0), 11, 25), today0 = new Date(now.getFullYear(), m, d);
  const days = Math.round((xm - today0) / 864e5);
  const NUM = DB.content.NUM;
  const n = (S.childName || 'Δημήτρη');
  const line = days > 1 ? `Χο χο χο, ${n}! Ξέρεις κάτι; Μένουν ${days <= 10 ? NUM[days] : days} μέρες για τα Χριστούγεννα! Ο Αϊ-Βασίλης ετοιμάζει τα δώρα!`
    : days === 1 ? `Χο χο χο, ${n}! Αύριο είναι Χριστούγεννα! Απόψε έρχεται ο Αϊ-Βασίλης!`
    : days === 0 ? `Καλά Χριστούγεννα, ${n}! Χο χο χο! Χρόνια πολλά!`
    : `Χρόνια πολλά, ${n}! Καλή χρονιά, με πολλά καλάθια και πολύ γέλιο!`;
  setTimeout(() => DB.robot && DB.robot.setBubble((days > 0 ? `🎄 ${days} μέρες για τα Χριστούγεννα! ` : '🎄 ') + line.replace(/^Χο χο χο, [^!]*! /, '')), 700);

  /* μελωδία «Jingle Bells» (παραδοσιακή) με καμπανάκια */
  function jingle() {
    const E = 659, G = 784, C = 523, D = 587, seq = [[E, .2], [E, .2], [E, .4], [E, .2], [E, .2], [E, .4], [E, .2], [G, .2], [C, .3], [D, .1], [E, .7]];
    let t = 0;
    seq.forEach(([f, dur]) => { V.tone(f, dur * 1.6, 'sine', .16, t); V.tone(f * 2.01, dur, 'sine', .05, t); t += dur * 1.05; });
    for (let i = 0; i < 14; i++) V.tone(2600 + Math.random() * 1400, .06, 'triangle', .03, i * .17); // κουδουνάκια έλκηθρου
    return t;
  }
  /* ο ήχος και η φωνή χρειάζονται ένα πάτημα (κανόνας του browser): με το πρώτο άγγιγμα */
  const once = () => {
    document.removeEventListener('pointerdown', once, true);
    const t = jingle();
    setTimeout(() => { if (!(DB.app && DB.app.busy)) { DB.robot.run('CHEER'); DB.robot.say(line); } }, t * 1000 + 300);
  };
  document.addEventListener('pointerdown', once, true);
  /* ---------- Ημερολόγιο Αντίστροφης Μέτρησης (Advent): 24 πορτούλες, μία κάθε μέρα ---------- */
  const SUR = [
    ['⭐', 'stars', 3, 'Τρία αστεράκια για να ξεκινήσει ο Δεκέμβρης!'], ['🗣️', 'say', 'Merry Christmas!', 'Στα αγγλικά λέμε: {Merry Christmas!} Πες το κι εσύ!'],
    ['🦌', 'move', 'Πήδα πέντε φορές σαν τάρανδος του Αϊ-Βασίλη!'], ['😂', 'say', '', 'Τι τρώει ο χιονάνθρωπος για πρωινό; Χιονο-κορν-φλέικς! Χαχα!'],
    ['💡', 'say', '', 'Ήξερες ότι οι τάρανδοι έχουν μάτια που αλλάζουν χρώμα τον χειμώνα, για να βλέπουν στο σκοτάδι;'], ['⭐', 'stars', 3, 'Μπόνους αστέρια για τον καλύτερο συμπαίκτη!'],
    ['🎨', 'say', '', 'Αποστολή: ζωγράφισε έναν χιονάνθρωπο με κασκόλ! Πάτα Παιχνίδια και μετά Ζωγραφική!'], ['🗣️', 'say', 'snowman', 'Ο χιονάνθρωπος στα αγγλικά λέγεται {snowman}! {snowman}!'],
    ['🤗', 'say', '', 'Η σημερινή έκπληξη: δώσε μια μεγάλη αγκαλιά στη μαμά, στον μπαμπά και στον Μπέμπη!'], ['🎵', 'song', '', 'Πάμε να τραγουδήσουμε μαζί το Τζινγκλ Μπελς!'],
    ['😂', 'say', '', 'Γιατί ο Αϊ-Βασίλης πάει στο γήπεδο; Για να βάλει καλάθι… με δώρα! Χαχα!'], ['⭐', 'stars', 4, 'Τέσσερα αστεράκια, όσα και τα πόδια του ταράνδου!'],
    ['💡', 'say', '', 'Ήξερες ότι κάθε χιονονιφάδα έχει έξι μυτούλες και δεν υπάρχουν δύο ίδιες;'], ['🗣️', 'say', 'present', 'Το δώρο στα αγγλικά λέγεται {present}! Πες το: {present}!'],
    ['🏀', 'move', 'Κάνε δέκα ντρίπλες για τον Αϊ-Βασίλη!'], ['😂', 'say', '', 'Τι λέει το χριστουγεννιάτικο δέντρο στο ρομπότ; Μη με κόβεις, είμαι φωτεινό! Χαχα!'],
    ['🧸', 'say', '', 'Η σημερινή αποστολή: μάζεψε τα παιχνίδια σου γρήγορα σαν ξωτικό του Αϊ-Βασίλη!'], ['⭐', 'stars', 5, 'Πέντε αστεράκια για το σπουδαίο ξωτικό!'],
    ['💡', 'say', '', 'Ήξερες ότι στην Ελλάδα στολίζουμε και καραβάκι; Είναι παλιό ελληνικό έθιμο!'], ['🗣️', 'say', 'Happy New Year!', 'Καλή χρονιά στα αγγλικά: {Happy New Year!}'],
    ['🎶', 'say', '', 'Σήμερα πες τα κάλαντα σε κάποιον που αγαπάς! Καλήν εσπέραν, άρχοντες!'], ['❄️', 'move', 'Πάγωσε σαν χιονάνθρωπος μέχρι να μετρήσω ως το δέκα!'],
    ['⭐', 'stars', 6, 'Έξι αστεράκια, σχεδόν φτάσαμε!'], ['🎁', 'stars', 15, 'Αύριο έρχονται τα Χριστούγεννα! Μεγάλο δώρο: δεκαπέντε αστέρια! Καλά Χριστούγεννα!']
  ];
  const yr = (m === 0 ? now.getFullYear() - 1 : now.getFullYear()), key = 'advent_' + yr;
  const openedL = () => DB.store.read(key, []);
  const avail = day => m === 0 || day <= d;
  function cal() {
    const op = openedL(), box = document.createElement('div');
    box.className = 'modal advent'; box.innerHTML = `<div class="advBox"><h2>🎄 Ημερολόγιο των Χριστουγέννων</h2><p class="note">Κάθε μέρα ανοίγει μία πορτούλα με έκπληξη!</p>
      <div class="advGrid">${Array.from({ length: 24 }, (_, i) => i + 1).map(k => `<button class="advD${op.includes(k) ? ' open' : ''}${avail(k) ? '' : ' lock'}${k === d && m === 11 ? ' today' : ''}" data-day="${k}">${op.includes(k) ? `<span class="emo">${SUR[k - 1][0]}</span>` : `<b>${k}</b>`}</button>`).join('')}</div>
      <div class="advOut"></div><button class="ghost" data-close>Κλείσε</button></div>`;
    document.body.appendChild(box);
    box.onclick = e => {
      if (e.target === box || e.target.closest('[data-close]')) { box.remove(); return; }
      const b = e.target.closest('[data-day]'); if (!b) return;
      const k = +b.dataset.day;
      if (!avail(k)) { V.sfx.wrong(); DB.robot.say(`Υπομονή! Αυτή ανοίγει στις ${k} Δεκεμβρίου!`); return; }
      const first = !openedL().includes(k), s = SUR[k - 1];
      if (first) { DB.store.write(key, openedL().concat(k)); b.classList.add('open', 'pop'); b.innerHTML = `<span class="emo">${s[0]}</span>`; }
      V.sfx.chest ? V.sfx.chest() : V.sfx.coin(); DB.robot.confetti(70);
      box.querySelector('.advOut').innerHTML = `<div class="advCard"><span class="emo">${s[0]}</span><p>${s[3].replace(/[{}]/g, '')}${s[1] === 'move' ? s[2] : ''}</p></div>`;
      if (s[1] === 'stars' && first) { PR.addStars(s[2], 'advent'); DB.ui && DB.ui.flyStar && DB.ui.flyStar(b, Math.min(5, s[2])); }
      if (s[1] === 'song') jingle();
      DB.robot.say(s[1] === 'move' ? s[2] : s[3]); DB.robot.run(s[1] === 'move' ? 'JUMP' : 'HAPPY');
    };
  }
  if (m === 11 && d <= 24) {
    const btn = document.createElement('button'); btn.className = 'go big advBtn'; btn.innerHTML = '🎄 Ημερολόγιο Χριστουγέννων' + (openedL().includes(d) ? '' : ' <span class="advNew">Νέα έκπληξη!</span>');
    btn.onclick = () => { V.sfx.tap(); cal(); setTimeout(() => { btn.innerHTML = '🎄 Ημερολόγιο Χριστουγέννων'; }, 500); };
    const home = document.getElementById('v-home'), hello = document.getElementById('hello');
    if (home && hello) hello.after(btn);
  }
  /* ---------- Χριστουγεννιάτικη γωνιά: τραγούδια & χορός, στόλισμα δέντρου, γράμμα στον Αϊ-Βασίλη ---------- */
  // παραδοσιακές μελωδίες (ελεύθερες πνευματικών δικαιωμάτων), νότες σε Hz και διάρκεια σε χτύπους
  const N = { G3: 196, B3: 247, C4: 262, D4: 294, E4: 330, F4: 349, Fs4: 370, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
  const S2 = s => s.trim().split(/\s+/).map(x => { const [n, b] = x.split(':'); return [N[n] || 0, +b || 1]; });
  const SONGS = [
    { id: 'jb', name: 'Jingle Bells', e: '🔔', bpm: .26, notes: S2('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4') },
    { id: 'ww', name: 'We Wish You a Merry Christmas', e: '🎅', bpm: .3, notes: S2('D4 G4 G4:.5 A4:.5 G4:.5 Fs4:.5 E4 E4 E4 A4 A4:.5 B4:.5 A4:.5 G4:.5 Fs4 D4 D4 B4 B4:.5 C5:.5 B4:.5 A4:.5 G4 E4 D4:.5 D4:.5 E4 A4 Fs4 G4:2') },
    { id: 'sn', name: 'Άγια Νύχτα (Silent Night)', e: '🌟', bpm: .34, notes: S2('G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:6') },
    { id: 'dh', name: 'Deck the Halls', e: '🎄', bpm: .26, notes: S2('G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2 G4:1.5 F4:.5 E4 D4 C4 D4 E4 C4 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4 B3 C4:2') },
    { id: 'jw', name: 'Joy to the World', e: '✨', bpm: .3, notes: S2('C5:2 B4:1.5 A4:.5 G4:3 F4 E4:2 D4:2 C4:3 G4 A4:3 A4 B4:3 B4 C5:3 C5 C5 B4 A4 G4 G4:1.5 F4:.5 E4 C5 C5 B4 A4 G4 G4:1.5 F4:.5 E4:2') }
  ];
  let songTok = 0, songAudio = false, danceIv = null;
  function stopSong() { songTok++; clearInterval(danceIv); danceIv = null; hideBar(); if (cornerBox && cornerBox.hidden) cornerBox.hidden = false; if (songAudio) { DB.music.stop(); songAudio = false; } }
  let bar = null, cornerBox = null;
  function danceBar(name) {
    if (cornerBox) cornerBox.hidden = true;
    if (!bar) { bar = document.createElement('div'); bar.className = 'xBar'; document.body.appendChild(bar); }
    bar.innerHTML = `<span class="emo">🕺</span><b>${name}</b><button class="go sm" data-x="stop">⏹ Σταμάτα</button><button class="ghost sm" data-x="list">🎵 Λίστα</button>`;
    bar.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; stopSong(); if (b.dataset.x === 'list' && cornerBox) cornerBox.hidden = false; };
  }
  function hideBar() { if (bar) { bar.remove(); bar = null; } }
  function startDance() { clearInterval(danceIv); const M = ['SPIN', 'JUMP', 'WAVE_R', 'HAPPY', 'WAVE_L', 'CHEER', 'HEAD', 'DUNK']; let i = 0; DB.robot.run(M[0]); danceIv = setInterval(() => { DB.robot.run(M[++i % M.length]); if (i % 3 === 0) DB.robot.confetti(25); }, 1300); }
  async function playSynth(s, dance, onEnd) {
    stopSong(); const my = songTok; if (dance) startDance();
    for (let rep = 0; rep < 2 && my === songTok; rep++) {
      let beat = 0;
      for (const [f, b] of s.notes) {
        if (my !== songTok) return;
        const dur = b * s.bpm;
        if (f) { V.tone(f, dur * 1.5, 'sine', .15); V.tone(f * 2.003, dur * .9, 'sine', .04); }
        if (beat % 2 < .01) V.tone(f ? f / 4 : 98, .12, 'triangle', .07);   // μπάσο στον χτύπο
        if (Math.random() < .25) V.tone(3000 + Math.random() * 1200, .05, 'triangle', .02); // κουδουνάκια
        beat += b; await sleep(dur * 1000);
      }
      await sleep(500);
    }
    if (my === songTok) { stopSong(); onEnd && onEnd(); }
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function corner(tab = 'songs') {
    const box = document.createElement('div'); box.className = 'modal advent';
    box.innerHTML = `<div class="advBox xc"><h2>🎄 Χριστουγεννιάτικη γωνιά</h2>
      <div class="xTabs"><button data-t="songs">🎵 Τραγούδια</button><button data-t="tree">🎄 Στόλισε το δέντρο</button><button data-t="gifts">🎁 Πιάσε τα δώρα</button><button data-t="snow">⛄ Χιονάνθρωπος</button><button data-t="mem">🃏 Μνήμη</button><button data-t="hide">🦌 Βρες τον τάρανδο</button><button data-t="cookie">🍪 Μπισκότα</button><button data-t="letter">✉️ Γράμμα</button><button data-t="cal">📅 Ημερολόγιο</button></div>
      <div class="xBody"></div><button class="ghost" data-close>Κλείσε</button></div>`;
    document.body.appendChild(box); cornerBox = box;
    const body = box.querySelector('.xBody');
    const close = () => { stopSong(); box.remove(); cornerBox = null; };
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-close]')) return close();
      const t = e.target.closest('[data-t]'); if (t) { V.sfx.tap(); stopSong(); show(t.dataset.t); }
    });
    let curTab = '';
    async function show(t) {
      curTab = t;
      box.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      if (t === 'cal') { close(); return cal(); }
      if (t === 'songs') {
        const fam = await DB.music.xmasList().catch(() => []);
        body.innerHTML = `<p class="note">Πάτα 🕺 για να χορέψει μαζί σου ο DimiBot, ή 🔊 μόνο για να ακούσεις!</p><div class="xSongs">
          ${SONGS.map(s => `<div class="xSong"><span class="emo">${s.e}</span><b>${s.name}</b><button class="go sm" data-play="${s.id}" data-d="1">🕺 Χορός</button><button class="ghost sm" data-play="${s.id}">🔊</button></div>`).join('')}
          ${fam.map(s => `<div class="xSong fam"><span class="emo">🎶</span><b>${s.name}</b><button class="go sm" data-fam="${s.id}" data-d="1">🕺 Χορός</button><button class="ghost sm" data-fam="${s.id}">🔊</button></div>`).join('')}
          </div>${fam.length ? '' : '<p class="note">💡 Ο γονιός μπορεί να προσθέσει τα δικά σας χριστουγεννιάτικα τραγούδια (mp3) από Γονέας → Τραγούδια.</p>'}
          <button class="ghost" data-stop>⏹ Σταμάτα</button>`;
        body.onclick = async e => {
          const b = e.target.closest('[data-play],[data-fam],[data-stop]'); if (!b) return;
          body.querySelectorAll('.xSong').forEach(x => x.classList.remove('playing'));
          if (b.dataset.stop != null) { stopSong(); DB.robot.rest && DB.robot.rest(); return; }
          b.closest('.xSong').classList.add('playing');
          const dance = !!b.dataset.d;
          if (b.dataset.play) { const s = SONGS.find(x => x.id === b.dataset.play); playSynth(s, dance, () => body.querySelectorAll('.xSong').forEach(x => x.classList.remove('playing'))); if (dance) { DB.robot.setBubble('🕺 Χορεύουμε: ' + s.name + '!'); danceBar(s.name); } }
          else { stopSong(); const my = songTok; const au = await DB.music.playFull(b.dataset.fam, () => { if (my === songTok) stopSong(); }); if (au) { songAudio = true; if (dance) { startDance(); danceBar(b.closest('.xSong').querySelector('b').textContent); } } }
          if (dance && Math.random() < .5) DB.robot.confetti(40);
        };
        return;
      }
      if (t === 'tree') {
        const ORN = ['🔴', '🟡', '🔵', '🟣', '⭐', '🍬', '🎁', '🔔', '❄️', '🍭'], SPOTS = [[50, 30], [42, 42], [58, 44], [36, 56], [50, 54], [64, 58], [30, 70], [44, 70], [58, 72], [70, 72]];
        let k = 0, pick0 = '🔴';
        body.innerHTML = `<p class="note">Διάλεξε στολίδι και πάτα πάνω στο δέντρο! Βάλε και το αστέρι στην κορυφή!</p>
          <div class="xOrn">${ORN.map(o => `<button data-o="${o}" class="${o === pick0 ? 'on' : ''}"><span class="emo">${o}</span></button>`).join('')}</div>
          <div class="xTree"><div class="xTreeArt">🎄</div><div class="xStarSpot" data-top>☆</div></div><p class="xTreeMsg note"></p>`;
        const tree = body.querySelector('.xTree');
        body.onclick = e => {
          const o = e.target.closest('[data-o]'); if (o) { pick0 = o.dataset.o; body.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === o)); V.sfx.tap(); return; }
          if (e.target.closest('[data-top]')) { const st = body.querySelector('[data-top]'); if (st.textContent === '⭐') return; st.textContent = '⭐'; st.classList.add('lit'); jingle(); DB.robot.confetti(80); DB.robot.say('Το αστέρι στην κορυφή! Το δέντρο μας είναι το πιο όμορφο του κόσμου!'); DB.robot.run('CHEER'); return; }
          if (!e.target.closest('.xTree')) return;
          const r = tree.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
          if (y < 22 || y > 86 || Math.abs(x - 50) > (y - 15) * .55) return;  // μόνο πάνω στο δέντρο
          const sp = document.createElement('span'); sp.className = 'emo xO'; sp.textContent = pick0; sp.style.left = x + '%'; sp.style.top = y + '%'; tree.appendChild(sp);
          V.tone(880 + Math.random() * 600, .15, 'sine', .1); k++;
          if (k === 8) DB.robot.say('Ουάου, τι στολίδια! Μην ξεχάσεις το αστέρι στην κορυφή!');
        };
        DB.robot.say('Πάμε να στολίσουμε το δέντρο! Διάλεξε στολίδι και πάτα πάνω του!');
        return;
      }
      if (t === 'gifts') {
        body.innerHTML = `<p class="note">Κούνα το έλκηθρο με το δάχτυλο και μάζεψε τα δώρα! <b class="gScore">🎁 0</b></p><div class="gField"><span class="emo gSled">🛷</span></div><button class="go" data-gs>▶ Ξεκίνα</button>`;
        const f = body.querySelector('.gField'), sled = body.querySelector('.gSled'), sc = body.querySelector('.gScore');
        let sx = 50, tok = 0;
        f.onpointermove = e => { const r = f.getBoundingClientRect(); sx = Math.max(6, Math.min(94, (e.clientX - r.left) / r.width * 100)); sled.style.left = sx + '%'; };
        f.onpointerdown = f.onpointermove;
        body.querySelector('[data-gs]').onclick = e => {
          e.target.hidden = true; const my = ++tok; let n = 0, items = [], t0 = performance.now(), last = t0, next = 0;
          DB.robot.say('Πάμε! Μάζεψε όσα δώρα μπορείς!');
          (function loop(now) {
            if (my !== tok || !document.body.contains(f)) return;
            const dt = (now - last) / 1000; last = now;
            if (now > next) { next = now + 650; const el = document.createElement('span'); el.className = 'emo gItem'; el.textContent = pick(['🎁', '🎁', '🍬', '⭐', '🧸', '🍪', '🎁']); const it = { el, x: 6 + Math.random() * 88, y: -8, v: 22 + Math.random() * 16 }; el.style.left = it.x + '%'; f.appendChild(el); items.push(it); }
            items = items.filter(it => { it.y += it.v * dt; it.el.style.top = it.y + '%';
              if (it.y > 78 && it.y < 92 && Math.abs(it.x - sx) < 11) { it.el.remove(); n++; sc.textContent = '🎁 ' + n; V.tone(900 + n * 20, .1, 'sine', .12); return false; }
              if (it.y > 100) { it.el.remove(); return false; } return true; });
            if (now - t0 > 30000) { items.forEach(i => i.el.remove()); e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; DB.robot.confetti(80); jingle(); DB.robot.say(`Χο χο χο! Μάζεψες ${n} δώρα! Ο Αϊ-Βασίλης σε προσλαμβάνει για ξωτικό!`); const k = 'xg_' + DB.store.today(); if (DB.store.read(k, 0) < 2) { DB.store.write(k, DB.store.read(k, 0) + 1); PR.addStars(1, 'xmasgame'); } return; }
            requestAnimationFrame(loop);
          })(performance.now());
        };
        return;
      }
      if (t === 'snow') {
        const P2 = [['hat', '🎩', 'Καπέλο'], ['eyes', '👀', 'Μάτια'], ['nose', '🥕', 'Μύτη'], ['scarf', '🧣', 'Κασκόλ'], ['btn', '⚫', 'Κουμπιά'], ['arms', '🌿', 'Χέρια'], ['broom', '🧹', 'Σκούπα']];
        body.innerHTML = `<p class="note">Φτιάξε τον δικό σου χιονάνθρωπο! Πάτα τα κομμάτια.</p><div class="xOrn">${P2.map(p => `<button data-sp="${p[0]}" title="${p[2]}"><span class="emo">${p[1]}</span></button>`).join('')}</div>
          <div class="snowman"><i class="b3"></i><i class="b2"></i><i class="b1"></i>${P2.map(p => `<span class="emo sp sp-${p[0]}" hidden>${p[0] === 'btn' ? '⚫<br>⚫<br>⚫' : p[0] === 'arms' ? '<b>🌿</b><b>🌿</b>' : p[1]}</span>`).join('')}</div>`;
        let done = 0;
        body.onclick = e => { const b = e.target.closest('[data-sp]'); if (!b) return; const s = body.querySelector('.sp-' + b.dataset.sp); s.hidden = !s.hidden; b.classList.toggle('on', !s.hidden); V.tone(700 + Math.random() * 500, .12, 'sine', .1);
          const all = body.querySelectorAll('.sp:not([hidden])').length; if (all === P2.length && !done) { done = 1; jingle(); DB.robot.confetti(90); DB.robot.say('Τι υπέροχος χιονάνθρωπος! Πώς θα τον ονομάσουμε;'); } };
        DB.robot.say('Πάμε να φτιάξουμε χιονάνθρωπο!');
        return;
      }
      const win = (txt) => { jingle(); DB.robot.confetti(90); DB.robot.say(txt); DB.robot.run('CHEER'); const k = 'xg_' + DB.store.today(); if (DB.store.read(k, 0) < 4) { DB.store.write(k, DB.store.read(k, 0) + 1); PR.addStars(1, 'xmasgame'); } };
      if (t === 'mem') {
        const E = shuffleA(['🎅', '🦌', '⛄', '🎄', '🎁', '🔔', '🍪', '⭐']).slice(0, 6), cards = shuffleA(E.concat(E));
        body.innerHTML = `<p class="note">Βρες τα ζευγάρια!</p><div class="xMem">${cards.map((e, i) => `<button data-c="${i}"><span class="emo">${e}</span></button>`).join('')}</div>`;
        let open = [], found = 0, lock = false;
        body.onclick = e => { const b = e.target.closest('[data-c]'); if (!b || lock || b.classList.contains('up')) return;
          b.classList.add('up'); V.tone(800, .08, 'sine', .1); open.push(b);
          if (open.length === 2) { lock = true; const [a, c] = open; open = [];
            if (cards[a.dataset.c] === cards[c.dataset.c]) { found++; V.sfx.right(); lock = false; if (found === E.length) win('Τα βρήκες όλα! Τι μνήμη, σαν του Αϊ-Βασίλη!'); }
            else setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); lock = false; }, 800); } };
        DB.robot.say('Παιχνίδι μνήμης! Βρες τα ίδια ζευγάρια!');
        return;
      }
      if (t === 'hide') {
        let round = 0, score = 0;
        const play = () => {
          const n = Math.min(5, 3 + Math.floor(round / 2)), at = Math.floor(Math.random() * n);
          body.innerHTML = `<p class="note">Ο τάρανδος κρύφτηκε σε ένα δώρο! Ποιο; <b class="gScore">🦌 ${score}</b></p><div class="xHide">${Array.from({ length: n }, (_, i) => `<button data-h="${i}"><span class="emo">🎁</span></button>`).join('')}</div>`;
          let tries = 0;
          body.onclick = e => { const b = e.target.closest('[data-h]'); if (!b || b.disabled) return; tries++;
            if (+b.dataset.h === at) { b.innerHTML = '<span class="emo">🦌</span>'; b.classList.add('ok'); V.sfx.right(); if (tries === 1) score++; round++;
              DB.robot.say(tries === 1 ? 'Τον βρήκες με τη μία!' : 'Να τος!'); setTimeout(() => { if (curTab !== 'hide') return; if (round >= 6) { body.innerHTML = `<p class="xBig">🦌 ${score} / 6</p><button class="go" data-again>🔁 Ξανά</button>`; win(`Βρήκες τον τάρανδο ${score} φορές με τη μία! Μπράβο!`); body.onclick = ev => { if (ev.target.closest('[data-again]')) { round = 0; score = 0; play(); } }; } else play(); }, 1300); }
            else { b.innerHTML = '<span class="emo">' + pick(['🧦', '🍬', '🧸', '❄️']) + '</span>'; b.disabled = true; V.tone(300, .15, 'triangle', .1); } };
        };
        play(); DB.robot.say('Ο τάρανδος κρύφτηκε! Βρες σε ποιο δώρο είναι!');
        return;
      }
      if (t === 'cookie') {
        const NUMs = DB.content.NUM;
        const play = () => {
          const want = 2 + Math.floor(Math.random() * 7); let n = 0;
          body.innerHTML = `<p class="note">Ο Αϊ-Βασίλης θέλει <b>${want}</b> μπισκότα! Πάτα το βάζο για να βάλεις στο πιάτο.</p>
            <div class="xCookie"><button data-jar><span class="emo">🫙</span><small>Βάζο</small></button><div class="xPlate"></div><button class="ghost" data-undo>↩️</button></div><button class="go" data-ok>🎅 Έτοιμο!</button>`;
          const plate = body.querySelector('.xPlate');
          body.onclick = e => {
            if (e.target.closest('[data-jar]') && n < 12) { n++; plate.innerHTML += '<span class="emo">🍪</span>'; V.speak(NUMs[n] || String(n)); }
            if (e.target.closest('[data-undo]') && n > 0) { n--; plate.lastElementChild && plate.lastElementChild.remove(); }
            if (e.target.closest('[data-ok]')) {
              if (n === want) win(`Ακριβώς ${NUMs[want]} μπισκότα! Ο Αϊ-Βασίλης θα χορτάσει! Χο χο χο!`), setTimeout(() => { if (curTab === 'cookie') play(); }, 3500);
              else { V.sfx.wrong(); DB.robot.say(n < want ? `Έβαλες ${NUMs[n] || n}. Θέλει περισσότερα! Θέλει ${NUMs[want]}.` : `Έβαλες ${NUMs[n] || n}. Πολλά! Θέλει ${NUMs[want]}.`); }
            }
          };
          DB.robot.say(`Ο Αϊ-Βασίλης θέλει ${NUMs[want]} μπισκότα! Βάλε τα στο πιάτο!`);
        };
        play(); return;
      }
      if (t === 'letter') {
        const L = DB.store.read('santa_' + yr, []);
        body.innerHTML = `<div class="xLetter"><span class="emo">🎅</span><p>Πες στον Αϊ-Βασίλη τι δώρο θα ήθελες! Ο DimiBot θα το γράψει στο γράμμα.</p>
          <button class="go big" data-rec>🎤 Πες την ευχή σου</button><div class="xWish">${L.map(w => `<div>✨ ${w.replace(/[<>&]/g, '')}</div>`).join('')}</div></div>`;
        body.onclick = async e => {
          if (!e.target.closest('[data-rec]')) return;
          if (!V.canListen) { DB.robot.say('Πες το στη μαμά ή στον μπαμπά να το γράψουν!'); return; }
          DB.robot.say('Σε ακούω! Τι θα ήθελες από τον Αϊ-Βασίλη;'); await sleep(2200);
          let w = ''; try { w = (await V.listen('el-GR')).split(' | ')[0]; } catch (er) {}
          if (!w) { DB.robot.say('Δεν σε άκουσα. Πάτα πάλι και μίλα δυνατά!'); return; }
          const l = DB.store.read('santa_' + yr, []); l.push(w.slice(0, 120)); DB.store.write('santa_' + yr, l.slice(-10));
          body.querySelector('.xWish').innerHTML += `<div>✨ ${w.replace(/[<>&]/g, '')}</div>`; V.sfx.coin(); DB.robot.confetti(50);
          DB.robot.say(`Το έγραψα: «${w}»! Θα το στείλω στον Βόρειο Πόλο με το ρομποτικό μου ταχυδρομείο! Αν είσαι καλό παιδί, ποιος ξέρει!`);
        };
        return;
      }
    }
    show(tab);
  }

  /* έκπληξη: το έλκηθρο του Αϊ-Βασίλη περνάει πάνω από τη σκηνή – αν το πιάσει, πέφτει δωράκι */
  function sleigh() {
    const st = document.getElementById('stage'); if (!st || document.hidden || (DB.app && DB.app.busy)) return;
    const s = document.createElement('button'); s.className = 'sleigh'; s.innerHTML = '<span class="emo">🦌🦌🛷🎅</span>'; s.setAttribute('aria-label', 'Έλκηθρο');
    st.appendChild(s); V.tone(2800, .05, 'triangle', .03); for (let i = 0; i < 10; i++) V.tone(2600 + Math.random() * 1500, .05, 'triangle', .025, i * .2);
    s.onclick = () => {
      s.remove(); const k = 'sleigh_' + DB.store.today(), n = DB.store.read(k, 0);
      V.sfx.coin(); DB.robot.confetti(60);
      if (n < 3) { DB.store.write(k, n + 1); PR.addStars(1, 'sleigh'); DB.ui && DB.ui.flyStar && DB.ui.flyStar(st); DB.robot.say(['Χο χο χο! Έπιασες το έλκηθρο! Ο Αϊ-Βασίλης σου άφησε ένα αστεράκι!', 'Χο χο χο! Ένα δωράκι από τον Βόρειο Πόλο!', 'Οι τάρανδοι σε χαιρετούν! Πάρε ένα αστέρι!'][n]); }
      else DB.robot.say('Χο χο χο! Ο Αϊ-Βασίλης σε χαιρετάει!');
    };
    setTimeout(() => s.remove(), 9000);
  }
  setTimeout(function loopSleigh() { sleigh(); setTimeout(loopSleigh, 120000 + Math.random() * 120000); }, 45000);
  document.addEventListener('click', e => { if (e.target.closest('.stage') && document.documentElement.classList.contains('xmas')) { const r = document.getElementById('stage').getBoundingClientRect(); if (e.clientX - r.left < 80 && r.bottom - e.clientY < 80) { V.sfx.tap(); corner('tree'); } } });

  if (m === 11 || m === 0) {
    const b2 = document.createElement('button'); b2.className = 'go big advBtn xcBtn'; b2.innerHTML = '🎶 Χριστουγεννιάτικη γωνιά: τραγούδια, χορός & εκπλήξεις';
    b2.onclick = () => { V.sfx.tap(); corner('songs'); };
    const ref = document.querySelector('.advBtn') || document.getElementById('hello'); if (ref) ref.after(b2);
  }
  DB.xmas = { days, jingle, cal, corner, sleigh };
})();
