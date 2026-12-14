/* DimiBot – Ο κόσμος του Ρούντολφ: 4 παιχνίδια.
   🏀 Μπασκετμπολίστας (5 με 5 με ξωτικά εναντίον χιονανθρώπων) · 🏁 Αγώνας ταχύτητας · 💗 Φρόντισε τον Ρούντολφ · 🏃 Δρομέας στις στέγες */
window.DB = window.DB || {};
(function () {
  const V = () => DB.voice, R = () => DB.robot, S = DB.settings;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const em = (c, e, x, y, s, flip) => { c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.font = s + 'px "Noto Color Emoji","Apple Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 0, 0); c.restore(); };
  const ELVES = [{ name: 'Τζίνγκλ', n: 2, e: '🧝' }, { name: 'Μπέλλα', n: 3, e: '🧝‍♀️' }, { name: 'Σπίθας', n: 8, e: '🧝‍♂️' }, { name: 'Ζαχαρούλης', n: 11, e: '🧝' }];
  const SNOW = ['Παγωνάς', 'Καρότος', 'Χιονούλης', 'Κασκόλης', 'Παγάκης'].map((name, i) => ({ id: 'o' + i, name, n: [5, 9, 13, 21, 33][i], e: '⛄', col: '#3B82F6' }));

  function menu(body, alive, win) {
    body.innerHTML = `<div class="rdHead"><span class="emo">🦌</span><b>Ο κόσμος του Ρούντολφ</b></div><div class="xTiles">
      <button class="xTile" data-r="bb"><span class="emo">🏀</span><b>Ρούντολφ μπασκετμπολίστας</b></button>
      <button class="xTile" data-r="race"><span class="emo">🏁</span><b>Αγώνας ταχύτητας</b></button>
      <button class="xTile" data-r="care"><span class="emo">💗</span><b>Φρόντισε τον Ρούντολφ</b></button>
      <button class="xTile" data-r="run"><span class="emo">🏠</span><b>Δρομέας στις στέγες</b></button></div>`;
    body.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; V().sfx.tap(); ({ bb, race, care, run })[b.dataset.r](body, alive, win); };
    R().say('Ο κόσμος του Ρούντολφ! Μπάσκετ, αγώνας ταχύτητας, φροντίδα ή τρέξιμο στις στέγες;');
  }
  const back = (body, alive, win) => `<button class="ghost sm rdBack" data-rb>🦌 Ρούντολφ</button>`;
  function bindBack(body, alive, win) { const b = body.querySelector('[data-rb]'); if (b) b.onclick = e => { e.stopPropagation(); menu(body, alive, win); }; }

  /* ---------- 🏀 Ρούντολφ μπασκετμπολίστας: αγώνας 5 με 5 ---------- */
  async function bb(body, alive, win) {
    body.onclick = null;
    body.innerHTML = back() + '<div class="mArea free"></div>'; bindBack(body, alive, win);
    R().say('Ο Ρούντολφ και τα ξωτικά παίζουν μπάσκετ με τους χιονάνθρωπους! Ζήτα πάσα, κάνε ντρίπλα και κάρφωσε με τα κέρατα!');
    const me = { name: 'Ρούντολφ', n: 1, e: '🦌' };
    const r = await DB.live.play(body.querySelector('.mArea'), () => alive() && body.querySelector('.mArea'), { me, mates: ELVES, opps: SNOW, opp: { name: 'Χιονάνθρωποι', e: '⛄', col: '#3B82F6' }, poss: 5, lv: 1 });
    if (!r || !alive()) return;
    const ours = Math.max(r.ours, r.theirs + 2);
    body.innerHTML = back() + `<div class="again"><span class="emo">🏆</span><h2>Ρούντολφ ${ours} – ${r.theirs} Χιονάνθρωποι</h2><p>${r.made} καλάθια, ${r.steals} κλεψίματα!</p><button class="go big" data-again>🔁 Ρεβάνς!</button></div>`;
    bindBack(body, alive, win); body.querySelector('[data-again]').onclick = () => bb(body, alive, win);
    win('Νίκη! Ο Ρούντολφ κάρφωσε σαν αληθινός πρωταθλητής! Οι χιονάνθρωποι έλιωσαν από τη ζήλια!', 4 + r.made);
  }

  /* ---------- 🏁 Αγώνας ταχύτητας ταράνδων ---------- */
  function race(body, alive, win) {
    body.onclick = null;
    body.innerHTML = back() + `<p class="note">Πάτα γρήγορα το «ΤΡΕΞΕ!» και πήδα πάνω από τα χιόνια! Τα καρότα δίνουν τούρμπο!</p><canvas class="flyC rc"></canvas>
      <div class="rcBtns"><button class="go big rcJump" data-j>⬆️ ΠΗΔΑ</button><button class="go big rcRun" data-g>🏁 Ξεκίνα!</button></div>`;
    bindBack(body, alive, win);
    const cv = body.querySelector('canvas'), c = cv.getContext('2d'), W = cv.width = 760, H = cv.height = 380, GOAL = 2400;
    const run = body.querySelector('[data-g]'), jump = body.querySelector('[data-j]');
    const L = [{ name: 'Ρούντολφ', e: '🦌', me: 1, nose: 1 }, { name: 'Ντάσερ', e: '🦌' }, { name: 'Κόμετ', e: '🦌' }, { name: 'Βίξεν', e: '🦌' }];
    let started = false, t0 = 0, last = 0, done = false;
    L.forEach((p, i) => Object.assign(p, { x: 0, v: 0, y: 0, vy: 0, lane: i, turbo: 0, fin: 0, base: [0, 118, 124, 112][i] }));
    const me = L[0]; let obs = [], carrots = [];
    for (let d = 300; d < GOAL - 100; d += 260 + Math.random() * 200) (Math.random() < .55 ? obs : carrots).push({ d, hit: false });
    const tap = () => { if (!started || done) return; me.v = Math.min(260, me.v + 34); V().tone(300 + me.v, .04, 'triangle', .05); };
    const doJump = () => { if (!started || done || me.y > 0) return; me.vy = 520; V().tone(700, .08, 'sine', .1); };
    run.onclick = () => {
      if (!started) { started = true; run.textContent = '👟 ΤΡΕΞΕ!'; V().tone(440, .2, 'sine', .15); setTimeout(() => V().tone(440, .2, 'sine', .15), 500); setTimeout(() => V().tone(880, .4, 'sine', .18), 1000); R().say('Έτοιμοι… πάμε!'); t0 = performance.now() + 1000; last = t0; requestAnimationFrame(loop); return; }
      tap();
    };
    jump.onclick = doJump; cv.onpointerdown = tap;
    function loop(now) {
      if (!alive() || !document.body.contains(cv)) return;
      const dt = Math.max(0, Math.min(.04, (now - last) / 1000)); last = now;
      if (started && now > t0) {
        me.v = Math.max(60, me.v - 90 * dt); if (me.turbo > 0) { me.turbo -= dt; }
        L.forEach(p => {
          if (!p.me) { const lead = me.x - p.x; p.v = p.base + Math.sin(now / 700 + p.lane) * 18 + Math.max(-60, Math.min(110, lead * .25)); if (p.fin) p.v = 0; }
          if (!p.fin) p.x += (p.v + (p.turbo > 0 ? 140 : 0)) * dt;
          p.vy -= 1400 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0;
          if (!p.fin && p.x >= GOAL) { p.fin = L.filter(q => q.fin).length + 1; if (p.me) finish(); }
        });
        obs.forEach(o => { if (!o.hit && Math.abs(o.d - me.x) < 20 && me.y < 30) { o.hit = true; me.v *= .35; V().tone(160, .2, 'triangle', .12); flash = 'Ουπς! Πήδα!'; ft = 1; } });
        carrots.forEach(o => { if (!o.hit && Math.abs(o.d - me.x) < 26) { o.hit = true; me.turbo = 1.6; V().tone(1200, .2, 'sine', .12); flash = '🥕 ΤΟΥΡΜΠΟ!'; ft = 1; } });
      }
      // σχεδίαση: η κάμερα ακολουθεί τον Ρούντολφ
      const cam = me.x - 160, laneY = i => 110 + i * 68;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9BD3F5'); g.addColorStop(.25, '#DDF0FB'); g.addColorStop(.26, '#FFFFFF'); g.addColorStop(1, '#E3EEF7'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 8; i++) em(c, '🌲', ((i * 140 - cam * .4) % (W + 140) + W + 140) % (W + 140) - 70, 66, 50);
      L.forEach((p, i) => { c.fillStyle = i % 2 ? '#F2F7FC' : '#E8F1F9'; c.fillRect(0, laneY(i) - 30, W, 60); });
      const fx = GOAL - cam; if (fx < W + 40) { for (let y = 80; y < H - 40; y += 20) { c.fillStyle = (y / 20) % 2 ? '#111' : '#fff'; c.fillRect(fx, y, 14, 20); } }
      obs.forEach(o => { const x = o.d - cam; if (x > -40 && x < W + 40 && !o.hit) em(c, '🏔️', x, laneY(0) + 6, 34); });
      carrots.forEach(o => { const x = o.d - cam; if (x > -40 && x < W + 40 && !o.hit) em(c, '🥕', x, laneY(0) - 4, 30); });
      L.forEach((p, i) => { const x = p.x - cam + 0, y = laneY(i) - p.y - 8; em(c, p.e, x, y, p.me ? 56 : 46, true); if (p.nose) { c.fillStyle = '#FF2D2D'; c.shadowColor = '#f00'; c.shadowBlur = 14; c.beginPath(); c.arc(x + 20, y - 18, 6, 0, 7); c.fill(); c.shadowBlur = 0; }
        c.font = '800 13px Manrope,sans-serif'; c.fillStyle = p.me ? '#C1121F' : '#334'; c.textAlign = 'center'; c.fillText(p.name + (p.fin ? ' #' + p.fin : ''), x, laneY(i) + 26); if (p.turbo > 0) em(c, '💨', x - 40, y + 6, 28); });
      // πρόοδος
      c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(20, H - 18, W - 40, 8); L.forEach(p => { c.fillStyle = p.me ? '#C1121F' : '#64748B'; c.beginPath(); c.arc(20 + (W - 40) * Math.min(1, p.x / GOAL), H - 14, p.me ? 8 : 5, 0, 7); c.fill(); });
      if (ft > 0) { ft -= dt; c.globalAlpha = Math.min(1, ft * 2); c.font = '900 40px Manrope,sans-serif'; c.fillStyle = '#C1121F'; c.textAlign = 'center'; c.fillText(flash, W / 2, 50); c.globalAlpha = 1; }
      if (started && now < t0) { c.font = '900 90px Manrope,sans-serif'; c.fillStyle = '#C1121F'; c.textAlign = 'center'; c.fillText(String(Math.ceil((t0 - now) / 333)), W / 2, H / 2); }
      if (started && (!done || now - doneAt < 2500)) requestAnimationFrame(loop);
    }
    let flash = '', ft = 0, doneAt = 0;
    function finish() {
      done = true; doneAt = performance.now(); const place = me.fin;
      run.textContent = '🔁 Ξανά'; run.onclick = () => race(body, alive, win); jump.hidden = true;
      setTimeout(() => { if (!alive()) return; win(place === 1 ? 'Πρώτος ο Ρούντολφ! Χρυσό μετάλλιο! Η μύτη του λάμπει από χαρά!' : place === 2 ? 'Δεύτερος! Ασημένιο μετάλλιο! Την επόμενη φορά πάτα ακόμα πιο γρήγορα!' : 'Τερμάτισε! Σημασία έχει ότι έτρεξε με όλη του την καρδιά!', place === 1 ? 8 : 5); }, 800);
    }
    R().say('Αγώνας ταχύτητας! Πάτα πολύ γρήγορα το ΤΡΕΞΕ, και πήδα όταν βλέπεις χιόνι!');
    loop(performance.now());
  }

  /* ---------- 💗 Φρόντισε τον Ρούντολφ (ζωάκι που μεγαλώνει) ---------- */
  const PK = 'rudolph_pet';
  function pet() {
    const p = DB.store.read(PK, null) || { food: 70, clean: 70, fun: 70, sleep: 70, xp: 0, t: Date.now(), wear: [] };
    const h = (Date.now() - p.t) / 3600000; // πέφτουν αργά με τον χρόνο (όχι κάτω από 15)
    ['food', 'clean', 'fun', 'sleep'].forEach((k, i) => { p[k] = Math.max(15, p[k] - h * [6, 4, 7, 3][i]); });
    p.t = Date.now(); return p;
  }
  function care(body, alive, win) {
    body.onclick = null;
    const p = pet();
    const ACC = [['🎩', 'hat', 'Καπέλο'], ['🧣', 'scarf', 'Κασκόλ'], ['🕶️', 'glasses', 'Γυαλιά'], ['🎀', 'bow', 'Φιόγκος'], ['🔔', 'bell', 'Κουδουνάκι'], ['👑', 'crown', 'Στέμμα']];
    const lvl = () => 1 + Math.floor(p.xp / 40);
    const draw = (anim, fx) => {
      const mood = Math.min(p.food, p.clean, p.fun, p.sleep), face = mood > 60 ? '😄' : mood > 35 ? '🙂' : '🥺';
      body.innerHTML = back() + `<div class="pet">
        <div class="petTop"><b>Ρούντολφ · Επίπεδο ${lvl()}</b><span>${face}</span></div>
        <div class="petStats">${[['🥕', 'food', 'Φαγητό'], ['🛁', 'clean', 'Καθαριότητα'], ['⚽', 'fun', 'Παιχνίδι'], ['😴', 'sleep', 'Ύπνος']].map(([e, k, n]) => `<div><span class="emo">${e}</span><i><u style="width:${Math.round(p[k])}%;background:${p[k] > 50 ? '#4ADE80' : p[k] > 30 ? '#FFD200' : '#F87171'}"></u></i></div>`).join('')}</div>
        <div class="petStage ${anim || ''}"><div class="petDeer" style="font-size:${110 + Math.min(5, lvl()) * 12}px"><span class="emo">🦌</span><i class="petNose"></i>${p.wear.map(w => `<span class="emo acc acc-${w}">${ACC.find(a => a[1] === w)[0]}</span>`).join('')}</div>${fx || ''}</div>
        <div class="petBtns"><button class="go" data-p="food">🥕 Τάισε</button><button class="go" data-p="clean">🛁 Μπάνιο</button><button class="go" data-p="fun">⚽ Παίξε</button><button class="go" data-p="sleep">😴 Νάνι</button></div>
        <div class="petAcc">${ACC.map(a => `<button class="${p.wear.includes(a[1]) ? 'on' : ''}" data-w="${a[1]}" title="${a[2]}"><span class="emo">${a[0]}</span></button>`).join('')}</div></div>`;
      bindBack(body, alive, win);
    };
    const save = () => DB.store.write(PK, p);
    draw();
    body.onclick = async e => {
      const w = e.target.closest('[data-w]'); if (w) { const k = w.dataset.w, i = p.wear.indexOf(k); if (i >= 0) p.wear.splice(i, 1); else p.wear.push(k); save(); V().tone(900, .1, 'sine', .1); draw('bounce'); return; }
      const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p;
      const before = lvl();
      p[k] = Math.min(100, p[k] + 30); p.xp += 5; save();
      const FX = { food: ['eat', '<span class="emo fx">🥕</span>', 'Χραπ χραπ! Νόστιμο καρότο!'], clean: ['wash', '<span class="emo fx b1">🫧</span><span class="emo fx b2">🫧</span><span class="emo fx b3">🫧</span>', 'Αφρόλουτρο! Γυαλίζει η μύτη μου!'], fun: ['play', '<span class="emo fx ball">⚽</span>', 'Γκολ! Πάμε άλλο ένα;'], sleep: ['sleep', '<span class="emo fx zz">💤</span>', 'Ζζζ… Τι ωραίο όνειρο με χιόνι…'] }[k];
      draw(FX[0], FX[1]); V().tone(k === 'sleep' ? 330 : 660, .2, 'sine', .12); R().say(FX[2]);
      if (lvl() > before) { await sleep(1200); if (!alive()) return; win(`Ο Ρούντολφ μεγάλωσε! Επίπεδο ${lvl()}! Τον φροντίζεις υπέροχα!`, 5); draw('bounce'); }
      else if (Math.min(p.food, p.clean, p.fun, p.sleep) > 90) { DB.xmas && DB.xmas.addGifts && DB.xmas.addGifts(1); }
    };
    const mood = Math.min(p.food, p.clean, p.fun, p.sleep);
    R().say(mood < 40 ? 'Ο Ρούντολφ σε περίμενε! Νομίζω ότι χρειάζεται φροντίδα!' : 'Ο Ρούντολφ χαίρεται που σε βλέπει! Τι θα κάνουμε μαζί του;');
  }

  /* ---------- 🏠 Δρομέας στις στέγες (3 λωρίδες) ---------- */
  function run(body, alive, win) {
    body.onclick = null;
    body.innerHTML = back() + `<p class="note">Σύρε αριστερά–δεξιά (ή πάτα τα βελάκια) για να αλλάξεις στέγη και πάνω για άλμα! Μάζεψε δώρα! <b class="gScore">🎁 0</b></p><canvas class="flyC rn"></canvas>
      <div class="rcBtns"><button class="go big" data-m="-1">⬅️</button><button class="go big" data-m="j">⬆️</button><button class="go big" data-m="1">➡️</button></div><button class="go" data-go>▶ Πάμε!</button>`;
    bindBack(body, alive, win);
    const cv = body.querySelector('canvas'), c = cv.getContext('2d'), W = cv.width = 600, H = cv.height = 440, sc = body.querySelector('.gScore');
    let lane = 1, lx = 1, jy = 0, jv = 0, started = false;
    const move = d => { if (!started) return; if (d === 'j') { if (jy <= 0) { jv = 520; V().tone(700, .08, 'sine', .1); } return; } lane = Math.max(0, Math.min(2, lane + d)); V().tone(500, .05, 'triangle', .06); };
    body.querySelector('.rcBtns').onclick = e => { const b = e.target.closest('[data-m]'); if (b) move(b.dataset.m === 'j' ? 'j' : +b.dataset.m); };
    let sx = 0, sy = 0; cv.onpointerdown = e => { sx = e.clientX; sy = e.clientY; }; cv.onpointerup = e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1); else if (dy < -30 || Math.hypot(dx, dy) < 12) move('j'); };
    const P = (ln, z) => { const k = 1 / (1 + z * .012); return { x: W / 2 + (ln - 1) * 170 * k, y: 140 + 280 * k, s: k }; }; // απλή προοπτική
    body.querySelector('[data-go]').onclick = e => {
      e.target.hidden = true; started = true; let items = [], n = 0, hits = 0, t0 = performance.now(), last = t0, nx = 0, ft = 0, flash = '';
      R().say('Τρέξε στις στέγες, Ρούντολφ!');
      (function loop(now) {
        if (!alive() || !document.body.contains(cv)) return;
        const dt = Math.min(.04, (now - last) / 1000); last = now; const T = (now - t0) / 1000, sp = 90 + T * 1.5;
        lx += (lane - lx) * Math.min(1, dt * 12); jv -= 1500 * dt; jy = Math.max(0, jy + jv * dt); if (jy === 0) jv = 0;
        if (now > nx) { nx = now + 700 - Math.min(250, T * 6); const r = Math.random(); items.push({ ln: Math.floor(Math.random() * 3), z: 300, e: r < .35 ? '🧱' : r < .45 ? '⛄' : r < .55 ? '⭐' : '🎁' }); }
        // ουρανός, στέγες
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B1840'); g.addColorStop(.35, '#26307A'); g.addColorStop(.36, '#7A2E2E'); g.addColorStop(1, '#5A1E1E'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        em(c, '🌙', 520, 50, 40); for (let i = 0; i < 12; i++) { c.fillStyle = '#fff'; c.globalAlpha = .6; c.fillRect((i * 97) % W, (i * 37) % 120, 2, 2); } c.globalAlpha = 1;
        for (let ln = 0; ln <= 3; ln++) { const a = P(ln - .5, 300), b = P(ln - .5, 0); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        for (let z = (T * sp) % 40; z < 300; z += 40) { const a = P(-.5, 300 - z), b = P(2.5, 300 - z); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2 * a.s; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        items.sort((a, b) => b.z - a.z);
        items = items.filter(it => { it.z -= sp * dt * 2.2; const p = P(it.ln, it.z); if (it.z > -10) em(c, it.e, p.x, p.y - 20 * p.s, 64 * p.s);
          if (it.z < 14 && it.z > -10 && it.ln === lane) {
            if (it.e === '🧱' || it.e === '⛄') { if (jy < 40) { hits++; n = Math.max(0, n - 2); sc.textContent = '🎁 ' + n; flash = 'Ωχ! Πήδα!'; ft = 1; V().tone(160, .2, 'triangle', .12); return false; } }
            else { n += it.e === '⭐' ? 3 : 1; sc.textContent = '🎁 ' + n; V().tone(900 + (n % 10) * 40, .08, 'sine', .12); return false; } }
          return it.z > -20; });
        const me = P(lx, 0); em(c, '🦌', me.x, me.y - 30 - jy * .5, 80, true); c.fillStyle = '#FF2D2D'; c.shadowColor = '#f00'; c.shadowBlur = 16; c.beginPath(); c.arc(me.x + 28, me.y - 58 - jy * .5, 8, 0, 7); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#FFD200'; c.fillRect(0, 0, W * Math.max(0, 1 - T / 45), 6);
        if (ft > 0) { ft -= dt; c.globalAlpha = Math.min(1, ft * 2); c.font = '900 40px Manrope,sans-serif'; c.fillStyle = '#FFD84D'; c.textAlign = 'center'; c.fillText(flash, W / 2, 110); c.globalAlpha = 1; }
        if (T > 45) { started = false; e.target.hidden = false; e.target.textContent = '🔁 Ξανά'; win(`Τι τρέξιμο στις στέγες! Ο Ρούντολφ μάζεψε ${n} δώρα!`, Math.ceil(n / 2)); return; }
        requestAnimationFrame(loop);
      })(performance.now());
    };
    R().say('Ο Ρούντολφ τρέχει στις στέγες! Σύρε αριστερά και δεξιά, και πάνω για άλμα!');
  }

  DB.rudolph = { menu };
})();
