/* SRE depth for Linux: load average with D-state processes, TCP states (CLOSE-WAIT, TIME-WAIT), file descriptor leaks, perf, curl timings, mtr and DNS timeouts.
   Everything here is switched on only when a mission sets s.sre; other missions see the old commands. */
(function (root) {
'use strict';
const L = root.LQ, { C, D, F } = L, { opts, lines } = L.kit;
const U = t => { throw t; }, pad = (x, n) => String(x).padEnd(n), lpad = (x, n) => String(x).padStart(n);
const wrap = (n, f) => { const o = C[n]; C[n] = function (a, io) { return f.call(this, a, io, o); }; };
const base = p => String(p.cmd).split(/\s/)[0].split('/').pop().replace(/^-/, '').replace(/:$/, '');
const NOW = 'Tue Dec 22 14:02:11 UTC 2026';

/* ---------- load, CPU and processes ---------- */
wrap('uptime', function (a, io, o) { if (!this.sre) return o.call(this, a, io); io.ln(' 14:02:11 up 40 days,  2:11,  2 users,  load average: ' + this.sre.load.map(x => x.toFixed(2)).join(', ')); });
wrap('nproc', function (a, io, o) { if (!this.sre) return o.call(this, a, io); io.ln(String(this.sre.cpus)); });
const st = p => p.stat || (p.cpu > 50 ? 'R' : 'S');
wrap('top', function (a, io, o) {
  if (!this.sre) return o.call(this, a, io);
  const S = this.sre, P = [...this.procs].sort((x, y) => y.cpu - x.cpu), c = S.cpu, f = x => x.toFixed(1);
  io.ln('top - 14:02:11 up 40 days,  2:11,  2 users,  load average: ' + S.load.map(x => x.toFixed(2)).join(', '));
  io.ln('Tasks: ' + lpad(P.length + 180, 3) + ' total, ' + lpad(P.filter(p => st(p)[0] === 'R').length + 1, 3) + ' running, ' + lpad(P.length + 179 - P.filter(p => st(p)[0] === 'R').length, 3) + ' sleeping,   0 stopped,   0 zombie');
  io.ln('%Cpu(s): ' + lpad(f(c.us), 4) + ' us, ' + lpad(f(c.sy), 4) + ' sy,  0.0 ni, ' + lpad(f(c.id), 4) + ' id, ' + lpad(f(c.wa), 4) + ' wa,  0.0 hi,  0.1 si, ' + lpad(f(c.st || 0), 4) + ' st');
  io.ln('MiB Mem :  15990.0 total,   6120.4 free,   4210.2 used,   5659.4 buff/cache\nMiB Swap:   2048.0 total,   2048.0 free,      0.0 used.  11412.6 avail Mem\n');
  io.ln('    PID USER      PR  NI S  %CPU  %MEM     TIME+ COMMAND');
  P.slice(0, 14).forEach(p => io.ln(lpad(p.pid, 7) + ' ' + pad(p.user, 9) + ' 20   0 ' + st(p)[0] + ' ' + lpad(f(p.cpu), 5) + ' ' + lpad(f(p.mem), 5) + ' ' + lpad(p.time || '0:01.20', 9) + ' ' + base(p)));
});
const FIELDS = { pid: ['PID', 7, p => p.pid, 1], ppid: ['PPID', 7, p => p.ppid || 1, 1], user: ['USER', 9, p => p.user], stat: ['STAT', 5, st], s: ['S', 2, p => st(p)[0]], wchan: ['WCHAN', 22, p => p.wchan || (st(p)[0] === 'R' ? '-' : 'do_epoll_wait')], comm: ['COMMAND', 16, base], cmd: ['CMD', 0, p => p.cmd], args: ['COMMAND', 0, p => p.cmd], '%cpu': ['%CPU', 6, p => p.cpu.toFixed(1), 1], pcpu: ['%CPU', 6, p => p.cpu.toFixed(1), 1], '%mem': ['%MEM', 6, p => p.mem.toFixed(1), 1], nlwp: ['NLWP', 5, p => p.threads || 1, 1], etime: ['ELAPSED', 12, p => p.etime || '40-02:11:07', 1] };
wrap('ps', function (a, io, o) {
  const i = a.findIndex(x => /^-?[a-z]*o$/.test(x) && x !== 'o' || x === '-o');
  if (!this.sre || i < 0 || !a[i + 1]) return o.call(this, a, io);
  const cols = a[i + 1].split(',').map(x => { const [k, w] = x.split(':'), d = FIELDS[k.toLowerCase()]; if (!d) U('error: unknown user-defined format specifier "' + k + '"'); return [d[0], w ? +w : d[1], d[2], d[3]]; });
  let P = [...this.procs]; const so = a.find(x => x.startsWith('--sort=')); if (so) { const k = so.slice(7).replace(/^[-+]/, ''), d = FIELDS[k]; if (d) P.sort((x, y) => { const u = d[2](x), v = d[2](y); return (so[7] === '-' ? -1 : 1) * (isNaN(u) ? String(u).localeCompare(v) : u - v); }); }
  const row = vals => cols.map((c, j) => j === cols.length - 1 || !c[1] ? String(vals[j]) : c[3] ? lpad(vals[j], c[1]) : pad(String(vals[j]).slice(0, c[1]), c[1])).join(' ');
  io.ln(row(cols.map(c => c[0]))); P.forEach(p => io.ln(row(cols.map(c => c[2](p)))));
});
wrap('pidof', function (a, io, o) { const P = this.procs.filter(p => base(p) === a[0] || p.cmd === a[0]); if (!P.length) return 1; io.ln(P.map(p => p.pid).join(' ')); });
if (!C.pidof) C.pidof = function (a, io) { const P = this.procs.filter(p => base(p) === a[0] || p.cmd === a[0]); if (!P.length) return 1; io.ln(P.map(p => p.pid).join(' ')); };

/* NFS that stopped answering: mount shows it, umount -f frees the stuck processes */
wrap('mount', function (a, io, o) { const r = o.call(this, a, io); const n = this.sre && this.sre.nfs; if (n && n.mounted && !a.length) io.ln(n.dev + ' on ' + n.at + ' type nfs4 (rw,relatime,vers=4.2,hard,proto=tcp,timeo=600,retrans=2,sec=sys,clientaddr=10.0.0.12)'); return r; });
wrap('umount', function (a, io, o) {
  const n = this.sre && this.sre.nfs, o2 = opts(a), t = o2.r[0] && this.abs(o2.r[0]);
  if (!n || !n.mounted || (t !== n.at && o2.r[0] !== n.dev)) return o.call(this, a, io);
  this.needRoot('only root can do that');
  if (!o2.f.has('f') && !o2.f.has('force')) { if (o2.f.has('l') || o2.f.has('lazy')) { n.lazy = true; return; } U(n.at + ': target is busy.'); }
  this.procs = this.procs.filter(p => p.wchan !== 'rpc_wait_bit_killable'); n.mounted = false; this.sre.load = [2.41, 9.86, 8.97];
  this.kmsg.push('nfs: server ' + n.dev.split(':')[0] + ' not responding, timed out');
});

/* ---------- TCP sockets ---------- */
const SN = { estab: 'ESTAB', established: 'ESTAB', 'close-wait': 'CLOSE-WAIT', 'time-wait': 'TIME-WAIT', listening: 'LISTEN', listen: 'LISTEN', 'syn-sent': 'SYN-SENT', 'fin-wait-1': 'FIN-WAIT-1', 'fin-wait-2': 'FIN-WAIT-2', 'last-ack': 'LAST-ACK', closing: 'CLOSING', 'syn-recv': 'SYN-RECV', connected: '*', all: '**' };
const sockets = s => { const o = []; for (const g of s.sre.tcp) for (let i = 0; i < g.n; i++) o.push({ st: g.st, l: g.l + ':' + (g.lp ? g.lp + i : 3000), p: g.pp ? g.p + ':' + g.pp : g.p.replace(/\*$/, '') + (40000 + (i * 37) % 20000), pid: g.pid, cmd: g.cmd, fd: g.fd0 ? g.fd0 + i : 0 }); return o; };
wrap('ss', function (a, io, o) {
  if (!this.sre || !this.sre.tcp) return o.call(this, a, io);
  const k = a.indexOf('state'), fl = opts(k < 0 ? a : a.slice(0, k)), want = k < 0 ? null : a.slice(k + 1).map(x => x.toLowerCase()).filter(x => SN[x]).map(x => SN[x]);
  if (k >= 0 && !want.length) U('ss: wrong state name: ' + (a[k + 1] || ''));
  const L0 = this.procs.filter(p => p.port).map(p => ({ st: 'LISTEN', l: '0.0.0.0:' + p.port, p: '0.0.0.0:*', pid: p.pid, cmd: base(p), fd: 3 })), A = [...L0, ...sockets(this)];
  if (fl.f.has('s')) { const c = x => A.filter(q => q.st === x).length, tot = A.length; io.ln('Total: ' + (tot + 212) + '\nTCP:   ' + tot + ' (estab ' + c('ESTAB') + ', closed ' + c('TIME-WAIT') + ', orphaned 0, timewait ' + c('TIME-WAIT') + ')\n\nTransport Total     IP        IPv6\nRAW\t  0         0         0\nUDP\t  4         3         1\nTCP\t  ' + pad(tot - c('TIME-WAIT'), 9) + ' ' + pad(tot - c('TIME-WAIT') - 2, 9) + ' 2\nINET\t  ' + pad(tot - c('TIME-WAIT') + 4, 9) + ' ' + pad(tot - c('TIME-WAIT') + 1, 9) + ' 3'); return; }
  const showAll = fl.f.has('a') || fl.f.has('all'), onlyL = fl.f.has('l') || fl.f.has('listening');
  const pick = A.filter(q => want ? want.includes('**') || want.includes(q.st) || (want.includes('*') && q.st !== 'LISTEN') : onlyL ? q.st === 'LISTEN' : showAll || q.st !== 'LISTEN');
  const P = fl.f.has('p'), col = !want || want.length > 1;
  io.ln((col ? 'State      ' : '') + 'Recv-Q Send-Q      Local Address:Port        Peer Address:Port' + (P ? ' Process' : ''));
  pick.forEach(q => io.ln((col ? pad(q.st, 11) : '') + pad(q.st === 'CLOSE-WAIT' ? 1 : 0, 7) + pad(0, 6) + lpad(q.l, 20) + ' ' + lpad(q.p, 24) + (P && q.pid ? ' users:(("' + q.cmd + '",pid=' + q.pid + ',fd=' + q.fd + '))' : '')));
});
wrap('lsof', function (a, io, o) {
  const i = a.indexOf('-p'), pid = i >= 0 ? +a[i + 1] : 0, S = this.sre, p = this.procs.find(x => x.pid === pid);
  if (!S || !S.fds || !p || !S.fds[pid]) return o.call(this, a, io);
  if (this.user !== 'root' && p.user !== this.user) { io.e('lsof: WARNING: can\'t read other users\' files. Run it with sudo.\n'); return 1; }
  const c = pad(base(p), 9), u = pad(p.user, 6), out = ['COMMAND    PID USER   FD      TYPE  DEVICE SIZE/OFF     NODE NAME'];
  out.push(c + lpad(pid, 6) + ' ' + u + ' cwd       DIR   259,1     4096        2 /', c + lpad(pid, 6) + ' ' + u + ' txt       REG   259,1 18734120   524381 /usr/bin/' + base(p), c + lpad(pid, 6) + ' ' + u + ' mem       REG   259,1  2125328   524298 /usr/lib/x86_64-linux-gnu/libc.so.6');
  out.push(c + lpad(pid, 6) + ' ' + u + '   0u      CHR     1,3      0t0        5 /dev/null', c + lpad(pid, 6) + ' ' + u + '   1u     unix 0x0000         0t0    31842 type=STREAM', c + lpad(pid, 6) + ' ' + u + '   2u     unix 0x0000         0t0    31842 type=STREAM');
  let fd = 3; for (const f of S.fds[pid].files || []) out.push(c + lpad(pid, 6) + ' ' + u + lpad(fd++ + 'w', 5) + '      REG   259,1   841203   655' + lpad(fd, 3) + ' ' + f);
  for (const q of sockets(this).filter(q => q.pid === pid && q.st !== 'TIME-WAIT')) out.push(c + lpad(pid, 6) + ' ' + u + lpad(fd++ + 'u', 5) + '     IPv4 ' + lpad(918000 + fd, 7) + '      0t0      TCP ' + q.l + '->' + q.p + ' (' + q.st.replace('ESTAB', 'ESTABLISHED').replace('-', '_') + ')');
  this.procs.filter(x => x.pid === pid && x.port).forEach(x => out.push(c + lpad(pid, 6) + ' ' + u + lpad(fd++ + 'u', 5) + '     IPv4 ' + lpad(918000 + fd, 7) + '      0t0      TCP *:' + x.port + ' (LISTEN)'));
  out.forEach(l => io.ln(l));
});
/* /proc/PID/fd with one entry per open descriptor */
L.sreFds = (s, pid, n) => { s.root.c.proc = s.root.c.proc || D(); const d = s.root.c.proc.c[pid] = s.root.c.proc.c[pid] || D(); const c = {}; for (let i = 0; i < n; i++) c[i] = F(i < 3 ? '/dev/null' : 'socket:[' + (918000 + i) + ']'); d.c.fd = D(c); d.c.limits = F('Limit                     Soft Limit           Hard Limit           Units\nMax processes             63682                63682                processes\nMax open files            1024                 524288               files\n'); };

/* ---------- perf ---------- */
const PARANOID = 'Error:\nAccess to performance monitoring and observability operations is limited.\nConsider adjusting /proc/sys/kernel/perf_event_paranoid setting to open\naccess to performance monitoring and observability operations for processes\nwithout CAP_PERFMON, CAP_SYS_PTRACE or CAP_SYS_ADMIN Linux capability.\nMore information can be found at \'Perf events and tool security\' document:\nhttps://www.kernel.org/doc/html/latest/admin-guide/perf-security.html\nperf_event_paranoid setting is 4:\n  -1: Allow use of (almost) all events by all users\n>= 3: Disallow raw and ftrace function tracepoint access\nPlease consider tweaking /proc/sys/kernel/perf_event_paranoid.';
const profRows = (rows, comm) => ['# Overhead  Command   Shared Object      Symbol', '# ........  ........  .................  ..................................', '#', ...rows.map(r => lpad(r[0].toFixed(2) + '%', 10) + '  ' + pad(comm, 8) + '  ' + pad(r[1], 17) + '  [' + (r[1] === '[kernel]' ? 'k' : '.') + '] ' + r[2])];
C.perf = function (a, io) {
  const S = this.sre, sub = a[0], o = opts(a.slice(1), 'pFio');
  if (!sub || sub === '--help') return io.ln('usage: perf [--version] COMMAND [ARGS]\n\n   top      live view of the hottest functions\n   record   sample into perf.data\n   report   read perf.data\n   script   print every sample (input for flame graphs)\n   stat     count events');
  if (sub === '--version' || sub === 'version') return io.ln('perf version 6.8.12');
  if (this.user !== 'root' && sub !== 'report' && sub !== 'script') U(PARANOID);
  const target = () => { const pid = +(o.v.p || 0), p = pid && this.procs.find(x => x.pid === pid); if (o.v.p && !p) U('The PID ' + o.v.p + ' does not exist.'); return p; };
  if (sub === 'top') { const p = target(); if (!S || !S.prof) return io.ln('Samples: 2K of event \'cycles:P\'\nOverhead  Shared Object  Symbol\n   12.10%  [kernel]       [k] native_safe_halt\n(practice: nothing interesting is running here)'); const P = p || this.procs.find(x => x.pid === S.profPid); io.ln("Samples: 41K of event 'cycles:P', 4000 Hz, Event count (approx.): 31228410042 lost: 0/0 drop: 0/0\nOverhead  Shared Object      Symbol"); S.prof(this).forEach(r => io.ln(lpad(r[0].toFixed(2) + '%', 8) + '  ' + pad(r[1], 17) + '  [' + (r[1] === '[kernel]' ? 'k' : '.') + '] ' + r[2])); if (io.tty) io.ln('\n(The real perf top keeps refreshing. This is one snapshot of ' + base(P) + '.)'); return; }
  if (sub === 'record') {
    const p = target(), cmd = a.indexOf('--'); if (!p && !o.f.has('a') && cmd < 0) U(' Usage: perf record [OPTIONS] [-- COMMAND]\n    -p, --pid <pid>   record events on existing process id\n    -g                record call graphs\n    -a, --all-cpus    system-wide collection');
    const secs = cmd >= 0 && a[cmd + 1] === 'sleep' ? +a[cmd + 2] || 1 : 5, n = Math.round(secs * 3990);
    const data = JSON.stringify({ g: o.f.has('g') || o.f.has('call-graph'), comm: p ? base(p) : 'shop-api', rows: S && S.prof ? S.prof(this) : [[100, '[kernel]', 'native_safe_halt']], chain: S && S.chain ? S.chain(this) : [], n });
    this.write(this.abs(o.v.o || 'perf.data'), data);
    io.ln('[ perf record: Woken up ' + Math.ceil(secs / 3) + ' times to write data ]\n[ perf record: Captured and wrote ' + (n * 0.000052).toFixed(3) + ' MB ' + (o.v.o || 'perf.data') + ' (' + n + ' samples) ]'); return;
  }
  const load = () => { const f = this.abs(o.v.i || 'perf.data'), x = this.node(f); if (!x) U('failed to open ' + (o.v.i || 'perf.data') + ': No such file or directory  (try \'perf record\' first)'); try { return JSON.parse(x.x); } catch { U('perf.data: not a perf data file'); } };
  if (sub === 'report') {
    const d = load(); io.ln('# Samples: ' + d.n + "  of event 'cycles:P'\n#");
    if (d.g) { io.ln('# Children      Self  Command   Shared Object      Symbol'); d.rows.forEach((r, i) => { io.ln(lpad(r[0].toFixed(2) + '%', 10) + lpad(r[0].toFixed(2) + '%', 10) + '  ' + pad(d.comm, 8) + '  ' + pad(r[1], 17) + '  [' + (r[1] === '[kernel]' ? 'k' : '.') + '] ' + r[2]); if (i === 0 && d.chain.length) { io.ln('            |\n            ---' + d.chain[0]); d.chain.slice(1).forEach(c => io.ln('               ' + c)); io.ln(''); } }); }
    else profRows(d.rows, d.comm).forEach(l => io.ln(l));
    if (!o.f.has('stdio') && io.tty) io.ln('\n(practice: the real perf report opens a screen you move around in. --stdio prints it like this.)'); return;
  }
  if (sub === 'script') { const d = load(); for (let i = 0; i < 4; i++) { io.ln(d.comm + ' ' + (this.sre ? this.sre.profPid : 2311) + ' 40213.' + (100000 + i * 251) + ':     250000 cycles:P:'); (d.chain.length ? d.chain : [d.rows[0][2]]).forEach(c => io.ln('\t    ' + (0x7f3a2c000000 + i * 4096).toString(16) + ' ' + c)); io.ln(''); } io.ln('(practice: ' + d.n + ' samples in total. Pipe them to stackcollapse-perf.pl | flamegraph.pl > cpu.svg for a flame graph.)'); return; }
  if (sub === 'stat') U('not in this practice: use perf top or perf record.');
  U("perf: '" + sub + "' is not a perf-command. See 'perf --help'.");
};

/* ---------- curl timings, dig with a dead name server, mtr ---------- */
const servers = s => lines((s.node('/etc/resolv.conf') || { x: '' }).x).map(l => /^\s*nameserver\s+(\S+)/.exec(l)).filter(Boolean).map(m => m[1]);
const dnsWait = s => { const N = servers(s), d = s.sre.dns.dead; let w = 0; for (const n of N) { if (!d.includes(n)) return w + 0.012; w += 5; } return null; };
wrap('curl', function (a, io, o) {
  const W = this.sre && this.sre.web; if (!W) return o.call(this, a, io);
  const q = opts(a, 'owXHdumA'), url = q.r[0] || '', host = url.replace(/^https?:\/\//, '').split(/[/:]/)[0];
  if (!W[host]) return o.call(this, a, io);
  const dns = this.sre.dns ? dnsWait(this) : 0.004; if (dns == null) { io.e('curl: (6) Could not resolve host: ' + host + '\n'); return 6; }
  const t = W[host](this), con = dns + t.connect, tls = /^https/.test(url) ? con + t.tls : 0, sx = (tls || con) + t.ttfb, tot = sx + 0.002;
  const V = { time_namelookup: dns, time_connect: con, time_appconnect: tls, time_starttransfer: sx, time_total: tot, time_pretransfer: (tls || con) + 0.0001, http_code: t.code, response_code: t.code, remote_ip: this.sre.dns ? this.sre.dns.rec[host] : '198.51.100.40', size_download: t.body.length };
  if (!q.v.o) io.o(t.body);
  if (q.v.w) io.o(q.v.w.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/%\{(\w+)\}/g, (m, k) => k in V ? (typeof V[k] === 'number' && /^time_/.test(k) ? V[k].toFixed(6) : String(V[k])) : m));
  if (q.v.o && q.v.o !== '/dev/null') this.write(this.abs(q.v.o), t.body);
  return t.code >= 400 && q.f.has('f') ? 22 : 0;
});
wrap('dig', function (a, io, o) {
  const S = this.sre && this.sre.dns; if (!S) return o.call(this, a, io);
  const at = (a.find(x => x[0] === '@') || '').slice(1), h = a.find(x => !/^[+@-]/.test(x) && !/^(A|AAAA|MX|TXT|NS|CNAME|IN)$/.test(x)), short = a.includes('+short');
  if (!h) return io.ln('; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>>\n;; global options: +cmd\n;; (practice: give a name, for example dig example.com)');
  const list = at ? [at] : servers(this); let used = null; const err = [];
  for (const n of list) { if (S.dead.includes(n)) { err.push(';; communications error to ' + n + '#53: timed out'); continue; } used = n; break; }
  if (!used) { io.ln([...err, ...err.slice(0, 1), '', '; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>> ' + a.join(' '), at ? '; (1 server found)' : '', ';; global options: +cmd', ';; no servers could be reached'].filter(x => x !== null).join('\n')); return 9; }
  const ip = S.rec[h.replace(/\.$/, '')];
  if (short) { err.forEach(e => io.ln(e)); if (ip) io.ln(ip); return; }
  io.ln([...err, '', '; <<>> DiG 9.18.28-0ubuntu0.24.04.1-Ubuntu <<>> ' + a.join(' '), ';; global options: +cmd', ';; Got answer:', ';; ->>HEADER<<- opcode: QUERY, status: ' + (ip ? 'NOERROR' : 'NXDOMAIN') + ', id: 41873', ';; flags: qr rd ra; QUERY: 1, ANSWER: ' + (ip ? 1 : 0) + ', AUTHORITY: 0, ADDITIONAL: 1', '', ';; QUESTION SECTION:', ';' + h + '.\t\tIN\tA', ...(ip ? ['', ';; ANSWER SECTION:', h + '.\t60\tIN\tA\t' + ip] : []), '', ';; Query time: ' + (used === '10.0.0.2' ? 12 : 31) + ' msec', ';; SERVER: ' + used + '#53(' + used + ') (UDP)', ';; WHEN: ' + NOW, ';; MSG SIZE  rcvd: 61'].join('\n'));
});
wrap('mtr', function (a, io, o) {
  const M = this.sre && this.sre.mtr, q = opts(a, 'cis'), h = q.r[0]; if (!M || !M[h]) return o.call(this, a, io);
  const n = +(q.v.c || 10), w = q.f.has('w'); io.ln('Start: 2026-12-22T14:02:11+0000\nHOST: web01' + ' '.repeat(w ? 30 : 16) + 'Loss%   Snt   Last   Avg  Best  Wrst StDev');
  M[h].forEach(([name, loss, avg], i) => io.ln(lpad(i + 1, 3) + '.|-- ' + pad(name, w ? 35 : 21) + lpad(loss.toFixed(1) + '%', 6) + lpad(n, 6) + lpad((avg + 0.1).toFixed(1), 7) + lpad(avg.toFixed(1), 6) + lpad((avg * 0.9).toFixed(1), 6) + lpad((avg * 1.4).toFixed(1), 6) + lpad((avg * 0.08).toFixed(1), 6)));
  if (!q.f.has('r') && !q.f.has('report') && io.tty) io.ln('(practice: without -r the real mtr keeps a live screen open.)');
});
})(typeof window !== 'undefined' ? window : globalThis);
