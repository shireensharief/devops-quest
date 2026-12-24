// Study page, answers and click questions. Joins study_*.js with the missions. Loaded after subjects.js.
(function (root) {
'use strict';
const LQ = root.LQ, S = LQ.STUDY;
const bare = s => s.replace(/^sudo (?!-)/, '');
// cut a line at | ; & && outside quotes and brackets
const parts = line => { const out = []; let q = '', d = 0, b = ''; for (let i = 0; i < line.length; i++) { const c = line[i]; if (q) { b += c; if (c === q) q = ''; continue; } if (c === '"' || c === "'") q = c; if (c === '(') d++; if (c === ')') d--; if (!d && (c === '|' || c === ';' || (c === '&' && line[i - 1] !== '>'))) { out.push(b); b = ''; continue; } b += c; } out.push(b); return out.map(s => s.trim()).filter(Boolean); };
const starts = (seg, key) => seg === key || seg.startsWith(key + ' ') || (/[$@/]$/.test(key) && seg.startsWith(key));
const rowsFor = sol => { const got = []; const add = r => { if (r && !got.includes(r)) got.push(r); };
  const whole = S.rows.filter(r => r[0] instanceof RegExp && r[0].test(sol));
  for (const p of parts(sol)) { const seg = bare(p), hit = S.rows.filter(r => typeof r[0] === 'string' && (starts(seg, r[0]) || starts(p, r[0]))).sort((a, b) => b[0].length - a[0].length)[0]; add(hit); }
  whole.forEach(add);
  // a more exact row wins: `echo TEXT > FILE` instead of `echo TEXT`, and no general sudo row if sudo is already shown
  return got.filter(r => !(typeof r[0] === 'string' && whole.some(w => w[1].split(' ')[0] === r[0].split(' ')[0]) && r[0].split(' ').length < 3) && !(r[1] === 'sudo COMMAND' && got.some(x => x !== r && x[1].includes('sudo ')))); };
for (const L of LQ.LEVELS) {
  if (!S.subjects.includes(LQ.SUBJECTS[L.subj].id)) continue;
  const T = S.task[L.id] || {}, A = S.ask[L.id] || {}, I = S.intro[L.id], X = (S.extra[L.id] || []), all = [];
  L.steps = L.steps.map((s, i) => { s = s.slice(); if (T[i + 1]) s[0] = T[i + 1]; return s; });
  if (I) L.intro = L.intro.map(([t, b]) => [t, I.reduce((x, [from, to]) => x.split(from).join(to), b)]);
  L.help = L.steps.map((s, i) => { const R = rowsFor(s[2].replace(/^cd ~; /, '')); R.forEach(r => { if (!all.includes(r)) all.push(r); });
    return { rows: R, answer: s[5] != null ? s[1] : s[2].replace(/^cd ~; /, ''), ask: A[i + 1] }; });
  L.deep = (S.deep || {})[L.id];
  L.learn = all.map(r => r.slice(1)).concat(X);
}
})(typeof window !== 'undefined' ? window : globalThis);
