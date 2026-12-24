// The pages behind the study PDFs. `python3 tools/make-pdf.py` prints them into pdf/. test.js tells you when they are out of date.
'use strict';
const crypto = require('crypto'), TOPIC = { linux: null, aws: 'AWS', git: 'Git', docker: 'Docker', k8s: 'Kubernetes', cicd: 'CI/CD', iac: 'IaC', mon: 'Monitoring' };
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => e(s).replace(/``|`([^`]+)`/g, (m, c) => c ? '<code>' + c + '</code>' : m).replace(/\n/g, '<br>');
const qa = ([q, a]) => `<div class="qa"><p class="q">${fmt(q)}</p><p>${fmt(a)}</p></div>`, box = ([t, x]) => `<div class="box"><b>${fmt(t)}</b><p>${fmt(x)}</p></div>`;
const CSS = `@page{size:A4;margin:16mm 16mm 18mm}*{box-sizing:border-box}body{margin:0;font:400 10.5pt/1.5 Figtree,Helvetica,Arial,sans-serif;color:#12242D}h1{font-size:21pt;font-weight:600;margin:0 0 4pt;line-height:1.2}h2{font-size:13.5pt;font-weight:600;margin:16pt 0 6pt;color:#1A6277;break-after:avoid}h3{font-size:11.5pt;font-weight:600;margin:12pt 0 4pt;break-after:avoid}p{margin:0 0 5pt}.where{color:#4C6470;margin:0 0 3pt}
code{font:500 .9em 'JetBrains Mono',Menlo,monospace;background:#E6EFF3;padding:.05em .3em;border-radius:3px;overflow-wrap:anywhere}pre{margin:4pt 0 8pt;padding:8pt 10pt;background:#EEF4F6;border:1px solid #C6D7DE;border-radius:6px;font:500 8.2pt/1.5 'JetBrains Mono',Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;break-inside:avoid}
table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:5pt 8pt 5pt 0;border-bottom:1px solid #C6D7DE}tr{break-inside:avoid}td:first-child{width:40%}td code{white-space:pre-wrap}.ex{color:#4C6470;font-size:9.5pt;margin-top:2pt}.out td:first-child{width:24%}
.box,.qa,.task{break-inside:avoid;margin:0 0 7pt}.box p,.qa p,.task p{margin:1pt 0 0}.q,.task .t{font-weight:600}.qa{border-left:3px solid #F47B20;padding-left:9pt}.task{padding-left:20pt;position:relative}.task .n{position:absolute;left:0;font-weight:600;color:#1A6277}.task pre{margin:3pt 0}
.lesson{break-before:page}.first{break-before:auto}.toc{columns:2;column-gap:22pt;padding:0;margin:10pt 0 0;list-style:none}.toc li{break-inside:avoid;margin-bottom:2pt}.toc .z{font-weight:600;margin-top:8pt;break-after:avoid}a{color:inherit;text-decoration:none}`;
const page = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${e(title)}</title><link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet"><style>${CSS}</style></head><body>${body}</body></html>`;
function lesson(LQ, L, first) {
  const S = LQ.SUBJECTS[L.subj], X = L.deep, ans = (s, i) => L.help ? L.help[i].answer : s[5] != null ? s[1] : s[2];
  return `<section class="lesson${first ? ' first' : ''}" id="${L.id}"><p class="where">${e(S.name)} / ${e(LQ.ZONES[L.zone].name)}</p><h1>${e(L.name)}</h1><h2>Lesson</h2>${L.intro.map(box).join('')}` +
    (L.learn ? `<h2>Commands</h2><table>${L.learn.map(([w, what, ex]) => `<tr><td><code>${e(w)}</code></td><td>${fmt(what)}${ex ? `<div class="ex">Example: <code>${e(ex)}</code></div>` : ''}</td></tr>`).join('')}</table>` : '') +
    `<h2>Practice, with answers</h2>${L.steps.map((s, i) => `<div class="task"><span class="n">${i + 1}</span><p class="t">${fmt(s[0])}</p><pre>${e(ans(s, i))}</pre>${L.help && L.help[i].ask ? `<p><b>Question:</b> ${fmt(L.help[i].ask[0])} <b>Answer: ${fmt(L.help[i].ask[1][L.help[i].ask[2]])}</b></p>` : ''}<p>${fmt(s[4])}</p></div>`).join('')}<h2>They may ask you</h2>${qa(L.qa)}` +
    (X ? `<h2>Interview depth: how it works</h2>${X.how.map(box).join('')}${X.out ? `<h2>Read the real output</h2><p>${fmt(X.out.note)}</p><pre>${e(X.out.text)}</pre><table class="out">${X.out.rows.map(([a, b]) => `<tr><td><code>${e(a)}</code></td><td>${fmt(b)}</td></tr>`).join('')}</table>` : ''}<h2>Common mistakes</h2>${X.wrong.map(box).join('')}<h2>Follow-up questions</h2>${X.ask.map(qa).join('')}` : '') + '</section>';
}
function cards(LQ, S) { // every question of a subject once, by topic, then the follow-ups by mission
  const seen = new Set(), once = q => { const k = q.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; };
  const tops = S.id === 'linux' ? LQ.LINUX : [TOPIC[S.id]], n = [0], put = a => { n[0] += a.length; return a.map(qa).join(''); };
  let h = tops.map(t => { const Q = LQ.QUESTIONS.filter(q => q[0] === t && once(q[2])).sort((a, b) => a[1] - b[1]).map(q => [q[2], q[3]]); return Q.length ? `<h2>${e(t)}</h2>` + put(Q) : ''; }).join('');
  h += S.levels.filter(L => L.deep).map((L, i) => { const Q = L.deep.ask.filter(q => once(q[0])); return Q.length ? (i ? '' : '<h2>Follow-up questions</h2>') + `<h3>${e(L.name)}</h3>` + put(Q) : ''; }).join('');
  return { html: h, count: n[0] };
}
function files(LQ) {
  const out = [], add = (path, title, body) => { const html = page(title, body); out.push({ path, title, html, hash: crypto.createHash('sha1').update(html).digest('hex') }); };
  for (const L of LQ.LEVELS) add(`lesson/${L.id}.pdf`, L.name, lesson(LQ, L, true));
  let all = '', total = 0;
  for (const S of LQ.SUBJECTS) {
    if (S.levels.length > 1) add(`book-${S.id}.pdf`, S.name + ' study book', `<h1>${e(S.name)} study book</h1><p>${e(S.about)} ${S.levels.length} lessons with commands, practice and interview questions.</p><ul class="toc">${S.zones.map(z => `<li class="z">${e(z.name)}</li>` + z.levels.map(l => `<li><a href="#${l.id}">${e(l.name)}</a></li>`).join('')).join('')}</ul>` + S.levels.map(L => lesson(LQ, L)).join(''));
    if (!(S.id in TOPIC)) continue;
    const c = cards(LQ, S); total += c.count; all += `<section class="lesson"><h1>${e(S.name)}</h1>${c.html}</section>`;
    add(`questions-${S.id}.pdf`, S.name + ' interview questions', `<h1>${e(S.name)} interview questions</h1><p>${c.count} questions with answers. Cover the answer, say yours aloud, then compare.</p>${c.html}`);
  }
  const D = LQ.QUESTIONS.filter(q => q[0] === 'DevOps').map(q => [q[2], q[3]]); total += D.length; all += `<section class="lesson"><h1>DevOps</h1>${D.map(qa).join('')}</section>`;
  add('questions-all.pdf', 'All interview questions', `<h1>All interview questions</h1><p>${total} questions with answers, by subject.</p>${all}`);
  return out;
}
module.exports = { files };
if (require.main === module) {
  const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
  for (const m of fs.readFileSync(path.join(R, 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (!/^http|app\.js|sync|account|advviews/.test(m[1])) require(path.join(R, m[1]));
  process.stdout.write(JSON.stringify(files(globalThis.LQ)));
}
