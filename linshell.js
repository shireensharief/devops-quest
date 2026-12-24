/* The last Linux topics: inodes and links, tmpfs, fsck, SSH tunnels, sar and time sync. Switched on only when a mission sets s.lin. */
(function (root) {
'use strict';
const L = root.LQ, { C, D, F } = L, { lines } = L.kit;
const pad = (x, n) => String(x).padEnd(n), lpad = (x, n) => String(x).padStart(n);
const wrap = (n, f) => { const o = C[n]; C[n] = function (a, io) { return f.call(this, a, io, o); }; };
const G = 2 ** 30, hum = b => b >= G ? (b / G).toFixed(1).replace('.0', '') + 'G' : b >= 2 ** 20 ? Math.round(b / 2 ** 20) + 'M' : b >= 1024 ? Math.round(b / 1024) + 'K' : String(b);
const val = (a, k) => { const i = a.indexOf(k); return i < 0 ? null : a[i + 1]; };

/* ---------- inodes ---------- */
const ino = new WeakMap(); let next = 262401; const inode = n => { if (!ino.has(n)) ino.set(n, next++); return ino.get(n); };
const count = (r, n) => { let c = 0; const go = d => Object.values(d.c).forEach(x => { if (x === n) c++; if (x.t === 'd') go(x); }); go(r); return c; };
L.inode = inode;
wrap('ls', function (a, io, o) {
  const f = a.filter(x => x[0] === '-').join(''); if (!this.lin || !/[il]/.test(f)) return o.call(this, a, io);
  const show = p => { const n = this.node(p, true); if (!n) { io.e("ls: cannot access '" + p + "': No such file or directory\n"); return 2; }
    const E = n.t === 'd' && !f.includes('d') ? Object.keys(n.c).sort().filter(k => /a/.test(f) || k[0] !== '.').map(k => [k, n.c[k]]) : [[p, n]]; E.forEach(([k, x]) => inode(x));
    for (const [k, x] of E) { let r = ''; o.call(this, ['-ld' + (f.includes('h') ? 'h' : ''), n.t === 'd' && !f.includes('d') ? p.replace(/\/$/, '') + '/' + k : k], { ...io, tty: false, ln: t => { r += t; }, o: t => { r += t; }, e: () => {} }); r = r.replace(/^(\S+) 1 /, (m, q) => q + ' ' + (x.t === 'd' ? 2 : count(this.root, x)) + ' ').replace(/ [^ ]*\/([^/ ]+)( -> .*)?$/, (m, b, t) => ' ' + b + (t || '')); if (x.t === 'l') r = r.replace(/ +0 (?=[A-Z][a-z]{2} )/, lpad(x.to.length, 7) + ' '); io.ln((f.includes('i') ? inode(x) + ' ' : '') + (f.includes('l') ? r : k)); } return 0; };
  const P = a.filter(x => x[0] !== '-'); return Math.max(...(P.length ? P : ['.']).map(show));
});

/* ---------- tmpfs ---------- */
const size = t => { const m = /size=(\d+)([kmg%])?/i.exec(t || ''); return m ? (m[2] === '%' ? 8 * m[1] / 100 : +m[1] / ({ k: 2 ** 20, m: 1024, g: 1 }[(m[2] || 'x').toLowerCase()] || G)) : 4; };
const tmount = (s, opt, p) => { p = s.abs(p); const n = s.node(p); if (!n || n.t !== 'd') throw p + ': mount point does not exist.'; const d = { name: 'tmpfs', dev: 'tmpfs', size: size(opt), fs: 'tmpfs', node: D({}, { o: 'root', g: 'root', m: 0o1777 }), under: n, mount: p }; s.disks.push(d); s.put(p, d.node); };
wrap('mount', function (a, io, o) {
  if (!this.lin) return o.call(this, a, io);
  if (val(a, '-t') === 'tmpfs') { this.needRoot('only root can do that'); const r = a.filter((x, i) => x[0] !== '-' && !['-t', '-o'].includes(a[i - 1])); if (r.length < 2) throw 'use: mount -t tmpfs -o size=512M tmpfs /folder'; tmount(this, val(a, '-o'), r[1]); return; }
  if (a[0] === '-a' && this.user === 'root') for (const l of lines(this.read('/etc/fstab'))) { const f = l.trim().split(/\s+/); if (f[2] === 'tmpfs' && !this.disks.some(d => d.mount === f[1])) tmount(this, f[3], f[1]); }
  return o.call(this, a, io);
});
wrap('umount', function (a, io, o) { const r = o.call(this, a, io); if (this.lin) this.disks = this.disks.filter(d => d.fs !== 'tmpfs' || d.mount); return r; });
wrap('df', function (a, io, o) {
  if (!this.lin || !this.lin.tmpfs) return o.call(this, a, io);
  const T = val(a, '-t'), P = a.filter((x, i) => x[0] !== '-' && a[i - 1] !== '-t').map(p => { if (!this.node(p)) throw p + ': No such file or directory'; return this.abs(p); });
  let R = [['/dev/sda1', 20 * G, 8.4 * G, '/', 'ext4'], ['tmpfs', 0.8 * G, 1.1 * 2 ** 20, '/run', 'tmpfs'], ['tmpfs', 4 * G, 0, '/dev/shm', 'tmpfs'], ...this.disks.filter(d => d.mount).map(d => [d.dev, d.size * G, this.size(d.node), d.mount, d.fs])];
  if (T) R = R.filter(r => r[4] === T); if (P.length) R = P.map(p => R.filter(r => r[3] === '/' || (p + '/').startsWith(r[3] + '/')).sort((x, y) => y[3].length - x[3].length)[0]);
  io.ln('Filesystem      Size  Used Avail Use% Mounted on'); R.forEach(r => io.ln(pad(r[0], 14) + lpad(hum(r[1]), 6) + lpad(hum(r[2]), 6) + lpad(hum(r[1] - r[2]), 6) + lpad(Math.ceil(r[2] / r[1] * 100) + '%', 5) + ' ' + r[3]));
});

/* ---------- fsck ---------- */
C.fsck = function (a, io) {
  const dev = a.find(x => x[0] === '/'), d = this.disks.find(d => d.dev === dev); this.needRoot('Permission denied while trying to open ' + dev); if (!d) throw 'use: fsck -n /dev/sdb'; const n = a.some(x => /^-\w*n/.test(x)), y = a.some(x => /^-\w*[yp]/.test(x));
  io.ln('fsck from util-linux 2.39.3\ne2fsck 1.47.0 (5-Feb-2023)');
  if (d.mount && !n) { io.e(dev + ' is mounted.\ne2fsck: Cannot continue, aborting.\n'); return 8; }
  if (d.mount) io.ln('Warning!  ' + dev + ' is mounted.'); if (!d.err) { io.ln(dev + ': clean, 118/3276800 files, 262144/13107200 blocks'); return 0; }
  if (!n && !y) { io.e('It asks a question for each problem. Use -n to only look, or -y to say yes to all.\n'); return 8; }
  const s = n ? 'no' : 'yes'; io.ln(dev + ' contains a file system with errors, check forced.\nPass 1: Checking inodes, blocks, and sizes\nPass 2: Checking directory structure\nPass 3: Checking directory connectivity\nUnattached inode 131080\nConnect to /lost+found? ' + s + '\n\nPass 4: Checking reference counts\nPass 5: Checking group summary information\nFree blocks count wrong (12845021, counted=12845019).\nFix? ' + s + '\n');
  if (n) { io.ln(dev + ': ********** WARNING: Filesystem still has errors **********'); return 4; }
  d.err = false; d.node.c['lost+found'].c['#131080'] = F(d.lost, { o: 'root', g: 'root' }); io.ln(dev + ': ***** FILE SYSTEM WAS MODIFIED *****\n' + dev + ': 119/3276800 files (0.0% non-contiguous), 262146/13107200 blocks'); return 1;
};
C['fsck.ext4'] = C.e2fsck = C.fsck;
C.smartctl = function (a, io) { this.needRoot('Permission denied'); const d = this.disks.find(d => d.dev === a[a.length - 1]); if (!d) throw 'use: smartctl -H /dev/sdb'; io.ln('=== START OF READ SMART DATA SECTION ===\nSMART overall-health self-assessment test result: ' + (d.dying ? 'FAILED!\nDrive failure expected in less than 24 hours. SAVE ALL DATA.' : 'PASSED')); return d.dying ? 8 : 0; };

/* ---------- SSH tunnels ---------- */
wrap('ssh', function (a, io, o) {
  const t = this.lin && this.lin.net; if (!t) return o.call(this, a, io);
  let l, j, f = '', r = []; for (let i = 0; i < a.length; i++) { const x = a[i]; if (/^-\w*L$/.test(x)) { f += x; l = a[++i]; } else if (/^-\w*J$/.test(x)) j = a[++i]; else if (/^-\w+$/.test(x) && !r.length) f += x; else r.push(x); }
  const h = String(r[0] || '').split('@').pop(); if (!h) throw 'use: ssh user@machine';
  if (j) { if (j.split('@').pop() !== t.jump) throw 'Could not resolve hostname ' + j; return o.call(this, r, io); }
  if (h !== t.jump) { io.e('ssh: connect to host ' + h + ' port 22: Connection timed out\n'); return 255; }
  if (!l) return o.call(this, r, io);
  const m = /^(?:(?:127\.0\.0\.1|localhost):)?(\d+):([\w.-]+):(\d+)$/.exec(l); if (!m) throw "Bad local forwarding specification '" + l + "'";
  if (!/N/.test(f) || !/f/.test(f)) throw 'add -f and -N, so that the tunnel runs in the background without a shell';
  if (this.procs.some(p => p.port === +m[1])) { io.e('bind [127.0.0.1]:' + m[1] + ': Address already in use\nchannel_setup_fwd_listener_tcpip: cannot listen to port: ' + m[1] + '\n'); return 255; }
  const hit = m[2] === t.ip && +m[3] === t.port; this.procs.push({ pid: this.nextPid++, user: this.user, cpu: 0, mem: 0.1, cmd: 'ssh -fN -L ' + l + ' ' + r[0], port: +m[1], tun: hit ? 'ok' : 'bad', http: hit ? () => [200, t.page] : null });
});
wrap('ss', function (a, io, o) { if (!this.lin || !this.lin.net) return o.call(this, a, io); const T = this.procs.filter(p => p.tun).map(p => p.port); let r = ''; o.call(this, a, { ...io, ln: t => { r += t + '\n'; }, o: t => { r += t; } }); T.forEach(p => { r = r.replace(pad('0.0.0.0:' + p, 19), pad('127.0.0.1:' + p, 19)); }); io.o(r); });

/* ---------- time ---------- */
const clock = s => s.lin && s.lin.clock;
wrap('curl', function (a, io, o) {
  const u = a.find(x => /^(https?:\/\/|localhost|\d+\.\d)/.test(x)) || '', t = this.lin && this.lin.net, k = clock(this);
  if (t && this.host === 'iceberg' && u.replace(/^https?:\/\//, '').startsWith(t.ip)) { const m = val(a, '-m') || 130; io.e('curl: (28) Connection timed out after ' + (m * 1000 + 2) + ' milliseconds\n'); return 28; }
  if (k && u.startsWith('https://') && !k.ok) { io.e('curl: (60) SSL certificate problem: certificate is not yet valid\nMore details here: https://curl.se/docs/sslcerts.html\n'); return 60; }
  return o.call(this, a, io);
});
C.timedatectl = function (a, io) { const k = clock(this) || { ok: true }, t = k.ok ? '11:02:11' : '08:02:11', on = !this.services.chrony || this.services.chrony.active; io.ln(`               Local time: Thu 2026-12-24 ${t} UTC\n           Universal time: Thu 2026-12-24 ${t} UTC\n                 RTC time: Thu 2026-12-24 ${t}\n                Time zone: Etc/UTC (UTC, +0000)\nSystem clock synchronized: ${k.ok ? 'yes' : 'no'}\n              NTP service: ${on ? 'active' : 'inactive'}\n          RTC in local TZ: no`); };
C.chronyc = function (a, io) {
  const k = clock(this); if (!k || !this.services.chrony.active) throw '506 Cannot talk to daemon'; const c = a.find(x => x[0] !== '-');
  if (c === 'sources') { io.ln('MS Name/IP address         Stratum Poll Reach LastRx Last sample               \n==============================================================================='); io.ln(k.ok ? '^* ' + pad(k.src, 29) + '3   4    17     6  -4325ns[-9201ns] +/-  401us' : '^? ' + pad(k.src, 29) + '0   8     0     -     +0ns[   +0ns] +/-    0ns'); return; }
  if (c === 'tracking') { io.ln(k.ok ? `Reference ID    : A9FEA97B (${k.src})\nStratum         : 4\nSystem time     : 0.000004325 seconds slow of NTP time\nLast offset     : -0.000009201 seconds\nLeap status     : Normal` : 'Reference ID    : 00000000 ()\nStratum         : 0\nSystem time     : 0.000000000 seconds fast of NTP time\nLast offset     : +0.000000000 seconds\nLeap status     : Not synchronised'); return; }
  throw 'use: chronyc sources, or chronyc tracking';
};

/* ---------- sar ---------- */
C.sar = function (a, io) {
  const S = this.lin && this.lin.sar; if (!S) throw 'Cannot open /var/log/sysstat/sa24: No such file or directory\nPlease check if data collecting is enabled';
  const f = val(a, '-f') || '/var/log/sysstat/sa24'; if (!this.node(f)) throw 'Cannot open ' + f + ': No such file or directory'; const day = f.slice(-2), R = S[day]; if (!R) throw 'Invalid system activity file: ' + f;
  const s = val(a, '-s') || '00:00:00', e = val(a, '-e') || '23:59:59', full = t => t.length === 5 ? t + ':00' : t, rows = R.filter(r => r.t >= full(s) && r.t <= full(e)), fl = a.join(' ');
  const cols = /-\w*d/.test(fl) ? ['DEV', 'tps', 'rkB/s', 'wkB/s', 'await', '%util'] : /-\w*q/.test(fl) ? ['runq-sz', 'plist-sz', 'ldavg-1', 'ldavg-5', 'ldavg-15', 'blocked'] : /-\w*r/.test(fl) ? ['kbmemfree', 'kbavail', 'kbmemused', '%memused', 'kbcached'] : ['CPU', '%user', '%nice', '%system', '%iowait', '%steal', '%idle'], k = { DEV: 'd', 'runq-sz': 'q', kbmemfree: 'r', CPU: 'u' }[cols[0]];
  io.ln('Linux 6.8.0-45-generic (iceberg) \t12/' + day + '/26 \t_x86_64_\t(4 CPU)\n'); const w = c => c.map(x => lpad(x, 10)).join(''); io.ln(pad('', 8) + w(cols)); const all = []; rows.forEach(r => (k === 'd' ? r.d : [r[k]]).forEach(x => { io.ln(r.t + w(x)); all.push(x); }));
  if (rows.length && k !== 'd') io.ln('Average:' + w(cols.map((c, i) => isNaN(all[0][i]) ? all[0][i] : (all.reduce((n, x) => n + +x[i], 0) / all.length).toFixed(String(all[0][i]).includes('.') ? 2 : 0))));
};
Object.assign(L.DESC || {}, { fsck: 'check and repair a filesystem (only when it is not mounted)', smartctl: 'ask a disk about its health', timedatectl: 'show the time and if it is synchronized', chronyc: 'talk to chrony, the time service', sar: 'show CPU, memory and disk numbers of the past' });
})(typeof window !== 'undefined' ? window : globalThis);
