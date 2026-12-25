// The report as one picture, for phones: drawn here on the device from what the report page shows, and never sent anywhere.
window.SNAP = (() => {
  const $ = (s) => document.querySelector(s), W = 600, M = 28, INK = '#33262B', LINE = '#4A332C', HEAD = '"Baloo 2","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif', BODY = '"Andika","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
  const txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : ''), tone = (e, v = '--c') => getComputedStyle(e).getPropertyValue(v).trim() || '#6B4DB3';
  // the whole report is laid out twice: once to learn its height, once to paint it
  function layout(c, paint) {
    let y = M; const font = (size, bold, head) => { c.font = `${bold ? 700 : 400} ${size}px ${head ? HEAD : BODY}`; };
    const wrap = (t, w) => { const out = []; let l = ''; for (const p of t.match(/[\u2e80-\u9fff\uff00-\uffef]|[^\s\u2e80-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) { if (l && c.measureText((l + p).trimEnd()).width > w && !/^[，。！？、：；）”]/.test(p)) { out.push(l.trimEnd()); l = p.trimStart(); } else l += p; } if (l.trim()) out.push(l.trimEnd()); return out; };
    const write = (t, x, w, size, o = {}) => { font(size, o.bold, o.head); const h = size * (o.lead || 1.42); for (const l of wrap(t, w)) { if (paint) { c.fillStyle = o.col || INK; c.textAlign = o.align || 'left'; c.fillText(l, x, y + size * 0.98); c.textAlign = 'left'; } y += h; } };
    const box = (x, y0, w, h, r, fill, lw = 3) => { if (!paint) return; c.beginPath(); c.roundRect(x, y0, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = LINE; c.stroke(); } };
    // a frame around something whose height is only known afterwards: measured first, then painted behind it
    const frame = (fill, inside, pad = 16) => { const y0 = y, keep = paint; paint = false; y += pad; inside(); const h = y + pad - y0; paint = keep; y = y0; box(M, y0, W - 2 * M, h, 20, fill); y += pad; inside(); y = y0 + h; };
    const star = (x, y0, on) => { if (!paint) return; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 11; c.lineTo(x + Math.cos(a) * r, y0 + Math.sin(a) * r); } c.closePath(); c.fillStyle = on ? '#FFCB3D' : '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = LINE; c.stroke(); };
    write(txt($('h1')), M, W - 2 * M, 38, { bold: 1, head: 1, lead: 1.15 }); y += 2; write(`${LANG.T('site')} · ${txt($('#date'))} · ${txt($('#count'))}`, M, W - 2 * M, 16); y += 14;
    frame('#fff', () => document.querySelectorAll('#overview .fam').forEach((f, i) => { const [n, t, v] = f.children, y0 = y + (i ? 6 : 0); y = y0; write(txt(n), M + 18, 200, 16); const y1 = y; if (paint) { box(M + 226, y0 + 3, 220, 16, 8, '#F3EEF1', 0); const k = parseFloat(t.firstElementChild.style.width) / 100; if (k > 0) box(M + 226, y0 + 3, Math.max(16, 220 * k), 16, 8, tone(f), 0); box(M + 226, y0 + 3, 220, 16, 8, 'transparent', 2); } y = y0; write(txt(v), W - M - 18, 80, 16, { align: 'right' }); y = Math.max(y, y1); }));
    for (const [cls, fill] of [['g', '#DDF3D8'], ['m', '#FFF0BF'], ['w', '#FFE1D6']]) { const s = $(`.three .${cls}`); y += 14; frame(fill, () => { write(txt(s.querySelector('h2')), M + 18, W - 2 * M - 36, 24, { bold: 1, head: 1, lead: 1.25 }); y += 2; const l = s.querySelectorAll('li'); if (!l.length) write(txt(s.querySelector('p')), M + 18, W - 2 * M - 36, 16); l.forEach((li, i) => { if (i) y += 8; const b = txt(li.querySelector('strong')), rest = txt(li).slice(b.length).trim(); write(b, M + 18, W - 2 * M - 36, 16, { bold: 1 }); if (rest) write(rest, M + 18, W - 2 * M - 36, 16); }); }); }
    if (!$('#tipbox').hidden) { y += 14; frame('#fff', () => { write(txt($('#tipbox h2')), M + 18, W - 2 * M - 36, 22, { bold: 1, head: 1, lead: 1.25 }); document.querySelectorAll('#tips li').forEach((li) => { y += 4; write(txt(li), M + 18, W - 2 * M - 36, 16); }); }); }
    document.querySelectorAll('#games .rg').forEach((g) => {
      y += 14; const y0 = y, col = tone(g), dark = g.classList.contains('yellow'), rows = [...g.querySelector('table').tBodies[0].rows], keep = paint; const inner = () => { y = y0 + 52; rows.forEach((r) => { const a = y; write(txt(r.cells[0]), M + 18, 270, 16); const b = y; y = a; write(txt(r.cells[1]), M + 350, 70, 16, { align: 'right' }); y = a; write(txt(r.cells[3]), W - M - 18, 160, 16, { align: 'right' }); y = Math.max(b, y) + 3; }); };
      paint = false; inner(); const h = y + 8 - y0; paint = keep; box(M, y0, W - 2 * M, h, 20, '#fff'); if (paint) { c.save(); c.beginPath(); c.roundRect(M, y0, W - 2 * M, h, 20); c.clip(); c.fillStyle = col; c.fillRect(M, y0, W - 2 * M, 42); c.restore(); box(M, y0, W - 2 * M, h, 20, 'transparent'); } const fg = dark ? INK : '#fff'; y = y0 + 8; write(txt(g.querySelector('h2')), M + 18, 250, 21, { bold: 1, head: 1, col: fg, lead: 1.2 }); const n = g.querySelectorAll('.stars .on').length; [0, 1, 2].forEach((i) => star(M + 300 + i * 27, y0 + 21, i < n)); y = y0 + 10; write(txt(g.querySelector('.pts')), W - M - 18, 190, 16, { align: 'right', col: fg }); inner(); y = y0 + h; });
    y += 14; frame('#FFF0C4', () => write(txt($('.note')), M + 18, W - 2 * M - 36, 15)); return y + M;
  }
  async function make() {
    await Promise.all(['700 30px "Baloo 2"', '400 16px "Andika"', '700 16px "Andika"'].map((f) => document.fonts.load(f).catch(() => 0))); const v = document.createElement('canvas'), H = Math.ceil(layout(v.getContext('2d'), false)), k = Math.min(2, Math.sqrt(14e6 / (W * H)), 16000 / H); v.width = Math.round(W * k); v.height = Math.round(H * k); const c = v.getContext('2d'); c.scale(k, k); c.fillStyle = '#EAF3FA'; c.fillRect(0, 0, W, H); layout(c, true); return v;
  }
  async function open() {
    const d = $('#picture'), im = $('#shot'), share = $('#share'), save = $('#savepic'); im.removeAttribute('src'); share.hidden = save.hidden = true; $('#hold').textContent = LANG.T('wait'); d.showModal();
    try {
      const v = await make(), url = v.toDataURL('image/png'), blob = await new Promise((ok) => v.toBlob(ok, 'image/png')), t = new Date(), name = `mind-theory-report-${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}.png`, file = new File([blob], name, { type: 'image/png' }), touch = matchMedia('(pointer: coarse)').matches;
      im.src = url; im.alt = txt($('h1')); $('#hold').textContent = LANG.T(touch ? 'holdpic' : 'picready'); save.href = URL.createObjectURL(blob); save.download = name; save.hidden = false;
      if (touch && navigator.canShare && navigator.canShare({ files: [file] })) { share.hidden = false; share.onclick = () => navigator.share({ files: [file] }).catch(() => 0); }
    } catch { $('#hold').textContent = LANG.T('picfail'); }
  }
  return { open, make };
})();
