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
  return got.filter(r => !(typeof r[0] === 'string' && whole.some(w => /^(git|docker) /.test(r[0]) ? w[1].startsWith(r[0]) : w[1].split(' ')[0] === r[0].split(' ')[0]) && r[0].split(' ').length < 3) && !(r[1] === 'sudo COMMAND' && got.some(x => x !== r && x[1].includes('sudo ')))); };
// the commands of a line without their options, for "Use `aws ec2 create-vpc`."
const names = sol => { const got = []; for (const p of parts(sol)) { const w = bare(p).split(/\s+/); if (/^\w+=/.test(w[0])) continue; const n = w[0] === 'docker' && /^(compose|system|builder|buildx|image|container|volume|network)$/.test(w[1]) ? w.slice(0, 3).join(' ') : w[0] === 'aws' ? w.slice(0, 3).join(' ') : /^(kubectl|promtool)$/.test(w[0]) || (w[0] === 'amtool' && !/^check/.test(w[1])) ? w.slice(0, w[2] === 'routes' ? 4 : 3).join(' ') : w[0] === 'gh' || (w[0] === 'git' && /^(lfs|worktree|submodule|sparse-checkout|bisect|stash)$/.test(w[1])) ? w.slice(0, 3).join(' ') : /^(design|docker|git|amtool|logcli)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0]; if (!got.includes(n)) got.push(n); } return got; };
const named = (text, sol) => { const N = names(sol).filter(n => !text.includes('`' + n) && !text.includes('`sudo ' + n)); return N.length ? `${text} Use \`${N.join('\`, then \`')}\`.` : text; };
for (const L of LQ.LEVELS) {
  if (!S.subjects.includes(LQ.SUBJECTS[L.subj].id)) continue;
  const T = S.task[L.id] || {}, A = S.ask[L.id] || {}, I = S.intro[L.id], X = (S.extra[L.id] || []), all = [];
  L.steps = L.steps.map((s, i) => { s = s.slice(); if (T[i + 1]) s[0] = T[i + 1]; if ((S.named || []).includes(LQ.SUBJECTS[L.subj].id)) s[0] = named(s[0], s[2]); return s; });
  if (I) L.intro = L.intro.map(([t, b]) => [t, I.reduce((x, [from, to]) => x.split(from).join(to), b)]);
  L.help = L.steps.map((s, i) => { const R = rowsFor(s[2].replace(/^cd ~; /, '')); R.forEach(r => { if (!all.includes(r)) all.push(r); });
    return { rows: R, answer: ((S.answer || {})[L.id] || {})[i + 1] || (s[5] != null || s[2].includes('$(aws ') ? s[1] : s[2].replace(/^cd ~; /, '')), ask: A[i + 1] }; });
  L.deep = (S.deep || {})[L.id];
  L.learn = all.map(r => r.slice(1)).concat(X);
}
})(typeof window !== 'undefined' ? window : globalThis);
