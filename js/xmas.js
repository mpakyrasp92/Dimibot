/* DimiBot – Χριστούγεννα (1 Δεκεμβρίου – 7 Ιανουαρίου): χιόνι, μέτρηση μέρες ως τα Χριστούγεννα με
   χριστουγεννιάτικη μελωδία στο άνοιγμα, και δωρεάν χριστουγεννιάτικες εμφανίσεις για τον DimiBot. */
window.DB = window.DB || {};
(function () {
  const now = new Date(), m = now.getMonth(), d = now.getDate();
  const season = m === 11 || (m === 0 && d <= 7);
  const PR = DB.progress, V = DB.voice, S = DB.settings;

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
    setTimeout(() => { if (!(DB.app && DB.app.busy)) { DB.robot.run && DB.robot.run('DANCE'); DB.robot.say(line); } }, t * 1000 + 300);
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
  DB.xmas = { days, jingle, cal };
})();
