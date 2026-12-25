// Firefly Fog: who is hiding in the moving lights? (biological motion, after Johansson 1973; scrambled dots after Blake et al. 2003)
(() => {
  const { $, wait, clamp, ease, pick, shuffle, pics, cx, view, tween, back, play, say, quiet, choose, pips, note } = MTP, TAU = Math.PI * 2, R = Math.random, N = 13, GROUND = 672;
  const star = Array.from({ length: N }, (_, i) => { const e = i / N * 10, k = Math.floor(e), f = e - k, v = (q) => { const a = q * TAU / 10 - TAU / 4, r = q % 2 ? 78 : 172; return [Math.cos(a) * r, Math.sin(a) * r]; }, a = v(k), b = v(k + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
  const heart = Array.from({ length: N }, (_, i) => { const t = i / N * TAU; return [10.4 * 16 * Math.sin(t) ** 3 * 0.98, -10.4 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
  const at = (fr, t, j) => { const f = ((t % 1) + 1) % 1 * fr.length, a = Math.floor(f), b = (a + 1) % fr.length, u = f - a; return [fr[a][j][0] * (1 - u) + fr[b][j][0] * u, fr[a][j][1] * (1 - u) + fr[b][j][1] * u]; };
  const T = { 'child-walk': 0.9565, 'child-run': 0.6376, 'dog-walk': 0.7167, shape: 3.4 };

  // ---- light and mist, painted once
  const soft = (d, stops) => { const c = document.createElement('canvas'); c.width = c.height = d; const g = c.getContext('2d'), q = g.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2); for (const [p, col] of stops) q.addColorStop(p, col); g.fillStyle = q; g.fillRect(0, 0, d, d); return c; };
  const GLOW = soft(96, [[0, 'rgba(255,255,236,1)'], [0.1, 'rgba(255,250,190,1)'], [0.2, 'rgba(255,226,110,.75)'], [0.45, 'rgba(250,190,60,.2)'], [1, 'rgba(250,180,40,0)']]), MIST = soft(256, [[0, 'rgba(150,172,226,.5)'], [0.5, 'rgba(130,152,212,.22)'], [1, 'rgba(120,140,200,0)']]);
  const fog = Array.from({ length: 26 }, (_, i) => ({ x: (i / 26 - 0.5) * 2900, y: 330 + R() * 420, r: 330 + R() * 320, v: 8 + R() * 16, p: R() * TAU })), free = Array.from({ length: 16 }, () => ({ x: (R() - 0.5) * 2400, y: 120 + R() * 560, p: R() * TAU }));
  let mist = 0.55, dots = [], scene = null, hero = null, prize = null;
  const glow = (x, y, r, a) => { cx.globalAlpha = clamp(a, 0, 1); cx.drawImage(GLOW, x - r, y - r, r * 2, r * 2); };

  function paint(_, dt, now) {
    back(pics['night.webp']);
    cx.globalAlpha = 0.13; cx.fillStyle = '#0B1236'; cx.fillRect(-view.w / 2, 0, view.w, 900);
    for (const f of fog) { f.x += f.v * dt; if (f.x > 1500) f.x = -1500; cx.globalAlpha = mist * (0.7 + 0.3 * Math.sin(now * 0.4 + f.p)); cx.drawImage(MIST, f.x - f.r, f.y - f.r * 0.42, f.r * 2, f.r * 0.84); }
    if (hero && hero.a > 0) { hero.t += dt / T[hero.sheet || 'shape']; drawHero(now); }
    cx.globalCompositeOperation = 'lighter';
    for (const f of free) glow(f.x + Math.sin(now * 0.5 + f.p) * 60, f.y + Math.cos(now * 0.7 + f.p * 2) * 30, 13, (0.35 + 0.3 * Math.sin(now * 2.2 + f.p * 5)) * (scene ? 0.25 : 1));
    if (scene) {
      scene.t += dt / T[scene.move]; const live = scene.live = Math.min(1, scene.live + dt / 1.25);
      for (const d of dots) { const [x, y] = d.at(scene.t), e = ease(clamp(live * 1.5 - d.late, 0, 1)); d.x = d.sx + (x - d.sx) * e; d.y = d.sy + (y - d.sy) * e; glow(d.x, d.y, 25 + 2 * Math.sin(now * 5 + d.p), d.a * (0.9 + 0.1 * Math.sin(now * 3 + d.p))); }
    }
    if (prize) glow(prize.x, prize.y, prize.r, 1);
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
  }
  function drawHero(now) {
    if (hero.shape) { const p = hero.pose(hero.t), q = new Path2D(); (hero.shape === 'star' ? star : heart).forEach(() => 0); outline(q, hero.shape); cx.save(); cx.globalAlpha = hero.a; cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(p.k, p.k); cx.shadowColor = '#FFD97A'; cx.shadowBlur = 40; cx.fillStyle = hero.shape === 'star' ? '#FFD45E' : '#FF8FA3'; cx.fill(q); cx.shadowBlur = 0; cx.lineWidth = 7; cx.lineJoin = 'round'; cx.strokeStyle = '#FFF6DA'; cx.stroke(q); cx.restore(); return; }
    const m = ART[hero.sheet], f = Math.floor(((hero.t % 1) + 1) % 1 * m.n); cx.save(); cx.globalAlpha = hero.a * 0.35; cx.fillStyle = '#060A20'; cx.beginPath(); cx.ellipse(hero.x, GROUND, 95 * hero.k, 13, 0, 0, 7); cx.fill(); cx.globalAlpha = hero.a; cx.translate(hero.x, GROUND); cx.scale(hero.dir * hero.k, hero.k); cx.drawImage(pics[hero.sheet + '.webp'], (f % m.c) * m.w, Math.floor(f / m.c) * m.h, m.w, m.h, -m.ox, -m.oy, m.w, m.h); cx.restore();
  }
  const outline = (q, s) => { if (s === 'star') { for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 78 : 172; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } } else for (let i = 0; i < 60; i++) { const t = i / 60 * TAU; q[i ? 'lineTo' : 'moveTo'](10.4 * 16 * Math.sin(t) ** 3 * 0.98, -10.4 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))); } q.closePath(); };

  // ---- one round: the hidden figure, and how many other fireflies fly around it
  const EXTRA = [0, 6, 13, 22, 33, 46, 60];
  function build(kind, level) {
    const dir = pick([1, -1]), x0 = (R() - 0.5) * 120, shape = kind === 'star' || kind === 'heart', move = shape ? 'shape' : kind === 'dog' ? 'dog-walk' : kind === 'run' ? 'child-run' : kind === 'fireflies' ? pick(['child-walk', 'dog-walk']) : 'child-walk', k = shape ? 0.92 + R() * 0.16 : move === 'dog-walk' ? 1.2 + R() * 0.25 : 0.9 + R() * 0.12;
    const pose = (t) => ({ x: x0 + Math.sin(t * TAU) * 34, y: 462 + Math.sin(t * TAU * 2) * 24, r: Math.sin(t * TAU + 1) * 0.42, k }), pts = shape ? (kind === 'star' ? star : heart) : null, fr = shape ? null : PTS[move];
    const where = shape ? (t, j) => { const p = pose(t), c = Math.cos(p.r), s = Math.sin(p.r), q = pts[j]; return [p.x + (q[0] * c - q[1] * s) * k, p.y + (q[0] * s + q[1] * c) * k]; } : (t, j) => { const p = at(fr, t, j); return [x0 + dir * p[0] * k, GROUND + p[1] * k]; };
    const mean = Array.from({ length: N }, (_, j) => { let x = 0, y = 0; for (let i = 0; i < 24; i++) { const p = where(i / 24, j); x += p[0] / 24; y += p[1] / 24; } return [x, y]; }), xs = mean.map((p) => p[0]), ys = mean.map((p) => p[1]), box = [Math.min(...xs) - 20, Math.max(...xs) + 20, Math.min(...ys) - 10, Math.max(...ys) + 10];
    const loose = (j, b) => { const x = b[0] + R() * (b[1] - b[0]), y = b[2] + R() * (b[3] - b[2]); return (t) => { const p = where(t, j); return [x + p[0] - mean[j][0], y + p[1] - mean[j][1]]; }; };      // moves like one joint, but in the wrong place
    const far = () => ({ sx: (R() - 0.5) * Math.min(1300, view.w * 1.1), sy: 140 + R() * 560, late: R() * 0.5, p: R() * TAU, a: 1 }), wide = [-430, 430, 235, 685];
    dots = [...Array.from({ length: N }, (_, j) => ({ ...far(), main: 1, at: kind === 'fireflies' ? loose(j, box) : (t) => where(t, j) })), ...Array.from({ length: EXTRA[level] }, (_, i) => ({ ...far(), at: loose(i % N, wide) }))];
    scene = { t: R(), move, live: 0 }; hero = kind === 'fireflies' ? null : shape ? { shape: kind, a: 0, pose, t: 0 } : { sheet: move, a: 0, x: x0, k, dir, t: 0 };
  }
  const face = (n) => `<img src="img/${n}.webp" alt="">`, svg = (s) => `<svg viewBox="-190 -190 380 380" aria-hidden="true">${s}</svg>`;
  const STAR = svg('<path d="M0-165L46-60 158-50 74 26 100 138 0 78-100 138-74 26-158-50-46-60Z" fill="#FFD45E" stroke="#4A332C" stroke-width="14" stroke-linejoin="round"/>'), HEART = svg('<path d="M0 145C-210 10-150-150-70-140-25-135-5-100 0-75 5-100 25-135 70-140 150-150 210 10 0 145Z" fill="#FF8FA3" stroke="#4A332C" stroke-width="14"/>'), FLIES = svg('<circle r="182" fill="#2B4590" stroke="#4A332C" stroke-width="14"/>' + [[-110, -80], [20, -130], [120, -40], [-40, -10], [70, 70], [-120, 80], [-10, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="42" fill="#FFD45E" opacity=".3"/><circle cx="${x}" cy="${y}" r="20" fill="#FFF3B8"/>`).join(''));
  const O = Object.fromEntries(Object.entries({ mia: face('mia'), dog: face('dog'), fireflies: FLIES, star: STAR, heart: HEART, walk: face('mia-walk'), run: face('mia-run') }).map(([id, html]) => [id, { id, html }]));
  const TASK = { who: { what: 'wwho', opts: (n) => n < 3 ? ['mia', 'dog'] : ['mia', 'dog', 'fireflies'] }, move: { what: 'wmove', opts: () => ['walk', 'run'] }, shape: { what: 'wshape', opts: () => ['star', 'heart'] } };
  const PLAN = ['who', 'who', 'shape', 'who', 'move', 'shape', 'who', 'who', 'move', 'shape', 'who', 'who', 'move', 'shape'];
  async function game() {
    const bar = pips(PLAN.length), lev = { who: 0, move: 0, shape: 0 }, bag = {}, draw = (k, set) => { if (!bag[k]?.length) bag[k] = shuffle(set); return bag[k].pop(); }; let seen = 0;
    for (let n = 0; n < PLAN.length; n++) {
      const task = PLAN[n], q = TASK[task], opts = q.opts(seen), ans = draw(task + opts.length, opts); if (task === 'who') seen++;
      mist = 0.55; build(ans, lev[task]); window.__answer = ans; say(task, { quick: true }); await wait(1300);
      let got; do { got = await choose(opts.map((o) => O[o])); if (got === 'again') { scene.live = 0; say(task); await wait(1200); } } while (got === 'again');
      const ok = got === ans, hidden = lev[task]; note({ skill: task, what: q.what, shown: ['extra', ans, EXTRA[hidden]], chose: [got], ok }); lev[task] = clamp(lev[task] + (ok ? 1 : -1), 0, EXTRA.length - 1);
      play(ok ? 'yes' : 'see'); const line = say((ok ? 'yes-' : 'see-') + ans, { quick: true }); if (hero) hero.t = scene.t;
      const from = dots.map((d) => d.a); await tween(0.9, (t) => { const e = ease(t); mist = 0.55 - 0.45 * e; if (hero) hero.a = e; dots.forEach((d, i) => { d.a = from[i] * (d.main ? 1 - 0.35 * e : 1 - e); }); }); await Promise.all([line, wait(hero ? 900 : 400)]);
      const d0 = dots[0], to = bar.spot(), p = prize = { x: d0.x, y: d0.y, r: 34 }; tween(0.8, (t) => { const e = ease(t); p.x = d0.x + (to.x - d0.x) * e; p.y = d0.y + (to.y - d0.y) * e - Math.sin(t * Math.PI) * 60; }).then(() => { bar.next(); prize = null; });
      await tween(0.8, (t) => { dots.forEach((d) => { d.a = Math.max(0, 0.65 * (1 - t * 1.6)) * (d.main ? 1 : 0); }); if (hero) { if (hero.sheet) { const s = ART[hero.sheet]; hero.x += hero.dir * s.v * s.s * hero.k * 0.016 * MTP.RATE; } hero.a = 1 - ease(t * 1.3 - 0.3); } mist = 0.1 + 0.45 * t; }); scene = null; hero = null; dots = [];
    }
    mist = 0.12; await wait(300); MTP.finish('endfire');
  }
  MTP.load(['night.webp', 'child-walk.webp', 'child-run.webp', 'dog-walk.webp']).then(() => { MTP.start(paint); MTP.setup({ play: game, say: [...Object.keys(TASK), ...Object.keys(O).flatMap((k) => ['yes-' + k, 'see-' + k]), 'endfire'] }); });
})();
