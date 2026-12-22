// Joins two copies of the saved progress (this browser and the signed-in account)
// so nothing is ever lost: the higher star count wins, known cards and best scores add up.
(function () {
  const LQ = (globalThis.LQ = globalThis.LQ || {});
  LQ.mergeSaves = function (a, b) {
    a = a || {}; b = b || {};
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
    };
  };
})();
