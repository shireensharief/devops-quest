(function () {
'use strict';
const { Shell, ZONES, SUBJECTS, LINUX, LEVELS, QUESTIONS, RUSH, DESC, human, G, strip, Vim } = window.LQ;
const $ = (s, r = document) => r.querySelector(s), main = $('#main');
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = s => e(s).replace(/``|`([^`]+)`/g, (m, c) => c ? '<code>' + c + '</code>' : m).replace(/\n/g, '<br>');
const say = t => { $('#live').textContent = t; };

/* saved progress: only facts are stored, rank and totals are worked out */
const KEY = 'linux-quest-v1'; let save = { stars: {}, known: {}, best: 0, open: false };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } if (window.LQ.onSave) window.LQ.onSave(save); };
/* account.js (Sign in with Google) reads and replaces the progress through these */
window.LQ.getSave = () => save;
window.LQ.replaceSave = next => { save = { stars: {}, known: {}, best: 0, open: false, ...next }; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } subj = null; route(); };
const doneCount = () => LEVELS.filter(l => save.stars[l.id]).length;
const nextLevel = () => LEVELS.find(l => !save.stars[l.id]);
const unlocked = i => save.open || LEVELS[i].first || !!save.stars[LEVELS[i].id] || !!save.stars[LEVELS[i - 1].id];
const rank = () => { const d = doneCount() / LEVELS.length; return d === 1 ? 'DevOps engineer' : d >= .75 ? 'System administrator' : d >= .45 ? 'Junior admin' : d >= .15 ? 'Linux user' : 'Beginner'; };
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const showRank = () => { $('#rank').innerHTML = `<b>${rank()}</b>${doneCount()} of ${LEVELS.length} missions`; };

/* ---------- map: choose a subject, then go from basics to advanced ---------- */
let subj = null;
function map() {
  const got = s => s.levels.filter(l => save.stars[l.id]).length, nx0 = nextLevel(); if (subj == null) { const last = LEVELS.find(l => l.id === save.last); subj = last && got(SUBJECTS[last.subj]) < SUBJECTS[last.subj].levels.length ? last.subj : nx0 ? nx0.subj : 0; }
  const S = SUBJECTS[subj], nx = S.levels.find(l => !save.stars[l.id]), after = SUBJECTS.find((s, i) => i > subj && got(s) < s.levels.length) || SUBJECTS.find(s => got(s) < s.levels.length), LV = ['Basics', 'Intermediate', 'Advanced'].filter(v => S.zones.some(z => z.lvl === v)), idx = Object.fromEntries(LEVELS.map((l, i) => [l.id, i]));
  main.innerHTML = `<div class="sea"><div class="hero"><div><h1>${!nx0 ? 'All missions completed' : doneCount() ? 'Continue learning' : 'Learn DevOps by practice'}</h1><p>${!nx0 ? 'Replay any mission for more stars, then drill the interview questions.' : nx ? 'Next in ' + e(S.name) + ': ' + e(nx.name) + (/[?!]$/.test(nx.name) ? '' : '.') : 'You finished ' + e(S.name) + '. Next subject: ' + e(after.name) + '.'}${doneCount() ? '' : ' Learn the subjects in order, each from basics to advanced. Everything is a simulation, so there is nothing to install and nothing you can break.'}</p></div>${nx ? `<a class="btn go" href="#play/${nx.id}">${doneCount() ? 'Continue' : 'Start the first mission'}</a>` : after ? `<button class="btn go" id="nextsub">Go to ${e(after.name)}</button>` : '<a class="btn go" href="#interview">Practise interview questions</a>'}</div>
  <nav class="subjects" aria-label="Subjects"><ol>${SUBJECTS.map((s, i) => `<li><button class="subject" data-s="${i}" aria-pressed="${i === subj}"><em>${i + 1}</em><b>${e(s.name)}</b><span>${got(s)} of ${s.levels.length}</span><span class="track" aria-hidden="true"><i style="width:${got(s) / s.levels.length * 100}%"></i></span></button></li>`).join('')}</ol></nav>
  <h2 class="part">${e(S.name)}<span>${e(S.about)}</span></h2>
  ${LV.map(v => `<h3 class="lvl">${v}</h3>` + S.zones.filter(z => z.lvl === v).map((z, zi) => `<section class="zone ${zi % 2 ? 'alt' : ''}"><div><h2>${e(z.name)}</h2><p>${e(z.about)}</p><p class="count">${z.levels.filter(l => save.stars[l.id]).length} of ${z.levels.length} done</p></div><ol class="floes">${z.levels.map(l => { const s = save.stars[l.id], ok = unlocked(idx[l.id]); return `<li>${nx && nx.id === l.id ? `<svg class="here${S.id === 'linux' || S.id === 'final' ? '' : ' big'}" aria-hidden="true"><use href="#${S.id === 'linux' ? 'pip' : 'm-' + S.id}"/></svg>` : ''}<button class="floe ${l.boss ? 'boss' : ''}" data-go="${l.id}" ${ok ? '' : 'disabled'}>${e(l.name)}<span class="stars" ${s ? `aria-label="${s} of 3 stars"` : ''}>${s ? stars(s) : ''}</span></button></li>`; }).join('')}</ol></section>`).join('')).join('')}
  <div class="mapfoot pdfs">${S.levels.length > 1 ? pdf('book-' + S.id, S.name + ' study book', 'Download all ' + e(S.name) + ' lessons as PDF') : lessonPdf(S.levels[0])}${S.id === 'final' ? '' : pdf('questions-' + S.id, S.name + ' interview questions', 'Download the ' + e(S.name) + ' interview questions as PDF')}</div>
  ${projCard(S)}
  <div class="mapfoot"><button class="link" id="open">${save.open ? 'Lock missions again' : 'Unlock every mission'}</button><button class="link" data-reset="${S.id}">Reset ${e(S.name)} progress</button><button class="link" data-reset="all">Reset everything</button></div><div class="mapfoot" id="sure" role="alert"></div></div>`;
  { const o = $('.subjects ol'), b = $(`[data-s="${subj}"]`); o.scrollLeft = b.offsetLeft - o.offsetLeft - 60; }
  const pick = i => { subj = i; map(); const b = $(`[data-s="${i}"]`); if (b) b.focus({ preventScroll: true }); };
  main.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = 'play/' + b.dataset.go; });
  main.querySelectorAll('[data-s]').forEach(b => b.onclick = () => pick(+b.dataset.s)); if ($('#nextsub')) $('#nextsub').onclick = () => pick(SUBJECTS.indexOf(after));
  $('#open').onclick = () => { save.open = !save.open; store(); map(); };
  main.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => {
    const id = b.dataset.reset, n = id === 'all' ? doneCount() : S.levels.filter(l => save.stars[l.id]).length;
    $('#sure').innerHTML = `<span>${id === 'all' ? 'Reset everything' : 'Reset ' + e(S.name)}? This clears ${n} finished mission${n === 1 ? '' : 's'}, the interview questions you marked as known and the project steps${id === 'all' ? ' in every subject, and your best quick-round score' : ' of this subject'}. It cannot be undone.</span><button class="btn go" id="yes">Yes, reset</button><button class="btn ghost-d" id="no">Cancel</button>`;
    $('#no').onclick = () => { $('#sure').innerHTML = ''; b.focus(); }; $('#sure').scrollIntoView({ block: 'center' }); $('#no').focus({ preventScroll: true });
    $('#yes').onclick = () => { save = window.LQ.resetSave(save, id, Date.now()); store(); if (id === 'all') subj = null; map(); scrollTo(0, 0); say('Your progress was reset.'); };
  });
}

/* ---------- real hands-on project at the end of every subject ---------- */
const projTicks = id => { const P = window.LQ.PROJECTS[id]; return P ? P.steps.filter((_, i) => (save.proj || {})[id + ':' + i]).length : 0; };
function projCard(S) {
  const P = window.LQ.PROJECTS && window.LQ.PROJECTS[S.id]; if (!P) return '';
  const d = projTicks(S.id), n = P.steps.length;
  return `<section class="zone projz"><div><h2>Real hands-on project</h2><p>Not a simulation: do it on your own laptop or cloud account, after the missions.</p><p class="count">${d === n ? 'Finished' : d + ' of ' + n + ' steps'}</p></div><a class="projcard" href="#project/${S.id}"><span class="ptag">Project</span><b>${e(P.title)}</b><span class="pmeta">${e(P.time)} · ${e(P.cost)}</span><span class="track" aria-hidden="true"><i style="width:${d / n * 100}%"></i></span></a></section>`;
}
function project(id) {
  const P = window.LQ.PROJECTS[id], i = SUBJECTS.findIndex(s => s.id === id); if (!P || i < 0) return map();
  const S = SUBJECTS[i], ticks = save.proj = save.proj || {}, n = P.steps.length;
  const draw = () => { const d = projTicks(id); $('#pcount').textContent = d === n ? 'All ' + n + ' steps done. Add it to your CV and GitHub.' : d + ' of ' + n + ' steps done'; $('#ptrack').style.width = d / n * 100 + '%'; };
  main.innerHTML = `<div class="page proj"><p class="crumb"><a href="#map" id="pback">${e(S.name)}</a> · Real hands-on project</p><h1>${e(P.title)}</h1>
  <p>Everything before this was a simulation. Now do it for real: this is what you show and talk about in an interview.</p>
  <dl class="pfacts"><div><dt>Time</dt><dd>${e(P.time)}</dd></div><div><dt>Cost</dt><dd>${e(P.cost)}</dd></div><div><dt>You need</dt><dd>${fmt(P.needs)}</dd></div></dl>
  <p class="pprog"><span id="pcount"></span><span class="track" aria-hidden="true"><i id="ptrack"></i></span></p>
  <h2>Steps</h2><ol class="psteps">${P.steps.map(([t, x], k) => `<li><label><input type="checkbox" data-k="${k}" ${ticks[id + ':' + k] ? 'checked' : ''}><span><b>${e(t)}</b>${fmt(x)}</span></label></li>`).join('')}</ol>
  <h2>Done when</h2><ul class="pdone">${P.done.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
  <h2>How to talk about it</h2><blockquote>${fmt(P.talk)}</blockquote><p class="note">Say it is your own lab project. Interviewers respect that, and they will ask what broke and how you fixed it, so keep notes as you go.</p>
  <h2>Clean up</h2><p>${fmt(P.clean)}</p>
  <div class="row"><a class="btn line" href="#map" id="pback2">Back to ${e(S.name)}</a>${SUBJECTS[i + 1] ? `<button class="btn go" id="pnext">Next subject: ${e(SUBJECTS[i + 1].name)}</button>` : ''}</div></div>`;
  main.querySelectorAll('[data-k]').forEach(c => c.onchange = () => { const k = id + ':' + c.dataset.k; if (c.checked) ticks[k] = 1; else delete ticks[k]; store(); draw(); });
  ['#pback', '#pback2'].forEach(q => $(q).onclick = () => { subj = i; });
  if ($('#pnext')) $('#pnext').onclick = () => { subj = i + 1; location.hash = 'map'; };
  draw();
}

/* ---------- roadmap flow chart ---------- */
function roadmap() {
  const { ROADMAP, ROUNDS } = window.LQ, LV = ['Basics', 'Intermediate', 'Advanced'], cls = { 'Go deep': 'deep', 'Know it well': 'well' };
  const node = n => { const i = SUBJECTS.findIndex(s => s.id === n.s), S = SUBJECTS[i], d = S ? S.levels.filter(l => save.stars[l.id]).length : 0;
    return `<li class="fnode ${S && d === S.levels.length ? 'fin' : ''}"><h3>${e(n.name)}</h3><span class="depth ${cls[n.depth] || ''}">${n.depth}</span><p class="fh">Be able to solve</p><ul>${n.solve.map(x => `<li>${e(x)}</li>`).join('')}</ul>${n.b ? `<details><summary>All topics</summary><dl>${[n.b, n.i, n.a].map((t, k) => `<dt>${LV[k]}</dt><dd>${e(t)}</dd>`).join('')}</dl></details>` : ''}<div class="ffoot">${S ? `<button class="link" data-sub="${i}">Open ${S.levels.length > 1 ? 'missions' : 'mission'}</button><span>${d} of ${S.levels.length} done</span>` : n.go ? `<a class="link" href="#${n.go}">Open practice</a>` : n.plain ? '<span>On your own</span>' : '<span>Not in the game yet</span>'}</div></li>`; };
  main.innerHTML = `<div class="road"><h1>Roadmap to a DevOps or SRE job</h1><p class="lead">For about 3 years of experience and a goal of 10 to 12 LPA. At every diamond, be honest with yourself before you go on.</p>
  <p class="key"><span class="depth deep">Go deep</span> they ask until you stop knowing <span class="depth well">Know it well</span> explain it and fix usual problems <span class="depth">Enough to explain</span> the idea and the trade-offs</p>
  <div class="flow"><div class="pill">Start: 3 years of experience</div>${ROADMAP.map((p, i) => `<div class="arrowdown" aria-hidden="true"></div><section class="phase"><div class="phead"><h2>${i + 1}. ${e(p.name)}</h2><p>${e(p.why)}</p></div><ol class="fnodes">${p.nodes.map(node).join('')}</ol></section><div class="arrowdown" aria-hidden="true"></div><div class="gate3"><p><b>Check</b>${e(p.gate)}</p><div class="dia"><span>Ready?</span></div><p class="no"><b>No</b>${e(p.no)}</p></div><div class="arrowdown yes"><span>Yes</span></div>`).join('')}
  <section class="phase rounds"><div class="phead"><h2>The interviews</h2><p>Every company is different, but this order is common.</p></div><ol class="fnodes">${ROUNDS.map(r => `<li class="fnode"><h3>${e(r[0])}</h3><p>${e(r[1])}</p></li>`).join('')}</ol></section><div class="arrowdown" aria-hidden="true"></div><div class="pill end"><svg aria-hidden="true"><use href="#pip"/></svg>Offer: DevOps or SRE engineer</div></div></div>`;
  main.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { subj = +b.dataset.sub; location.hash = 'map'; });
}

/* ---------- terminal ---------- */
function terminal(box, sh, onRun, onReset) {
  box.innerHTML = '<div class="bar1"><span>Practice terminal</span><button type="button">Reset</button></div><div class="scr"><div class="out"></div><div class="inp"><label for="cmd"></label><input id="cmd" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></div></div>';
  const scr = $('.scr', box), out = $('.out', box), inp = $('input', box), lab = $('label', box); let hi = null, draft = '';
  const prompt = () => { lab.textContent = sh.prompt(); }, down = () => { scr.scrollTop = scr.scrollHeight; };
  const add = (html, cls) => { const p = document.createElement('pre'); if (cls) p.className = cls; p.innerHTML = html; out.append(p); while (out.childNodes.length > 400) out.firstChild.remove(); down(); };
  const ansi = t => { let open = false; return e(t).replace(/\x1b\[(\d*)m/g, (_, c) => { const x = (open ? '</span>' : '') + (c && c !== '0' ? '<span class="c' + c + '">' : ''); open = !!(c && c !== '0'); return x; }) + (open ? '</span>' : ''); };
  const tip = t => { const d = document.createElement('div'); d.className = 'tip'; d.innerHTML = fmt(t); out.append(d); down(); };
  const edit = ev => { const d = $('#editor'), t = $('#ed-text'); $('#ed-name').textContent = ev.edit; t.value = ev.text; d.returnValue = ''; d.showModal(); t.focus(); d.onclose = () => { if (d.returnValue === 'save') { try { ev.save(t.value); add('Saved ' + e(ev.edit)); } catch (x) { add(e(x), 'err'); } prompt(); onRun(sh.last); } inp.focus(); }; };
  const vim = ev => {
    const d = $('#vim'), v = new Vim(ev.text, ev.edit), box2 = $('#vim-text'), st = $('#vim-status'), key = $('#vim-key'); let shut = false; $('#vim-name').textContent = ev.edit;
    const keep = () => { if (!v.wrote) return true; v.wrote = false; try { ev.save(v.saved); return true; } catch (x) { v.msg = String(x); v.done = null; return false; } };
    const draw = () => { const M = v.mode; box2.innerHTML = v.L.map((l, i) => { const t = i === v.y && M !== 'command' ? e(l.slice(0, v.x)) + '<b class="cur ' + M + '">' + (e(l[v.x] || '') || ' ') + '</b>' + e(l.slice(v.x + 1)) : e(l); return '<div>' + (v.num ? '<i>' + String(i + 1).padStart(3) + ' </i>' : '') + (t || ' ') + '</div>'; }).join('') + '<div class="tilde">~</div>'.repeat(Math.max(0, 8 - v.L.length)); st.textContent = M === 'command' ? v.cmd : v.msg || (M === 'insert' ? '-- INSERT --' : v.pend); $('#vim-mode').textContent = { normal: 'NORMAL: keys are commands. i to type, :wq to save and leave, :q! to leave without saving', insert: 'INSERT: keys type text. Press Esc when you are done', command: 'Finish the command and press Enter. Esc cancels' }[M]; const c = $('.cur', box2); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' }); };
    const end = how => { if (shut) return; shut = true; d.oncancel = d.onclose = key.onkeydown = key.oninput = null; d.close(); sh.last.vim = how; add(how === 'saved' ? 'Saved ' + e(ev.edit) : 'Left vim'); prompt(); onRun(sh.last); inp.focus(); };
    const press = k => { v.key(k); if (!keep()) return draw(); if (v.done) end(v.done); else draw(); };
    key.onkeydown = k => { if (k.metaKey || k.altKey && !k.ctrlKey && k.key.length > 1 || k.isComposing || k.key === 'Unidentified') return; if (k.ctrlKey && k.key === '[') { k.preventDefault(); return press('Escape'); } if (k.ctrlKey && !k.altKey) return; if (k.key.length === 1 || /^(Escape|Enter|Backspace|Tab|Arrow\w+)$/.test(k.key)) { k.preventDefault(); k.stopPropagation(); press(k.key); } };
    key.oninput = () => { const t = key.value; key.value = ''; for (const c of t) { if (shut) break; press(c); } }; d.oncancel = x => x.preventDefault(); d.onclose = () => end('quit'); $('#vim-esc').onclick = () => { press('Escape'); key.focus(); }; $('#vim-body').onclick = () => key.focus(); $('#vim-out').onclick = () => end('quit');
    d.showModal(); key.value = ''; key.focus(); draw();
  };
  const run = line => {
    add('<span class="p">' + e(sh.prompt()) + '</span> ' + e(line)); if (!line.trim()) return;
    const r = sh.run(line); if (r.events.some(v => v.clear)) out.innerHTML = ''; if (r.text) add(ansi(r.text.replace(/\n$/, '')), r.code && r.err && !r.out ? 'err' : '');
    coach(r, tip); prompt(); onRun(r); const ed = r.events.find(v => v.edit); if (ed) (ed.vim ? vim : edit)(ed); down();
  };
  inp.onkeydown = k => {
    const H = sh.hist;
    if (k.key === 'Enter') { const v = inp.value; inp.value = ''; hi = null; run(v); }
    else if (k.key === 'ArrowUp') { k.preventDefault(); if (!H.length) return; if (hi == null) { draft = inp.value; hi = H.length; } hi = Math.max(0, hi - 1); inp.value = H[hi]; }
    else if (k.key === 'ArrowDown') { k.preventDefault(); if (hi == null) return; hi++; if (hi >= H.length) { hi = null; inp.value = draft; } else inp.value = H[hi]; }
    else if (k.key === 'Tab' && !k.shiftKey && inp.value.trim()) { k.preventDefault(); const c = sh.complete(inp.value); inp.value = c.line; if (c.opts.length) add(e(c.opts.slice(0, 40).join('  '))); }
    else if (k.ctrlKey && k.key === 'l') { k.preventDefault(); out.innerHTML = ''; }
    else if (k.ctrlKey && k.key === 'c' && inp.selectionStart === inp.selectionEnd) { k.preventDefault(); add('<span class="p">' + e(sh.prompt()) + '</span> ' + e(inp.value) + '^C'); inp.value = ''; }
    else if (k.ctrlKey && k.key === 'u') { k.preventDefault(); inp.value = ''; }
  };
  scr.onclick = () => { if (!String(getSelection())) inp.focus(); }; $('button', box).onclick = onReset; prompt();
  return { focus: () => inp.focus({ preventScroll: true }), tip, run };
}
const dist = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
function coach(r, tip) {
  const m = /^bash: (\S+): command not found/m.exec(r.err);
  if (m) { const w = m[1]; if (DESC[w.toLowerCase()] && w !== w.toLowerCase()) return tip('Linux cares about capital letters. Try `' + w.toLowerCase() + '`.'); const glued = Object.keys(DESC).filter(k => k.length > 1 && (w.startsWith(k + '-') || w.startsWith(k + '.'))).sort((a, b) => b.length - a.length)[0]; if (glued) return tip('A space is missing after `' + glued + '`.'); const b = Object.keys(DESC).map(k => [k.length > 1 && [...k].sort().join('') === [...w].sort().join('') ? 0.5 : dist(w, k), k]).sort((a, b) => a[0] - b[0])[0]; if (w.length > 1 && b[0] <= 1) tip('Did you mean `' + b[1] + '`?'); }
  else if (/closed/.test(r.err) && /quote/.test(r.err)) tip('Every quote needs a partner. Count them and try again.');
}

/* ---------- live pictures ---------- */
const lamps = n => [6, 3, 0].map(s => '<td>' + ['r', 'w', 'x'].map((c, i) => `<span class="lamp ${(n.m >> s) & (4 >> i) ? c : ''}">${(n.m >> s) & (4 >> i) ? c : '-'}</span>`).join('') + '</td>').join('');
const inside = (p, d) => d === '/' || p === d || p.startsWith(d + '/');
function treeView(sh, root) {
  if (!inside(sh.cwd, root)) root = '/'; const seen = { n: 0 };
  const go = (p, n, name) => {
    if (++seen.n > 70) return ''; const at = p === sh.cwd, dir = n.t === 'd', open = dir && (root !== '/' || inside(sh.cwd, p) || inside(sh.cwd, p.slice(0, p.lastIndexOf('/')) || '/') && p !== '/usr' || inside(sh.home, p));
    const kids = open ? Object.keys(n.c).sort((a, b) => (n.c[b].t === 'd') - (n.c[a].t === 'd') || a.localeCompare(b)) : [];
    return `<li><span class="nd ${dir ? 'd' : 'f'} ${at ? 'at' : ''} ${name[0] === '.' ? 'hid' : ''} ${!dir && n.m & 0o100 ? 'run' : ''} ${n.fresh && Date.now() - n.fresh < 900 ? 'new' : ''}"><i></i>${e(name)}${n.t === 'l' ? ' → ' + e(n.to) : ''}${at ? '<svg role="img" aria-label="you are here"><use href="#pip"/></svg>' : ''}</span>${kids.length ? '<ul>' + kids.map(k => go((p === '/' ? '' : p) + '/' + k, n.c[k], k)).join('') + '</ul>' : ''}</li>`;
  };
  const n = sh.node(root); return ['Folders on ' + sh.host, sh.cwd, '<ul class="tree">' + (n ? go(root, n, root === sh.home ? '~' : root) : '') + '</ul>'];
}
const doorsHtml = sh => '<div class="doors">' + sh.procs.filter(p => p.port).sort((a, b) => a.port - b.port).map(p => `<div class="door on"><b>${p.port}</b><span class="dot on"></span>${e(p.cmd.split(/[\s:]/)[0].split('/').pop())}</div>`).join('') + '</div>';
const VIEWS = {
  tree: (sh, L) => treeView(sh, L.viewRoot || sh.home),
  perms(sh, L) { const R = L.viewRoot || sh.home, rows = []; sh.walk(R, sh.node(R), (p, n) => { if (p !== R && n.t !== 'l' && rows.length < 16) rows.push(`<tr><td>${e(p.slice(R.length + 1))}${n.t === 'd' ? '/' : ''}</td><td>${e(n.o)}:${e(n.g)}</td>${lamps(n)}<td>${n.m.toString(8).padStart(3, '0')}</td></tr>`); }); return ['Who may do what', R, `<table class="vt"><tr><th>File</th><th>Owner</th><th>Owner</th><th>Group</th><th>Others</th><th>No.</th></tr>${rows.join('')}</table>`]; },
  users(sh) { const gs = (sh.node('/etc/group') || { x: '' }).x.trim().split('\n').map(l => l.split(':')).filter(g => g[0] !== 'www-data' && (g[0] === 'root' || g[0] === 'sudo' || !sh.groups[g[0]])); return ['Users and groups', '', `<table class="vt"><tr><th>User</th><th>Member of</th></tr>${Object.entries(sh.groups).map(([u, g]) => `<tr><td>${e(u)}</td><td>${g.map(e).join(', ')}</td></tr>`).join('')}</table><p class="sub">Shared groups</p><div class="doors">${gs.map(g => `<div class="door">${e(g[0])}</div>`).join('')}</div>`]; },
  procs(sh) { const t = Math.min(100, sh.procs.reduce((s, p) => s + p.cpu, 0)); return ['Running processes', 'CPU ' + t.toFixed(0) + '%', `<table class="vt"><tr><th>PID</th><th>User</th><th>Command</th><th>CPU</th></tr>${[...sh.procs].sort((a, b) => b.cpu - a.cpu).map(p => `<tr><td>${p.pid}</td><td>${e(p.user)}</td><td>${e(p.cmd)}${p.ignored ? '<br>(ignored your request)' : ''}</td><td><div class="bar ${p.cpu > 50 ? 'hot' : ''}"><b style="width:${p.cpu}%"></b></div></td></tr>`).join('')}</table>`]; },
  disk(sh) { const u = Math.min(1, sh.used() / sh.disk), v = sh.node('/var'), K = []; for (const a in v.c) { K.push(['/var/' + a, sh.size(v.c[a])]); } K.sort((a, b) => b[1] - a[1]); return ['Disk /dev/sda1', Math.round(u * 100) + '% full', `<div class="bar tall ${u > .9 ? 'hot' : ''}"><b style="width:${u * 100}%"></b></div><p class="sub">${human(sh.disk * u)} used of ${human(sh.disk)}</p><table class="vt"><tr><th>Folder</th><th>Size</th><th></th></tr>${K.map(k => `<tr><td>${k[0]}</td><td>${human(k[1])}</td><td><div class="bar"><b style="width:${Math.min(100, k[1] / (8 * G) * 100)}%"></b></div></td></tr>`).join('')}</table>`]; },
  services(sh) { return ['Services', '', `<table class="vt"><tr><th>Service</th><th>Now</th><th>At boot</th></tr>${Object.entries(sh.services).map(([k, s]) => `<tr><td>${e(k)}</td><td><span class="dot ${s.active ? 'on' : s.failed ? 'bad' : ''}"></span>${s.active ? 'running' : s.failed ? 'failed' : 'stopped'}</td><td>${s.enabled ? 'starts' : 'does not start'}</td></tr>`).join('')}</table><p class="sub">Open ports</p>${doorsHtml(sh)}<p class="sub">Installed packages</p><p>${[...sh.pkgs].map(p => '<code>' + e(p) + '</code>').join(' ')}</p>`]; },
  net(sh) { const r = Object.keys(sh.remotes), here = sh.host; return ['Network', 'You are on ' + here, `<p class="sub" style="margin-top:0">Machines</p><div class="doors"><div class="door ${here === 'iceberg' ? 'on' : ''}"><b>iceberg</b>10.0.0.12</div>${r.map(h => `<div class="door ${here === h ? 'on' : ''}"><b>${e(h)}</b>${sh.remotes[h].keys ? 'has your public key' : 'does not know you'}</div>`).join('')}</div><p class="sub">Open ports on iceberg</p>${doorsHtml(sh)}`]; },
  pipe(sh) { const st = sh.stages.filter(s => s[0]); if (!st.length) { const n = sh.node(sh.home); return ['The pipeline', '', `<p>Run a command and its output appears here, stage by stage.</p>` + Object.keys(n.c).map(k => `<div class="stage" style="margin-top:12px"><b>${e(k)}</b><pre>${e((n.c[k].x || '').split('\n').slice(0, 8).join('\n'))}</pre></div>`).join('')]; } return ['The pipeline', st.length + (st.length > 1 ? ' stages' : ' stage'), '<div class="belt">' + st.map(([c, o]) => `<div class="stage"><b>${e(c)}</b><pre>${e(strip(o).split('\n').slice(0, 30).join('\n')) || '(no output)'}</pre></div>`).join('<div class="pipe"></div>') + '</div>']; },
  vars(sh) { return ['Variables', 'last exit code ' + sh.code, `<table class="vt"><tr><th>Name</th><th>Value</th><th>Exported</th></tr>${Object.entries(sh.vars).reverse().map(([k, v]) => `<tr><td>${e(k)}</td><td>${Array.isArray(v) ? v.map((x, i) => '[' + i + '] ' + e(x)).join('<br>') : e(v)}</td><td>${sh.exported.has(k) ? 'yes' : 'no'}</td></tr>`).join('')}</table>`]; },
  cron(sh) { const L = (sh.cron || '').split('\n').filter(l => l.trim() && l.trim()[0] !== '#').map(l => l.trim().split(/\s+/)); const n = ['minute', 'hour', 'day', 'month', 'weekday']; return ['Your schedule', '', `<table class="vt"><tr>${n.map(x => `<th>${x}</th>`).join('')}<th>command</th></tr>${L.map(p => `<tr>${p.slice(0, 5).map(x => `<td>${e(x)}</td>`).join('')}<td>${e(p.slice(5).join(' '))}</td></tr>`).join('') || '<tr><td colspan="6">No jobs yet</td></tr>'}</table>`]; }
};

Object.assign(VIEWS, window.LQ.views({ e, human, G, doorsHtml }));

/* draw the picture, then scroll it to whatever the last command changed */
function paint(V, sh, [t, s, h]) {
  const top = V.scrollTop, was = V.seen; V.innerHTML = `<h2>${e(t)}<span>${e(s)}</span></h2>${h}`; V.scrollTop = top;
  const I = [...V.querySelectorAll('.nd,tr,.box,.door,.stage,.commits li')], now = I.map(x => x.matches('.nd') ? x.className.replace(' new', '') + x.textContent : x.innerHTML), one = q => [...V.querySelectorAll(q)].pop();
  V.seen = { t, cwd: sh.cwd, now }; const first = !was || was.t !== t; let go = first || was.cwd !== sh.cwd ? one('.nd.at') : null;
  if (!go) go = one('.nd.new');
  if (!go && !first) { const i = now.findIndex((x, k) => x !== was.now[k]); go = i >= 0 ? I[i] : now.length < was.now.length ? I[I.length - 1] : null; if (go && go.matches('.stage')) go = I[I.length - 1]; }
  if (first && !go) V.scrollTop = 0; if (!go) return;
  const a = go.getBoundingClientRect(), b = V.getBoundingClientRect(), head = 60; if (a.top >= b.top + head && a.bottom <= b.bottom - 12) return;
  const y = V.scrollTop + a.top - b.top - Math.max(head, (b.height - a.height) / 2); if (V.scrollTo) V.scrollTo({ top: y, behavior: first || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- study PDFs, made by tools/make-pdf.py ---------- */
const pdf = (file, name, text, cls = 'link') => `<a class="${cls} pdf" href="pdf/${file}.pdf" download="${e(name.replace(/[\\/:*?"<>|]/g, '-'))}.pdf">${text}</a>`;
const lessonPdf = (L, cls) => pdf('lesson/' + L.id, SUBJECTS[L.subj].name + ' - ' + L.name, 'Download as PDF', cls);

/* ---------- mission ---------- */
function play(id) {
  const i = LEVELS.findIndex(l => l.id === id), L = LEVELS[i]; if (!L || !unlocked(i)) { location.hash = 'map'; return; }
  subj = L.subj; save.last = id; store();
  let sh = new Shell(L.setup), intro = 0, step = 0, hinted = new Set(), term, book = false, asking = false, wrong = null, deep = false;
  const pages = L.intro.length + (L.learn ? 1 : 0); // the last page is the list of commands
  main.innerHTML = '<div class="play' + (L.view === 'design' ? ' drawing' : '') + '"><div class="left"><section class="card mission"></section><section class="card view" aria-label="Live picture"></section></div><section class="term" aria-label="Terminal"></section></div>';
  const M = $('.mission'), V = $('.view');
  const table = () => `<div class="cmdlist">${L.learn.map(([w, what, ex]) => `<div class="cmdrow"><code>${e(w)}</code><p>${fmt(what)}</p>${ex ? `<p class="ex">Example:</p><code class="exc">${e(ex)}</code>` : ''}</div>`).join('')}</div>`;
  const tabs = () => { if (!L.learn) return; const d = document.createElement('div'); d.className = 'vtabs'; d.innerHTML = `<button class="chip" data-book="0" aria-pressed="${!book}">Picture</button><button class="chip" data-book="1" aria-pressed="${book}">Commands</button>`; V.prepend(d); d.onclick = ev => { const b = ev.target.closest('[data-book]'); if (!b) return; ev.stopPropagation(); book = b.dataset.book === '1'; draw(); V.scrollTop = 0; $(`[data-book="${+book}"]`, V).focus({ preventScroll: true }); }; };
  const draw = () => { if (book) { const top = V.scrollTop; V.seen = null; V.innerHTML = '<h2>Commands<span>for this mission</span></h2>' + table(); tabs(); V.scrollTop = top; } else { paint(V, sh, VIEWS[L.view](sh, L)); tabs(); } };
  const head = () => `<div class="where"><span>${e(ZONES[L.zone].name)}</span><a href="#map">Back to map</a></div><h1>${e(L.name)}</h1>`;
  const hints = k => hinted.has(k) ? `<div class="hint">The answer:\n<code class="block">${e(L.help[k].answer)}</code></div>` : '<div class="helps"><button class="link" id="cmds">Look at the commands again</button><button class="link" id="hint">Show the answer (costs a star)</button></div>';
  const question = k => { const [q, opts] = L.help[k].ask; return `<div class="ask"><p>${fmt(q)}</p><div class="row">${opts.map((o, i) => `<button class="btn line" data-ans="${i}"${wrong === i ? ' disabled' : ''}>${fmt(o)}</button>`).join('')}</div>${wrong != null ? '<p class="no" role="status">Not quite. Look at the terminal and the picture again.</p>' : ''}</div>`; };
  const deepPage = () => { const X = L.deep, sec = (t, h) => `<h3>${t}</h3>${h}`, pair = ([a, b]) => `<div class="cmdrow"><b>${fmt(a)}</b><p>${fmt(b)}</p></div>`;
    M.classList.add('study'); M.innerHTML = head() + `<h2>Interview depth</h2><p class="say">This is what interviewers ask after the easy question.</p><div class="deep">${sec('How it works', `<div class="cmdlist">${X.how.map(pair).join('')}</div>`)}${X.out ? sec('Read the real output', `<p>${fmt(X.out.note)}</p><pre tabindex="0">${e(X.out.text)}</pre><dl>${X.out.rows.map(([a, b]) => `<div><dt>${e(a)}</dt><dd>${fmt(b)}</dd></div>`).join('')}</dl>`) : ''}${sec('Common mistakes', `<div class="cmdlist">${X.wrong.map(pair).join('')}</div>`)}${sec('Follow-up questions', '<p>Say your answer aloud first. Then open ours and compare.</p>' + X.ask.map(([q, a]) => `<details><summary>${fmt(q)}</summary><p>${fmt(a)}</p></details>`).join(''))}</div><div class="row"><button class="btn go" id="undeep">Back to the mission</button>${lessonPdf(L)}</div>`;
    M.scrollTop = 0; $('#undeep').onclick = () => { deep = false; mission(); const b = $('#deep'); if (b) b.focus(); }; };
  const mission = () => {
    if (deep) return deepPage();
    M.classList.toggle('study', intro < pages && intro === L.intro.length);
    if (intro < pages) {
      const last = intro === L.intro.length, [t, b] = last ? ['Commands you need', ''] : L.intro[intro]; M.innerHTML = head() + `<h2>${e(t)}</h2>${last ? `<p class="say">Read these first. The words in capitals are yours to fill in. You can open this list again at any time with the button Commands.</p>${table()}` : `<p class="say">${fmt(b)}</p>`}<div class="row">${intro ? '<button class="btn line" id="bk">Back</button>' : ''}<button class="btn go" id="nx">${intro === pages - 1 ? 'Start typing' : 'Next'}</button><span class="n">${intro + 1} of ${pages}</span></div>`;
      $('#nx').onclick = () => { intro++; mission(); M.scrollTop = 0; if (intro === pages) term.focus(); else $('#nx').focus({ preventScroll: true }); }; if (intro) $('#bk').onclick = () => { intro--; mission(); $('#nx').focus(); }; return;
    }
    const fin = step >= L.steps.length, st = Math.max(1, 3 - hinted.size), nx = LEVELS[i + 1];
    M.innerHTML = head() + `<ol class="steps">${L.steps.map((s, k) => k < step ? `<li class="ok" data-n="${k + 1}"><div class="task">${fmt(s[0])}</div><div class="why">${fmt(s[4])}</div></li>` : k === step ? `<li class="now" data-n="${k + 1}"><div class="task">${fmt(s[0])}</div>${asking ? question(k) : L.help ? hints(k) : hinted.has(k) ? `<div class="hint">${fmt(s[1])}</div>` : '<button class="link" id="hint">Show a hint (costs a star)</button>'}</li>` : `<li class="wait" data-n="${k + 1}">${L.boss ? 'Next problem' : 'Next task'}</li>`).join('')}</ol>` +
      (fin ? `<div class="done-card"><div class="big" role="img" aria-label="${st} of 3 stars">${stars(st)}</div><h3>They may ask you: ${e(L.qa[0])}</h3><p>${fmt(L.qa[1])}</p><div class="row">${nx ? `<a class="btn go" href="#play/${nx.id}">Next: ${e(nx.name)}</a>` : '<a class="btn go" href="#interview">Go to interview practice</a>'}${L.deep ? '<button class="btn ghost-d" id="deep">Interview depth</button>' : ''}<button class="btn ghost-d" id="again">Play again</button>${lessonPdf(L, 'btn ghost-d')}</div></div>` : `<div class="row"><button class="link" id="reread">Read the lesson again</button>${L.deep && save.stars[id] ? '<button class="link" id="deep">Interview depth</button>' : ''}${lessonPdf(L)}</div>`);
    const dp = $('#deep'); if (dp) dp.onclick = () => { deep = true; mission(); $('#undeep').focus({ preventScroll: true }); };
    const h = $('#hint'); if (h) h.onclick = () => { hinted.add(step); mission(); term.focus(); };
    const c = $('#cmds'); if (c) c.onclick = () => { book = true; draw(); V.scrollTop = 0; if (innerWidth <= 900 && V.scrollIntoView) V.scrollIntoView({ block: 'start' }); else term.focus(); };
    M.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { if (+b.dataset.ans === L.help[step].ask[2]) { asking = false; wrong = null; pass(); term.focus(); } else { wrong = +b.dataset.ans; mission(); const n = $('[data-ans]:not([disabled])', M); if (n) n.focus(); } }); const a = $('#again'); if (a) a.onclick = () => play(id); const r = $('#reread'); if (r) r.onclick = () => { intro = 0; mission(); };
  };
  const onRun = r => {
    draw(); if (step >= L.steps.length || asking) return; let ok = false; try { ok = L.steps[step][3](sh, r); } catch (x) { console.error(x); } if (!ok) return;
    intro = pages; if (L.help && L.help[step].ask) { asking = true; mission(); say(L.help[step].ask[0].replace(/`/g, '')); const q = $('.ask'); if (q && q.scrollIntoView) q.scrollIntoView({ block: 'nearest' }); return; }
    pass();
  };
  const pass = () => {
    say('Correct. ' + L.steps[step][4].replace(/`/g, '')); step++;
    if (step >= L.steps.length) { save.stars[id] = Math.max(save.stars[id] || 0, Math.max(1, 3 - hinted.size)); store(); showRank(); }
    mission(); const t = $('.done-card') || $('.steps .now'); if (t && t.scrollIntoView && innerWidth > 900) t.scrollIntoView({ block: 'nearest' });
  };
  const boot = () => { term = terminal($('.term'), sh, onRun, () => { sh = new Shell(L.setup); step = 0; hinted = new Set(); asking = false; wrong = null; deep = false; boot(); mission(); draw(); term.focus(); }); };
  V.onclick = ev => { const b = ev.target.closest('[data-run],[data-pick]'); if (!b) return; const top = V.scrollTop, k = b.dataset.pick; if (k) { window.LQ.pick = window.LQ.pick === k ? null : k; draw(); } else { if (intro < pages) { intro = pages; mission(); } term.run(b.dataset.run); } V.scrollTop = top; const n = $(k ? `[data-pick="${k}"]` : `[data-run="${b.dataset.run}"]`, V) || $('[data-pick][aria-pressed="true"]', V) || $('[data-pick]', V); if (n) n.focus({ preventScroll: true }); };
  window.LQ.pick = null; boot(); mission(); draw(); if (innerWidth > 900) $('#nx').focus({ preventScroll: true });
}
function free() {
  let sh; const setup = s => { s.addNginx(); s.startSvc('nginx'); ['git', 'gh', 'docker.io', 'terraform', 'ansible', 'awscli', 'prometheus'].forEach(k => s.pkgs.add(k)); window.LQ.cluster(s); window.LQ.kubeSystem(s); s.cloud.A.basic = true; window.LQ.archFs(s); s.disks.push({ name: 'sdb', dev: '/dev/sdb', size: 50 }); s.root.c.home.c.you.c['readme.txt'] = window.LQ.F('Try anything. Type help to see the commands.\n', { o: 'you', g: 'you' }); };
  main.innerHTML = '<div class="play"><div class="left"><section class="card mission"><h1>Free play</h1><p>No tasks here. Try commands and break things. Reset puts it all back. Type <code>help</code> for a list.</p><div class="filters" style="margin:18px 0 0"></div></section><section class="card view" aria-label="Live picture"></section></div><section class="term" aria-label="Terminal"></section></div>';
  let v = 'tree'; const N = { tree: 'Folders', perms: 'Permissions', procs: 'Processes', disk: 'Disk', services: 'Services', pipe: 'Pipeline', vars: 'Variables', users: 'Users', disks: 'Disks', stats: 'Performance', fw: 'Firewall', git: 'Git', docker: 'Docker', kube: 'Kubernetes', karch: 'Cluster', awsbase: 'AWS', arch: 'Architecture' };
  const draw = () => paint($('.view'), sh, VIEWS[v](sh, {}));
  const chips = () => { $('.filters').innerHTML = Object.keys(N).map(k => `<button class="chip" data-v="${k}" aria-pressed="${k === v}">${N[k]}</button>`).join(''); document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { v = b.dataset.v; chips(); draw(); $(`[data-v=${v}]`).focus(); }); };
  const boot = () => { sh = new Shell(setup); const t = terminal($('.term'), sh, draw, boot); draw(); t.focus(); }; chips(); boot();
}

/* ---------- speed round ---------- */
let timer = null; const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function rush() {
  main.innerHTML = `<div class="page"><h1>Speed round</h1><p>You get 60 seconds. Read what is needed and pick the right command. Every third correct answer in a row adds 3 seconds, and a wrong answer costs 3.</p><button class="btn go" id="s">Start the clock</button>${save.best ? `<p style="margin-top:20px">Your best: ${save.best}</p>` : ''}</div>`;
  $('#s').onclick = () => {
    let left = 60, score = 0, row = 0, deck = shuffle(RUSH), miss = [], lock = false, prev = performance.now();
    main.innerHTML = '<div class="page"><div class="score"><span id="sc">0 correct</span><span id="tm"></span></div><div class="clock"><b></b></div><h1 class="need"></h1><div class="opts"></div></div>'; let cur;
    const end = () => { clearInterval(timer); timer = null; document.onkeydown = null; const rec = score > save.best; if (rec) { save.best = score; store(); } main.innerHTML = `<div class="page"><h1>${score} correct${rec ? ', your new best' : ''}</h1><p>${miss.length ? 'These are worth another look:' : score ? 'Not a single mistake.' : 'Have another go.'}</p><dl class="cmds" style="margin-bottom:28px">${miss.map(m => `<div style="grid-template-columns:1fr 1fr"><dd>${e(m[0])}</dd><dt>${e(m[1])}</dt></div>`).join('')}</dl><button class="btn go" id="s2">Play again</button></div>`; $('#s2').onclick = rush; $('#s2').focus(); };
    const ask = () => { if (!deck.length) deck = shuffle(RUSH); cur = deck.pop(); lock = false; $('.need').textContent = cur[0]; $('.opts').innerHTML = shuffle([cur, ...shuffle(RUSH.filter(r => r !== cur)).slice(0, 3)]).map((r, k) => `<button class="opt" data-c="${e(r[1])}">${k + 1}. ${e(r[1])}</button>`).join(''); document.querySelectorAll('.opt').forEach(b => b.onclick = () => pick(b)); };
    const pick = b => { if (lock || !b) return; lock = true; const ok = b.dataset.c === cur[1]; document.querySelectorAll('.opt').forEach(x => { if (x.dataset.c === cur[1]) x.classList.add('yes'); }); if (ok) { score++; row++; if (row % 3 === 0) left = Math.min(60, left + 3); } else { row = 0; left -= 3; b.classList.add('no'); if (!miss.includes(cur)) miss.push(cur); } $('#sc').textContent = score + ' correct' + (row > 2 ? ', ' + row + ' in a row' : ''); setTimeout(() => { if (timer && $('.opts')) ask(); }, ok ? 280 : 1300); };
    document.onkeydown = k => { if (/^[1-4]$/.test(k.key)) pick(document.querySelectorAll('.opt')[k.key - 1]); };
    timer = setInterval(() => { const n = performance.now(); left -= (n - prev) / 1000; prev = n; if (left <= 0) return end(); $('.clock b').style.width = left / 60 * 100 + '%'; $('#tm').textContent = Math.ceil(left) + ' s'; }, 100); ask();
  };
}

/* ---------- interview ---------- */
let topic = 'All';
function interview() {
  const all = [...new Set(QUESTIONS.map(q => q[0]))], tops = ['All', 'Linux', ...SUBJECTS.slice(1).map(s => ({ aws: 'AWS', iac: 'IaC' })[s.id] || s.name).filter(t => all.includes(t)), 'DevOps'], sub = LINUX.filter(t => all.includes(t)); let cur, shown = false, last;
  const pool = () => QUESTIONS.filter(q => topic === 'All' || (topic === 'Linux' ? LINUX.includes(q[0]) : q[0] === topic)), LV = ['', 'Beginner', 'Intermediate', 'Advanced'];
  const pick = () => { const P = pool(); let C = P.filter(q => !save.known[q[2]]); if (C.length > 1) C = C.filter(q => q !== last); const easy = Math.min(...C.map(q => q[1])); const S = C.filter(q => q[1] === easy); cur = S[Math.floor(Math.random() * S.length)] || null; shown = false; draw(); };
  const draw = () => {
    const P = pool(), k = P.filter(q => save.known[q[2]]).length;
    main.innerHTML = `<div class="page"><h1>Interview practice</h1><p>Say your answer out loud first, then compare. Easier questions come first, and the ones you miss come back.</p><div class="row" style="margin:0 0 22px"><button class="btn go" id="mock">Start a mock interview</button><span class="muted">12 mixed questions${topic === 'All' ? '' : ' about ' + topic} with follow-ups, about 20 minutes</span>${(() => { const s = SUBJECTS.find(s => s.id !== 'final' && [s.name, ({ aws: 'AWS', iac: 'IaC' })[s.id]].includes(LINUX.includes(topic) ? 'Linux' : topic)); return s ? pdf('questions-' + s.id, s.name + ' interview questions', 'Download the ' + e(s.name) + ' questions as PDF') : pdf('questions-all', 'All interview questions', 'Download all questions as PDF'); })()}</div><div class="filters">${tops.map(t => `<button class="chip" data-t="${t}" aria-pressed="${t === topic}">${t}</button>`).join('')}</div>${topic === 'Linux' || sub.includes(topic) ? `<div class="filters small" aria-label="Linux topics">${sub.map(t => `<button class="chip" data-t="${t}" aria-pressed="${t === topic}">${t}</button>`).join('')}</div>` : ''}<div class="score"><span>${k} of ${P.length} known</span></div><div class="clock"><b style="width:${k / P.length * 100}%"></b></div>${cur ? `<section class="card q"><div class="meta">${cur[0]}, ${LV[cur[1]].toLowerCase()}</div><h2>${e(cur[2])}</h2>${shown ? `<div class="ans">${e(cur[3])}</div><div class="row"><button class="btn go" id="y">I knew it</button><button class="btn line" id="n">Ask me again later</button></div>` : '<button class="btn" id="sh">Show the answer</button>'}</section>` : `<section class="card q"><h2>You know every question here</h2><button class="btn" id="rs">Start this topic again</button></section>`}</div>`;
    $('#mock').onclick = () => mock(pool());
    main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { topic = b.dataset.t; pick(); $(`[data-t="${topic}"]`).focus(); });
    if (!cur) { $('#rs').onclick = () => { P.forEach(q => delete save.known[q[2]]); store(); pick(); }; return; }
    if (shown) { const go = v => { last = cur; if (v) { save.known[cur[2]] = 1; store(); } pick(); $('#sh') && $('#sh').focus(); }; $('#y').onclick = () => go(true); $('#n').onclick = () => go(false); } else $('#sh').onclick = () => { shown = true; draw(); $('#y').focus(); };
  };
  pick();
}
/* 12 questions, easy to hard, spread over topics, and up to 5 follow-ups from the interview depth pages. You judge yourself, then see where you are weak. */
function mock(P) {
  const FU = {}; LEVELS.forEach(l => { if (l.deep && l.qa) FU[l.qa[0]] = l.deep.ask; });
  const deck = [], by = {}; shuffle(P).forEach(q => (by[q[0]] = by[q[0]] || []).push(q)); const K = shuffle(Object.keys(by)); for (let i = 0; deck.length < Math.min(12, P.length); i++) { const B = by[K[i % K.length]], f = Math.random() < .6 ? B.findIndex(q => FU[q[2]]) : -1, q = f < 0 ? B.pop() : B.splice(f, 1)[0]; if (q) deck.push(q); } deck.sort((a, b) => a[1] - b[1]);
  const N = deck.length; let i = 0, shown = false, more = 0; const res = [], PT = { yes: 1, part: .5, no: 0 };
  const end = () => { const pts = res.reduce((a, r) => a + PT[r], 0), pc = Math.round(pts / deck.length * 100), T = {}; deck.forEach((q, k) => { const t = T[q[0]] = T[q[0]] || [0, 0]; t[0] += PT[res[k]]; t[1]++; }); const miss = deck.filter((q, k) => res[k] !== 'yes');
    main.innerHTML = `<div class="page"><h1>${pc}% answered</h1><p>${pc >= 80 ? 'Strong. Repeat this until it happens every time.' : pc >= 50 ? 'A good base. Go through the answers below, then try again.' : 'Too early for a real interview, and that is fine. Play the missions on the topics below first.'}</p><table class="vt" style="margin-bottom:26px"><tr><th>Topic</th><th>Points</th></tr>${Object.entries(T).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, v]) => `<tr><td>${e(t)}</td><td>${v[0]} of ${v[1]}</td></tr>`).join('')}</table>${miss.length ? '<h2 style="margin-bottom:12px">Learn these</h2>' + miss.map(q => `<section class="card" style="margin-bottom:12px"><b>${e(q[2])}</b><p style="margin-top:8px">${e(q[3])}</p></section>`).join('') : ''}<div class="row"><button class="btn go" id="m2">New mock interview</button><button class="btn line" id="mb">Back to practice</button></div></div>`; $('#m2').onclick = () => mock(P); $('#mb').onclick = interview; scrollTo(0, 0); $('#m2').focus({ preventScroll: true }); };
  const draw = () => { const q = deck[i], n = deck.slice(0, i + 1).filter(q => !q[4]).length; main.innerHTML = `<div class="page"><h1>Mock interview</h1><p>Answer out loud, in two or three sentences, as if someone sat across from you. Then look.</p><div class="score"><span>Question ${n} of ${N}${q[4] ? ', follow-up' : ''}</span></div><div class="clock"><b style="width:${(n - 1) / N * 100}%"></b></div><section class="card q"><div class="meta">${e(q[0])}${q[4] ? ', they ask further' : ''}</div><h2>${e(q[2])}</h2>${shown ? `<div class="ans">${e(q[3])}</div><div class="row"><button class="btn go" data-r="yes">I said that</button><button class="btn line" data-r="part">Partly</button><button class="btn line" data-r="no">I did not know</button></div>` : '<button class="btn" id="sh">Show the answer</button>'}</section><button class="link" id="stop" style="margin-top:18px">Stop the interview</button></div>`; $('#stop').onclick = interview; if (shown) { main.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { res.push(b.dataset.r); if (!q[4]) { if (b.dataset.r === 'yes') save.known[q[2]] = 1; else delete save.known[q[2]]; store(); if (b.dataset.r !== 'no' && FU[q[2]] && more < 5) { more++; const [a, b] = shuffle([...FU[q[2]]])[0]; deck.splice(i + 1, 0, [q[0], q[1], a, b, 1]); } } i++; shown = false; i < deck.length ? draw() : end(); }); $('[data-r]').focus(); } else { $('#sh').onclick = () => { shown = true; draw(); }; $('#sh').focus(); } };
  draw();
}
function sheet() {
  const K = Object.keys(DESC).sort(); main.innerHTML = '<div class="page"><h1>Cheat sheet</h1><p>Every command from the missions. Search by name or by what you want to do.</p><label class="sr" for="f">Search commands</label><input class="search" id="f" placeholder="Try: disk, copy, port"><dl class="cmds"></dl></div>';
  const d = t => { const h = K.filter(k => (k + ' ' + DESC[k]).toLowerCase().includes(t.trim().toLowerCase())); $('.cmds').innerHTML = h.map(k => `<div><dt>${e(k)}</dt><dd>${e(DESC[k])}</dd></div>`).join('') || '<p>No command matches. Try a shorter word.</p>'; }; $('#f').oninput = x => d(x.target.value); d('');
}

function route() {
  clearInterval(timer); timer = null; document.onkeydown = null; if ($('#editor').open) $('#editor').close(); if ($('#vim').open) $('#vim').close();
  const [p, id] = (location.hash.slice(1) || 'map').split('/'); const R = { map, roadmap, rush, interview, sheet, free, play: () => play(id), project: () => project(id) };
  document.querySelectorAll('#nav a').forEach(a => { const on = a.hash === '#' + (p === 'play' || p === 'project' ? 'map' : p); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  scrollTo(0, 0); showRank(); (R[p] || map)();
}
addEventListener('hashchange', route); route();
})();
