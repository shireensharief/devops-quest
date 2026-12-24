/* Docker in depth: a BuildKit-style builder with layer cache, .dockerignore, multi-stage builds and build args; image history, digests and platforms;
   registries and login; networks with DNS; volumes and bind mounts (also read-only); limits, OOM kills and restart policies; health checks in Compose;
   namespaces, cgroups and overlay layers; image scanning; disk use. Switched on only when a mission sets s.dkx: older missions keep the simple docker. */
(function (root) {
'use strict';
const L = root.LQ, { C, Shell, F, D } = L, { opts, lines, pad, lpad } = L.kit, K = L.dkI, { iname, table } = K;
const U = t => { throw t; }, hex = n => { let s = ''; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; };
const MBy = 1e6, GBy = 1e9, VER = '27.1.1';
const sz = b => b >= GBy ? (b / GBy).toFixed(2).replace(/\.?0+$/, '') + 'GB' : b >= MBy ? (b / MBy).toFixed(1).replace(/\.0$/, '') + 'MB' : b >= 1e3 ? (b / 1e3).toFixed(1).replace(/\.0$/, '') + 'kB' : b + 'B';
const mib = b => b >= 1073741824 ? +(b / 1073741824).toPrecision(4) + 'GiB' : +(b / 1048576).toPrecision(4) + 'MiB';
const bytes = v => { const m = /^(\d+(?:\.\d+)?)\s*([kmgb]?)/i.exec(String(v || '')); if (!m) return 0; return Math.round(+m[1] * ({ '': 1, b: 1, k: 1024, m: 1048576, g: 1073741824 })[m[2].toLowerCase()]); };

/* ---------- base images ---------- */
const CVE_OLD = { C: 2, H: 11, M: 34, L: 89 }, CVE_NEW = { C: 0, H: 0, M: 3, L: 21 }, CVE_MIN = { C: 0, H: 0, M: 0, L: 4 };
const base = full => {
  const [r, t] = iname(full), n = r.replace(/^docker\.io\/(library\/)?/, '');
  const B = { distro: 'debian', ver: '12', shell: true, user: 'root', cves: CVE_NEW, tools: [] };
  if (n === 'alpine') return { ...B, mb: 7.8, distro: 'alpine', ver: '3.20.3', cves: CVE_MIN };
  if (n === 'busybox') return { ...B, mb: 4.3, distro: 'busybox', cves: CVE_MIN };
  if (n === 'ubuntu') return { ...B, mb: 78.1, distro: 'ubuntu', ver: '24.04' };
  if (n === 'nginx') return /alpine/.test(t) ? { ...B, mb: 47.9, distro: 'alpine', ver: '3.20.3', svc: 'nginx', cves: CVE_MIN } : { ...B, mb: 192, svc: 'nginx' };
  if (n === 'node') return /alpine/.test(t) ? { ...B, mb: 155, distro: 'alpine', ver: '3.20.3', tools: ['node', 'npm'] } : /slim/.test(t) ? { ...B, mb: 220, tools: ['node', 'npm'] } : { ...B, mb: 1120, tools: ['node', 'npm'], cves: CVE_OLD };
  if (n === 'python') { const old = /^3\.(9|8|7)/.test(t), slim = /slim|alpine/.test(t); return { ...B, mb: old ? (slim ? 125 : 997) : slim ? 130 : 1020, ver: old ? '11' : '12', tools: ['python', 'python3', 'pip'], cves: old ? CVE_OLD : CVE_NEW }; }
  if (n === 'golang') return { ...B, mb: 838, tools: ['go'], cves: CVE_NEW };
  if (/distroless/.test(n)) return { ...B, mb: 2.0, distro: 'distroless', shell: false, user: /nonroot/.test(t) ? 'nonroot' : 'root', cves: CVE_MIN };
  if (n === 'postgres') return { ...B, mb: 431, svc: 'postgres' };
  if (n === 'redis') return { ...B, mb: 138 };
  return null;
};
const UID = { root: 0, nobody: 65534, nonroot: 65532, app: 10001, www: 33, 'www-data': 33, node: 1000 };
const OS = { alpine: v => 'NAME="Alpine Linux"\nID=alpine\nVERSION_ID=' + v + '\nPRETTY_NAME="Alpine Linux v' + v.split('.').slice(0, 2).join('.') + '"\n', debian: v => 'PRETTY_NAME="Debian GNU/Linux ' + v + ' (' + (v === '11' ? 'bullseye' : 'bookworm') + ')"\nNAME="Debian GNU/Linux"\nVERSION_ID="' + v + '"\nID=debian\n', ubuntu: () => 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nID=ubuntu\n', distroless: () => 'PRETTY_NAME="Distroless"\nNAME="Debian GNU/Linux"\nID="debian"\nVERSION_ID="12"\n', busybox: () => '' };

/* ---------- state ---------- */
L.dkxInit = (s, o = {}) => { s.pkgs.add('docker.io'); s.dkx = { cache: new Set(), users: { ...UID }, reg: {}, login: {}, vf: {}, nets: { bridge: { sub: '172.17.0', n: 1, user: false }, host: { sub: '', n: 0, user: false }, none: { sub: '', n: 0, user: false } }, cacheBytes: 0, ...o }; return s.dkx; };
const mkImg = (s, name, o = {}) => { const id = hex(12), I = { name: iname(name).join(':'), id, full: id + hex(52), arch: 'amd64', created: o.created || 'About a minute ago', digest: 'sha256:' + hex(64), files: {}, env: {}, user: 'root', hist: [], wd: '/', ...o }; I.size = sz(I.bytes || 0); s.dk.images[I.name] = I; return I; };
L.dkxImg = mkImg;
const pullOut = (n, lay) => { const out = [iname(n)[1] + ': Pulling from ' + (n.includes('/') ? iname(n)[0] : 'library/' + iname(n)[0])]; for (let i = 0; i < lay; i++) out.push(hex(12) + ': Pull complete'); return out; };
const pullImg = (s, n, io, quiet) => {
  const k = iname(n).join(':'); if (s.dk.images[k]) return s.dk.images[k];
  const R = s.dkx.reg[k];
  if (R) { const arch = R.platforms.includes('amd64') ? 'amd64' : R.platforms[0]; if (!quiet) { pullOut(k, 5).forEach(l => io.ln(l)); io.ln('Digest: ' + R.digest + '\nStatus: Downloaded newer image for ' + k + '\n' + k); } const I = mkImg(s, k, { ...JSON.parse(JSON.stringify(R.img)), arch, digest: R.digest, created: R.img.created || '3 days ago' }); return I; }
  if (!base(k) && /^ghcr\.io|^[\w.-]+\.\w+\//.test(k)) U('Error response from daemon: manifest unknown: ' + k + ' not found');
  const b = base(k), H = K.HUB[iname(k)[0].replace(/^docker\.io\/(library\/)?/, '')];
  if (!b && !H) U('Error response from daemon: pull access denied for ' + iname(k)[0] + ', repository does not exist or may require \'docker login\'');
  if (/nope|bad|latst/.test(iname(k)[1])) U('Error response from daemon: manifest for ' + k + ' not found: manifest unknown');
  if (!quiet) { if (io.dkRun) io.ln("Unable to find image '" + k + "' locally"); pullOut(k, b && b.mb < 20 ? 1 : 6).forEach(l => io.ln(l)); }
  const dg = /nginx:1\.27-alpine/.test(k) ? 'sha256:41523187cf7d7a2f2677a80609d9caa14388bf5c1fbca9c410ba3de602aaaab4' : 'sha256:' + hex(64);
  if (!quiet) io.ln('Digest: ' + dg + '\nStatus: Downloaded newer image for ' + k + (io.dkRun ? '' : '\ndocker.io/library/' + k));
  const bb = b || { mb: parseFloat(H.size) || 50, distro: 'debian', ver: '12', shell: true, user: 'root', cves: CVE_NEW };
  const hist = histFor(bb);
  return mkImg(s, k, { ...(H || {}), bytes: bb.mb * MBy, base: bb, digest: dg, created: '2 weeks ago', hist, size: undefined, svc: bb.svc });
};
const histFor = bb => bb.svc === 'nginx' ? [['CMD ["nginx" "-g" "daemon off;"]', 0], ['STOPSIGNAL SIGQUIT', 0], ['EXPOSE map[80/tcp:{}]', 0], ['ENTRYPOINT ["/docker-entrypoint.sh"]', 0], ['COPY 30-tune-worker-processes.sh /docker-entrypoint.d # buildkit', 4620], ['COPY docker-entrypoint.sh / # buildkit', 1620], ['RUN /bin/sh -c set -x && addgroup -g 101 -S nginx && adduser -S -D -H -u 101 -h /var/cache/nginx -s /sbin/nologin -G nginx nginx && apk add --no-cache nginx # buildkit', (bb.mb - 8) * MBy], ['ENV NGINX_VERSION=1.27.3', 0], ['CMD ["/bin/sh"]', 0], [bb.distro === 'alpine' ? 'ADD alpine-minirootfs-3.20.3-x86_64.tar.gz / # buildkit' : 'ADD rootfs.tar.xz / # buildkit', (bb.distro === 'alpine' ? 7.8 : 74.8) * MBy]] : [['CMD ["' + (bb.distro === 'alpine' ? '/bin/sh' : 'bash') + '"]', 0], ['ADD ' + (bb.distro === 'alpine' ? 'alpine-minirootfs-3.20.3-x86_64.tar.gz' : 'rootfs.tar.xz') + ' / # buildkit', bb.mb * MBy]];

/* ---------- .dockerignore and the build context ---------- */
const glob = p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0001/g, '(?:.*/)?') + '$');
const ignorer = s => { const f = s.node(s.dkx.ctxDir + '/.dockerignore'), P = f ? lines(f.x).map(l => l.trim()).filter(l => l && l[0] !== '#').map(l => l.replace(/^\.?\//, '').replace(/\/$/, '')) : []; return rel => P.some(p => { const r = glob(p); return r.test(rel) || rel.split('/').some((_, i, a) => r.test(a.slice(0, i + 1).join('/'))); }); };
const context = (s, dir) => { s.dkx.ctxDir = dir; const ig = ignorer(s), out = {}; let total = 0; const go = (n, rel) => { if (!n) return; if (n.t === 'd') { for (const k of Object.keys(n.c)) go(n.c[k], rel ? rel + '/' + k : k); return; } if (ig(rel)) return; out[rel] = n.x || ''; total += n.size || (n.x || '').length; }; go(s.node(dir), ''); return { files: out, total }; };
const h32 = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };

/* ---------- the builder ---------- */
const hubName = n => /^[\w-]+\.[\w.-]+\//.test(n) ? n : 'docker.io/library/' + n;
const words = v => v[0] === '[' ? (() => { try { return JSON.parse(v); } catch { U('ERROR: failed to parse JSON form: ' + v); } })() : ['/bin/sh', '-c', v];
const appFacts = (I, src) => {
  const g = /message\s*(?::=|=)\s*["'`]([^"'`]*)/.exec(src), p = /port\s*(?::=|=)\s*(\d+)/i.exec(src) || /Listen(?:AndServe)?\(\s*["'`]:(\d+)/.exec(src) || /listen\((\d+)/.exec(src), e = /environ\[["'](\w+)["']\]/.exec(src) || /process\.env\.(\w+)\s*\?\?\s*fail/.exec(src);
  if (p) I.port = +p[1]; I.page = (g ? g[1] : 'app is running') + '\n'; I.local = /host\s*=\s*["']127\.0\.0\.1/.test(src); I.log = 'Serving on http://' + (I.local ? '127.0.0.1' : '0.0.0.0') + ':' + (I.port || 8000);
  if (e && !I.env[e[1]]) { I.needs = e[1]; I.msg = /\.js$/.test(I.prog || '') ? 'Error: missing ' + e[1] : 'Traceback (most recent call last):\n  File "/app/app.py", line 4, in <module>\nKeyError: \'' + e[1] + "'"; }
};
L.dkxBuild = function (s, dir, tag, o, io) {
  const df = s.node(dir + '/' + (o.file || 'Dockerfile')); if (!df) U('ERROR: failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory');
  const ctx = context(s, dir), src = df.x.replace(/\\\n\s*/g, ' ').split('\n').map(l => l.trim()).filter(l => l && l[0] !== '#');
  const stages = [], args = { ...(o.args || {}) }, out = []; let st = null, key = '', t0 = 0, n = 0, total = src.filter(l => !/^(ARG)\s/i.test(l) || st).length;
  const step = (label, secs, cached) => { n++; t0 += cached ? 0 : secs; out.push({ stg: st.idx, label, secs, cached }); };
  const sv = (x, E) => x.replace(/\$\{?(\w+)\}?/g, (m, k) => E[k] ?? args[k] ?? '');
  src.forEach((l, li) => {
    const m = /^(\w+)\s+(.*)$/.exec(l); if (!m) U('ERROR: failed to solve: dockerfile parse error on line ' + (li + 1) + ': unknown instruction: ' + l);
    const k = m[1].toUpperCase(); let v = m[2];
    if (k === 'FROM') { const [img, , as] = v.split(/\s+/), prev = stages.find(x => x.name && x.name === img); const b = prev ? null : base(sv(img, {})); if (!prev && !b) U('ERROR: failed to solve: ' + img + ': failed to resolve source metadata for docker.io/library/' + img + ': not found');
      st = prev ? { ...JSON.parse(JSON.stringify(prev)), name: as || null, idx: stages.length, from: img } : { name: as || null, idx: stages.length, from: img, b, files: {}, env: {}, wd: '/', user: b.user, layers: 0, hist: [], cmd: null, ep: null, port: null, hc: null, nlines: 0 };
      stages.push(st); key = 'FROM ' + img; st.label = as || (stages.length > 1 ? 'stage-' + (stages.length - 1) : ''); out.push({ stg: st.idx, label: 'FROM ' + (b ? hubName(img) + '@sha256:' + h32(img) + h32(img + '1') : img), secs: 0, from: 1 }); n++; return; }
    if (k === 'ARG' && !st) { const [a, d] = v.split('='); if (!(a in args) && d != null) args[a] = d; return; }
    if (!st) U('ERROR: failed to solve: no build stage in current context');
    const lbl = x => x;
    let cost = 0.1, size = 0, hline = l;
    if (k === 'ARG') { const [a, d] = v.split('='); st.args = st.args || {}; st.args[a] = args[a] ?? d ?? ''; st.hist.push(['ARG ' + v, 0]); key += '|' + l; return; }
    if (k === 'ENV') { const e = /^(\w+)[= ](.*)$/.exec(v); if (e) { const val = sv(e[2].replace(/^"|"$/g, ''), { ...st.env, ...(st.args || {}) }); st.env[e[1]] = val; hline = 'ENV ' + e[1] + '=' + val; } st.hist.push([hline, 0]); key += '|' + hline; return; }
    if (k === 'WORKDIR') { st.wd = v.startsWith('/') ? v : (st.wd.replace(/\/$/, '') + '/' + v); key += '|' + l; step(lbl('WORKDIR ' + v), 0.1, s.dkx.cache.has(h32(key))); s.dkx.cache.add(h32(key)); st.hist.push(['WORKDIR ' + v, 0]); return; }
    if (k === 'USER') { st.user = v.split(':')[0]; st.hist.push(['USER ' + v, 0]); key += '|' + l; return; }
    if (k === 'EXPOSE') { st.port = parseInt(v); st.hist.push(['EXPOSE map[' + parseInt(v) + '/tcp:{}]', 0]); return; }
    if (k === 'CMD') { st.cmd = words(v); st.hist.push(['CMD ' + JSON.stringify(st.cmd).replace(/,/g, ' '), 0]); return; }
    if (k === 'ENTRYPOINT') { st.ep = words(v); st.hist.push(['ENTRYPOINT ' + JSON.stringify(st.ep).replace(/,/g, ' '), 0]); return; }
    if (k === 'HEALTHCHECK') { st.hc = v; st.hist.push(['HEALTHCHECK ' + v, 0]); return; }
    if (k === 'LABEL' || k === 'STOPSIGNAL' || k === 'SHELL' || k === 'VOLUME') { st.hist.push([l, 0]); return; }
    if (k === 'COPY' || k === 'ADD') {
      const parts = v.split(/\s+/), fl = parts.filter(x => x.startsWith('--')), P = parts.filter(x => !x.startsWith('--')), dest0 = P.pop(), from = (fl.find(x => x.startsWith('--from=')) || '').slice(7);
      const dest = dest0.startsWith('/') ? dest0 : (st.wd.replace(/\/$/, '') + '/' + (dest0 === '.' || dest0 === './' ? '' : dest0)).replace(/\/$/, '') || '/';
      const multi = P.length > 1 || /\/$/.test(dest0) || dest0 === '.' || dest0 === './';
      let got = {};
      if (from) { const S2 = stages.find(x => x.name === from) || stages[+from]; if (!S2) U('ERROR: failed to solve: failed to parse stage name "' + from + '": invalid reference format'); for (const p of P) { const hit = Object.keys(S2.files).filter(f => f === p || f.startsWith(p.replace(/\/$/, '') + '/')); if (!hit.length) U('ERROR: failed to solve: failed to compute cache key: failed to calculate checksum of ref: "' + p + '": not found'); hit.forEach(f => { got[multi || hit.length > 1 ? dest + '/' + f.slice(p.replace(/\/[^/]*$/, '').length + 1) : dest] = S2.files[f]; }); } }
      else for (const p of P) { const pp = p.replace(/^\.\//, '').replace(/\/$/, ''), all = Object.keys(ctx.files); let hit = pp === '.' || pp === '' ? all : all.filter(f => f === pp || f.startsWith(pp + '/') || glob(pp).test(f)); if (!hit.length) U('ERROR: failed to solve: failed to compute cache key: failed to calculate checksum of ref: "/' + pp + '": not found'); hit.forEach(f => { const rel = pp === '.' || pp === '' || glob(pp).test(f) && !f.includes('/') ? f : f.startsWith(pp + '/') ? f.slice(pp.length + 1) : f.split('/').pop(); got[multi || hit.length > 1 || pp === '.' || pp === '' ? dest.replace(/\/$/, '') + '/' + rel : dest] = ctx.files[f]; }); }
      Object.assign(st.files, got); size = Object.values(got).reduce((a, x) => a + (x.length || 0), 0) + 4096;
      key += '|' + l + '|' + h32(JSON.stringify(Object.entries(got).sort())); const c = s.dkx.cache.has(h32(key)); step(lbl(k + ' ' + v), Math.max(0.2, Math.min(2, Object.keys(got).length * 0.05)), c); s.dkx.cache.add(h32(key)); s.dkx.cacheBytes += size;
      st.hist.push([k + ' ' + v + ' # buildkit', size]); st.layers += size; return;
    }
    if (k === 'RUN') {
      const secret = /--mount=type=secret/.test(v); v = v.replace(/--mount=\S+\s*/g, ''); const E = { ...(st.args || {}), ...st.env }, cmd = sv(v, E), has = f => (st.wd.replace(/\/$/, '') + '/' + f) in st.files;
      const tools = st.b ? st.b.tools : [];
      if (!st.b || st.b.shell === false) U('ERROR: failed to solve: process "/bin/sh -c ' + v + '" did not complete successfully: runc run failed: unable to start container process: exec: "/bin/sh": stat /bin/sh: no such file or directory');
      const nf = t => U('ERROR: failed to solve: process "/bin/sh -c ' + v + '" did not complete successfully: exit code: 127\n/bin/sh: 1: ' + t + ': not found');
      if (/\bnpm (ci|install|i)\b/.test(cmd)) { if (!tools.includes('npm')) nf('npm'); if (/npm ci/.test(cmd) && !has('package-lock.json')) U('ERROR: failed to solve: process "/bin/sh -c npm ci" did not complete successfully: exit code: 1\nnpm error code EUSAGE\nnpm error The `npm ci` command can only install with an existing package-lock.json'); st.files[st.wd.replace(/\/$/, '') + '/node_modules/.package-lock.json'] = '{}'; cost = 41.2; size = 168 * MBy; }
      else if (/\bpip3? install\b/.test(cmd)) { if (!tools.includes('pip')) nf('pip'); const r = /-r\s+(\S+)/.exec(cmd); if (r && !has(r[1])) U('ERROR: failed to solve: process "/bin/sh -c ' + cmd + '" did not complete successfully: exit code: 1\nERROR: Could not open requirements file: [Errno 2] No such file or directory: \'' + r[1] + "'"); cost = 18.3; size = 45 * MBy; }
      else if (/\bgo mod download\b/.test(cmd)) { if (!tools.includes('go')) nf('go'); cost = 6.2; size = 21 * MBy; }
      else if (/\bgo build\b/.test(cmd)) { if (!tools.includes('go')) nf('go'); const ob = /-o\s+(\S+)/.exec(cmd), outp = ob ? (ob[1].startsWith('/') ? ob[1] : st.wd.replace(/\/$/, '') + '/' + ob[1]) : st.wd.replace(/\/$/, '') + '/app', mg = Object.keys(st.files).find(f => /\.go$/.test(f)); if (!mg) U('ERROR: failed to solve: process "/bin/sh -c ' + cmd + '" did not complete successfully: exit code: 1\nno Go files in ' + st.wd); st.files[outp] = '\u0000ELF static=' + /CGO_ENABLED=0/.test(cmd) + '\n' + st.files[mg]; cost = 14.8; size = 10.6 * MBy; }
      else if (/\b(useradd|adduser|addgroup|groupadd)\b/.test(cmd)) { const u = /(?:useradd|adduser)\s+(?:-\S+\s+(?:\d+\s+)?)*(\w[\w-]*)\s*$/.exec(cmd) || /(?:useradd|adduser).*\s(\w[\w-]*)\s*$/.exec(cmd), id = /-u\s+(\d+)/.exec(cmd); if (u) { s.dkx.users[u[1]] = id ? +id[1] : 999; st.users = { ...(st.users || {}), [u[1]]: 1 }; } cost = 0.6; size = 9400; }
      else if (/\b(apt-get|apt|apk)\b/.test(cmd)) { cost = 8.4; size = 26 * MBy; }
      else { cost = 0.4; size = 0; }
      const av = Object.entries(st.args || {}), hrun = 'RUN ' + (av.length ? '|' + av.length + ' ' + av.map(([a, b]) => a + '=' + b).join(' ') + ' ' : '') + '/bin/sh -c ' + v + ' # buildkit';
      key += '|' + l + '|' + JSON.stringify(av); const c = s.dkx.cache.has(h32(key)); step(lbl('RUN ' + v), cost, c); s.dkx.cache.add(h32(key)); s.dkx.cacheBytes += size;
      st.hist.push([secret ? 'RUN /bin/sh -c ' + v + ' # buildkit' : hrun, size]); st.layers += size; return;
    }
    U('ERROR: failed to solve: dockerfile parse error on line ' + (li + 1) + ': unknown instruction: ' + m[1]);
  });
  if (!st) U('ERROR: failed to solve: no build stage in current context');
  const last = stages[stages.length - 1], b = last.b || stages.find(x => x.b).b, tokens = [...(last.ep || []), ...(last.cmd || [])];
  const I = { name: iname(tag).join(':'), files: last.files, env: last.env, user: last.user, wd: last.wd, base: b, bytes: b.mb * MBy + last.layers, cmd: tokens.join(' '), tokens, port: last.port || undefined, hc: last.hc, arch: o.arch || 'amd64', created: 'Less than a second ago', hist: [...last.hist.reverse(), ...(last.b ? histFor(last.b) : [])] };
  if (b.svc === 'nginx') { I.page = Object.entries(last.files).find(([f]) => /\/usr\/share\/nginx\/html\/index\.html$/.test(f)); I.page = I.page ? I.page[1] : '<h1>Welcome to nginx!</h1>\n'; I.port = I.port || 80; }
  const prog = tokens.map(t => t.startsWith('/') ? t : (last.wd.replace(/\/$/, '') + '/' + t)).find(p => p in last.files); if (prog) { I.prog = prog; appFacts(I, last.files[prog]); }
  else if (tokens.length && !b.svc) { const t0 = tokens[0]; if (!b.shell && !(t0 in last.files)) { I.needs = '__missing'; I.msg = 'exec ' + t0 + ': no such file or directory'; } }
  const im = mkImg(s, I.name, I); s.dkx.last = { steps: out.map(x => ({ label: x.label, cached: !!x.cached })), ctx: ctx.total };
  const per = {}, seen = {}; out.forEach(x => { per[x.stg] = (per[x.stg] || 0) + 1; }); const N = out.length;
  const lines2 = out.map(x => { seen[x.stg] = (seen[x.stg] || 0) + 1; const S2 = stages[x.stg]; return ' => ' + (x.cached ? 'CACHED ' : '') + ('[' + (S2.label ? S2.label + ' ' : '') + seen[x.stg] + '/' + per[x.stg] + '] ' + x.label).padEnd(x.cached ? 47 : 54) + ' ' + (x.cached || x.from ? '0.0' : x.secs.toFixed(1)) + 's'; });
  return { im, from: stages[0].from, log: ['[+] Building ' + (t0 + 1.4).toFixed(1) + 's (' + (N + 4) + '/' + (N + 4) + ') FINISHED', ' => [internal] load build definition from ' + (o.file || 'Dockerfile').padEnd(29) + '0.0s', ' => [internal] load .dockerignore'.padEnd(58) + '0.0s', ' => [internal] load metadata for ' + hubName(stages[0].from).padEnd(25) + ' 0.6s', ' => [internal] load build context'.padEnd(58) + (ctx.total > 1e8 ? '3.8' : '0.1') + 's', ' => => transferring context: ' + sz(ctx.total).padEnd(29) + (ctx.total > 1e8 ? '3.7' : '0.0') + 's', ...lines2, ' => exporting to image'.padEnd(58) + '0.4s', ' => => naming to docker.io/library/' + im.name] };
};

/* ---------- networks ---------- */
const nets = s => s.dkx.nets;
const addNet = (s, n, user = true) => { if (!nets(s)[n]) nets(s)[n] = { sub: '172.' + (18 + Object.values(nets(s)).filter(x => x.user).length) + '.0', n: 1, user, id: hex(12) }; return nets(s)[n]; };
const joinNet = (s, c, n, alias) => { const N = nets(s)[n] || U('Error response from daemon: network ' + n + ' not found'); if (!N.sub) { c.nets[n] = ''; return; } c.nets[n] = N.sub + '.' + (++N.n + 0); if (alias) c.alias = [...(c.alias || []), alias]; };
const resolve = (s, c, host) => { if (host === 'localhost' || host === '127.0.0.1') return { ip: '127.0.0.1', self: true }; for (const x of s.dk.ctr) { if (x === c) continue; if (x.name !== host && !(x.alias || []).includes(host)) continue; for (const n in x.nets || {}) if (c.nets && n in c.nets && nets(s)[n] && nets(s)[n].user) return { ip: x.nets[n], c: x }; } return null; };

/* ---------- containers ---------- */
const NM = ['happy_seal', 'brave_orca', 'sleepy_whale', 'calm_puffin', 'bold_walrus', 'eager_tern'];
const status = c => { const st = c.st || ''; if (st === 'Up') return 'Up ' + (c.age || 'About a minute') + (c.hcTest ? ' (' + (c.health || 'starting') + ')' : ''); if (/^Restarting/.test(st)) return st + ' ' + (c.ago || '4 seconds') + ' ago'; if (/^Exited/.test(st)) return st + ' ' + (c.ago || 'About a minute') + ' ago'; return st || 'Created'; };
const uidOf = (s, u) => /^\d+$/.test(u) ? +u : s.dkx.users[u] ?? 1000;
const cg = c => '/sys/fs/cgroup/system.slice/docker-' + c.full + '.scope';
const boot = (s, c, io) => {
  const I = c.im; K.halt(s, c, 'Created'); c.logs = c.logs0 || ''; c.oom = false;
  const fail = (msg, code = 1) => { c.logs = (c.logs ? c.logs + '\n' : '') + msg; c.st = 'Exited (' + code + ')'; if (c.restart && /always|unless-stopped/.test(c.restart)) { c.st = 'Restarting (' + code + ')'; c.rc = c.rc || 214; } };
  if (I.arch && I.arch !== 'amd64') return fail('exec ' + (I.tokens && I.tokens[0] && I.tokens[0].startsWith('/') ? I.tokens[0] : '/usr/local/bin/python3') + ': exec format error');
  if (c.cmdOv && c.cmdOv.length) {
    const t0 = c.cmdOv[0];
    if (I.base && I.base.shell === false && !(t0 in (I.files || {}))) return fail('docker: Error response from daemon: failed to create task for container: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: exec: "' + t0 + '": executable file not found in $PATH: unknown.', 127);
    if (/^(sleep|tail)$/.test(t0) || /^nginx/.test(t0)) { c.st = 'Up'; c.cmdline = c.cmdOv.join(' '); }
    else { const w = cshell(s, c), r = w.run(c.cmdOv.map(q => "'" + q.replace(/'/g, "'\\''") + "'").join(' ')); sync(s, c, w); r.out = r.out.replace(/^\(In a real terminal.*\n/m, ''); c.logs = (r.out + r.err).replace(/\n$/, ''); c.st = 'Exited (' + r.code + ')'; c.ran = r; return; }
  } else if (I.dep) {
    const host = c.env[I.dep] || 'localhost', r = resolve(s, c, host);
    if (!r) return fail('Error: getaddrinfo ENOTFOUND ' + host + '\n    at GetAddrInfoReqWrap.onlookup [as oncomplete] (node:dns:107:26)');
    if (r.self || !r.c || r.c.st !== 'Up' || !r.c.ready) return fail('Error: connect ECONNREFUSED ' + r.ip + ':5432\n    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1607:16)');
    c.logs = 'connected to postgres at ' + host + ':5432\nlistening on port ' + (I.port || 3000);
    try { K.start(s, c); } catch (e) { return fail(String(e)); }
  } else { try { K.start(s, c); } catch (e) { c.st = 'Created'; throw e; } }
  if (I.svc === 'postgres') for (const v of c.vols) { const [n, d] = v.split(':'); if (!/^[/.]/.test(n) && d === '/var/lib/postgresql/data' && !s.dkx.vf[n]) s.dkx.vf[n] = { PG_VERSION: '17\n', 'base/1/1259': 'pg_class\n', 'base/16384/16385': 'orders\n', 'pg_wal/000000010000000000000001': 'wal\n' }; }
  if (I.svc === 'postgres' && c.st === 'Up') { c.ready = !!c.ready; c.logs = 'PostgreSQL init process complete; ready for start up.\n' + (c.ready ? 'LOG:  database system is ready to accept connections' : 'LOG:  database system is starting up'); }
  if (/^Exited \([1-9]/.test(c.st) && /always|unless-stopped/.test(c.restart || '')) { c.st = c.st.replace('Exited', 'Restarting'); c.rc = c.rc || 214; }
  if (c.st !== 'Up') return;
  c.cmdline = c.cmdline || (I.svc === 'nginx' ? 'nginx: master process nginx -g daemon off;' : I.svc === 'postgres' ? 'postgres' : I.cmd || iname(I.name)[0].split('/').pop());
  const pid = ++s.nextPid; s.procs.push({ pid, user: I.user && I.user !== 'root' || c.user ? String(c.user || I.user) : 'root', cpu: I.leak ? 49.8 : 0.1, mem: 0.4, cmd: c.cmdline, ctr: c.name }); c.pid = pid; c.pids = [...(c.pids || []), pid];
  const bind = (c.vols || []).map(v => v.split(':')).find(([a, b]) => /^[/.]/.test(a) && b === '/usr/share/nginx/html');
  if (bind && I.svc === 'nginx') s.procs.filter(p => p.ctr === c.name && p.port).forEach(p => { p.http = () => { const f = s.node(bind[0] + '/index.html'); return f ? [200, f.x] : [403, '<h1>403 Forbidden</h1>\n']; }; });
  const g = cg(c); swrite(s, g + '/memory.max', (c.mem || 'max') + '\n'); swrite(s, g + '/cpu.max', (c.cpus ? Math.round(c.cpus * 100000) : 'max') + ' 100000\n'); swrite(s, g + '/pids.current', '3\n');
};
const writeRoot = s => { const u = s.user; s.user = 'root'; return () => { s.user = u; }; };
const swrite = (s, p, x) => { const back = writeRoot(s); try { const d = p.slice(0, p.lastIndexOf('/')); if (!s.node(d)) C.mkdir.call(s, ['-p', d]); s.write(p, x); } finally { back(); } };
const mkC = (s, I, o) => {
  const id = hex(12), c = { id, full: id + hex(52), im: I, image: I.name, name: o.name || NM[s.dk.ctr.length % NM.length], ports: (o.ports || []).map(p => String(p).split(':').map(Number)), env: { ...(I.env || {}), ...(o.env || {}) }, vols: o.vols || [], proj: o.proj, nets: {}, mem: o.mem || 0, memswap: o.memswap ?? (o.mem ? o.mem * 2 : -1), cpus: o.cpus || 0, ro: !!o.ro, caps: o.caps || [], nnp: !!o.nnp, user: o.user, restart: o.restart || 'no', rc: 0, cmdOv: o.cmd, hcTest: o.hc, alias: o.alias, tmpfs: o.tmpfs || [] };
  if (s.dk.ctr.some(x => x.name === c.name)) U('docker: Error response from daemon: Conflict. The container name "/' + c.name + '" is already in use by container "' + s.dk.ctr.find(x => x.name === c.name).full + '". You have to remove (or rename) that container to be able to reuse that name.');
  joinNet(s, c, o.net || 'bridge', o.alias && o.alias[0]); s.dk.ctr.push(c); for (const v of c.vols) { const n = v.split(':')[0]; if (!/^[/.]/.test(n) && !s.dk.vols.includes(n)) s.dk.vols.push(n); }
  return c;
};

/* the container's own little world, for docker exec and for commands given to docker run */
const cshell = (s, c) => {
  const I = c.im, w = new Shell(), b = I.base || { distro: 'debian', ver: '12', shell: true };
  w.pkgs = new Set(['procps']); w.host = c.id; w.user = 'root'; w.cctx = { s, c }; w.vars = { ...w.vars, HOSTNAME: c.id, ...c.env }; Object.keys(c.env).forEach(v => w.exported.add(v));
  for (const k of ['home', 'tmp', 'var', 'srv', 'opt']) if (w.root.c[k] && k !== 'tmp') delete w.root.c[k];
  const put = (p, x) => { const d = p.slice(0, p.lastIndexOf('/')) || '/'; if (!w.node(d)) C.mkdir.call(w, ['-p', d]); w.write(p, x); };
  put('/etc/os-release', OS[b.distro] ? OS[b.distro](b.ver || '12') : ''); put('/etc/hostname', c.id + '\n'); put('/tmp/.keep', '');
  for (const [p, x] of Object.entries(I.files || {})) { if (/node_modules\//.test(p)) { put(p.replace(/\/[^/]+$/, '/express/index.js'), '// express\n'); continue; } put(p.startsWith('/') ? p : '/app/' + p, x); }
  for (const v of c.vols) { const [src, dst] = v.split(':'); if (/^[/.]/.test(src)) { const n = s.node(src); if (n && n.t === 'd') { C.mkdir.call(w, ['-p', dst]); const go = (k, rel) => { for (const q of Object.keys(k.c)) { const x = k.c[q]; if (x.t === 'd') { C.mkdir.call(w, ['-p', dst + rel + '/' + q]); go(x, rel + '/' + q); } else w.write(dst + rel + '/' + q, x.x); } }; go(n, ''); } } else { C.mkdir.call(w, ['-p', dst]); for (const [p, x] of Object.entries(s.dkx.vf[src] || {})) put(dst + '/' + p, x); } }
  w.cwd = I.wd && w.node(I.wd) ? I.wd : '/';
  w.user = String(c.user || I.user || 'root'); if (w.user !== 'root') { w.home = '/'; }
  const ro = p => { if (/^\/(proc|dev|sys)\b/.test(p) || c.tmpfs.some(t => p === t || p.startsWith(t + '/'))) return false; const b2 = c.vols.map(v => v.split(':')).find(([, d]) => p === d || p.startsWith(d + '/')); if (b2) return b2[2] === 'ro'; return c.ro; };
  const P0 = w.put.bind(w); w.put = function (p, n) { const a = this.abs(p); if (ro(a)) throw p + ': Read-only file system'; if (this.user !== 'root' && !/^\/tmp\//.test(a) && !c.vols.some(v => a.startsWith(v.split(':')[1] + '/'))) throw p + ': Permission denied'; return P0(p, n); };
  return w;
};
const sync = (s, c, w) => { for (const v of c.vols) { const [src, dst, m] = v.split(':'); if (m === 'ro') continue; const n = w.node(dst); if (!n || n.t !== 'd') continue; if (/^[/.]/.test(src)) { const go = (k, rel) => { for (const q of Object.keys(k.c)) { const x = k.c[q]; if (x.t === 'd') go(x, rel + '/' + q); else if (!s.node(src + rel + '/' + q) || s.node(src + rel + '/' + q).x !== x.x) { const back = s.user; try { s.write(src + rel + '/' + q, x.x); } catch { s.user = 'root'; s.write(src + rel + '/' + q, x.x); s.user = back; } } } }; go(n, ''); } else { const o = {}; const go = (k, rel) => { for (const q of Object.keys(k.c)) { const x = k.c[q]; if (x.t === 'd') go(x, rel ? rel + '/' + q : q); else o[rel ? rel + '/' + q : q] = x.x; } }; go(n, ''); s.dkx.vf[src] = o; } } };
/* commands that only make sense inside a container */
const inC = sh => sh.cctx;
const wrapC = (n, f) => { const o = C[n]; C[n] = function (a, io) { return f.call(this, a, io, o); }; };
wrapC('ps', function (a, io, o) { const X = inC(this); if (!X) return o ? o.call(this, a, io) : 1; const c = X.c; io.ln('PID   USER     TIME  COMMAND'); io.ln(lpad(1, 3) + ' ' + pad(c.user || c.im.user || 'root', 8) + '  0:00 ' + (c.cmdline || c.im.cmd || 'sh')); io.ln(lpad(7, 3) + ' ' + pad(this.user, 8) + '  0:00 ps ' + a.join(' ')); });
C.getent = function (a, io) { if (a[0] !== 'hosts' || !a[1]) U('usage: getent hosts NAME'); const X = inC(this); if (!X) { const h = lines(this.read('/etc/hosts')).map(l => l.split(/\s+/)).find(p => p.slice(1).includes(a[1])); if (!h) return 2; io.ln(pad(h[0], 15) + ' ' + a[1]); return; } const r = resolve(X.s, X.c, a[1]); if (a[1] === X.c.id || a[1] === X.c.name) { io.ln(pad(Object.values(X.c.nets)[0], 15) + ' ' + X.c.id); return; } if (!r) return 2; io.ln(pad(r.self ? '::1' : r.ip, 15) + ' ' + (r.self ? 'localhost ip6-localhost ip6-loopback' : a[1])); };
const pgOk = sh => { const X = inC(sh); if (!X || X.c.im.svc !== 'postgres') U('psql: command not found'); return X.c; };
C.psql = function (a, io) { const c = pgOk(this), q = (a[a.indexOf('-c') + 1] || '').toLowerCase(); if (!c.ready) { io.e('psql: error: connection to server on socket "/var/run/postgresql/.s.PGSQL.5432" failed: FATAL:  the database system is starting up\n'); return 2; } if (/select 1/.test(q)) return io.ln(' ?column? \n----------\n        1\n(1 row)\n'); if (/version/.test(q)) return io.ln('                         version\n----------------------------------------------------------\n PostgreSQL 17.2 (Debian 17.2-1.pgdg120+1) on x86_64-pc-linux-gnu\n(1 row)\n'); io.ln('psql (17.2 (Debian 17.2-1.pgdg120+1))\n(practice: give a query with -c, for example -c \'select 1\')'); };
C.pg_isready = function (a, io) { const c = pgOk(this); io.ln('/var/run/postgresql:5432 - ' + (c.ready ? 'accepting connections' : 'rejecting connections')); return c.ready ? 0 : 1; };
wrapC('id', function (a, io, o) { const X = inC(this); if (!X || a.length) return o.call(this, a, io); const u = this.user, n = uidOf(X.s, u); io.ln('uid=' + n + '(' + u + ') gid=' + n + '(' + u + ') groups=' + n + '(' + u + ')'); });
C.nsenter = function (a, io) {
  this.needRoot('nsenter: cannot open /proc/1/ns/net: Permission denied'); const o = { t: null, f: new Set() }; let i = 0; for (; i < a.length; i++) { const x = a[i]; if (x === '-t' || x === '--target') o.t = +a[++i]; else if (/^--?(net|n|m|mount|p|pid|u|uts|i|ipc|a|all)$/.test(x) || /^-[nmpuia]+$/.test(x)) o.f.add(x); else break; }
  const c = this.dkx && this.dk.ctr.find(k => k.pid === o.t); if (!o.t || !this.procs.some(p => p.pid === o.t)) U('nsenter: cannot open /proc/' + (o.t || '?') + '/ns/net: No such file or directory'); const cmd = a.slice(i);
  if (c && cmd[0] === 'ip' && [...o.f].some(x => /n/.test(x))) { const ip = Object.values(c.nets)[0] || '172.17.0.2'; io.ln('1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN\n    inet 127.0.0.1/8 scope host lo\n' + (7 + this.dk.ctr.indexOf(c)) * 2 + ': eth0@if' + ((7 + this.dk.ctr.indexOf(c)) * 2 + 1) + ': <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP\n    link/ether 02:42:ac:11:00:02 brd ff:ff:ff:ff:ff:ff link-netnsid 0\n    inet ' + ip + '/16 brd ' + ip.replace(/\.\d+$/, '.255') + ' scope global eth0'); return; }
  if (c && cmd[0] === 'hostname') return io.ln(c.id); const r = this.run(cmd.map(q => "'" + q + "'").join(' ')); io.o(r.out); io.e(r.err); return r.code;
};

/* ---------- Go templates for --format ---------- */
const gv = v => Array.isArray(v) ? '[' + v.map(gv).join(' ') + ']' : v && typeof v === 'object' ? 'map[' + Object.entries(v).map(([k, x]) => k + ':' + gv(x)).join(' ') + ']' : v == null ? '<no value>' : String(v);
const tpl = (t, obj) => { const ev = ex => { ex = ex.trim(); let m; if ((m = /^json\s+(.*)$/.exec(ex))) return { raw: JSON.stringify(ev(m[1])) }; if ((m = /^index\s+(\S+)\s+(\S+)$/.exec(ex))) { const b = ev(m[1]); const k = m[2].replace(/^"|"$/g, ''); return b == null ? null : b[/^\d+$/.test(k) ? +k : k]; } if (ex === '.') return obj; if (ex[0] === '.') return ex.slice(1).split('.').reduce((a, k) => a == null ? undefined : a[k], obj); if (/^".*"$/.test(ex)) return ex.slice(1, -1); U('template: :1: function "' + ex.split(' ')[0] + '" not defined'); }; return t.replace(/\\t/g, '\t').replace(/\\n/g, '\n').replace(/\{\{\s*(.*?)\s*\}\}/g, (m, ex) => { const v = ev(ex); return v && v.raw != null ? v.raw : gv(v); }); };

/* ---------- inspect objects ---------- */
const cObj = (s, c) => { const code = +(/\((\d+)\)/.exec(c.st || '') || [0, 0])[1], up = c.st === 'Up', ld = (c.im.ld || (c.im.ld = Array.from({ length: 4 }, () => '/var/lib/docker/overlay2/l/' + hex(26).toUpperCase()).join(':'))), od = '/var/lib/docker/overlay2/' + (c.od || (c.od = hex(64)));
  return { Id: c.full, Created: '2026-12-22T13:58:41.512Z', Path: (c.cmdOv || c.im.tokens || ['/docker-entrypoint.sh'])[0], Args: (c.cmdOv || c.im.tokens || []).slice(1), State: { Status: up ? 'running' : /^Restarting/.test(c.st) ? 'restarting' : /^Exited/.test(c.st) ? 'exited' : 'created', Running: up, Paused: false, Restarting: /^Restarting/.test(c.st), OOMKilled: !!c.oom, Dead: false, Pid: up ? c.pid || 0 : 0, ExitCode: code, Error: '', StartedAt: '2026-12-22T13:58:42.104Z', FinishedAt: up ? '0001-01-01T00:00:00Z' : '2026-12-22T14:01:12.881Z', ...(c.hcTest ? { Health: { Status: c.health || 'starting', FailingStreak: 0 } } : {}) },
    Image: 'sha256:' + c.im.full, LogPath: '/var/lib/docker/containers/' + c.full + '/' + c.full + '-json.log', Name: '/' + c.name, RestartCount: c.rc || 0, Driver: 'overlay2', Platform: 'linux', Mounts: c.vols.map(v => { const [a, b, m] = v.split(':'); return /^[/.]/.test(a) ? { Type: 'bind', Source: a, Destination: b, Mode: m || '', RW: m !== 'ro' } : { Type: 'volume', Name: a, Source: '/var/lib/docker/volumes/' + a + '/_data', Destination: b, Driver: 'local', RW: m !== 'ro' }; }),
    HostConfig: { Privileged: false, ReadonlyRootfs: c.ro, CapAdd: null, CapDrop: c.caps.length ? c.caps : null, SecurityOpt: c.nnp ? ['no-new-privileges'] : null, Memory: c.mem || 0, MemorySwap: c.mem ? c.memswap : 0, NanoCpus: Math.round((c.cpus || 0) * 1e9), RestartPolicy: { Name: (c.restart || 'no').split(':')[0], MaximumRetryCount: +(c.restart || '').split(':')[1] || 0 }, LogConfig: { Type: 'json-file', Config: s.dkx.logOpts || {} }, NetworkMode: Object.keys(c.nets)[0] || 'bridge', PortBindings: Object.fromEntries(c.ports.map(([h, i]) => [i + '/tcp', [{ HostIp: '', HostPort: String(h) }]])) },
    GraphDriver: { Name: 'overlay2', Data: { LowerDir: od + '-init/diff:' + ld, MergedDir: od + '/merged', UpperDir: od + '/diff', WorkDir: od + '/work' } },
    Config: { Hostname: c.id, User: c.user || (c.im.user === 'root' ? '' : c.im.user) || '', Env: [...Object.entries(c.env).map(([k, v]) => k + '=' + v), 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'], Cmd: c.cmdOv || c.im.tokens || null, Image: c.image, WorkingDir: c.im.wd || '' },
    NetworkSettings: { Ports: Object.fromEntries(c.ports.map(([h, i]) => [i + '/tcp', [{ HostIp: '0.0.0.0', HostPort: String(h) }]])), Networks: Object.fromEntries(Object.entries(c.nets).map(([n, ip]) => [n, { Aliases: c.alias || null, NetworkID: (nets(s)[n] || {}).id || hex(12), Gateway: ip ? ip.replace(/\.\d+$/, '.1') : '', IPAddress: ip, IPPrefixLen: 16, MacAddress: '02:42:ac:11:00:02' }])) } };
};
const iObj = (s, I) => { const [r] = iname(I.name), reg = /^[\w-]+\.[\w.-]+\//.test(r) ? r : 'docker.io/library/' + r; return { Id: 'sha256:' + I.full, RepoTags: Object.values(s.dk.images).filter(x => x.id === I.id).map(x => x.name), RepoDigests: I.local ? [] : [r + '@' + I.digest], Created: '2026-12-08T11:20:03.441Z', Config: { User: I.user === 'root' ? '' : I.user, Env: ['PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin', ...Object.entries(I.env || {}).map(([k, v]) => k + '=' + v)], Cmd: I.tokens || null, WorkingDir: I.wd === '/' ? '' : I.wd, ExposedPorts: I.port ? { [I.port + '/tcp']: {} } : null }, Architecture: I.arch, Os: 'linux', Size: Math.round(I.bytes || 0), Repo: reg }; };

/* ---------- registry ---------- */
const regOf = n => { const r = iname(n)[0]; if (/^[\w-]+\.[\w.-]+(:\d+)?\//.test(r) || /^localhost(:\d+)?\//.test(r)) return r.split('/')[0]; return 'docker.io'; };
const push = (s, n, io, plats) => {
  const k = iname(n).join(':'), I = s.dk.images[k]; if (!I && !plats) U('An image does not exist locally with the tag: ' + n); const reg = regOf(k), [repo] = iname(k);
  io.ln('The push refers to repository [' + (reg === 'docker.io' ? 'docker.io/' + (repo.includes('/') ? repo : 'library/' + repo) : repo) + ']');
  if (reg === 'docker.io' && !repo.includes('/')) { io.ln(hex(12) + ': Preparing'); U('denied: requested access to the resource is denied'); }
  if (!s.dkx.login[reg]) { io.ln(hex(12) + ': Preparing'); U(reg === 'docker.io' ? 'denied: requested access to the resource is denied' : 'unauthorized: unauthenticated: User cannot be authenticated with the token provided.'); }
  const same = Object.entries(s.dkx.reg).find(([x, v]) => x.startsWith(repo + ':') && I && v.img && v.img.id === I.id);
  for (let i = 0; i < 5; i++) io.ln(hex(12) + ': ' + (same ? 'Layer already exists' : 'Pushed'));
  const dg = same ? same[1].digest : 'sha256:' + hex(64); s.dkx.reg[k] = { digest: dg, platforms: plats || [I.arch || 'amd64'], img: JSON.parse(JSON.stringify({ ...I, name: k })) };
  io.ln(iname(k)[1] + ': digest: ' + dg + ' size: 1782'); (s.dk.reg = s.dk.reg || []).push(k);
};

/* ---------- compose with health checks, env files and restart policies ---------- */
const envFile = (s, p) => { const f = s.node(p); const o = {}; if (f) lines(f.x).forEach(l => { const m = /^\s*([\w.]+)\s*=\s*(.*)$/.exec(l); if (m && l.trim()[0] !== '#') o[m[1]] = m[2].replace(/^["']|["']$/g, ''); }); return o; };
const composeX = function (a, io) {
  const s = this, f = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'].find(x => this.node(x)); if (!f) U('no configuration file provided: not found');
  const E = envFile(this, this.cwd + '/.env'), warn = new Set(), raw = this.read(f).replace(/\$\{(\w+)(?::?-([^}]*))?\}/g, (m, k, d) => { if (k in E) return E[k]; if (d != null) return d; warn.add(k); return ''; });
  warn.forEach(k => io.e('WARN[0000] The "' + k + '" variable is not set. Defaulting to a blank string.\n'));
  let y; try { y = L.yaml(raw); } catch (e) { U('yaml: ' + e); } const S = y.services || U('services must be defined'), pr = this.cwd.split('/').pop(), nm = k => pr + '-' + k + '-1', net = pr + '_default', V = this.dk;
  const c = a.find(x => x[0] !== '-'), rest = a.slice(a.indexOf(c) + 1), mine = () => V.ctr.filter(k => k.proj === pr);
  const deps = k => { const d = S[k].depends_on; return Array.isArray(d) ? d.map(n => [n, 'service_started']) : Object.entries(d || {}).map(([n, v]) => [n, (v && v.condition) || 'service_started']); };
  if (c === 'up') {
    if (!nets(this)[net]) { addNet(this, net); io.ln(' Network ' + net + '  Created'); }
    for (const v in y.volumes || {}) if (!V.vols.includes(pr + '_' + v)) { V.vols.push(pr + '_' + v); io.ln(' Volume "' + pr + '_' + v + '"  Created'); }
    const order = [], add = k => { if (order.includes(k)) return; if (!S[k]) U('service "' + k + '" depends on undefined service "' + k + '": invalid compose project'); deps(k).forEach(([n]) => add(n)); order.push(k); }; Object.keys(S).forEach(add);
    for (const k of order) {
      const sv = S[k]; if (!sv.image && !sv.build) U('service "' + k + '" has neither an image nor a build context specified: invalid compose project');
      for (const [n, cond] of deps(k)) { const dc = V.ctr.find(x => x.name === nm(n)); if (cond === 'service_healthy') { if (!dc || !dc.hcTest) U('dependency failed to start: container ' + nm(n) + ' has no healthcheck configured'); io.ln(' Container ' + nm(n) + '  Waiting'); if (dc.st === 'Up') { dc.ready = true; dc.health = 'healthy'; if (dc.im.svc === 'postgres') dc.logs = dc.logs.replace('database system is starting up', 'database system is ready to accept connections'); } io.ln(' Container ' + nm(n) + '  ' + (dc.health === 'healthy' ? 'Healthy' : 'Error')); if (dc.health !== 'healthy') U('dependency failed to start: container ' + nm(n) + ' is unhealthy'); } }
      const env = {}; if (Array.isArray(sv.environment)) sv.environment.forEach(e => env[e.split('=')[0]] = e.slice(e.indexOf('=') + 1)); else for (const [x, v] of Object.entries(sv.environment || {})) env[x] = v == null ? '' : String(v);
      if (sv.env_file) [].concat(sv.env_file).forEach(p => Object.assign(env, envFile(this, this.abs(p))));
      const hc = sv.healthcheck && sv.healthcheck.test ? [].concat(sv.healthcheck.test).join(' ') : null, vols = (sv.volumes || []).map(v => /^[/.]/.test(v) ? v : pr + '_' + v);
      const old = V.ctr.find(x => x.name === nm(k)), sig = JSON.stringify([sv.image, env, sv.ports, hc, sv.restart, vols]);
      if (old && old.sig === sig && old.st === 'Up') { io.ln(' Container ' + nm(k) + '  Running'); continue; }
      if (old) { K.halt(this, old); V.ctr.splice(V.ctr.indexOf(old), 1); }
      const I = sv.build ? L.dkxBuild(this, this.abs(typeof sv.build === 'string' ? sv.build : sv.build.context || '.'), pr + '-' + k, {}, io).im : this.dk.images[iname(sv.image).join(':')] || pullImg(this, sv.image, io, true);
      const q = mkC(this, I, { name: nm(k), ports: sv.ports || [], env, vols, proj: pr, net, alias: [k], restart: sv.restart, hc, mem: bytes(sv.mem_limit) }); q.sig = sig; q.svc = k;
      boot(this, q, io); io.ln(' Container ' + q.name + '  ' + (old ? 'Recreated' : 'Created')); io.ln(' Container ' + q.name + '  Started');
    }
    return;
  }
  if (c === 'down') { mine().forEach(k => { K.halt(this, k); V.ctr.splice(V.ctr.indexOf(k), 1); io.ln(' Container ' + k.name + '  Removed'); }); if (nets(this)[net]) { delete nets(this)[net]; io.ln(' Network ' + net + '  Removed'); } if (a.includes('-v') || a.includes('--volumes')) V.vols = V.vols.filter(v => { if (v.startsWith(pr + '_')) { io.ln(' Volume ' + v + '  Removed'); delete this.dkx.vf[v]; return false; } return true; }); return; }
  if (c === 'ps') { table(io, [['NAME', 'IMAGE', 'SERVICE', 'STATUS', 'PORTS'], ...mine().filter(k => k.st === 'Up' || a.includes('-a') || a.includes('--all')).map(k => [k.name, k.image, k.svc || '', status(k), k.st === 'Up' ? k.ports.map(p => '0.0.0.0:' + p[0] + '->' + p[1] + '/tcp').join(', ') : ''])]); return; }
  if (c === 'logs') { const want = rest.filter(x => x[0] !== '-'); mine().filter(k => !want.length || want.includes(k.svc)).forEach(k => lines(k.logs || '').forEach(l => io.ln(pad(k.svc + '-1', 9) + '| ' + l))); if (a.includes('-f') && io.tty) io.ln('(practice: -f would keep following new lines; press Ctrl+C to stop)'); return; }
  if (c === 'exec') { const fl = rest.filter((x, i) => x[0] === '-' && i < rest.findIndex(y => y[0] !== '-')), r2 = rest.slice(fl.length), k = mine().find(x => x.svc === r2[0]); if (!k) U('service "' + (r2[0] || '') + '" is not running'); return C.docker.call(this, ['exec', ...fl, k.name, ...r2.slice(1)], io); }
  if (c === 'config') { io.o(raw); return; }
  if (c === 'restart' || c === 'stop' || c === 'start') { mine().filter(k => !rest.length || rest.includes(k.svc)).forEach(k => { if (c === 'stop') K.halt(this, k, 'Exited (0)'); else boot(this, k, io); io.ln(' Container ' + k.name + '  ' + (c === 'stop' ? 'Stopped' : 'Started')); }); return; }
  U('practice: try docker compose up -d, ps, logs, exec, down');
};

/* ---------- time passes between commands ---------- */
const tick = s => { for (const c of s.dk.ctr) {
  if (c.im.svc === 'postgres' && c.st === 'Up' && !c.ready) { c.ready = true; if (c.hcTest) c.health = 'healthy'; c.logs = c.logs.replace('database system is starting up', 'database system is ready to accept connections'); }
  if (c.im.leak && c.st === 'Up' && c.mem && c.mem < 400 * 1048576 && !c.cycled && /^on-failure|always|unless/.test(c.restart || '')) { c.cycled = true; c.rc = 3; for (let i = 0; i < 3; i++) s.kmsg.push('Memory cgroup out of memory: Killed process ' + (c.pid - 3 + i) + ' (leaky) total-vm:812440kB, anon-rss:261244kB, file-rss:0kB, shmem-rss:0kB, UID:0 pgtables:612kB oom_score_adj:0'); }
  if (c.dying) { c.dying = false; K.halt(s, c, 'Exited (137)'); c.oom = true; s.kmsg.push('Memory cgroup out of memory: Killed process ' + c.pid + ' (' + c.cmdline.split(' ')[0].split('/').pop() + ') total-vm:812440kB, anon-rss:261244kB, file-rss:0kB, shmem-rss:0kB, UID:0 pgtables:612kB oom_score_adj:0'); c.logs += '\nworker: processed 18211 jobs, cache size 251 MB'; if (/^on-failure/.test(c.restart) || /always|unless/.test(c.restart)) { c.rc = 3; boot(s, c); c.logs0 = c.logs; } }
} };
wrapC('dmesg', function (a, io, o) { if (this.dkx) tick(this); return o.call(this, a, io); });

/* ---------- docker itself ---------- */
const PRUNE_WARN = { container: 'WARNING! This will remove all stopped containers.', image: 'WARNING! This will remove all dangling images.', imageA: 'WARNING! This will remove all images without at least one container associated to them.', builder: 'WARNING! This will remove all dangling build cache.', system: 'WARNING! This will remove:\n  - all stopped containers\n  - all networks not used by at least one container\n  - all dangling images\n  - unused build cache' };
const confirm = (a, io, w) => { if (a.includes('-f') || a.includes('--force') || a.some(x => /^-\w*f\w*$/.test(x))) return true; io.ln(w + '\nAre you sure you want to continue? [y/N] '); io.ln('(practice: there is no keyboard prompt here. Add -f to confirm.)'); return false; };
const dockerX = function (a, io, orig) {
  const s = this, V = s.dk, X = s.dkx; tick(s);
  const findC = n => K.find(s, n), findI = n => { const k = iname(n || '').join(':'); return V.images[k] || Object.values(V.images).find(i => i.id.startsWith(n) && n.length > 3) || U('Error: No such image: ' + n); };
  let [c, ...z] = a;
  if (c === 'container') { const m = { ls: 'ps', list: 'ps', inspect: 'inspect', prune: 'cprune', rm: 'rm', logs: 'logs', start: 'start', stop: 'stop', restart: 'restart', run: 'run', exec: 'exec', kill: 'kill', update: 'update', port: 'port', stats: 'stats' }; c = m[z[0]] || z[0]; z = z.slice(1); }
  else if (c === 'image') { const m = { ls: 'images', list: 'images', inspect: 'iinspect', history: 'history', rm: 'rmi', prune: 'iprune', tag: 'tag', pull: 'pull', push: 'push', build: 'build' }; c = m[z[0]] || z[0]; z = z.slice(1); }
  else if (c === 'builder' && z[0] === 'prune') { c = 'bprune'; z = z.slice(1); }
  else if (c === 'system') { c = z[0] === 'df' ? 'sysdf' : z[0] === 'prune' ? 'sprune' : z[0] === 'info' ? 'info' : z[0]; z = z.slice(1); }
  else if (c === 'buildx') { if (z[0] === 'build') { c = 'build'; z = ['--buildx', ...z.slice(1)]; } else if (z[0] === 'imagetools' && z[1] === 'inspect') { c = 'imagetools'; z = z.slice(2); } else if (z[0] === 'ls') { return io.ln('NAME/NODE     DRIVER/ENDPOINT   STATUS    BUILDKIT   PLATFORMS\ndefault*      docker\n \\_ default    \\_ default       running   v0.15.2    linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386'); } else U('practice: try docker buildx build or docker buildx imagetools inspect'); }
  else if (c === 'scout') { if (z[0] !== 'cves') U('practice: try docker scout cves IMAGE'); return scan.call(this, findI(z.filter(x => x[0] !== '-')[1]), io, 'scout'); }
  const fl = (name, has) => { const i = z.findIndex(x => x === name || x.startsWith(name + '=')); if (i < 0) return null; if (!has) { z.splice(i, 1); return true; } const v = z[i].includes('=') && z[i].startsWith(name + '=') ? z[i].slice(name.length + 1) : z[i + 1]; z.splice(i, z[i].includes('=') && z[i].startsWith(name + '=') ? 1 : 2); return v; };
  switch (c) {
    case 'version': io.ln('Client: Docker Engine - Community\n Version:           ' + VER + '\n API version:       1.46\n Go version:        go1.21.12\n OS/Arch:           linux/amd64\n\nServer: Docker Engine - Community\n Engine:\n  Version:          ' + VER + '\n  API version:      1.46 (minimum version 1.24)\n  OS/Arch:          linux/amd64\n containerd:\n  Version:          1.7.19\n runc:\n  Version:          1.1.13\n docker-init:\n  Version:          0.19.0'); return;
    case 'info': io.ln('Client: Docker Engine - Community\n Version:    ' + VER + '\n\nServer:\n Containers: ' + V.ctr.length + '\n  Running: ' + V.ctr.filter(k => k.st === 'Up').length + '\n Images: ' + Object.keys(V.images).length + '\n Server Version: ' + VER + '\n Storage Driver: overlay2\n Logging Driver: json-file\n Cgroup Driver: systemd\n Cgroup Version: 2\n Runtimes: io.containerd.runc.v2 runc\n Kernel Version: 6.8.0-45-generic\n Operating System: Ubuntu 24.04.1 LTS\n OSType: linux\n Architecture: x86_64\n CPUs: 4\n Total Memory: 15.62GiB\n Docker Root Dir: /var/lib/docker'); return;
    case 'pull': { const n = z.filter(x => x[0] !== '-')[0] || U('"docker pull" requires exactly 1 argument.'); const k = iname(n).join(':'); if (V.images[k] && X.reg[k] && X.reg[k].digest !== V.images[k].digest) delete V.images[k]; if (V.images[k]) { io.ln(iname(k)[1] + ': Pulling from ' + iname(k)[0] + '\nDigest: ' + V.images[k].digest + '\nStatus: Image is up to date for ' + k + '\n' + k); return; } pullImg(s, n, io); return; }
    case 'images': { const fmt = fl('--format', true), dig = fl('--digests'), want = z.find(x => x[0] !== '-'); const I = Object.values(V.images).filter(i => !want || iname(i.name)[0] === want || i.name === iname(want).join(':')).reverse(); if (z.includes('-q')) return I.forEach(i => io.ln(i.id)); if (fmt) return I.forEach(i => io.ln(tpl(fmt.replace(/^table\s+/, ''), { Repository: iname(i.name)[0], Tag: iname(i.name)[1], ID: i.id, Size: i.size, CreatedSince: i.created, Digest: i.digest }))); table(io, [['REPOSITORY', 'TAG', ...(dig ? ['DIGEST'] : []), 'IMAGE ID', 'CREATED', 'SIZE'], ...I.map(i => [...iname(i.name), ...(dig ? [i.local ? '<none>' : i.digest] : []), i.id, i.created, i.size])]); return; }
    case 'history': { const nt = fl('--no-trunc'), q = fl('-q'), I = findI(z[0]); table(io, [['IMAGE', 'CREATED', 'CREATED BY', 'SIZE', 'COMMENT'], ...I.hist.map((h, i) => [i ? '<missing>' : I.id, i < I.hist.length - 2 ? I.created : '2 weeks ago', nt ? h[0] : h[0].length > 45 ? h[0].slice(0, 44) + '…' : h[0], sz(h[1] || 0), /buildkit/.test(h[0]) ? 'buildkit.dockerfile.v0' : ''])]); void q; return; }
    case 'iinspect': case 'inspect': { const fmt = fl('-f', true) || fl('--format', true), tp = fl('--type', true), n = z[0] || U('"docker inspect" requires at least 1 argument.'); const k = c === 'iinspect' || tp === 'image' ? null : V.ctr.find(x => x.name === n) || V.ctr.find(x => x.id.startsWith(n) && n.length > 1); const o = k ? cObj(s, k) : iObj(s, findI(n)); io.ln(fmt ? tpl(fmt, o) : JSON.stringify([o], null, 4)); return; }
    case 'tag': { const I = findI(z[0]), n = iname(z[1] || U('"docker tag" requires exactly 2 arguments.')).join(':'); V.images[n] = { ...I, name: n }; return; }
    case 'rmi': { const force = fl('-f') || fl('--force'); for (const n of z) { const k = iname(n).join(':'), I = V.images[k] || Object.values(V.images).find(i => i.id.startsWith(n) && n.length > 3); if (!I) U('Error response from daemon: No such image: ' + n); const user = V.ctr.find(q => q.image === I.name); if (user && !force) U('Error response from daemon: conflict: unable to remove repository reference "' + n + '" (must force) - container ' + user.id + ' is using its referenced image ' + I.id); delete V.images[I.name]; io.ln('Untagged: ' + I.name); if (!I.local) io.ln('Untagged: ' + iname(I.name)[0] + '@' + I.digest); if (!Object.values(V.images).some(x => x.id === I.id)) { io.ln('Deleted: sha256:' + I.full); for (let i = 0; i < 3; i++) io.ln('Deleted: sha256:' + hex(64)); dropFiles(s, I); } } return; }
    case 'login': { const u = fl('-u', true) || fl('--username', true), p = fl('-p', true) || fl('--password', true), stdin = fl('--password-stdin'), reg = z[0] || 'docker.io'; if (!u) U('Error: Cannot perform an interactive login from a non TTY device'); if (stdin && !(io.in && io.in.s && io.in.s.trim())) U('Error: Password Required'); if (!stdin && !p) U('Error: Cannot perform an interactive login from a non TTY device'); if (p) io.e('WARNING! Using --password via the CLI is insecure. Use --password-stdin.\n'); X.login[reg] = { user: u, stdin: !!stdin }; io.ln('WARNING! Your password will be stored unencrypted in /home/you/.docker/config.json.\nConfigure a credential helper to remove this warning. See\nhttps://docs.docker.com/engine/reference/commandline/login/#credential-stores\n\nLogin Succeeded'); return; }
    case 'logout': { delete X.login[z[0] || 'docker.io']; io.ln('Removing login credentials for ' + (z[0] || 'https://index.docker.io/v1/')); return; }
    case 'push': { const all = fl('--all-tags') || fl('-a'), n = z[0] || U('"docker push" requires exactly 1 argument.'); if (all) { const tags = Object.keys(V.images).filter(k => iname(k)[0] === n); if (!tags.length) U('An image does not exist locally with the tag: ' + n); tags.forEach(t => push(s, t, io)); } else push(s, n, io); return; }
    case 'imagetools': { const n = z[0] || U('requires 1 argument'), R = X.reg[iname(n).join(':')]; if (!R) U('ERROR: ' + n + ': not found'); const multi = R.platforms.length > 1; io.ln('Name:      ' + iname(n).join(':') + '\nMediaType: application/vnd.' + (multi ? 'oci.image.index' : 'docker.distribution.manifest') + '.v' + (multi ? '1' : '2') + '+json\nDigest:    ' + R.digest); if (multi) { io.ln('\nManifests:'); R.platforms.forEach((p, i) => io.ln('  Name:        ' + iname(n).join(':') + '@sha256:' + h32(p + R.digest).repeat(8).slice(0, 64) + '\n  MediaType:   application/vnd.oci.image.manifest.v1+json\n  Platform:    linux/' + p + (i < R.platforms.length - 1 ? '\n' : ''))); } return; }
    case 'build': {
      const bx = fl('--buildx'), t = fl('-t', true) || fl('--tag', true), f = fl('-f', true) || fl('--file', true), pl = fl('--platform', true), pu = fl('--push'), ld = fl('--load'), args = {}; let v; while ((v = fl('--build-arg', true)) != null) { const [k2, ...r] = v.split('='); args[k2] = r.length ? r.join('=') : (s.vars[k2] || ''); } while (fl('--secret', true) != null); fl('--no-cache') && X.cache.clear(); fl('--progress', true); fl('-q');
      const ctx = z.find(x => x[0] !== '-'); if (!ctx) U('ERROR: "docker ' + (bx ? 'buildx ' : '') + 'build" requires exactly 1 argument.\nUsage:  docker ' + (bx ? 'buildx ' : '') + 'build [OPTIONS] PATH | URL | -');
      const plats = pl ? pl.split(',').map(p => p.replace(/^linux\//, '')) : null; if (plats && plats.length > 1 && !pu) U('ERROR: docker exporter does not currently support exporting manifest lists');
      if (!t) io.e('(practice: no -t given, so the image has no name; add -t name:tag)\n');
      const r = L.dkxBuild(s, s.abs(ctx), t || '<none>:<none>', { file: f, args, arch: plats ? plats[0] : 'amd64' }, io);
      if (plats && plats.length > 1) r.log.splice(4, 0, ...plats.map(p => (' => [linux/' + p + ' internal] load metadata for ' + hubName(r.from)).padEnd(58) + ' 0.9s'));
      r.log.forEach(l => io.ln(l));
      if (pu) { if (!t) U('ERROR: tag is needed when pushing to registry'); delete V.images[r.im.name]; const tmp = { ...r.im, arch: 'amd64' }; V.images[r.im.name] = tmp; io.ln(' => pushing layers'.padEnd(58) + '2.1s\n => pushing manifest for ' + r.im.name + (plats && plats.length > 1 ? '@sha256:' + hex(64) : '')); push(s, r.im.name, { ln() { }, e() { } }, plats || ['amd64']); if (bx && !ld) delete V.images[r.im.name]; }
      return;
    }
    case 'run': {
      const o = { env: {}, ports: [], vols: [], caps: [], tmpfs: [] }; let d = false, rm = false, i = 0, plat = null;
      for (; i < z.length && z[i][0] === '-'; i++) { const x = z[i], nx = () => x.includes('=') && x.startsWith('--') ? x.slice(x.indexOf('=') + 1) : z[++i];
        if (x === '-d' || x === '--detach') d = true; else if (/^-[itd]+$/.test(x)) { if (x.includes('d')) d = true; } else if (x === '--rm') rm = true;
        else if (x === '-p' || x.startsWith('--publish')) o.ports.push(nx()); else if (/^-p\d/.test(x)) o.ports.push(x.slice(2));
        else if (x === '-e' || x === '--env' || x.startsWith('--env=')) { const v = nx() || ''; o.env[v.split('=')[0]] = v.includes('=') ? v.slice(v.indexOf('=') + 1) : (s.vars[v] || ''); }
        else if (x.startsWith('--env-file')) { const p = nx(), f = s.node(s.abs(p)); if (!f) U('docker: open ' + p + ': no such file or directory.'); if (!s.can(f, 4)) U('docker: open ' + p + ': permission denied.'); Object.assign(o.env, envFile(s, s.abs(p))); }
        else if (x.startsWith('--name')) o.name = nx(); else if (x === '-v' || x.startsWith('--volume')) o.vols.push(nx()); else if (x.startsWith('--network') || x.startsWith('--net')) o.net = nx();
        else if (x === '-m' || x.startsWith('--memory-swap')) { if (x.startsWith('--memory-swap')) o.memswap = bytes(nx()); else o.mem = bytes(nx()); } else if (x.startsWith('--memory')) o.mem = bytes(nx());
        else if (x.startsWith('--cpus')) o.cpus = +nx(); else if (x.startsWith('--restart')) o.restart = nx(); else if (x === '--read-only') o.ro = true;
        else if (x.startsWith('--cap-drop')) o.caps.push(nx()); else if (x.startsWith('--cap-add')) nx(); else if (x.startsWith('--security-opt')) { const v = nx(); if (/no-new-privileges/.test(v)) o.nnp = true; }
        else if (x === '-u' || x.startsWith('--user')) o.user = nx(); else if (x.startsWith('--platform')) plat = nx(); else if (x.startsWith('--tmpfs')) o.tmpfs.push(nx().split(':')[0]); else if (x === '-w' || x.startsWith('--workdir') || x.startsWith('--entrypoint') || x.startsWith('--hostname') || x.startsWith('--log-opt')) nx();
        else U('unknown flag: ' + x + "\nSee 'docker run --help'."); }
      const im = z[i] || U('"docker run" requires at least 1 argument.'); if (o.ports.some(p => !/^\d+:\d+$/.test(p || ''))) U('docker: invalid publish opts format, use -p HOST:CONTAINER, for example -p 8080:80');
      const k = iname(im).join(':'); let I = V.images[k]; if (!I) I = pullImg(s, im, { ...io, dkRun: true });
      if (I.arch && I.arch !== 'amd64' && !plat) io.e("WARNING: The requested image's platform (linux/" + I.arch + ") does not match the detected host platform (linux/amd64/v3) and no specific platform was requested\n");
      o.cmd = z.slice(i + 1); if (!o.cmd.length) delete o.cmd; if (o.mem && o.memswap == null) o.memswap = o.mem * 2;
      if (o.net && !nets(s)[o.net]) U('docker: Error response from daemon: network ' + o.net + ' not found.');
      const q = mkC(s, I, o); try { boot(s, q, io); } catch (e) { q.st = 'Created'; throw 'docker: Error response from daemon: ' + String(e).replace(/^Error response from daemon: /, ''); }
      if (d) io.ln(q.full); else if (q.ran) { io.o(q.ran.out); io.e(q.ran.err); } else if (q.logs) io.ln(q.logs);
      if (!d && q.st === 'Up' && !q.ran) io.ln('(Without -d it would now hold your terminal. Practice mode leaves it running.)');
      if (rm && q.st !== 'Up') { V.ctr.splice(V.ctr.indexOf(q), 1); }
      if (!d && /^Exited \(([1-9]\d*)\)/.test(q.st)) return +/\((\d+)\)/.exec(q.st)[1]; return;
    }
    case 'ps': {
      const all = z.some(x => /^-\w*a/.test(x) || x === '--all'), q = z.some(x => /^-\w*q/.test(x)), F2 = []; let v; while ((v = fl('--filter', true) ?? fl('-f', true)) != null) F2.push(v.split('=')); const fmt = fl('--format', true);
      const keep = k => (all || k.st === 'Up' || F2.some(([a2]) => a2 === 'status')) && F2.every(([a2, b2]) => a2 === 'status' ? (b2 === 'running' ? k.st === 'Up' : b2 === 'exited' ? /^Exited/.test(k.st) : b2 === 'restarting' ? /^Restarting/.test(k.st) : b2 === 'created' ? k.st === 'Created' : false) : a2 === 'name' ? k.name.includes(b2) : a2 === 'ancestor' ? k.image === iname(b2).join(':') : true);
      const K2 = V.ctr.filter(keep).slice().reverse(), ports = k => k.st === 'Up' ? k.ports.map(p => '0.0.0.0:' + p[0] + '->' + p[1] + '/tcp').join(', ') : '';
      if (q) return K2.forEach(k => io.ln(k.id)); if (fmt) { const f2 = fmt.replace(/^table\s+/, ''); if (/^table\s/.test(fmt)) io.ln(tpl(f2, { Names: 'NAMES', Status: 'STATUS', Image: 'IMAGE', ID: 'CONTAINER ID', Ports: 'PORTS', State: 'STATE' })); return K2.forEach(k => io.ln(tpl(f2, { Names: k.name, Status: status(k), Image: k.image, ID: k.id, Ports: ports(k), State: k.st === 'Up' ? 'running' : 'exited', Command: '"' + (k.cmdline || '').slice(0, 20) + '"' }))); }
      table(io, [['CONTAINER ID', 'IMAGE', 'COMMAND', 'CREATED', 'STATUS', 'PORTS', 'NAMES'], ...K2.map(k => [k.id, k.image, '"' + ((k.cmdOv || []).join(' ') || k.cmdline || (k.im.tokens || []).join(' ') || '/docker-entrypoint…').slice(0, 20) + '"', k.created || 'About a minute ago', status(k), ports(k), k.name])]); return;
    }
    case 'logs': { const tl = fl('--tail', true) ?? fl('-n', true); fl('-f'); fl('--follow'); fl('-t'); const k = findC(z[0] || ''); let L2 = lines(k.logs || ''); if (tl != null && tl !== 'all') L2 = L2.slice(-+tl); L2.forEach(l => io.ln(l)); return; }
    case 'start': case 'restart': { for (const n of z.filter(x => x[0] !== '-')) { const k = findC(n); if (c === 'start' && k.st === 'Up') { io.ln(n); continue; } boot(s, k, io); io.ln(n); } return; }
    case 'stop': case 'kill': { for (const n of z.filter(x => x[0] !== '-')) { const k = findC(n); K.halt(s, k, c === 'stop' ? (k.im.leak ? 'Exited (143)' : 'Exited (0)') : 'Exited (137)'); k.ago = 'Less than a second'; io.ln(n); } return; }
    case 'rm': { const f = fl('-f') || fl('--force'); fl('-v'); for (const n of z) { const k = findC(n); if ((k.st === 'Up' || /^Restarting/.test(k.st)) && !f) U('Error response from daemon: cannot remove container "/' + k.name + '": container is ' + (k.st === 'Up' ? 'running' : 'restarting') + ': stop the container before removing or force remove'); K.halt(s, k); V.ctr.splice(V.ctr.indexOf(k), 1); io.ln(n); } return; }
    case 'cprune': { if (!confirm(z, io, PRUNE_WARN.container)) return; const gone = V.ctr.filter(k => k.st !== 'Up'); V.ctr = V.ctr.filter(k => k.st === 'Up'); io.ln('Deleted Containers:\n' + gone.map(k => k.full).join('\n') + '\n\nTotal reclaimed space: ' + sz(gone.length * 4100)); return; }
    case 'iprune': { const all = fl('-a') || fl('--all') || z.some(x => /^-\w*a/.test(x)); if (!confirm(z, io, all ? PRUNE_WARN.imageA : PRUNE_WARN.image)) return; const used = new Set(V.ctr.map(k => k.image)); const gone = Object.values(V.images).filter(i => all ? !used.has(i.name) : /<none>/.test(i.name)); let b = 0; gone.forEach(i => { delete V.images[i.name]; b += i.bytes || 0; dropFiles(s, i); }); io.ln(gone.length ? 'Deleted Images:\n' + gone.map(i => 'untagged: ' + i.name + '\ndeleted: sha256:' + i.full).join('\n') + '\n\nTotal reclaimed space: ' + sz(b) : 'Total reclaimed space: 0B'); return; }
    case 'bprune': { if (!confirm(z, io, PRUNE_WARN.builder)) return; const b = X.cacheBytes; X.cache.clear(); X.cacheBytes = 0; const back = writeRoot(s); try { const n = s.node('/var/lib/docker/buildkit'); if (n) n.c = {}; } finally { back(); } io.ln('ID\t\t\t\t\t\tRECLAIMABLE\tSIZE\t\tLAST ACCESSED\n' + hex(25) + '\ttrue\t\t' + sz(b) + '\t\t2 weeks ago\nTotal:\t' + sz(b)); return; }
    case 'sprune': { const all = z.some(x => /^-\w*a/.test(x) || x === '--all'), vol = z.includes('--volumes'); if (!confirm(z, io, PRUNE_WARN.system + (vol ? '\n  - all anonymous volumes not used by at least one container' : ''))) return; C.docker.call(s, ['container', 'prune', '-f'], { ln() { }, o() { }, e() { } }); C.docker.call(s, ['image', 'prune', '-f', ...(all ? ['-a'] : [])], io); C.docker.call(s, ['builder', 'prune', '-f'], io); return; }
    case 'sysdf': { const I = Object.values(V.images), used = new Set(V.ctr.map(k => k.image)), ib = I.reduce((a2, i) => a2 + (i.bytes || 0), 0), rb = I.filter(i => !used.has(i.name)).reduce((a2, i) => a2 + (i.bytes || 0), 0), vb = (X.volBytes || 0); table(io, [['TYPE', 'TOTAL', 'ACTIVE', 'SIZE', 'RECLAIMABLE'], ['Images', I.length, used.size, sz(ib), sz(rb) + ' (' + (ib ? Math.round(rb / ib * 100) : 0) + '%)'], ['Containers', V.ctr.length, V.ctr.filter(k => k.st === 'Up').length, sz(V.ctr.length * 4100), sz(V.ctr.filter(k => k.st !== 'Up').length * 4100) + ' (0%)'], ['Local Volumes', V.vols.length, V.vols.length, sz(vb), '0B (0%)'], ['Build Cache', X.cache.size, 0, sz(X.cacheBytes), sz(X.cacheBytes)]]); return; }
    case 'exec': {
      const fl2 = []; let j = 0, user = null; const env = {}; for (; j < z.length && z[j][0] === '-'; j++) { if (z[j] === '-u' || z[j] === '--user') user = z[++j]; else if (z[j] === '-e' || z[j] === '--env') { const v = z[++j]; env[v.split('=')[0]] = v.slice(v.indexOf('=') + 1); } else if (z[j] === '-w' || z[j] === '--workdir') j++; else fl2.push(z[j]); }
      const k = findC(z[j] || U('"docker exec" requires at least 2 arguments.')), cm = z.slice(j + 1);
      if (/^Restarting/.test(k.st)) U('Error response from daemon: Container ' + k.full + ' is restarting, wait until the container is running');
      if (k.st !== 'Up') U('Error response from daemon: container ' + k.full + ' is not running');
      if (!cm.length) U('"docker exec" requires at least 2 arguments.');
      if (k.im.base && k.im.base.shell === false && !(cm[0] in (k.im.files || {}))) { io.e('OCI runtime exec failed: exec failed: unable to start container process: exec: "' + cm[0] + '": executable file not found in $PATH: unknown\n'); return 126; }
      if (/^(ba)?sh$/.test(cm[0]) && cm.length === 1) { io.ln('(You would now be inside ' + k.name + '. Practice mode runs one command at a time, for example: docker exec ' + k.name + ' ls)'); k.execd = true; return; }
      const w = cshell(s, k); if (user) w.user = user; Object.assign(w.vars, env); const r = w.run(cm.map(q => "'" + q.replace(/'/g, "'\\''") + "'").join(' ')); sync(s, k, w); io.o(r.out); io.e(r.err); k.execd = true; return r.code;
    }
    case 'port': { const k = findC(z[0] || ''); k.ports.forEach(([h, i]) => io.ln(i + '/tcp -> 0.0.0.0:' + h + '\n' + i + '/tcp -> [::]:' + h)); return; }
    case 'stats': { fl('--no-stream'); fl('-a'); const fmt = fl('--format', true), want = z.filter(x => x[0] !== '-'), K2 = V.ctr.filter(k => k.st === 'Up' && (!want.length || want.includes(k.name))); const row = k => { const lim = k.mem || 16772767744, use = k.im.leak ? 263402291 : k.im.svc === 'postgres' ? 41943040 : 7340032; return [k.id, k.name, (k.im.leak ? 49.82 : 0.01).toFixed(2) + '%', mib(use) + ' / ' + mib(lim), (use / lim * 100).toFixed(2) + '%', '1.42kB / 0B', '0B / 0B', k.im.leak ? '9' : '3']; }; if (fmt) K2.forEach(k => { const r = row(k); io.ln(tpl(fmt.replace(/^table\s+/, ''), { Name: r[1], ID: r[0], CPUPerc: r[2], MemUsage: r[3], MemPerc: r[4], PIDs: r[7] })); }); else table(io, [['CONTAINER ID', 'NAME', 'CPU %', 'MEM USAGE / LIMIT', 'MEM %', 'NET I/O', 'BLOCK I/O', 'PIDS'], ...K2.map(row)]); K2.filter(k => k.im.leak && k.mem && k.mem < 400 * 1048576).forEach(k => { k.dying = true; }); return; }
    case 'update': { const m = fl('--memory', true) ?? fl('-m', true), ms = fl('--memory-swap', true), cp = fl('--cpus', true), rs = fl('--restart', true); for (const n of z) { const k = findC(n); if (m != null) { const nb = bytes(m), nsw = ms != null ? (ms === '-1' ? -1 : bytes(ms)) : k.memswap; if (nsw !== -1 && nsw != null && nb > nsw) U('Error response from daemon: Cannot update container ' + k.full + ': Memory limit should be smaller than already set memoryswap limit, update the memoryswap at the same time'); k.mem = nb; k.memswap = nsw; if (k.st === 'Up') swrite(s, cg(k) + '/memory.max', nb + '\n'); if (k.im.leak && nb >= 600 * 1048576) { k.dying = false; k.healthyLeak = true; } } else if (ms != null) k.memswap = bytes(ms); if (cp != null) k.cpus = +cp; if (rs != null) k.restart = rs; io.ln(n); } return; }
    case 'volume': { const sub = z[0]; if (sub === 'ls') { table(io, [['DRIVER', 'VOLUME NAME'], ...V.vols.map(v => ['local', v])]); return; } if (sub === 'create') { const n = z[1] || hex(64); if (!V.vols.includes(n)) V.vols.push(n); io.ln(n); return; } if (sub === 'inspect') { io.ln(JSON.stringify(z.slice(1).map(n => { if (!V.vols.includes(n)) U('Error response from daemon: get ' + n + ': no such volume'); return { CreatedAt: '2026-12-22T13:55:02Z', Driver: 'local', Labels: null, Mountpoint: '/var/lib/docker/volumes/' + n + '/_data', Name: n, Options: null, Scope: 'local' }; }), null, 4)); return; } if (sub === 'rm') { for (const n of z.slice(1).filter(x => x[0] !== '-')) { const u = V.ctr.find(k => k.vols.some(v => v.split(':')[0] === n)); if (u) U('Error response from daemon: remove ' + n + ': volume is in use - [' + u.full + ']'); V.vols = V.vols.filter(v => v !== n); delete X.vf[n]; io.ln(n); } return; } if (sub === 'prune') { if (!confirm(z, io, 'WARNING! This will remove anonymous local volumes not used by at least one container.')) return; io.ln('Total reclaimed space: 0B'); return; } U('practice: try docker volume ls, create, inspect, rm'); return; }
    case 'network': { const sub = z[0]; if (sub === 'ls') { table(io, [['NETWORK ID', 'NAME', 'DRIVER', 'SCOPE'], ...Object.entries(nets(s)).map(([n, v]) => [(v.id || (v.id = hex(12))), n, n === 'host' ? 'host' : n === 'none' ? 'null' : 'bridge', 'local'])]); return; } if (sub === 'create') { const n = z.filter(x => x[0] !== '-')[1] || U('"docker network create" requires exactly 1 argument.'); if (nets(s)[n]) U('Error response from daemon: network with name ' + n + ' already exists'); io.ln(addNet(s, n).id + hex(52)); return; } if (sub === 'connect' || sub === 'disconnect') { const [, n, cn] = z; if (!nets(s)[n]) U('Error response from daemon: network ' + n + ' not found'); const k = findC(cn || ''); if (sub === 'connect') { if (n in k.nets) U('Error response from daemon: endpoint with name ' + k.name + ' already exists in network ' + n); joinNet(s, k, n); } else delete k.nets[n]; return; } if (sub === 'inspect') { const n = z[1], N = nets(s)[n] || U('Error response from daemon: network ' + n + ' not found'); const members = V.ctr.filter(k => n in k.nets); io.ln(JSON.stringify([{ Name: n, Id: N.id, Driver: n === 'host' ? 'host' : 'bridge', IPAM: { Config: N.sub ? [{ Subnet: N.sub + '.0/16', Gateway: N.sub + '.1' }] : [] }, Containers: Object.fromEntries(members.map(k => [k.full, { Name: k.name, IPv4Address: k.nets[n] + '/16' }])) }], null, 4)); return; } if (sub === 'rm') { for (const n of z.slice(1)) { if (V.ctr.some(k => n in k.nets)) U('Error response from daemon: error while removing network: network ' + n + ' id ' + nets(s)[n].id + ' has active endpoints'); delete nets(s)[n]; io.ln(n); } return; } U('practice: try docker network ls, create, connect, inspect, rm'); return; }
    case 'compose': return composeX.call(s, z, io);
    default: return orig.call(s, a, io);
  }
};
const dropFiles = (s, I) => { if (!I.dir) return; const back = writeRoot(s); try { const p = I.dir, d = p.slice(0, p.lastIndexOf('/')), n = s.node(d); if (n && n.c) delete n.c[p.slice(p.lastIndexOf('/') + 1)]; } finally { back(); } };
function scan(I, io, tool) {
  const v = (I.base && I.base.cves) || CVE_NEW, tot = v.C + v.H + v.M + v.L, os = I.base && I.base.distro === 'alpine' ? 'alpine 3.20.3' : 'debian ' + ((I.base && I.base.ver) || '12');
  if (tool === 'trivy') { io.ln(I.name + ' (' + os + ')\n' + '='.repeat(I.name.length + os.length + 3) + '\nTotal: ' + tot + ' (UNKNOWN: 0, LOW: ' + v.L + ', MEDIUM: ' + v.M + ', HIGH: ' + v.H + ', CRITICAL: ' + v.C + ')'); }
  else { io.ln('    ✓ SBOM of image already cached, ' + (v.C ? 412 : 168) + ' packages indexed\n    ' + (tot ? '✗' : '✓') + ' Detected ' + (v.C ? 27 : 4) + ' vulnerable packages with a total of ' + tot + ' vulnerabilities\n\n## Overview\n\n                    │       Analyzed Image\n────────────────────┼──────────────────────────────\n  Target            │  ' + I.name + '\n    platform        │ linux/' + I.arch + '\n    vulnerabilities │ ' + lpad(v.C + 'C', 5) + lpad(v.H + 'H', 6) + lpad(v.M + 'M', 6) + lpad(v.L + 'L', 6) + '\n    base image      │ ' + (I.base && I.base.distro === 'alpine' ? 'alpine:3.20' : /^11$/.test((I.base || {}).ver) ? 'python:3.9' : 'debian:12-slim')); }
  if (v.C || v.H) { io.ln(tool === 'trivy' ? '\n┌──────────┬────────────────┬──────────┬───────────────────────┐\n│ Library  │ Vulnerability  │ Severity │ Installed Version     │\n├──────────┼────────────────┼──────────┼───────────────────────┤\n│ curl     │ CVE-2023-38545 │ CRITICAL │ 7.74.0-1.3+deb11u7    │\n│ openssh  │ CVE-2024-6387  │ HIGH     │ 1:8.4p1-5+deb11u1     │\n│ libc6    │ CVE-2023-4911  │ HIGH     │ 2.31-13+deb11u5       │\n└──────────┴────────────────┴──────────┴───────────────────────┘' : '\n## Packages and Vulnerabilities\n\n   1C     1H     2M     0L  curl 7.74.0-1.3+deb11u7\n    ✗ CRITICAL CVE-2023-38545\n   0C     1H     0M     1L  openssh 1:8.4p1-5+deb11u1\n    ✗ HIGH CVE-2024-6387\n   0C     1H     1M     0L  glibc 2.31-13+deb11u5\n    ✗ HIGH CVE-2023-4911\n   ...'); return 0; }
  return 0;
}
C.trivy = function (a, io) { if (a[0] !== 'image' || !a[1]) U('practice: try trivy image NAME'); const I = this.dk.images[iname(a.filter(x => x[0] !== '-')[1]).join(':')] || U('FATAL: image scan error: unable to find the specified image "' + a[1] + '"'); return scan.call(this, I, io, 'trivy'); };
L.DESC = L.DESC || {}; Object.assign(L.DESC, { trivy: 'scan an image for known vulnerabilities', nsenter: 'run a program inside the namespaces of a process', getent: 'look up a name (hosts, users) the way programs do' });

const D0 = C.docker; C.docker = function (a, io) { return this.dkx ? dockerX.call(this, a, io, D0) : D0.call(this, a, io); };
/* the mount list shows the overlay mounts of running containers */
wrapC('mount', function (a, io, o) { const r = o.call(this, a, io); if (this.dkx && !a.length) this.dk.ctr.filter(k => k.st === 'Up').forEach(k => { const g = cObj(this, k).GraphDriver.Data; io.ln('overlay on ' + g.MergedDir + ' type overlay (rw,relatime,lowerdir=' + g.LowerDir.split(':').slice(1).join(':') + ',upperdir=' + g.UpperDir + ',workdir=' + g.WorkDir + ',nouserxattr)'); }); return r; });
wrapC('lsns', function (a, io, o) { const i = a.indexOf('-p'), pid = i >= 0 ? +a[i + 1] : 0, k = this.dkx && this.dk.ctr.find(x => x.pid === pid && x.st === 'Up'); if (!k) return o.call(this, a, io); const cmd = k.cmdline.slice(0, 40), base2 = 4026532300 + this.dk.ctr.indexOf(k) * 10; io.ln('        NS TYPE   NPROCS   PID USER COMMAND'); [['4026531834', 'time', 104, 1, 'root', '/sbin/init'], ['4026531837', 'user', 104, 1, 'root', '/sbin/init'], [base2 + 1, 'mnt', 2, pid, 'root', cmd], [base2 + 2, 'uts', 2, pid, 'root', cmd], [base2 + 3, 'ipc', 2, pid, 'root', cmd], [base2 + 4, 'pid', 2, pid, 'root', cmd], [base2 + 6, 'net', 2, pid, 'root', cmd], [base2 + 7, 'cgroup', 2, pid, 'root', cmd]].forEach(r => io.ln(lpad(r[0], 10) + ' ' + pad(r[1], 6) + lpad(r[2], 7) + lpad(r[3], 6) + ' ' + pad(r[4], 4) + ' ' + r[5])); });
L.dkxBase = base; L.dkxCtx = context; L.dkxBoot = boot; L.dkxMk = mkC; L.dkxNet = addNet; L.dkxJoin = joinNet; L.dkxPull = pullImg; L.dkxPush = push;
})(typeof window !== 'undefined' ? window : globalThis);
