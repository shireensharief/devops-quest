/* A small simulated Linux shell. Nothing here touches the real computer. */
(function (root) {
'use strict';
const NOW = Date.now(), DAY = 864e5;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const strip = s => s.replace(/\x1b\[\d*m/g, '');
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
const D = (c = {}, o = {}) => ({ t: 'd', c, m: 0o755, o: 'root', g: 'root', mt: NOW - DAY, ...o });
const F = (x = '', o = {}) => ({ t: 'f', x, m: 0o644, o: 'root', g: 'root', mt: NOW - DAY, ...o });
const own = (n, u = 'you') => { n.o = u; n.g = u; if (n.t === 'd') Object.values(n.c).forEach(k => own(k, u)); return n; };
const M = 1048576, G = M * 1024;
const human = b => b >= G ? (b / G).toFixed(1) + 'G' : b >= M ? Math.round(b / M) + 'M' : b >= 1024 ? (b / 1024).toFixed(1) + 'K' : String(b);
const unhuman = s => { const m = /^\s*([\d.]+)\s*([KMGT])?/i.exec(s); return m ? +m[1] * ({ K: 1024, M, G, T: G * 1024 }[(m[2] || '').toUpperCase()] || 1) : 0; };
const modeStr = n => (n.dv ? n.dv : n.t === 'd' ? 'd' : n.t === 'l' ? 'l' : '-') + [6, 3, 0].map(s => { const b = (n.m >> s) & 7; return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (s === 6 && n.m & 0o4000 || s === 3 && n.m & 0o2000 ? (b & 1 ? 's' : 'S') : s === 0 && n.m & 0o1000 ? (b & 1 ? 't' : 'T') : b & 1 ? 'x' : '-'); }).join('') + (n.acl ? '+' : '');
const dateStr = t => { const d = new Date(t); return d.toLocaleString('en-US', { month: 'short' }) + ' ' + lpad(d.getDate(), 2) + ' ' + lpad(d.getHours(), 2).replace(' ', '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

const DESC = {
  pwd: 'print the folder you are standing in', ls: 'list what is inside a folder (-l details, -a hidden files, -h readable sizes)', cd: 'change folder (cd .. goes up, cd ~ goes home)',
  whoami: 'print your user name', id: 'show your user id and groups', echo: 'print text', cat: 'print a whole file', less: 'read a file page by page', head: 'show the first lines of a file (-n 5)', tail: 'show the last lines of a file (-n 5, -f to follow)',
  truncate: 'cut a file down to a size (-s 0 empties it)', touch: 'create an empty file, or update its time', mkdir: 'make a folder (-p makes parents too)', rmdir: 'remove an empty folder', rm: 'remove files (-r for folders). There is no undo', cp: 'copy (-r for folders)', mv: 'move or rename',
  grep: 'find lines that match text (-i ignore case, -r search folders, -n line numbers, -v invert, -c count)', find: 'find files by name, type, size or age', wc: 'count lines, words and bytes (-l lines only)', sort: 'sort lines (-n numeric, -r reverse, -h sizes)', uniq: 'merge repeated neighbouring lines (-c counts them)',
  cut: 'keep certain columns (-d separator, -f field)', tr: 'swap or delete characters', sed: 'find and replace in text (s/old/new/g, -i edits the file)', awk: 'work on columns: awk \'{print $1}\' file', xargs: 'turn input lines into arguments for another command', tee: 'write to a file and the screen together', diff: 'show differences between two files',
  chmod: 'change permissions (755, 600, +x)', chown: 'change owner (user:group)', sudo: 'run one command as root', useradd: 'create a user (-m makes a home folder)', usermod: 'change a user (-aG adds a group)', groupadd: 'create a group', groups: 'show group membership', passwd: 'change a password',
  ps: 'list processes (ps aux shows all)', top: 'live view of processes', kill: 'send a signal to a process (-9 forces it)', pkill: 'kill by name', pgrep: 'find process ids by name', jobs: 'list background jobs', df: 'disk space per filesystem (-h readable)', du: 'space used by folders (-sh summary)', free: 'memory use (-h readable)', uptime: 'how long the machine has run, and its load',
  uname: 'kernel information (-a everything)', hostname: 'print the machine name', date: 'print the date', history: 'list commands you typed', man: 'open the manual for a command', which: 'show where a command lives', file: 'guess what type a file is', stat: 'detailed file information', ln: 'create links (-s symbolic)', tree: 'draw folders as a tree', env: 'list environment variables', export: 'make a variable visible to child programs',
  tar: 'pack and unpack archives (-czf create, -xzf extract, -tzf list)', apt: 'install software on Debian and Ubuntu', systemctl: 'control services (status, start, stop, restart, enable)', journalctl: 'read system logs (-u service, -n lines)', ip: 'show network addresses (ip a)', ping: 'check if a machine answers', curl: 'make web requests (-I headers only)', ss: 'show open ports (-tulnp)', dig: 'look up a DNS name',
  ssh: 'log in to another machine', 'ssh-keygen': 'create an SSH key pair', 'ssh-copy-id': 'install your public key on a server', scp: 'copy files over SSH', crontab: 'schedule jobs (-e edit, -l list)', nano: 'simple text editor', vim: 'editor with modes: i to type, Esc, then :wq to save and quit', bash: 'run a shell script', nginx: 'web server (-t tests its config)', sleep: 'wait some seconds', seq: 'print a range of numbers', test: 'check a condition, also written [ ]', clear: 'clear the screen', exit: 'leave the shell', basename: 'last part of a path', dirname: 'folder part of a path', printf: 'formatted print', read: 'read a line into a variable', true: 'always succeeds', false: 'always fails', unset: 'remove a variable', lsof: 'list open files and ports (-i :80)', source: 'run a script in the current shell', nohup: 'keep a command running after logout', help: 'list the commands here'
};

/* ---------- parser ---------- */
function lex(src) {
  const T = [], pend = []; let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\' && src[i + 1] === '\n') { i += 2; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
    const hd = /^<<(-?)[ \t]*(['"]?)(\w+)\2/.exec(src.slice(i)); if (hd && src[i + 2] !== '<') { const t = { w: '', raw: !!hd[2], end: hd[3], dash: !!hd[1] }; T.push({ op: '<<' }, t); pend.push(t); i += hd[0].length; continue; }
    const op = /^(2>&1|1>&2|>&2|&>|2>>|2>|>>|>|<|&&|\|\||;;|;|\n|&|\|)/.exec(src.slice(i, i + 4));
    if (op) { T.push({ op: op[1] }); i += op[1].length; if (op[1] === '\n') while (pend.length) { const t = pend.shift(); let body = ''; for (;;) { if (i >= src.length) throw new SyntaxError('the here document has no closing ' + t.end); let j = src.indexOf('\n', i); if (j < 0) j = src.length; let l = src.slice(i, j); i = j + 1; if (t.dash) l = l.replace(/^\t+/, ''); if (l === t.end) break; body += l + '\n'; } t.w = t.raw ? "'" + body.replace(/'/g, "'\\''") + "'" : '"' + body.replace(/"/g, '\\"') + '"'; } continue; }
    let w = '';
    while (i < src.length && !/[\s;&|<>]/.test(src[i])) {
      const q = src[i];
      if (q === '\\') { w += src.substr(i, 2); i += 2; }
      else if (q === "'" || q === '"') {
        let j = i + 1; while (j < src.length && src[j] !== q) j += (q === '"' && src[j] === '\\') ? 2 : 1;
        if (j >= src.length) throw new SyntaxError('a quote ' + q + ' was opened but never closed');
        w += src.slice(i, j + 1); i = j + 1;
      } else if (q === '$' && src[i + 1] === '(') {
        let d = 0, j = i + 1; do { if (src[j] === '(') d++; if (src[j] === ')') d--; j++; } while (d && j < src.length);
        if (d) throw new SyntaxError('missing )'); w += src.slice(i, j); i = j;
      } else if (q === '(' && /^\w+\+?=$/.test(w)) { const e = src.indexOf(')', i); if (e < 0) throw new SyntaxError('missing )'); w += src.slice(i, e + 1); i = e + 1; }
      else { w += q; i++; }
    }
    T.push({ w });
  }
  if (pend.length) throw new SyntaxError('a here document (<<) needs its text on the next lines, so use it inside a script');
  return T;
}
function parse(src) {
  const T = lex(src); let p = 0;
  const peek = () => T[p] || {}, isW = w => peek().w === w;
  const skip = () => { while (peek().op === ';' || peek().op === '\n') p++; };
  const need = w => { skip(); if (!isW(w)) throw new SyntaxError("expected '" + w + "'"); p++; };
  const list = stop => {
    const items = []; skip();
    while (p < T.length && peek().op !== ';;' && !(stop && stop.includes(peek().w))) {
      let n = andor(); if (peek().op === '&') { p++; n = { k: 'bg', n }; }
      items.push(n);
      if (p < T.length && !peek().op && !(stop && stop.includes(peek().w))) throw new SyntaxError("unexpected '" + peek().w + "'");
      skip();
    }
    return { k: 'list', items };
  };
  const andor = () => { let l = pipe(); while (peek().op === '&&' || peek().op === '||') { const op = T[p++].op; while (peek().op === '\n') p++; l = { k: 'and', l, op, r: pipe() }; } return l; };
  const pipe = () => { let neg = false; if (isW('!')) { neg = true; p++; } const c = [cmd()]; while (peek().op === '|') { p++; while (peek().op === '\n') p++; c.push(cmd()); } return { k: 'pipe', c, neg }; };
  const redirs = n => {
    for (;;) { const o = peek().op; if (o === '2>&1' || o === '>&2' || o === '1>&2') { p++; n.r.push([o]); } else if (['>', '>>', '<', '<<', '2>', '2>>', '&>'].includes(o)) { p++; if (peek().w == null) throw new SyntaxError("a file name is needed after '" + o + "'"); n.r.push([o, T[p++].w]); } else return n; }
  };
  const cmd = () => {
    const s = p;
    if (isW('for')) { p++; const v = T[p++].w, words = []; if (isW('in')) { p++; while (peek().w != null) words.push(T[p++].w); } need('do'); const b = list(['done']); need('done'); return redirs({ k: 'for', v, words, b, r: [] }); }
    if (isW('while') || isW('until')) { const u = isW('until'); p++; const c = list(['do']); need('do'); const b = list(['done']); need('done'); return redirs({ k: 'while', u, c, b, r: [] }); }
    if (isW('case')) { p++; const v = T[p++].w, cs = []; need('in'); skip(); while (p < T.length && !isW('esac')) { const ps = []; for (;;) { const w = (T[p++] || {}).w; if (w == null) throw new SyntaxError('a pattern such as start) is missing'); if (w.endsWith(')')) { ps.push(w.slice(0, -1)); break; } ps.push(w); if (peek().op === '|') p++; else throw new SyntaxError("missing ) after '" + w + "'"); } cs.push([ps, list(['esac'])]); if (peek().op === ';;') p++; skip(); } need('esac'); return redirs({ k: 'case', v, cs, r: [] }); }
    if (isW('if')) { p++; const cs = []; let el = null; let c = list(['then']); need('then'); cs.push([c, list(['elif', 'else', 'fi'])]); while (isW('elif')) { p++; c = list(['then']); need('then'); cs.push([c, list(['elif', 'else', 'fi'])]); } if (isW('else')) { p++; el = list(['fi']); } need('fi'); return redirs({ k: 'if', cs, el, r: [] }); }
    if (/^[\w-]+\(\)$/.test(peek().w || '')) { const name = T[p++].w.slice(0, -2); need('{'); const b = list(['}']); need('}'); return { k: 'fn', name, b, r: [] }; }
    const n = { k: 'cmd', w: [], a: [], r: [] };
    for (;;) { redirs(n); if (peek().w == null) break; const w = T[p++].w; if (!n.w.length && /^[A-Za-z_]\w*\+?=/.test(w)) n.a.push(w); else n.w.push(w); }
    if (p === s) throw new SyntaxError(T[p] ? "unexpected '" + (T[p].op === '\n' ? 'newline' : T[p].op) + "'" : 'the command is not finished');
    n.src = T.slice(s, p).map(t => t.w || t.op).join(' ');
    return n;
  };
  const r = list(); if (p < T.length) throw new SyntaxError("unexpected ';;'"); return r;
}

/* ---------- shell ---------- */
class Shell {
  constructor(setup) {
    this.user = 'you'; this.host = 'iceberg'; this.home = '/home/you'; this.cwd = '/home/you'; this.prev = this.cwd;
    this.vars = { HOME: '/home/you', USER: 'you', SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin' }; this.exported = new Set(Object.keys(this.vars));
    this.code = 0; this.hist = []; this.args = []; this.stages = []; this.sess = []; this.nextPid = 2400; this.jobs = [];
    this.groups = { you: ['you', 'sudo'], root: ['root'] };
    this.base = 8.2 * G; this.disk = 20 * G; this.pkgs = new Set(['curl', 'nano', 'openssh-client']); this.aptFresh = true; this.repo = ['nginx', 'tree', 'htop', 'jq', 'git', 'docker.io'];
    this.procs = [{ pid: 1, user: 'root', cpu: 0, mem: 0.4, cmd: '/sbin/init' }, { pid: 412, user: 'root', cpu: 0, mem: 0.3, cmd: '/usr/sbin/sshd', port: 22 }, { pid: 530, user: 'root', cpu: 0, mem: 0.1, cmd: '/usr/sbin/cron' }, { pid: 2201, user: 'you', cpu: 0, mem: 0.2, cmd: '-bash' }];
    this.services = { ssh: { desc: 'OpenBSD Secure Shell server', active: true, enabled: true, pid: 412 }, cron: { desc: 'Regular background program processing daemon', active: true, enabled: true, pid: 530 } };
    this.journal = []; this.dns = { 'example.com': '93.184.215.14', 'api.iceberg.io': '10.0.0.21', localhost: '127.0.0.1' }; this.remotes = {}; this.events = [];
    this.root = D({
      bin: D(), usr: D({ bin: D(), local: D({ bin: D() }) }), opt: D(), root: D({}, { m: 0o700 }), tmp: D({}, { m: 0o777 }),
      etc: D({ hostname: F('iceberg\n'), hosts: F('127.0.0.1 localhost\n10.0.0.21 api.iceberg.io\n'), 'os-release': F('NAME="Ubuntu"\nVERSION="24.04 LTS"\nID=ubuntu\n'), passwd: F('root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nyou:x:1000:1000::/home/you:/bin/bash\n'), shadow: F('root:$y$j9T$secret\nyou:$y$j9T$secret\n', { m: 0o640 }), group: F('root:x:0:\nsudo:x:27:you\nwww-data:x:33:\nyou:x:1000:\n') }),
      home: D({ you: own(D()) }), var: D({ log: D({ syslog: F('Dec 17 09:00:01 iceberg systemd[1]: Started system.\nDec 17 09:05:11 iceberg cron[530]: job finished\n') }), www: D({ html: D() }) })
    });
    this.fns = {}; (Shell.init || []).forEach(f => f(this));
    if (setup) setup(this);
  }
  /* files */
  abs(p) { if (p === '~' || p.startsWith('~/')) p = this.home + p.slice(1); const o = p[0] === '/' ? [] : this.cwd.split('/').filter(Boolean); for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') o.pop(); else o.push(s); } return '/' + o.join('/'); }
  node(p, nofollow, depth = 0) {
    if (depth > 8) return null; let n = this.root, at = ''; const parts = this.abs(p).split('/').filter(Boolean);
    for (let i = 0; i < parts.length; i++) { if (!n || n.t !== 'd' || !Object.hasOwn(n.c, parts[i])) return null; n = n.c[parts[i]]; if (n.t === 'l' && !(nofollow && i === parts.length - 1)) n = this.node(n.to[0] === '/' ? n.to : (at || '') + '/' + n.to, false, depth + 1); at += '/' + parts[i]; }
    return n;
  }
  split(p) { const a = this.abs(p), i = a.lastIndexOf('/'); return [a.slice(0, i) || '/', a.slice(i + 1)]; }
  can(n, b) { if (this.user === 'root') return true; if (n.acl && n.acl[this.user] != null) return !!(n.acl[this.user] & b); const s = n.o === this.user ? 6 : (this.groups[this.user] || []).includes(n.g) ? 3 : 0; return !!((n.m >> s) & b); }
  read(p) { const n = this.node(p); if (!n) throw p + ': No such file or directory'; if (n.t === 'd') throw p + ': Is a directory'; if (!this.can(n, 4)) throw p + ': Permission denied'; return n.x; }
  write(p, x, app) {
    if (this.abs(p) === '/dev/null') return; const n = this.node(p);
    if (n) { if (n.t === 'd') throw p + ': Is a directory'; if (!this.can(n, 2)) throw p + ': Permission denied'; n.x = app ? n.x + x : x; n.mt = Date.now(); if (!app) delete n.size; return; }
    this.put(p, F(x, { o: this.user, g: this.user, mt: Date.now() }));
  }
  put(p, node) { const [d, b] = this.split(p), n = this.node(d); if (!n || n.t !== 'd') throw p + ': No such file or directory'; if (!this.can(n, 2)) throw p + ': Permission denied'; if (this.noInodes && this.noInodes()) throw p + ': No space left on device'; if (this.umask != null && (node.t === 'f' && node.m === 0o644 || node.t === 'd' && node.m === 0o755)) node.m = (node.t === 'd' ? 0o777 : 0o666) & ~this.umask; if (n.m & 0o2000) { node.g = n.g; if (node.t === 'd') node.m |= 0o2000; } n.c[b] = node; node.fresh = Date.now(); }
  del(p) { const [d, b] = this.split(p), n = this.node(d); if (!this.can(n, 2)) throw "cannot remove '" + p + "': Permission denied"; if (n.m & 0o1000 && this.user !== 'root' && n.o !== this.user && n.c[b] && n.c[b].o !== this.user) throw "cannot remove '" + p + "': Operation not permitted"; delete n.c[b]; }
  size(n) { return n.t === 'd' ? 4096 + Object.values(n.c).reduce((a, k) => a + this.size(k), 0) : (n.size || (n.x || '').length); }
  used() { return this.base + this.size(this.root); }
  clone(n) { const o = { ...n, o: this.user, g: this.user, mt: Date.now() }; if (n.t === 'd') { o.c = {}; for (const k in n.c) o.c[k] = this.clone(n.c[k]); } return o; }
  walk(p, n, fn, d = 0) { fn(p, n, d); if (n.t === 'd') for (const k of Object.keys(n.c).sort()) this.walk((p === '/' ? '' : p) + '/' + k, n.c[k], fn, d + 1); }
  short() { return this.cwd === this.home ? '~' : this.cwd.startsWith(this.home + '/') ? '~' + this.cwd.slice(this.home.length) : this.cwd; }
  prompt() { return this.user + '@' + this.host + ':' + this.short() + (this.user === 'root' ? '#' : '$'); }

  /* expansion */
  brace(w) { if (/['"]/.test(w) || w.includes('${')) return [w]; const m = /^(.*?)\{([^{}]*,[^{}]*|-?\d+\.\.-?\d+)\}(.*)$/.exec(w); if (!m) return [w]; let o; if (m[2].includes(',')) o = m[2].split(','); else { const [a, b] = m[2].split('..').map(Number); o = []; for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) { o.push(i); if (o.length > 500) break; } } return o.flatMap(x => this.brace(m[1] + x + m[3])); }
  getVar(v) { if (v === '?') return String(this.code); if (v === '#') return String(this.args.length); if (v === '@' || v === '*') return this.args.join(' '); if (v === '$') return '2201'; if (v === '0') return this.script || 'bash'; if (/^\d+$/.test(v)) return this.args[v - 1] || ''; if (v === 'PWD') return this.cwd; { const x = this.vars[v]; return Array.isArray(x) ? x[0] ?? '' : x ?? ''; } }
  dollar(s, i) { // returns [value, nextIndex]
    if (s.startsWith('$((', i)) { const e = s.indexOf('))', i); const x = s.slice(i + 3, e).replace(/\$?\{?([A-Za-z_]\w*)\}?/g, (_, v) => this.getVar(v) || '0').replace(/\$(\d|#|\?)/g, (_, v) => this.getVar(v) || '0'); if (!/^[\d\s+\-*/%()<>=!&|]+$/.test(x)) throw 'arithmetic error'; let r; try { r = Function('return (' + x + ')')(); } catch { throw 'arithmetic error'; } return [String(Math.trunc(Number(r))), e + 2]; }
    if (s[i + 1] === '(') { let d = 0, j = i + 1; do { if (s[j] === '(') d++; if (s[j] === ')') d--; j++; } while (d && j < s.length); let out = ''; this.exec(parse(s.slice(i + 2, j - 1)), { o: x => out += x, e: this.sinkErr || (() => { }) }, { s: '' }); return [strip(out).replace(/\n+$/, ''), j]; }
    let m = /^\$\{(#?)([A-Za-z_]\w*|\d+|[?#@*])(?:\[([^\]]+)\])?(?:(:-|:\?|%%|%|##|#)([^}]*))?\}/.exec(s.slice(i));
    if (m) {
      const [all, len, nm, ix, op, arg] = m, raw = this.vars[nm], arr = Array.isArray(raw) ? raw : raw != null ? [raw] : []; let v;
      if (ix === '@' || ix === '*') { if (len) return [String(arr.length), i + all.length]; v = arr.join(' '); } else v = ix != null ? arr[+(this.vars[ix] ?? ix)] ?? '' : this.getVar(nm);
      if (op === ':-') v = v || arg; else if (op === ':?') { if (!v) this.die(nm + ': ' + (arg || 'parameter not set')); } else if (op) { const g = esc(arg).replace(/\\\*/g, op.length > 1 ? '.*' : '.*?').replace(/\\\?/g, '.'); if (op[0] === '#') v = v.replace(new RegExp('^' + g), ''); else { for (let k = op.length > 1 ? 0 : v.length; op.length > 1 ? k <= v.length : k >= 0; op.length > 1 ? k++ : k--) if (new RegExp('^' + g + '$').test(v.slice(k))) { v = v.slice(0, k); break; } } } else if (ix == null) this.need(nm);
      return [len ? String(v.length) : v, i + all.length];
    }
    m = /^\$([A-Za-z_]\w*|\d|[?#@*$])/.exec(s.slice(i)); if (m) { this.need(m[1]); return [this.getVar(m[1]), i + m[0].length]; }
    return ['$', i + 1];
  }
  die(t) { (this.sinkErr || (() => { }))('bash: ' + t + '\n'); throw { exit: 1 }; }
  need(v) { if (this.nounset && /^[A-Za-z_\d]/.test(v) && v !== 'PWD' && v !== '0' && (/^\d/.test(v) ? this.args[v - 1] == null : this.vars[v] == null)) this.die(v + ': unbound variable'); }
  words(raw) { return this.brace(raw).flatMap(w => this.word(w)); }
  word(s) {
    const q = /^"\$(?:@|\{(\w+)\[@\]\})"$/.exec(s); if (q) { const v = q[1] ? this.vars[q[1]] ?? [] : this.args; return Array.isArray(v) ? [...v] : [v]; }
    const out = []; let cur = '', pat = '', glob = false, has = false, i = 0;
    const add = x => { cur += x; pat += esc(x); has = true; };
    const end = () => { if (has) out.push(...(glob ? this.glob(cur, pat) : [cur])); cur = pat = ''; glob = has = false; };
    if (s[0] === '~' && (s.length === 1 || s[1] === '/')) { add(this.home); i = 1; }
    while (i < s.length) {
      const c = s[i];
      if (c === '\\') { add(s[i + 1] || ''); i += 2; }
      else if (c === "'") { const e = s.indexOf("'", i + 1); add(s.slice(i + 1, e)); i = e + 1; }
      else if (c === '"') { i++; has = true; while (s[i] !== '"' && i < s.length) { if (s[i] === '\\' && '"\\$`'.includes(s[i + 1])) { add(s[i + 1]); i += 2; } else if (s[i] === '$') { const [v, n] = this.dollar(s, i); add(v); i = n; } else add(s[i++]); } i++; }
      else if (c === '$') { const [v, n] = this.dollar(s, i); i = n; const ps = v.split(/\s+/); ps.forEach((x, k) => { if (k) end(); if (x) add(x); }); }
      else if (c === '*') { cur += c; pat += '.*'; glob = has = true; i++; }
      else if (c === '?') { cur += c; pat += '.'; glob = has = true; i++; }
      else { add(c); i++; }
    }
    end(); return out;
  }
  glob(cur, pat) {
    let L = [cur[0] === '/' ? '/' : '']; const segs = pat.split('/').filter(Boolean);
    segs.forEach((g, i) => { const re = new RegExp('^' + g + '$'), N = []; for (const b of L) { const n = this.node(b || '.'); if (g === '\\.' || g === '\\.\\.') { N.push(b + g.replace(/\\/g, '') + '/'); continue; } if (n && n.t === 'd') for (const k of Object.keys(n.c).sort()) if (re.test(k) && (k[0] !== '.' || g.startsWith('\\.'))) N.push(b + k + (i < segs.length - 1 ? '/' : '')); } L = N; });
    return L.length ? L : [cur];
  }

  /* running */
  run(line) {
    this.steps = 0; this.stages = []; this.events = []; let tty = '', o = '', e = '';
    if (line.trim()) this.hist.push(line);
    const sink = { tty: true, o: x => { tty += x; o += x; }, e: x => { tty += x; e += x; } }; this.sinkErr = sink.e;
    try { this.exec(parse(line), sink, { s: '' }, true); }
    catch (x) { if (x instanceof SyntaxError) { sink.e('bash: syntax error: ' + x.message + '\n'); this.code = 2; } else if (x && x.exit != null) { this.code = x.exit; if (this.sess.length) { Object.assign(this, this.sess.pop()); sink.o('logout\nConnection closed.\n'); } else sink.o('(In a real terminal this would close the window.)\n'); } else if (typeof x === 'string') { sink.e('bash: ' + x + '\n'); this.code = 1; } else if (x && x.ret != null) { sink.e('bash: return: can only be used in a function\n'); this.code = 1; } else throw x; }
    this.last = { cmd: line.trim(), out: strip(o), err: e, code: this.code, text: tty, events: this.events };
    return this.last;
  }
  exec(n, sink, inp, top) {
    if (++this.steps > 4000) { const e = 'stopped: this loop never ends (in real life, press Ctrl+C)'; this.steps = 0; throw e; }
    if (n.r && n.k !== 'cmd' && n.r.length) { const R = this.redir(n.r, sink, inp); const r = { ...n, r: [] }; this.exec(r, R.sink, R.inp); R.done(); return; }
    switch (n.k) {
      case 'list': for (const i of n.items) { this.exec(i, sink, inp, top); if (this.errexit && this.code && i.k === 'pipe') throw { exit: this.code }; } break;
      case 'and': this.exec(n.l, sink, inp, top); if ((n.op === '&&') === (this.code === 0)) this.exec(n.r, sink, inp, top); break;
      case 'bg': { const s = n.n.c && n.n.c[0].src || 'job'; const pid = ++this.nextPid; this.procs.push({ pid, user: this.user, cpu: 0.1, mem: 0.1, cmd: s }); this.jobs.push({ n: this.jobs.length + 1, pid, cmd: s }); sink.o('[' + this.jobs.length + '] ' + pid + '\n'); this.code = 0; break; }
      case 'fn': this.fns[n.name] = n.b; this.code = 0; break;
      case 'case': { const v = this.word(n.v).join(' '); this.code = 0; for (const [ps, b] of n.cs) if (ps.some(q => new RegExp('^' + (/^['"]/.test(q) ? esc(this.word(q).join(' ')) : esc(q).replace(/\\\*/g, '.*').replace(/\\\?/g, '.')) + '$').test(v))) { this.exec(b, sink, inp); break; } break; }
      case 'for': for (const v of n.words.flatMap(w => this.words(w))) { this.vars[n.v] = v; this.exec(n.b, sink, inp); } break;
      case 'while': for (; ;) { this.exec(n.c, sink, inp); if ((this.code === 0) === n.u) break; this.exec(n.b, sink, inp); } this.code = 0; break;
      case 'if': { for (const [c, b] of n.cs) { const ee = this.errexit; this.errexit = false; this.exec(c, sink, inp); this.errexit = ee; if (this.code === 0) { this.exec(b, sink, inp); return; } } this.code = 0; if (n.el) this.exec(n.el, sink, inp); break; }
      case 'pipe': {
        let s = inp, bad = 0; const st = [];
        n.c.forEach((c, i) => { if (i === n.c.length - 1) { let o = ''; this.exec(c, { ...sink, o: x => { o += x; sink.o(x); } }, s); st.push([c.src || c.k, strip(o)]); } else { let o = ''; this.exec(c, { o: x => o += x, e: sink.e }, s); s = { s: o }; st.push([c.src || c.k, o]); } if (this.code) bad = this.code; }); if (this.pipefail && bad) this.code = bad;
        if (top) this.stages = st; if (n.neg) this.code = this.code ? 0 : 1; break;
      }
      case 'cmd': {
        const R = this.redir(n.r, sink, inp); if (!R) { this.code = 1; return; }
        const a = n.w.flatMap(w => this.words(w)); const as = n.a.map(x => { const i = x.indexOf('='), add = x[i - 1] === '+', k = x.slice(0, add ? i - 1 : i), raw = x.slice(i + 1), v = raw[0] === '(' ? lex(raw.slice(1, -1)).flatMap(t => t.w == null ? [] : this.words(t.w)) : this.word(raw).join(' '), o = this.vars[k]; return [k, !add || o == null ? v : Array.isArray(v) ? [].concat(o, v) : o + v]; });
        if (!a.length) { as.forEach(([k, v]) => this.vars[k] = v); if (!/\$\(/.test(n.a.join(''))) this.code = 0; }
        else { const old = { ...this.vars }; as.forEach(([k, v]) => this.vars[k] = v); this.call(a, R.sink, R.inp); if (as.length) this.vars = old; }
        R.done(); break;
      }
    }
  }
  redir(rs, sink, inp) {
    let s = { ...sink }; const done = [];
    for (const r of rs) {
      if (r[0] === '>&2' || r[0] === '1>&2') { s = { ...s, o: s.e, tty: false }; continue; }
      if (r[0] === '2>&1') { const f = s.o; s = { ...s, e: f }; continue; }
      if (r[0] === '<<') { inp = { s: this.word(r[1]).join(' ') }; continue; }
      const p = this.word(r[1])[0];
      try {
        if (r[0] === '<') { inp = { s: this.read(p) }; continue; }
        const app = r[0].endsWith('>>'); let b = ''; this.write(p, '', app);
        const w = x => { b += strip(x); this.write(p, b && strip(x), true); };
        if (r[0] === '&>') s = { o: w, e: w }; else if (r[0][0] === '2') s = { ...s, e: w }; else s = { ...s, o: w, tty: false };
      } catch (e) { if (typeof e !== 'string') throw e; sink.e('bash: ' + e + '\n'); this.code = 1; return null; }
    }
    return { sink: s, inp, done: () => done.forEach(f => f()) };
  }
  call(a, sink, inp) {
    const name = a[0], io = { o: sink.o, e: sink.e, in: inp, tty: sink.tty, ln: x => sink.o(x + '\n') };
    if (a[1] === '--help' && DESC[name]) { io.ln('Usage: ' + name + ' [options] ...\n' + name + ': ' + DESC[name]); this.code = 0; return; }
    if (name.includes('/')) {
      const n = this.node(name); if (n && n.t === 'f' && this.can(n, 1)) return this.script_(name, a.slice(1), io);
      const b = name.split('/').pop(); if (!n && /^(\/usr)?\/(s?bin)\//.test(name) && C[b]) return this.call([b, ...a.slice(1)], sink, inp);
      io.e('bash: ' + name + ': ' + (!n ? 'No such file or directory' : n.t === 'd' ? 'Is a directory' : 'Permission denied') + '\n'); this.code = n ? 126 : 127; return;
    }
    if (Object.hasOwn(this.fns, name)) {
      if (++this.depth > 40) { this.depth = 0; throw 'a function keeps calling itself'; } const sa = this.args, sl = this.loc; this.args = a.slice(1); this.loc = {}; this.code = 0;
      try { this.exec(this.fns[name], sink, inp); } catch (x) { if (x && x.ret != null) this.code = x.ret; else throw x; } finally { this.depth--; for (const k in this.loc) if (this.loc[k] === undefined) delete this.vars[k]; else this.vars[k] = this.loc[k]; this.args = sa; this.loc = sl; } return;
    }
    if (!Object.hasOwn(C, name) || (GATED[name] && !this.pkgs.has(GATED[name]))) {
      for (const d of this.vars.PATH.split(':')) { const n = this.node(d + '/' + name); if (n && n.t === 'f' && this.can(n, 1)) return this.script_(d + '/' + name, a.slice(1), io); }
      io.e('bash: ' + name + ': command not found\n'); this.code = 127; return;
    }
    try { const r = C[name].call(this, a.slice(1), io); this.code = typeof r === 'number' ? r : 0; }
    catch (x) { if (x instanceof TypeError || (typeof x === 'string' && /\bundefined\b/.test(x))) { if (Shell.debug) Shell.debug(a.join(' '), x); io.e(name + ': something is missing or in the wrong place. See: man ' + name + '\n'); this.code = 1; } else if (typeof x === 'string') { io.e((name === 'git' && /^(error|fatal|hint):/.test(x) ? '' : name + ': ') + x + '\n'); this.code = 1; } else if (x instanceof RangeError) { io.e(name + ': too much output\n'); this.code = 1; } else throw x; }
  }
  script_(p, args, io) {
    const src = this.read(p), sv = { args: this.args, script: this.script, vars: this.vars, cwd: this.cwd, errexit: this.errexit, nounset: this.nounset, pipefail: this.pipefail, onexit: this.onexit, fns: this.fns };
    if (++this.depth > 20) throw 'too many nested scripts'; this.args = args; this.script = p; this.vars = { ...this.vars }; this.errexit = this.nounset = this.pipefail = false; this.onexit = null; this.fns = { ...this.fns };
    try { this.code = 0; this.exec(parse(src), { o: io.o, e: io.e, tty: io.tty }, io.in); }
    catch (x) { if (x && x.exit != null) this.code = x.exit; else if (x && x.ret != null) this.code = x.ret; else if (x instanceof SyntaxError) { io.e(p + ': syntax error: ' + x.message + '\n'); this.code = 2; } else throw x; }
    finally { this.depth--; const c = this.code; if (this.onexit) { this.errexit = this.nounset = false; try { this.exec(parse(this.onexit), { o: io.o, e: io.e }, { s: '' }); } catch (x) { if (!x || x.exit == null) throw x; } } Object.assign(this, sv); this.code = c; } return this.code;
  }
  complete(line) {
    const m = /(^|[\s|;&])([^\s|;&]*)$/.exec(line), w = m[2], first = /(^|[|;&]|sudo)\s*$/.test(line.slice(0, line.length - w.length)); let opts;
    if (first && !w.includes('/')) opts = Object.keys(C).filter(k => k.startsWith(w) && /^[a-z]/.test(k) && !(GATED[k] && !this.pkgs.has(GATED[k]))).map(k => k + ' ');
    else { const i = w.lastIndexOf('/') + 1, d = this.node(w.slice(0, i) || '.'); opts = d && d.t === 'd' ? Object.keys(d.c).filter(k => k.startsWith(w.slice(i)) && (k[0] !== '.' || w[i] === '.')).map(k => w.slice(0, i) + k + (d.c[k].t === 'd' ? '/' : ' ')) : []; }
    if (!opts.length) return { line, opts: [] }; let c = opts[0]; for (const o of opts) while (!o.startsWith(c)) c = c.slice(0, -1);
    return { line: line.slice(0, line.length - w.length) + c, opts: opts.length > 1 ? opts.map(s => s.trim()) : [] };
  }
  needRoot(m) { if (this.user !== 'root') throw m || 'Permission denied (are you root? Try sudo)'; }
  log(u, m) { this.journal.push({ u, m, t: dateStr(Date.now()) + ':00' }); }
  confOk() { const f = this.node('/etc/nginx/nginx.conf'); if (!f) return null; const L = f.x.split('\n'); for (let i = 0; i < L.length; i++) { const l = L[i].trim(); if (l && l[0] !== '#' && !/[;{}]$/.test(l)) return 'directive "' + l.split(/\s+/)[0] + '" is not terminated by ";" in /etc/nginx/nginx.conf:' + (i + 1); } return null; }
  startSvc(n) {
    const s = this.services[n]; if (s.active) return true; let e = n === 'nginx' ? this.confOk() : null;
    if (!e && s.port) { const p = this.procs.find(x => x.port === s.port); if (p) e = 'bind() to 0.0.0.0:' + s.port + ' failed (98: Address already in use)'; }
    if (!e && s.check) e = s.check(this);
    if (e) { s.failed = true; this.log(n, '[emerg] ' + e); this.log('systemd', n + '.service: Failed with result \'exit-code\'.'); this.journal[this.journal.length - 1].u = n; return false; }
    s.failed = false; s.active = true; s.pid = ++this.nextPid; this.procs.push({ pid: s.pid, user: s.user || 'root', cpu: 0.2, mem: 1.1, cmd: s.cmd || n, port: s.port, svc: n, http: s.http }); this.log(n, 'Started ' + s.desc + '.'); return true;
  }
  stopSvc(n) { { const h = this.procs.find(p => p.svc === n && p.held); if (h) { this.procs.splice(this.procs.indexOf(h), 1); h.onKill(); } } const s = this.services[n]; if (s.active) { s.active = false; this.procs = this.procs.filter(p => p.pid !== s.pid); this.log(n, 'Stopped ' + s.desc + '.'); } s.failed = false; }
  addNginx(o = {}) {
    this.root.c.etc.c.nginx = D({ 'nginx.conf': F('server {\n    listen 80;\n    root /var/www/html;\n    index index.html;\n}\n') });
    const w = this.root.c.var.c; w.www.c.html.c['index.html'] = F('<h1>Welcome to the Iceberg shop</h1>\n'); w.log.c.nginx = D({ 'access.log': F(''), 'error.log': F('') }); this.pkgs.add('nginx');
    this.services.nginx = { desc: 'A high performance web server', active: false, enabled: true, port: 80, cmd: 'nginx: master process', ...o };
  }
  endProc(p) { this.procs = this.procs.filter(x => x !== p); this.jobs = this.jobs.filter(j => j.pid !== p.pid); if (p.svc) { const s = this.services[p.svc]; s.active = false; if (s.restart) { this.log(p.svc, 'Main process exited, code=killed. Scheduled restart job.'); this.startSvc(p.svc); s.restarts = (s.restarts || 0) + 1; } } if (p.onKill) p.onKill(this); }
}
Shell.prototype.depth = 0;

/* ---------- commands ---------- */
const GATED = { tree: 'tree', htop: 'htop', nginx: 'nginx', git: 'git', jq: 'jq' };
function opts(a, vals = '') {
  const f = new Set(), v = {}, r = []; let stop = false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    if (stop || x === '-' || x[0] !== '-') { r.push(x); continue; } if (x === '--') { stop = true; continue; }
    if (x.startsWith('--')) { const [k, w] = x.slice(2).split('='); f.add(k); if (w != null) v[k] = w; continue; }
    for (let j = 1; j < x.length; j++) { const c = x[j]; f.add(c); if (vals.includes(c)) { v[c] = x.slice(j + 1) || a[++i]; break; } }
  }
  return { f, v, r };
}
const lines = s => { const l = strip(s).split('\n'); if (l[l.length - 1] === '') l.pop(); return l; };
const wild = g => new RegExp('^' + esc(g).replace(/\\\*/g, '.*').replace(/\\\?/g, '.') + '$');
function inputs(sh, io, fs, name) { if (!fs.length) return [['', io.in.s]]; const o = []; for (const f of fs) { if (f === '-') { o.push(['', io.in.s]); continue; } try { o.push([f, sh.read(f)]); } catch (e) { if (typeof e !== 'string') throw e; io.e(name + ': ' + e + '\n'); o.bad = true; } } return o; }
const rx = (p, E, i, w) => { if (!E) p = p.replace(/\\([|+?(){}])|([|+?(){}])/g, (_, a, b) => a ? a : '\\' + b); if (w) p = '\\b(?:' + p + ')\\b'; p = p.replace(/\[\[:space:\]\]/g, '\\s').replace(/\[\[:digit:\]\]/g, '\\d'); try { return new RegExp(p, i ? 'gi' : 'g'); } catch { throw 'invalid pattern: ' + p; } };

const C = {
  pwd(a, io) { io.ln(this.cwd); }, whoami(a, io) { io.ln(this.user); }, true() { }, false() { return 1; }, clear() { this.events.push({ clear: true }); }, hostname(a, io) { io.ln(a[0] === '-I' ? '10.0.0.12' : this.host); },
  date(a, io) { const d = new Date(); if (a[0] && a[0][0] === '+') { const z = n => String(n).padStart(2, '0'); io.ln(a[0].slice(1).replace('%F', '%Y-%m-%d').replace('%T', '%H:%M:%S').replace(/%Y/g, d.getFullYear()).replace(/%m/g, z(d.getMonth() + 1)).replace(/%d/g, z(d.getDate())).replace(/%H/g, z(d.getHours())).replace(/%M/g, z(d.getMinutes())).replace(/%S/g, z(d.getSeconds())).replace(/%s/g, Math.floor(d / 1000))); } else io.ln(d.toString().replace(/ \(.*/, '')); },
  id(a, io) { const u = a[0] || this.user, g = this.groups[u]; if (!g) throw "'" + u + "': no such user"; const n = u === 'root' ? 0 : u === 'you' ? 1000 : 1001; io.ln(`uid=${n}(${u}) gid=${n}(${g[0]}) groups=${g.join(',')}`); },
  groups(a, io) { const u = a[0] || this.user; if (!this.groups[u]) throw "'" + u + "': no such user"; io.ln((a[0] ? u + ' : ' : '') + this.groups[u].join(' ')); },
  uname(a, io) { const o = opts(a); io.ln(o.f.has('a') ? 'Linux ' + this.host + ' 6.8.0-45-generic x86_64 GNU/Linux' : o.f.has('r') ? '6.8.0-45-generic' : o.f.has('m') || o.f.has('p') || o.f.has('i') ? 'x86_64' : o.f.has('n') ? this.host : 'Linux'); },
  echo(a, io) { let n = false, e = false; while (a[0] && /^-[neE]+$/.test(a[0])) { const x = a.shift(); if (x.includes('n')) n = true; if (x.includes('e')) e = true; } let s = a.join(' '); if (e) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t'); io.o(s + (n ? '' : '\n')); },
  printf(a, io) { let f = (a.shift() || '').replace(/\\n/g, '\n').replace(/\\t/g, '\t'); do { io.o(f.replace(/%-?\d*[sd]/g, () => a.shift() ?? '')); } while (a.length && /%-?\d*[sd]/.test(f)); },
  help(a, io) { io.ln('Commands you can use here:\n' + Object.keys(DESC).sort().join('  ') + '\n\nTry: man ls'); },
  man(a, io) { if (!a[0]) { io.ln('What manual page do you want?\nFor example, try: man ls'); return 1; } if (!DESC[a[0]]) { io.e('No manual entry for ' + a[0] + '\n'); return 16; } io.ln(a[0].toUpperCase() + '(1)\n\nNAME\n    ' + a[0] + ' - ' + DESC[a[0]] + '\n\n(Short version. The real manual is longer: press q to leave it.)'); },
  which(a, io) { let r = 0; for (const x of a) { if (C[x] && !(GATED[x] && !this.pkgs.has(GATED[x]))) io.ln('/usr/bin/' + x); else r = 1; } return r; },
  history(a, io) { this.hist.forEach((h, i) => io.ln(lpad(i + 1, 5) + '  ' + h)); },
  cd(a, io) { if (a.length > 1) throw 'too many arguments'; let p = a[0] || '~'; if (p === '-') { p = this.prev; io.ln(p); } const n = this.node(p); if (!n) throw p + ': No such file or directory'; if (n.t !== 'd') throw p + ': Not a directory'; if (!this.can(n, 1)) throw p + ': Permission denied'; this.prev = this.cwd; this.cwd = this.abs(p); },
  ls(a, io) {
    const o = opts(a), L = o.f.has('l'), all = o.f.has('a') || o.f.has('A'), ps = o.r.length ? o.r : ['.']; let rc = 0;
    const col = (k, n) => !io.tty ? k : n.t === 'd' ? '\x1b[34m' + k + '\x1b[0m' : n.t === 'l' ? '\x1b[36m' + k + '\x1b[0m' : n.m & 0o100 ? '\x1b[32m' + k + '\x1b[0m' : k;
    const show = es => { if (o.f.has('t')) es.sort((x, y) => y[1].mt - x[1].mt); if (o.f.has('S')) es.sort((x, y) => this.size(y[1]) - this.size(x[1])); if (o.f.has('r')) es.reverse(); if (!es.length) return; if (L) es.forEach(([k, n]) => io.ln(modeStr(n) + ' 1 ' + pad(n.o, 8) + ' ' + pad(n.g, 8) + ' ' + lpad(o.f.has('h') ? human(n.t === 'd' ? 4096 : this.size(n)) : n.t === 'd' ? 4096 : this.size(n), 6) + ' ' + dateStr(n.mt) + ' ' + col(k, n) + (n.t === 'l' ? ' -> ' + n.to : ''))); else io.ln(es.map(([k, n]) => col(k, n)).join(io.tty && !o.f.has('1') ? '  ' : '\n')); };
    const fs = [], ds = []; for (const p of ps) { const n = this.node(p, L); if (!n) { io.e("ls: cannot access '" + p + "': No such file or directory\n"); rc = 2; } else if (n.t === 'd' && !o.f.has('d')) ds.push([p, n]); else fs.push([p, n]); }
    show(fs); const dir = (p, n, head) => { if (!this.can(n, 4)) { io.e("ls: cannot open directory '" + p + "': Permission denied\n"); rc = 2; return; } if (head) io.ln((fs.length || head > 1 ? '\n' : '') + p + ':'); const es = Object.keys(n.c).sort((x, y) => x.replace(/^\./, '').localeCompare(y.replace(/^\./, ''))).filter(k => all || k[0] !== '.').map(k => [k, n.c[k]]); if (o.f.has('a')) es.unshift(['.', n], ['..', n]); show(es); if (o.f.has('R')) es.filter(e => e[1].t === 'd' && e[0][0] !== '.').forEach(e => dir(p + '/' + e[0], e[1], 2)); };
    ds.forEach(([p, n], i) => dir(p, n, ps.length > 1 || o.f.has('R') ? i + 1 : 0)); return rc;
  },
  cat(a, io) { const o = opts(a); const I = inputs(this, io, o.r, 'cat'); let n = 0; for (const [, s] of I) io.o(o.f.has('n') ? lines(s).map(l => lpad(++n, 6) + '  ' + l + '\n').join('') : s); return I.bad ? 1 : 0; },
  tac(a, io) { for (const [, s] of inputs(this, io, a, 'tac')) io.o(lines(s).reverse().map(l => l + '\n').join('')); },
  less(a, io) { const r = C.cat.call(this, a, io); if (!r && io.tty) io.ln('(END)  In a real terminal: space = next page, /word = search, q = quit'); return r; },
  head(a, io) { return headTail(this, a, io, false); }, tail(a, io) { return headTail(this, a, io, true); },
  truncate(a) { const o = opts(a, 's'); if (!o.r.length || o.v.s == null) throw 'use it like this: truncate -s 0 file'; for (const p of o.r) this.write(p, ''); },
  touch(a) { if (!a.length) throw 'missing file operand'; for (const p of a) { const n = this.node(p); if (n) n.mt = Date.now(); else this.write(p, ''); } },
  mkdir(a) { const o = opts(a, 'm'); if (!o.r.length) throw 'missing operand'; for (const p of o.r) { const mk = q => this.put(q, D({}, { o: this.user, g: this.user, mt: Date.now() })); if (o.f.has('p')) { let q = ''; for (const s of this.abs(p).split('/').filter(Boolean)) { q += '/' + s; const n = this.node(q); if (!n) mk(q); else if (n.t !== 'd') throw "cannot create directory '" + p + "': Not a directory"; } } else { if (this.node(p)) throw "cannot create directory '" + p + "': File exists"; if (!this.node(this.split(p)[0])) throw "cannot create directory '" + p + "': No such file or directory"; mk(p); } } },
  rmdir(a) { for (const p of a) { const n = this.node(p); if (!n) throw "failed to remove '" + p + "': No such file or directory"; if (n.t !== 'd') throw "failed to remove '" + p + "': Not a directory"; if (Object.keys(n.c).length) throw "failed to remove '" + p + "': Directory not empty"; this.del(p); } },
  rm(a, io) { const o = opts(a); if (!o.r.length && !o.f.has('f')) throw 'missing operand'; let rc = 0; for (const p of o.r) { const A = this.abs(p); if (A === '/') { io.e('rm: it is dangerous to operate recursively on \'/\'\n'); rc = 1; continue; } const n = this.node(p, true); if (!n) { if (!o.f.has('f')) { io.e("rm: cannot remove '" + p + "': No such file or directory\n"); rc = 1; } continue; } if (n.t === 'd' && !o.f.has('r') && !o.f.has('R')) { io.e("rm: cannot remove '" + p + "': Is a directory\n"); rc = 1; continue; } if ((this.cwd + '/').startsWith(A + '/')) { io.e("rm: refusing to remove the folder you are standing in: '" + p + "'\n"); rc = 1; continue; } this.del(p); } return rc; },
  cp(a) { const o = opts(a); if (o.r.length < 2) throw 'missing destination file operand'; const d = o.r.pop(), dn = this.node(d); if (o.r.length > 1 && !(dn && dn.t === 'd')) throw "target '" + d + "' is not a directory"; for (const s of o.r) { const n = this.node(s); if (!n) throw "cannot stat '" + s + "': No such file or directory"; if (n.t === 'd' && !o.f.has('r') && !o.f.has('R') && !o.f.has('a')) throw "-r not specified; omitting directory '" + s + "'"; if (n.t === 'f' && !this.can(n, 4)) throw "cannot open '" + s + "' for reading: Permission denied"; const c = this.clone(n); this.put(dn && dn.t === 'd' ? d + '/' + this.split(s)[1] : d, c); } },
  mv(a) { const o = opts(a); if (o.r.length < 2) throw 'missing destination file operand'; const d = o.r.pop(), dn = this.node(d); if (o.r.length > 1 && !(dn && dn.t === 'd')) throw "target '" + d + "' is not a directory"; for (const s of o.r) { const n = this.node(s, true); if (!n) throw "cannot stat '" + s + "': No such file or directory"; const t = dn && dn.t === 'd' ? this.abs(d + '/' + this.split(s)[1]) : this.abs(d); if (t === this.abs(s)) throw "'" + s + "' and '" + d + "' are the same file"; if (t.startsWith(this.abs(s) + '/')) throw "cannot move '" + s + "' to a subdirectory of itself"; if (!this.can(this.node(this.split(t)[0]) || n, 2)) throw "cannot move '" + s + "': Permission denied"; this.del(s); this.put(t, n); } },
  ln(a) { const o = opts(a); if (o.r.length < 2) throw 'missing file operand'; const [t, l] = o.r; if (o.f.has('s')) { if (this.node(l, true) && !o.f.has('f')) throw "failed to create symbolic link '" + l + "': File exists"; this.put(l, { t: 'l', to: t, m: 0o777, o: this.user, g: this.user, mt: Date.now() }); } else { const n = this.node(t); if (!n) throw "failed to access '" + t + "': No such file or directory"; if (n.t === 'd') throw t + ': hard link not allowed for directory'; this.put(l, n); } },
  readlink(a, io) { const n = this.node(a[a.length - 1], true); if (n && n.t === 'l') io.ln(n.to); else return 1; },
  grep(a, io) {
    const o = opts(a, 'eABCm'), p = o.v.e ?? o.r.shift(); if (p == null) { io.e('Usage: grep [OPTION]... PATTERNS [FILE]...\n'); return 2; }
    let fs = o.r; const rec = o.f.has('r') || o.f.has('R'); let I;
    if (rec) { I = []; for (const f of fs.length ? fs : ['.']) { const n = this.node(f); if (!n) { io.e('grep: ' + f + ': No such file or directory\n'); continue; } this.walk(f, n, (q, k) => { if (k.t === 'f') { if (this.can(k, 4)) I.push([q, k.x]); else io.e('grep: ' + q + ': Permission denied\n'); } }); } }
    else { fs = fs.filter(f => { const n = this.node(f); if (n && n.t === 'd') { io.e('grep: ' + f + ': Is a directory\n'); return false; } return true; }); if (!fs.length && o.r.length) return 2; I = inputs(this, io, fs, 'grep'); }
    let hit = 0; const A = +(o.v.A || o.v.C || 0), B = +(o.v.B || o.v.C || 0), many = (rec || I.length > 1) && !o.f.has('h');
    for (const [n, s] of I) { const L = lines(s), re = rx(p, o.f.has('E'), o.f.has('i'), o.f.has('w')), M = L.map(l => { re.lastIndex = 0; return re.test(l) !== o.f.has('v'); }), c = M.filter(Boolean).length; hit += c; const pre = many ? n + ':' : ''; if (o.f.has('q')) continue; if (o.f.has('l')) { if (c) io.ln(n); continue; } if (o.f.has('c')) { io.ln(pre + c); continue; } L.forEach((l, i) => { let sh = M[i]; for (let k = 1; k <= A && !sh; k++) sh = M[i - k]; for (let k = 1; k <= B && !sh; k++) sh = M[i + k]; if (!sh) return; const q = pre + (o.f.has('n') ? (i + 1) + ':' : ''); if (o.f.has('o')) (l.match(re) || []).forEach(m => io.ln(q + m)); else io.ln(q + (io.tty && !o.f.has('v') ? l.replace(re, m => m ? '\x1b[31m' + m + '\x1b[0m' : m) : l)); }); }
    return hit ? 0 : 1;
  },
  egrep(a, io) { return C.grep.call(this, ['-E', ...a], io); },
  find(a, io) {
    const ps = []; while (a.length && a[0][0] !== '-') ps.push(a.shift()); if (!ps.length) ps.push('.'); const T = []; let act = null, max = 99;
    for (let i = 0; i < a.length; i++) { const k = a[i], v = a[i + 1], sg = v && v[0], num = v && parseFloat(v.replace(/^[+-]/, '')), cmp = (x, n) => sg === '+' ? x > n : sg === '-' ? x < n : Math.floor(x) === n;
      if (k === '-name' || k === '-iname') { if (v == null) throw "missing argument to '" + k + "'"; const r = new RegExp(wild(v).source, k === '-iname' ? 'i' : ''); T.push(q => r.test(q.split('/').pop())); i++; } else if (k === '-type') { T.push((q, n) => n.t === v); i++; } else if (k === '-size') { const u = unhuman(v.replace(/^[+-]/, '').toUpperCase()); T.push((q, n) => n.t === 'f' && (sg === '+' ? this.size(n) > u : sg === '-' ? this.size(n) < u : this.size(n) === u)); i++; } else if (k === '-mtime') { T.push((q, n) => cmp((Date.now() - n.mt) / DAY - (sg === '+' ? 1 : 0), num)); i++; } else if (k === '-mmin') { T.push((q, n) => cmp((Date.now() - n.mt) / 6e4, num)); i++; } else if (k === '-user') { T.push((q, n) => n.o === v); i++; } else if (k === '-perm') { const m = parseInt(v.replace(/^[-/]/, ''), 8); T.push((q, n) => v[0] === '-' ? (n.m & m) === m : n.m === m); i++; } else if (k === '-empty') T.push((q, n) => n.t === 'f' ? !this.size(n) : !Object.keys(n.c || {}).length); else if (k === '-maxdepth') { max = num; i++; } else if (k === '-delete') act = q => this.del(q); else if (k === '-exec') { const c = []; i++; while (i < a.length && a[i] !== ';' && a[i] !== '+') c.push(a[i++]); if (i >= a.length) throw "missing argument to '-exec' (end it with \;)"; act = q => this.call(c.map(x => x.replace(/\{\}/g, q)), { o: io.o, e: io.e }, { s: '' }); } else if (k === '-print' || k === '-a') { } else throw "unknown predicate '" + k + "'"; }
    let rc = 0; for (const p of ps) { const n = this.node(p); if (!n) { io.e("find: '" + p + "': No such file or directory\n"); rc = 1; continue; } const H = []; const go = (q, k, d) => { if (T.every(t => t(q, k))) H.push(q); if (k.t === 'd' && d < max) { if (!this.can(k, 4)) { io.e("find: '" + q + "': Permission denied\n"); rc = 1; return; } for (const c of Object.keys(k.c).sort()) go((q === '/' ? '' : q) + '/' + c, k.c[c], d + 1); } }; go(p === '/' ? p : p.replace(/\/$/, ''), n, 0); H.forEach(act || (q => io.ln(q))); } return rc;
  },
  wc(a, io) { const o = opts(a), I = inputs(this, io, o.r, 'wc'), all = !o.f.size; const T = [0, 0, 0]; const f = (v, n) => { const c = []; if (all || o.f.has('l')) c.push(v[0]); if (all || o.f.has('w')) c.push(v[1]); if (all || o.f.has('c')) c.push(v[2]); io.ln((c.length > 1 ? c.map(x => lpad(x, 4)).join(' ') : c[0]) + (n ? ' ' + n : '')); }; for (const [n, s] of I) { const v = [(s.match(/\n/g) || []).length, (s.match(/\S+/g) || []).length, s.length]; v.forEach((x, i) => T[i] += x); f(v, n); } if (I.length > 1) f(T, 'total'); },
  sort(a, io) { const o = opts(a, 'kt'); let L = inputs(this, io, o.r, 'sort').flatMap(x => lines(x[1])); const k = o.v.k ? parseInt(o.v.k) : 0, num = o.f.has('n') || /n/.test(o.v.k || ''), key = l => k ? (o.v.t ? l.split(o.v.t) : l.trim().split(/\s+/))[k - 1] || '' : l; L.sort((x, y) => { x = key(x); y = key(y); return o.f.has('h') ? unhuman(x) - unhuman(y) : num ? (parseFloat(x) || 0) - (parseFloat(y) || 0) : x < y ? -1 : x > y ? 1 : 0; }); if (o.f.has('r') || /r/.test(o.v.k || '')) L.reverse(); if (o.f.has('u')) L = [...new Set(L)]; L.forEach(l => io.ln(l)); },
  uniq(a, io) { const o = opts(a), R = []; for (const [, s] of inputs(this, io, o.r, 'uniq')) for (const l of lines(s)) { if (R.length && R[R.length - 1][1] === l) R[R.length - 1][0]++; else R.push([1, l]); } R.filter(r => o.f.has('d') ? r[0] > 1 : o.f.has('u') ? r[0] === 1 : true).forEach(r => io.ln(o.f.has('c') ? lpad(r[0], 7) + ' ' + r[1] : r[1])); },
  cut(a, io) { const o = opts(a, 'dfc'), sp = o.v.f || o.v.c; if (!sp) throw 'you must specify a list of bytes, characters, or fields'; const want = n => sp.split(',').some(r => { const m = /^(\d*)(-?)(\d*)$/.exec(r); return m && (m[2] ? n >= (+m[1] || 1) && n <= (+m[3] || 1e9) : n === +m[1]); }), d = o.v.d || '\t'; for (const [, s] of inputs(this, io, o.r, 'cut')) for (const l of lines(s)) io.ln(o.v.c ? [...l].filter((_, i) => want(i + 1)).join('') : l.includes(d) ? l.split(d).filter((_, i) => want(i + 1)).join(d) : l); },
  tr(a, io) { const o = opts(a), ex = s => (s || '').replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:space:\]/g, ' \n\t').replace(/\\n/g, '\n').replace(/(.)-(.)/g, (_, x, y) => { let r = ''; for (let c = x.charCodeAt(0); c <= y.charCodeAt(0); c++) r += String.fromCharCode(c); return r; }), A = ex(o.r[0]), B = ex(o.r[1]); let s = strip(io.in.s); if (o.f.has('d')) s = [...s].filter(c => !A.includes(c)).join(''); else if (B) s = [...s].map(c => { const i = A.indexOf(c); return i < 0 ? c : B[Math.min(i, B.length - 1)]; }).join(''); if (o.f.has('s')) { const S = B || A; s = [...s].filter((c, i, z) => !(S.includes(c) && z[i - 1] === c)).join(''); } io.o(s); },
  sed(a, io) {
    const o = opts(a, 'e'), sc = o.v.e ?? o.r.shift(); if (!sc) throw 'no script specified'; const q = o.f.has('n');
    const cm = sc.split(/;(?![^/]*\/[^/]*$)/).map(s => { s = s.trim(); const m = /^(?:(\d+|\$)(?:,(\d+|\$))?|\/((?:\\.|[^/])*)\/)?\s*(?:([pd])|s(.)(.*))$/.exec(s); if (!m) throw "unsupported command here: '" + s + "'"; const c = { a: m[1], b: m[2], re: m[3] != null ? rx(m[3].replace(/\\\//g, '/'), o.f.has('E')) : null, op: m[4] || 's' }; if (m[5]) { const P = []; let x = ''; for (let i = 0; i < m[6].length; i++) { if (m[6][i] === '\\' && m[6][i + 1] === m[5]) { x += m[5]; i++; } else if (m[6][i] === m[5]) { P.push(x); x = ''; } else x += m[6][i]; } if (P.length < 2) throw "unterminated 's' command (it needs three separators: s/old/new/)"; c.f = rx(P[0], o.f.has('E') || o.f.has('r'), /i/i.test(x)); if (!x.includes('g')) c.f = new RegExp(c.f.source, c.f.flags.replace('g', '')); c.t = P[1].replace(/\$/g, '$$').replace(/\\(\d)/g, '$$1').replace(/(^|[^\\])&/g, '$1$&'); if (typeof c.t === "string") c.t = c.t.replace(/\\n/g, "\n"); c.pr = x.includes('p'); } return c; });
    const go = s => { const L = lines(s), out = []; L.forEach((l, i) => { let del = false; const n = v => v === '$' ? L.length : +v; for (const c of cm) { if (c.re) { c.re.lastIndex = 0; if (!c.re.test(l)) continue; } else if (c.a && !(c.b ? i + 1 >= n(c.a) && i + 1 <= n(c.b) : i + 1 === n(c.a))) continue; if (c.op === 'd') { del = true; break; } if (c.op === 'p') out.push(l); else { const z = l.replace(c.f, c.t); if (c.pr && z !== l) out.push(z); l = z; } } if (!del && !q) out.push(l); }); return out.map(l => l + '\n').join(''); };
    if (o.f.has('i')) { if (!o.r.length) throw 'no input files'; for (const f of o.r) this.write(f, go(this.read(f))); } else for (const [, s] of inputs(this, io, o.r, 'sed')) io.o(go(s));
  },
  awk(a, io) {
    const o = opts(a, 'Fv'), src = o.r.shift(); if (!src) throw 'no program given'; const sep = o.v.F; const V = { NR: 0, NF: 0, OFS: ' ' }; if (o.v.v) { const [k, v] = o.v.v.split('='); V[k] = isNaN(v) ? v : +v; } let Fd = [];
    const bad = 'this practice awk knows conditions, print, + and +=, and END. Check quotes and braces'; const lit = s => { const L = []; return [s.replace(/"(?:\\.|[^"])*"/g, m => { L.push(m); return '\u0001' + (L.length - 1) + '\u0002'; }), L]; };
    const num = x => x !== '' && !isNaN(x) ? +x : x ?? ''; const js = s => { let [t, L] = lit(s); t = t.replace(/(^|[\s(!&|])\/((?:\\.|[^/])+)\//g, (_, p, r) => { L.push('/' + r + '/.test(_f(0))'); return p + '\u0001' + (L.length - 1) + '\u0002'; }); t = t.replace(/\$NF/g, '_f(NF)').replace(/\$(\d+)/g, '_f($1)').replace(/([\w().]+)\s*~\s*\u0001(\d+)\u0002/g, (_, l, i) => L[i].replace('_f(0)', l)).replace(/([)\w\u0002])\s+(?=[\u0001_])/g, '$1+').replace(/\u0002(?=[\u0001_])/g, '\u0002+').replace(/([)\w])(?=\u0001)/g, '$1+'); return t.replace(/\u0001(\d+)\u0002/g, (_, i) => L[i]); };
    const px = new Proxy(V, { has: (t, k) => k !== '_f' && typeof k === 'string', get: (t, k) => k === Symbol.unscopables ? undefined : t[k] ?? 0 }); const ev = (s, out) => { try { return Function('V', '_f', '_o', 'with(V){' + (out ? '' : 'return (') + s + (out ? '' : ')') + '}')(px, i => i === 0 ? cur : num(Fd[i - 1] ?? ''), out); } catch { throw bad; } }; let cur = '';
    const [ms, ML] = [src, 0], R = []; const re = /([^{}]*)\{([^{}]*)\}/g; let m, endI = 0; while ((m = re.exec(ms))) { R.push([m[1].trim(), m[2]]); endI = re.lastIndex; } if (!R.length) R.push([src.trim(), 'print $0']); else if (src.slice(endI).trim()) throw bad;
    const act = b => { for (let s of b.split(/;|\n/)) { s = s.trim(); if (!s) continue; const p = /^print\b\s*(.*)$/.exec(s); if (p) { const parts = []; let q = false, c = '', d = 0; for (const ch of p[1]) { if (ch === '"') q = !q; if (!q && ch === '(') d++; if (!q && ch === ')') d--; if (ch === ',' && !q && !d) { parts.push(c); c = ''; } else c += ch; } if (c.trim()) parts.push(c); io.ln(parts.length ? parts.map(x => ev(js(x))).join(V.OFS) : cur); } else ev(js(s), []); } };
    R.filter(r => r[0] === 'BEGIN').forEach(r => act(r[1])); for (const [, s] of inputs(this, io, o.r, 'awk')) for (const l of lines(s)) { cur = l; Fd = sep ? l.split(sep.length > 1 ? new RegExp(sep) : sep) : l.trim().split(/\s+/); V.NR++; V.NF = Fd.length; for (const r of R) if (r[0] !== 'BEGIN' && r[0] !== 'END' && (!r[0] || ev(js(r[0])))) act(r[1]); } R.filter(r => r[0] === 'END').forEach(r => act(r[1]));
  },
  xargs(a, io) { let n = 0, I = null; while (a[0] && a[0][0] === '-') { const x = a.shift(); if (x.startsWith('-n')) n = +(x.slice(2) || a.shift()); else if (x.startsWith('-I')) I = x.slice(2) || a.shift(); } const c = a.length ? a : ['echo'], s = { o: io.o, e: io.e }; let rc = 0; const go = x => { this.call(x, s, { s: '' }); if (this.code) rc = 123; }; if (I) lines(io.in.s).forEach(l => go(c.map(x => x.split(I).join(l.trim())))); else { const w = strip(io.in.s).split(/\s+/).filter(Boolean); if (n) for (let i = 0; i < w.length; i += n) go([...c, ...w.slice(i, i + n)]); else go([...c, ...w]); } return rc; },
  tee(a, io) { const o = opts(a); for (const f of o.r) this.write(f, strip(io.in.s), o.f.has('a')); io.o(io.in.s); },
  diff(a, io) { const o = opts(a), x = lines(this.read(o.r[0])), y = lines(this.read(o.r[1])); let d = 0; for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) { d = 1; io.ln((i + 1) + 'c' + (i + 1)); if (x[i] != null) io.ln('< ' + x[i]); io.ln('---'); if (y[i] != null) io.ln('> ' + y[i]); } return d; },
  chmod(a) { const o = { r: a.filter((x, i) => !/^-[Rv]+$/.test(x)), R: a.some(x => /^-v?R/.test(x)) }, m = o.r.shift(); if (!m || !o.r.length) throw 'missing operand'; for (const p of o.r) { const n = this.node(p); if (!n) throw "cannot access '" + p + "': No such file or directory"; const set = k => { if (this.user !== 'root' && k.o !== this.user) throw "changing permissions of '" + p + "': Operation not permitted"; if (/^[0-7]{3,4}$/.test(m)) k.m = parseInt(m, 8); else for (const c of m.split(',')) { const z = /^([ugoa]*)([+\-=])([rwxst]*)$/.exec(c); if (!z) throw "invalid mode: '" + m + "'"; { const sp = (z[3].includes('s') ? (/u|a/.test(z[1]) || !z[1] ? 0o4000 : 0) | (/g|a/.test(z[1]) || !z[1] ? 0o2000 : 0) : 0) | (z[3].includes('t') ? 0o1000 : 0); if (sp) k.m = z[2] === '-' ? k.m & ~sp : k.m | sp; } const b = (z[3].includes('r') ? 4 : 0) | (z[3].includes('w') ? 2 : 0) | (z[3].includes('x') ? 1 : 0), w = z[1] && z[1] !== 'a' ? z[1] : 'ugo'; for (const [u, s] of [['u', 6], ['g', 3], ['o', 0]]) if (w.includes(u)) k.m = z[2] === '+' ? k.m | b << s : z[2] === '-' ? k.m & ~(b << s) : (k.m & ~(7 << s)) | b << s; } }; if (o.R) this.walk(p, n, (q, k) => set(k)); else set(n); } },
  chown(a) { const o = opts(a), [u, g] = (o.r.shift() || '').split(':'); if (!o.r.length) throw 'missing operand'; for (const p of o.r) { const n = this.node(p); if (!n) throw "cannot access '" + p + "': No such file or directory"; if (this.user !== 'root') throw "changing ownership of '" + p + "': Operation not permitted"; if (u && !this.groups[u] && u !== 'www-data') throw "invalid user: '" + u + "'"; const s = k => { if (u) k.o = u; if (g) k.g = g; }; if (o.f.has('R')) this.walk(p, n, (q, k) => s(k)); else s(n); } },
  chgrp(a) { return C.chown.call(this, [':' + a[0], ...a.slice(1)]); },
  sudo(a, io) { if (!a.length) throw 'a command is needed, for example: sudo apt update'; if (!(this.groups[this.user] || []).includes('sudo') && this.user !== 'root') throw this.user + ' is not in the sudoers file'; if (a[0] === '-u') { const u = a[1], o = this.user; if (!this.groups[u]) throw 'unknown user ' + u; this.user = u; try { this.call(a.slice(2), io, io.in); } finally { this.user = o; } return this.code; } if (a[0] === '-l') { io.ln('User ' + this.user + ' may run the following commands: (ALL : ALL) ALL'); return; } if (a[0] === 'cd') throw 'cd: command not found (cd is part of the shell, not a program)'; const o = this.user; this.user = 'root'; try { this.call(a, io, io.in); } finally { if (this.user === 'root') this.user = o; } return this.code; },
  useradd(a) { this.needRoot(); const o = opts(a, 'sGgd'), u = o.r[0]; if (!u) throw 'a user name is needed'; if (this.groups[u]) throw "user '" + u + "' already exists"; this.groups[u] = [u, ...(o.v.G ? o.v.G.split(',') : [])]; const e = this.root.c.etc.c; e.passwd.x += u + ':x:1001:1001::/home/' + u + ':' + (o.v.s || '/bin/sh') + '\n'; e.group.x += u + ':x:1001:\n'; if (o.f.has('m')) this.root.c.home.c[u] = own(D({}, { m: 0o750 }), u); },
  adduser(a, io) { C.useradd.call(this, ['-m', a[0]], io); io.ln("Adding user '" + a[0] + "' ... done"); },
  userdel(a) { this.needRoot(); const o = opts(a), u = o.r[0]; if (!this.groups[u]) throw "user '" + u + "' does not exist"; delete this.groups[u]; const p = this.root.c.etc.c.passwd; p.x = lines(p.x).filter(l => !l.startsWith(u + ':')).map(l => l + '\n').join(''); if (o.f.has('r')) delete this.root.c.home.c[u]; },
  groupadd(a) { this.needRoot(); if (!a[0]) throw 'a group name is needed'; const g = this.root.c.etc.c.group; if (new RegExp('^' + esc(a[0]) + ':', 'm').test(g.x)) throw "group '" + a[0] + "' already exists"; g.x += a[0] + ':x:1002:\n'; },
  usermod(a) { this.needRoot(); const o = opts(a, 'Gsg'), u = o.r[0]; if (!this.groups[u]) throw "user '" + u + "' does not exist"; if (o.v.G) { for (const g of o.v.G.split(',')) if (!new RegExp('^' + esc(g) + ':', 'm').test(this.root.c.etc.c.group.x)) throw "group '" + g + "' does not exist"; this.groups[u] = o.f.has('a') ? [...new Set([...this.groups[u], ...o.v.G.split(',')])] : [u, ...o.v.G.split(',')]; const gf = this.root.c.etc.c.group; gf.x = lines(gf.x).map(l => { const p = l.split(':'); if (o.v.G.split(',').includes(p[0])) p[3] = [...new Set((p[3] || '').split(',').filter(Boolean).concat(u))].join(','); return p.join(':') + '\n'; }).join(''); } },
  passwd(a, io) { if (a[0]) this.needRoot(); io.ln('passwd: password updated successfully (practice mode, nothing to type)'); },
  su(a, io) { throw 'not available here. Use sudo, which is the safer habit anyway'; },
  ps(a, io) { const j = a.join(''); if (/e/.test(j) && /f/.test(j)) { io.ln('UID        PID  PPID CMD'); this.procs.forEach(p => io.ln(pad(p.user, 8) + lpad(p.pid, 6) + lpad(p.pid === 1 ? 0 : p.ppid || 1, 6) + ' ' + p.cmd)); } else if (/a/.test(j)) { io.ln('USER       PID %CPU %MEM STAT COMMAND'); this.procs.forEach(p => io.ln(pad(p.user, 8) + lpad(p.pid, 6) + lpad(p.cpu.toFixed(1), 5) + lpad(p.mem.toFixed(1), 5) + ' ' + pad(p.stat || 'S', 4) + ' ' + p.cmd)); } else { io.ln('    PID TTY      CMD'); this.procs.filter(p => p.user === this.user && (p.cmd === '-bash' || this.jobs.some(j => j.pid === p.pid))).forEach(p => io.ln(lpad(p.pid, 7) + ' pts/0    ' + p.cmd.replace(/^-/, ''))); } },
  top(a, io) { const P = [...this.procs].sort((x, y) => y.cpu - x.cpu), l = (P.reduce((s, p) => s + p.cpu, 0) / 100 + 0.08).toFixed(2); io.ln('top - up 12 days, load average: ' + l + ', 0.40, 0.21\nTasks: ' + P.length + ' total\n\n    PID USER      %CPU  %MEM COMMAND'); P.slice(0, 10).forEach(p => io.ln(lpad(p.pid, 7) + ' ' + pad(p.user, 8) + lpad(p.cpu.toFixed(1), 6) + lpad(p.mem.toFixed(1), 6) + ' ' + p.cmd)); if (io.tty) io.ln('\n(The real top keeps refreshing. Press q to leave it.)'); },
  htop(a, io) { return C.top.call(this, a, io); },
  kill(a, io) { let s = 15; if (a[0] === '-l') { io.ln(' 1) SIGHUP   2) SIGINT   9) SIGKILL  15) SIGTERM  18) SIGCONT  19) SIGSTOP'); return; } if (a[0] && a[0][0] === '-') { const x = a.shift().slice(1).replace(/^SIG/, ''); s = { HUP: 1, INT: 2, KILL: 9, TERM: 15, s: 15 }[x] ?? +x; } if (!a.length) throw 'usage: kill [-signal] pid'; for (const x of a) { const j = x[0] === '%' && this.jobs[x.slice(1) - 1], p = this.procs.find(p => p.pid === (j ? j.pid : +x)); if (!p) throw '(' + x + ') - No such process'; if (this.user !== 'root' && p.user !== this.user) throw '(' + x + ') - Operation not permitted'; if (p.pid === 1) throw '(1) - init cannot be killed'; if (p.pid === 2201) throw '(2201) - that is your own shell, better not'; if (p.stubborn && s !== 9) { p.ignored = true; continue; } if (s !== 1) this.endProc(p); } },
  pkill(a, io) { const o = opts(a.filter(x => x !== '-9')), k = a.includes('-9') ? 9 : 15, P = this.procs.filter(p => p.cmd.includes(o.r[0]) && p.pid > 2300 || p.cmd.includes(o.r[0]) && p.svc); if (!P.length) return 1; P.forEach(p => C.kill.call(this, ['-' + k, String(p.pid)], io)); }, killall(a, io) { return C.pkill.call(this, a, io); },
  pgrep(a, io) { const o = opts(a), P = this.procs.filter(p => p.cmd.includes(o.r[0])); P.forEach(p => io.ln(p.pid + (o.f.has('a') || o.f.has('l') ? ' ' + p.cmd : ''))); return P.length ? 0 : 1; },
  jobs(a, io) { this.jobs.forEach(j => io.ln('[' + j.n + ']  Running                 ' + j.cmd + ' &')); }, fg(a, io) { const j = this.jobs.pop(); if (!j) throw 'no current job'; io.ln(j.cmd); this.procs = this.procs.filter(p => p.pid !== j.pid); }, bg() { }, nohup(a, io) { io.e("nohup: ignoring input and appending output to 'nohup.out'\n"); this.call(a, io, io.in); return this.code; }, sleep() { }, wait() { },
  df(a, io) { const h = opts(a).f.has('h'), f = h ? human : b => Math.round(b / 1024), u = Math.min(this.used(), this.disk); io.ln('Filesystem      Size   Used  Avail Use% Mounted on'); io.ln('/dev/sda1   ' + lpad(f(this.disk), 8) + lpad(f(u), 7) + lpad(f(this.disk - u), 7) + lpad(Math.round(u / this.disk * 100) + '%', 5) + ' /'); io.ln('tmpfs       ' + lpad(f(2 * G), 8) + lpad(f(0), 7) + lpad(f(2 * G), 7) + lpad('0%', 5) + ' /run'); },
  du(a, io) { const o = opts(a, 'd'), max = o.f.has('s') ? 0 : +(o.v['max-depth'] ?? o.v.d ?? 99), f = b => o.f.has('h') ? human(b) : Math.ceil(b / 1024); let rc = 0; for (const p of o.r.length ? o.r : ['.']) { const n = this.node(p); if (!n) { io.e("du: cannot access '" + p + "': No such file or directory\n"); rc = 1; continue; } const go = (q, k, d) => { if (k.t === 'd') for (const c of Object.keys(k.c).sort()) go((q === '/' ? '' : q) + '/' + c, k.c[c], d + 1); if (d <= max && (k.t === 'd' || o.f.has('a') || d === 0)) io.ln(pad(f(this.size(k)), 8) + q); }; go(p.length > 1 ? p.replace(/\/$/, '') : p, n, 0); } return rc; },
  free(a, io) { const P = Math.min(98, 18 + this.procs.reduce((s, p) => s + p.mem, 0)), T = 8; const h = a.some(x => /^-.*h/.test(x)), f = g => h ? g.toFixed(1) + 'Gi' : Math.round(g * 1048576); io.ln('          total     used     free  available'); io.ln('Mem:  ' + lpad(f(T), 9) + lpad(f(T * P / 100), 9) + lpad(f(T * (100 - P) / 200), 9) + lpad(f(T * (100 - P) / 100), 11)); { const sw = this.swap ?? 2; io.ln('Swap: ' + lpad(f(sw), 9) + lpad(f(0), 9) + lpad(f(sw), 9)); }; },
  uptime(a, io) { const l = (this.procs.reduce((s, p) => s + p.cpu, 0) / 100 + 0.08).toFixed(2); io.ln(' 09:41:00 up 12 days,  3:07,  1 user,  load average: ' + l + ', 0.40, 0.21'); },
  nproc(a, io) { io.ln('2'); },
  file(a, io) { for (const p of a) { const n = this.node(p, true); io.ln(p + ': ' + (!n ? 'cannot open (No such file or directory)' : n.t === 'd' ? 'directory' : n.t === 'l' ? 'symbolic link to ' + n.to : n.tar ? 'gzip compressed data' : !n.x ? 'empty' : n.x.startsWith('#!') ? 'Bourne-Again shell script, ASCII text executable' : 'ASCII text')); } },
  stat(a, io) { const n = this.node(a[a.length - 1]); if (!n) throw "cannot statx '" + a[0] + "': No such file or directory"; if (a[0] === '-c' && a.length > 2) { io.ln(a[1].replace('%a', n.m.toString(8)).replace('%U', n.o).replace('%G', n.g).replace('%n', a[2]).replace('%s', this.size(n))); return; } io.ln(`  File: ${a[0]}\n  Size: ${this.size(n)}   ${n.t === 'd' ? 'directory' : 'regular file'}\nAccess: (0${n.m.toString(8)}/${modeStr(n)})  Uid: ${n.o}  Gid: ${n.g}\nModify: ${dateStr(n.mt)}`); },
  tree(a, io) { const p = a.find(x => x[0] !== '-') || '.', n = this.node(p); if (!n) throw p + ': No such file or directory'; io.ln(p); const go = (k, pre) => { const K = Object.keys(k.c).filter(x => x[0] !== '.').sort(); K.forEach((x, i) => { const e = i === K.length - 1; io.ln(pre + (e ? '└── ' : '├── ') + x); if (k.c[x].t === 'd') go(k.c[x], pre + (e ? '    ' : '│   ')); }); }; go(n, ''); },
  env(a, io) { for (const k of this.exported) if (this.vars[k] != null) io.ln(k + '=' + this.vars[k]); }, printenv(a, io) { if (a[0]) { if (!this.exported.has(a[0])) return 1; io.ln(this.vars[a[0]]); } else C.env.call(this, a, io); },
  export(a, io) { for (const x of a) { const i = x.indexOf('='); if (i > 0) { this.vars[x.slice(0, i)] = x.slice(i + 1); this.exported.add(x.slice(0, i)); } else this.exported.add(x); } }, unset(a) { a.forEach(k => { delete this.vars[k]; this.exported.delete(k); }); }, alias() { }, set(a) { if (!this.script) return; a.forEach((x, i) => { if (x[0] !== '-' && x[0] !== '+') return; const on = x[0] === '-'; if (x.includes('e')) this.errexit = on; if (x.includes('u')) this.nounset = on; if (x.endsWith('o') && a[i + 1] === 'pipefail') this.pipefail = on; }); },
  trap(a) { if (a.includes('EXIT')) this.onexit = a[0]; }, return(a) { throw { ret: a[0] != null ? +a[0] : this.code }; },
  local(a) { if (!this.loc) throw 'can only be used in a function'; for (const x of a) { const i = x.indexOf('='), k = i < 0 ? x : x.slice(0, i); if (!(k in this.loc)) this.loc[k] = this.vars[k]; this.vars[k] = i < 0 ? '' : x.slice(i + 1); } },
  exit(a) { throw { exit: a[0] != null ? +a[0] : this.code }; }, logout() { throw { exit: 0 }; },
  bash(a, io) { if (a[0] === '-c') { this.exec(parse(a[1] || ''), io, io.in); return this.code; } if (a[0] === '-n') { try { parse(this.read(a[1])); } catch (e) { if (e instanceof SyntaxError) throw a[1] + ': syntax error: ' + e.message; throw e; } return; } if (a[0] === '-x') a.shift(); if (!a[0]) { return; } return this.script_(a[0], a.slice(1), io); }, sh(a, io) { return C.bash.call(this, a, io); },
  source(a, io) { const e = parse(this.read(a[0])); this.exec(e, io, io.in); return this.code; }, '.'(a, io) { return C.source.call(this, a, io); },
  read(a, io) { const o = opts(a, 'p'); if (!io.in.s) return 1; const i = io.in.s.indexOf('\n'), l = i < 0 ? io.in.s : io.in.s.slice(0, i); io.in.s = i < 0 ? '' : io.in.s.slice(i + 1); const w = l.trim().split(/\s+/), V = o.r.length ? o.r : ['REPLY']; V.forEach((v, k) => this.vars[v] = k === V.length - 1 ? w.slice(k).join(' ') : w[k] || ''); },
  test(a) { let neg = false; if (a[0] === '!') { neg = true; a = a.slice(1); } const t = () => { let k; if ((k = a.indexOf('-a')) > 0) return !C.test.call(this, a.slice(0, k)) && !C.test.call(this, a.slice(k + 1)); if (a.length === 0) return false; if (a.length === 1) return a[0] !== ''; if (a.length === 2) { const n = this.node(a[1]); switch (a[0]) { case '-f': return !!n && n.t === 'f'; case '-d': return !!n && n.t === 'd'; case '-e': return !!n; case '-s': return !!n && this.size(n) > 0; case '-r': return !!n && this.can(n, 4); case '-w': return !!n && this.can(n, 2); case '-x': return !!n && this.can(n, 1); case '-z': return a[1] === ''; case '-n': return a[1] !== ''; } throw a[0] + ': unary operator expected'; } const [x, op, y] = a; switch (op) { case '=': case '==': return x === y; case '!=': return x !== y; case '-eq': return +x === +y; case '-ne': return +x !== +y; case '-gt': return +x > +y; case '-ge': return +x >= +y; case '-lt': return +x < +y; case '-le': return +x <= +y; } throw op + ': binary operator expected'; }; return t() !== neg ? 0 : 1; },
  '['(a) { if (a[a.length - 1] !== ']') throw "missing ']' (leave a space before it)"; return C.test.call(this, a.slice(0, -1)); }, '[['(a) { return C.test.call(this, a.slice(0, -1)); },
  seq(a, io) { const [s, st, e] = a.length === 1 ? [1, 1, +a[0]] : a.length === 2 ? [+a[0], 1, +a[1]] : a.map(Number); if (!st || Math.abs((e - s) / st) > 5000) throw RangeError(); for (let i = s; st > 0 ? i <= e : i >= e; i += st) io.ln(i); },
  basename(a, io) { let b = a[0].replace(/\/$/, '').split('/').pop(); if (a[1] && b.endsWith(a[1])) b = b.slice(0, -a[1].length); io.ln(b); }, dirname(a, io) { const i = a[0].lastIndexOf('/'); io.ln(i < 0 ? '.' : a[0].slice(0, i) || '/'); },
  tar(a, io) { let f = a.shift() || ''; f = f.replace(/^-/, ''); const C_ = a.indexOf('-C'); let dst = '.'; if (C_ >= 0) { dst = a[C_ + 1]; a.splice(C_, 2); } const ar = a.shift(); if (!f.includes('f') || !ar) throw 'use -f to name the archive, for example: tar -czf backup.tar.gz folder'; if (f.includes('c')) { if (!a.length) throw 'cowardly refusing to create an empty archive'; const t = {}; let z = 0; for (const p of a) { const n = this.node(p); if (!n) throw p + ': Cannot stat: No such file or directory'; t[p.replace(/^\//, '').replace(/\/$/, '')] = this.clone(n); z += this.size(n); if (f.includes('v')) io.ln(p); } this.put(ar, F('(compressed data)', { o: this.user, g: this.user, tar: t, size: Math.ceil(z / 3) || 45, mt: Date.now() })); } else { const n = this.node(ar); if (!n) throw ar + ': Cannot open: No such file or directory'; if (!n.tar) throw 'This does not look like a tar archive'; for (const k in n.tar) { if (f.includes('t') || f.includes('v')) this.walk(k, n.tar[k], (q, m) => io.ln(q + (m.t === 'd' ? '/' : ''))); if (f.includes('x')) { const par = k.split('/').slice(0, -1).join('/'); if (par) C.mkdir.call(this, ['-p', dst + '/' + par]); this.put(dst + '/' + k, this.clone(n.tar[k])); } } } },
  apt(a, io) { const o = opts(a), [c, ...p] = o.r; if (c === 'update') { this.needRoot('could not open lock file, are you root?'); this.aptFresh = true; io.ln('Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease\nReading package lists... Done'); } else if (c === 'install' || c === 'remove' || c === 'purge') { this.needRoot('could not open lock file /var/lib/dpkg/lock-frontend, are you root?'); for (const k of p) { if (c === 'install') { if (!this.aptFresh || !(this.repo.includes(k) || this.pkgs.has(k))) { io.e('E: Unable to locate package ' + k + '\n'); return 100; } if (this.pkgs.has(k)) { io.ln(k + ' is already the newest version.'); continue; } this.pkgs.add(k); if (k === 'nginx') { this.addNginx(); this.startSvc('nginx'); } io.ln('Unpacking ' + k + ' ...\nSetting up ' + k + ' ... Done'); } else { if (this.services[k]) this.stopSvc(k), delete this.services[k]; this.pkgs.delete(k); io.ln('Removing ' + k + ' ... Done'); } } } else if (c === 'upgrade') { this.needRoot(); io.ln('0 upgraded, 0 newly installed.'); } else if (c === 'list') { [...this.pkgs].forEach(k => io.ln(k + '/noble [installed]')); } else if (c === 'search') { this.repo.filter(k => k.includes(p[0] || '')).forEach(k => io.ln(k + '/noble')); } else throw 'try: apt update, apt install NAME, apt remove NAME'; }, 'apt-get'(a, io) { return C.apt.call(this, a, io); }, dpkg(a, io) { [...this.pkgs].forEach(k => io.ln('ii  ' + k)); },
  yum() { throw 'this machine is Ubuntu, so it uses apt. On Red Hat you would use dnf or yum'; },
  systemctl(a, io) { const o = opts(a), [c, n0] = o.r; if (c === 'daemon-reload') { this.needRoot(); return; } if (!c || c === 'list-units') { for (const k in this.services) { const s = this.services[k]; if (o.f.has('failed') && !s.failed) continue; io.ln(pad(k + '.service', 18) + pad(s.active ? 'active' : s.failed ? 'failed' : 'inactive', 10) + s.desc); } return; } const n = (n0 || '').replace(/\.service$/, ''), s = this.services[n]; if (!s) { io.e('Unit ' + (n || '?') + '.service could not be found.\n'); return 4; } if (c === 'status') { io.ln((s.active ? '\x1b[32m●\x1b[0m ' : s.failed ? '\x1b[31m×\x1b[0m ' : '○ ') + n + '.service - ' + s.desc + '\n     Loaded: loaded (/lib/systemd/system/' + n + '.service; ' + (s.enabled ? 'enabled' : 'disabled') + ')\n     Active: ' + (s.active ? '\x1b[32mactive (running)\x1b[0m' : s.failed ? '\x1b[31mfailed\x1b[0m (Result: exit-code)' : 'inactive (dead)') + (s.active ? '\n   Main PID: ' + s.pid : '')); this.journal.filter(j => j.u === n).slice(-3).forEach(j => io.ln(j.t + ' ' + this.host + ' ' + n + ': ' + j.m)); return s.active ? 0 : 3; } if (c === 'is-active') { io.ln(s.active ? 'active' : s.failed ? 'failed' : 'inactive'); return s.active ? 0 : 3; } if (c === 'is-enabled') { io.ln(s.enabled ? 'enabled' : 'disabled'); return s.enabled ? 0 : 1; } this.needRoot('Failed to ' + c + ' ' + n + '.service: Access denied (try sudo)'); if (c === 'enable' || c === 'disable') { s.enabled = c === 'enable'; if (!o.f.has('now')) return; if (c === 'disable') { this.stopSvc(n); return; } } if (c === 'stop') this.stopSvc(n); else if (['start', 'restart', 'reload', 'enable'].includes(c)) { if (c === 'restart' || c === 'reload') this.stopSvc(n); if (!this.startSvc(n)) { io.e('Job for ' + n + '.service failed because the control process exited with error code.\nSee "systemctl status ' + n + '" and "journalctl -u ' + n + '" for details.\n'); return 1; } } else if (c !== 'disable') throw 'unknown command ' + c; }, service(a, io) { return C.systemctl.call(this, [a[1], a[0]], io); },
  journalctl(a, io) { const o = opts(a, 'unp'), u = (o.v.u || '').replace('.service', ''); let J = this.journal.filter(j => !u || j.u === u); if (o.v.n) J = J.slice(-o.v.n); if (!J.length) io.ln('-- No entries --'); J.forEach(j => io.ln(j.t + ' ' + this.host + ' ' + j.u + ': ' + j.m)); },
  nginx(a, io) { if (a[0] === '-t') { const e = this.confOk(); if (e) { io.e('nginx: [emerg] ' + e + '\nnginx: configuration file /etc/nginx/nginx.conf test failed\n'); return 1; } io.e('nginx: configuration file /etc/nginx/nginx.conf test is successful\n'); } else if (a[0] === '-v') io.e('nginx version: nginx/1.24.0\n'); else throw 'use systemctl to start it, or nginx -t to test the config'; },
  ip(a, io) { if (/^r/.test(a[0] || '')) io.ln('default via 10.0.0.1 dev eth0\n10.0.0.0/24 dev eth0 scope link src 10.0.0.12'); else if (/^(-br|a|addr|address|l|link)/.test(a[0] || '')) io.ln('1: lo: <LOOPBACK,UP>\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP>\n    inet 10.0.0.12/24 scope global eth0'); else throw 'try: ip a   or   ip route'; }, ifconfig(a, io) { io.e('bash: ifconfig: command not found (old tool, use: ip a)\n'); return 127; },
  ping(a, io) { const o = opts(a, 'cW'), h = o.r[0]; if (!h) throw 'usage error: a host is needed'; const i = /^[\d.]+$/.test(h) ? h : this.lookup(h); if (!i) throw h + ': Name or service not known'; const c = Math.min(+(o.v.c || 4), 10); io.ln('PING ' + h + ' (' + i + ') 56(84) bytes of data.'); for (let k = 1; k <= c; k++) io.ln('64 bytes from ' + i + ': icmp_seq=' + k + ' ttl=57 time=' + (8 + k * 0.3).toFixed(1) + ' ms'); io.ln('\n--- ' + h + ' ping statistics ---\n' + c + ' packets transmitted, ' + c + ' received, 0% packet loss'); if (!o.v.c && io.tty) io.ln('(The real ping never stops by itself. Press Ctrl+C, or use -c 4.)'); },
  dig(a, io) { const h = a.find(x => !/^[+@-]/.test(x) && x !== 'A'), i = this.lookup(h); if (a.includes('+short')) { if (i) io.ln(i); } else io.ln(i ? ';; ANSWER SECTION:\n' + h + '.   300  IN  A  ' + i : ';; status: NXDOMAIN (this name does not exist)'); }, nslookup(a, io) { const i = this.lookup(a[0]); if (!i) { io.ln("** server can't find " + a[0] + ': NXDOMAIN'); return 1; } io.ln('Name:    ' + a[0] + '\nAddress: ' + i); },
  curl(a, io) { const o = opts(a, 'owXHdum'); let u = (o.r[0] || '').replace(/^https?:\/\//, ''); if (!u) throw 'try \'curl --help\' for more information'; const [hp, ...pt] = u.split('/'), [h, po] = hp.split(':'), port = +(po || 80), path = '/' + pt.join('/'); let st = 200, b = ''; const ip = this.lookup(h) || (/^[\d.]+$/.test(h) ? h : null); if (!ip) { io.e('curl: (6) Could not resolve host: ' + h + '\n'); return 6; } if (['127.0.0.1', '10.0.0.12'].includes(ip)) { const p = this.procs.find(p => p.port === port); if (!p) { io.e('curl: (7) Failed to connect to ' + h + ' port ' + port + ': Connection refused\n'); return 7; } if (p.http) [st, b] = p.http(path, this); else if (p.svc === 'nginx') { const f = this.node('/var/www/html' + (path === '/' ? '/index.html' : path)); if (!f) { st = 404; b = '<h1>404 Not Found</h1>\n'; } else if (!(f.m & 4)) { st = 403; b = '<h1>403 Forbidden</h1>\n'; } else b = f.x; const L = this.node('/var/log/nginx'); if (L) { L.c['access.log'].x += '127.0.0.1 - - "GET ' + path + '" ' + st + '\n'; if (st === 403) L.c['error.log'].x += '[error] open() "/var/www/html' + (path === '/' ? '/index.html' : path) + '" failed (13: Permission denied)\n'; } } else { io.e('curl: (52) Empty reply from server\n'); return 52; } } else b = h === 'api.iceberg.io' ? '{"status":"ok"}\n' : '<h1>Example Domain</h1>\n'; const tx = { 200: 'OK', 403: 'Forbidden', 404: 'Not Found', 500: 'Internal Server Error', 502: 'Bad Gateway' }[st], hd = 'HTTP/1.1 ' + st + ' ' + tx + '\nContent-Type: ' + (b[0] === '{' ? 'application/json' : 'text/html') + '\n'; let r = (o.f.has('I') || o.f.has('i') ? hd + (o.f.has('i') ? '\n' : '') : '') + (o.f.has('I') ? '' : b); if (o.v.o) this.write(o.v.o, r); else io.o(r); if (o.v.w) io.o(o.v.w.replace('%{http_code}', st).replace(/\\n/g, '\n')); if (o.f.has('f') && st >= 400) return 22; }, wget(a, io) { const u = a.find(x => x[0] !== '-'), n = u.split('/').pop() || 'index.html'; return C.curl.call(this, ['-o', n.includes('.') && u.split('/').length > 3 ? n : 'index.html', u], io); },
  ss(a, io) { const p = opts(a).f.has('p'); io.ln('Netid State   Local Address:Port  Peer Address:Port' + (p ? '  Process' : '')); this.procs.filter(x => x.port).sort((x, y) => x.port - y.port).forEach(x => io.ln('tcp   LISTEN  ' + pad('0.0.0.0:' + x.port, 19) + ' 0.0.0.0:*' + (p ? (this.user === 'root' || x.user === this.user ? '          users:(("' + x.cmd.split(/[\s:]/)[0].split('/').pop() + '",pid=' + x.pid + '))' : '          (run with sudo to see)') : ''))); }, netstat(a, io) { return C.ss.call(this, a, io); },
  lsof(a, io) { const j = a.join(' '), m = /:(\d+)/.exec(j); const P = this.procs.filter(p => m ? p.port === +m[1] : p.port).filter(p => this.user === 'root' || p.user === this.user); if (!P.length) return 1; io.ln('COMMAND    PID USER   NAME'); P.forEach(p => io.ln(pad(p.cmd.split(/[\s:]/)[0].split('/').pop(), 9) + lpad(p.pid, 5) + ' ' + pad(p.user, 6) + ' TCP *:' + p.port + ' (LISTEN)')); },
  'ssh-keygen'(a, io) { const o = opts(a, 'tfCNb'), f = o.v.f || this.home + '/.ssh/id_' + (o.v.t || 'ed25519'); const d = this.split(f)[0]; if (!this.node(d)) { C.mkdir.call(this, ['-p', d]); this.node(d).m = 0o700; } this.write(f, '-----BEGIN OPENSSH PRIVATE KEY-----\n(practice key)\n-----END OPENSSH PRIVATE KEY-----\n'); this.node(f).m = 0o600; this.write(f + '.pub', 'ssh-' + (o.v.t || 'ed25519') + ' AAAAC3practice you@iceberg\n'); io.ln('Your identification has been saved in ' + f + '\nYour public key has been saved in ' + f + '.pub'); },
  'ssh-copy-id'(a, io) { const [u, h] = this.target(a[a.length - 1]), r = this.remotes[h]; if (!this.keyFile()) throw 'ERROR: No identities found. Create a key first with ssh-keygen'; r.keys = true; io.ln('Number of key(s) added: 1\nNow try logging into the machine with: ssh ' + u + '@' + h); },
  ssh(a, io) { const o = opts(a, 'ip'), [u, h] = this.target(o.r[0]), r = this.remotes[h], k = o.v.i || this.keyFile(); const kn = k && this.node(k); if (!kn) { io.e(u + '@' + h + ': Permission denied (publickey).\n'); return 255; } if (kn.m & 0o077) { io.e('@ WARNING: UNPROTECTED PRIVATE KEY FILE! @\nPermissions 0' + kn.m.toString(8) + ' for \'' + k + '\' are too open.\nThis private key will be ignored.\n' + u + '@' + h + ': Permission denied (publickey).\n'); return 255; } if (!r.keys) { io.e(u + '@' + h + ': Permission denied (publickey).\n'); return 255; } const sv = { root: this.root, user: this.user, host: this.host, home: this.home, cwd: this.cwd, groups: this.groups }; const inn = { root: r.root, user: u, host: h, home: '/home/' + u, cwd: '/home/' + u, groups: { [u]: [u, 'sudo'], root: ['root'] } }; if (o.r.length > 1) { Object.assign(this, inn); try { this.exec(parse(o.r.slice(1).join(' ')), io, io.in); } finally { Object.assign(this, sv); } return this.code; } this.sess.push(sv); Object.assign(this, inn); io.ln('Welcome to Ubuntu 24.04 LTS on ' + h + '\nType exit to come back.'); },
  scp(a, io) { const o = opts(a, 'iP'), d = o.r.pop(), s = o.r[0], rem = /:/.test(d || ''), w = rem ? d : s; if (!w || !/:/.test(w)) throw 'one side must be user@host:path'; const [th, p] = [w.slice(0, w.indexOf(':')), w.slice(w.indexOf(':') + 1)], [u, h] = this.target(th), r = this.remotes[h]; if (!r.keys) throw 'Permission denied (publickey).'; const L = this.root, swap = (R, f) => { const c = this.cwd, hm = this.home, us = this.user, g = this.groups; this.root = R; this.cwd = this.home = '/home/' + u; this.user = u; this.groups = { [u]: [u] }; try { return f(); } finally { this.root = L; this.cwd = c; this.home = hm; this.user = us; this.groups = g; } }; const nm = x => x.split('/').pop(); if (rem) { const x = this.read(s); swap(r.root, () => { const n = this.node(p || '.'); this.write(n && n.t === 'd' ? (p || '.') + '/' + nm(s) : p, x); }); io.ln(pad(nm(s), 24) + '100%'); } else { const x = swap(r.root, () => this.read(p)), n = this.node(d); this.write(n && n.t === 'd' ? d + '/' + nm(p) : d, x); io.ln(pad(nm(p), 24) + '100%'); } },
  crontab(a, io) { if (a[0] === '-l') { if (!this.cron) { io.e('no crontab for ' + this.user + '\n'); return 1; } io.o(this.cron); } else if (a[0] === '-e') this.events.push({ edit: 'crontab', text: this.cron || '# minute hour day month weekday command\n', save: t => this.setCron(t) }); else if (a[0] === '-r') this.cron = ''; else if (a[0]) this.setCron(a[0] === '-' ? io.in.s : this.read(a[0])); else this.setCron(io.in.s); },
  nano(a) { const p = a.find(x => x[0] !== '-'); if (!p) throw 'give it a file name, for example: nano notes.txt'; const n = this.node(p); if (n && n.t === 'd') throw p + ' is a directory'; if (n && !this.can(n, 4)) throw p + ': Permission denied'; const u = this.user; if (n && !this.can(n, 2)) throw p + ' is not writable (try sudo nano ' + p + ')'; this.events.push({ edit: p, text: n ? n.x : '', save: t => { const o = this.user; this.user = u; try { this.write(p, t && !t.endsWith('\n') ? t + '\n' : t); } finally { this.user = o; } } }); },
  vim(a, io) { C.nano.call(this, a); this.events[this.events.length - 1].vim = true; }, vi(a, io) { C.vim.call(this, a, io); }
};
function headTail(sh, a, io, tail) { a = a.map(x => /^-\d+$/.test(x) ? '-n' + x.slice(1) : x); const o = opts(a, 'n'), v = o.v.n ?? '10', n = Math.abs(parseInt(v)), I = inputs(sh, io, o.r, tail ? 'tail' : 'head'); I.forEach(([f, s], i) => { if (I.length > 1) io.ln((i ? '\n' : '') + '==> ' + f + ' <=='); const L = lines(s); (tail ? (v[0] === '+' ? L.slice(n - 1) : n ? L.slice(-n) : []) : v[0] === '-' ? L.slice(0, -n) : L.slice(0, n)).forEach(l => io.ln(l)); }); if (o.f.has('f') && io.tty) io.ln('(tail -f would now wait for new lines. Press Ctrl+C to stop it in real life.)'); return I.bad ? 1 : 0; }
Shell.prototype.lookup = function (h) { if (!h) return null; const m = lines(this.root.c.etc.c.hosts.x).map(l => l.trim().split(/\s+/)).find(l => l[0][0] !== '#' && l.slice(1).includes(h)); return m ? m[0] : this.dns[h]; };
Shell.prototype.target = function (t) { const m = /^(?:([^@]+)@)?(.+)$/.exec(t || ''); if (!m) throw 'usage: ssh user@host'; if (!this.remotes[m[2]]) throw 'Could not resolve hostname ' + m[2] + ': Name or service not known'; return [m[1] || this.user, m[2]]; };
Shell.prototype.keyFile = function () { return ['id_ed25519', 'id_rsa'].map(k => this.home + '/.ssh/' + k).find(k => this.node(k)); };
Shell.prototype.setCron = function (t) { for (const l of lines(t)) if (l.trim() && l.trim()[0] !== '#' && !/^\s*(@\w+|(\S+\s+){4}\S+)\s+\S+/.test(l)) throw 'bad line, it needs five time fields and then a command: ' + l; this.cron = t.endsWith('\n') ? t : t + '\n'; };

root.LQ = { Shell, D, F, own, human, modeStr, strip, DESC, M, G, DAY, C, GATED, kit: { opts, lines, pad, lpad, parse, dateStr } };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.LQ;
