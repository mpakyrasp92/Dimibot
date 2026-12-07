/* DimiBot – Ζωγραφική: ελεύθερη ζωγραφιά, σελίδες για χρώμα (κουβαδάκι), αυτοκόλλητα, ουράνιο τόξο,
   πινακοθήκη (μένει μόνο στο tablet) και «Δείξ' το στον DimiBot».
   Επίσης: draw.task() για τις αποστολές και draw.trace() για γράψιμο γραμμάτων/αριθμών. */
window.DB = window.DB || {};
(function () {
  const $ = s => document.querySelector(s);
  const S = DB.settings, V = () => DB.voice, R = () => DB.robot;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CW = 1000, CH = 700;
  const COLORS = ['#111827', '#EF4444', '#F97316', '#FFD200', '#22C55E', '#06B6D4', '#1D4ED8', '#8B5CF6', '#EC4899', '#8B5A2B', '#9CA3AF', '#FFFFFF'];
  const CNAME = { '#111827': 'μαύρο', '#EF4444': 'κόκκινο', '#F97316': 'πορτοκαλί', '#FFD200': 'κίτρινο', '#22C55E': 'πράσινο', '#06B6D4': 'γαλάζιο', '#1D4ED8': 'μπλε', '#8B5CF6': 'μωβ', '#EC4899': 'ροζ', '#8B5A2B': 'καφέ', '#9CA3AF': 'γκρι', '#FFFFFF': 'άσπρο' };
  const STICKERS = ['⭐', '🏀', '❤️', '🌈', '☀️', '🌙', '🐱', '🐶', '🦖', '🚀', '🌸', '🦋', '🍦', '🤖', '👑', '🎈', '🏆', '⚽'];
  const SIZES = [10, 24, 46];
  const IDEAS = () => {
    const n = S.childName || 'Δημήτρη';
    return ['Ζωγράφισε τον εαυτό σου να καρφώνει την μπάλα!', 'Ζωγράφισε τον DimiBot με ένα αστείο καπέλο!', 'Ζωγράφισε μια γατούλα που παίζει μπάσκετ!', 'Ζωγράφισε ένα σπίτι πάνω στο φεγγάρι!', 'Ζωγράφισε εσένα και τον κολλητό σου φίλο!', 'Ζωγράφισε έναν δεινόσαυρο που φοράει κίτρινη φανέλα!', 'Ζωγράφισε το αγαπημένο σου φαγητό!', 'Ζωγράφισε ένα ουράνιο τόξο με όλα τα χρώματα!', 'Ζωγράφισε έναν υπερήρωα που τον έφτιαξες εσύ!', 'Ζωγράφισε το γήπεδο με πολύ κόσμο!', 'Ζωγράφισε ένα ψάρι με ρίγες!', 'Ζωγράφισε ένα σκυλάκι που χορεύει!', `Ζωγράφισε τι θα ήθελες να κάνουμε μαζί, ${n}!`, 'Ζωγράφισε έναν πύραυλο που πάει στον Άρη!', 'Ζωγράφισε ένα δέντρο με μήλα!'];
  };

  /* ---------- σελίδες για χρώμα (γραμμές σε 1000×700) ---------- */
  function L(c) { c.lineWidth = 7; c.strokeStyle = '#1F2937'; c.lineJoin = 'round'; c.lineCap = 'round'; }
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); };
  const rect = (c, x, y, w, h, r = 0) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.stroke(); };
  const poly = (c, pts, close = true) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); c.stroke(); };
  const PAGES = {
    robot: { n: 'Ρομπότ', e: '🤖', f: c => { L(c); circ(c, 500, 70, 18); poly(c, [[500, 88], [500, 130]], false); rect(c, 380, 130, 240, 170, 50); rect(c, 415, 170, 170, 90, 40); circ(c, 465, 215, 22); circ(c, 535, 215, 22); rect(c, 400, 310, 200, 200, 40); circ(c, 500, 400, 40); rect(c, 300, 330, 80, 150, 35); rect(c, 620, 330, 80, 150, 35); rect(c, 420, 520, 60, 110, 25); rect(c, 520, 520, 60, 110, 25); rect(c, 395, 625, 100, 45, 20); rect(c, 505, 625, 100, 45, 20); } },
    ball: { n: 'Μπάσκετ', e: '🏀', f: c => { L(c); rect(c, 560, 60, 330, 220, 10); rect(c, 670, 150, 110, 90); c.beginPath(); c.ellipse(725, 280, 90, 22, 0, 0, Math.PI * 2); c.stroke(); poly(c, [[640, 285], [670, 380], [780, 380], [810, 285]], false); poly(c, [[690, 300], [700, 380]], false); poly(c, [[760, 300], [750, 380]], false); poly(c, [[655, 330], [795, 330]], false); poly(c, [[725, 380], [725, 690]], false); circ(c, 280, 460, 170); poly(c, [[110, 460], [450, 460]], false); poly(c, [[280, 290], [280, 630]], false); c.beginPath(); c.arc(80, 460, 170, -1.05, 1.05); c.stroke(); c.beginPath(); c.arc(480, 460, 170, Math.PI - 1.05, Math.PI + 1.05); c.stroke(); } },
    cat: { n: 'Γατούλα', e: '🐱', f: c => { L(c); circ(c, 430, 250, 130); poly(c, [[330, 170], [320, 50], [410, 125]]); poly(c, [[530, 170], [540, 50], [450, 125]]); circ(c, 385, 230, 22); circ(c, 475, 230, 22); poly(c, [[415, 285], [445, 285], [430, 305]]); poly(c, [[300, 290], [380, 300]], false); poly(c, [[300, 320], [380, 310]], false); poly(c, [[560, 290], [480, 300]], false); poly(c, [[560, 320], [480, 310]], false); c.beginPath(); c.ellipse(470, 520, 190, 140, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(650, 540); c.bezierCurveTo(800, 520, 820, 380, 740, 330); c.stroke(); rect(c, 360, 610, 70, 60, 25); rect(c, 520, 610, 70, 60, 25); } },
    house: { n: 'Σπιτάκι', e: '🏠', f: c => { L(c); rect(c, 230, 330, 380, 330); poly(c, [[190, 340], [420, 130], [650, 340]]); rect(c, 380, 490, 90, 170, 10); rect(c, 270, 400, 80, 80); poly(c, [[310, 400], [310, 480]], false); poly(c, [[270, 440], [350, 440]], false); rect(c, 500, 400, 80, 80); circ(c, 830, 130, 70); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; poly(c, [[830 + Math.cos(a) * 95, 130 + Math.sin(a) * 95], [830 + Math.cos(a) * 135, 130 + Math.sin(a) * 135]], false); } rect(c, 790, 480, 50, 180); circ(c, 815, 410, 90); poly(c, [[20, 660], [980, 660]], false); } },
    rocket: { n: 'Πύραυλος', e: '🚀', f: c => { L(c); c.beginPath(); c.moveTo(500, 50); c.bezierCurveTo(620, 150, 600, 300, 590, 480); c.lineTo(410, 480); c.bezierCurveTo(400, 300, 380, 150, 500, 50); c.closePath(); c.stroke(); poly(c, [[430, 150], [570, 150]], false); circ(c, 500, 270, 50); poly(c, [[410, 380], [320, 520], [415, 480]]); poly(c, [[590, 380], [680, 520], [585, 480]]); poly(c, [[430, 480], [470, 640], [500, 560], [530, 640], [570, 480]]); [[150, 120], [820, 200], [200, 500], [850, 560], [760, 80]].forEach(([x, y]) => { poly(c, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 50; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })); }); } },
    fish: { n: 'Ψαράκι', e: '🐟', f: c => { L(c); c.beginPath(); c.ellipse(450, 350, 230, 140, 0, 0, Math.PI * 2); c.stroke(); poly(c, [[670, 350], [840, 230], [840, 470]]); circ(c, 330, 310, 30); c.beginPath(); c.arc(280, 380, 40, .3, 1.8); c.stroke(); poly(c, [[430, 215], [430, 485]], false); poly(c, [[530, 225], [530, 475]], false); poly(c, [[400, 215], [470, 120], [560, 225]], false); circ(c, 150, 200, 30); circ(c, 110, 110, 20); circ(c, 180, 60, 14); c.beginPath(); c.moveTo(0, 640); for (let x = 0; x <= 1000; x += 100) c.quadraticCurveTo(x + 50, 600, x + 100, 640); c.stroke(); } },
    flower: { n: 'Λουλούδι', e: '🌸', f: c => { L(c); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; c.beginPath(); c.ellipse(350 + Math.cos(a) * 95, 250 + Math.sin(a) * 95, 75, 45, a, 0, Math.PI * 2); c.stroke(); } circ(c, 350, 250, 60); poly(c, [[350, 345], [350, 680]], false); c.beginPath(); c.ellipse(280, 520, 70, 30, -.5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(420, 580, 70, 30, .5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(700, 250, 60, 90, .6, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(840, 250, 60, 90, -.6, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(720, 390, 45, 60, -.5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(820, 390, 45, 60, .5, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(770, 320, 22, 110, 0, 0, Math.PI * 2); c.stroke(); poly(c, [[760, 215], [720, 150]], false); poly(c, [[780, 215], [820, 150]], false); } },
    car: { n: 'Αυτοκίνητο', e: '🚗', f: c => { L(c); poly(c, [[120, 470], [120, 380], [260, 370], [350, 260], [640, 260], [740, 370], [880, 390], [880, 470]]); poly(c, [[380, 280], [370, 370], [480, 370], [480, 280]]); poly(c, [[510, 280], [510, 370], [700, 370], [620, 280]]); circ(c, 280, 480, 75); circ(c, 280, 480, 30); circ(c, 720, 480, 75); circ(c, 720, 480, 30); rect(c, 830, 400, 50, 30, 8); poly(c, [[0, 560], [1000, 560]], false); } }
  };

  /* ---------- κοινή μηχανή καμβά ---------- */
  function engine(box, o = {}) {
    box.innerHTML = '<canvas class="dPaint"></canvas><canvas class="dLines"></canvas>';
    const pc = box.children[0], lc = box.children[1];
    [pc, lc].forEach(c => { c.width = CW; c.height = CH; });
    const p = pc.getContext('2d', { willReadFrequently: true }), l = lc.getContext('2d', { willReadFrequently: true });
    const E = { pc, lc, p, l, color: o.color || '#EF4444', size: o.size || SIZES[1], tool: 'brush', sticker: '⭐', undo: [], strokes: 0, hue: 0, onStroke: null };
    E.clear = (keepLines) => { p.globalCompositeOperation = 'source-over'; p.fillStyle = '#fff'; p.fillRect(0, 0, CW, CH); if (!keepLines) l.clearRect(0, 0, CW, CH); };
    E.page = id => { E.clear(); if (PAGES[id]) PAGES[id].f(l); E.undo = []; E.strokes = 0; };
    E.snap = () => { E.undo.push(p.getImageData(0, 0, CW, CH)); if (E.undo.length > 12) E.undo.shift(); };
    E.back = () => { const d = E.undo.pop(); if (d) p.putImageData(d, 0, 0); };
    E.image = (type = 'image/jpeg', q = .8, scale = 1) => { const c = document.createElement('canvas'); c.width = CW * scale; c.height = CH * scale; const x = c.getContext('2d'); x.drawImage(pc, 0, 0, c.width, c.height); x.drawImage(lc, 0, 0, c.width, c.height); return c.toDataURL(type, q); };
    E.load = src => new Promise(res => { const im = new Image(); im.onload = () => { E.clear(); p.drawImage(im, 0, 0, CW, CH); res(); }; im.onerror = res; im.src = src; });
    E.clear();
    const pos = e => { const r = pc.getBoundingClientRect(); return { x: (e.clientX - r.left) * CW / r.width, y: (e.clientY - r.top) * CH / r.height }; };
    let last = null, active = false;
    function dot(a, b) {
      p.globalCompositeOperation = 'source-over'; p.lineCap = 'round'; p.lineJoin = 'round'; p.lineWidth = E.size;
      if (E.tool === 'rainbow') { E.hue = (E.hue + 4) % 360; p.strokeStyle = `hsl(${E.hue},90%,55%)`; }
      else p.strokeStyle = E.tool === 'eraser' ? '#fff' : E.color;
      p.beginPath(); p.moveTo(a.x, a.y); p.lineTo(b.x, b.y); p.stroke();
      if (o.ink) { o.ink.lineCap = 'round'; o.ink.lineWidth = E.size; o.ink.strokeStyle = '#000'; o.ink.beginPath(); o.ink.moveTo(a.x, a.y); o.ink.lineTo(b.x, b.y); o.ink.stroke(); }
    }
    pc.addEventListener('pointerdown', e => {
      e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (x) {}
      const q = pos(e);
      if (E.tool === 'fill') { E.snap(); fill(q.x | 0, q.y | 0, E.color); V().sfx.pop(); E.strokes++; E.onStroke && E.onStroke(); return; }
      if (E.tool === 'sticker') { E.snap(); p.font = `${E.size * 3 + 30}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(E.sticker, q.x, q.y); V().sfx.pop(); E.strokes++; E.onStroke && E.onStroke(); return; }
      E.snap(); active = true; last = q; dot(q, { x: q.x + .1, y: q.y + .1 });
    });
    pc.addEventListener('pointermove', e => { if (!active) return; const q = pos(e); dot(last, q); last = q; });
    const end = () => { if (active) { active = false; E.strokes++; E.onStroke && E.onStroke(); } };
    pc.addEventListener('pointerup', end); pc.addEventListener('pointercancel', end);
    /* κουβαδάκι: γεμίζει την περιοχή μέχρι τις γραμμές της σελίδας ή μέχρι άλλο χρώμα */
    function fill(x, y, hex) {
      if (x < 0 || y < 0 || x >= CW || y >= CH) return;
      const img = p.getImageData(0, 0, CW, CH), d = img.data, ln = l.getImageData(0, 0, CW, CH).data;
      const n = parseInt(hex.slice(1), 16), fr = n >> 16 & 255, fg = n >> 8 & 255, fb = n & 255;
      const i0 = (y * CW + x) * 4, tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
      if (Math.abs(tr - fr) + Math.abs(tg - fg) + Math.abs(tb - fb) < 10) return;
      const ok = i => ln[i + 3] < 90 && Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) < 90;
      const seen = new Uint8Array(CW * CH), st = [x, y];
      while (st.length) {
        const yy = st.pop(), xx = st.pop();
        let lx = xx; while (lx >= 0 && !seen[yy * CW + lx] && ok((yy * CW + lx) * 4)) lx--;
        lx++;
        let rx = xx; while (rx < CW && !seen[yy * CW + rx] && ok((yy * CW + rx) * 4)) rx++;
        for (let k = lx; k < rx; k++) {
          const j = yy * CW + k, i = j * 4; seen[j] = 1; d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
          if (yy > 0 && !seen[j - CW] && ok(i - CW * 4)) st.push(k, yy - 1);
          if (yy < CH - 1 && !seen[j + CW] && ok(i + CW * 4)) st.push(k, yy + 1);
        }
      }
      p.putImageData(img, 0, 0);
    }
    return E;
  }

  /* ---------- εργαλειοθήκη ---------- */
  function toolbar(E, o = {}) {
    const tools = [['brush', '🖌️', 'Πινέλο'], ['rainbow', '🌈', 'Ουράνιο τόξο'], ['fill', '🪣', 'Κουβαδάκι'], ['sticker', '⭐', 'Αυτοκόλλητα'], ['eraser', '🧽', 'Σβήστρα']];
    return `<div class="dTools">
      <div class="dTl">${tools.map(([k, e, n]) => `<button class="dT${E.tool === k ? ' on' : ''}" data-tool="${k}" aria-label="${n}"><span class="emo">${e}</span></button>`).join('')}
        <button class="dT" data-act="undo" aria-label="Πίσω"><span class="emo">↩️</span></button>${o.noClear ? '' : '<button class="dT" data-act="clear" aria-label="Καθάρισε"><span class="emo">🗑️</span></button>'}</div>
      <div class="dSz">${SIZES.map((s, i) => `<button class="dS${E.size === s ? ' on' : ''}" data-size="${s}" aria-label="Μέγεθος"><i style="width:${8 + i * 9}px;height:${8 + i * 9}px"></i></button>`).join('')}</div>
      <div class="dCol">${COLORS.map(c => `<button class="dC${E.color === c ? ' on' : ''}" data-color="${c}" style="--c:${c}" aria-label="${CNAME[c]}"></button>`).join('')}</div>
      <div class="dStk" hidden>${STICKERS.map(s => `<button class="dK" data-st="${s}"><span class="emo">${s}</span></button>`).join('')}</div>
    </div>`;
  }
  function bindTools(root, E) {
    root.querySelector('.dTools').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; V().sfx.tap();
      if (b.dataset.tool) { E.tool = b.dataset.tool; root.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x === b)); root.querySelector('.dStk').hidden = E.tool !== 'sticker'; }
      if (b.dataset.size) { E.size = +b.dataset.size; root.querySelectorAll('[data-size]').forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.color) { E.color = b.dataset.color; if (E.tool === 'eraser' || E.tool === 'sticker' || E.tool === 'rainbow') { E.tool = 'brush'; root.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === 'brush')); root.querySelector('.dStk').hidden = true; } root.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.st) { E.sticker = b.dataset.st; root.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.act === 'undo') E.back();
      if (b.dataset.act === 'clear') { E.snap(); E.clear(true); }
    });
  }

  /* ---------- ο DimiBot κοιτάζει τη ζωγραφιά ---------- */
  function colorsUsed(E) {
    const d = E.p.getImageData(0, 0, CW, CH).data, cnt = {};
    for (let i = 0; i < d.length; i += 4 * 97) {
      const r = d[i], g = d[i + 1], b = d[i + 2]; if (r > 235 && g > 235 && b > 235) continue;
      let best = null, bd = 1e9; for (const c of COLORS) { const n = parseInt(c.slice(1), 16), dd = Math.abs((n >> 16 & 255) - r) + Math.abs((n >> 8 & 255) - g) + Math.abs((n & 255) - b); if (dd < bd) { bd = dd; best = c; } }
      cnt[best] = (cnt[best] || 0) + 1;
    }
    return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).map(c => CNAME[c]).filter(n => n !== 'άσπρο');
  }
  async function showBot(E, what) {
    R().eyes('focus'); R().setBubble('Για να δω…');
    const cols = colorsUsed(E);
    let text = '', action = 'HAPPY';
    if (false) { // η κάμερα/όραση AI αφαιρέθηκε
      try {
        const r = await DB.ai.see(E.image('image/jpeg', .7, .6).split(',')[1], `Αυτή είναι μια ζωγραφιά που μόλις έκανε ένα παιδί 5,5 ετών${what ? ` (θέμα: «${what}»)` : ''}. Πες με ενθουσιασμό τι βλέπεις (αν δεν είσαι σίγουρος, μάντεψε με χιούμορ ή ρώτα τι είναι), ένα συγκεκριμένο κομπλιμέντο για τα χρώματα ή τις λεπτομέρειες, και μία μικρή ιδέα για κάτι που θα μπορούσε να προσθέσει. Το πολύ 3 σύντομες προτάσεις.`);
        text = r.text; action = r.action || 'HAPPY';
      } catch (e) {}
    }
    if (!text) {
      const c = cols.slice(0, 2);
      text = pick([
        c.length ? `Ουάου! Μου αρέσει πολύ το ${c[0]}${c[1] ? ' με το ' + c[1] : ''}! Είσαι αληθινός καλλιτέχνης!` : 'Ουάου, τι ωραία ζωγραφιά!',
        `Τι ζωγραφιά! Τη βάζω στην πινακοθήκη των πρωταθλητών! ${c.length > 3 ? 'Και έβαλες τόσα πολλά χρώματα!' : 'Θες να προσθέσεις κι άλλο χρώμα;'}`,
        `Μπράβο! Πες μου, τι ζωγράφισες; ${c[0] ? 'Το ' + c[0] + ' είναι φανταστικό!' : ''}`
      ]);
    }
    R().eyes('normal');
    const a = R().run(action); await Promise.all([R().say(text, { chat: true }), a]);
  }

  /* ---------- πινακοθήκη (μόνο στο tablet) ---------- */
  const gal = () => DB.store.read('gallery', []);
  function saveGal(E) {
    const g = gal(); g.unshift({ d: DB.store.today(), img: E.image('image/jpeg', .72, .5) });
    while (g.length) { try { DB.store.write('gallery', g.slice(0, 12)); break; } catch (e) { g.pop(); } }
  }

  /* ---------- ελεύθερη ζωγραφική (καρτέλα Παιχνίδια) ---------- */
  let E = null, theme = '';
  function open(el) {
    el.innerHTML = `<div class="draw">
      <div class="dTop"><button class="ghost sm" data-d="blank">📄 Λευκή</button><button class="ghost sm" data-d="pages">🖍️ Για χρώμα</button><button class="ghost sm" data-d="idea">💡 Ιδέα</button><button class="ghost sm" data-d="gallery">🖼️ Πινακοθήκη</button></div>
      <div class="dPages" hidden>${Object.keys(PAGES).map(k => `<button class="dPg" data-pg="${k}"><span class="emo">${PAGES[k].e}</span>${PAGES[k].n}</button>`).join('')}</div>
      <div class="dGal" hidden></div>
      <div class="dTheme" hidden></div>
      <div class="dMain"><div class="dBox"></div><div class="dSide"></div></div>
      <div class="row center"><button class="ghost" data-d="save">💾 Κράτα τη</button><button class="go" data-d="show">🤖 Δείξ' τη στον DimiBot</button></div></div>`;
    const box = el.querySelector('.dBox');
    E = engine(box);
    el.querySelector('.dSide').innerHTML = toolbar(E); bindTools(el, E);
    const panes = ['.dPages', '.dGal'];
    const only = s => panes.forEach(x => { el.querySelector(x).hidden = x !== s ? true : !el.querySelector(x).hidden; });
    el.querySelector('.dTop').onclick = async e => {
      const b = e.target.closest('[data-d]'); if (!b) return; V().sfx.tap();
      const d = b.dataset.d;
      if (d === 'blank') { E.snap(); E.clear(); theme = ''; el.querySelector('.dTheme').hidden = true; only(''); }
      if (d === 'pages') only('.dPages');
      if (d === 'gallery') { drawGal(el); only('.dGal'); }
      if (d === 'idea') { theme = pick(IDEAS()); const t = el.querySelector('.dTheme'); t.hidden = false; t.textContent = '💡 ' + theme; only(''); R().say(theme); }
    };
    el.querySelector('.dPages').onclick = e => { const b = e.target.closest('[data-pg]'); if (!b) return; E.page(b.dataset.pg); theme = PAGES[b.dataset.pg].n; el.querySelector('.dPages').hidden = true; E.tool = 'fill'; el.querySelectorAll('[data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === 'fill')); R().say('Διάλεξε χρώμα και πάτα μέσα στα κουτάκια με το κουβαδάκι!'); };
    el.querySelector('.row').onclick = e => {
      const b = e.target.closest('[data-d]'); if (!b || DB.app.busy) return;
      if (b.dataset.d === 'save') { saveGal(E); V().sfx.coin(); R().confetti(40); R().say('Τη φύλαξα στην πινακοθήκη σου!'); if (capped()) { DB.progress.addStars(1, 'draw'); DB.ui.flyStar(b); } }
      if (b.dataset.d === 'show') DB.app.run(() => showBot(E, theme));
    };
  }
  function capped() { const k = 'draw_' + DB.store.today(), n = DB.store.read(k, 0); if (n >= 3) return false; DB.store.write(k, n + 1); return true; }
  function drawGal(el) {
    const g = gal(), box = el.querySelector('.dGal');
    box.innerHTML = g.length ? g.map((x, i) => `<div class="dGi"><img src="${x.img}" alt=""><div><button class="ghost sm" data-o="${i}">✏️</button><button class="ghost sm" data-x="${i}">🗑️</button></div></div>`).join('') : '<p class="note">Δεν έχεις κρατήσει ζωγραφιές ακόμα. Πάτα «💾 Κράτα τη».</p>';
    box.onclick = async e => {
      const o = e.target.closest('[data-o]'), x = e.target.closest('[data-x]');
      if (o) { await E.load(g[+o.dataset.o].img); box.hidden = true; }
      if (x) { g.splice(+x.dataset.x, 1); DB.store.write('gallery', g); drawGal(el); }
    };
  }

  /* ---------- ζωγραφική μέσα στην αποστολή ---------- */
  const TASKS = [
    { t: 'Χρωμάτισε το ρομπότ με όποια χρώματα θες!', pg: 'robot' }, { t: 'Χρωμάτισε την μπάλα πορτοκαλί και το ταμπλό με τα χρώματα της ομάδας!', pg: 'ball' },
    { t: 'Χρωμάτισε τη γατούλα!', pg: 'cat' }, { t: 'Χρωμάτισε το σπιτάκι και τον ήλιο!', pg: 'house' }, { t: 'Χρωμάτισε τον πύραυλο και τα αστέρια!', pg: 'rocket' },
    { t: 'Χρωμάτισε το ψαράκι με ρίγες!', pg: 'fish' }, { t: 'Χρωμάτισε το λουλούδι και την πεταλούδα!', pg: 'flower' }, { t: 'Χρωμάτισε το αυτοκίνητο!', pg: 'car' },
    { t: 'Ζωγράφισε έναν μεγάλο κίτρινο ήλιο!' }, { t: 'Ζωγράφισε τρεις μπάλες του μπάσκετ!' }, { t: 'Ζωγράφισε τον εαυτό σου με τη φανέλα της ομάδας!' }, { t: 'Ζωγράφισε ένα ουράνιο τόξο!' },
    { t: 'Ζωγράφισε έναν κύκλο, ένα τετράγωνο και ένα τρίγωνο!' }, { t: 'Ζωγράφισε το αγαπημένο σου ζωάκι!' }, { t: 'Ζωγράφισε ένα δέντρο με πέντε μήλα!' }
  ];
  function task(area, alive, idx) {
    const T = TASKS[(idx == null ? rnd(TASKS.length) : idx) % TASKS.length];
    return new Promise(resolve => {
      area.innerHTML = `<div class="draw task"><div class="dTheme">🎨 ${esc(T.t)}</div><div class="dMain"><div class="dBox"></div><div class="dSide"></div></div>
        <button class="go" data-done disabled>✓ Τελείωσα!</button></div>`;
      const el = area.firstChild, Et = engine(el.querySelector('.dBox'), { color: T.pg ? '#FFD200' : '#1D4ED8' });
      if (T.pg) { Et.page(T.pg); Et.tool = 'fill'; }
      el.querySelector('.dSide').innerHTML = toolbar(Et); bindTools(el, Et);
      const btn = el.querySelector('[data-done]');
      Et.onStroke = () => { if (Et.strokes >= (T.pg ? 3 : 4)) btn.disabled = false; };
      btn.onclick = async () => {
        if (!alive()) return; btn.disabled = true;
        saveGal(Et); await showBot(Et, T.t);
        if (alive()) resolve({ first: 2, hits: 1 });
      };
      R().say(T.t + (T.pg ? ' Με το κουβαδάκι πατάς μέσα και γεμίζει χρώμα!' : ''));
      const iv = setInterval(() => { if (!alive()) { clearInterval(iv); resolve(null); } }, 500);
      btn.addEventListener('click', () => clearInterval(iv));
    });
  }

  /* ---------- γράψε το γράμμα / τον αριθμό (ιχνηλάτηση) ---------- */
  function trace(area, alive, glyph, o = {}) {
    return new Promise(resolve => {
      area.innerHTML = `<div class="draw trace"><div class="dTheme">✍️ Γράψε ${o.label || 'το'} <b>${esc(glyph)}</b> πάνω στο γκρι!</div>
        <div class="tBar"><i></i></div><div class="dMain"><div class="dBox"></div></div>
        <div class="row center"><button class="ghost" data-t="again">↺ Ξανά</button><button class="go" data-t="done" disabled>✓ Έτοιμο!</button></div></div>`;
      const el = area.firstChild;
      // κρυφός καμβάς με το «μελάνι» για να μετράμε πόσο καλύφθηκε το γράμμα
      const ink = document.createElement('canvas'); ink.width = CW; ink.height = CH; const ix = ink.getContext('2d', { willReadFrequently: true });
      const Et = engine(el.querySelector('.dBox'), { color: pick(['#EF4444', '#1D4ED8', '#22C55E', '#8B5CF6', '#F97316']), size: 54, ink: ix });
      // το γράμμα: γκρι γέμισμα, με διακεκομμένο περίγραμμα
      const font = `900 ${o.font || 560}px Nunito, Manrope, sans-serif`;
      Et.p.font = font; Et.p.textAlign = 'center'; Et.p.textBaseline = 'middle'; Et.p.fillStyle = '#E3E8F2'; Et.p.fillText(glyph, CW / 2, CH / 2 + 20);
      Et.l.font = font; Et.l.textAlign = 'center'; Et.l.textBaseline = 'middle'; Et.l.setLineDash([16, 14]); Et.l.lineWidth = 5; Et.l.strokeStyle = '#94A3B8'; Et.l.strokeText(glyph, CW / 2, CH / 2 + 20);
      const base = Et.p.getImageData(0, 0, CW, CH);
      // σημεία-στόχοι μέσα στο γράμμα
      const m = document.createElement('canvas'); m.width = CW; m.height = CH; const mx = m.getContext('2d', { willReadFrequently: true });
      mx.font = font; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.fillText(glyph, CW / 2, CH / 2 + 20);
      const md = mx.getImageData(0, 0, CW, CH).data, pts = [], outPts = [];
      for (let y = 6; y < CH; y += 14) for (let x = 6; x < CW; x += 14) { (md[(y * CW + x) * 4 + 3] > 128 ? pts : outPts).push(y * CW + x); }
      const bar = el.querySelector('.tBar i'), done = el.querySelector('[data-t="done"]');
      let fin = false, warned = false;
      function check() {
        const d = ix.getImageData(0, 0, CW, CH).data;
        let c = 0; for (const j of pts) if (d[j * 4 + 3] > 0) c++;
        let out = 0; for (const j of outPts) if (d[j * 4 + 3] > 0) out++;
        const cov = c / pts.length;
        bar.style.width = Math.round(Math.min(1, cov / .55) * 100) + '%';
        if (out > c * .9 && out > 25 && !warned) { warned = true; R().say('Προσπάθησε να μένεις πάνω στο γκρι γράμμα!'); }
        if (cov >= .35) done.disabled = false;
        if (cov >= .55 && !fin) win(cov);
      }
      async function win() {
        if (fin || !alive()) return; fin = true; V().sfx.right(); R().confetti(60, .5, .4); bar.style.width = '100%';
        await R().say(pick(['Τέλειο γράψιμο!', 'Σαν δάσκαλος γράφεις!', 'Μπράβο! Πολύ ωραίο!']) + (o.say ? ' ' + o.say : ''), { chat: false });
        if (alive()) resolve({ first: 2, hits: 1 });
      }
      Et.onStroke = check;
      el.querySelector('[data-t="again"]').onclick = () => { Et.p.putImageData(base, 0, 0); ix.clearRect(0, 0, CW, CH); bar.style.width = '0%'; done.disabled = true; warned = false; };
      done.onclick = () => win();
      R().say(`Πάρε το δάχτυλό σου και γράψε ${o.label || 'το'} ${o.sayGlyph || glyph}, περνώντας πάνω από το γκρι!`);
      const iv = setInterval(() => { if (!alive()) { clearInterval(iv); if (!fin) resolve(null); } }, 500);
    });
  }

  DB.draw = { open, task, trace, PAGES, TASKS };
})();
