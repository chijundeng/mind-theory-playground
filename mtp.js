// Shared parts of the Mind Theory Playground games: the painted stage, the characters, Axo's voice and the answer buttons.
// Nothing a child does here is stored or sent. Answers live in this page's memory and are gone when it closes.
window.MTP = (() => {
  const $ = (s) => document.querySelector(s), RATE = window.__rate || 1, H = 900;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms / RATE));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const pick = (a) => a[Math.floor(Math.random() * a.length)], shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pics = {}, load = (names) => Promise.all(names.map((n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { pics[n] = i; ok(); }; i.onerror = () => { $('#loud').dataset.t = 'reload'; $('#loud').textContent = LANG.T('reload'); no(new Error('Could not load ' + n)); }; i.src = 'img/' + n + '?v=6'; })));

  // ---- stage: x = 0 is the middle, y runs from 0 to 900
  const cv = $('#stage'), cx = cv.getContext('2d'), view = { w: 1600, s: 1, k: 1 }, spots = new Set();
  let painter = null, last = 0; const anims = new Set();
  function fit() {
    const r = cv.parentElement.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    view.s = Math.max(r.height / H, r.width / 2700); if (r.width / view.s < 1060 && r.height < r.width * 1.2) view.s = r.width / 1060;
    view.w = r.width / view.s; view.top = (H - r.height / view.s) * (r.width / r.height > 1.2 ? 1 : 0.9); view.k = view.s * d; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); for (const f of spots) f(); if (painter) frame(last, true);
  }
  function frame(now, still) {
    const dt = still ? 0 : Math.min(0.05, (now - last) / 1000) * RATE; if (!still) last = now;
    for (const a of [...anims]) a(dt);
    cx.setTransform(view.k, 0, 0, view.k, cv.width / 2, -view.top * view.k); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; painter(cx, dt, now / 1000);
    if (!still) requestAnimationFrame(frame);
  }
  const start = (paint) => { painter = paint; fit(); new ResizeObserver(fit).observe(cv.parentElement); requestAnimationFrame((t) => { last = t; frame(t); }); };
  const tween = (sec, fn) => new Promise((ok) => { let t = 0; const a = (dt) => { t = Math.min(1, t + dt / sec); fn(t); if (t >= 1) { anims.delete(a); ok(); } }; anims.add(a); });
  const back = (img) => cx.drawImage(img, -img.width / 2 * Math.max(1, view.w / img.width), 0, img.width * Math.max(1, view.w / img.width), H);

  // ---- characters
  class Actor {
    constructor(kind, o = {}) { Object.assign(this, { kind, x: 0, y: 735, dir: 1, k: 1.12, on: true, a: 1, sheet: kind + '-stroll', f: 0, mark: null, carry: false }, o); this.stand(); }
    stand() { const m = ART[this.kind + '-stroll']; this.sheet = this.kind + '-stroll'; this.f = Math.round((m.p0 || 0) * m.n) % m.n; }
    get mouth() { const m = ART[this.sheet], q = m.m && m.m[Math.floor(this.f) % m.n]; return q ? { x: this.x + this.dir * (q[0] * m.s + 6) * this.k, y: this.y - (q[1] * m.s - 14) * this.k } : { x: this.x, y: this.y - 80 }; }
    async face(dir) { if (dir === this.dir) return; const m = ART[this.kind + '-turn']; this.sheet = this.kind + '-turn'; await tween(m.n / 30 / 1.5, (t) => { this.f = Math.min(m.n - 1, t * m.n); }); this.dir = dir; this.stand(); }
    // the feet and the road always move together: a whole number of strides, starting and ending in the standing pose
    async walk(x, speed = 1.75) {
      const d = x - this.x; if (Math.abs(d) < 8) return; await this.face(Math.sign(d)); const m = ART[this.kind + '-stroll'], stride = m.v * m.T * m.s * this.k, n = Math.max(1, Math.round(Math.abs(d) / stride)), x0 = this.x; this.sheet = this.kind + '-stroll';
      await tween(Math.max(0.6, n * m.T / speed), (t) => { const e = t < 0.12 ? t * t / 0.24 : t > 0.88 ? 1 - (1 - t) * (1 - t) / 0.24 - 0.12 + 0.0 : t - 0.06, q = clamp(t === 1 ? 1 : e / 0.88, 0, 1); this.x = x0 + d * q; this.f = (((m.p0 || 0) + n * q) % 1) * m.n; }); this.stand();
    }
    async down(name) { const m = ART[`${this.kind}-${name}`]; this.sheet = `${this.kind}-${name}`; await tween(m.i / 30, (t) => { this.f = t * (m.i - 1); }); this.held = name; if (m.l) this.idle = 0; }
    async up() { const m = ART[`${this.kind}-${this.held}`]; if (!this.held) return; this.held = null; const a = m.i + m.l; await tween(m.o / 30, (t) => { this.f = a + t * (m.o - 1); }); this.stand(); }
    // from sitting: a roll on the ground and back to sitting. Anything else the animal is asked to do ends it
    async roll() { if (this.held !== 'sit') return; const s = 'cat-roll', m = ART[s]; this.sheet = s; await tween(m.n / 30, (t) => { if (this.sheet === s) this.f = Math.min(m.n - 1, t * m.n); }); if (this.sheet !== s) return; this.sheet = 'cat-sit'; this.idle = 0; this.f = ART['cat-sit'].i; }
    async play(name) { const m = ART[`${this.kind}-${name}`]; this.held = null; this.sheet = `${this.kind}-${name}`; await tween(m.n / 30, (t) => { this.f = Math.min(m.n - 1, t * m.n); }); this.stand(); }
    draw(dt) {
      if (!this.on || this.a <= 0) return; const m = ART[this.sheet]; if (this.held && m.l) { this.idle = (this.idle + dt * 30) % (2 * m.l - 2); this.f = m.i + (this.idle < m.l ? this.idle : 2 * m.l - 2 - this.idle); }
      const f = Math.floor(this.f) % m.n, k = this.k * 400 / m.s; cx.save(); cx.globalAlpha = this.a * 0.2; cx.fillStyle = '#23301C'; cx.beginPath(); cx.ellipse(this.x, this.y - 2, 92 * this.k * (this.kind === 'cat' ? 0.8 : 1), 13, 0, 0, 7); cx.fill();
      cx.globalAlpha = this.a; cx.translate(this.x, this.y); cx.scale(this.dir * k, k); cx.drawImage(pics[this.sheet + '.webp'], (f % m.c) * m.w, Math.floor(f / m.c) * m.h, m.w, m.h, -m.ox, -m.oy, m.w, m.h); cx.restore();
    }
  }

  // ---- sound: off until the child or a grown-up chooses it
  let sound = false, ac = null, talk = 0;
  const tone = (f, t, d, v = 0.12, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + 0.05); };
  const SOUNDS = { tap: [[523, 0, 0.18]], yes: [[523, 0, 0.5], [659, 0.1, 0.5], [784, 0.2, 0.9], [1047, 0.32, 1.1]], see: [[440, 0, 0.5], [523, 0.16, 0.8]], drop: [[330, 0, 0.12], [247, 0.07, 0.2]], pop: [[392, 0, 0.1], [784, 0.06, 0.25]], end: [[523, 0, 0.6], [659, 0.14, 0.6], [784, 0.28, 0.6], [1047, 0.42, 1.4], [1319, 0.56, 1.6]] };
  const play = (n) => { if (!sound) return; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); for (const [f, t, d] of SOUNDS[n]) { tone(f, t, d); tone(f * 2, t, d * 0.5, 0.03, 'triangle'); } };
  // Axo's voice: every line was recorded in advance, one small file each
  const clips = {}, T = LANG.T; let source = null, last_ = Promise.resolve();
  const clip = (k) => { const id = `${LANG.cur}/${k}`; return clips[id] = clips[id] || fetch(`voice/${id}.m4a?v=9`).then((r) => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => { delete clips[id]; return null; }); };
  const hush = () => { if (source) { source.onended = null; try { source.stop(); } catch { /* already over */ } source.done(); source = null; soft(false); } };
  const speak = (k) => clip(k).then((b) => new Promise((ok) => { if (!b || !sound) return ok(!b ? 'missing' : 0); const n = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination); n.done = ok; n.onended = () => { if (source === n) { source = null; soft(false); } ok(); }; source = n; soft(true); n.start(); setTimeout(ok, b.duration * 1000 + 700); }));
  // music for the end of a game: it follows the short fanfare, stays soft while Axo speaks and goes on until the child moves on
  const track = () => SCORE.GAMES[document.body.dataset.game].world ? ['journey', 41.739138] : ['home', 45];      // file, seconds in one round
  const over = () => document.body.classList.contains('over'); let bgm = null, gain = null, tune = null, turn = 0;
  const score = () => tune = tune || fetch(`music/${track()[0]}.m4a?v=2`).then((r) => { if (!r.ok) throw new Error('music'); return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => { tune = null; return null; });
  const soft = (v) => { if (tgain) tgain.gain.setTargetAtTime(v ? 0.08 : 0.24, ac.currentTime, v ? 0.12 : 0.9); if (gain) gain.gain.setTargetAtTime(v ? 0.16 : 0.55, ac.currentTime, v ? 0.12 : 0.7); };
  async function music() {
    if (!sound || !over()) return; const me = ++turn, [b] = await Promise.all([score(), wait(1100)]); if (!b || me !== turn || !sound || !over() || bgm) return;
    gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination); bgm = ac.createBufferSource(); bgm.buffer = b; bgm.loop = true; bgm.loopStart = 6; bgm.loopEnd = 6 + track()[1]; bgm.connect(gain); bgm.start(); soft(!!source);
  }
  function silence() { turn++; if (!bgm) return; const n = bgm, g = gain; bgm = gain = null; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, 0.12); n.stop(ac.currentTime + 0.7); }
  // quiet music while playing: off until the player turns it on, and remembered on this device. Not in the games that ask for memory of small pieces, for clapping in time or for listening to tones
  const TUNE = { play: 76.8, travel: 80, mystery: 68.571429, night: 65.454535, think: 66.666667 }, NONE = ['connect', 'dance', 'signals'], here = document.body.dataset.game, mood = NONE.includes(here) ? '' : here === 'mystery' ? 'mystery' : ['firefly', 'lanterns', 'four'].includes(here) ? 'night' : SCORE.GAMES[here].world > 1 ? 'think' : SCORE.GAMES[here].world ? 'travel' : 'play';
  let music_ = false, song = null, tgain = null, tnode = null, tturn = 0; try { music_ = localStorage.getItem('mtp-music') === 'on'; } catch { /* not remembered */ }
  const fetchSong = () => song = song || fetch(`music/${mood}.m4a?v=1`).then((r) => { if (!r.ok) throw new Error('music'); return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => { song = null; return null; });
  const playing = () => document.body.classList.contains('playing') && !(over() && sound);      // at the end the closing music takes over
  async function tuneOn() {
    if (!mood || !music_ || !playing()) return; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const me = ++tturn, b = await fetchSong(); if (!b || me !== tturn || !music_ || !playing() || tnode) return;
    tgain = ac.createGain(); tgain.gain.value = 0; tgain.connect(ac.destination); tnode = ac.createBufferSource(); tnode.buffer = b; tnode.loop = true; tnode.loopStart = 6; tnode.loopEnd = 6 + TUNE[mood]; tnode.connect(tgain); tnode.start(); soft(!!source);
  }
  function tuneOff(sec = 0.25) { tturn++; if (!tnode) return; const n = tnode, g = tgain; tnode = tgain = null; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, sec); n.stop(ac.currentTime + sec * 6); }
  function setMusic(v) { music_ = v; $('#music')?.setAttribute('aria-pressed', v); try { localStorage.setItem('mtp-music', v ? 'on' : 'off'); } catch { /* not remembered */ } if (v) tuneOn(); else tuneOff(); }
  document.addEventListener('visibilitychange', () => { if (bgm || tnode) document.hidden ? ac.suspend() : ac.resume(); });
  function setSound(v) { sound = v; const b = $('#sound'); b.setAttribute('aria-pressed', v); if (!v) { hush(); silence(); if (over()) tuneOn(); } else { if (over()) tuneOff(); ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); prefetch(); music(); } }
  // Axo says one or more lines (keys from the language file); resolves when they were heard, or when there was time to read them
  const text = (keys) => [].concat(keys).map((k) => T('say.' + k)).join(LANG.cur === 'zh' ? '' : ' ');
  function say(keys, o = {}) {
    const me = ++talk, axo = $('#axo'), words = text(keys), wide = LANG.cur === 'zh' ? 3 : 1; now = keys; $('#say').textContent = words; axo.classList.add('speaking'); hush();
    const read = wait(700 + words.length * wide * (o.quick ? 28 : 46)); const all = (async () => { if (!sound) return read; for (const k of [].concat(keys)) { if (me !== talk) return; if (await speak(k) === 'missing') return read; } return wait(120); })();
    return last_ = all.then(() => { if (me === talk) axo.classList.remove('speaking'); });
  }
  const quiet = () => last_;      // resolves when Axo has finished the line
  // phones: the sentence has a fixed place, so a long one gets smaller letters instead of pushing the picture away
  const slim = matchMedia('(max-aspect-ratio:12/13) and (max-width:640px)'), fitTalk = () => { const p = $('#say'), b = $('.talk'); p.style.fontSize = ''; if (!slim.matches || !document.body.classList.contains('playing')) return; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetHeight > b.clientHeight && s > 11.5) p.style.fontSize = (s -= 0.5) + 'px'; };
  new MutationObserver(fitTalk).observe($('#say'), { childList: true, characterData: true, subtree: true }); addEventListener('resize', fitTalk);
  let now = null; LANG.onchange(() => { if (now) $('#say').textContent = text(now); if (choosing) choosing.label(); if (sound) prefetch(); });
  let lines = []; const prefetch = async () => { for (const k of lines) await clip(k); await score(); };
  // ---- one tap answers: picture buttons below the stage, or things on the stage itself
  let choosing = null;
  function choose(options, again = true) {
    const box = $('#answers'), over = $('#spots'); box.replaceChildren(); over.replaceChildren(); $('#again').disabled = !again;
    return new Promise((ok) => {
      const done = (id) => { if (!choosing) return; choosing = null; spots.clear(); $('#again').disabled = true; play('tap'); box.classList.remove('on'); document.body.classList.remove('hov'); over.replaceChildren(); setTimeout(() => { if (!choosing) box.replaceChildren(); }, 180); ok(id); }; choosing = { done, options, label: () => document.querySelectorAll('#answers [data-id],#spots [data-id]').forEach((b) => { const o = options.find((q) => q.id === b.dataset.id); b.querySelector('span').textContent = T(o.label || o.id); if (b.className === 'spot') b.setAttribute('aria-label', T(o.label || o.id)); }) };
      options.forEach((o, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.id = o.id;
        if (o.spot) { b.className = 'spot'; b.setAttribute('aria-label', T(o.label || o.id)); b.innerHTML = `<span>${T(o.label || o.id)}</span>`; const put = () => { const [x, y, w, h] = o.spot; Object.assign(b.style, { left: `${(x - w / 2 + view.w / 2) * view.s}px`, top: `${(y - h - view.top) * view.s}px`, width: `${w * view.s}px`, height: `${h * view.s}px` }); }; put(); spots.add(put); over.append(b); }
        else { b.className = 'pic' + (o.wide ? ' wide' : ''); b.innerHTML = `${o.html}<span>${T(o.label || o.id)}</span>`; box.append(b); }
        b.style.setProperty('--i', i); b.onclick = () => done(o.id);
      });
      requestAnimationFrame(() => box.classList.add('on'));
    });
  }
  // several taps in a row on the same buttons; ends after n taps, or when stop() is called
  function pad(options, n, tap) {
    const box = $('#answers'), got = []; box.replaceChildren(); $('#again').disabled = true; let end; const all = new Promise((ok) => { end = () => { if (!choosing) return; choosing = null; box.classList.remove('on'); setTimeout(() => { if (!choosing) box.replaceChildren(); }, 180); ok(got); }; });
    choosing = { options, label: () => box.querySelectorAll('[data-id]').forEach((b) => { b.querySelector('span').textContent = T(b.dataset.id); }), done: (id) => { if (got.length >= n || !choosing) return; got.push({ id, at: performance.now() }); tap(id, got.length); if (got.length >= n) setTimeout(end, 260 / RATE); } };
    options.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = o.id; b.className = 'pic'; b.style.setProperty('--i', i); b.innerHTML = `${o.html}<span>${T(o.id)}</span>`; b.onpointerdown = (e) => { e.preventDefault(); choosing?.done(o.id); }; b.onclick = (e) => { if (e.detail === 0) choosing?.done(o.id); }; box.append(b); });
    requestAnimationFrame(() => box.classList.add('on')); return { all, end };
  }
  addEventListener('pointermove', (e) => { if (choosing && e.pointerType === 'mouse' && (e.movementX || e.movementY)) document.body.classList.add('hov'); });      // no highlight left over from the last answer
  addEventListener('keydown', (e) => { if (!choosing || document.querySelector('dialog[open]')) return; const o = choosing.options[+e.key - 1]; if (o) choosing.done(o.id); });

  // ---- frame around a game
  function pips(n) { log.length = 0; $('#pips').innerHTML = '<i></i>'.repeat(n); let at = 0; return { next() { const p = $('#pips').children[at++]; if (p) p.classList.add('on'); $('#pips').setAttribute('aria-label', T('rounds', { a: at, b: n })); } , spot() { const r = $('#pips').children[at]?.getBoundingClientRect(), c = cv.getBoundingClientRect(); return r ? { x: (r.left + r.width / 2 - c.left) / view.s - view.w / 2, y: (r.top + r.height / 2 - c.top) / view.s + view.top } : { x: 0, y: 0 }; } }; }
  const log = []; const note = (r) => log.push(r);
  const fact = (q) => T(q[0], Object.fromEntries(q.slice(1).map((v, i) => ['ab'[i], typeof v === 'number' ? v : T(v)])));
  function listing() { const t = $('#rounds'); t.innerHTML = log.length ? `<table><thead><tr>${['hround', 'hwhat', 'hshown', 'hchose', 'hok'].map((k) => `<th>${T(k)}</th>`).join('')}</tr></thead><tbody>` + log.map((r, i) => `<tr><td>${i + 1}</td><td>${T(r.what)}</td><td>${fact(r.shown)}</td><td>${fact(r.chose)}</td><td>${T(r.ok ? 'oky' : 'okn')}</td></tr>`).join('') + '</tbody></table>' : `<p>${T('empty')}</p>`; }
  function grown() { listing(); $('#grown').showModal(); }
  function cover(show) { $('#cover').hidden = !show; document.body.classList.toggle('playing', !show); if (!show) tuneOn(); }
  function setup({ play: go, say: all }) { lines = all;
    $('#sound').onclick = () => { setSound(!sound); play('tap'); }; if ($('#music')) { $('#music').onclick = () => setMusic(!music_); $('#music').setAttribute('aria-pressed', music_); } $('#again').onclick = () => choosing?.done('again'); $('#info').onclick = grown; document.querySelectorAll('[data-grown]').forEach((b) => { b.onclick = grown; }); $('#grown .x').onclick = () => $('#grown').close();
    $('#loud').onclick = () => { setSound(true); play('yes'); cover(false); go(); }; $('#quiet').onclick = () => { setSound(false); cover(false); go(); }; $('#more').onclick = () => { $('#end').hidden = true; document.body.classList.remove('over'); silence(); tuneOn(); go(); };
    setSound(false); $('#loud').dataset.t = 'loud'; $('#loud').textContent = T('loud'); $('#loud').disabled = $('#quiet').disabled = false;
  }
  function finish(key) {
    play('end'); SCORE.save(document.body.dataset.game, log); document.body.classList.add('over'); if (sound) tuneOff(0.5); let done = false; const show = () => { if (!document.body.classList.contains('over')) return;
      const t = SCORE.total(log), W = SCORE.GAMES[document.body.dataset.game].world, left = SCORE.left(W), all = SCORE.set(W).length; $('#endtext').textContent = text(key);
      $('#result').innerHTML = `<span class="stars" role="img" aria-label="${T('stars', { a: t.stars })}">${[1, 2, 3].map((i) => `<svg class="${i <= t.stars ? 'on' : ''}" style="--i:${i}" viewBox="0 0 24 24"><path d="M12 2.300l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z"/></svg>`).join('')}</span><b>${T('points', { a: t.right, b: t.all })}</b>`;
      const go = $('#toreport'); go.textContent = left.length ? T('next', { a: T(left[0]) }) : T(W === 1 ? 'others' : 'seereport'); go.href = left.length || W !== 1 ? `${left.length ? left[0] : 'report'}.html?lang=${LANG.cur}` : `./?lang=${LANG.cur}`; $('#toward').textContent = W ? (left.length ? T(W > 1 ? 'gems' : 'lights', { a: all - left.length, b: all }) : T(W > 1 ? 'allgems' : 'alllights')) : left.length ? `${T('progress', { a: all - left.length, b: all })}${LANG.cur === 'zh' ? '。' : '.'}` : ''; const rep = $('#rep'); rep.href = `report.html?lang=${LANG.cur}`; rep.hidden = !left.length && W !== 1; };
    show(); LANG.onchange(show); $('#end').hidden = false; $('#toreport').focus(); say(key); music();
  }
  LANG.apply();
  return { $, wait, clamp, ease, pick, shuffle, pics, load, cx, view, H, start, tween, back, Actor, play, say, quiet, choose, pad, tone: (f, d = 0.3) => { if (sound) { tone(f, 0, d); tone(f * 2, 0, d * 0.5, 0.03, 'triangle'); } }, pips, note, log, setup, finish, RATE };
})();
