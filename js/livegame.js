/* DimiBot – «Αληθινός αγώνας»: ολόκληρο γήπεδο, 5 εναντίον 5. Οι παίκτες τρέχουν μόνοι τους·
   ο Δημήτρης αποφασίζει με μεγάλα κουμπιά: Ζήτα πάσα, Ντρίπλα προς το καλάθι, Σουτ, Πάσα, Κλέψε.
   Πολύ εύκολο: όσο πιο κοντά στο καλάθι, τόσο πιο σίγουρο το καλάθι (λέι-απ = πάντα μέσα).
   DB.live.play(area, alive, {me, mates:[4], opps:[5], opp:{name,e,col}, poss:5, lv}) → {ours, theirs, made, steals, assists} */
window.DB = window.DB || {};
(function () {
  const V = () => DB.voice, R = () => DB.robot;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const imgs = {};
  const img = src => { if (!src) return null; if (!imgs[src]) { const i = new Image(); i.src = src; imgs[src] = i; } return imgs[src]; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function play(area, alive, o = {}) {
    return new Promise(resolve => {
      const lv = o.lv || 1, POSS = o.poss || 5;
      const opp = o.opp || { name: 'Αντίπαλοι', e: '🦖', col: '#DC2626' };
      area.innerHTML = `<div class="live"><div class="lvTop"><span class="lvUs">🟡 <b>0</b></span><span class="lvMsg">Τζάμπολ!</span><span class="lvThem"><b>0</b> ${opp.e}</span></div>
        <div class="lvCourt"><canvas></canvas></div><div class="lvBtns"></div></div>`;
      const cv = area.querySelector('canvas'), ctx = cv.getContext('2d'), wrap = area.querySelector('.lvCourt');
      const btns = area.querySelector('.lvBtns'), msgEl = area.querySelector('.lvMsg'), usEl = area.querySelector('.lvUs b'), themEl = area.querySelector('.lvThem b');
      let W = 0, H = 0, dpr = 1;
      function fit() { dpr = Math.min(2, devicePixelRatio || 1); const r = wrap.getBoundingClientRect(); W = Math.max(300, r.width); H = Math.max(200, r.height); cv.width = W * dpr; cv.height = H * dpr; }
      fit(); const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(wrap);

      // παίκτες: 0 = ο Δημήτρης, 1–4 συμπαίκτες, 5–9 αντίπαλοι. Θέσεις σε κλάσματα του γηπέδου (x 0–1, y 0–1 = βάθος)
      const us = [o.me || { name: 'Εσύ', n: 7, e: '😀' }, ...(o.mates || []).slice(0, 4)];
      while (us.length < 5) us.push({ name: 'DimiBot', n: 0, e: '🤖' });
      const them = (o.opps || []).slice(0, 5); while (them.length < 5) them.push({ name: '', n: 9, e: opp.e });
      const P = [...us.map((p, i) => ({ ...p, team: 0, i, x: .45 - i * .02, y: .2 + i * .17, tx: 0, ty: 0 })), ...them.map((p, i) => ({ ...p, team: 1, i, col: opp.col, x: .55 + i * .02, y: .2 + i * .17, tx: 0, ty: 0 }))];
      P.forEach(p => { p.tx = p.x; p.ty = p.y; });
      const ME = P[0];
      let ball = { holder: null, x: .5, y: .5, z: 0, fly: null };
      let ours = 0, theirs = 0, made = 0, steals = 0, assists = {}, flash = '', flashT = 0, ended = false;

      // σχηματισμοί (επίθεση προς τα δεξιά). Για επίθεση αριστερά καθρεφτίζουμε.
      const ATT = [[.66, .62], [.74, .12], [.88, .3], [.60, .92], [.86, .86]];
      const setForm = (team, attackRight, form, jitter = .03) => P.filter(p => p.team === team).forEach((p, k) => { const f = form[k]; let x = f[0] + (Math.random() - .5) * jitter; p.tx = attackRight ? x : 1 - x; p.ty = Math.min(.97, Math.max(.03, f[1] + (Math.random() - .5) * jitter)); });
      const guard = (defTeam, attackRight) => { const att = P.filter(p => p.team !== defTeam), def = P.filter(p => p.team === defTeam); def.forEach((d, k) => { const a = att[k]; d.tx = a.tx + (attackRight ? .05 : -.05); d.ty = a.ty + .02; }); };

      // γεωμετρία οθόνης
      const fy0 = () => H * .33, fy1 = () => H * .97;
      const sx = x => W * (.04 + x * .92), sy = y => fy0() + (fy1() - fy0()) * y;
      const scale = y => (.75 + y * .4) * Math.min(W / 560, H / 290);
      const hoopX = right => sx(right ? .985 : .015), hoopY = () => H * .13;

      function setMsg(t) { msgEl.textContent = t; }
      function score() { usEl.textContent = ours; themEl.textContent = theirs; }
      function buttons(list) {
        btns.innerHTML = list.map(([k, e, t, cls]) => `<button class="go lvB ${cls || ''}" data-k="${k}"><span class="emo">${e}</span>${t}</button>`).join('');
        return new Promise(res => { btns.onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) { V().sfx.tap(); btns.innerHTML = ''; res(b.dataset.k); } }; current = res; });
      }
      let current = null;
      const clearBtns = () => { btns.innerHTML = ''; btns.onclick = null; };
      const say = t => { try { V().speak(t); } catch (e) {} };

      // ---------- μπάλα ----------
      function passTo(p, dur = .55) { const a = holderPos(); ball.fly = { x0: a.x, y0: a.y, z0: 1, to: p, t: 0, dur, arc: .5, kind: 'pass' }; ball.holder = null; V().sfx.whoosh(); }
      function holderPos() { const h = ball.holder; return h ? { x: h.x, y: h.y } : { x: ball.x, y: ball.y }; }
      function shoot(p, right, ok, kind) {
        return new Promise(res => { const a = { x: p.x, y: p.y }; ball.fly = { x0: a.x, y0: a.y, z0: 1, hoop: right, t: 0, dur: kind === 'lay' ? .55 : .95, arc: kind === 'lay' ? .5 : 1.4, kind: 'shot', ok, done: res }; ball.holder = null; V().sfx.whoosh(); });
      }

      // ---------- σχεδίαση ----------
      function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
      function emoji(e, x, y, s) { ctx.font = `${s}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
      function drawPlayer(p, t) {
        const x = sx(p.x), y = sy(p.y), s = scale(p.y), bob = Math.abs(Math.sin(t / 120 + p.i)) * (Math.hypot(p.tx - p.x, p.ty - p.y) > .01 ? 3 * s : 0);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 14 * s, 5 * s, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#F2C29B'; rr(x - 7 * s, y - 18 * s - bob, 5 * s, 16 * s, 2.5 * s); ctx.fill(); rr(x + 2 * s, y - 18 * s - bob, 5 * s, 16 * s, 2.5 * s); ctx.fill();
        ctx.fillStyle = '#fff'; rr(x - 7.3 * s, y - 8 * s - bob, 5.6 * s, 5 * s, 1.5 * s); ctx.fill(); rr(x + 1.7 * s, y - 8 * s - bob, 5.6 * s, 5 * s, 1.5 * s); ctx.fill();
        ctx.fillStyle = '#1F2937'; rr(x - 8.5 * s, y - 3.5 * s - bob, 7.5 * s, 4 * s, 2 * s); ctx.fill(); rr(x + 1 * s, y - 3.5 * s - bob, 7.5 * s, 4 * s, 2 * s); ctx.fill();
        // σορτς της ομάδας
        ctx.fillStyle = p.team ? p.col : '#FFD200'; ctx.strokeStyle = p.team ? '#fff' : '#1D4E9E'; ctx.lineWidth = 1.2 * s;
        rr(x - 10 * s, y - 25 * s - bob, 20 * s, 10 * s, 3 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.team ? '#fff' : '#1D4E9E'; ctx.fillRect(x - 10 * s, y - 24 * s - bob, 2.2 * s, 8.5 * s); ctx.fillRect(x + 7.8 * s, y - 24 * s - bob, 2.2 * s, 8.5 * s);
        ctx.fillStyle = p.team ? p.col : '#FFD200'; ctx.strokeStyle = p.team ? '#fff' : '#1D4E9E'; ctx.lineWidth = 2 * s;
        rr(x - 12 * s, y - 44 * s - bob, 24 * s, 25 * s, 6 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.team ? '#fff' : '#1D4E9E'; ctx.font = `800 ${13 * s}px Manrope,system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(p.n), x, y - 31 * s - bob);
        const hr = 11 * s, hy = y - 56 * s - bob, im = img(p.img);
        ctx.save(); ctx.beginPath(); ctx.arc(x, hy, hr, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
        if (im && im.complete && im.naturalWidth) { ctx.clip(); const k = Math.max(2 * hr / im.naturalWidth, 2 * hr / im.naturalHeight); ctx.drawImage(im, x - im.naturalWidth * k / 2, hy - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); }
        else emoji(p.e, x, hy + 1, 17 * s);
        ctx.restore();
        ctx.lineWidth = 2.5 * s; ctx.strokeStyle = p === ME ? '#fff' : p.team ? p.col : '#FFD200'; ctx.beginPath(); ctx.arc(x, hy, hr, 0, 7); ctx.stroke();
        if (p === ME) { ctx.fillStyle = '#FFD200'; ctx.beginPath(); ctx.moveTo(x, hy - hr - 4 * s); ctx.lineTo(x - 6 * s, hy - hr - 13 * s); ctx.lineTo(x + 6 * s, hy - hr - 13 * s); ctx.closePath(); ctx.fill(); }
        if (p.label || p === ME) { ctx.font = `800 ${10 * s}px Manrope,system-ui,sans-serif`; const t2 = p === ME ? p.name : p.label; const w = ctx.measureText(t2).width + 8 * s; ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(x - w / 2, y + 3 * s, w, 13 * s, 6 * s); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t2, x, y + 9.5 * s); }
      }
      function drawHoop(right) {
        const x = hoopX(right), y = hoopY(), d = right ? -1 : 1, s = Math.min(W / 900, H / 420) * 1.2;
        ctx.fillStyle = '#6B7280'; ctx.fillRect(x - 3 * s, y, 6 * s, sy(.5) - y);
        ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(x - 4 * s, y - 34 * s, 8 * s, 44 * s, 2 * s); ctx.fill();
        ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(x + d * 4 * s, y); ctx.lineTo(x + d * 30 * s, y); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5 * s; for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + d * (6 + i * 8) * s, y); ctx.lineTo(x + d * (10 + i * 5) * s, y + 18 * s); ctx.stroke(); }
      }
      const rimPt = right => ({ X: hoopX(right) + (right ? -17 : 17) * Math.min(W / 900, H / 420) * 1.2, Y: hoopY() });
      function drawBall(t) {
        let X, Y, s = Math.min(W / 900, H / 420) * 1.2;
        if (ball.fly) {
          const f = ball.fly, k = Math.min(1, f.t / f.dur);
          if (f.kind === 'shot') { const R0 = rimPt(f.hoop), x0 = sx(f.x0), y0 = sy(f.y0) - 50 * scale(f.y0); const tx = f.ok ? R0.X : R0.X + (f.hoop ? -1 : 1) * 14 * s, ty = R0.Y - 2 * s; X = x0 + (tx - x0) * k; Y = y0 + (ty - y0) * k - Math.sin(k * Math.PI) * H * .25 * f.arc; if (f.ok && k > .9) Y += (k - .9) * 220 * s; }
          else { const to = f.to, x0 = sx(f.x0), y0 = sy(f.y0) - 34 * scale(f.y0), x1 = sx(to.x), y1 = sy(to.y) - 34 * scale(to.y); X = x0 + (x1 - x0) * k; Y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 30 * s * f.arc; }
        } else if (ball.holder) { const h = ball.holder, sc = scale(h.y); X = sx(h.x) + 14 * sc; Y = sy(h.y) - 12 * sc - Math.abs(Math.sin(t / 140)) * 14 * sc; }
        else return;
        const r = 7 * s; ctx.fillStyle = '#F47A1F'; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#5A2A06'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X - r, Y); ctx.lineTo(X + r, Y); ctx.stroke();
      }
      function draw(t) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141A4A'); g.addColorStop(.31, '#2A3480'); g.addColorStop(.32, '#C9874A'); g.addColorStop(1, '#A8682F'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = .5; for (let i = 0; i < 30; i++) emoji(['😀', '🙌', '🥳', '😮', '🤩'][(i * 7) % 5], (i + .5) * W / 30, H * .04 + (i % 2) * H * .04 + (flashT > 0 ? Math.sin(t / 90 + i) * 3 : 0), Math.min(W / 30, H * .07)); ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx(0), fy0()); ctx.lineTo(sx(1), fy0()); ctx.lineTo(sx(1), fy1()); ctx.lineTo(sx(0), fy1()); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx(.5), fy0()); ctx.lineTo(sx(.5), fy1()); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(sx(.5), sy(.5), W * .06, (fy1() - fy0()) * .18, 0, 0, 7); ctx.stroke();
        [0, 1].forEach(r => { ctx.beginPath(); ctx.ellipse(sx(r ? 1 : 0), sy(.5), W * .2, (fy1() - fy0()) * .55, 0, r ? Math.PI / 2 : -Math.PI / 2, r ? Math.PI * 1.5 : Math.PI / 2); ctx.stroke(); });
        drawHoop(false); drawHoop(true);
        P.slice().sort((a, b) => a.y - b.y).forEach(p => drawPlayer(p, t));
        drawBall(t);
        if (flashT > 0) { ctx.globalAlpha = Math.min(1, flashT); ctx.font = `900 ${Math.min(W / 12, 46)}px Manrope,system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#0B0F2E'; ctx.strokeText(flash, W / 2, H * .3); ctx.fillStyle = '#FFD84D'; ctx.fillText(flash, W / 2, H * .3); ctx.globalAlpha = 1; }
      }

      // ---------- βρόχος κίνησης ----------
      let raf = 0, last = performance.now();
      function loop(t) {
        if (ended) return;
        if (!alive()) { stop(); return resolve(null); }
        const dt = Math.min(.05, (t - last) / 1000); last = t;
        const sp = .55 * dt;
        P.forEach(p => { const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy); if (d > .002) { const m = Math.min(d, sp); p.x += dx / d * m; p.y += dy / d * m; } });
        if (ball.fly) { const f = ball.fly; f.t += dt; if (f.t >= f.dur) { ball.fly = null; if (f.kind === 'pass') ball.holder = f.to; else f.done && f.done(); } }
        if (flashT > 0) flashT -= dt;
        draw(t);
        raf = requestAnimationFrame(loop);
      }
      function stop() { ended = true; cancelAnimationFrame(raf); ro && ro.disconnect(); }
      raf = requestAnimationFrame(t => { last = t; loop(t); });
      const show = (t, s = 1.4) => { flash = t; flashT = s; };
      const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

      // ---------- επιθέσεις ----------
      async function ourAttack(fromSteal) {
        const mates = P.filter(p => p.team === 0 && p !== ME);
        setForm(0, true, ATT); guard(1, true);
        if (fromSteal) { ME.tx = .78; ME.ty = .5; ball.holder = ME; setMsg('Αντεπίθεση!'); }
        else {
          const g = mates[0]; g.x = .42; g.y = .5; g.tx = .58; g.ty = .5; ball.holder = g; setMsg(`Η μπάλα στον ${g.name}`);
          const ask = buttons([['ask', '🙋', 'Δώσε πάσα!', 'big']]);
          const auto = sleep(lv <= 1 ? 3500 : 5000).then(() => 'ask');
          await Promise.race([ask, auto]); clearBtns(); if (!alive()) return;
          say(`${g.name}: πάσα σε σένα!`); passTo(ME); await sleep(650);
        }
        // τώρα έχει την μπάλα ο Δημήτρης: αποφασίζει
        let spot = fromSteal ? 1 : 0; // 0 = τρίποντο, 1 = μέση, 2 = λέι-απ
        const SP = [[.66, .62], [.8, .5], [.93, .45]];
        if (!fromSteal) { ME.tx = SP[0][0]; ME.ty = SP[0][1]; }
        for (let k = 0; k < 4; k++) {
          if (!alive()) return;
          setMsg(spot === 2 ? 'Κάτω από το καλάθι! Σούταρε!' : spot === 1 ? 'Κοντά στο καλάθι!' : 'Είσαι στο τρίποντο!');
          const opts = [['shoot', '🏀', spot === 2 ? 'Λέι-απ!' : spot === 0 ? 'Τρίποντο!' : 'Σουτ!', 'big']];
          if (spot < 2) opts.push(['drive', '⛹️', 'Ντρίπλα μπροστά', '']);
          opts.push(['pass', '🤝', 'Πάσα', '']);
          const ch = await buttons(opts); if (!alive()) return;
          if (ch === 'drive') { spot++; ME.tx = SP[spot][0]; ME.ty = SP[spot][1]; const d = P.find(p => p.team === 1 && p.i === 0); d.tx = SP[spot][0] + .05; d.ty = SP[spot][1] + .06; V().sfx.pop(); await sleep(700); continue; }
          if (ch === 'pass') {
            const big = mates.slice().sort((a, b) => b.x - a.x)[0]; big.tx = .9; big.ty = .4; await sleep(250);
            passTo(big); await sleep(650); if (!alive()) return;
            const ok = Math.random() < .8; const r = await shoot(big, true, ok, 'lay'); if (!alive()) return;
            if (ok) { ours += 2; assists.me = (assists.me || 0) + 1; assists[big.name] = (assists[big.name] || 0) + 1; score(); show('ΑΣΙΣΤ! +2'); V().sfx.right(); say(`Τι πάσα! Ο ${big.name} καρφώνει!`); R().confetti(30, .5, .3); }
            else { show('Άουτ!'); say('Δεν μπήκε! Πάμε άμυνα!'); }
            await sleep(900); return;
          }
          // σουτ
          const prob = spot === 2 ? 1 : spot === 1 ? (lv <= 1 ? .9 : .8) : (lv <= 1 ? .7 : .55);
          const ok = Math.random() < prob, pts = spot === 0 ? 3 : 2;
          if (spot === 2) { ME.tx = .95; ME.ty = .42; }
          await shoot(ME, true, ok, spot === 2 ? 'lay' : 'jump'); if (!alive()) return;
          if (ok) { ours += pts; made++; score(); show(spot === 2 ? 'ΛΕΪ-ΑΠ! +2' : pts === 3 ? 'ΤΡΙΠΟΝΤΟ! +3' : 'ΚΑΛΑΘΙ! +2'); V().sfx.right(); V().sfx.crowd && V().sfx.crowd(1.4); R().confetti(40, .5, .3); say(pick(['Καλάθι!', 'Μέσα!', 'Τι παίκτης!', 'Πάμε Περιστέρι!'])); if (Math.random() < .3 && DB.music) DB.music.playCheer(.7); }
          else {
            show('Σχεδόν!'); V().sfx.boing && V().sfx.boing();
            // ριμπάουντ από συμπαίκτη και δεύτερη ευκαιρία κάτω από το καλάθι
            if (Math.random() < .7) { const rb = mates.slice().sort((a, b) => b.x - a.x)[0]; say(`Ριμπάουντ ο ${rb.name}!`); ball.holder = rb; rb.tx = .9; await sleep(700); passTo(ME); spot = 2; ME.tx = SP[2][0]; ME.ty = SP[2][1]; await sleep(700); continue; }
            say('Δεν πειράζει! Πάμε άμυνα!');
          }
          await sleep(900); return;
        }
      }
      async function theirAttack() {
        setForm(1, false, ATT); guard(0, false);
        const h = P.find(p => p.team === 1 && p.i === 0); h.x = .58; h.y = .5; ball.holder = h; h.tx = .3; h.ty = .5;
        ME.tx = .4; ME.ty = .5;   // ο Δημήτρης μαρκάρει τον παίκτη με την μπάλα
        setMsg(`Άμυνα! Η μπάλα στους ${opp.name}`);
        say(pick(['Άμυνα! Πάτα «Κλέψε» για να πάρεις την μπάλα!', 'Έρχονται! Κλέψε την μπάλα!']));
        const steal = buttons([['steal', '✋', 'Κλέψε!', 'big steal']]);
        const t = sleep(lv <= 1 ? 4200 : 3200).then(() => 'none');
        const r = await Promise.race([steal, t]); clearBtns(); if (!alive()) return false;
        if (r === 'steal' && Math.random() < (lv <= 1 ? .85 : .7)) {
          steals++; ball.holder = ME; h.tx = h.x; show('ΚΛΕΨΙΜΟ!'); V().sfx.coin(); say('Την έκλεψες! Τρέξε στο καλάθι!'); await sleep(800); return true;
        }
        if (r === 'steal') { show('Ουπς!'); say('Σχεδόν! Μας ξέφυγε!'); }
        h.tx = .12; h.ty = .45; await sleep(900); if (!alive()) return false;
        const ok = Math.random() < .55; await shoot(h, false, ok, 'jump'); if (!alive()) return false;
        if (ok) { theirs += 2; score(); show(`${opp.e} +2`); V().sfx.buzzer && V().sfx.buzzer(); }
        else { show('Άστοχο!'); say('Αστόχησαν! Η μπάλα δική μας!'); }
        await sleep(900); return false;
      }

      (async () => {
        await sleep(500);
        say('Αληθινός αγώνας! Οι συμπαίκτες σου τρέχουν, κι εσύ αποφασίζεις: πάσα, ντρίπλα ή σουτ!');
        let fromSteal = false;
        for (let k = 0; k < POSS && alive(); k++) {
          await ourAttack(fromSteal); fromSteal = false; if (!alive()) break;
          if (k < POSS - 1) { fromSteal = await theirAttack(); }
        }
        if (!alive()) { stop(); return resolve(null); }
        setMsg('Τέλος περιόδου!'); V().sfx.buzzer && V().sfx.buzzer(); await sleep(900);
        stop(); clearBtns();
        const best = Object.keys(assists).filter(k => k !== 'me').sort((a, b) => assists[b] - assists[a])[0];
        resolve({ ours, theirs, made, steals, assists, best, points: ours, first: made + steals });
      })();
    });
  }
  DB.live = { play };
})();
