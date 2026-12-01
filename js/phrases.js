/* DimiBot – Αγγλικές εκφράσεις: «Πώς λέμε καλημέρα στα αγγλικά;» → απαντά ΑΜΕΣΑ (χωρίς AI),
   και μετά ακούει το παιδί (αγγλική αναγνώριση) και ελέγχει αν το είπε σωστά.
   Οι εκφράσεις φαίνονται και στο «Τετράδιο» του γονέα, όπου μπορεί να προσθέσει δικές του. */
window.DB = window.DB || {};
(function () {
  const S = DB.settings, V = () => DB.voice, R = () => DB.robot;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ς/g, 'σ').replace(/[^a-zα-ω0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const TR = { α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'y', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'o' };
  const latin = s => { const t = norm(s).replace(/ου/g, 'ou').split('').map(c => TR[c] || c).join(''); return t.charAt(0).toUpperCase() + t.slice(1); };
  const myName = () => latin((S.childName || 'Δημήτρη').replace(/η$/, 'ης'));

  /* [id, αγγλικά, ελληνικά, emoji, λέξεις-κλειδιά (ελληνικά, χωρίς τόνους)] – από τα πιο εύκολα */
  const BASE = [
    ['hello', 'Hello!', 'Γεια σου!', '👋', ['γεια σου', 'γεια']],
    ['morning', 'Good morning!', 'Καλημέρα!', '🌅', ['καλημερα']],
    ['night', 'Good night!', 'Καληνύχτα!', '🌙', ['καληνυχτα']],
    ['thanks', 'Thank you!', 'Ευχαριστώ!', '🙏', ['ευχαριστω']],
    ['please', 'Please!', 'Παρακαλώ!', '🥺', ['παρακαλω']],
    ['howareyou', 'How are you?', 'Τι κάνεις;', '🙂', ['τι κανεισ', 'πωσ εισαι']],
    ['fine', 'I am fine, thank you!', 'Είμαι καλά, ευχαριστώ!', '😊', ['ειμαι καλα']],
    ['goodjob', 'Good job!', 'Μπράβο!', '👍', ['μπραβο']],
    ['letsplay', 'Let\'s play!', 'Πάμε να παίξουμε!', '🎮', ['παμε να παιξουμε', 'να παιξουμε']],
    ['love_bb', 'I love basketball!', 'Αγαπώ το μπάσκετ!', '🏀', ['αγαπω το μπασκετ', 'μου αρεσει το μπασκετ']],
    ['pass', 'Pass the ball!', 'Δώσε πάσα!', '🤝', ['δωσε πασα', 'πασα']],
    ['niceshot', 'Nice shot!', 'Ωραίο σουτ!', '🎯', ['ωραιο σουτ']],
    ['letsgo', 'Let\'s go, team!', 'Πάμε, ομάδα!', '📣', ['παμε ομαδα']],
    ['name', 'My name is {NAME}.', 'Με λένε {ΟΝΟΜΑ}.', '🙋', ['με λενε', 'το ονομα μου']],
    ['yourname', 'What is your name?', 'Πώς σε λένε;', '❓', ['πωσ σε λενε']],
    ['hungry', 'I am hungry!', 'Πεινάω!', '🍽️', ['πειναω']],
    ['thirsty', 'I am thirsty!', 'Διψάω!', '🥤', ['διψαω']],
    ['sorry', 'I am sorry.', 'Συγγνώμη.', '😔', ['συγγνωμη', 'συγνωμη']],
    ['seeyou', 'See you later!', 'Τα λέμε αργότερα!', '👋', ['τα λεμε']],
    ['lovemom', 'I love you, Mom!', 'Σ\' αγαπώ, μαμά!', '❤️', ['σ αγαπω μαμα', 'σε αγαπω μαμα']],
    ['lovedad', 'I love you, Dad!', 'Σ\' αγαπώ, μπαμπά!', '💙', ['σ αγαπω μπαμπα', 'σε αγαπω μπαμπα']],
    ['birthday', 'Happy birthday!', 'Χρόνια πολλά!', '🎂', ['χρονια πολλα']],
    ['canido', 'I can do it!', 'Μπορώ να το κάνω!', '💪', ['μπορω να το κανω', 'μπορω μονοσ μου']],
    ['help', 'Can you help me?', 'Μπορείς να με βοηθήσεις;', '🤲', ['να με βοηθησεισ', 'βοηθεια']],
    ['myturn', 'It is my turn!', 'Είναι η σειρά μου!', '☝️', ['σειρα μου']],
    ['where', 'Where is the ball?', 'Πού είναι η μπάλα;', '🔍', ['που ειναι η μπαλα']],
    ['wait', 'Wait, please.', 'Περίμενε, σε παρακαλώ.', '✋', ['περιμενε']],
    ['goodbye', 'Goodbye!', 'Αντίο!', '🖐️', ['αντιο']]
  ];
  const custom = () => DB.store.read('phrases_custom', []);
  function all() {
    const n = myName(), nm = (S.childName || 'Δημήτρη').replace(/η$/, 'ης');
    return BASE.concat(custom().map(c => [c.id, c.en, c.gr, c.e || '💬', [norm(c.gr)]]))
      .map(p => ({ id: p[0], en: p[1].replace('{NAME}', n), gr: p[2].replace('{ΟΝΟΜΑ}', nm), e: p[3], k: p[4], custom: !BASE.includes(p) }));
  }
  const get = id => all().find(p => p.id === id);
  const prog = () => DB.store.read('phr', {});
  function mark(id, ok) { const g = prog(), x = g[id] || (g[id] = { n: 0, ok: 0 }); x.n++; if (ok) x.ok++; x.last = DB.store.today(); DB.store.write('phr', g); }
  /* η επόμενη έκφραση για να μάθει: πρώτα όσες δεν έχει πει σωστά, με τη σειρά */
  function next() { const g = prog(), l = all(); return l.find(p => !g[p.id]) || l.filter(p => (g[p.id].ok || 0) < 2)[0] || pick(l); }

  /* «Πώς λέμε … στα αγγλικά;» – επιστρέφει απάντηση ή null */
  function lookup(text) {
    const t = norm(text); if (!t) return null;
    const en = /αγγλικα|english|ινγκλις/.test(t);
    if (en) {
      let best = null, bs = 0;
      for (const p of all()) for (const k of p.k) { const nk = norm(k); if (nk && (' ' + t + ' ').includes(' ' + nk) && nk.length > bs) { bs = nk.length; best = p; } }
      if (best) return { text: `«${best.gr}» στα αγγλικά λέμε: {${best.en}} Πες το κι εσύ!`, action: 'THINK', practice: best.id, score: 9 };
    }
    if ((en && /μαθε μου|πεσ μου|μια εκφραση|μια φραση|κατι/.test(t)) || /μαθε μου (μια )?(εκφραση|φραση)/.test(t)) {
      const p = next(); return { text: `Νέα έκφραση! «${p.gr}» στα αγγλικά λέμε: {${p.en}} Πες το κι εσύ!`, action: 'HAPPY', practice: p.id, score: 9 };
    }
    return null;
  }

  /* έλεγχος: πόσο μοιάζει αυτό που άκουσε με την έκφραση */
  const EXP = s => String(s || '').toLowerCase().replace(/’/g, "'").replace(/\bi'm\b/g, 'i am').replace(/\blet's\b/g, 'let us').replace(/\bwhat's\b/g, 'what is').replace(/\bit's\b/g, 'it is').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  function lev(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function score(heard, en) {
    const target = EXP(en.split(myName()).join('')).split(' ').filter(Boolean);
    let best = 0;
    for (const alt of String(heard || '').split(' | ')) {
      const words = EXP(alt).split(' ').filter(Boolean); if (!words.length) continue;
      let hit = 0; for (const w of target) if (words.some(x => x === w || (w.length >= 4 && lev(x, w) <= 1) || (w.length >= 6 && lev(x, w) <= 2))) hit++;
      best = Math.max(best, hit / target.length);
    }
    return best;
  }

  /* ακούει το παιδί να λέει την έκφραση και απαντά – χρησιμοποιείται στη συζήτηση και στην αποστολή */
  async function hear(p, ui = {}) {
    if (!V().canListen) return { ok: true, s: 1, heard: '' };
    ui.onListen && ui.onListen(true); R().eyes('surprise'); R().setBubble('👂 Πες το στα αγγλικά…');
    let heard = ''; try { heard = await V().listen('en-US'); } catch (e) { heard = ''; }
    ui.onListen && ui.onListen(false); R().eyes('normal');
    const s = score(heard, p.en);
    return { ok: s >= .6, s, heard };
  }
  async function practiceVoice(id, alive = () => true) {
    const p = get(id); if (!p) return;
    for (let tries = 0; tries < 2; tries++) {
      if (!alive()) return;
      const r = await hear(p);
      if (!alive()) return;
      if (r.ok) { mark(p.id, true); V().sfx.right(); R().confetti(40, .5, .4); DB.progress.addStars(1, 'phrase'); DB.ui && DB.ui.flyStar && DB.ui.flyStar(document.querySelector('#micBtn')); const a = R().run('CHEER'); await Promise.all([R().say(pick(['Τέλεια! Σαν αληθινός Εγγλέζος!', 'Μπράβο! Το είπες σωστά!', '{Perfect!} Τέλεια προφορά!', '{Great job!} Το είπες πολύ ωραία!'])), a]); return; }
      mark(p.id, false);
      if (!r.heard) await R().say(tries ? 'Δεν σε άκουσα. Θα το ξαναπούμε άλλη φορά!' : `Δεν σε άκουσα καλά. Πες το πιο δυνατά: {${p.en}}`);
      else if (r.s >= .3) await R().say(tries ? `Σχεδόν! Είναι: {${p.en}} Θα το ξαναπούμε!` : `Σχεδόν! Άκου ξανά: {${p.en}} Πες το πάλι!`);
      else await R().say(tries ? `Καλή προσπάθεια! Είναι: {${p.en}}` : `Χμ, όχι ακριβώς. Άκου προσεκτικά: {${p.en}} Τώρα εσύ!`);
      if (!r.heard && tries) return;
    }
  }

  /* κάρτα για την αποστολή (πλανήτης English) */
  function card(area, alive) {
    return new Promise(resolve => {
      const p = next(), g = prog()[p.id];
      area.innerHTML = `<div class="learnCard phr"><div class="chip">${g ? 'Επανάληψη έκφρασης' : 'Νέα έκφραση!'}</div><div class="prompt"><span class="emo">${p.e}</span></div>
        <div class="en big">${esc(p.en)}</div><div class="gr">${esc(p.gr)}</div>
        <div class="row center"><button class="ghost" data-a="hear">🔊 Άκου</button><button class="go" data-a="say">${V().canListen ? '🎤 Πες το!' : '✓ Το είπα!'}</button></div>
        <div class="phrMsg note"></div><button class="next" data-a="next" hidden>Συνέχεια ➜</button></div>`;
      let busy = false, first = true, done = false;
      const el = area.firstChild, msg = el.querySelector('.phrMsg'), say = el.querySelector('[data-a="say"]');
      el.onclick = async e => {
        const b = e.target.closest('[data-a]'); if (!b || busy || !alive()) return;
        if (b.dataset.a === 'hear') { V().stop(); V().speak(`{${p.en}}`); return; }
        if (b.dataset.a === 'next') { V().stop(); resolve({ first: done && first ? 2 : 1 }); return; }
        busy = true; V().stop();
        say.textContent = '👂 Σε ακούω…'; say.classList.add('listening');
        const r = await hear(p, {});
        say.classList.remove('listening'); say.textContent = '🎤 Ξανά!';
        if (!alive()) return resolve(null);
        mark(p.id, r.ok);
        if (r.ok) { done = true; msg.textContent = r.heard ? `Άκουσα: «${r.heard.split(' | ')[0]}» ✓` : ''; V().sfx.right(); R().confetti(40, .5, .4); await R().say(pick(['Τέλεια! Σαν αληθινός Εγγλέζος!', '{Great job!} Το είπες σωστά!', 'Μπράβο! Τέλεια προφορά!'])); }
        else { first = false; msg.textContent = r.heard ? `Άκουσα: «${r.heard.split(' | ')[0]}»` : 'Δεν άκουσα καλά.'; await R().say(r.s >= .3 ? `Σχεδόν! Άκου ξανά: {${p.en}}` : `Άκου προσεκτικά: {${p.en}} Τώρα εσύ!`); }
        el.querySelector('[data-a="next"]').hidden = !(done || !first); busy = false;
      };
      R().say(`${g ? 'Θυμάσαι;' : 'Νέα έκφραση!'} «${p.gr}» στα αγγλικά λέμε: {${p.en}} {${p.en}} Πες το κι εσύ!`, { chat: false });
    });
  }

  /* λίστα για τον γονέα (Τετράδιο) */
  function parentHtml() {
    const g = prog();
    return all().map(p => { const x = g[p.id]; return `<div class="mem phrRow"><b>${p.e} ${esc(p.en)}</b><span>${esc(p.gr)}${x ? ` · ${x.ok ? '✓'.repeat(Math.min(3, x.ok)) : '…'} (${x.ok}/${x.n})` : ''}</span>${p.custom ? `<button class="ghost sm" data-phdel="${esc(p.id)}">Διαγραφή</button>` : ''}</div>`; }).join('');
  }
  function addCustom(en, gr) { const c = custom(); c.push({ id: 'c' + Date.now(), en: en.trim(), gr: gr.trim(), e: '💬' }); DB.store.write('phrases_custom', c); }
  function delCustom(id) { DB.store.write('phrases_custom', custom().filter(c => c.id !== id)); }
  const learned = () => { const g = prog(); return all().filter(p => g[p.id] && g[p.id].ok).map(p => p.en); };

  DB.phrases = { all, get, lookup, score, practiceVoice, card, parentHtml, addCustom, delCustom, learned, next, myName };
})();
