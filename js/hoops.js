/* DimiBot – «Αληθινό μπάσκετ»: παιχνίδι με φυσική (καμπύλη, στεφάνι, ταμπλό, άμυνα).
   Τραβάς την μπάλα προς τα πίσω σαν σφεντόνα και την αφήνεις. Οι συμπαίκτες σού δίνουν πάσα.
   DB.hoops.play(area, alive, opts) → Promise<{made, shots, points, first}> ή null αν διακοπεί. */
window.DB = window.DB || {};
(function () {
  const V = () => DB.voice, R = () => DB.robot;
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const imgCache = {};
  function img(src) { if (!src) return null; if (!imgCache[src]) { const i = new Image(); i.src = src; imgCache[src] = i; } return imgCache[src]; }

  function play(area, alive, o = {}) {
    return new Promise(resolve => {
      const lv = Math.max(1, Math.min(5, o.lv || 1));
      const mode = o.mode || 'shots', SHOTS = o.shots || 5, SECS = o.secs || 45;
      const mates = (o.mates && o.mates.length ? o.mates : [{ name: 'DimiBot', n: 0, e: '🤖' }]);
      const me = o.me || { name: 'Εσύ', n: 7 };
      area.innerHTML = `<div class="hoops">
        <div class="hTop"><div class="hPts"><span class="emo">🏀</span><b>0</b><small>πόντοι</small></div>
          <div class="hInfo"></div><div class="hMsg"></div></div>
        <div class="hCourt"><canvas></canvas></div></div>`;
      const cv = area.querySelector('canvas'), ctx = cv.getContext('2d'), wrap = area.querySelector('.hCourt');
      const ptsEl = area.querySelector('.hPts b'), infoEl = area.querySelector('.hInfo'), msgEl = area.querySelector('.hMsg');
      let W = 0, H = 0, u = 1, dpr = 1;
      function fit() {
        dpr = Math.min(2, window.devicePixelRatio || 1);
        const r = wrap.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height);
        cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        u = Math.min(H / 100, W / 130);
      }
      fit();
      const ro = window.ResizeObserver ? new ResizeObserver(fit) : null; ro && ro.observe(wrap);

      // κατάσταση
      let state = 'pass', points = 0, made = 0, shots = 0, streak = 0, ended = false, t0 = performance.now(), last = t0, started = false;
      let spot = 0.3, three = false, gold = false, pass = null, mate = mates[0], hint = true;
      const ball = { x: 0, y: 0, vx: 0, vy: 0, a: 0, flying: false, scored: false, t: 0, rimHits: 0 };
      let drag = null, netSway = 0, flash = '', flashT = 0, assists = {};
      const crowd = Array.from({ length: 26 }, () => pick(['😀', '😃', '🥳', '😮', '🤩', '😄', '🙌']));

      // γεωμετρία (σε μονάδες u, ανάλογα με το μέγεθος)
      const floorY = () => H - 10 * u;
      const rb = () => 3.4 * u;
      const rimHalf = () => (lv <= 1 ? 2.1 : lv <= 2 ? 1.85 : lv <= 3 ? 1.65 : 1.5) * rb();
      let hoopDX = 0, hoopDY = 0;
      const hx = () => W - 22 * u + hoopDX, hy = () => H * 0.34 + hoopDY;
      const boardX = () => hx() + rimHalf() + 1.6 * u;
      const shooter = () => ({ x: Math.max(14 * u, W * spot), y: floorY() });
      const hand = () => { const s = shooter(); return { x: s.x + 6 * u, y: s.y - 34 * u }; };
      const G = () => 175 * u;
      const def = { on: o.defense != null ? o.defense : lv >= 3, show: !!o.oppPlayer || lv >= 3, x: 0, y: 0, ph: 0, jump: 0 };
      const oppP = o.oppPlayer || { name: '', n: 9, e: o.opp || '🦖', col: '#DC2626' };

      function newSpot() {
        const far = shots > 0 && (shots % 3 === 2);
        spot = far ? 0.12 + Math.random() * 0.1 : 0.28 + Math.random() * 0.2;
        three = far; gold = !far && shots > 1 && Math.random() < 0.18;
        mate = pick(mates);
        const h = hand();
        const from = { x: Math.min(W * 0.6, h.x + (20 + rnd(20)) * u), y: floorY() - 20 * u };
        pass = { from, t: 0, dur: 0.75 };
        ball.flying = false; ball.scored = false; ball.rimHits = 0; ball.x = from.x; ball.y = from.y;
        state = 'pass';
        flash = `Πάσα: ${mate.name}${mate.n != null ? ' #' + mate.n : ''}`; flashT = 1.6;
        assists[mate.name] = (assists[mate.name] || 0);
        info();
      }
      function info() {
        const left = mode === 'time' ? Math.max(0, Math.ceil(SECS - (performance.now() - t0) / 1000)) : SHOTS - shots;
        infoEl.innerHTML = mode === 'time' ? `⏱️ <b>${left}</b>` : `🏀 ${'●'.repeat(Math.max(0, shots))}${'○'.repeat(Math.max(0, left))}`;
        msgEl.textContent = gold ? '⭐ Χρυσή μπάλα: 5 πόντοι' : three ? '🎯 Τρίποντο!' : '2 πόντοι';
        msgEl.className = 'hMsg' + (gold ? ' gold' : three ? ' far' : '');
      }

      // ---------- χειρισμός ----------
      const P = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      function down(e) {
        if (state === 'pass' && pass) { pass.t = pass.dur; state = 'aim'; }
        if (state !== 'aim' || ended) return;
        e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        const p = P(e); drag = { x0: p.x, y0: p.y, x: p.x, y: p.y };
      }
      function move(e) { if (!drag) return; const p = P(e); drag.x = p.x; drag.y = p.y; }
      function up() {
        if (!drag || state !== 'aim') { drag = null; return; }
        const v = launchV(); drag = null;
        if (!v) return;
        const h = hand(); ball.x = h.x; ball.y = h.y; ball.vx = v.x; ball.vy = v.y; ball.flying = true; ball.t = 0;
        state = 'fly'; hint = false; shots++; info();
        V().sfx.whoosh();
        try { R().set('armR', 'rotate(-160deg)'); setTimeout(() => R().rest(), 300); } catch (x) {}
      }
      function launchV() {
        if (!drag) return null;
        let px = drag.x0 - drag.x, py = drag.y0 - drag.y;
        const len = Math.hypot(px, py); if (len < 2.5 * u) return null;
        const maxL = 34 * u; if (len > maxL) { px *= maxL / len; py *= maxL / len; }
        const K = 6.2; let vx = px * K, vy = py * K;
        // βοήθεια για μικρά επίπεδα: διορθώνει τη δύναμη προς το ιδανικό σουτ (η κατεύθυνση μένει του παιδιού)
        const A = lv <= 1 ? .95 : lv <= 2 ? .75 : lv <= 3 ? .4 : 0;
        if (A) {
          const h = hand(), v = Math.hypot(vx, vy), dx = hx() - h.x, dy = hy() - 2 * u - h.y;
          let th = Math.atan2(-vy, vx);
          if (lv <= 2) { if (th < .55) th = .8; if (th > 1.4) th = 1.2; } // στα εύκολα επίπεδα διορθώνει και τη γωνία
          const den = 2 * Math.cos(th) ** 2 * (dy + dx * Math.tan(th));
          if (th > .2 && th < 1.45 && den > 0) { const vs = Math.sqrt(G() * dx * dx / den), nv = v + (vs - v) * A; vx = nv * Math.cos(th); vy = -nv * Math.sin(th); }
        }
        return { x: vx, y: vy };
      }
      cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });

      // ---------- φυσική ----------
      function hitPoint(cx, cy, cr, e) {
        const dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy), m = rb() + cr;
        if (d >= m || d === 0) return false;
        const nx = dx / d, ny = dy / d; ball.x = cx + nx * m; ball.y = cy + ny * m;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) { ball.vx -= (1 + e) * vn * nx; ball.vy -= (1 + e) * vn * ny; ball.vx *= .96; ball.vy *= .96; }
        return true;
      }
      let lastBoing = 0;
      function boing() { const n = performance.now(); if (n - lastBoing > 180) { lastBoing = n; V().sfx.boing && V().sfx.boing(); } }
      function step(dt) {
        const g = G(), r = rb();
        const py = ball.y;
        ball.vy += g * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.a += ball.vx * dt / r;
        // βοήθεια στόχευσης για μικρά επίπεδα: «μαγνήτης» κοντά στο στεφάνι
        const assist = lv <= 1 ? 20 : lv <= 2 ? 10 : 0;
        if (assist && ball.vy > 0 && !ball.scored && Math.abs(ball.y - hy()) < 14 * u && Math.abs(ball.x - hx()) < rimHalf() + (lv <= 1 ? 4 : 2.6) * r) ball.vx += (hx() - ball.x) * assist * dt;
        // στεφάνι (μπροστά και πίσω άκρη)
        const F = hx() - rimHalf(), B = hx() + rimHalf();
        if (hitPoint(F, hy(), .6 * u, .5) || hitPoint(B, hy(), .6 * u, .5)) { ball.rimHits++; boing(); }
        // ταμπλό
        const bx = boardX(), top = hy() - 17 * u, bot = hy() + 3 * u;
        if (ball.x + r > bx && ball.x < bx + 2 * u && ball.y > top && ball.y < bot && ball.vx > 0) { ball.x = bx - r; ball.vx = -ball.vx * .55; boing(); }
        // αμυντικός
        if (def.on && hitPoint(def.x, def.y, 4.2 * u, .6)) { boing(); if (!flashT) { flash = '✋ Κόψιμο! Σούταρε πιο ψηλά!'; flashT = 1.4; } }
        // καλάθι: περνάει προς τα κάτω μέσα από το στεφάνι
        if (!ball.scored && py < hy() && ball.y >= hy() && ball.vy > 0 && ball.x > F && ball.x < B) score();
        // πάτωμα και τοίχοι
        if (ball.y + r > floorY()) { ball.y = floorY() - r; ball.vy = -ball.vy * .5; ball.vx *= .8; }
        if (ball.x < r) { ball.x = r; ball.vx = -ball.vx * .5; }
        if (ball.x > W - r) { ball.x = W - r; ball.vx = -ball.vx * .5; }
      }
      function score() {
        ball.scored = true; ball.vx *= .3; netSway = 1;
        const p = (gold ? 5 : three ? 3 : 2) + (streak >= 2 ? 1 : 0);
        points += p; made++; streak++; assists[mate.name] = (assists[mate.name] || 0) + 1;
        ptsEl.textContent = points; ptsEl.parentNode.classList.remove('pop'); void ptsEl.offsetWidth; ptsEl.parentNode.classList.add('pop');
        const swish = ball.rimHits === 0;
        flash = (swish ? 'ΣΟΥΙΣ! ' : 'ΚΑΛΑΘΙ! ') + '+' + p + (streak >= 3 ? ' 🔥' : ''); flashT = 1.5;
        V().sfx.right(); V().sfx.crowd && V().sfx.crowd(1.2);
        try { R().confetti(30, .5, .3); } catch (x) {}
        if (!o.quiet) {
          const lines = [swish ? 'Σουίς! Ούτε το στεφάνι δεν άγγιξε!' : 'Μέσα!', `Ωραία πάσα από ${mate.name}!`, gold ? 'Χρυσή μπάλα! Πέντε πόντοι!' : three ? 'Τρίποντο! Σαν αληθινός σουτέρ!' : 'Καλάθι!', streak >= 3 ? 'Πήρες φωτιά!' : 'Πάμε Περιστέρι!'];
          V().speak(pick(lines));
        }
        if (Math.random() < .3 && DB.music) DB.music.playCheer(.7);
      }

      // ---------- σχεδίαση ----------
      function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
      function emoji(e, x, y, size) { ctx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
      function player(x, y, p, sc, lift) {
        // y = πόδια. Φανέλα κίτρινη-μπλε με νούμερο, κεφάλι = φωτογραφία ή emoji
        const s = u * sc;
        // πόδια, κάλτσες, παπούτσια
        ctx.fillStyle = '#F2C29B'; rr(x - 4.2 * s, y - 11 * s, 3.2 * s, 10 * s, 1.4 * s); ctx.fill(); rr(x + 1 * s, y - 11 * s, 3.2 * s, 10 * s, 1.4 * s); ctx.fill();
        ctx.fillStyle = '#fff'; rr(x - 4.4 * s, y - 5 * s, 3.6 * s, 4 * s, 1 * s); ctx.fill(); rr(x + .8 * s, y - 5 * s, 3.6 * s, 4 * s, 1 * s); ctx.fill();
        ctx.fillStyle = '#1F2937'; rr(x - 5.4 * s, y - 2 * s, 5 * s, 2.6 * s, 1.2 * s); ctx.fill(); rr(x + .4 * s, y - 2 * s, 5 * s, 2.6 * s, 1.2 * s); ctx.fill();
        // σορτς της ομάδας
        ctx.fillStyle = p.col || '#FFD200'; ctx.strokeStyle = p.col ? '#fff' : '#1D4E9E'; ctx.lineWidth = .6 * s;
        rr(x - 6.2 * s, y - 15 * s, 12.4 * s, 6.5 * s, 1.6 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.col ? '#fff' : '#1D4E9E'; ctx.fillRect(x - 6.2 * s, y - 14.5 * s, 1.4 * s, 5.5 * s); ctx.fillRect(x + 4.8 * s, y - 14.5 * s, 1.4 * s, 5.5 * s);
        // φανέλα
        ctx.fillStyle = p.col || '#FFD200'; ctx.strokeStyle = p.col ? '#fff' : '#1D4E9E'; ctx.lineWidth = .8 * s;
        rr(x - 7 * s, y - 25 * s, 14 * s, 14 * s, 3 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.col ? '#fff' : '#1D4E9E'; ctx.font = `800 ${7 * s}px Manrope,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(p.n != null ? p.n : ''), x, y - 18 * s);
        // χέρια
        ctx.strokeStyle = '#F2C29B'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 7 * s, y - 23 * s); ctx.lineTo(x - 10 * s, y - 15 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 7 * s, y - 23 * s); ctx.lineTo(lift ? x + 6 * s : x + 10 * s, lift ? y - 32 * s : y - 15 * s); ctx.stroke();
        // κεφάλι
        const hr = 6 * s, hy0 = y - 31 * s, im = img(p.img);
        ctx.save(); ctx.beginPath(); ctx.arc(x, hy0, hr, 0, Math.PI * 2); ctx.closePath();
        ctx.fillStyle = '#fff'; ctx.fill();
        if (im && im.complete && im.naturalWidth) { ctx.clip(); const k = Math.max(2 * hr / im.naturalWidth, 2 * hr / im.naturalHeight); ctx.drawImage(im, x - im.naturalWidth * k / 2, hy0 - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); }
        else emoji(p.e || '🙂', x, hy0 + .4 * s, 9 * s);
        ctx.restore();
        ctx.strokeStyle = '#FFD200'; ctx.lineWidth = .9 * s; ctx.beginPath(); ctx.arc(x, hy0, hr, 0, Math.PI * 2); ctx.stroke();
        if (p.label) { ctx.fillStyle = 'rgba(0,0,0,.55)'; const tw = ctx.measureText(p.label).width; ctx.font = `800 ${3.4 * u}px Manrope,sans-serif`; const w2 = ctx.measureText(p.label).width + 3 * u; rr(x - w2 / 2, y + 1.2 * u, w2, 5 * u, 2 * u); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(p.label, x, y + 3.8 * u); }
      }
      function drawBall(x, y) {
        const r = rb();
        ctx.save(); ctx.translate(x, y); ctx.rotate(ball.a);
        ctx.fillStyle = '#F47A1F'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#5A2A06'; ctx.lineWidth = Math.max(1, r * .12);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        ctx.beginPath(); ctx.arc(-r * 1.25, 0, r * .9, -.75, .75); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 1.25, 0, r * .9, Math.PI - .75, Math.PI + .75); ctx.stroke();
        ctx.restore();
      }
      function draw(now) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // αρένα
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141A4A'); g.addColorStop(.55, '#26307A'); g.addColorStop(.56, '#C9874A'); g.addColorStop(1, '#A8682F');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // κερκίδα
        ctx.globalAlpha = .55; for (let i = 0; i < crowd.length; i++) emoji(crowd[i], (i + .5) * W / crowd.length, 5 * u + (i % 2) * 4 * u + Math.sin(now / 300 + i) * (netSway > .2 ? 1.5 * u : .3 * u), 4.2 * u); ctx.globalAlpha = 1;
        // πάτωμα
        ctx.fillStyle = '#B8763C'; ctx.fillRect(0, floorY() - 14 * u, W, H);
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 9 * u) { ctx.beginPath(); ctx.moveTo(x, floorY() - 14 * u); ctx.lineTo(x - 6 * u, H); ctx.stroke(); }
        // γραμμή τριπόντου
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = .8 * u;
        const tx = W * 0.25; ctx.beginPath(); ctx.moveTo(tx, floorY() - 14 * u); ctx.lineTo(tx - 4 * u, H); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `800 ${3 * u}px Manrope,sans-serif`; ctx.textAlign = 'center'; ctx.fillText('3', tx - 6 * u, floorY() + 6 * u);
        // στήριγμα και ταμπλό
        const bx = boardX(), x0 = hx(), y0 = hy();
        ctx.fillStyle = '#6B7280'; ctx.fillRect(bx + 2 * u, y0 - 6 * u, 2 * u, floorY() - y0 + 6 * u);
        ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(bx, y0 - 17 * u, 1.8 * u, 20 * u, .6 * u); ctx.fill();
        ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = .6 * u; ctx.strokeRect(bx - .1 * u, y0 - 9 * u, 1.8 * u, 7 * u);
        // δίχτυ
        const F = x0 - rimHalf(), B = x0 + rimHalf(), sw = Math.sin(now / 50) * netSway * 1.6 * u;
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .4 * u;
        for (let i = 0; i <= 4; i++) { const t = i / 4; ctx.beginPath(); ctx.moveTo(F + (B - F) * t, y0); ctx.lineTo(F + (B - F) * (.2 + t * .6) + sw, y0 + 9 * u + netSway * 2 * u); ctx.stroke(); }
        for (let j = 1; j <= 2; j++) { const yy = y0 + j * 3 * u, k = j * .07; ctx.beginPath(); ctx.moveTo(F + (B - F) * k + sw * j / 3, yy); ctx.lineTo(B - (B - F) * k + sw * j / 3, yy); ctx.stroke(); }
        // αμυντικός
        if (def.show) {
          // ο αμυντικός της αντίπαλης ομάδας (στα εύκολα επίπεδα πηδάει… αλλά πάντα αργά!)
          const fy = def.on ? def.y + 34 * u * .8 : floorY() - def.jump * 9 * u;
          player(def.x, fy, Object.assign({}, oppP, { label: '' }), .8, true);
          if (def.on) emoji('✋', def.x, def.y - 1 * u, 6 * u);
        }
        // σουτέρ (ο Δημήτρης) και ο συμπαίκτης που δίνει πάσα
        const s = shooter();
        if (state === 'pass' && pass) player(pass.from.x, floorY(), Object.assign({}, mate, { label: mate.name }), .8, false);
        player(s.x, s.y, Object.assign({}, me, { label: me.name }), 1, state === 'aim' || state === 'fly');
        // πρόβλεψη τροχιάς όσο τραβάει
        if (state === 'aim' && drag) {
          const v = launchV();
          if (v) {
            const h = hand(), T = lv <= 1 ? 1.0 : lv <= 2 ? .7 : lv <= 3 ? .45 : .3;
            ctx.fillStyle = 'rgba(255,255,255,.85)';
            for (let t = .05; t < T; t += .05) { const x = h.x + v.x * t, y = h.y + v.y * t + .5 * G() * t * t; if (y > floorY()) break; ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, .8 * u * (1 - t / T * .6)), 0, Math.PI * 2); ctx.fill(); }
            ctx.strokeStyle = 'rgba(255,210,0,.8)'; ctx.lineWidth = .7 * u; ctx.setLineDash([u, u]);
            ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x - (drag.x0 - drag.x), h.y - (drag.y0 - drag.y)); ctx.stroke(); ctx.setLineDash([]);
          }
        }
        // μπάλα
        if (state === 'aim' && !drag) { const h = hand(); ball.x = h.x; ball.y = h.y; }
        if (state === 'aim' && drag) { const h = hand(); ball.x = h.x - (drag.x0 - drag.x) * .25; ball.y = h.y - (drag.y0 - drag.y) * .25; }
        drawBall(ball.x, ball.y);
        // στεφάνι μπροστά από την μπάλα
        ctx.strokeStyle = '#FF5A1F'; ctx.lineWidth = 1.1 * u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(F, y0); ctx.lineTo(B, y0); ctx.stroke();
        // υπόδειξη για το πρώτο σουτ
        if (hint && state === 'aim' && !drag) {
          const h = hand(), k = (now / 900) % 1, dx = -k * 16 * u, dy = k * 12 * u;
          ctx.globalAlpha = 1 - k * .5; emoji('👆', h.x + dx + 2 * u, h.y + dy + 4 * u, 7 * u); ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.font = `800 ${3.6 * u}px Manrope,sans-serif`; const t = 'Τράβα την μπάλα πίσω και άφησε!'; const tw = ctx.measureText(t).width + 4 * u;
          rr(W * .45 - tw / 2, H * .15, tw, 6 * u, 3 * u); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(t, W * .45, H * .15 + 3.2 * u);
        }
        if (flashT > 0) {
          ctx.globalAlpha = Math.min(1, flashT); ctx.font = `900 ${6 * u}px Manrope,sans-serif`; ctx.textAlign = 'center';
          ctx.lineWidth = 1.2 * u; ctx.strokeStyle = '#0B0F2E'; ctx.strokeText(flash, W * .45, H * .3); ctx.fillStyle = '#FFD84D'; ctx.fillText(flash, W * .45, H * .3); ctx.globalAlpha = 1;
        }
      }

      // ---------- βρόχος ----------
      function finish() {
        if (ended) return; ended = true; cancelAnimationFrame(raf); ro && ro.disconnect();
        const best = Object.keys(assists).sort((a, b) => assists[b] - assists[a])[0];
        resolve({ made, shots, points, first: made, total: points, assists, best });
      }
      let raf = 0, waitT = 0;
      function loop(now) {
        if (ended) return;
        if (!alive()) { ended = true; ro && ro.disconnect(); return resolve(null); }
        const dt = Math.min(.034, (now - last) / 1000); last = now;
        if (!started) { started = true; newSpot(); }
        if (flashT > 0) flashT = Math.max(0, flashT - dt);
        netSway = Math.max(0, netSway - dt * 1.2);
        if (lv >= 4) { hoopDY = Math.sin(now / 1400) * 6 * u; hoopDX = Math.sin(now / 2300) * 3 * u; }
        if (def.show) { def.ph += dt * (0.9 + lv * .25); const s = shooter(); def.x = s.x + (hx() - s.x) * .42; def.y = floorY() - 26 * u - (Math.sin(def.ph) * .5 + .5) * 18 * u;
          if (!def.on) { if (state === 'fly' && ball.t > .25 && ball.t < .9) def.jump = Math.min(1, def.jump + dt * 4); else def.jump = Math.max(0, def.jump - dt * 3); } }
        if (mode === 'time') { info(); if (now - t0 > SECS * 1000 && state !== 'fly') return finish(); }
        if (state === 'pass') {
          pass.t += dt; const k = Math.min(1, pass.t / pass.dur), h = hand();
          ball.x = pass.from.x + (h.x - pass.from.x) * k; ball.y = pass.from.y + (h.y - pass.from.y) * k - Math.sin(k * Math.PI) * 10 * u; ball.a += dt * 8;
          if (k >= 1) state = 'aim';
        } else if (state === 'fly') {
          for (let i = 0; i < 4; i++) step(dt / 4);
          ball.t += dt;
          const still = Math.abs(ball.vx) < 3 * u && ball.y > floorY() - rb() - 1;
          if ((ball.scored && ball.t > 1.1) || ball.t > 3 || (still && ball.t > .8) || (ball.y > floorY() - rb() - 1 && ball.t > 1.8)) {
            if (!ball.scored) { streak = 0; if (!o.quiet && Math.random() < .5) V().speak(pick(['Σχεδόν! Ξανά!', 'Λίγο πιο δυνατά!', 'Ουπς! Πάμε πάλι!', 'Και οι πρωταθλητές αστοχούν! Συνέχισε!'])); flash = pick(['Σχεδόν!', 'Άουτ!', 'Ξανά!']); flashT = 1; }
            state = 'wait'; waitT = .5;
          }
        } else if (state === 'wait') {
          waitT -= dt;
          if (waitT <= 0) { if (mode === 'shots' && shots >= SHOTS) return finish(); newSpot(); }
        }
        draw(now);
        raf = requestAnimationFrame(loop);
      }
      if (!o.quiet) V().speak('Μπάσκετ! Τράβα την μπάλα προς τα πίσω, σαν σφεντόνα, και άφησέ τη!');
      raf = requestAnimationFrame(t => { last = t; loop(t); });
    });
  }

  DB.hoops = { play };
})();
