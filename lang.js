// The language of the page: from ?lang=, or the browser's own language. English when we have no better match.
window.LANG = (() => {
  const NAMES = { en: 'English', zh: '中文', es: 'Español', fr: 'Français' }, want = new URLSearchParams(location.search).get('lang'), own = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2).toLowerCase()).find((l) => NAMES[l]);
  let cur = NAMES[want] ? want : own || 'en'; const later = [];
  const T = (k, v) => { let t = WORDS[cur][k] ?? WORDS.en[k] ?? k; if (v) for (const i in v) t = t.replace(`{${i}}`, v[i]); return cur === 'fr' ? t.replace(/« /g, '«\u00a0').replace(/ (?=[?!:»])/g, '\u00a0') : t; };
  function apply() {
    document.documentElement.lang = cur === 'zh' ? 'zh-Hans' : cur; const site = document.body.dataset.title; document.title = site ? `${T(site)} · ${T('site')}` : T('site');
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = T(e.dataset.t); }); document.querySelectorAll('[data-h]').forEach((e) => { e.innerHTML = T(e.dataset.h); });
    document.querySelectorAll('[data-a]').forEach((e) => { e.setAttribute('aria-label', T(e.dataset.a)); if (e.title || e.tagName !== 'DIV') e.title = T(e.dataset.a); });
    document.querySelectorAll('a[data-l]').forEach((e) => { e.href = `${e.dataset.l}?lang=${cur}`; }); document.querySelectorAll('.langs').forEach((d) => { d.innerHTML = Object.entries(NAMES).map(([l, n]) => `<button type="button" lang="${l}" data-lang="${l}" aria-pressed="${l === cur}">${n}</button>`).join(''); });
    for (const f of later) f();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-lang]'); if (!b) return; cur = b.dataset.lang; const u = new URL(location.href); u.searchParams.set('lang', cur); history.replaceState(null, '', u); apply(); document.querySelector(`[data-lang="${cur}"]`)?.focus(); });
  return { T, apply, get cur() { return cur; }, onchange: (f) => later.push(f) };
})();
