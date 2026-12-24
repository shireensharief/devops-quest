/* More git, on top of advshell.js: log filters, blame, shortlog, cherry-pick, rebase (also -i), bisect, annotated tags, describe, the .git folder, cat-file, hooks, worktrees, rm --cached, check-ignore, filter-repo, LFS, pull --rebase, force-with-lease, and pull requests with gh. Keeps the state of advshell.js. */
(function (root) {
'use strict';
const L = root.LQ, { C, D, F } = L, { opts, lines, parse } = L.kit, anc = (r, id) => L.anc(r, id), head = r => L.gitHead(r);
const hex = n => { let s = ''; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; };
const hsh = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return ('0000000' + h.toString(16)).slice(-7); };
const U = t => { throw t; }, ow = () => ({ o: 'you', g: 'you' }), first = m => String(m).split('\n')[0];
const repoAt = s => { let p = s.cwd; for (; ;) { if (s.git[p]) return s.git[p]; if (p === '/') return null; p = p.slice(0, p.lastIndexOf('/')) || '/'; } };
const T = (r, id) => id ? r.obj[id].t : {}, dif = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).sort();
const who = k => k.a || 'You <you@iceberg>', nameOf = k => who(k).split(' <')[0], day = k => k.d || new Date(Date.UTC(2026, 9, 1) + k.n * 86400000).toISOString().slice(0, 10);
const cfg = (s, k) => { const c = s.gitcfg || {}, q = Object.keys(c).find(x => x.toLowerCase() === k.toLowerCase()); return q ? c[q] : ''; };
const me = s => cfg(s, 'user.name') ? cfg(s, 'user.name') + ' <' + (cfg(s, 'user.email') || 'you@iceberg') + '>' : '';
const relp = (s, r, p) => { const q = s.abs(p); return q === r.dir ? '' : q.slice(r.dir.length + 1); };
const disk = (s, r) => { const o = {}, n = s.node(r.dir); if (n) s.walk('', n, (p, x) => { if (x.t === 'f' && !p.startsWith('/.git/')) o[p.slice(1)] = x.x; }); if (L.gitFix) L.gitFix(s, r, o); return o; };
const dirty = (s, r) => { const w = disk(s, r); return dif(T(r, head(r)), r.idx).length > 0 || Object.keys(r.idx).some(k => w[k] !== r.idx[k]); };
const put = (s, r, nT, oT) => { const gl = x => L.isGL && L.isGL(x); for (const k in oT) if (!(k in nT) && !gl(oT[k]) && s.node(r.dir + '/' + k)) s.del(r.dir + '/' + k); for (const k in nT) { if (gl(nT[k])) continue; const f = r.dir + '/' + k, par = f.slice(0, f.lastIndexOf('/')); if (!s.node(par)) C.mkdir.call(s, ['-p', par]); if (!s.node(f) || s.node(f).x !== nT[k]) s.write(f, nT[k]); } };
const mk = (r, msg, t, p, x) => { const id = hex(7); r.obj[id] = { id, msg, t: { ...t }, p: [...new Set(p.filter(Boolean))], n: ++r.n, ...x }; return id; };
const go = (s, r, id, why) => { const old = r.idx; if (r.det) r.det = id; else r.br[r.head] = id; put(s, r, T(r, id), old); r.idx = { ...T(r, id) }; r.log.unshift([id, why]); };
const glob = g => new RegExp('(^|/)' + g.replace(/\/$/, '').replace(/[.+^$()|[\]\\{}]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '(/|$)');
const lfsPats = a => lines(a || '').filter(l => /filter=lfs/.test(l)).map(l => glob(l.trim().split(/\s+/)[0]));
const semver = (a, b) => { const p = x => x.replace(/^v/, '').split(/[.-]/).map(n => isNaN(n) ? n : +n); const x = p(a), y = p(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i] === y[i]) continue; if (x[i] == null) return -1; if (y[i] == null) return 1; return x[i] < y[i] ? -1 : 1; } return 0; };

/* HEAD, HEAD~2, HEAD^2, main, origin/main, v1.0.0, HEAD@{1}, a short id */
const res = (r, x) => {
  x = String(x || 'HEAD'); let m = /^(?:HEAD)?@\{(\d+)\}$/.exec(x);
  if (m) { const e = r.log[+m[1]]; if (!e) U("fatal: log for 'HEAD' only has " + r.log.length + ' entries'); return e[0]; }
  const q = /^(.*?)((?:~\d*|\^\d?)*)$/.exec(x), b = q[1];
  let id = b === 'HEAD' || b === '' ? head(r) : r.br[b] || (r.tags || {})[b] || (b.startsWith('origin/') && r.rem && r.rem.br[b.slice(7)]) || (/^[0-9a-f]{4,}$/.test(b) ? Object.keys(r.obj).find(k => k.startsWith(b)) : null);
  if (!id) U("fatal: ambiguous argument '" + x + "': unknown revision or path not in the working tree.");
  for (const t of q[2].match(/~\d*|\^\d?/g) || []) { const n = t[0] === '~' ? (t.length > 1 ? +t.slice(1) : 1) : 1, w = t[0] === '^' && t.length > 1 ? +t.slice(1) - 1 : 0; for (let i = 0; i < n; i++) { id = r.obj[id].p[w]; if (!id) U("fatal: '" + x + "' goes back before the first commit"); } }
  return id;
};
const isRef = (r, x) => { try { res(r, x); return true; } catch { return false; } };
const deco = (r, id) => { const t = []; if (r.det === id) t.push('HEAD'); Object.keys(r.br).filter(b => r.br[b] === id && !b.startsWith('origin/')).sort((x, y) => (y === r.head) - (x === r.head)).forEach(b => t.push(b === r.head && !r.det ? 'HEAD -> ' + b : b)); if (r.rem) Object.keys(r.rem.br).filter(b => r.rem.br[b] === id).forEach(b => t.push('origin/' + b)); Object.keys(r.tags || {}).filter(g => r.tags[g] === id).forEach(g => t.push('tag: ' + g)); return t.length ? ' (' + t.join(', ') + ')' : ''; };
const patch = (A, B, io) => dif(A, B).forEach(k => { io.ln('diff --git a/' + k + ' b/' + k + '\n--- ' + (k in A ? 'a/' + k : '/dev/null') + '\n+++ ' + (k in B ? 'b/' + k : '/dev/null')); const x = lines(A[k] || ''), y = lines(B[k] || ''); x.filter(l => !y.includes(l)).forEach(l => io.ln('\x1b[31m-' + l + '\x1b[0m')); y.filter(l => !x.includes(l)).forEach(l => io.ln('\x1b[32m+' + l + '\x1b[0m')); });
const stat = (A, B, io) => { const fs = dif(A, B); let I = 0, X = 0; fs.forEach(k => { const x = lines(A[k] || ''), y = lines(B[k] || ''), a = y.filter(l => !x.includes(l)).length, d = x.filter(l => !y.includes(l)).length; I += a; X += d; io.ln(' ' + k + ' | ' + (a + d) + ' ' + '\x1b[32m' + '+'.repeat(a) + '\x1b[31m' + '-'.repeat(d) + '\x1b[0m'); }); io.ln(' ' + fs.length + ' file' + (fs.length === 1 ? '' : 's') + ' changed, ' + I + ' insertions(+), ' + X + ' deletions(-)'); };
const show1 = (r, k, io) => io.ln('commit ' + k.id + deco(r, k.id) + (k.p.length > 1 ? '\nMerge: ' + k.p.join(' ') : '') + '\nAuthor: ' + who(k) + '\nDate:   ' + day(k) + '\n\n' + k.msg.split('\n').map(l => '    ' + l).join('\n') + '\n');
/* the changes of one commit, put on top of another tree */
const apply = (r, base, k) => { const P = T(r, k.p[0]), o = { ...base }; for (const f of dif(P, k.t)) { if (o[f] !== P[f] && o[f] !== k.t[f]) U('CONFLICT (content): Merge conflict in ' + f + '\nerror: could not apply ' + k.id + '... ' + first(k.msg) + '\nNothing was changed.'); if (f in k.t) o[f] = k.t[f]; else delete o[f]; } return o; };
const mine = (r, tip, base) => { const B = anc(r, base); return [...anc(r, tip)].filter(i => !B.has(i)).map(i => r.obj[i]).filter(k => k.p.length < 2).sort((a, b) => a.n - b.n); };
const replay = (r, onto, list) => { let cur = onto; for (const k of list) cur = mk(r, k.msg, apply(r, T(r, cur), k), [cur], k.a ? { a: k.a } : {}); return cur; };
/* objects for cat-file: blobs and trees get a hash of their content */
const blobH = x => hsh('blob ' + x);
const treeOf = (t, M) => { const sub = {}, E = []; for (const [k, x] of Object.entries(t)) { const i = k.indexOf('/'); if (i < 0) { const h = blobH(x); M[h] = ['blob', x]; E.push(['100644', 'blob', h, k]); } else (sub[k.slice(0, i)] = sub[k.slice(0, i)] || {})[k.slice(i + 1)] = x; } for (const [d, st] of Object.entries(sub)) E.push(['040000', 'tree', treeOf(st, M), d]); E.sort((a, b) => a[3] < b[3] ? -1 : 1); const h = hsh('tree ' + E.map(e => e.join(' ')).join('\n')); M[h] = ['tree', E]; return h; };
const lookup = (r, x) => {
  const M = {}; let m = /^(.*)\^\{tree\}$/.exec(x); if (m) { const h = treeOf(T(r, res(r, m[1] || 'HEAD')), M); return [h, ...M[h]]; }
  m = /^([^:]*):(.*)$/.exec(x); if (m) { const t = T(r, res(r, m[1] || 'HEAD')), p = m[2].replace(/\/$/, ''); if (!p) { const h = treeOf(t, M); return [h, ...M[h]]; } if (p in t) return [blobH(t[p]), 'blob', t[p]]; const sub = Object.fromEntries(Object.entries(t).filter(([k]) => k.startsWith(p + '/')).map(([k, v]) => [k.slice(p.length + 1), v])); if (!Object.keys(sub).length) U("fatal: path '" + p + "' does not exist in '" + (m[1] || 'HEAD') + "'"); const h = treeOf(sub, M); return [h, ...M[h]]; }
  if (isRef(r, x)) { const id = res(r, x); return [id, 'commit', r.obj[id]]; }
  Object.values(r.obj).forEach(k => treeOf(k.t, M)); const h = /^[0-9a-f]{4,}$/.test(x) && Object.keys(M).find(q => q.startsWith(x)); if (!h) U('fatal: Not a valid object name ' + x); return [h, ...M[h]];
};
const secs = k => Math.floor(Date.UTC(2026, 9, 1) / 1000) + k.n * 86400;
const commitText = k => 'tree ' + treeOf(k.t, {}) + '\n' + k.p.map(p => 'parent ' + p + '\n').join('') + 'author ' + who(k) + ' ' + secs(k) + ' +0530\ncommitter ' + who(k) + ' ' + secs(k) + ' +0530\n\n' + k.msg + '\n';
/* keep .git/HEAD and .git/refs in step, so cat can read them */
const refDir = (map) => { const o = {}; for (const [b, id] of Object.entries(map || {})) { if (b.startsWith('origin/')) continue; const p = b.split('/'); let c = o; p.slice(0, -1).forEach(x => { c = c[x] = c[x] && typeof c[x] === 'object' ? c[x] : {}; }); c[p[p.length - 1]] = id + '\n'; } const md = q => D(Object.fromEntries(Object.entries(q).map(([k, v]) => [k, typeof v === 'string' ? F(v, ow()) : md(v)])), ow()); return md(o); };
const sync = (s, r) => { const g = s.node(r.dir + '/.git'); if (!g || g.t !== 'd') return; g.c.HEAD = F(r.det ? r.det + '\n' : 'ref: refs/heads/' + r.head + '\n', ow()); g.c.refs = D({ heads: refDir(r.br), tags: refDir(r.tags) }, ow()); };
L.gitSync = sync;

const H = {
  log(r, z, io) {
    const f = new Set(), v = {}, revs = [], paths = []; let dd = false;
    for (let i = 0; i < z.length; i++) {
      const x = z[i]; if (dd) { paths.push(x); continue; } if (x === '--') { dd = true; continue; }
      let m = /^--(author|grep|format|pretty|since|until)=([\s\S]*)$/.exec(x); if (m) { v[m[1]] = m[2]; continue; }
      if (/^--(author|grep|format|pretty)$/.test(x)) { v[x.slice(2)] = z[++i]; continue; }
      m = /^-([SGn])([\s\S]*)$/.exec(x); if (m) { v[m[1]] = m[2] || z[++i]; continue; }
      if (/^-\d+$/.test(x)) { v.n = x.slice(1); continue; }
      if (x[0] === '-') { f.add(x.replace(/^-+/, '')); continue; }
      const [a, b] = x.split(/\.\.\.?/); if (isRef(r, a || 'HEAD') && (!x.includes('..') || isRef(r, b || 'HEAD')) || x[0] === '^' && isRef(r, x.slice(1))) revs.push(x); else if (Object.values(r.obj).some(k => Object.keys(k.t).some(q => q === relp(this, r, x) || q.startsWith(relp(this, r, x) + '/'))) || this.node(this.abs(x))) paths.push(x); else U("fatal: ambiguous argument '" + x + "': unknown revision or path not in the working tree.");
    }
    if (!head(r) && !f.has('all') && !revs.length) U("fatal: your current branch '" + r.head + "' does not have any commits yet");
    const inc = [], exc = []; revs.forEach(x => { if (x.includes('..')) { const [a, b] = x.split(/\.\.\.?/); exc.push(res(r, a || 'HEAD')); inc.push(res(r, b || 'HEAD')); } else if (x[0] === '^') exc.push(res(r, x.slice(1))); else inc.push(res(r, x)); });
    if (f.has('all')) inc.push(...Object.values(r.br), ...Object.values(r.tags || {}), ...Object.values((r.rem || {}).br || {})); if (!inc.length) inc.push(head(r));
    let S; if (f.has('first-parent')) { S = new Set(); for (let i = inc[0]; i; i = r.obj[i].p[0]) S.add(i); } else S = new Set(inc.filter(Boolean).flatMap(i => [...anc(r, i)]));
    exc.forEach(e => anc(r, e).forEach(i => S.delete(i)));
    let K = [...S].map(i => r.obj[i]).sort((x, y) => y.n - x.n); const P = paths.map(p => relp(this, r, p));
    if (P.length) K = K.filter(k => dif(T(r, k.p[0]), k.t).some(q => P.some(p => !p || q === p || q.startsWith(p + '/'))));
    if (v.author) { const re = new RegExp(v.author, 'i'); K = K.filter(k => re.test(who(k))); }
    if (v.grep) { const re = new RegExp(v.grep, f.has('i') || f.has('regexp-ignore-case') ? 'i' : ''); K = K.filter(k => re.test(k.msg)); }
    if (v.S != null) { const cnt = t => Object.values(t).reduce((n, x) => n + x.split(v.S).length - 1, 0); K = K.filter(k => cnt(T(r, k.p[0])) !== cnt(k.t)); }
    if (v.G != null) { const re = new RegExp(v.G); K = K.filter(k => { const A = T(r, k.p[0]); return dif(A, k.t).some(q => { const x = lines(A[q] || ''), y = lines(k.t[q] || ''); return [...x.filter(l => !y.includes(l)), ...y.filter(l => !x.includes(l))].some(l => re.test(l)); }); }); }
    if (f.has('merges')) K = K.filter(k => k.p.length > 1); if (f.has('no-merges')) K = K.filter(k => k.p.length < 2);
    K = K.slice(0, +(v.n || 1e9)); if (f.has('reverse')) K.reverse();
    const fm = v.format || v.pretty, g = f.has('graph') ? '* ' : '';
    for (const k of K) {
      if (fm && fm !== 'oneline') io.ln(g + fm.replace(/^t?format:/, '').replace(/%(h|H|an|ae|s|ad|ar|d|n|p)/g, (_, c) => ({ h: k.id, H: k.id, an: nameOf(k), ae: (who(k).match(/<(.*)>/) || [])[1] || '', s: first(k.msg), ad: day(k), ar: 'some days ago', d: deco(r, k.id), n: '\n', p: k.p.join(' ') })[c]));
      else if (f.has('oneline') || fm === 'oneline') io.ln(g + k.id + deco(r, k.id) + ' ' + first(k.msg));
      else show1(r, k, io);
      if (f.has('stat')) stat(T(r, k.p[0]), k.t, io); if (f.has('p') || f.has('patch')) patch(T(r, k.p[0]), k.t, io);
    }
  },
  show(r, z, io) {
    const x = z.find(q => q[0] !== '-') || 'HEAD';
    if (/^[^:]*:.*$/.test(x) && !/^[a-z]+:\/\//.test(x)) { const [, ty, c] = lookup(r, x); if (ty === 'tree') c.forEach(e => io.ln(e[3] + (e[1] === 'tree' ? '/' : ''))); else io.o(c); return; }
    const tg = (r.tagm || {})[x]; if (tg) io.ln('tag ' + x + '\nTagger: ' + tg.a + '\nDate:   ' + tg.d + '\n\n' + tg.m + '\n');
    const k = r.obj[res(r, x)]; show1(r, k, io); if (z.includes('--stat')) stat(T(r, k.p[0]), k.t, io); else if (!z.includes('--no-patch') && !z.includes('-s')) patch(T(r, k.p[0]), k.t, io);
  },
  diff(r, z, io, O) {
    const fl = z.filter(x => x[0] === '-' && x !== '--'), rv = z.slice(0, z.includes('--') ? z.indexOf('--') : z.length).filter(x => x[0] !== '-');
    if (!rv.length || !rv.every(x => x.split(/\.\.\.?/).every(q => isRef(r, q || 'HEAD')))) return O('diff', ...z.map(x => x === '--cached' ? '--staged' : x));
    let A, B; if (rv.length === 1 && rv[0].includes('..')) { const [x, y] = rv[0].split(/\.\.\.?/); A = T(r, res(r, x || 'HEAD')); B = T(r, res(r, y || 'HEAD')); }
    else if (rv.length >= 2) { A = T(r, res(r, rv[0])); B = T(r, res(r, rv[1])); }
    else { A = T(r, res(r, rv[0])); const w = disk(this, r); B = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(r.idx)])) if (k in w) B[k] = w[k]; if (fl.includes('--staged') || fl.includes('--cached')) B = r.idx; }
    if (fl.includes('--stat')) stat(A, B, io); else if (fl.includes('--name-only')) dif(A, B).forEach(k => io.ln(k)); else patch(A, B, io);
  },
  blame(r, z, io) {
    const o = opts(z, 'L'), p = o.r[0]; if (!p) U('usage: git blame [-L FROM,TO] FILE'); const q = relp(this, r, p), h = head(r), cur = T(r, h)[q]; if (cur == null) U("fatal: no such path '" + q + "' in HEAD");
    const chain = []; for (let i = h; i; i = r.obj[i].p[0]) chain.push(r.obj[i]); const [a, b] = o.v.L ? o.v.L.split(',').map(Number) : [1, 1e9];
    lines(cur).forEach((ln, i) => { if (i + 1 < a || i + 1 > (b || a)) return; let k = chain[0]; for (const c of chain) { if (lines(c.t[q] || '').includes(ln)) k = c; else break; } io.ln(k.id + ' (' + nameOf(k).padEnd(11) + ' ' + day(k) + ' ' + String(i + 1).padStart(2) + ') ' + ln); });
  },
  shortlog(r, z, io) { const c = {}; anc(r, head(r)).forEach(i => { const n = nameOf(r.obj[i]); (c[n] = c[n] || []).push(first(r.obj[i].msg)); }); const s = z.some(x => /^-[a-z]*s/.test(x)); Object.entries(c).sort((x, y) => y[1].length - x[1].length || (x[0] < y[0] ? -1 : 1)).forEach(([n, m]) => io.ln(s ? String(m.length).padStart(6) + '\t' + n : n + ' (' + m.length + '):\n' + m.map(x => '      ' + x).join('\n') + '\n')); },
  'cherry-pick'(r, z, io) {
    const o = opts(z); if (o.f.has('abort') || o.f.has('continue')) U('error: no cherry-pick in progress'); if (!o.r.length) U('usage: git cherry-pick COMMIT'); if (dirty(this, r)) U('error: your local changes would be overwritten by cherry-pick.\nhint: commit your changes or stash them to proceed.');
    for (const x of o.r) { const id = res(r, x), k = r.obj[id]; if (k.p.length > 1) U('error: commit ' + id + ' is a merge but no -m option was given.'); const t = apply(r, T(r, head(r)), k); if (!dif(T(r, head(r)), t).length) U('The previous cherry-pick is now empty: this change is already on this branch.'); const n = mk(r, k.msg + (o.f.has('x') ? '\n\n(cherry picked from commit ' + id + ')' : ''), t, [head(r)], k.a ? { a: k.a } : {}); go(this, r, n, 'cherry-pick: ' + first(k.msg)); io.ln('[' + (r.det ? 'detached HEAD' : r.head) + ' ' + n + '] ' + first(k.msg) + '\n ' + dif(T(r, k.p[0]), k.t).length + ' file(s) changed'); }
  },
  rebase(r, z, io) {
    const o = opts(z); if (o.f.has('abort') || o.f.has('continue') || o.f.has('skip')) U('fatal: no rebase in progress?'); if (r.det) U('fatal: you are not on a branch. Switch to one first.'); if (dirty(this, r)) U('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.');
    const up = r.rem && r.rem.br[r.head] ? 'origin/' + r.head : null, base = res(r, o.r[0] || up || U('fatal: give the branch to rebase onto, for example: git rebase main')), me0 = head(r), list = mine(r, me0, base);
    if (o.f.has('i') || o.f.has('interactive')) {
      if (!list.length) return io.ln('Nothing to do: there are no commits after ' + (o.r[0] || up) + '.');
      const todo = list.map(k => 'pick ' + k.id + ' ' + first(k.msg)).join('\n') + '\n\n# Rebase onto ' + base + '\n#\n# Commands:\n# p, pick = use commit\n# s, squash = use commit, but melt it into the commit above (keeps both messages)\n# f, fixup = like squash, but keep only the message above\n# d, drop = remove commit\n#\n# You may reorder the lines. They run from top to bottom.\n';
      const sh = this, br = r.head; io.ln('Opening the todo list. Change the words in front, save and close.');
      this.events.push({ edit: '.git/rebase-merge/git-rebase-todo', text: todo, save: t => { try { r.rbMsg = interactive(sh, r, base, br, t); } catch (e) { throw String(e) + '\nThe rebase was cancelled. Nothing changed.'; } } }); return;
    }
    if (anc(r, me0).has(base)) return io.ln('Current branch ' + r.head + ' is up to date.');
    if (anc(r, base).has(me0)) { go(this, r, base, 'rebase: fast-forward'); return io.ln('Successfully rebased and updated refs/heads/' + r.head + '.'); }
    go(this, r, replay(r, base, list), 'rebase (finish): refs/heads/' + r.head + ' onto ' + base); io.ln('Successfully rebased and updated refs/heads/' + r.head + '.');
  },
  bisect(r, z, io, O) {
    const [sub, ...q] = z, need = () => r.bis || U('You need to start by "git bisect start"'), quiet = { ...io, o: () => { }, e: () => { }, ln: () => { } };
    const step = () => {
      const B = r.bis; if (!B.bad || !B.good.length) { io.ln('status: waiting for ' + (B.bad ? 'good commit(s), bad commit known' : B.good.length ? 'a bad commit, good commit(s) known' : 'both good and bad commits')); return; }
      const G = new Set(B.good.flatMap(g => [...anc(r, g)])), cand = [...anc(r, B.bad)].filter(i => !G.has(i)).sort((x, y) => r.obj[x].n - r.obj[y].n);
      if (cand.length <= 1) { B.found = B.bad; io.ln(B.bad + ' is the first bad commit'); show1(r, r.obj[B.bad], io); return true; }
      const rest = cand.filter(i => i !== B.bad), pick = rest[Math.floor(rest.length / 2)]; orig.call(this, ['checkout', pick], quiet);
      io.ln('Bisecting: ' + Math.floor(rest.length / 2) + ' revisions left to test after this (roughly ' + Math.max(1, Math.ceil(Math.log2(cand.length)) - 1) + ' steps)\n[' + pick + '] ' + first(r.obj[pick].msg));
    };
    const mark = (good, x) => { const B = need(), id = res(r, x || 'HEAD'); if (B.found) U('bisect already found the first bad commit. Run git bisect reset.'); if (good) B.good.push(id); else B.bad = id; B.log.push((good ? 'good ' : 'bad ') + id); return step(); };
    switch (sub) {
      case 'start': { if (r.bis) U('A bisect is already running. git bisect reset ends it.'); r.bis = { bad: null, good: [], from: r.det ? null : r.head, at: head(r), log: [] }; if (q[0]) { r.bis.bad = res(r, q[0]); q.slice(1).forEach(g => r.bis.good.push(res(r, g))); return step(); } io.ln('status: waiting for both good and bad commits'); return; }
      case 'bad': case 'new': return void mark(false, q[0]);
      case 'good': case 'old': return void mark(true, q[0]);
      case 'log': need().log.forEach(l => io.ln('git bisect ' + l)); return;
      case 'reset': { const B = need(); r.bis = null; const now = head(r); orig.call(this, ['checkout', B.from || B.at], quiet); io.ln('Previous HEAD position was ' + now + ' ' + first(r.obj[now].msg) + (B.from ? "\nSwitched to branch '" + B.from + "'" : '')); return; }
      case 'run': { const B = need(), cmd = q.join(' '); if (!cmd) U('usage: git bisect run COMMAND'); if (!B.bad || !B.good.length) U('You need to give at least one bad and one good revision first: git bisect bad, git bisect good ID'); for (let i = 0; i < 30 && !B.found; i++) { io.ln('running  ' + cmd); this.exec(parse(cmd), io, { s: '' }); const c = this.code; if (c === 125) U('this practice does not skip commits'); if (c < 0 || c > 127) U('bisect run failed: exit code ' + c + ' from ' + cmd + ' is < 0 or >= 128'); mark(c === 0); } io.ln('bisect found first bad commit'); this.code = 0; return 0; }
      default: U('usage: git bisect start | bad | good [ID] | run COMMAND | log | reset');
    }
  },
  tag(r, z, io) {
    const o = opts(z, 'm'); r.tags = r.tags || {}; r.tagm = r.tagm || {};
    if (o.f.has('d')) { for (const t of o.r) { if (!r.tags[t]) U("error: tag '" + t + "' not found."); io.ln("Deleted tag '" + t + "' (was " + r.tags[t] + ')'); delete r.tags[t]; delete r.tagm[t]; } return; }
    const [nm, at] = o.r;
    if (!nm || o.f.has('l') || o.f.has('n')) { let K = Object.keys(r.tags); if (nm) { const re = new RegExp('^' + nm.replace(/[.+^$()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'); K = K.filter(k => re.test(k)); } K.sort(semver).forEach(t => io.ln(o.f.has('n') ? t.padEnd(14) + ' ' + (r.tagm[t] ? first(r.tagm[t].m) : first(r.obj[r.tags[t]].msg)) : t)); return; }
    if (!head(r)) U('fatal: Failed to resolve HEAD as a valid ref.'); if (r.tags[nm] && !o.f.has('f')) U("fatal: tag '" + nm + "' already exists"); if (o.f.has('a') && o.v.m == null) U('please add a message: git tag -a ' + nm + ' -m "what is in this release"');
    r.tags[nm] = res(r, at || 'HEAD'); if (o.f.has('a') || o.v.m != null) r.tagm[nm] = { m: o.v.m, a: me(this) || 'You <you@iceberg>', d: '2026-12-22' }; else delete r.tagm[nm];
  },
  describe(r, z, io) {
    const h = res(r, z.find(x => x[0] !== '-') || 'HEAD'), A = anc(r, h), tg = Object.entries(r.tags || {}).filter(([t, id]) => A.has(id) && (z.includes('--tags') || (r.tagm || {})[t]));
    if (!tg.length) U(Object.keys(r.tags || {}).length ? 'fatal: No annotated tags can describe ' + h + '.\nHowever, there were unannotated tags: try --tags.' : 'fatal: No names found, cannot describe anything.');
    const [t, id] = tg.sort((x, y) => r.obj[y[1]].n - r.obj[x[1]].n)[0], n = [...A].filter(i => !anc(r, id).has(i)).length; io.ln(n ? t + '-' + n + '-g' + h : t);
  },
  'ls-remote'(r, z, io) { if (!r.rem) U("fatal: 'origin' does not appear to be a git repository"); const t = z.includes('--tags'), hd = z.includes('--heads') || !t; if (hd) Object.keys(r.rem.br).sort().forEach(b => io.ln(r.rem.br[b] + '\trefs/heads/' + b)); if (t || !z.includes('--heads')) Object.keys(r.rem.tags || {}).sort(semver).forEach(b => io.ln(r.rem.tags[b] + '\trefs/tags/' + b)); },
  push(r, z, io, O) {
    const o = opts(z); r.tags = r.tags || {};
    if (o.f.has('tags') || (o.r[1] && r.tags[o.r[1]] && !r.br[o.r[1]])) {
      if (!r.rem) U("fatal: 'origin' does not appear to be a git repository"); const R = r.rem.tags = r.rem.tags || {}, list = o.f.has('tags') ? Object.keys(r.tags) : o.r.slice(1), nw = list.filter(t => R[t] !== r.tags[t]);
      if (!nw.length) { io.e('Everything up-to-date\n'); return; } io.e('To ' + (r.url || 'origin') + '\n'); nw.forEach(t => { if (!r.tags[t]) U("error: src refspec " + t + ' does not match any'); R[t] = r.tags[t]; io.e(' * [new tag]         ' + t + ' -> ' + t + '\n'); }); return;
    }
    if (r.rem) {
      const b = o.r[1] || r.head, tip = r.br[b];
      if (tip) {
        const old = r.rem.br[b], Old = old ? anc(r, old) : new Set(); let up = 0, mb = 0;
        for (const i of anc(r, tip)) { if (Old.has(i)) continue; const k = r.obj[i], pats = lfsPats(k.t['.gitattributes']); for (const [f, x] of Object.entries(k.t)) { const m = /^\[binary (\d+) MB\]/.exec(x); if (!m) continue; if (pats.some(re => re.test(f))) { up++; mb += +m[1]; continue; } if (+m[1] > 100) { io.e('remote: error: File ' + f + ' is ' + m[1] + ".00 MB; this exceeds GitHub's file size limit of 100.00 MB\nremote: error: GH001: Large files detected. You may want to try Git Large File Storage - https://git-lfs.github.com.\nTo " + (r.url || 'origin') + '\n ! [remote rejected] ' + b + ' -> ' + b + ' (pre-receive hook declined)\nerror: failed to push some refs\n'); return 1; } } }
        if (o.f.has('force-with-lease') && r.known && r.rem && r.rem.br[b] && r.rem.br[b] !== r.known[b]) { io.e('To ' + (r.url || 'origin') + '\n ! [rejected]        ' + b + ' -> ' + b + ' (stale info)\nerror: failed to push some refs. Somebody pushed after your last fetch: run git fetch and look first.\n'); return 1; }
        if (up) io.e('Uploading LFS objects: 100% (' + up + '/' + up + '), ' + mb + ' MB, done.\n');
      }
    }
    const c = O('push', ...z); if (r.rem && r.known) { const b = o.r[1] || r.head; if (r.rem.br[b]) r.known[b] = r.rem.br[b]; } return c;
  },
  fetch(r, z, io, O) { const c = O('fetch', ...z); if (r.rem && r.known) { const nw = Object.keys(r.rem.br).filter(b => r.known[b] !== r.rem.br[b]); nw.forEach(b => io.e((r.known[b] ? '   ' + r.known[b] + '..' + r.rem.br[b] + '  ' : ' * [new branch]      ') + b + ' -> origin/' + b + '\n')); r.known = { ...r.rem.br }; } return c; },
  pull(r, z, io, O) {
    if (z.includes('--rebase') || z.includes('-r') || (cfg(this, 'pull.rebase') === 'true' && !z.includes('--no-rebase'))) {
      if (!r.rem || !r.rem.br[r.head]) U('fatal: no remote branch to pull'); if (dirty(this, r)) U('error: cannot pull with rebase: You have unstaged changes.\nerror: Please commit or stash them.');
      const t = r.rem.br[r.head], me0 = head(r); if (r.known) r.known[r.head] = t;
      if (anc(r, me0).has(t)) return io.ln('Current branch ' + r.head + ' is up to date.');
      if (anc(r, t).has(me0)) { go(this, r, t, 'pull --rebase: fast-forward'); return io.ln('Updating ' + me0 + '..' + t + '\nFast-forward'); }
      go(this, r, replay(r, t, mine(r, me0, t)), 'pull --rebase (finish): refs/heads/' + r.head + ' onto ' + t); return io.ln('Successfully rebased and updated refs/heads/' + r.head + '.');
    }
    const t1 = r.rem && r.rem.br[r.head], h1 = head(r); if (t1 && !cfg(this, 'pull.rebase') && !z.some(x => /^--(no-rebase|ff|no-ff|squash)/.test(x)) && !anc(r, h1).has(t1) && !anc(r, t1).has(h1)) U('hint: You have divergent branches and need to specify how to reconcile them.\nhint:   git pull --no-rebase  # merge\nhint:   git pull --rebase     # rebase\nhint:   git pull --ff-only    # fast-forward only\nfatal: Need to specify how to reconcile divergent branches.');
    const c = O('pull', ...z.filter(x => x !== '--no-rebase' && x !== '--ff')); if (r.rem && r.known) r.known[r.head] = r.rem.br[r.head]; return c;
  },
  remote(r, z, io, O) {
    if (z[0] === 'add' && r.gone && !r.rem) { r.rem = r.gone.rem; r.url = z[2]; r.known = {}; delete r.gone; return; }
    if (z[0] === 'remove' || z[0] === 'rm') { if (!r.rem) U("error: No such remote: '" + (z[1] || '') + "'"); r.gone = { rem: r.rem }; r.known = {}; r.rem = null; r.url = null; return; }
    if (z[0] === 'add' && r.rem && r.url) U('error: remote origin already exists.');
    return O('remote', ...z);
  },
  commit(r, z, io, O) {
    if (!z.includes('--no-verify')) { const hp = r.dir + '/.git/hooks/pre-commit', h = this.node(hp); if (h && h.t === 'f') { if (!(h.m & 0o111)) io.e("hint: The '.git/hooks/pre-commit' hook was ignored because it's not set as executable.\n"); else { const c = this.script_(hp, [], io); if (c) { io.e('error: the pre-commit hook stopped the commit (exit ' + c + '). Nothing was committed.\n'); this.code = 1; return 1; } } } }
    const before = head(r), c = O('commit', ...z.filter(x => x !== '--no-verify' && x !== '--no-edit')), h = head(r); if (h && h !== before && !r.obj[h].a && me(this)) r.obj[h].a = me(this); return c;
  },
  merge(r, z, io, O) {
    const mi = z.indexOf('-m'), m = mi >= 0 ? z[mi + 1] : null; z = mi >= 0 ? z.filter((_, i) => i !== mi && i !== mi + 1) : z;
    if (z.includes('--ff-only')) { const t = z.find(x => x[0] !== '-'), id = res(r, t || 'HEAD'); if (!anc(r, id).has(head(r))) { io.e('hint: Diverging branches cannot be fast-forwarded.\nfatal: Not possible to fast-forward, aborting.\n'); return 128; } z = z.filter(x => x !== '--ff-only'); }
    const before = head(r), c = O('merge', ...z), h = head(r); if (m && h !== before && r.obj[h].p.length > 1) r.obj[h].msg = m; return c;
  },
  branch(r, z, io, O) {
    const o = opts(z);
    if (!['d', 'D', 'm', 'M'].some(x => o.f.has(x)) && o.r.length === 2) { const [b, s] = o.r; if (r.br[b]) U("fatal: a branch named '" + b + "' already exists"); r.br[b] = res(r, s); return; }
    if (!o.r.length && [...o.f].some(x => /^(v|vv|a|r|merged|no-merged)$/.test(x))) {
      const A = anc(r, head(r)), V = o.f.has('v') || o.f.has('vv'); let B = o.f.has('r') ? [] : Object.keys(r.br).filter(b => !b.startsWith('origin/')).sort(); if (o.f.has('merged')) B = B.filter(b => A.has(r.br[b])); if (o.f.has('no-merged')) B = B.filter(b => !A.has(r.br[b]));
      B.forEach(b => io.ln((b === r.head && !r.det ? '* ' : '  ') + b + (V ? '  ' + r.br[b] + ' ' + first(r.obj[r.br[b]].msg) : ''))); if ((o.f.has('a') || o.f.has('r')) && r.rem) Object.keys(r.rem.br).sort().forEach(b => io.ln('  remotes/origin/' + b + (V ? '  ' + r.rem.br[b] + ' ' + first(r.obj[r.rem.br[b]].msg) : ''))); return;
    }
    return O('branch', ...z);
  },
  rm(r, z, io) {
    const o = opts(z); if (!o.r.length) U('usage: git rm [--cached] [-r] FILE');
    for (const p of o.r) { const q = relp(this, r, p), K = Object.keys(r.idx).filter(k => !q || k === q || k.startsWith(q + '/')); if (!K.length) U("fatal: pathspec '" + p + "' did not match any files"); if (K.some(k => k !== q) && !o.f.has('r')) U("fatal: not removing '" + p + "' recursively without -r"); K.forEach(k => { delete r.idx[k]; if (!o.f.has('cached') && this.node(r.dir + '/' + k)) this.del(r.dir + '/' + k); io.ln("rm '" + k + "'"); }); }
  },
  'check-ignore'(r, z, io) { const o = opts(z), ig = lines((this.node(r.dir + '/.gitignore') || {}).x || ''); let hit = 0; for (const p of o.r) { const q = relp(this, r, p); let n = -1; ig.forEach((l, i) => { const g = l.trim(); if (g && g[0] !== '#' && glob(g).test(q)) n = i; }); if (n >= 0) { hit++; io.ln(o.f.has('v') ? '.gitignore:' + (n + 1) + ':' + ig[n].trim() + '\t' + p : p); } } return hit ? 0 : 1; },
  'ls-files'(r, z, io) { Object.keys(r.idx).sort().forEach(k => io.ln(z.includes('-s') ? '100644 ' + blobH(r.idx[k]) + ' 0\t' + k : k)); },
  'cat-file'(r, z, io) {
    const o = opts(z), x = o.r[0]; if (!x || !['t', 'p', 's', 'e'].some(f => o.f.has(f))) U('usage: git cat-file (-t | -p | -s | -e) OBJECT');
    let q; try { q = lookup(r, x); } catch (e) { if (o.f.has('e')) return 1; throw e; } const [, ty, c] = q; if (o.f.has('e')) return 0; if (o.f.has('t')) return io.ln(ty);
    const body = ty === 'blob' ? c : ty === 'tree' ? c.map(e => e[0] + ' ' + e[1] + ' ' + e[2] + '\t' + e[3]).join('\n') + '\n' : commitText(c); if (o.f.has('s')) return io.ln(String(body.length)); io.o(body.endsWith('\n') ? body : body + '\n');
  },
  'rev-parse'(r, z, io) { const o = opts(z); if (o.f.has('show-toplevel')) return io.ln(r.dir); if (o.f.has('git-dir')) return io.ln('.git'); if (o.f.has('abbrev-ref')) return io.ln(r.det ? 'HEAD' : r.head); (o.r.length ? o.r : U('usage: git rev-parse REV')).forEach(x => io.ln(lookup(r, x)[0])); },
  'hash-object'(r, z, io) { const p = z.find(x => x[0] !== '-') || U('usage: git hash-object FILE'); io.ln(blobH(this.read(p))); },
  worktree(r, z, io) {
    const M0 = r.main || r, [c, ...q] = z, o = opts(q, 'b'); M0.wts = M0.wts || []; M0.tags = M0.tags || {}; M0.tagm = M0.tagm || {};
    if (c === 'list') { [M0, ...M0.wts].forEach(w => io.ln(w.dir.padEnd(22) + ' ' + (head(w) || '0000000') + ' ' + (w.det ? '(detached HEAD)' : '[' + w.head + ']'))); return; }
    if (c === 'add') {
      const p = o.r[0]; if (!p) U('usage: git worktree add PATH [-b NEW] [START]'); const d = this.abs(p); if (this.node(d)) U("fatal: '" + p + "' already exists"); let b = o.v.b; const st = o.r[1];
      if (b) { if (M0.br[b]) U("fatal: a branch named '" + b + "' already exists"); M0.br[b] = res(r, st || 'HEAD'); io.ln("Preparing worktree (new branch '" + b + "')"); }
      else { b = st || p.split('/').pop(); if (!M0.br[b]) { M0.br[b] = head(r); io.ln("Preparing worktree (new branch '" + b + "')"); } else { const busy = [M0, ...M0.wts].find(w => w.head === b && !w.det); if (busy) U("fatal: '" + b + "' is already used by worktree at '" + busy.dir + "'"); io.ln("Preparing worktree (checking out '" + b + "')"); } }
      C.mkdir.call(this, ['-p', d]); const w = { dir: d, head: b, det: null, br: M0.br, obj: M0.obj, tags: M0.tags, tagm: M0.tagm, idx: { ...T(M0, M0.br[b]) }, st: [], log: M0.log, main: M0 };
      ['n', 'rem', 'url', 'known'].forEach(k => Object.defineProperty(w, k, { get: () => M0[k], set: v => { M0[k] = v; }, enumerable: true }));
      put(this, w, w.idx, {}); this.git[d] = w; M0.wts.push(w); io.ln('HEAD is now at ' + M0.br[b] + ' ' + first(M0.obj[M0.br[b]].msg)); return;
    }
    if (c === 'remove') { const d = this.abs(o.r[0] || U('usage: git worktree remove PATH')), w = M0.wts.find(x => x.dir === d); if (!w) U("fatal: '" + o.r[0] + "' is not a working tree"); if (dirty(this, w) && !o.f.has('force') && !o.f.has('f')) U("fatal: '" + o.r[0] + "' contains modified or untracked files, use --force to delete it"); if (this.cwd === d || this.cwd.startsWith(d + '/')) U('fatal: you are standing inside it. cd out first.'); C.rm.call(this, ['-rf', d]); delete this.git[d]; M0.wts = M0.wts.filter(x => x !== w); return; }
    if (c === 'prune') return;
    U('usage: git worktree add ../hotfix -b hotfix | git worktree list | git worktree remove ../hotfix');
  },
  'filter-repo'(r, z, io) {
    const o = opts(z), P = []; z.forEach((x, i) => { if (x === '--path') P.push(z[i + 1]); else if (x.startsWith('--path=')) P.push(x.slice(7)); });
    if (!P.length || !o.f.has('invert-paths')) U('in this practice, use it like this: git filter-repo --invert-paths --path FILE');
    if (!o.f.has('force')) U('Aborting: Refusing to destructively overwrite repo history since\nthis does not look like a fresh clone.\n  (expected freshly packed repo)\nPlease operate on a fresh clone instead.  If you want to proceed\nanyway, use --force.');
    const out = k => P.some(p => k === p || k.startsWith(p.replace(/\/$/, '') + '/')), cut = t => Object.fromEntries(Object.entries(t).filter(([k]) => !out(k))), map = {};
    const R = new Set([...Object.values(r.br), ...Object.values(r.tags || {}), r.det].filter(Boolean).flatMap(i => [...anc(r, i)])), all = [...R].map(i => r.obj[i]).sort((a, b) => a.n - b.n);
    for (const k of all) { const t = cut(k.t), ps = [...new Set(k.p.map(p => map[p]).filter(Boolean))]; if (!dif(t, k.t).length && ps.join() === k.p.join()) { map[k.id] = k.id; continue; } if (ps.length === 1 && k.p.length === 1 && !dif(T(r, ps[0]), t).length) { map[k.id] = ps[0]; continue; } if (!ps.length && !Object.keys(t).length) { map[k.id] = null; continue; } map[k.id] = mk(r, k.msg, t, ps, k.a ? { a: k.a } : {}); }
    for (const b of Object.keys(r.br)) { if (map[r.br[b]]) r.br[b] = map[r.br[b]]; else if (r.br[b] in map) delete r.br[b]; } for (const g of Object.keys(r.tags || {})) if (map[r.tags[g]]) r.tags[g] = map[r.tags[g]]; if (r.det) r.det = map[r.det] || r.det;
    const old = cut(r.idx); r.idx = { ...T(r, head(r)) }; put(this, r, r.idx, old); r.log.length = 0;
    io.ln('Parsed ' + all.length + ' commits\nNew history written in 0.04 seconds; now repacking/cleaning...\nRepacking your repo and cleaning out old unneeded objects\nCompletely finished after 0.12 seconds.');
    if (r.rem) { r.gone = { rem: r.rem }; r.known = {}; r.rem = null; r.url = null; io.ln("NOTICE: removing 'origin' remote, so that you do not push the old history by mistake.\n        Add it back with git remote add when you are sure."); }
  },
  lfs(r, z, io) {
    const [c, ...q] = z, A = r.dir + '/.gitattributes', cur = () => (this.node(A) || {}).x || '';
    if (c === 'install') { r.lfsOn = true; return io.ln('Updated Git hooks.\nGit LFS initialized.'); }
    if (c === 'version' || c === '--version') return io.ln('git-lfs/3.5.1 (GitHub; linux amd64)');
    if (c === 'track') { if (!r.lfsOn) U('Git LFS is not set up here yet. Run git lfs install first, it adds the hooks that upload the big files.'); if (!q.length) { io.ln('Listing tracked patterns'); lines(cur()).filter(l => /filter=lfs/.test(l)).forEach(l => io.ln('    ' + l.split(/\s+/)[0] + ' (.gitattributes)')); return; } for (const p of q) { if (!lines(cur()).some(l => l.split(/\s+/)[0] === p)) this.write(A, cur() + p + ' filter=lfs diff=lfs merge=lfs -text\n'); io.ln('Tracking "' + p + '"'); } return; }
    if (c === 'ls-files') { const t = T(r, head(r)), P = lfsPats(t['.gitattributes']); Object.keys(t).filter(f => P.some(re => re.test(f))).forEach(f => io.ln(blobH(t[f]) + 'e1 * ' + f)); return; }
    if (c === 'migrate') U('not in this practice: undo the commit with git reset --soft, track the pattern, and commit again.');
    U('try: git lfs install, git lfs track "*.psd", git lfs ls-files');
  }
};
/* switch and checkout: a start point, the worktree check, --detach, and the reflog */
const move = c => function (r, z, io, O) {
  const fl = c === 'switch' ? /^-[cC]$/ : /^-[bB]$/, i = z.findIndex(x => fl.test(x)); let a = z;
  if (i >= 0 && z[i + 2] && z[i + 2][0] !== '-') { const nb = z[i + 1]; if (r.br[nb]) U("fatal: a branch named '" + nb + "' already exists"); if (dirty(this, r) && dif(T(r, head(r)), T(r, res(r, z[i + 2]))).length) U('error: Your local changes would be overwritten. Commit or stash them first.'); r.br[nb] = res(r, z[i + 2]); a = [nb]; }
  if (z.includes('--detach')) a = [res(r, z.find(x => x[0] !== '-') || 'HEAD')];
  const t = a.find(x => x[0] !== '-'), M0 = r.main || r, busy = t && [M0, ...(M0.wts || [])].find(w => w !== r && w.head === t && !w.det);
  if (busy) U("fatal: '" + t + "' is already used by worktree at '" + busy.dir + "'");
  const from = r.det || r.head, lost = r.det && ![...Object.values(r.br), ...Object.values(r.tags || {})].some(b => anc(r, b).has(r.det)) ? r.det : null;
  const code = O(z.includes('--detach') ? 'checkout' : c, ...a), to = r.det || r.head;
  if (from !== to) { r.log.unshift([head(r), 'checkout: moving from ' + from + ' to ' + to]); if (lost && to !== lost) { const n = [...anc(r, lost)].filter(i => ![...Object.values(r.br)].some(b => anc(r, b).has(i))); io.e('Warning: you are leaving ' + n.length + ' commit' + (n.length === 1 ? '' : 's') + ' behind, not connected to\nany of your branches:\n\n  ' + lost + ' ' + first(r.obj[lost].msg) + '\n\nIf you want to keep them, create a branch now:\n\n git branch NEW-NAME ' + lost + '\n\n'); } }
  return code;
};
H.switch = move('switch'); H.checkout = move('checkout');
const interactive = (s, r, base, br, text) => {
  if (r.head !== br || r.det) U('you switched branches'); const acts = lines(text).map(l => l.trim()).filter(l => l && l[0] !== '#'); if (!acts.length) return 'Nothing to do: the todo list was empty.';
  const NAMES = { p: 'pick', pick: 'pick', s: 'squash', squash: 'squash', f: 'fixup', fixup: 'fixup', d: 'drop', drop: 'drop' }; let cur = base, any = false; const old = r.idx;
  for (const l of acts) {
    const m = /^(\w+)\s+([0-9a-f]{4,})/.exec(l); if (!m) U('error: invalid line: ' + l); const act = NAMES[m[1]]; if (!act) U("error: invalid command '" + m[1] + "'. Use pick, squash, fixup or drop."); const id = Object.keys(r.obj).find(k => k.startsWith(m[2])); if (!id) U('error: could not parse ' + m[2]);
    if (act === 'drop') continue; const k = r.obj[id], t = apply(r, T(r, cur), k);
    if ((act === 'squash' || act === 'fixup') && any) { const pk = r.obj[cur]; cur = mk(r, act === 'squash' ? pk.msg + '\n\n' + k.msg : pk.msg, t, pk.p, pk.a ? { a: pk.a } : {}); } else { cur = mk(r, k.msg, t, [cur], k.a ? { a: k.a } : {}); any = true; }
  }
  r.br[br] = cur; put(s, r, T(r, cur), old); r.idx = { ...T(r, cur) }; r.log.unshift([cur, 'rebase -i (finish): returning to refs/heads/' + br]); sync(s, r); return 'Successfully rebased and updated refs/heads/' + br + '.';
};

const orig = C.git, NOREPO = new Set(['config', 'init', 'clone', '--version', 'version', 'help']), TR = new Set(['reset', 'checkout', 'switch', 'revert', 'merge', 'branch', 'restore']);
C.git = function (a, io) {
  const c = a[0], z = a.slice(1);
  if (c === 'config' && z.some(x => x === '--list' || x === '-l')) { Object.entries(this.gitcfg || {}).forEach(([k, v]) => io.ln(k.toLowerCase() + '=' + v)); return; }
  if (c === 'config' && z.includes('--global')) { const i = z.filter(x => x[0] !== '-'); const v = orig.call(this, a, io); if (i.length > 1) { const S = {}; Object.entries(this.gitcfg || {}).forEach(([k, x]) => { const d = k.lastIndexOf('.'); (S[k.slice(0, d)] = S[k.slice(0, d)] || []).push('\t' + k.slice(d + 1) + ' = ' + x); }); this.write('/home/you/.gitconfig', Object.entries(S).map(([k, l]) => '[' + k + ']\n' + l.join('\n')).join('\n') + '\n'); } return v; }
  if (c === 'filter-branch') U('WARNING: git filter-branch has a glut of gotchas generating mangled history rewrites.\nUse git filter-repo instead:  git filter-repo --invert-paths --path FILE');
  if (!c || NOREPO.has(c)) return orig.call(this, a, io);
  const r = repoAt(this); if (!r) return orig.call(this, a, io);
  if (r.rbMsg) { io.ln(r.rbMsg); delete r.rbMsg; }
  const O = (...b) => orig.call(this, b.map((x, i) => i && x[0] !== '-' && TR.has(b[0]) && (/@\{\d+\}$/.test(x) || (r.tags || {})[x] && !r.br[x]) ? res(r, x) : x), io);
  try { return H[c] ? H[c].call(this, r, z, io, O) : O(c, ...z); } finally { sync(this, r); if (r.main) sync(this, r.main); }
};

/* gh pr: create, list, view, merge */
const gho = C.gh;
C.gh = function (a, io) {
  if (a[0] !== 'pr') return gho.call(this, a, io);
  const r = repoAt(this) || U('fatal: not a git repository'), sub = a[1], v = {}, f = new Set(), arg = [], VAL = { title: 'title', t: 'title', body: 'body', b: 'body', base: 'base', B: 'base', head: 'head', H: 'head' };
  for (let i = 2; i < a.length; i++) { const m = /^--?([\w-]+)(?:=([\s\S]*))?$/.exec(a[i]); if (!m) { arg.push(a[i]); continue; } if (VAL[m[1]]) v[VAL[m[1]]] = m[2] != null ? m[2] : a[++i]; else f.add(m[1]); }
  const P = this.ghub.prs = this.ghub.prs || [], find = () => { const n = arg[0] ? +String(arg[0]).replace('#', '') : null, p = n ? P.find(x => x.n === n) : P.find(x => x.head === r.head && x.st === 'OPEN'); return p || U('no pull request found' + (n ? ' with number ' + n : ' for branch ' + r.head)); };
  if (sub === 'create') {
    const hd = v.head || r.head, base = v.base || 'main'; if (hd === base) U('aborted: you are on ' + base + '. Create a branch for your change first.');
    if (!r.rem || !r.rem.br[hd]) U('aborted: you must first push the current branch to a remote, or use the --head flag'); if (!v.title && !f.has('fill')) U('must provide --title and --body (or --fill) when not running interactively');
    if (P.some(p => p.head === hd && p.st === 'OPEN')) U('a pull request for branch "' + hd + '" into branch "' + base + '" already exists');
    const n = 42 + P.length; P.push({ n, title: v.title || first(r.obj[r.rem.br[hd]].msg), body: v.body || '', head: hd, base, st: 'OPEN' }); io.ln('\nCreating pull request for ' + hd + ' into ' + base + ' in ice/shop\n\nhttps://github.com/ice/shop/pull/' + n); return;
  }
  if (sub === 'list') { const L0 = P.filter(p => f.has('state') || p.st === 'OPEN'); if (!L0.length) return io.ln('no open pull requests in ice/shop'); io.ln('Showing ' + L0.length + ' of ' + L0.length + ' open pull request' + (L0.length > 1 ? 's' : '') + ' in ice/shop\n'); L0.forEach(p => io.ln('#' + p.n + '  ' + p.title.padEnd(24) + ' ' + p.head.padEnd(20) + ' ' + p.st)); return; }
  if (sub === 'view') { const p = find(); io.ln(p.title + ' #' + p.n + '\n' + p.st + ' . you wants to merge into ' + p.base + ' from ' + p.head + '\n\n' + (p.body || 'No description provided') + '\n\nView this pull request on GitHub: https://github.com/ice/shop/pull/' + p.n); return; }
  if (sub === 'merge') {
    const p = find(); if (p.st !== 'OPEN') U('Pull request #' + p.n + ' was already merged'); const how = ['squash', 's', 'merge', 'm', 'rebase', 'r'].find(x => f.has(x)); if (!how) U('--merge, --rebase, or --squash required when not running interactively');
    const R = r.rem, base = R.br[p.base], tip = R.br[p.head] || U('the branch ' + p.head + ' is gone from GitHub'); let tr;
    try { tr = anc(r, tip).has(base) ? T(r, tip) : T(r, replay(r, base, mine(r, tip, base))); } catch (e) { U('Pull request #' + p.n + ' is not mergeable: the merge commit cannot be cleanly created.\nUpdate the branch first: git pull --rebase origin ' + p.base + ', then push.'); }
    const id = how[0] === 's' ? mk(r, p.title + ' (#' + p.n + ')', tr, [base], me(this) ? { a: me(this) } : {}) : how[0] === 'm' ? mk(r, 'Merge pull request #' + p.n + ' from ice/' + p.head + '\n\n' + p.title, tr, [base, tip]) : replay(r, base, mine(r, tip, base));
    R.br[p.base] = id; p.st = 'MERGED'; io.ln('✓ ' + ({ s: 'Squashed and merged', m: 'Merged', r: 'Rebased and merged' })[how[0]] + ' pull request #' + p.n + ' (' + p.title + ')'); if (f.has('delete-branch') || f.has('d')) { delete R.br[p.head]; io.ln('✓ Deleted branch ' + p.head + ' on GitHub'); } return;
  }
  U('try: gh pr create, gh pr list, gh pr view 42, gh pr merge 42 --squash');
};
})(typeof window !== 'undefined' ? window : globalThis);
