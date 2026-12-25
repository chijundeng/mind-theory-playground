// The story stage shared by the later games: things that appear, move and vanish, and rounds of one or two questions.
window.TALE = (() => {
  const { $, wait, ease, pics, cx, view, tween, back, play, say, quiet, choose, pips, note, pick } = MTP, art = {}; let bg = null, items = [], extra = null, clock = 0;
  const art1 = (n) => art[n] || (art[n] = (() => { const i = new Image(); i.ready = new Promise((ok) => { i.onload = ok; i.onerror = ok; }); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PICS.get(n)); return i; })()), need = (l) => Promise.all(l.map((n) => art1(n).ready));
  const inline = (n) => PICS.get(n), P = (id, pic = id, label) => ({ id, label, wide: /^(tray|photo)/.test(pic), html: inline(pic) }), at = (it, label, id = it.id) => ({ id, label, spot: [it.x, it.y + 16, it.w * 1.12 + 20, h(it) + 34] });
  // many pictures have empty room below them: measured once, so that whatever stands on the ground really touches it
  const foot = (i) => { if (i.foot !== undefined) return i.foot; const c = document.createElement('canvas'), w = c.width = 120, H = c.height = Math.max(1, Math.round(120 * i.naturalHeight / i.naturalWidth)), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, w, H); let y = H - 1; try { const d = g.getImageData(0, 0, w, H).data; for (; y > 0; y--) { let hit = 0; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) hit++; if (hit > 2) break; } } catch { y = H - 1; } return i.foot = (H - 1 - y) / 120; };
  const gap = (it) => { const i = art1(it.pic); return it.shade === 0 || it.medal || it.air || it.card || !i.naturalWidth ? 0 : foot(i) * it.w; };
  const h = (it) => { if (it.medal) return it.w; const i = art1(it.pic); return it.w * (i.naturalHeight || 1) / (i.naturalWidth || 1); };
  function add(pic, o) { const it = { pic, id: pic, x: 0, y: 700, w: 180, a: 1, r: 0, k: 1, z: 0, ...o }; it.beat = it.x; art1(pic); items.push(it); return it; }
  const drop = (...l) => { items = items.filter((i) => !l.includes(i)); }, clear = () => { items = []; extra = null; };
  const to = (it, goal, sec = 0.5, arc = 0) => { const from = Object.fromEntries(Object.keys(goal).map((k) => [k, it[k]])), y0 = from.y ?? it.y; return tween(sec, (t) => { const e = ease(t); for (const k in goal) it[k] = from[k] + (goal[k] - from[k]) * e; if (arc) it.y = y0 + ((goal.y ?? y0) - y0) * e - Math.sin(t * Math.PI) * arc; }); };
  const pop = async (pic, o) => { const it = add(pic, { ...o, k: 0.01 }); play('pop'); await tween(0.34, (t) => { it.k = t < 0.7 ? ease(t / 0.7) * 1.1 : 1.1 - 0.1 * ease((t - 0.7) / 0.3); }); return it; }, gone = async (...l) => { await Promise.all(l.map((i) => to(i, { a: 0 }, 0.3))); drop(...l); }, shake = (it, sec = 0.5) => tween(sec, (t) => { it.r = Math.sin(t * 26) * 0.07 * (1 - t); });
  function draw(it, now) {
    if (it.draw) return it.draw(clock); const i = art1(it.pic); if (!i.complete || !i.naturalWidth || it.a <= 0) return; const H = h(it), y = it.y + (it.bob ? Math.sin(now * 2.2 + it.beat) * it.bob : 0); cx.save(); cx.globalAlpha = it.a;
    if (it.shade !== 0 && !it.medal && !it.card && !it.air) { cx.save(); cx.globalAlpha = it.a * 0.2; cx.fillStyle = '#23301C'; cx.beginPath(); cx.ellipse(it.x, it.y - 3, it.w * 0.42 * it.k, 12, 0, 0, 7); cx.fill(); cx.restore(); }
    cx.translate(it.x, y - (it.medal || it.air || it.card ? H / 2 : 0) + gap(it) * it.k); cx.rotate(it.r); cx.scale(it.k * (it.flip ? -1 : 1), it.k);
    if (it.medal) { const R = it.w / 2; cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fillStyle = it.tint || '#CDEAF7'; cx.fill(); cx.save(); cx.clip(); const w = it.w * 0.86, H2 = w * i.naturalHeight / i.naturalWidth; cx.drawImage(i, -w / 2, R - H2 + it.w * 0.03, w, H2); cx.restore(); cx.lineWidth = 15; cx.strokeStyle = '#4A332C'; cx.stroke(); cx.lineWidth = 7; cx.strokeStyle = '#fff'; cx.stroke(); }
    else if (it.card) { const w = it.w; cx.beginPath(); cx.roundRect(-w / 2, -H / 2, w, H, 26); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 6; cx.strokeStyle = '#4A332C'; cx.stroke(); cx.drawImage(i, -w * 0.41, -H * 0.41, w * 0.82, H * 0.82); }
    else cx.drawImage(i, -it.w / 2, it.air ? -H / 2 : -H, it.w, H);
    cx.restore();
  }
  function paint(_, dt, now) { clock += dt; back(pics[bg + '.webp']); cx.globalAlpha = 1; if (extra) extra(clock, dt, 0); for (const it of [...items].sort((a, b) => a.z - b.z)) { if (it.actor) it.actor.draw(dt); else draw(it, now); } }
  const actor = (a, z = 0) => { items.push({ actor: a, z }); return a; };
  async function ask(q) { await quiet(); await need([]); say(q.say, { quick: true }); window.__q = q.say; window.__answer = q.ans; await wait(450); return choose(q.opts); }
  // one round: a story, then its questions; every question may carry its own skill
  async function round(make, bar) {
    let s, got; for (;;) { clear(); s = await make(); if (s === 'again') continue; got = []; let again = false; for (const q of s.qs) { if (q.before) await q.before(got); const g = await ask(q); if (g === 'again') { again = true; break; } got.push(g); await wait(200); } if (!again) break; }
    const right = s.qs.map((q, i) => (typeof q.ans === 'function' ? q.ans(got) : q.ans) === got[i]), all = right.every(Boolean), name = (q, g) => { const o = q.opts.find((k) => k.id === g); return o.label || o.id; };
    if (s.qs[0].skill) s.qs.forEach((q, i) => note({ skill: q.skill, what: 'sk-' + q.skill, shown: q.shown || s.shown, chose: [name(q, got[i])], ok: right[i] })); else note({ skill: s.skill, what: 'sk-' + s.skill, shown: s.shown, chose: got.length > 1 ? ['h-two', name(s.qs[0], got[0]), name(s.qs[1], got[1])] : [name(s.qs[0], got[0])], ok: all });
    if (!s.plain) { play(all ? 'yes' : 'see'); await say(all ? pick(['yes1', 'yes2', 'yes3']) : 'watch', { quick: true }); } if (s.end) await s.end(all, got); await wait(350); bar.next(); return all;
  }
  async function run(plan, end) { const bar = pips(plan.length); for (const p of plan) await round(p, bar); clear(); MTP.finish(end); }
  const EN = ['yes1', 'yes2', 'yes3', 'watch'];
  function open(o) { bg = o.bg; const sheets = o.actors ? ['dog-stroll', 'dog-turn', 'dog-sit', 'dog-sniff', 'dog-jump', 'cat-stroll', 'cat-turn', 'cat-sit', 'cat-sniff', 'cat-roll'].filter((s) => o.actors.some((a) => s.startsWith(a))).map((s) => s + '.webp') : []; return MTP.load([bg + '.webp', ...(o.more || []).map((n) => n + '.webp'), ...sheets]).then(() => { if (o.first) o.first(); MTP.start(paint); MTP.setup({ play: o.play, say: [...EN, ...o.say] }); }); }
  return { art: art1, set bg(v) { bg = v; }, need, add, pop, drop, gone, clear, to, shake, actor, P, at, h, gap, run, round, open, ask, set extra(f) { extra = f; }, get clock() { return clock; }, set clock(v) { clock = v; }, lines: EN };
})();
