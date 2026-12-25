// Ball Detective: what does the dog know? Easy to hard, after the Theory of Mind scale of Wellman & Liu (2004); stories and drawings are our own.
(() => {
  const { $, wait, clamp, ease, pick, shuffle, pics, cx, view, tween, back, Actor, play, say, quiet, choose, pips, note } = MTP;
  const BOX = ['basket', 'crate', 'pot'], W = 230, HT = 230, BY = 806;
  let boxes = [], ball = null, bush = false, foods = [], gift = null, marks = [], into = null; const dog = new Actor('dog', { on: false }), cat = new Actor('cat', { on: false, k: 1.15 });
  const LOW = 960, EARS = 884, EYES = 842;      // the dog behind the fence: hidden, ears up, eyes over the top
  const img = (n, x, y, w, h) => cx.drawImage(pics[n], x - w / 2, y - h, w, h), edge = () => Math.min(view.w / 2, 1000) + 230;
  const shade = (x, y, w) => { cx.save(); cx.globalAlpha = 0.2; cx.fillStyle = '#23301C'; cx.beginPath(); cx.ellipse(x, y - 4, w, 15, 0, 0, 7); cx.fill(); cx.restore(); };
  const drawBall = () => { if (!ball) return; if (ball.by) { const m = ball.by.mouth; ball.x = m.x + (ball.by === cat ? 15 * cat.dir : 0); ball.y = m.y + (ball.by === cat ? 27 : 20); } cx.save(); cx.translate(ball.x, ball.y - 32); cx.rotate(ball.r || 0); cx.drawImage(pics['ball.svg'], -34, -34, 68, 68); cx.restore(); };
  const reach = (who, b) => { into = { who, b, x: who.x }; };      // an animal with its head in a box is drawn between the back and the front of that box, until it walks away
  function paint(_, dt, now) {
    back(pics['day.webp']); cx.globalAlpha = 1; if (into && (into.who.x !== into.x || /turn/.test(into.who.sheet))) into = null; const w = into && into.who, held = w && ball && ball.by === w;
    for (const a of cat.back ? [cat, dog] : [dog, cat]) if (a !== w) { if (!a.fence) a.draw(dt); else { cx.save(); cx.beginPath(); cx.rect(-3000, -200, 6000, bush.y + 188); cx.clip(); a.draw(dt); cx.restore(); } } if (ball && !ball.in && !held) drawBall();
    for (const b of boxes) { shade(b.x, BY + 4, 118); const hop = Math.abs(Math.sin(b.shake || 0)) * 10; img(b.id + '-back.svg', b.x, BY - hop, W, HT); if (ball && ball.in === b) drawBall(); if (w && into.b === b) { w.draw(dt); if (held) drawBall(); } img(b.id + '-front.svg', b.x, BY - hop, W, HT); }
    for (const f of foods) { shade(f.x, BY + 4, 100); img(f.id + '.svg', f.x, BY, 210, 210); }
    if (gift) { const g = gift; shade(g.x, g.y + 4, 110); if (g.open > 0) { img('gift-body.svg', g.x, g.y, W, HT); if (g.duck) img('duck.svg', g.x, g.y - 24 - 116 * ease(g.open), 150, 128); img('gift-front.svg', g.x, g.y, W, HT); cx.save(); cx.translate(g.x + 96 * ease(g.open), g.y - 120 * ease(g.open)); cx.rotate(0.7 * ease(g.open)); img('gift-lid.svg', 0, 0, W, HT); cx.restore(); } else img('gift.svg', g.x, g.y, W, HT); }
    if (bush) { shade(bush.x, bush.y + 12, 240); cx.drawImage(pics['hedge.webp'], bush.x - 245, bush.y - 177, 490, 189); }      // on our side of the road: whoever passes behind it is covered down to the feet
    for (const m of marks) { const a = m.who, p = ease(m.p), y = a.y - (a.kind === 'cat' ? 232 : 330) + Math.sin(now * 3) * 4, x = a.x + a.dir * 74; cx.save(); cx.translate(x, y); cx.scale(p, p); cx.fillStyle = '#fff'; cx.strokeStyle = '#4A332C'; cx.lineWidth = 5; cx.beginPath(); if (m.think) { cx.arc(-34 * a.dir, 88, 7, 0, 7); cx.moveTo(-12 * a.dir, 72); cx.arc(-22 * a.dir, 70, 11, 0, 7); } cx.moveTo(62, 0); cx.ellipse(0, 0, 74, 58, 0, 0, 7); cx.stroke(); cx.fill(); if (m.pic) cx.drawImage(pics[m.pic], -44, /duck/.test(m.pic) ? -40 : -50, 88, /duck/.test(m.pic) ? 80 : 88); else { cx.fillStyle = m.col || '#7A5CC0'; cx.font = '700 78px "Baloo 2",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(m.txt, 0, 8); } cx.restore(); }
  }
  const mark = (who, o) => { const m = { who, p: 0, ...o }; marks = marks.filter((q) => q.who !== who); marks.push(m); play('pop'); return tween(0.28, (t) => { m.p = t; }); }, clear = () => { marks = []; };
  // ---- little actions the stories are made of
  const side = (b, who = dog) => { const d = who === cat ? 138 : 190; return b.x < -20 ? b.x + d : b.x - d; };      // where to stand beside a box
  const inside = (b) => ({ x: b.x, y: BY - 40, box: b });
  async function put(who, b) { reach(who, b); await who.down('sniff'); const x = ball.x, y = ball.y, to = inside(b); ball.by = null; ball.in = b; play('drop'); tween(0.35, (t) => { b.shake = t * Math.PI; }); await tween(0.2, (t) => { ball.x = x + (to.x - x) * t; ball.y = y + (to.y - y) * t; }); await wait(150); await who.up(); }      // head into the box, let go, up again
  async function fetchBall(who, b) { await who.walk(side(b, who)); await who.face(Math.sign(b.x - who.x) || 1); reach(who, b); await who.down('sniff'); if (ball.in === b) { tween(0.3, (t) => { b.shake = t * Math.PI; }); ball.in = null; ball.by = who; play('pop'); } await wait(450); await who.up(); }      // head into the box, up again with the ball
  async function steal(b, c) { await fetchBall(cat, b); await cat.walk(side(c, cat)); await cat.face(Math.sign(c.x - cat.x) || 1); await put(cat, c); await wait(250); }
  const away = async () => { await dog.walk(-edge()); dog.on = false; }, back2 = async (x) => { dog.on = true; await dog.walk(x); };
  function lay(n) { const ids = shuffle(BOX).slice(0, n), xs = n === 2 ? [-275, 275] : [-340, 0, 340]; boxes = ids.map((id, i) => ({ id, x: xs[i] })); }
  function reset() { clear(); into = null; boxes = []; foods = []; gift = null; ball = null; bush = false; for (const a of [dog, cat]) { a.held = null; a.on = false; a.back = false; a.fence = false; a.dir = 1; a.y = 735; a.k = a === cat ? 1.15 : 1.12; a.stand(); } }
  const spot = (b) => ({ id: b.id, spot: [b.x, (b.y || BY) + 14, 256, 262] }), yes = () => pick(['yes1', 'yes2', 'yes3']);
  async function ask(key, opts) { await quiet(); window.__q = key; say(key, { quick: true }); await wait(500); return choose(opts); }
  const home = () => { dog.x = -edge(); dog.dir = 1; cat.x = edge(); cat.dir = -1; };

  // the dog hides his ball; then the cat moves it, seen or not seen by the dog
  async function hide(b, n) { home(); ball = { x: 0, y: 0, by: dog }; dog.on = true; cat.on = true; cat.x = (side(b) > 0 ? -1 : 1) * (n === 2 ? 130 : 175); if (bush) cat.x = 520; cat.y = 712; cat.back = true; cat.dir = cat.x > 0 ? -1 : 1; cat.down('sit'); const s = say('put-' + b.id); await dog.walk(side(b)); await dog.face(Math.sign(b.x - dog.x)); await put(dog, b); await s; }
  async function find(b, sure) { if (sure) { await fetchBall(dog, b); await dog.play('jump'); return; } await fetchBall(dog, b); await mark(dog, { txt: '?' }); await wait(700); clear(); }
  const STORY = {
    async where() {      // warm-up: remembering
      lay(2); const [b] = shuffle(boxes); window.__answer = [b.id]; await hide(b, 2); return { skill: 'remember', what: 'wwhere', shown: ['hin', b.id], ask: ['where'], ans: [b.id], opts: boxes.map((q) => spot(q)), end: async () => find(b, true) };
    },
    async want() {      // people can want different things
      foods = shuffle(['carrot', 'cookie']).map((id, i) => ({ id, x: i ? 230 : -230 })); const mine = await ask('snack', foods.map((f) => spot(f))); if (mine === 'again') { return 'again'; } const other = mine === 'carrot' ? 'cookie' : 'carrot', f = foods.find((q) => q.id === other); window.__answer = [other]; home(); cat.on = true; cat.y = 725; await say('good'); await cat.walk(0); mark(cat, { pic: other + '.svg' }); await say('loves-' + other); clear();
      return { skill: 'want', what: 'wwant', shown: ['hwant', mine, other], ask: ['snacktime'], ans: [other], opts: foods.map((q) => spot(q)), end: async () => { await cat.walk(f.x > 0 ? f.x - 130 : f.x + 130); await cat.face(Math.sign(f.x - cat.x)); await mark(cat, { txt: '♥', col: '#E8505F' }); await wait(700); clear(); await cat.face(-cat.dir); await cat.down('sit'); await cat.roll(); await wait(300); } };
    },
    async know(saw) {      // seeing leads to knowing
      gift = { x: 0, y: 712, open: 0, duck: true }; home(); dog.y = 672; if (saw) { dog.on = true; await dog.walk(-270); await dog.down('sit'); }
      let t = await ask('present', [{ id: 'open', spot: [0, gift.y + 14, 260, 250] }]); if (t === 'again') return 'again'; play('yes'); await tween(0.6, (q) => { gift.open = q; }); await say(saw ? 'ducksaw' : 'duckclose'); await tween(0.5, (q) => { gift.open = 1 - q; });
      if (saw) { await dog.up(); const l = say('drink'); await away(); await l; await wait(400); say('again', { quick: true }); } else say('comes'); await back2(-270); await dog.down('sit'); const ans = saw ? 'yes' : 'no'; window.__answer = [ans];
      return { skill: 'know', what: 'wknow', shown: [saw ? 'hlook' : 'hnolook'], ask: ['know'], ans: [ans], opts: [{ id: 'yes', html: '<img src="img/dog-duck.webp" alt="">' }, { id: 'no', html: '<img src="img/dog-what.webp" alt="">' }], end: async () => { await dog.up(); if (saw) await mark(dog, { pic: 'duck.svg', think: 1 }); else await mark(dog, { txt: '?', think: 1 }); await wait(900); await tween(0.6, (q) => { gift.open = q; }); clear(); await dog.play('jump'); } };
    },
    async move(n, saw, hint) {      // a belief can be true or out of date
      lay(n); const [b, c] = shuffle(boxes); await hide(b, n); const swap = async () => { const l = say((saw ? 'seen-' : hint ? 'unseen-' : 'moves-') + c.id); cat.back = false; await cat.up(); await steal(b, c); await cat.walk(edge()); cat.on = false; await l; };
      if (saw) { await dog.walk(-470); await dog.face(1); await dog.down('sit'); await swap(); await dog.up(); } const l = say('drink'); await away(); await l; if (!saw) await swap(); say('back'); await back2(n === 2 ? 0 : -170); await dog.down('sit'); const first = saw ? c : b; window.__answer = [first.id, c.id];
      return { skill: 'believe', what: saw ? 'wtrue' : 'wfalse', shown: [saw ? 'hsaw' : 'hnosaw'], ask: ['first', 'really'], ans: [first.id, c.id], opts: boxes.map((q) => spot(q)), end: async () => { await dog.up(); await find(first, first === c); if (first !== c) { say('in-' + c.id, { quick: true }); await find(c, true); } } };
    },
    async think(cs) { let rise;      // what the cat thinks that the dog thinks; cs: the cat notices the dog peeking
      lay(2); boxes.forEach((q, i) => { q.x = i ? 400 : 50; }); await wait(80); const [b, c] = cs ? shuffle(boxes) : boxes; bush = { x: -Math.min(view.w / 2 - 175, 600), y: 812 }; await hide(b, 2); cat.y = 712;
      // the dog leaves; when the cat has turned her back he comes up behind the flower fence: his body stays hidden, only his eyes and ears look over it
      const l = say('peek'), turned = (async () => { await wait(900); await cat.up(); await cat.walk(side(b, cat)); await cat.face(1); })(); await dog.walk(-edge()); await turned; dog.fence = true; dog.dir = 1; dog.stand(); dog.x = bush.x + 60; dog.y = LOW; await dog.down('sit'); rise = (y, s = 0.5) => { const y0 = dog.y; return tween(s, (t) => { dog.y = y0 + (y - y0) * ease(t); }); }; await rise(EARS, 0.5); await wait(450); await rise(EYES, 0.45); await l; await wait(350);
      const m = say(['moves-' + c.id, cs ? 'catsees' : 'catmiss']); cat.back = false; await steal(b, c); if (cs) { await cat.face(-1); await mark(cat, { txt: '!' }); await wait(1100); } else await wait(300); await m; clear(); await rise(LOW, 0.4); if (Math.abs(cat.x - 225) > 50) await cat.walk(225); await cat.face(cs ? -1 : 1); await cat.down('sit'); const ans = cs ? c : b; window.__answer = [ans.id, c.id];
      return { skill: 'think', what: 'wthink', shown: [cs ? 'hcs' : 'hcu'], ask: ['catthinks', 'really'], ans: [ans.id, c.id], opts: boxes.map((q) => spot(q)), end: async () => { const s = say('peeked'); await dog.up(); const y0 = dog.y; await tween(0.35, (t) => { dog.y = y0 + (735 - y0) * ease(t); }); dog.fence = false; const aside = (async () => { if (c.x < 200) return; await cat.up(); await cat.walk(-90); await cat.face(1); await cat.down('sit'); })(); await dog.walk(side(c)); await aside; if (!cs) mark(cat, { txt: '!' }); await find(c, true); clear(); await s; } };
    },
  };
  async function round(make, bar) {
    let s, got; for (;;) { reset(); s = await make(); if (s === 'again') continue; got = []; let again = false; for (const q of s.ask) { const a = await ask(q, s.opts); if (a === 'again') { again = true; break; } got.push(a); await wait(250); } if (!again) break; }
    const ok = got.every((g, i) => g === s.ans[i]), first = got[0] === s.ans[0]; note({ skill: s.skill, followed: s.ans.length > 1 ? got[1] === s.ans[1] : undefined, what: s.what, shown: s.shown, chose: got.length > 1 ? ['hboth', ...got] : [got[0]], ok }); play(ok ? 'yes' : 'see'); const l = say(ok ? yes() : 'watch', { quick: true }); await l; await s.end(); bar.next(); await wait(500); return first;
  }
  async function game() {
    const tf = shuffle([true, false]), PLAN = [() => STORY.where(), () => STORY.want(), () => STORY.know(false), () => STORY.know(true), () => STORY.move(2, true), () => STORY.move(2, false, true)], bar = pips(10), res = [];
    for (const p of PLAN) res.push(await round(p, bar)); for (const saw of tf) res.push([await round(() => STORY.move(3, saw), bar), saw]);
    const ready = res[5] || res.slice(6).some((r) => !r[1] && r[0]), last = shuffle([true, false]); for (const v of last) await round(ready ? () => STORY.think(v) : () => STORY.move(ready ? 3 : 2, v, true), bar);      // the hardest stories only for children who are ready for them
    MTP.finish('endball');
  }
  const need = ['day.webp', 'hedge.webp', 'ball.svg', 'carrot.svg', 'cookie.svg', 'duck.svg', 'gift.svg', 'gift-body.svg', 'gift-front.svg', 'gift-lid.svg', ...BOX.flatMap((b) => [b + '-back.svg', b + '-front.svg']), ...['dog-stroll', 'dog-turn', 'dog-sit', 'dog-sniff', 'dog-jump', 'cat-stroll', 'cat-turn', 'cat-sit', 'cat-sniff', 'cat-roll'].map((s) => s + '.webp')];
  MTP.load(need).then(() => { reset(); home(); dog.on = cat.on = true; dog.x = -430; cat.x = 420; cat.dir = -1; dog.down('sit'); cat.down('sit'); ball = { x: 0, y: 770 }; (async () => { await wait(5000); while (!$('#cover').hidden) { await cat.roll(); await wait(24000); } })();      /* while the start card waits, the cat rolls now and then */ MTP.start(paint); MTP.setup({ play: game, say: [...['put', 'seen', 'unseen', 'moves', 'in'].flatMap((k) => BOX.map((b) => `${k}-${b}`)), 'where', 'yes1', 'yes2', 'yes3', 'watch', 'snack', 'good', 'loves-carrot', 'loves-cookie', 'snacktime', 'present', 'ducksaw', 'duckclose', 'drink', 'again', 'comes', 'know', 'back', 'first', 'really', 'peek', 'catsees', 'catmiss', 'peeked', 'catthinks', 'endball'] }); });
})();
