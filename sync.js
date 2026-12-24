// Joins two copies of the saved progress (this browser and the signed-in account)
// so nothing is ever lost: the higher star count wins, known cards and best scores add up.
(function () {
  const LQ = (globalThis.LQ = globalThis.LQ || {});
  /* Which subject a mission id, project tick or interview question belongs to ('all' if none). */
  const TOPIC = { aws: 'AWS', iac: 'IaC' };
  const ofStar = id => (LQ.SUBJECTS.find(s => s.levels.some(l => l.id === id)) || { id: 'all' }).id;
  const ofTick = k => k.split(':')[0];
  let topics = null;
  const ofCard = text => {
    if (!topics) topics = new Map(LQ.QUESTIONS.map(q => [q[2], (LQ.LINUX.includes(q[0]) ? { id: 'linux' } : LQ.SUBJECTS.find(s => (TOPIC[s.id] || s.name) === q[0]) || { id: 'all' }).id]));
    return topics.get(text) || 'all';
  };
  const keep = (o, of, ok) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => ok(of(k))));
  const without = (s, ok) => ({ ...s, stars: keep(s.stars, ofStar, ok), known: keep(s.known, ofCard, ok), proj: keep(s.proj, ofTick, ok), ...(s.last && !ok(ofStar(s.last)) ? { last: undefined } : {}), ...(ok('all') ? {} : { best: 0, open: false }) });

  /* Start again: one subject by id, or everything with 'all'. The time is kept, so an older copy
     of the progress (another device, the account) cannot bring the old stars back. */
  LQ.resetSave = function (save, id, now) {
    const wiped = { ...(save.wiped || {}) };
    for (const s of id === 'all' ? [...LQ.SUBJECTS.map(s => s.id), 'all'] : [id]) wiped[s] = now;
    return { ...without(save, s => id !== 'all' && s !== id), wiped };
  };
  LQ.mergeSaves = function (a, b) {
    a = a || {}; b = b || {};
    const wa = a.wiped || {}, wb = b.wiped || {}, wiped = { ...wa };
    for (const [s, t] of Object.entries(wb)) wiped[s] = Math.max(wiped[s] || 0, t);
    if (Object.keys(wiped).length) { a = without(a, s => (wa[s] || 0) >= (wiped[s] || 0)); b = without(b, s => (wb[s] || 0) >= (wiped[s] || 0)); }
    const stars = { ...(a.stars || {}) };
    for (const [id, n] of Object.entries(b.stars || {})) stars[id] = Math.max(stars[id] || 0, n || 0);
    return {
      ...b, ...a,
      stars,
      known: { ...(b.known || {}), ...(a.known || {}) },
      proj: { ...(b.proj || {}), ...(a.proj || {}) },
      best: Math.max(a.best || 0, b.best || 0),
      open: !!(a.open || b.open),
      last: a.last || b.last,
      ...(Object.keys(wiped).length ? { wiped } : {}),
    };
  };
})();
