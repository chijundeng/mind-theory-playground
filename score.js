// The scoring rule, the same for every game: one point for each round answered right.
// Results stay on this device (localStorage) until they are cleared on the report page. Nothing is sent.
window.SCORE = (() => {
  const KEY = 'mtp-report', GAMES = {
    firefly: { color: 'blue', skills: ['who', 'move', 'shape'] }, look: { color: 'blue', skills: ['gaze', 'wantlook', 'pointer'], rule: 'one' },
    ball: { color: 'purple', skills: ['remember', 'want', 'know', 'believe', 'think'] }, box: { color: 'purple', skills: ['others', 'self', 'real'], rule: 'two' }, side: { color: 'purple', skills: ['sees', 'upsidedown', 'photo'], rule: 'two' }, sheep: { color: 'purple', skills: ['fool', 'friend', 'lockit'], rule: 'one' }, shapes: { color: 'purple', skills: ['act', 'mind', 'floating'], rule: 'one' },
    cheer: { color: 'coral', skills: ['face', 'cause', 'helping', 'hidden'], rule: 'two' }, dance: { color: 'green', skills: ['copy', 'together', 'pattern'], rule: 'dance' }, picnic: { color: 'yellow', skills: ['sharing', 'turns', 'need'], rule: 'picnic' },
    compass: { color: 'yellow', skills: ['track', 'friendneed', 'bigpicture'], rule: 'one', world: 1 }, mystery: { color: 'purple', skills: ['clues', 'source', 'liemistake', 'secondorder', 'motive'], rule: 'one', world: 1 }, castle: { color: 'coral', skills: ['planwave', 'underneath'], world: 1 }, reef: { color: 'yellow', skills: ['predict', 'adapt'], world: 1 }, lanterns: { color: 'rose', skills: ['hint', 'clearword', 'theirview'], rule: 'one', world: 1 }, signals: { color: 'rose', skills: ['newcode', 'speakcode', 'bothways'], world: 1 },
    breaker: { color: 'navy', skills: ['transform', 'category'], rule: 'one', world: 2 }, tile: { color: 'navy', skills: ['series', 'combine'], rule: 'one', world: 2 }, connect: { color: 'navy', skills: ['order', 'path'], rule: 'one', world: 2 }, turning: { color: 'navy', skills: ['spinmind', 'viewfrom'], rule: 'one', world: 2 }, four: { color: 'navy', skills: ['planahead', 'guard'], world: 2 }, duel: { color: 'purple', skills: ['outsmart', 'readplan'], world: 2 },
    fits: { color: 'teal', skills: ['norm', 'oops'], rule: 'two' }, purpose: { color: 'teal', skills: ['onpurpose', 'worse', 'trying'], rule: 'one' } };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } };
  const save = (game, rounds) => { const d = read(); d[game] = { at: Date.now(), rounds }; return write(d); }, clear = () => { try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } };
  const level = (right, all) => (!all ? 'none' : right / all >= 0.85 ? 'strong' : right / all > 0.5 ? 'growing' : 'practise');
  const total = (rounds) => { const right = rounds.filter((r) => r.ok).length, all = rounds.length, l = level(right, all); return { right, all, stars: l === 'strong' ? 3 : l === 'growing' ? 2 : 1 }; };
  const skills = (game, rounds) => GAMES[game].skills.map((id) => { const q = rounds.filter((r) => r.skill === id), right = q.filter((r) => r.ok).length; return { id, right, all: q.length, level: level(right, q.length) }; });
  const set = (part) => Object.keys(GAMES).filter((g) => (GAMES[g].world || 0) === Number(part || 0)), left = (world) => { const d = read(); return set(world).filter((g) => !d[g]?.rounds?.length); };      // games still to finish before the report opens
  // "Start again": asks first, and only an explicit yes deletes the results
  const again = (then) => { const d = document.querySelector('#sure'); d.querySelector('.no').onclick = () => d.close(); d.querySelector('.yes').onclick = () => { clear(); d.close(); then(); }; d.showModal(); d.querySelector('.no').focus(); };
  const played = () => { const d = read(); return Object.keys(GAMES).filter((g) => d[g]?.rounds?.length); };
  return { again, played, GAMES, set, left, read, save, clear, level, total, skills };
})();
