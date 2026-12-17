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

  /* χριστουγεννιάτικες ζωγραφιές για χρώμα */
  if (DB.draw && DB.draw.PAGES) {
    const L = c => { c.lineWidth = 7; c.strokeStyle = '#1F2937'; c.lineJoin = 'round'; c.lineCap = 'round'; };
    const circ = (c, x2, y2, r) => { c.beginPath(); c.arc(x2, y2, r, 0, 7); c.stroke(); };
    const poly = (c, p, cl = true) => { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); if (cl) c.closePath(); c.stroke(); };
    Object.assign(DB.draw.PAGES, {
      xtree: { n: 'Δέντρο', e: '🎄', f: c => { L(c); poly(c, [[500, 60], [640, 240], [580, 240], [700, 420], [620, 420], [760, 600], [240, 600], [380, 420], [300, 420], [420, 240], [360, 240]]); c.strokeRect(460, 600, 80, 80); poly(c, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 45; return [500 + Math.cos(a) * r, 55 + Math.sin(a) * r]; })); [[470, 200], [540, 300], [430, 360], [580, 470], [400, 520], [500, 450], [650, 560], [330, 570]].forEach(([a, b]) => circ(c, a, b, 22)); } },
      xsnow: { n: 'Χιονάνθρωπος', e: '⛄', f: c => { L(c); circ(c, 500, 530, 140); circ(c, 500, 320, 100); circ(c, 500, 160, 75); c.strokeRect(430, 40, 140, 70); c.strokeRect(400, 105, 200, 20); circ(c, 470, 150, 10); circ(c, 530, 150, 10); poly(c, [[500, 170], [570, 185], [500, 195]]); c.beginPath(); c.moveTo(410, 235); c.quadraticCurveTo(500, 275, 590, 235); c.lineTo(590, 265); c.quadraticCurveTo(500, 305, 410, 265); c.closePath(); c.stroke(); c.strokeRect(540, 255, 40, 110); [300, 350, 400].forEach(b => circ(c, 500, b, 12)); poly(c, [[400, 300], [260, 220]], false); poly(c, [[600, 300], [740, 220]], false); [[150, 120], [850, 160], [120, 450], [880, 480]].forEach(([a, b]) => { poly(c, [[a - 25, b], [a + 25, b]], false); poly(c, [[a, b - 25], [a, b + 25]], false); }); } },
      xgift: { n: 'Δώρα', e: '🎁', f: c => { L(c); c.strokeRect(160, 330, 300, 300); c.strokeRect(140, 270, 340, 70); c.strokeRect(285, 270, 50, 360); c.beginPath(); c.ellipse(260, 230, 50, 35, -.4, 0, 7); c.stroke(); c.beginPath(); c.ellipse(360, 230, 50, 35, .4, 0, 7); c.stroke(); c.strokeRect(560, 420, 260, 210); c.strokeRect(545, 380, 290, 50); c.strokeRect(665, 380, 40, 250); circ(c, 685, 350, 28); poly(c, [[160, 480], [460, 480]], false); poly(c, [[560, 520], [820, 520]], false); } },
      xsanta: { n: 'Μπότα & κάλτσα', e: '🧦', f: c => { L(c); c.beginPath(); c.moveTo(300, 120); c.lineTo(460, 120); c.lineTo(460, 450); c.quadraticCurveTo(470, 600, 330, 610); c.lineTo(180, 610); c.quadraticCurveTo(110, 600, 130, 520); c.quadraticCurveTo(160, 450, 300, 450); c.closePath(); c.stroke(); c.strokeRect(280, 80, 200, 80); [[380, 260], [380, 370], [250, 530]].forEach(([a, b]) => circ(c, a, b, 30)); poly(c, [[620, 640], [620, 200]], false); poly(c, [[760, 640], [760, 200]], false); c.beginPath(); c.arc(690, 200, 70, Math.PI, 0); c.stroke(); poly(c, [[620, 300], [760, 260]], false); poly(c, [[620, 400], [760, 360]], false); poly(c, [[620, 500], [760, 460]], false); poly(c, [[620, 600], [760, 560]], false); } }
    });
  }

  /* 🛷 Γέμισε το έλκηθρο: κάθε χριστουγεννιάτικο παιχνίδι δίνει δώρα· στα ορόσημα ξεκλειδώνουν ανταμοιβές */
  const GK = 'xgifts_' + yr, MILES = [[20, 'tattoo', 'elf', '🧝 Τατουάζ ξωτικό'], [50, 'stars', 10, '⭐ 10 αστέρια'], [80, 'tattoo', 'candy', '🍭 Τατουάζ γλειφιτζούρι'], [120, 'color', 'gold', '✨ Χρυσό χρώμα για τον DimiBot'], [170, 'stars', 20, '⭐ 20 αστέρια'], [230, 'hat', 'crown', '👑 Στέμμα πρωταθλητή']];
  if (!PR.ITEMS.tattoo.some(t => t.id === 'elf')) PR.ITEMS.tattoo.push({ id: 'elf', name: 'Ξωτικό', e: '🧝', price: 99, lvl: 9 }, { id: 'candy', name: 'Γλειφιτζούρι', e: '🍭', price: 99, lvl: 9 });
  const gifts = () => DB.store.read(GK, 0);
  function addGifts(n) {
    n = Math.max(1, Math.round(n)); const before = gifts(), after = before + n; DB.store.write(GK, after);
    const bar = document.querySelector('.sleighBar'); if (bar) bar.outerHTML = sleighBar();
    const m = MILES.find(x => before < x[0] && after >= x[0]);
    if (m) { setTimeout(() => { if (m[1] === 'stars') PR.addStars(m[2], 'xmas'); else { PR.own(m[1], m[2]); PR.wear(m[1], m[2]); } jingle(); DB.robot.confetti(160); DB.robot.say(`Χο χο χο! Μάζεψες ${m[0]} δώρα για το έλκηθρο! Ανταμοιβή: ${m[3].replace(/^\S+ /, '')}!`); }, 2500); }
    return n;
  }
  function sleighBar() {
    const g = gifts(), nx = MILES.find(x => g < x[0]), prev = [...MILES].reverse().find(x => g >= x[0]);
    const lo = prev ? prev[0] : 0, hi = nx ? nx[0] : g || 1, pct = nx ? Math.round((g - lo) / (hi - lo) * 100) : 100;
    return `<div class="sleighBar"><span class="emo">🛷</span><div><b>Το έλκηθρο του Αϊ-Βασίλη: ${g} δώρα</b><i><u style="width:${pct}%"></u></i><small>${nx ? `Επόμενη ανταμοιβή στα ${nx[0]}: ${nx[3]}` : 'Το έλκηθρο γέμισε! Είσαι το καλύτερο ξωτικό!'}</small></div></div>`;
  }

  async function corner(tab = 'menu') {
    const box = document.createElement('div'); box.className = 'modal advent';
    box.innerHTML = `<div class="advBox xc"><h2>🎄 Χριστουγεννιάτικη γωνιά</h2>
      ${sleighBar()}<div class="xTabs" hidden><button data-t="menu">⬅️ Όλα τα παιχνίδια</button></div>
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
      const win = (txt, g = 5) => { addGifts(g); jingle(); DB.robot.confetti(90); DB.robot.say(txt); DB.robot.run('CHEER'); const k = 'xg_' + DB.store.today(); if (DB.store.read(k, 0) < 4) { DB.store.write(k, DB.store.read(k, 0) + 1); PR.addStars(1, 'xmasgame'); } };
      box.querySelector('.xTabs').hidden = t === 'menu';
      if (t === 'menu') {
        const T = [['rudolph', '🦌', 'Ο κόσμος του Ρούντολφ', '4 ΠΑΙΧΝΙΔΙΑ'], ['wish', '🧒', 'Τι θέλει κάθε παιδί;', 'ΝΕΟ'], ['puzzle', '🧩', 'Παζλ', 'ΝΕΟ'], ['dots', '✏️', 'Ένωσε τις τελείες', 'ΝΕΟ'], ['freeze', '🕺', 'Χορός και πάγωμα', 'ΝΕΟ'], ['pop', '🎈', 'Σκάσε τα στολίδια', 'ΝΕΟ'], ['bake', '👩‍🍳', 'Ψήσε μπισκότα'], ['penguin', '🐧', 'Ο πιγκουίνος τρέχει'], ['socks', '🧦', 'Ζευγάρια κάλτσες', 'ΝΕΟ'], ['color', '🖍️', 'Χρωμάτισε', 'ΝΕΟ'], ['bells', '🔔', 'Μαγικά καμπανάκια'], ['feed', '🥕', 'Τάισε τον τάρανδο'], ['count', '🔢', 'Μέτρα τα στολίδια'], ['fly', '🛷', 'Πέτα με το έλκηθρο'], ['snowball', '☃️', 'Χιονοπόλεμος'], ['gifts', '🎁', 'Πιάσε τα δώρα'], ['songs', '🎵', 'Τραγούδια & χορός'], ['tree', '🎄', 'Στόλισε το δέντρο'], ['snow', '⛄', 'Χιονάνθρωπος'], ['mem', '🃏', 'Μνήμη'], ['hide', '🦌', 'Βρες τον τάρανδο'], ['cookie', '🍪', 'Μπισκότα'], ['letter', '✉️', 'Γράμμα στον Αϊ-Βασίλη'], ['cal', '📅', 'Ημερολόγιο']];
        body.innerHTML = `<div class="xTiles">${T.map(t => `<button class="xTile" data-t="${t[0]}"><span class="emo">${t[1]}</span><b>${t[2]}</b>${t[3] ? `<i>${t[3]}</i>` : ''}</button>`).join('')}</div>`;
        body.onclick = null; return;
      }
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
          if (e.target.closest('[data-top]')) { const st = body.querySelector('[data-top]'); if (st.textContent === '⭐') return; st.textContent = '⭐'; st.classList.add('lit'); jingle(); DB.robot.confetti(80); DB.robot.say('Το αστέρι στην κορυφή! Το δέντρο μας είναι το πιο όμορφο του κόσμου!'); addGifts(Math.min(8, 2 + k)); DB.robot.run('CHEER'); return; }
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
      if (t === 'rudolph') { DB.rudolph.menu(body, () => curTab === 'rudolph' && document.body.contains(body), win); return; }
      if (t === 'wish') {
        const K = ['👦', '👧', '🧒', '👶', '🐱', '🐶', '🤖', '🐻'], G = [['⚽', 'μπάλα'], ['🧸', 'αρκουδάκι'], ['🚗', 'αυτοκινητάκι'], ['🎨', 'μπογιές'], ['🚂', 'τρενάκι'], ['🪁', 'χαρταετό'], ['🎸', 'κιθάρα'], ['🏀', 'μπάλα μπάσκετ'], ['🦖', 'δεινόσαυρο'], ['🚀', 'πύραυλο'], ['🐟', 'ψαράκι'], ['🦴', 'κοκαλάκι']];
        let round = 0, good = 0;
        const play = () => {
          const kid = pick(K), want = kid === '🐱' ? G[10] : kid === '🐶' ? G[11] : pick(G.slice(0, 10)), opts = shuffleA([want, ...shuffleA(G.filter(g => g !== want)).slice(0, 3)]);
          body.innerHTML = `<p class="note">Βοήθησε τον Αϊ-Βασίλη! Τι ζήτησε στο γράμμα του; (${round + 1}/6)</p><div class="wishKid"><span class="emo">${kid}</span><div class="wishBub"><span class="emo">${want[0]}</span></div></div><div class="xHide">${opts.map((o, i) => `<button data-w2="${i}"><span class="emo">${o[0]}</span></button>`).join('')}</div>`;
          let first = true;
          body.onclick = e => { const b = e.target.closest('[data-w2]'); if (!b) return; const o = opts[+b.dataset.w2];
            if (o === want) { b.classList.add('ok'); V.sfx.right(); if (first) good++; round++; DB.robot.say(`Ναι! Ήθελε ${want[1]}!`); setTimeout(() => { if (curTab !== 'wish') return; if (round >= 6) { body.innerHTML = `<p class="xBig">🎁 ${good} / 6</p><button class="go" data-again>🔁 Ξανά</button>`; win('Όλα τα δώρα έφτασαν στα σωστά παιδιά! Είσαι το καλύτερο ξωτικό!', good + 2); body.onclick = e2 => { if (e2.target.closest('[data-again]')) { round = 0; good = 0; play(); } }; } else play(); }, 1100); }
            else { first = false; b.disabled = true; V.sfx.wrong(); DB.robot.say('Όχι αυτό! Κοίτα το συννεφάκι!'); } };
        };
        play(); DB.robot.say('Ο Αϊ-Βασίλης μπερδεύτηκε! Δώσε σε κάθε παιδί αυτό που ζήτησε!');
        return;
      }
      if (t === 'puzzle') {
        const SC = ['🎄', '⛄', '🎅', '🦌', '🎁'];
        let lv = 0;
        const play = () => {
          const N = lv < 2 ? 2 : 3, e = SC[lv % SC.length], cv2 = document.createElement('canvas'); cv2.width = cv2.height = 300; const g = cv2.getContext('2d');
          const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#1D4E9E'); gr.addColorStop(1, '#7EC8F2'); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); g.fillStyle = '#fff'; g.fillRect(0, 240, 300, 60);
          g.font = '230px "Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 150, 160); const url = cv2.toDataURL();
          let order = [...Array(N * N).keys()]; do { order = shuffleA(order); } while (order.every((v, i) => v === i));
          const draw = () => { body.querySelector('.pz').innerHTML = order.map((v, i) => `<button data-pz="${i}" style="background-image:url(${url});background-size:${N * 100}% ${N * 100}%;background-position:${(v % N) / (N - 1) * 100}% ${Math.floor(v / N) / (N - 1) * 100}%"></button>`).join(''); };
          body.innerHTML = `<p class="note">Πάτα δύο κομμάτια για να αλλάξουν θέση και φτιάξε την εικόνα!</p><div class="pz" style="grid-template-columns:repeat(${N},1fr)"></div><div class="pzHint"><img src="${url}" alt=""><small>Έτσι πρέπει να γίνει</small></div>`;
          draw(); let sel = null;
          body.onclick = ev => { const b = ev.target.closest('[data-pz]'); if (!b) return; const i = +b.dataset.pz; V.tone(700, .06, 'sine', .08);
            if (sel === null) { sel = i; b.classList.add('sel'); return; }
            [order[sel], order[i]] = [order[i], order[sel]]; sel = null; draw();
            if (order.every((v, k) => v === k)) { lv++; win(lv < 3 ? 'Το παζλ έγινε! Τέλεια!' : 'Τι μάστορας στα παζλ!', 3 + N); setTimeout(() => { if (curTab === 'puzzle') play(); }, 2500); } };
        };
        play(); DB.robot.say('Χριστουγεννιάτικο παζλ! Άλλαξε τα κομμάτια για να φτιάξεις την εικόνα!');
        return;
      }
      if (t === 'dots') {
        const SHAPES = [['🎄', [[50, 8], [72, 40], [62, 40], [82, 70], [18, 70], [38, 40], [28, 40], [50, 8]]], ['⭐', [[50, 6], [61, 38], [94, 38], [67, 58], [78, 92], [50, 72], [22, 92], [33, 58], [6, 38], [39, 38], [50, 6]]], ['🔔', [[50, 8], [66, 22], [70, 60], [84, 78], [16, 78], [30, 60], [34, 22], [50, 8]]], ['🏠', [[20, 90], [20, 45], [50, 12], [80, 45], [80, 90], [20, 90]]]];
        let si = 0;
        const play = () => {
          const [e, pts] = SHAPES[si % SHAPES.length], P2 = pts.slice(0, -1);
          body.innerHTML = `<p class="note">Πάτα τις τελείες με τη σειρά: 1, 2, 3…</p><div class="dotBox"><svg viewBox="0 0 100 100" class="dotSvg"></svg>${P2.map((p, i) => `<button class="dot" data-d="${i}" style="left:${p[0]}%;top:${p[1]}%">${i + 1}</button>`).join('')}<span class="emo dotReveal">${e}</span></div>`;
          const svg = body.querySelector('svg'); let k = 0;
          body.onclick = ev => { const b = ev.target.closest('[data-d]'); if (!b) return; const i = +b.dataset.d;
            if (i !== k) { V.sfx.wrong(); DB.robot.say(`Ψάξε τον αριθμό ${DB.content.NUM[k + 1] || k + 1}!`); return; }
            b.classList.add('on'); V.speak(DB.content.NUM[i + 1] || String(i + 1)); if (k > 0) { const a = P2[k - 1], c2 = P2[k]; svg.insertAdjacentHTML('beforeend', `<line x1="${a[0]}" y1="${a[1]}" x2="${c2[0]}" y2="${c2[1]}"/>`); } k++;
            if (k === P2.length) { const a = P2[k - 1], c2 = P2[0]; svg.insertAdjacentHTML('beforeend', `<line x1="${a[0]}" y1="${a[1]}" x2="${c2[0]}" y2="${c2[1]}"/>`); body.querySelector('.dotBox').classList.add('done'); si++; win('Τι φτιάξαμε; Κοίτα! Μπράβο!', 4); setTimeout(() => { if (curTab === 'dots') play(); }, 3000); } };
        };
        play(); DB.robot.say('Ένωσε τις τελείες με τη σειρά και δες τι κρύβεται!');
        return;
      }
      if (t === 'freeze') {
        body.innerHTML = `<div class="frz"><span class="emo frzE">🕺</span><h2 class="frzT">Χόρεψε!</h2></div><button class="go big" data-go>▶ Πάμε!</button><p class="note">Χόρεψε όσο παίζει η μουσική και πάγωσε σαν άγαλμα όταν σταματήσει!</p>`;
        let tok = 0;
        body.querySelector('[data-go]').onclick = async e => {
          e.target.hidden = true; const my = ++tok, E = body.querySelector('.frzE'), T2 = body.querySelector('.frzT'), FZ = body.querySelector('.frz'), song = SONGS[Math.floor(Math.random() * SONGS.length)];
          for (let r = 0; r < 6 && my === tok && curTab === 'freeze'; r++) {
            E.textContent = pick(['🕺', '💃', '🤸', '🦌']); T2.textContent = 'Χόρεψε!'; FZ.className = 'frz go2'; startDance();
            const stopAt = performance.now() + 3000 + Math.random() * 4000; let ni = 0;
            while (performance.now() < stopAt && my === tok && curTab === 'freeze') { const [f, bt] = song.notes[ni++ % song.notes.length]; const d = bt * song.bpm; if (f) { V.tone(f, d * 1.4, 'sine', .14); V.tone(f / 4, .1, 'triangle', .06); } await sleep(d * 1000); }
            clearInterval(danceIv); danceIv = null; E.textContent = '🧊'; T2.textContent = 'ΠΑΓΩΣΕ!'; FZ.className = 'frz stop'; V.tone(1200, .3, 'square', .06); DB.robot.say(pick(['Πάγωσε!', 'Άγαλμα!', 'Στοπ!'])); await sleep(2500);
          }
          if (my === tok && curTab === 'freeze') { e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win('Τι χορευτής! Και τι άγαλμα! Μπράβο!', 5); }
        };
        DB.robot.say('Χορός και πάγωμα! Σήκω όρθιος! Όταν σταματάει η μουσική, πάγωσε!');
        return;
      }
      if (t === 'pop') {
        const COL = [['🔴', 'κόκκινα'], ['🔵', 'μπλε'], ['🟢', 'πράσινα'], ['🟡', 'κίτρινα'], ['🟣', 'μωβ']];
        body.innerHTML = `<p class="note gPopT"></p><div class="gField popF"></div><button class="go" data-go>▶ Πάμε!</button>`;
        const f = body.querySelector('.popF'), tt = body.querySelector('.gPopT'); let tok = 0;
        body.querySelector('[data-go]').onclick = e => {
          e.target.hidden = true; const my = ++tok; let n = 0, items = [], t0 = performance.now(), last = t0, nx = 0, target = pick(COL), nextSwitch = t0 + 10000;
          const setT = () => { tt.innerHTML = `Σκάσε μόνο τα <b>${target[1]}</b> στολίδια ${target[0]}! <b class="gScore">💥 ${n}</b>`; DB.robot.say(`Τώρα μόνο τα ${target[1]}!`); }; setT();
          f.onclick = ev => { const b = ev.target.closest('.popI'); if (!b) return; const it = items.find(x2 => x2.el === b); if (!it) return;
            if (it.c === target) { n++; V.tone(900 + n * 15, .08, 'sine', .12); b.textContent = '💥'; it.dead = 1; setTimeout(() => b.remove(), 200); tt.querySelector('.gScore').textContent = '💥 ' + n; }
            else { V.tone(220, .12, 'triangle', .1); b.classList.add('no'); } };
          (function loop(now) {
            if (my !== tok || curTab !== 'pop') return; const dt = (now - last) / 1000; last = now;
            if (now > nextSwitch) { nextSwitch = now + 10000; target = pick(COL.filter(c => c !== target)); setT(); }
            if (now > nx) { nx = now + 520; const c = Math.random() < .45 ? target : pick(COL), el = document.createElement('button'); el.className = 'popI'; el.innerHTML = `<span class="emo">${c[0]}</span>`; const it = { el, c, x: 6 + Math.random() * 88, y: 105, v: 16 + Math.random() * 12 }; el.style.left = it.x + '%'; f.appendChild(el); items.push(it); }
            items = items.filter(it => { if (it.dead) return false; it.y -= it.v * dt; it.el.style.top = it.y + '%'; if (it.y < -10) { it.el.remove(); return false; } return true; });
            if (now - t0 > 30000) { items.forEach(i => i.el.remove()); e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`Έσκασες ${n} στολίδια με το σωστό χρώμα! Ξέρεις τα χρώματα σαν ζωγράφος!`, Math.ceil(n / 2)); return; }
            requestAnimationFrame(loop);
          })(performance.now());
        };
        DB.robot.say('Τα στολίδια πετάνε σαν μπαλόνια! Σκάσε μόνο αυτά με το χρώμα που λέω!');
        return;
      }
      if (t === 'bake') {
        const SH = [['⭐', 'Αστέρι'], ['🎄', 'Δεντράκι'], ['⛄', 'Χιονάνθρωπος'], ['🔔', 'Καμπανάκι'], ['❤️', 'Καρδιά'], ['🧑‍🎄', 'Αϊ-Βασίλης']];
        let shape = null, baked = 0;
        const step1 = () => {
          body.innerHTML = `<p class="note">Βήμα 1: Διάλεξε κουπάτ για το μπισκότο!</p><div class="xOrn big">${SH.map(s => `<button data-sh="${s[0]}"><span class="emo">${s[0]}</span><small>${s[1]}</small></button>`).join('')}</div>`;
          body.onclick = e => { const b = e.target.closest('[data-sh]'); if (!b) return; shape = b.dataset.sh; V.tone(700, .1, 'sine', .1); step2(); };
          DB.robot.say('Πάμε να ψήσουμε μπισκότα για τον Αϊ-Βασίλη! Διάλεξε σχήμα!');
        };
        const step2 = () => {
          body.innerHTML = `<p class="note">Βήμα 2: Βγάλε το μπισκότο από τον φούρνο όταν ο δείκτης είναι στο <b>πράσινο</b>!</p><div class="oven"><span class="emo ovC">${shape}</span><div class="ovWin"></div></div><div class="ovBar"><i class="ovZone"></i><b class="ovNeedle"></b></div><button class="go big" data-out>🧤 Βγάλ' το!</button>`;
          const nd = body.querySelector('.ovNeedle'), ck = body.querySelector('.ovC'); let pos = 0, dir = 1, my = Math.random(), stop = false;
          (function mv() { if (stop || curTab !== 'bake') return; pos += dir * 1.1; if (pos > 100 || pos < 0) dir *= -1; nd.style.left = pos + '%'; ck.style.filter = `sepia(${pos / 100}) brightness(${1.15 - pos / 220})`; requestAnimationFrame(mv); })();
          body.onclick = e => { if (!e.target.closest('[data-out]')) return; stop = true; const ok = pos > 32 && pos < 72;
            V.tone(ok ? 900 : 300, .2, ok ? 'sine' : 'triangle', .12);
            DB.robot.say(ok ? 'Τέλειο! Χρυσαφένιο και μοσχομυρίζει!' : pos <= 32 ? 'Λίγο άψητο, αλλά νόστιμο!' : 'Ουπς, λίγο καψαλισμένο! Χαχα, ο Αϊ-Βασίλης τα τρώει κι έτσι!');
            setTimeout(() => step3(ok), 1200); };
        };
        const step3 = (ok) => {
          const DEC = ['🍬', '🔴', '🟢', '⚪', '✨', '🍒', '🍫'];
          let pick0 = DEC[0], n = 0;
          body.innerHTML = `<p class="note">Βήμα 3: Στόλισε το μπισκότο σου! Διάλεξε στολίδι και πάτα πάνω του.</p><div class="xOrn">${DEC.map(d => `<button data-dc="${d}" class="${d === pick0 ? 'on' : ''}"><span class="emo">${d}</span></button>`).join('')}</div>
            <div class="cookieBig"><span class="emo cb">${shape}</span></div><button class="go big" data-give>🎅 Δώσ' το στον Αϊ-Βασίλη!</button>`;
          const cb = body.querySelector('.cookieBig');
          body.onclick = e => {
            const d = e.target.closest('[data-dc]'); if (d) { pick0 = d.dataset.dc; body.querySelectorAll('[data-dc]').forEach(x2 => x2.classList.toggle('on', x2 === d)); return; }
            if (e.target.closest('[data-give]')) { baked++; win(n >= 4 ? `Ο Αϊ-Βασίλης έφαγε το μπισκότο και είπε: Χο χο χο! Το πιο νόστιμο μπισκότο του κόσμου! Θες να ψήσεις κι άλλο;` : 'Ο Αϊ-Βασίλης το λάτρεψε! Χο χο χο!', 3 + Math.min(4, n)); body.innerHTML = `<div class="again"><span class="emo">🎅</span><p class="xBig">😋</p><button class="go big" data-more>👩‍🍳 Ψήσε κι άλλο!</button></div>`; body.onclick = e2 => { if (e2.target.closest('[data-more]')) step1(); }; return; }
            if (!e.target.closest('.cookieBig')) return;
            const r = cb.getBoundingClientRect(), s = document.createElement('span'); s.className = 'emo xO'; s.textContent = pick0; s.style.left = ((e.clientX - r.left) / r.width * 100) + '%'; s.style.top = ((e.clientY - r.top) / r.height * 100) + '%'; s.style.fontSize = '22px'; cb.appendChild(s); n++; V.tone(1000 + Math.random() * 500, .06, 'sine', .08);
          };
        };
        step1(); return;
      }
      if (t === 'color') {
        body.innerHTML = '<div class="xColor"></div>'; const el = body.firstChild;
        DB.draw.open(el);
        const pg = el.querySelector('.dPages'); if (pg) { pg.hidden = false; [...pg.querySelectorAll('[data-pg]')].forEach(b => { if (!/^x/.test(b.dataset.pg)) b.remove(); }); }
        el.querySelector('[data-pg^="x"]') && el.querySelector('[data-pg^="x"]').click();
        el.querySelector('[data-d="save"]').addEventListener('click', () => addGifts(3));
        DB.robot.say('Χρωμάτισε τη χριστουγεννιάτικη ζωγραφιά! Διάλεξε χρώμα και πάτα μέσα με το κουβαδάκι!');
        return;
      }
      if (t === 'socks') {
        const C = [['#E63946', '❄️'], ['#2D6A4F', '🎄'], ['#1D4E9E', '⭐'], ['#FFD200', '🔔'], ['#8B5CF6', '🍬'], ['#F97316', '🦌']];
        let lvl = 0;
        const play = () => {
          const k = Math.min(6, 3 + lvl), set = C.slice(0, k), socks = shuffleA(set.concat(set).map((c, i) => ({ c, i })));
          body.innerHTML = `<p class="note">Βρες τα ίδια ζευγάρια κάλτσες και κρέμασέ τες στο τζάκι!</p><div class="xSocks">${socks.map((s, i) => `<button data-s="${i}" style="--sc:${s.c[0]}"><span class="emo">🧦</span><i>${s.c[1]}</i></button>`).join('')}</div><div class="xFire">🔥 ${'<span class="hang"></span>'.repeat(k)}</div>`;
          let sel = null, done = 0;
          body.onclick = e => { const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; V.tone(800, .06, 'sine', .08);
            if (!sel) { sel = b; b.classList.add('sel'); return; }
            if (sel === b) { b.classList.remove('sel'); sel = null; return; }
            const a = socks[+sel.dataset.s], c = socks[+b.dataset.s];
            if (a.c === c.c) { [sel, b].forEach(x2 => { x2.disabled = true; x2.classList.add('gone'); }); const h = body.querySelectorAll('.hang')[done++]; h.style.setProperty('--sc', a.c[0]); h.textContent = '🧦'; V.sfx.right();
              if (done === k) { lvl++; win(lvl < 4 ? 'Όλες οι κάλτσες κρεμάστηκαν! Ο Αϊ-Βασίλης θα τις γεμίσει δώρα!' : 'Τι τακτοποιημένο ξωτικό!', k); setTimeout(() => { if (curTab === 'socks') play(); }, 3000); } }
            else { V.sfx.wrong(); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); sel.classList.remove('sel'); }
            sel = null; };
        };
        play(); DB.robot.say('Οι κάλτσες μπερδεύτηκαν! Βρες τα ίδια ζευγάρια!');
        return;
      }
      if (t === 'penguin') {
        body.innerHTML = `<p class="note">Πάτα για να πηδήξει ο πιγκουίνος πάνω από τις χιονόμπαλες και να μαζέψει ψαράκια! <b class="gScore">🐟 0</b></p><canvas class="flyC pg"></canvas><button class="go" data-go>▶ Πάμε!</button>`;
        const cv = body.querySelector('canvas'), c = cv.getContext('2d'), sc = body.querySelector('.gScore'); const W = cv.width = 720, H = cv.height = 320; let tok = 0;
        const em = (e, x2, y2, s, flip) => { c.save(); c.translate(x2, y2); if (flip) c.scale(-1, 1); c.font = s + 'px "Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 0, 0); c.restore(); };
        let vy = 0, py = 0, jumpReq = false; cv.onpointerdown = () => { jumpReq = true; };
        body.querySelector('[data-go]').onclick = e => {
          e.target.hidden = true; const my = ++tok; let n = 0, obs = [], t0 = performance.now(), last = t0, nx = t0 + 800, slow = 0; py = 0; vy = 0;
          DB.robot.say('Πάμε! Πάτα για άλμα!');
          (function loop(now) {
            if (my !== tok || !document.body.contains(cv)) return;
            const dt = Math.min(.04, (now - last) / 1000); last = now; const T = (now - t0) / 1000, G = H - 60;
            if (jumpReq && py <= 0) { vy = 620; V.tone(600, .08, 'sine', .08); } jumpReq = false;
            vy -= 1500 * dt; py = Math.max(0, py + vy * dt); if (py === 0) vy = 0;
            const sp = (230 + T * 4) * (slow > 0 ? .5 : 1); if (slow > 0) slow -= dt;
            if (now > nx) { nx = now + 900 + Math.random() * 900; obs.push({ x: W + 30, e: Math.random() < .55 ? '⚪' : '🐟', y: Math.random() < .5 ? 0 : 90 }); }
            const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7EC8F2'); g.addColorStop(1, '#EAF4FB'); c.fillStyle = g; c.fillRect(0, 0, W, H);
            em('🏔️', 600 - (T * 20 % 900), 150, 120); em('🌲', 300 - (T * 60 % 800) + 400, G - 30, 70);
            c.fillStyle = '#fff'; c.fillRect(0, G + 22, W, H); c.fillStyle = '#B9DCF2'; c.fillRect(0, G + 22, W, 4);
            obs = obs.filter(o => { o.x -= sp * dt; const oy = G - (o.e === '⚪' ? 0 : o.y); em(o.e === '⚪' ? '☃️' : '🐟', o.x, oy, o.e === '⚪' ? 46 : 36);
              if (Math.abs(o.x - 110) < 30 && Math.abs((G - py) - oy) < 34) { if (o.e === '🐟') { n++; sc.textContent = '🐟 ' + n; V.tone(900 + n * 12, .08, 'sine', .12); } else { slow = .8; V.tone(200, .15, 'triangle', .1); } return false; }
              return o.x > -50; });
            em('🐧', 110, G - py, 54, true);
            c.fillStyle = '#FFD200'; c.fillRect(0, 0, W * Math.max(0, 1 - T / 35), 6);
            if (T > 35) { e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`Ο πιγκουίνος μάζεψε ${n} ψαράκια! Τι γλίστρημα!`, n); return; }
            requestAnimationFrame(loop);
          })(performance.now());
        };
        DB.robot.say('Ο πιγκουίνος γλιστράει στο χιόνι! Πάτα για να πηδάει πάνω από τους χιονάνθρωπους και να πιάνει ψαράκια!');
        return;
      }
      if (t === 'bells') {
        const B = [['🔴', 523], ['🟢', 659], ['🔵', 784], ['🟡', 988]];
        body.innerHTML = `<p class="note">Άκου τα καμπανάκια και πάτα τα με την ίδια σειρά! <b class="gScore">🔔 0</b></p><div class="xBells">${B.map((b, i) => `<button data-b="${i}"><span class="emo">🔔</span><i>${b[0]}</i></button>`).join('')}</div><button class="go" data-go>▶ Πάμε!</button>`;
        const btn = [...body.querySelectorAll('[data-b]')], sc = body.querySelector('.gScore'); let seq = [], pos = 0, turn = false;
        const ring = i => { btn[i].classList.add('lit'); V.tone(B[i][1], .45, 'sine', .16); V.tone(B[i][1] * 2.01, .3, 'sine', .05); setTimeout(() => btn[i].classList.remove('lit'), 350); };
        const show2 = async () => { turn = false; seq.push(Math.floor(Math.random() * 4)); await sleep(600); for (const i of seq) { if (curTab !== 'bells') return; ring(i); await sleep(650); } pos = 0; turn = true; DB.robot.setBubble('Σειρά σου!'); };
        body.querySelector('[data-go]').onclick = e => { e.target.hidden = true; seq = []; sc.textContent = '🔔 0'; show2(); };
        body.querySelector('.xBells').onclick = e => { const b = e.target.closest('[data-b]'); if (!b || !turn) return; const i = +b.dataset.b; ring(i);
          if (i !== seq[pos]) { turn = false; const n = seq.length - 1; body.querySelector('[data-go]').hidden = false; body.querySelector('[data-go]').textContent = '🔁 Ξανά'; if (n >= 2) win(`Θυμήθηκες ${n} καμπανάκια στη σειρά! Μπράβο!`, n); else DB.robot.say('Ουπς! Πάμε πάλι;'); return; }
          if (++pos === seq.length) { sc.textContent = '🔔 ' + seq.length; if (seq.length % 3 === 0) { DB.robot.confetti(30); addGifts(2); } show2(); } };
        DB.robot.say('Μαγικά καμπανάκια! Άκου προσεκτικά και πάτα τα με την ίδια σειρά!');
        return;
      }
      if (t === 'feed') {
        body.innerHTML = `<p class="note">Ο Ρούντολφ πεινάει! Πάτα το καρότο όταν ανοίγει το στόμα του! <b class="gScore">🥕 0</b></p><div class="xFeed"><div class="deer"><span class="emo">🦌</span><b class="mouth">😮</b></div><button class="carrot" data-c><span class="emo">🥕</span></button></div><button class="go" data-go>▶ Πάμε!</button>`;
        const mouth = body.querySelector('.mouth'), sc = body.querySelector('.gScore'), deer = body.querySelector('.deer'); let open = false, tok = 0, n = 0;
        body.querySelector('[data-go]').onclick = e => {
          e.target.hidden = true; const my = ++tok; n = 0; sc.textContent = '🥕 0'; const end = performance.now() + 30000;
          (function cyc() { if (my !== tok || curTab !== 'feed') return;
            if (performance.now() > end) { open = false; mouth.style.opacity = 0; e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`Ο Ρούντολφ έφαγε ${n} καρότα! Τώρα έχει δύναμη να τραβήξει το έλκηθρο!`, Math.ceil(n / 2)); return; }
            open = !open; mouth.style.opacity = open ? 1 : 0; deer.classList.toggle('open', open); setTimeout(cyc, open ? 900 + Math.random() * 500 : 500 + Math.random() * 900); })();
        };
        body.querySelector('[data-c]').onclick = () => { if (!tok) return; if (open) { n++; sc.textContent = '🥕 ' + n; V.tone(700 + n * 10, .1, 'sine', .14); deer.classList.add('yum'); setTimeout(() => deer.classList.remove('yum'), 300); open = false; mouth.style.opacity = 0; deer.classList.remove('open'); } else V.tone(220, .1, 'triangle', .08); };
        DB.robot.say('Τάισε τον Ρούντολφ! Πάτα το καρότο μόνο όταν ανοίγει το στόμα του!');
        return;
      }
      if (t === 'count') {
        const NUMs = DB.content.NUM; let round = 0, good = 0;
        const play = () => {
          const e = pick(['🔴', '⭐', '🔔', '🍬', '🎁', '❄️']), n = 2 + Math.floor(Math.random() * 8), opts = shuffleA([...new Set([n, Math.max(1, n - 1), n + 1, n + 2])]).slice(0, 3); if (!opts.includes(n)) opts[0] = n;
          body.innerHTML = `<p class="note">Πόσα ${e} κρέμονται στο δέντρο; (${round + 1}/5)</p><div class="xTree sm plain"><i class="tri"></i><i class="trunk"></i>${shuffleA([[50, 28], [42, 42], [58, 42], [34, 56], [50, 56], [66, 56], [27, 71], [42, 71], [58, 71], [73, 71]]).slice(0, n).map(([x2, y2]) => `<span class="emo xO" style="left:${x2}%;top:${y2}%">${e}</span>`).join('')}</div>
            <div class="xNums">${shuffleA(opts).map(o => `<button class="go" data-n="${o}">${o}</button>`).join('')}</div>`;
          let first = true;
          body.onclick = ev => { const b = ev.target.closest('[data-n]'); if (!b) return;
            if (+b.dataset.n === n) { V.sfx.right(); if (first) good++; round++; DB.robot.say(`Ναι! ${NUMs[n] || n}!`); if (round >= 5) setTimeout(() => { if (curTab === 'count') { body.innerHTML = `<p class="xBig">🔢 ${good} / 5</p><button class="go" data-again>🔁 Ξανά</button>`; win(`Μέτρησες σωστά ${good} φορές με τη μία! Σαν ξωτικό-μαθηματικός!`, good + 1); body.onclick = e2 => { if (e2.target.closest('[data-again]')) { round = 0; good = 0; play(); } }; } }, 1200); else setTimeout(() => { if (curTab === 'count') play(); }, 1200); }
            else { first = false; V.sfx.wrong(); b.disabled = true; DB.robot.say('Μέτρα ξανά, ένα ένα!'); } };
          DB.robot.say(`Πόσα στολίδια βλέπεις;`);
        };
        play(); return;
      }
      if (t === 'fly') {
        body.innerHTML = `<p class="note">Πάτα (ή κράτα πατημένο) για να πετάξει το έλκηθρο ψηλά! Μάζεψε δώρα και ρίξ' τα στις καμινάδες! <b class="gScore">🎁 0</b></p><canvas class="flyC"></canvas><button class="go" data-go>▶ Πάμε!</button>`;
        const cv = body.querySelector('.flyC'), c = cv.getContext('2d'), sc = body.querySelector('.gScore');
        const W = cv.width = 720, H = cv.height = 400; let tok = 0;
        const em = (e, x, y, s) => { c.font = s + 'px "Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y); };
        const stars = Array.from({ length: 50 }, () => [Math.random() * W, Math.random() * H * .7, Math.random() * 2 + .5]);
        let up = false; cv.onpointerdown = () => { up = true; }; cv.onpointerup = cv.onpointerleave = () => { up = false; };
        body.querySelector('[data-go]').onclick = e => {
          e.target.hidden = true; const my = ++tok; let y = H / 2, vy = 0, n = 0, items = [], houses = [], t0 = performance.now(), last = t0, nx = 0, nh = 0, bonk = 0;
          DB.robot.say('Απογείωση! Πάτα για να ανεβαίνεις!');
          (function loop(now) {
            if (my !== tok || !document.body.contains(cv)) return;
            const dt = Math.min(.04, (now - last) / 1000); last = now; const T = (now - t0) / 1000;
            vy += (up ? -520 : 380) * dt; vy = Math.max(-260, Math.min(260, vy)); y = Math.max(30, Math.min(H - 70, y + vy * dt));
            if (now > nx) { nx = now + 900 + Math.random() * 500; items.push({ x: W + 30, y: 40 + Math.random() * (H - 160), e: Math.random() < .25 ? '☁️' : pick(['🎁', '🎁', '⭐', '🍬']) }); }
            if (now > nh) { nh = now + 1800 + Math.random() * 1200; houses.push({ x: W + 60, got: false }); }
            const sp = 190 + T * 3;
            c.fillStyle = '#0B1840'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; stars.forEach(s => { c.globalAlpha = .4 + Math.sin(now / 400 + s[0]) * .3; c.fillRect(s[0], s[1], s[2], s[2]); }); c.globalAlpha = 1;
            em('🌙', 640, 50, 44); c.fillStyle = '#EAF4FB'; c.fillRect(0, H - 22, W, 22);
            houses = houses.filter(h => { h.x -= sp * dt; em('🏠', h.x, H - 52, 64);
              if (!h.got && Math.abs(h.x - 120) < 30 && y > H - 170) { h.got = true; n += 2; sc.textContent = '🎁 ' + n; V.tone(1200, .1, 'sine', .12); em('🎁', h.x, H - 100, 30); }
              return h.x > -80; });
            items = items.filter(it => { it.x -= sp * dt; em(it.e, it.x, it.y, it.e === '☁️' ? 64 : 36);
              if (Math.abs(it.x - 120) < 34 && Math.abs(it.y - y) < 34) { if (it.e === '☁️') { bonk = .4; vy = 120; V.tone(200, .12, 'triangle', .1); } else { n++; sc.textContent = '🎁 ' + n; V.tone(900 + n * 15, .08, 'sine', .12); } return false; }
              return it.x > -60; });
            if (bonk > 0) bonk -= dt;
            c.save(); c.translate(120, y); c.rotate(Math.max(-.3, Math.min(.3, vy / 600))); c.scale(-1, 1); em('🦌🛷🎅', 0, 0, 40); c.restore();
            c.fillStyle = '#FFD200'; c.fillRect(0, 0, W * Math.max(0, 1 - T / 40), 6);
            if (T > 40) { e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`Τι πτήση! Μοίρασες ${n} δώρα σε όλη την πόλη! Χο χο χο!`, n); return; }
            requestAnimationFrame(loop);
          })(performance.now());
        };
        DB.robot.say('Πέτα με το έλκηθρο του Αϊ-Βασίλη! Πάτα για να ανεβαίνεις και άσε για να κατεβαίνεις!');
        return;
      }
      if (t === 'snowball') {
        body.innerHTML = `<p class="note">Πέτα χιονόμπαλες σε όποιον ξεπροβάλλει! <b class="gScore">❄️ 0</b></p><div class="sbField">${Array.from({ length: 6 }, (_, i) => `<div class="sbHole" data-i="${i}"><span class="emo sbT"></span><span class="sbFort"></span></div>`).join('')}</div><button class="go" data-go>▶ Πάμε!</button>`;
        const holes = [...body.querySelectorAll('.sbHole')], sc = body.querySelector('.gScore'); let tok = 0;
        body.querySelector('[data-go]').onclick = e => {
          e.target.hidden = true; const my = ++tok; let n = 0; const end = performance.now() + 30000;
          holes.forEach(h => { h.onclick = () => { if (!h.classList.contains('up') || h.classList.contains('hit')) return; h.classList.add('hit'); n++; sc.textContent = '❄️ ' + n; V.tone(500 + Math.random() * 300, .1, 'triangle', .14); h.querySelector('.sbT').textContent = '💥'; setTimeout(() => h.classList.remove('up', 'hit'), 350); }; });
          DB.robot.say('Χιονοπόλεμος! Πέτα χιονόμπαλα όταν βγαίνουν!');
          (function pop() {
            if (my !== tok || !document.body.contains(body)) return;
            if (performance.now() > end) { holes.forEach(h => h.classList.remove('up')); e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`${n} χιονόμπαλες στον στόχο! Είσαι πρωταθλητής του χιονοπόλεμου!`, Math.ceil(n / 2)); return; }
            const free = holes.filter(h => !h.classList.contains('up')); if (free.length) { const h = pick(free); h.querySelector('.sbT').textContent = pick(['🧝', '⛄', '🦌', '🧝', '🐧', '🎅']); h.classList.add('up'); setTimeout(() => { if (!h.classList.contains('hit')) h.classList.remove('up'); }, 1300); }
            setTimeout(pop, 550 + Math.random() * 350);
          })();
        };
        DB.robot.say('Χιονοπόλεμος! Πάτα όποιον ξεπροβάλλει πίσω από το χιόνι!');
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
            if (now > next) { next = now + 650; const el = document.createElement('span'); el.className = 'emo xgItem'; el.textContent = pick(['🎁', '🎁', '🍬', '⭐', '🧸', '🍪', '🎁']); const it = { el, x: 6 + Math.random() * 88, y: -8, v: 22 + Math.random() * 16 }; el.style.left = it.x + '%'; f.appendChild(el); items.push(it); }
            items = items.filter(it => { it.y += it.v * dt; it.el.style.top = it.y + '%';
              if (it.y > 78 && it.y < 92 && Math.abs(it.x - sx) < 11) { it.el.remove(); n++; sc.textContent = '🎁 ' + n; V.tone(900 + n * 20, .1, 'sine', .12); return false; }
              if (it.y > 100) { it.el.remove(); return false; } return true; });
            if (now - t0 > 30000) { items.forEach(i => i.el.remove()); e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; DB.robot.confetti(80); jingle(); DB.robot.say(`Χο χο χο! Μάζεψες ${n} δώρα! Ο Αϊ-Βασίλης σε προσλαμβάνει για ξωτικό!`); addGifts(n); const k = 'xg_' + DB.store.today(); if (DB.store.read(k, 0) < 2) { DB.store.write(k, DB.store.read(k, 0) + 1); PR.addStars(1, 'xmasgame'); } return; }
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
          const all = body.querySelectorAll('.sp:not([hidden])').length; if (all === P2.length && !done) { done = 1; jingle(); DB.robot.confetti(90); DB.robot.say('Τι υπέροχος χιονάνθρωπος! Πώς θα τον ονομάσουμε;'); addGifts(4); } };
        DB.robot.say('Πάμε να φτιάξουμε χιονάνθρωπο!');
        return;
      }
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
    const b2 = document.createElement('button'); b2.className = 'go big advBtn xcBtn'; b2.innerHTML = '🎄 Χριστουγεννιάτικα παιχνίδια, τραγούδια & εκπλήξεις';
    b2.onclick = () => { V.sfx.tap(); corner('menu'); };
    const ref = document.querySelector('.advBtn') || document.getElementById('hello'); if (ref) ref.after(b2);
  }
  DB.xmas = { days, jingle, cal, corner, sleigh, addGifts };
})();
