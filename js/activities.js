/* DimiBot – νέες δραστηριότητες για τις αποστολές, για να μην είναι «όλο τα ίδια».
   Ερωτήσεις (επιστρέφουν αντικείμενο για το mission.showChoice) και διαδραστικά μίνι παιχνίδια
   (επιστρέφουν Promise<{first}> ή null). */
window.DB = window.DB || {};
(function () {
  const C = DB.content, V = () => DB.voice, R = () => DB.robot, S = DB.settings;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], shuffle = C.shuffle;
  const NUM = C.NUM, emo = e => `<span class="emo">${e}</span>`;
  const NUMF = NUM.map((w, i) => i === 1 ? 'μία' : i === 3 ? 'τρεις' : i === 4 ? 'τέσσερις' : w); // θηλυκό: «τρεις μπάλες»
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mates = () => (DB.career && DB.career.SQUAD ? DB.career.SQUAD.map(m => ({ name: DB.career.mateName(m), e: m.e, n: m.n })) : [{ name: 'Σίφουνας', e: '🐆', n: 1 }]);
  const numChoices = (ans, max) => shuffle([ans, ...shuffle(Array.from({ length: max + 1 }, (_, i) => i).filter(x => x !== ans && (x > 0 || ans === 0))).slice(0, 2)]).map(n => ({ html: `<span class="glyph">${n}</span>`, ok: n === ans }));

  /* ---------- Σκιές: ποιανού είναι η σκιά; ---------- */
  const SHAPES = [['🐘', 'ο ελέφαντας'], ['🦒', 'η καμηλοπάρδαλη'], ['🐇', 'το κουνελάκι'], ['🦖', 'ο δεινόσαυρος'], ['🚀', 'ο πύραυλος'], ['🐱', 'η γάτα'], ['✈️', 'το αεροπλάνο'], ['🦋', 'η πεταλούδα'], ['🐢', 'η χελώνα'], ['🍎', 'το μήλο'], ['🎸', 'η κιθάρα'], ['🐌', 'το σαλιγκάρι'], ['🦀', 'το καβούρι'], ['🐙', 'το χταπόδι'], ['☂️', 'η ομπρέλα'], ['🚲', 'το ποδήλατο'], ['🦩', 'το φλαμίνγκο'], ['🐳', 'η φάλαινα'], ['🌵', 'ο κάκτος'], ['🦔', 'ο σκαντζόχοιρος']];
  function shadowQ(lv) {
    const n = lv >= 3 ? 4 : 3, set = shuffle(SHAPES).slice(0, n), t = set[0];
    return { kind: 'choice', skill: 'world', title: 'Ποιανού είναι η σκιά;', show: `<div class="shadowBox"><span class="emo shadow">${t[0]}</span></div>`, say: 'Μια μυστηριώδης σκιά! Ποιανού είναι;',
      choices: shuffle(set.map(s => ({ html: emo(s[0]), ok: s === t }))), good: `Ναι! Ήταν ${t[1]}!` };
  }

  /* ---------- Ανακατεύουμε χρώματα ---------- */
  const MIX = [['κίτρινο', '#FFD200', 'μπλε', '#1D4ED8', 'πράσινο', '#22C55E'], ['κόκκινο', '#EF4444', 'κίτρινο', '#FFD200', 'πορτοκαλί', '#F97316'], ['κόκκινο', '#EF4444', 'μπλε', '#1D4ED8', 'μωβ', '#8B5CF6'], ['κόκκινο', '#EF4444', 'άσπρο', '#FFFFFF', 'ροζ', '#F9A8D4'], ['μαύρο', '#111827', 'άσπρο', '#FFFFFF', 'γκρι', '#9CA3AF']];
  const ALLC = [['πράσινο', '#22C55E'], ['πορτοκαλί', '#F97316'], ['μωβ', '#8B5CF6'], ['ροζ', '#F9A8D4'], ['γκρι', '#9CA3AF'], ['καφέ', '#8B5A2B']];
  const blob = c => `<span class="blob" style="--c:${c}"></span>`;
  function colorMixQ() {
    const m = pick(MIX), wrong = shuffle(ALLC.filter(x => x[0] !== m[4])).slice(0, 2);
    return { kind: 'choice', skill: 'world', title: 'Μάγος των χρωμάτων!', show: `<div class="mix">${blob(m[1])}<b>+</b>${blob(m[3])}<b>=</b><span class="blob q">?</span></div>`,
      say: `Πείραμα! Αν ανακατέψουμε ${m[0]} και ${m[2]}, τι χρώμα θα βγει;`,
      choices: shuffle([{ html: blob(m[5]), ok: true }, ...wrong.map(w => ({ html: blob(w[1]), ok: false }))]), good: `${m[0].charAt(0).toUpperCase() + m[0].slice(1)} και ${m[2]} κάνουν ${m[4]}! Δοκίμασέ το και με νερομπογιές!` };
  }

  /* ---------- Σωστό ή λάθος; ---------- */
  const TRUTH = [['🐟', 'Τα ψάρια ζουν μέσα στο νερό.', 1, 'Ναι, κολυμπάνε με τα πτερύγια!'], ['🐄', 'Η αγελάδα κάνει «νιάου».', 0, 'Η αγελάδα κάνει «μουουου»! Η γάτα κάνει νιάου.'], ['🌙', 'Το φεγγάρι το βλέπουμε κυρίως τη νύχτα.', 1, 'Σωστά!'],
    ['🧊', 'Ο πάγος είναι ζεστός.', 0, 'Ο πάγος είναι κρύος, γι\' αυτό λιώνει στη ζέστη!'], ['🐧', 'Οι πιγκουίνοι πετάνε ψηλά στον ουρανό.', 0, 'Οι πιγκουίνοι δεν πετάνε, αλλά κολυμπάνε σούπερ!'], ['🦷', 'Βουρτσίζουμε τα δόντια το πρωί και το βράδυ.', 1, 'Ναι! Για λαμπερό χαμόγελο!'],
    ['🏀', 'Στο μπάσκετ βάζουμε την μπάλα στο καλάθι.', 1, 'Φυσικά! Καλάθι!'], ['🕷️', 'Η αράχνη έχει οχτώ πόδια.', 1, 'Οχτώ πόδια! Τρέχει πολύ γρήγορα!'], ['☀️', 'Ο ήλιος είναι ένα αστέρι.', 1, 'Ναι! Το πιο κοντινό μας αστέρι!'], ['🐍', 'Το φίδι έχει τέσσερα πόδια.', 0, 'Το φίδι δεν έχει καθόλου πόδια, σέρνεται!'],
    ['🌳', 'Τα δέντρα χρειάζονται νερό για να μεγαλώσουν.', 1, 'Σωστά! Νερό και ήλιο!'], ['🚦', 'Περνάμε τον δρόμο όταν είναι κόκκινο το ανθρωπάκι.', 0, 'Περιμένουμε το πράσινο ανθρωπάκι και κρατάμε το χέρι ενός μεγάλου!'], ['🐝', 'Οι μέλισσες φτιάχνουν μέλι.', 1, 'Ναι! Νόστιμο μέλι!'], ['🍌', 'Η μπανάνα είναι μπλε.', 0, 'Η μπανάνα είναι κίτρινη!'],
    ['🦒', 'Η καμηλοπάρδαλη έχει πολύ κοντό λαιμό.', 0, 'Έχει τον πιο μακρύ λαιμό απ\' όλα τα ζώα!'], ['🧼', 'Πλένουμε τα χέρια πριν φάμε.', 1, 'Μπράβο! Φεύγουν τα μικρόβια!'], ['🐸', 'Ο βάτραχος πηδάει.', 1, 'Πηδάει σαν να κάνει κάρφωμα!'], ['❄️', 'Το χιόνι πέφτει το καλοκαίρι στην παραλία.', 0, 'Το χιόνι πέφτει τον χειμώνα, όταν κάνει κρύο!'],
    ['🐳', 'Η φάλαινα είναι πολύ μικρή, σαν μυρμήγκι.', 0, 'Η φάλαινα είναι το μεγαλύτερο ζώο του κόσμου!'], ['🦉', 'Η κουκουβάγια ξυπνάει τη νύχτα.', 1, 'Ναι! Βλέπει πολύ καλά στο σκοτάδι!']];
  function truthQ(i) {
    const t = TRUTH[(i == null ? rnd(TRUTH.length) : i) % TRUTH.length];
    return { kind: 'choice', skill: 'world', title: 'Σωστό ή λάθος;', show: `<div class="tf"><span class="emo">${t[0]}</span><p>${esc(t[1])}</p></div>`, say: `Σωστό ή λάθος; ${t[1]}`,
      choices: [{ html: '<span class="emo">👍</span><small>Σωστό</small>', ok: !!t[2] }, { html: '<span class="emo">👎</span><small>Λάθος</small>', ok: !t[2] }], good: t[3] };
  }

  /* ---------- Συλλαβές με παλαμάκια ---------- */
  const SYL = [['🏀', 'μπά-λα'], ['🐱', 'γά-τα'], ['🐶', 'σκύ-λος'], ['🤖', 'ρο-μπότ'], ['🍎', 'μή-λο'], ['☀️', 'ή-λιος'], ['🚗', 'αυ-το-κί-νη-το'], ['🐘', 'ε-λέ-φα-ντας'], ['👟', 'πα-πού-τσι'], ['🦋', 'πε-τα-λού-δα'], ['🍌', 'μπα-νά-να'], ['🐟', 'ψά-ρι'], ['🌙', 'φεγ-γά-ρι'], ['🚀', 'πύ-ραυ-λος'], ['🦖', 'δει-νό-σαυ-ρος'], ['🥛', 'γά-λα'], ['🏠', 'σπί-τι'], ['🍞', 'ψω-μί'], ['🌸', 'λου-λού-δι'], ['🐢', 'χε-λώ-να']];
  function syllableQ(lv) {
    const pool = SYL.filter(w => { const n = w[1].split('-').length; return lv <= 1 ? n <= 3 : lv <= 3 ? n <= 4 : true; });
    const w = pick(pool), parts = w[1].split('-'), n = parts.length, word = parts.join('');
    const opts = shuffle([...new Set([n, Math.max(1, n - 1), n + 1, n === 2 ? 4 : 2])]).slice(0, 3);
    if (!opts.includes(n)) opts[0] = n;
    return { kind: 'choice', skill: 'letters', title: 'Παλαμάκια στις συλλαβές!', show: `<div class="syl"><span class="emo">${w[0]}</span><b>${esc(word)}</b></div>`,
      say: `Πες τη λέξη μαζί μου και χτύπα παλαμάκια σε κάθε κομματάκι: ${parts.join('… ')}! Πόσα παλαμάκια χτύπησες;`,
      choices: shuffle(opts).map(k => ({ html: `<span class="claps">${'👏'.repeat(k)}</span><small>${k}</small>`, ok: k === n })), good: `${parts.join('-')}: ${NUM[n] || n} κομματάκια, δηλαδή ${NUM[n] || n} συλλαβές!` };
  }

  /* ---------- Ρίμες ---------- */
  const RHY = [[['🐱', 'γάτα'], ['🥔', 'πατάτα']], [['🏀', 'μπάλα'], ['🥛', 'γάλα']], [['🐟', 'ψάρι'], ['🌙', 'φεγγάρι']], [['🍎', 'μήλο'], ['🪵', 'ξύλο']], [['🐔', 'κότα'], ['👢', 'μπότα']], [['🌸', 'λουλούδι'], ['🎵', 'τραγούδι']], [['🍌', 'μπανάνα'], ['🔔', 'καμπάνα']], [['⭐', 'αστέρι'], ['✋', 'χέρι']], [['🍅', 'ντομάτα'], ['🐱', 'γάτα']], [['🦁', 'λιοντάρι'], ['🐟', 'ψάρι']]];
  const NONR = [['🐶', 'σκύλος'], ['☀️', 'ήλιος'], ['🚗', 'αμάξι'], ['🐘', 'ελέφαντας'], ['🍞', 'ψωμί'], ['🦋', 'πεταλούδα'], ['🐢', 'χελώνα'], ['🤖', 'ρομπότ'], ['🏠', 'σπίτι'], ['🚀', 'πύραυλος']];
  function rhymeQ() {
    const [a, b] = pick(RHY), w = shuffle(NONR).slice(0, 2), ch = shuffle([b, ...w]);
    return { kind: 'choice', skill: 'letters', title: 'Ποιο κάνει ρίμα;', show: `<div class="syl"><span class="emo">${a[0]}</span><b>${a[1]}</b></div>`,
      say: `Ποια λέξη κάνει ρίμα με το «${a[1]}»; ${ch.map(x => x[1]).join(', ')};`,
      choices: ch.map(x => ({ html: emo(x[0]), ok: x === b, sayEn: null })), good: `${a[1]}… ${b[1]}! Ακούγονται ίδια στο τέλος!` };
  }

  /* ---------- Αντίθετα ---------- */
  const OPP = [['🐘', 'μεγάλο', '🐭', 'μικρό'], ['🔥', 'ζεστό', '🧊', 'κρύο'], ['☀️', 'μέρα', '🌙', 'νύχτα'], ['😀', 'χαρούμενος', '😢', 'λυπημένος'], ['🐆', 'γρήγορο', '🐢', 'αργό'], ['⬆️', 'πάνω', '⬇️', 'κάτω'], ['🦒', 'ψηλό', '🐕', 'κοντό'], ['💡', 'αναμμένο', '🌑', 'σβηστό'], ['🍉', 'γεμάτο', '🥣', 'άδειο']];
  function oppositeQ() {
    const o = pick(OPP), rev = Math.random() < .5, [e1, w1, e2, w2] = rev ? [o[2], o[3], o[0], o[1]] : o;
    const wrong = shuffle(OPP.filter(x => x !== o)).slice(0, 2).map(x => pick([x[0], x[2]]));
    return { kind: 'choice', skill: 'world', title: 'Το αντίθετο!', show: `<div class="syl"><span class="emo">${e1}</span><b>${w1}</b></div>`, say: `Ποιο είναι το αντίθετο του «${w1}»;`,
      choices: shuffle([{ html: emo(e2), ok: true }, ...wrong.map(e => ({ html: emo(e), ok: false }))]), good: `Το αντίθετο του ${w1} είναι ${w2}!` };
  }

  /* ---------- Καλάθια των συμπαικτών (πρόσθεση/αφαίρεση) ---------- */
  function teamMathQ(lv) {
    const [m1, m2] = shuffle(mates()).slice(0, 2);
    if (lv >= 3 && Math.random() < .45) {
      const a = 3 + rnd(lv >= 4 ? 6 : 4), b = 1 + rnd(a - 1);
      return { kind: 'choice', skill: 'numbers', title: 'Πόσες μπάλες έμειναν;', show: `<div class="tmath"><div>${'🏀'.repeat(a)}</div><div class="who">${emo(m1.e)} πήρε ${b}</div></div>`,
        say: `Είχαμε ${NUMF[a] || a} μπάλες. Ο ${m1.name} πήρε ${NUMF[b] || b}. Πόσες μπάλες έμειναν;`, choices: numChoices(a - b, a), good: `${NUM[a] || a} βγάζω ${NUM[b] || b} κάνει ${NUM[a - b] || a - b}! Έμειναν ${NUMF[a - b] || a - b}!` };
    }
    const mx = lv <= 1 ? 3 : lv <= 2 ? 4 : 5, a = 1 + rnd(mx), b = 1 + rnd(mx);
    return { kind: 'choice', skill: 'numbers', title: 'Καλάθια της ομάδας!', show: `<div class="tmath"><div class="who">${emo(m1.e)}<span>${'🏀'.repeat(a)}</span></div><b>+</b><div class="who">${emo(m2.e)}<span>${'🏀'.repeat(b)}</span></div></div>`,
      say: `Ο ${m1.name} έβαλε ${NUM[a] || a} καλάθια και ο ${m2.name} ${NUM[b] || b}. Πόσα καλάθια μαζί;`, choices: numChoices(a + b, a + b + 2), good: `${NUM[a] || a} και ${NUM[b] || b} κάνουν ${NUM[a + b] || a + b}! Τι ομάδα!` };
  }
  /* ---------- Ποιος αριθμός λείπει ---------- */
  function missingQ(lv) {
    const len = 4, start = lv <= 1 ? 1 + rnd(3) : lv <= 3 ? 1 + rnd(6) : 1 + rnd(12), hole = 1 + rnd(len - 1), seq = Array.from({ length: len }, (_, i) => start + i);
    return { kind: 'choice', skill: 'numbers', title: 'Ποιος αριθμός λείπει;', show: `<div class="seq">${seq.map((n, i) => i === hole ? '<b class="hole">?</b>' : `<b>${n}</b>`).join('')}</div>`,
      say: `Μέτρα μαζί μου: ${seq.map((n, i) => i === hole ? 'μμμ' : (NUM[n] || n)).join(', ')}. Ποιος αριθμός λείπει;`, choices: numChoices(seq[hole], seq[len - 1] + 2), good: `Ναι! ${seq.map(n => NUM[n] || n).join(', ')}!` };
  }

  /* ---------- Συναισθήματα & καλός συμπαίκτης ---------- */
  const FEEL = () => {
    const m = pick(mates()).name;
    return [
      ['😭', `Ο ${m} έχασε το σουτ και στενοχωρήθηκε. Τι του λέμε;`, [['🤝', 'Δεν πειράζει, πάμε πάλι!', 1], ['😝', 'Χαχα, έχασες!', 0], ['🙈', 'Δεν του μιλάμε', 0]], 'Μπράβο! Ένας καλός συμπαίκτης ενθαρρύνει τους φίλους του!'],
      ['😡', 'Χάσαμε τον αγώνα και ένας παίκτης θύμωσε πολύ. Τι μπορεί να κάνει;', [['🌬️', 'Παίρνει τρεις βαθιές ανάσες', 1], ['🏀', 'Πετάει την μπάλα μακριά', 0], ['📣', 'Φωνάζει στους άλλους', 0]], 'Ναι! Βαθιές ανάσες και μετά, προπόνηση για την επόμενη φορά!'],
      ['👶', 'Ένα μωράκι κλαίει πολύ δυνατά. Τι μπορεί να κάνει ο μεγάλος αδερφός;', [['🎶', 'Του τραγουδάει ή του κάνει αστεία φάτσα', 1], ['😠', 'Του φωνάζει να σταματήσει', 0], ['🚪', 'Κλείνει την πόρτα δυνατά', 0]], 'Τι σούπερ μεγάλος αδερφός! Τα μωράκια κλαίνε γιατί δεν μπορούν ακόμα να μιλήσουν.'],
      ['⏳', 'Περιμένουμε στην ουρά για την τσουλήθρα. Τι κάνουμε;', [['🧘', 'Περιμένουμε τη σειρά μας', 1], ['🏃', 'Σπρώχνουμε για να περάσουμε', 0], ['😤', 'Γκρινιάζουμε συνέχεια', 0]], 'Μπράβο! Η υπομονή είναι υπερδύναμη, σαν του Spider-Man που περιμένει την κατάλληλη στιγμή!'],
      ['🧸', 'Ο φίλος σου θέλει να παίξει με το παιχνίδι σου. Τι κάνεις;', [['🤲', 'Παίζουμε μαζί με τη σειρά', 1], ['🙅', 'Δεν το δίνω ποτέ', 0], ['😢', 'Βάζω τα κλάματα', 0]], 'Τέλεια! Όταν μοιραζόμαστε, το παιχνίδι γίνεται διπλό!'],
      ['👕', 'Το πρωί πρέπει να ντυθείς για το σχολείο. Ποιος είναι ο πρωταθλητής;', [['💪', 'Ντύνομαι μόνος μου', 1], ['🛌', 'Μένω στο κρεβάτι', 0], ['📺', 'Βλέπω τηλεόραση', 0]], 'Ναι! Ντύνεσαι μόνος σου, σαν παίκτης που ετοιμάζεται για αγώνα!'],
      ['🧩', 'Κάτι είναι δύσκολο και δεν βγαίνει. Τι κάνουμε πρώτα;', [['🔁', 'Δοκιμάζω ξανά μόνος μου', 1], ['🗑️', 'Τα παρατάω', 0], ['😠', 'Θυμώνω', 0]], 'Μπράβο! Δοκιμάζουμε ξανά, και αν χρειαστεί, μετά ζητάμε βοήθεια!'],
      ['🎉', 'Η άλλη ομάδα κέρδισε τον αγώνα. Τι κάνουμε στο τέλος;', [['🤝', 'Λέμε «μπράβο» και κάνουμε χειραψία', 1], ['😾', 'Γυρνάμε την πλάτη', 0], ['😭', 'Κλαίμε και φεύγουμε', 0]], 'Σωστά! Οι αληθινοί πρωταθλητές λένε μπράβο και στους αντιπάλους!']
    ];
  };
  function feelQ() {
    const f = pick(FEEL());
    return { kind: 'choice', skill: 'routine', title: 'Τι κάνει ο καλός συμπαίκτης;', wide: true, show: `<div class="tf"><span class="emo">${f[0]}</span><p>${esc(f[1])}</p></div>`,
      say: `${f[1]} ${f[2].map(x => x[1]).join('; ή ')};`, choices: shuffle(f[2].map(x => ({ html: `<span class="emo">${x[0]}</span><small>${esc(x[1])}</small>`, ok: !!x[2] }))), good: f[3] };
  }

  /* ================= διαδραστικά ================= */
  /* Μέτρα πατώντας: κάθε αντικείμενο που πατάς, ο DimiBot το μετράει */
  function countTap(area, alive, lv) {
    return new Promise(resolve => {
      const n = Math.min(12, 3 + rnd(3) + (lv - 1) * 2), [e, word, fem] = pick([['🏀', 'μπάλες', 1], ['⭐', 'αστέρια'], ['🐟', 'ψαράκια'], ['🍎', 'μήλα'], ['🎈', 'μπαλόνια'], ['🐞', 'πασχαλίτσες', 1]]), NN = fem ? NUMF : NUM;
      area.innerHTML = `<div class="ctap"><div class="chip">Μέτρα πατώντας!</div><div class="ctBox"></div><div class="ctN"><b>0</b></div></div>`;
      const box = area.querySelector('.ctBox'), out = area.querySelector('.ctN b');
      const used = [];
      for (let i = 0; i < n; i++) {
        let x, y, k = 0; do { x = 6 + Math.random() * 82; y = 8 + Math.random() * 74; k++; } while (k < 60 && used.some(p => Math.abs(p[0] - x) < 13 && Math.abs(p[1] - y) < 17)); used.push([x, y]);
        const b = document.createElement('button'); b.className = 'ctI'; b.style.left = x + '%'; b.style.top = y + '%'; b.innerHTML = emo(e); box.appendChild(b);
      }
      let c = 0, done = false;
      box.onclick = async ev => {
        const b = ev.target.closest('.ctI'); if (!b || b.classList.contains('on') || done || !alive()) return;
        c++; b.classList.add('on'); b.dataset.n = c; out.textContent = c; V().sfx.pop(); V().speak(NN[c] || String(c));
        if (c === n) {
          done = true; await new Promise(r => setTimeout(r, 700)); if (!alive()) return resolve(null);
          V().sfx.right(); R().confetti(50, .5, .5);
          await R().say(`${(NN[n] || String(n)).charAt(0).toUpperCase() + (NN[n] || String(n)).slice(1)} ${word}! ${fem ? 'Τις' : 'Τα'} μέτρησες ${fem ? 'όλες' : 'όλα'} σωστά!`);
          resolve(alive() ? { first: 2 } : null);
        }
      };
      R().say(fem ? `Πόσες ${word} βλέπεις; Πάτα τες μία μία για να τις μετρήσουμε μαζί!` : `Πόσα ${word} βλέπεις; Πάτα τα ένα ένα για να τα μετρήσουμε μαζί!`);
    });
  }

  /* Από το μικρότερο στο μεγαλύτερο */
  function sizeOrder(area, alive) {
    return new Promise(resolve => {
      const e = pick(['🏀', '🐻', '🍎', '🚀', '🐟', '⭐', '🌳', '🎈']), sizes = [34, 54, 76, 100], rev = Math.random() < .4;
      area.innerHTML = `<div class="sorder"><div class="chip">${rev ? 'Από το μεγαλύτερο στο μικρότερο!' : 'Από το μικρότερο στο μεγαλύτερο!'}</div>
        <div class="soRow">${shuffle(sizes.map((s, i) => ({ s, i }))).map(o => `<button class="soI" data-i="${o.i}"><span class="emo" style="font-size:${o.s}px">${e}</span></button>`).join('')}</div><div class="soSlots">${sizes.map(() => '<i></i>').join('')}</div></div>`;
      const want = rev ? [3, 2, 1, 0] : [0, 1, 2, 3], slots = area.querySelectorAll('.soSlots i');
      let k = 0, first = true;
      area.querySelector('.soRow').onclick = async ev => {
        const b = ev.target.closest('.soI'); if (!b || b.disabled || !alive()) return;
        if (+b.dataset.i === want[k]) { b.disabled = true; b.classList.add('ok'); slots[k].innerHTML = b.innerHTML; k++; V().sfx.pop();
          if (k === 4) { V().sfx.right(); R().confetti(50, .5, .5); await R().say('Τέλεια σειρά! Σαν να στήνεις τους παίκτες από τον πιο κοντό στον πιο ψηλό!'); resolve(alive() ? { first: first ? 2 : 1 } : null); }
        } else { first = false; b.classList.add('no'); V().sfx.wrong(); setTimeout(() => b.classList.remove('no'), 500); R().say(rev ? 'Ψάξε το πιο μεγάλο που έμεινε!' : 'Ψάξε το πιο μικρό που έμεινε!'); }
      };
      R().say(rev ? 'Βάλ\' τα σε σειρά, από το πιο μεγάλο στο πιο μικρό!' : 'Βάλ\' τα σε σειρά, από το πιο μικρό στο πιο μεγάλο!');
    });
  }

  /* Διάλειμμα κίνησης μέσα στην αποστολή */
  const MOVES = [['🦘', 'Πήδα σαν τον Κανγκουρό', 5], ['🦩', 'Στάσου στο ένα πόδι σαν φλαμίνγκο, όσο μετράω', 8], ['🐸', 'Κάνε βατραχοπηδηματάκια', 5], ['🤸', 'Κάνε αστεράκια με χέρια και πόδια', 6], ['🙌', 'Άγγιξε τα δάχτυλα των ποδιών σου και μετά τον ουρανό', 5], ['🏃', 'Τρέξε στη θέση σου', 10], ['🕷️', 'Περπάτα σαν αράχνη στα τέσσερα', 6], ['🏀', 'Κάνε ντρίπλες στον αέρα με το χέρι', 10], ['🐻', 'Περπάτα σαν αρκούδα', 6], ['🌀', 'Κάνε σβούρα αργά, μια φορά δεξιά και μια αριστερά', 2]];
  function moveBreak(area, alive) {
    return new Promise(async resolve => {
      const [e, t, n] = pick(MOVES);
      area.innerHTML = `<div class="drill"><div class="dEmo emo">${e}</div><h2>${esc(t)}!</h2><div class="mbCnt"><b>0</b><span> / ${n}</span></div><button class="go" data-go>Είμαι έτοιμος!</button></div>`;
      const go = area.querySelector('[data-go]'), cnt = area.querySelector('.mbCnt b');
      R().say(`Διάλειμμα κίνησης! ${t}! ${NUM[n] || n} φορές! Πάτα «Είμαι έτοιμος».`);
      await new Promise(r => { go.onclick = r; });
      if (!alive()) return resolve(null);
      go.hidden = true; R().run('JUMP');
      for (let i = 1; i <= n; i++) { if (!alive()) return resolve(null); cnt.textContent = i; V().sfx.pop(); V().speak(NUM[i] || String(i)); await new Promise(r => setTimeout(r, 1100)); }
      V().sfx.right(); await R().say('Τέλεια! Οι μύες σου είναι έτοιμοι για πρωτάθλημα!', { chat: false });
      resolve(alive() ? { first: 2 } : null);
    });
  }

  /* Μικρή ιστορία με επιλογές και μια ερώτηση κατανόησης στο τέλος */
  const STORIES = [
    { t: 'Το χαμένο αστέρι', p: [['🌌', 'Μια νύχτα, ο DimiBot και ο {N} είδαν ένα μικρό αστέρι να πέφτει στο δάσος.'], ['🤔', 'Πώς θα πάμε στο δάσος;', [['🚀', 'Με πύραυλο', 'Βρουμ! Πέταξαν με τον πύραυλο πάνω από τα δέντρα!'], ['🚲', 'Με ποδήλατο', 'Έκαναν πετάλι όλο χαρά στο μονοπάτι!']]], ['⭐', 'Βρήκαν το αστέρι πάνω σε ένα δέντρο. Ήταν λυπημένο γιατί είχε χάσει τον δρόμο για τον ουρανό.'], ['🤔', 'Πώς θα το βοηθήσουμε;', [['🏀', 'Με ένα δυνατό σουτ', 'Ο {N} το πέταξε σαν μπάλα και… καλάθι στον ουρανό!'], ['🎈', 'Με ένα μπαλόνι', 'Το έδεσαν σε ένα μπαλόνι και ανέβηκε σιγά σιγά!']]], ['🌟', 'Το αστέρι έλαμψε δυνατά και είπε «ευχαριστώ»! Από τότε, κάθε βράδυ τους κλείνει το μάτι.']],
      q: ['Πού έπεσε το αστέρι;', [['🌳', 'Στο δάσος', 1], ['🌊', 'Στη θάλασσα', 0], ['🏠', 'Στο σπίτι', 0]]] },
    { t: 'Ο πεινασμένος δεινόσαυρος', p: [['🦖', 'Στο γήπεδο εμφανίστηκε ένας πράσινος δεινόσαυρος που πεινούσε πολύ!'], ['🤔', 'Τι να του δώσουμε να φάει;', [['🍎', 'Ένα μήλο', 'Χραπ! Του άρεσε τόσο που χόρεψε!'], ['🥕', 'Ένα καρότο', 'Κραντς! Έφαγε το καρότο και τα μάτια του έλαμψαν!']]], ['🏀', 'Μετά, ο δεινόσαυρος ήθελε να παίξει μπάσκετ, αλλά τα χεράκια του ήταν πολύ κοντά!'], ['🤔', 'Πώς θα τον βοηθήσουμε;', [['🦘', 'Να πηδήξει ψηλά', 'Πήδηξε τόσο ψηλά που κάρφωσε με την ουρά του!'], ['🤝', 'Να του δίνουμε πάσες', 'Με τις πάσες του {N} έβαλε το πρώτο του καλάθι!']]], ['🏆', 'Ο δεινόσαυρος έγινε η μασκότ της ομάδας και όλοι γελούσαν μαζί του.']],
      q: ['Τι χρώμα ήταν ο δεινόσαυρος;', [['🟢', 'Πράσινος', 1], ['🔴', 'Κόκκινος', 0], ['🔵', 'Μπλε', 0]]] },
    { t: 'Η γατούλα στο φεγγάρι', p: [['🐱', 'Μια γατούλα κοίταζε το φεγγάρι και νόμιζε ότι ήταν ένα μεγάλο κομμάτι τυρί!'], ['🤔', 'Πώς θα φτάσει ως εκεί;', [['🪜', 'Με μια πολύ ψηλή σκάλα', 'Ανέβηκε, ανέβηκε, ανέβηκε… ως τα σύννεφα!'], ['🚀', 'Με τον πύραυλο του DimiBot', 'Ο DimiBot μέτρησε: τρία, δύο, ένα… απογείωση!']]], ['🌙', 'Στο φεγγάρι, η γατούλα δοκίμασε… και δεν ήταν τυρί, ήταν πέτρες!'], ['🤔', 'Τι να κάνει τώρα;', [['🏠', 'Να γυρίσει σπίτι για γάλα', 'Γύρισε σπίτι και ήπιε ένα ζεστό γαλατάκι!'], ['⭐', 'Να παίξει με τα αστέρια', 'Έπαιξε κρυφτό με τα αστέρια και μετά γύρισε σπίτι!']]], ['😴', 'Εκείνο το βράδυ κοιμήθηκε χαμογελαστή, ονειρευόμενη φεγγάρια.']],
      q: ['Τι νόμιζε η γατούλα ότι ήταν το φεγγάρι;', [['🧀', 'Τυρί', 1], ['🍕', 'Πίτσα', 0], ['🏀', 'Μπάλα', 0]]] }
  ];
  function story(area, alive, idx) {
    return new Promise(async resolve => {
      const st = STORIES[(idx == null ? rnd(STORIES.length) : idx) % STORIES.length], N = (S.childName || 'Δημήτρη').replace(/η$/, 'ης');
      const fx = s => s.replace(/\{N\}/g, N);
      const page = (e, t, btns) => { area.innerHTML = `<div class="story"><div class="chip">📖 ${esc(st.t)}</div><div class="stE emo">${e}</div><p>${esc(fx(t))}</p>${btns || '<button class="go" data-n>➜</button>'}</div>`; };
      for (const p of st.p) {
        if (!alive()) return resolve(null);
        if (p[2]) {
          page(p[0], p[1], `<div class="choices n2 wide">${p[2].map((c, i) => `<button class="choice" data-c="${i}"><span class="emo">${c[0]}</span><small>${esc(c[1])}</small></button>`).join('')}</div>`);
          R().say(`${p[1]} ${p[2][0][1]} ή ${p[2][1][1]};`);
          const i = await new Promise(r => { area.querySelector('.choices').onclick = ev => { const b = ev.target.closest('[data-c]'); if (b) r(+b.dataset.c); }; });
          if (!alive()) return resolve(null);
          V().stop(); V().sfx.pop(); const c = p[2][i];
          page(c[0], c[2]); await R().say(fx(c[2]));
        } else { page(p[0], p[1]); await R().say(fx(p[1])); }
        if (!alive()) return resolve(null);
        await new Promise(r => setTimeout(r, 500));
      }
      // ερώτηση κατανόησης
      const [qq, opts] = st.q, sh = shuffle(opts);
      area.innerHTML = `<div class="story"><div class="chip">❓ Θυμάσαι;</div><p>${esc(qq)}</p><div class="choices n3">${sh.map((o, i) => `<button class="choice" data-c="${i}"><span class="emo">${o[0]}</span><small>${esc(o[1])}</small></button>`).join('')}</div></div>`;
      R().say(`${qq} ${sh.map(o => o[1]).join(', ')};`);
      let first = true;
      for (;;) {
        const i = await new Promise(r => { area.querySelector('.choices').onclick = ev => { const b = ev.target.closest('[data-c]'); if (b) r(+b.dataset.c); }; });
        if (!alive()) return resolve(null);
        const b = area.querySelectorAll('.choice')[i];
        if (sh[i][2]) { b.classList.add('right'); V().sfx.right(); R().confetti(50, .5, .5); await R().say('Σωστά! Άκουγες πολύ προσεκτικά!'); break; }
        first = false; b.classList.add('wrong'); V().sfx.wrong(); R().say('Χμ, όχι. Θυμήσου την ιστορία!');
      }
      resolve(alive() ? { first: first ? 3 : 2 } : null);
    });
  }

  DB.acts = { shadowQ, colorMixQ, truthQ, syllableQ, rhymeQ, oppositeQ, teamMathQ, missingQ, feelQ, countTap, sizeOrder, moveBreak, story, TRUTH, STORIES };
})();
