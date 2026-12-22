/* Git round 2, on top of gitshell.js: submodules, sparse checkout, signed commits (SSH keys), log --show-signature, verify-commit, rebase --onto, revert -m 1, clean, aliases, and gh ssh-key. */
(function (root) {
'use strict';
const L = root.LQ, { C } = L, { opts, lines } = L.kit;
const U = t => { throw t; }, head = r => L.gitHead(r), anc = (r, id) => L.anc(r, id);
const hex = n => { let s = ''; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; };
const T = (r, id) => id ? r.obj[id].t : {}, dif = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).sort();
const cfg = (s, k) => { const c = s.gitcfg || {}, q = Object.keys(c).find(x => x.toLowerCase() === k.toLowerCase()); return q ? String(c[q]) : ''; };
const repoAt = s => { let p = s.cwd; for (; ;) { if (s.git[p]) return s.git[p]; if (p === '/') return null; p = p.slice(0, p.lastIndexOf('/')) || '/'; } };
const tilde = p => String(p || '').replace(/^~(?=\/|$)/, '/home/you');
const first = m => String(m).split('\n')[0], plain = t => t.replace(/\x1b\[[0-9;]*m/g, '');

/* a submodule is stored in the parent as a gitlink: the commit id of the other repository */
const GL = id => '\u0000gitlink ' + id, isGL = x => typeof x === 'string' && x.startsWith('\u0000gitlink '), glId = x => isGL(x) ? x.slice(9) : '';
L.isGL = isGL;
const cone = (r, k) => !k.includes('/') || r.sparse.some(d => k === d || k.startsWith(d + '/'));
/* what the parent repository sees on disk: a submodule folder is one entry, files left out by sparse checkout count as unchanged */
L.gitFix = (s, r, o) => {
  const links = new Set([...Object.keys(r.idx), ...Object.keys(T(r, head(r)))].filter(k => isGL(r.idx[k]) || isGL(T(r, head(r))[k])));
  for (const k of links) {
    for (const x of Object.keys(o)) if (x.startsWith(k + '/')) delete o[x];
    const sub = s.git[r.dir + '/' + k];
    if (sub && head(sub)) o[k] = GL(head(sub)); else if (k in r.idx) o[k] = r.idx[k];
  }
  if (r.sparse) for (const k in r.idx) if (!isGL(r.idx[k]) && !cone(r, k) && !(k in o)) o[k] = r.idx[k];
};

/* revisions: HEAD, HEAD~2, HEAD^2, a branch, a tag, origin/x, a short id */
const res = (r, x) => {
  x = String(x || 'HEAD'); const q = /^(.*?)((?:~\d*|\^\d?)*)$/.exec(x), b = q[1];
  let id = b === 'HEAD' || b === '' ? head(r) : r.br[b] || (r.tags || {})[b] || (b.startsWith('origin/') && r.rem && r.rem.br[b.slice(7)]) || (/^[0-9a-f]{4,}$/.test(b) ? Object.keys(r.obj).find(k => k.startsWith(b)) : null);
  if (!id) U("fatal: ambiguous argument '" + x + "': unknown revision or path not in the working tree.");
  for (const t of q[2].match(/~\d*|\^\d?/g) || []) { const n = t[0] === '~' ? (t.length > 1 ? +t.slice(1) : 1) : 1, w = t[0] === '^' && t.length > 1 ? +t.slice(1) - 1 : 0; for (let i = 0; i < n; i++) { id = r.obj[id].p[w]; if (!id) U("fatal: '" + x + "' goes back before the first commit"); } }
  return id;
};
const mkdirp = (s, d) => { if (!s.node(d)) C.mkdir.call(s, ['-p', d]); };
const rmEmpty = (s, d, stop) => { while (d.length > stop.length) { const n = s.node(d); if (!n || n.t !== 'd' || Object.keys(n.c).length) return; s.del(d); d = d.slice(0, d.lastIndexOf('/')); } };
const writeTree = (s, dir, nT, oT, keep = () => true) => {
  for (const k in oT) if (!(k in nT) && !isGL(oT[k]) && s.node(dir + '/' + k)) { s.del(dir + '/' + k); rmEmpty(s, (dir + '/' + k).slice(0, (dir + '/' + k).lastIndexOf('/')), dir); }
  for (const k in nT) { if (isGL(nT[k]) || !keep(k)) continue; const f = dir + '/' + k; mkdirp(s, f.slice(0, f.lastIndexOf('/'))); if (!s.node(f) || s.node(f).x !== nT[k]) s.write(f, nT[k]); }
};
const capture = (io, f) => { let b = '', err = null; const q = { ...io, o: x => { b += x; }, ln: x => { b += x + '\n'; } }; let v; try { v = f(q); } catch (e) { err = e; } return [b, err, v]; };

/* ---------- submodules ---------- */
const modules = (s, r) => { const n = s.node(r.dir + '/.gitmodules'), t = n ? n.x : r.idx['.gitmodules'] || ''; const o = []; let cur = null; for (const l of lines(t)) { let m = /^\s*\[submodule "(.+)"\]/.exec(l); if (m) { cur = { name: m[1] }; o.push(cur); continue; } m = /^\s*(path|url)\s*=\s*(.+?)\s*$/.exec(l); if (m && cur) cur[m[1]] = m[2]; } return o.filter(x => x.path); };
const makeSub = (s, dir, src, at) => {
  mkdirp(s, dir); const r = L.newRepo(s, dir, []); let last = null;
  for (const [id, m, files] of src.list) { const t = { ...(last ? r.obj[last].t : {}) }; Object.assign(t, files); r.obj[id] = { id, msg: m, t, p: last ? [last] : [], n: ++r.n }; r.log.unshift([id, (last ? 'commit: ' : 'commit (initial): ') + m]); last = id; }
  let tip = last; if (src.remote) { const [id, m, files] = src.remote; r.obj[id] = { id, msg: m, t: { ...r.obj[last].t, ...files }, p: [last], n: ++r.n }; tip = id; }
  r.br.main = last; r.rem = { br: { main: tip }, obj: r.obj, tags: {} }; r.url = src.url; r.known = { main: last };
  if (at && at !== last) { if (!r.obj[at]) U('fatal: remote error: upload-pack: not our ref ' + at); r.det = at; }
  r.idx = { ...T(r, head(r)) }; writeTree(s, dir, r.idx, {}); L.gitSync(s, r); return r;
};
const X = {};
X.submodule = function (r, z, io) {
  const [sub, ...q] = z, o = opts(q), src = url => (this.subSrc || {})[url];
  if (!sub || sub === 'status') {
    const M = modules(this, r); if (!M.length) return;
    for (const m of M) { const gl = glId(r.idx[m.path]) || glId(T(r, head(r))[m.path]), x = this.git[r.dir + '/' + m.path]; io.ln(!x ? '-' + gl + ' ' + m.path : head(x) !== gl ? '+' + head(x) + ' ' + m.path + ' (heads/main)' : ' ' + gl + ' ' + m.path + ' (heads/main)'); }
    return;
  }
  if (sub === 'add') {
    const url = o.r[0] || U('usage: git submodule add URL [PATH]'), p = (o.r[1] || url.split('/').pop().replace(/\.git$/, '')).replace(/\/$/, ''), S = src(url);
    if (!S) U("fatal: repository '" + url + "' does not exist");
    if (r.idx[p]) U("fatal: '" + p + "' already exists in the index");
    const d = r.dir + '/' + p; if (this.node(d) && Object.keys(this.node(d).c || {}).length) U("fatal: '" + p + "' already exists and is not a valid git repo");
    io.ln("Cloning into '" + d + "'...\ndone."); const x = makeSub(this, d, S);
    const gm = (this.node(r.dir + '/.gitmodules') || { x: '' }).x + '[submodule "' + p + '"]\n\tpath = ' + p + '\n\turl = ' + url + '\n';
    this.write(r.dir + '/.gitmodules', gm); r.idx['.gitmodules'] = gm; r.idx[p] = GL(head(x)); return;
  }
  if (sub === 'update') {
    const M = modules(this, r).filter(m => !o.r.length || o.r.some(p => p.replace(/\/$/, '') === m.path)); if (!M.length) U('error: pathspec did not match any submodule');
    for (const m of M) {
      const d = r.dir + '/' + m.path, gl = glId(r.idx[m.path]); let x = this.git[d];
      if (!x) {
        if (!o.f.has('init')) { io.ln("Submodule '" + m.path + "' is not initialized. Use git submodule update --init."); continue; }
        const S = src(m.url); if (!S) U("fatal: repository '" + m.url + "' does not exist");
        io.ln("Submodule '" + m.path + "' (" + m.url + ") registered for path '" + m.path + "'\nCloning into '" + d + "'...");
        x = makeSub(this, d, S, gl); if (!o.f.has('remote')) { io.ln("Submodule path '" + m.path + "': checked out '" + gl + "'"); continue; }
      }
      const to = o.f.has('remote') ? x.rem.br.main : gl; if (head(x) === to) continue;
      const old = x.idx; if (o.f.has('remote')) { x.br.main = to; x.known = { main: to }; delete x.det; x.head = 'main'; } else x.det = to;
      x.idx = { ...T(x, to) }; writeTree(this, d, x.idx, old); x.log.unshift([to, 'checkout: moving to ' + to]); L.gitSync(this, x);
      io.ln("Submodule path '" + m.path + "': checked out '" + to + "'");
    }
    return;
  }
  if (sub === 'foreach') U('not in this practice: cd into the submodule folder and run the command there.');
  U("usage: git submodule [status | add URL PATH | update [--init] [--recursive] [--remote] [PATH]]");
};

/* ---------- sparse checkout ---------- */
const applySparse = (s, r) => {
  for (const k in r.idx) { if (isGL(r.idx[k])) continue; const f = r.dir + '/' + k; if (r.sparse && !cone(r, k)) { if (s.node(f)) { s.del(f); rmEmpty(s, f.slice(0, f.lastIndexOf('/')), r.dir); } } else if (!s.node(f)) { mkdirp(s, f.slice(0, f.lastIndexOf('/'))); s.write(f, r.idx[k]); } }
};
X['sparse-checkout'] = function (r, z, io) {
  const [sub, ...q] = z, o = opts(q), dirs = o.r.map(d => d.replace(/^\.?\//, '').replace(/\/$/, '')).filter(Boolean);
  if (sub === 'init') { r.sparse = r.sparse || []; applySparse(this, r); return; }
  if (sub === 'set') { if (!dirs.length) U('usage: git sparse-checkout set FOLDER...'); const bad = dirs.find(d => !Object.keys(r.idx).some(k => k.startsWith(d + '/'))); if (bad) io.e("warning: no tracked files in '" + bad + "'\n"); r.sparse = dirs; applySparse(this, r); return; }
  if (sub === 'add') { if (!r.sparse) U('fatal: no sparse-checkout to add to. Start with git sparse-checkout set FOLDER'); if (!dirs.length) U('usage: git sparse-checkout add FOLDER...'); r.sparse = [...new Set([...r.sparse, ...dirs])]; applySparse(this, r); return; }
  if (sub === 'list') { if (!r.sparse) U('fatal: this worktree is not sparse'); r.sparse.forEach(d => io.ln(d)); return; }
  if (sub === 'disable') { r.sparse = null; applySparse(this, r); return; }
  U('usage: git sparse-checkout (init | set | add | list | disable)');
};

/* ---------- signed commits with an SSH key ---------- */
const keyOf = s => { const k = cfg(s, 'user.signingkey'); if (/^ssh-/.test(k)) return k; const n = s.node(tilde(k)); return n && n.t === 'f' ? n.x.trim() : ''; };
const FP = 'SHA256:q3Vt2bX8pL0mY7cK1nR5sW9dF4hJ6gA2eZ0uT8iO1sk';
const canSign = s => {
  if (cfg(s, 'gpg.format').toLowerCase() !== 'ssh') U('error: gpg failed to sign the data:\ngpg: skipped "' + (cfg(s, 'user.email') || 'you') + '": No secret key\ngpg: signing failed: No secret key\nfatal: failed to write commit object');
  const k = cfg(s, 'user.signingkey'); if (!k) U('error: user.signingkey needs to be set for ssh signing');
  if (!keyOf(s)) U("error: Couldn't load public key " + k + ': No such file or directory');
};
const verdict = (s, k) => {
  if (!k.sig) return null;
  const f = cfg(s, 'gpg.ssh.allowedSignersFile'), n = f && s.node(tilde(f));
  if (!n) return [false, 'error: gpg.ssh.allowedSignersFile needs to be configured and exist for ssh signature verification'];
  const ok = lines(n.x).some(l => l.includes(k.sig.who) && l.includes(k.sig.key.split(/\s+/)[1] || '#'));
  return ok ? [true, 'Good "git" signature for ' + k.sig.who + ' with ED25519 key ' + FP] : [false, 'Good "git" signature with ED25519 key ' + FP + '\nNo principal matched.'];
};
X.commit = function (r, z, io) {
  const want = (z.includes('-S') || z.some(x => x.startsWith('--gpg-sign')) || /^true$/i.test(cfg(this, 'commit.gpgsign'))) && !z.includes('--no-gpg-sign');
  if (want) canSign(this);
  const before = head(r), v = prev.call(this, ['commit', ...z.filter(x => x !== '-S' && !x.startsWith('--gpg-sign') && x !== '--no-gpg-sign')], io);
  if (want && head(r) !== before) r.obj[head(r)].sig = { who: cfg(this, 'user.email') || 'you@iceberg', key: keyOf(this) };
  return v;
};
X.log = function (r, z, io) {
  if (!z.includes('--show-signature')) return prev.call(this, ['log', ...z], io);
  const [b, err] = capture(io, q => prev.call(this, ['log', ...z.filter(x => x !== '--show-signature')], q));
  const add = id => { const k = r.obj[id], v = k && verdict(this, k); return v ? v[1] : 'No signature'; };
  io.o(lines(b).map(l => { const p = plain(l), m = /^commit ([0-9a-f]{7})/.exec(p), n = !m && /^[*|\\/ ]*([0-9a-f]{7}) /.exec(p); return m ? l + '\n' + add(m[1]) : n && r.obj[n[1]] ? add(n[1]) + '\n' + l : l; }).join('\n') + (b.endsWith('\n') ? '\n' : ''));
  if (err) throw err;
};
X['verify-commit'] = function (r, z, io) {
  const id = res(r, z.find(x => x[0] !== '-') || 'HEAD'), v = verdict(this, r.obj[id]);
  if (!v) U('error: no signature found'); if (!v[0]) U(v[1]); io.ln(v[1]);
};

/* ---------- rebase --onto and revert -m ---------- */
const applyC = (r, base, k) => { const P = T(r, k.p[0]), o = { ...base }; for (const f of dif(P, k.t)) { if (base[f] !== P[f] && base[f] !== k.t[f]) U('CONFLICT (content): Merge conflict in ' + f + '\nerror: could not apply ' + k.id + '... ' + first(k.msg)); if (f in k.t) o[f] = k.t[f]; else delete o[f]; } return o; };
X.rebase = function (r, z, io) {
  const i = z.indexOf('--onto'); if (i < 0) return prev.call(this, ['rebase', ...z], io);
  const nb = z[i + 1], pos = z.filter((x, j) => j !== i && j !== i + 1 && x[0] !== '-'); if (!nb || !pos[0]) U('usage: git rebase --onto NEWBASE UPSTREAM [BRANCH]');
  if (pos[1] && pos[1] !== r.head) { const [, e] = capture(io, q => prev.call(this, ['switch', pos[1]], q)); if (e) throw e; }
  if (dif(T(r, head(r)), r.idx).length) U('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.');
  const onto = res(r, nb), up = anc(r, res(r, pos[0])), list = [...anc(r, head(r))].filter(id => !up.has(id)).map(id => r.obj[id]).sort((a, b) => a.n - b.n);
  if (list.some(k => k.p.length > 1)) U('error: this practice cannot replay merge commits');
  let cur = onto; for (const k of list) { const t = applyC(r, T(r, cur), k), id = hex(7); r.obj[id] = { id, msg: k.msg, t, p: [cur], n: ++r.n, ...(k.a ? { a: k.a } : {}) }; cur = id; }
  const old = r.idx; if (r.det) r.det = cur; else r.br[r.head] = cur; r.idx = { ...T(r, cur) }; writeTree(this, r.dir, r.idx, old); r.log.unshift([cur, 'rebase (finish): refs/heads/' + r.head + ' onto ' + onto]);
  io.ln('Successfully rebased and updated refs/heads/' + r.head + '.');
};
X.revert = function (r, z, io) {
  const o = opts(z, 'm'), id = res(r, o.r[0] || U('usage: git revert COMMIT')), k = r.obj[id];
  if (k.p.length > 1) { if (!o.v.m) U('error: commit ' + id + ' is a merge but no -m option was given.\nfatal: revert failed'); if (o.v.m !== '1') U('error: in this practice use -m 1: parent 1 is the branch you merged into.'); return prev.call(this, ['revert', id], io); }
  if (o.v.m) U('error: mainline was specified but commit ' + id + ' is not a merge.\nfatal: revert failed');
  return prev.call(this, ['revert', ...z], io);
};

/* ---------- status with submodules and sparse checkout ---------- */
X.status = function (r, z, io) {
  const [b, err] = capture(io, q => prev.call(this, ['status', ...z], q)); let t = b;
  for (const k in r.idx) if (isGL(r.idx[k]) || isGL(T(r, head(r))[k])) t = t.replace(new RegExp('(modified:   ' + k.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + ')(?=\\x1b|\\n|$)', 'g'), '$1 (new commits)');
  if (r.sparse) { const all = Object.keys(r.idx).filter(k => !isGL(r.idx[k])), n = all.filter(k => cone(r, k)).length; t = t.replace(/\n/, '\nYou are in a sparse checkout with ' + Math.round(n * 100 / Math.max(1, all.length)) + '% of tracked files present.\n'); }
  io.o(t); if (err) throw err;
};

/* ---------- clean ---------- */
const ignorer = (s, r) => { const n = s.node(r.dir + '/.gitignore'), R = n ? lines(n.x).map(l => l.trim()).filter(l => l && l[0] !== '#').map(g => new RegExp('(^|/)' + g.replace(/^\//, '').replace(/\/$/, '').replace(/[.+^$()|[\]\\{}]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '(/|$)')) : []; return k => R.some(re => re.test(k)); };
X.clean = function (r, z, io) {
  const o = opts(z), f = o.f, dry = f.has('n') || f.has('dry-run');
  if (!dry && !f.has('f') && !f.has('force')) U('fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean');
  if (f.has('i')) U('not in this practice: use -n to see the list first, then -f.');
  const disk = {}, n = this.node(r.dir); this.walk('', n, (p, x) => { if (x.t === 'f' && !p.startsWith('/.git/')) disk[p.slice(1)] = 1; });
  const subs = Object.keys(r.idx).filter(k => isGL(r.idx[k])), tracked = Object.keys(r.idx), ig = ignorer(this, r), x = f.has('x');
  const items = new Set();
  for (const k of Object.keys(disk)) {
    if (k in r.idx || subs.some(p => k.startsWith(p + '/')) || (!x && ig(k))) continue;
    const parts = k.split('/'); let item = k;
    for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/'); if (!tracked.some(t => t.startsWith(d + '/'))) { item = d + '/'; break; } }
    if (item.endsWith('/') && !f.has('d')) continue; if (!x && ig(item)) continue; items.add(item);
  }
  for (const it of [...items].sort()) { io.ln((dry ? 'Would remove ' : 'Removing ') + it); if (!dry) { const p = r.dir + '/' + it.replace(/\/$/, ''); if (this.node(p)) { this.del(p); rmEmpty(this, p.slice(0, p.lastIndexOf('/')), r.dir); } } }
};

/* ---------- aliases, then hand the rest to gitshell.js ---------- */
const BUILTIN = new Set('add am apply bisect blame branch cat-file check-ignore checkout cherry-pick clean clone commit config describe diff fetch filter-repo gc grep help init lfs log ls-files ls-remote merge mv notes pull push rebase reflog remote reset restore revert rm shortlog show sparse-checkout stash status submodule switch tag verify-commit version worktree --version'.split(' '));
const NOREPO = new Set(['config', 'init', 'clone', '--version', 'version', 'help']);
const prev = C.git;
C.git = function (a, io) {
  const c = a[0], z = a.slice(1), al = c && !BUILTIN.has(c) && cfg(this, 'alias.' + c);
  if (al) { if (al[0] === '!') U('not in this practice: aliases that start with ! run shell commands.'); return C.git.call(this, [...al.trim().split(/\s+/), ...z], io); }
  const r = c && !NOREPO.has(c) ? repoAt(this) : null;
  if (r && X[c]) { try { return X[c].call(this, r, z, io); } finally { L.gitSync(this, r); } }
  return prev.call(this, a, io);
};

/* gh ssh-key: upload a key for logging in or for signing */
const gh0 = C.gh;
C.gh = function (a, io) {
  if (a[0] !== 'ssh-key') return gh0.call(this, a, io);
  const K = this.ghKeys = this.ghKeys || [];
  if (a[1] === 'list') { if (!K.length) return io.ln('no SSH keys present in the GitHub account'); K.forEach(k => io.ln(k.title.padEnd(14) + ' ' + k.key.slice(0, 30) + '...  ' + k.type)); return; }
  if (a[1] === 'add') {
    const q = a.slice(2); let type = 'authentication', title = 'laptop', file = null;
    for (let i = 0; i < q.length; i++) { const x = q[i]; if (x === '--type' || x === '-t') type = q[++i]; else if (x.startsWith('--type=')) type = x.slice(7); else if (x === '--title') title = q[++i]; else if (x.startsWith('--title=')) title = x.slice(8); else if (x[0] !== '-') file = x; }
    if (!['authentication', 'signing'].includes(type)) U("invalid argument for --type: '" + type + "'. Use authentication or signing.");
    const n = file && this.node(this.abs(tilde(file))); if (!n || n.t !== 'f') U('open ' + (file || '') + ': no such file or directory');
    if (!/^ssh-/.test(n.x)) U('error: that is not a public key. Upload the .pub file, never the private key.');
    K.push({ title, key: n.x.trim(), type }); io.ln('\u2713 Public key added to your account as a ' + type + ' key'); return;
  }
  U('usage: gh ssh-key (list | add FILE [--type signing] [--title NAME])');
};
})(typeof window !== 'undefined' ? window : globalThis);
