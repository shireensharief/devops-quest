/* Advanced Linux and DevOps missions. Same shape as levels.js.
   step[5] is either text to type in nano, or { keys } to press in vim (tests only). */
(function (root) {
'use strict';
const LQ = root.LQ, { D, F, own, M, G, newRepo, cluster, fwOpen, gitHead, ends, yaml } = LQ;
const me = (x, o) => F(x, { o: 'you', g: 'you', ...o }), home = (s, c) => Object.assign(s.root.c.home.c.you.c, c), boss = true;
const txt = (s, p) => (s.node(p) || {}).x || '', ran = re => (s, l) => re.test(l.cmd) && l.code === 0, kit = (s, ...p) => p.forEach(k => s.pkgs.add(k));
const Z = []; const zone = (part, topic, name, about, levels) => Z.push({ part, topic, name, about, levels });
const up = (s, n) => s.dk.ctr.find(c => c.name === n && c.st === 'Up');
const work = s => { s.cwd = '/home/you/shop'; }, rp = s => s.git['/home/you/shop'] || { br: {}, obj: {}, idx: {} }, tree = s => { const r = rp(s), h = gitHead(r); return h ? r.obj[h].t : {}; }, commits = s => { const r = rp(s), h = gitHead(r); return h ? LQ.anc(r, h).size : 0; };
const y = (s, p) => { try { return yaml(txt(s, p)); } catch { return {}; } };
const ready = (s, n) => { const d = s.kube && s.kube.deps[n]; return d ? s.kube.pods.filter(p => p.dep === n && p.hash === d.hash && p.st === 'Running' && !p.nr).length : 0; };

/* ================= PART 2: ADVANCED LINUX ================= */
const UNIT = '[Unit]\nDescription=Shop app\nAfter=network.target\n\n[Service]\nExecStart=/usr/bin/python3 /opt/shop/app.py\nUser=www-data\nRestart=always\n\n[Install]\nWantedBy=multi-user.target\n';
zone('Advanced Linux', 'Services', 'System Administration', 'vim, systemd units, disks, LVM and swap.', [
  { id: 'vim1', name: 'vim basics', view: 'tree', setup: s => home(s, { 'motd.txt': me('Wellcome to iceberg\nHave a nice day\n') }), intro: [
    ['Why vim?', 'Every Linux server has `vi` or `vim`. Sometimes it is the only editor there. It feels strange because it has modes: the same key does different things in different modes.'],
    ['Two modes to remember', 'You start in NORMAL mode, where keys are commands. Press `i` and you are in INSERT mode, where keys type text. Press `Esc` to go back to NORMAL. When you feel lost, press `Esc`.'],
    ['Getting out', 'From NORMAL mode type `:wq` and Enter to save and leave. Type `:q!` and Enter to leave without saving. Now you know more than most people who open vim for the first time.'],
    ['Moving', 'Arrow keys work. So do `h` `j` `k` `l`. `x` deletes the letter under the cursor.']],
    steps: [
      ['Open `motd.txt` in vim, look around, and leave again with `:q`.', 'vim motd.txt, then type :q and press Enter', 'vim motd.txt', (s, l) => !!l.vim, 'You got out. That is a famous first hurdle.', { keys: ':q\n' }],
      ['`Wellcome` has one l too many. Open the file, move onto an extra `l`, press `x`, and save with `:wq`.', 'vim motd.txt, press the right arrow three times, press x, then type :wq and Enter', 'vim motd.txt', s => /^Welcome to iceberg$/m.test(txt(s, '~/motd.txt')), '`x` removed one letter. No need to enter INSERT mode for that.', { keys: 'lllx:wq\n' }],
      ['Add a new last line that says `Drink water`.', 'vim motd.txt, press G (go to the end), press o (new line below), type the text, press Esc, then :wq', 'vim motd.txt', s => /\nDrink water\s*$/.test(txt(s, '~/motd.txt')), '`G` jumps to the end and `o` opens a new line in INSERT mode.', { keys: 'GoDrink water<Esc>:wq\n' }]],
    qa: ['How do you leave vim without saving?', 'Press Esc to be sure you are in normal mode, then type :q! and Enter. :wq saves and leaves.'] },
  { id: 'vim2', name: 'vim editing', view: 'tree', setup: s => home(s, { 'app.conf': me('# shop settings\nhost=old-server\nport=8080\ndebug=true\nbackup=old-server\nworkers=2\n') }), intro: [
    ['Whole lines at once', '`dd` deletes the line you are on. `yy` copies it and `p` pastes it below. `u` undoes the last change, as many times as you like.'],
    ['Search', 'Type `/word` and Enter to jump to a word. `n` jumps to the next one.'],
    ['Replace everywhere', '`:%s/old/new/g` replaces every `old` with `new` in the whole file. The `%` means all lines and the `g` means every match on a line. It is the same idea as `sed`.']],
    steps: [
      ['In `app.conf`, delete the whole `debug=true` line.', 'vim app.conf, type /debug and Enter, press dd, then :wq', 'vim app.conf', s => !/debug/.test(txt(s, '~/app.conf')) && /port=8080/.test(txt(s, '~/app.conf')), 'Two keys for a whole line.', { keys: '/debug\ndd:wq\n' }],
      ['Replace every `old-server` with `web01` using one command.', 'vim app.conf, type :%s/old-server/web01/g and Enter, then :wq', 'vim app.conf', s => { const t = txt(s, '~/app.conf'); return /host=web01/.test(t) && /backup=web01/.test(t) && !/old-server/.test(t); }, 'Both lines changed together.', { keys: ':%s/old-server/web01/g\n:wq\n' }],
      ['Change `workers=2` to `workers=8`.', 'vim app.conf, /workers and Enter, press $ to go to the end of the line, press r and then 8, then :wq', 'vim app.conf', s => /^workers=8$/m.test(txt(s, '~/app.conf')), '`r` replaces a single letter.', { keys: '/workers\n$r8:wq\n' }]],
    qa: ['How do you replace a word in a whole file in vim?', ':%s/old/new/g and Enter. Add c at the end (gc) to confirm each change.'] },
  { id: 'unit', name: 'Write a systemd service', view: 'services', setup: s => { s.root.c.opt.c.shop = D({ 'app.py': F('# pretend shop app\nport = 5000\nserve(port)\n') }); }, intro: [
    ['Started by hand is not enough', 'If you start an app from your terminal, it dies when you log out or when the server restarts. A systemd service keeps it running.'],
    ['The unit file', 'Services are described in text files in `/etc/systemd/system`, ending in `.service`. They have three parts. `[Unit]` says what it is, `[Service]` says how to run it, and `[Install]` says when to start it at boot.'],
    ['The lines that matter', '`ExecStart=` is the full command, with full paths. `User=` is who runs it, and it should not be root. `Restart=always` brings it back after a crash. `WantedBy=multi-user.target` means: start at a normal boot.']],
    steps: [
      ['Read the app in `/opt/shop/app.py` and find its port.', 'cat /opt/shop/app.py', 'cat /opt/shop/app.py', (s, l) => /port = 5000/.test(l.out), 'It listens on port 5000.'],
      ['Create `/etc/systemd/system/shop.service`. Run `/usr/bin/python3 /opt/shop/app.py` as user `www-data`, with `Restart=always` and an `[Install]` part.', 'sudo nano /etc/systemd/system/shop.service and type:\n\n' + UNIT, 'sudo nano /etc/systemd/system/shop.service', s => { const t = txt(s, '/etc/systemd/system/shop.service'); return /\[Service\]/.test(t) && /^ExecStart=\/usr\/bin\/python3 \/opt\/shop\/app\.py\s*$/m.test(t) && /^User=www-data/m.test(t) && /^Restart=(always|on-failure)/m.test(t) && /\[Install\][\s\S]*WantedBy=multi-user\.target/.test(t); }, 'The file exists, but systemd has not read it yet.', UNIT],
      ['Tell systemd to read its files again.', 'sudo systemctl daemon-reload', 'sudo systemctl daemon-reload', s => !!s.services.shop, 'Do this after every change to a unit file. Forgetting it is a very common mistake.'],
      ['Start the service and make it start at boot, in one command.', 'sudo systemctl enable --now shop', 'sudo systemctl enable --now shop', s => s.services.shop && s.services.shop.active && s.services.shop.enabled, '`enable` is for boot, `start` is for now. `--now` does both.'],
      ['Check that the app answers on its port.', 'curl localhost:5000', 'curl localhost:5000', (s, l) => /curl/.test(l.cmd) && /running/.test(l.out), 'A real service, made by you.'],
      ['Kill the app and see what systemd does.', 'sudo pkill -f app.py', 'sudo pkill -f app.py', s => s.services.shop && s.services.shop.restarts > 0 && s.services.shop.active, 'It came back by itself with a new process number. That is `Restart=always`.']],
    qa: ['How would you run an app as a service on Linux?', 'Write a unit file in /etc/systemd/system with ExecStart, User and Restart, run systemctl daemon-reload, then systemctl enable --now name. Check with systemctl status and journalctl -u name.'] },
  { id: 'newdisk', name: 'Mount a new disk (fstab)', view: 'disks', setup: s => s.disks.push({ name: 'sdb', dev: '/dev/sdb', size: 50 }), intro: [
    ['A disk needs three things', 'A new disk is just empty space. It needs a filesystem, which is a way to organise files. It needs a folder where it appears. And it needs a line in a file so it comes back after a restart.'],
    ['Mounting', 'Linux has no C: or D: drives. You attach a disk to a folder, and from then on that folder is the disk. This is called mounting.'],
    ['/etc/fstab', 'This file lists what to mount at boot. Each line has: device, folder, filesystem type, options, and two numbers that are usually `0 2` or `0 0`. A mistake here can stop a server from booting, so test it with `mount -a`.']],
    steps: [
      ['List the disks and find the empty one.', 'lsblk', 'lsblk', (s, l) => /sdb/.test(l.out), '`sdb` has no filesystem and no mount point.'],
      ['Put an ext4 filesystem on `/dev/sdb`.', 'sudo mkfs.ext4 /dev/sdb', 'sudo mkfs.ext4 /dev/sdb', s => s.disks[0].fs === 'ext4', 'This erases a disk, so always read the name twice.'],
      ['Create the folder `/data` and mount the disk there.', 'sudo mkdir /data, then sudo mount /dev/sdb /data', 'sudo mkdir /data && sudo mount /dev/sdb /data', s => s.disks[0].mount === '/data', 'Everything saved in `/data` now goes to the new disk.'],
      ['Make it permanent. Add a line for it to `/etc/fstab`.', "echo '/dev/sdb /data ext4 defaults 0 2' | sudo tee -a /etc/fstab", "echo '/dev/sdb /data ext4 defaults 0 2' | sudo tee -a /etc/fstab", s => /^(\/dev\/sdb|UUID=\S+)\s+\/data\s+ext4\s+\S+\s+\d\s+\d\s*$/m.test(txt(s, '/etc/fstab')) && /sda1/.test(txt(s, '/etc/fstab')), '`tee -a` adds to the file. Without `-a` you would have erased it. In real life use the UUID from `blkid`, because disk names can change.'],
      ['Test the file without a restart. Unmount the disk, then mount everything from fstab.', 'sudo umount /data, then sudo mount -a', 'sudo umount /data && sudo mount -a', (s, l) => /mount -a/.test(l.cmd) && s.disks[0].mount === '/data', 'If `mount -a` is happy, the next boot will be too.']],
    qa: ['How do you add a new disk to a Linux server?', 'lsblk to find it, mkfs.ext4 to make a filesystem, mkdir a mount point, mount it, add it to /etc/fstab by UUID, and test with mount -a before any reboot.'] },
  { id: 'lvm', name: 'LVM', view: 'disks', setup: s => s.disks.push({ name: 'sdb', dev: '/dev/sdb', size: 100 }), intro: [
    ['The problem', 'A normal partition has a fixed size. When it is full, you are in trouble. LVM puts a layer in between so you can grow storage while the server runs.'],
    ['Think of buckets of water', 'A physical volume (PV) is a disk you hand over. A volume group (VG) is the big tank they all pour into. A logical volume (LV) is a bucket you fill from the tank, and you can top it up later.']],
    steps: [
      ['Hand `/dev/sdb` over to LVM.', 'sudo pvcreate /dev/sdb', 'sudo pvcreate /dev/sdb', s => s.disks[0].pv, 'That is the physical volume.'],
      ['Create a volume group called `tank` from it.', 'sudo vgcreate tank /dev/sdb', 'sudo vgcreate tank /dev/sdb', s => s.vg && s.vg.name === 'tank', 'More disks can join later with `vgextend`.'],
      ['Cut out a 20G logical volume called `logs`.', 'sudo lvcreate -L 20G -n logs tank', 'sudo lvcreate -L 20G -n logs tank', s => s.disks.some(d => d.lv && d.name === 'logs' && d.size === 20), 'It appears as `/dev/tank/logs` and works like a disk.'],
      ['Give it a filesystem and mount it on `/mnt`.', 'sudo mkfs.ext4 /dev/tank/logs, then sudo mount /dev/tank/logs /mnt', 'sudo mkfs.ext4 /dev/tank/logs && sudo mount /dev/tank/logs /mnt', s => s.disks.some(d => d.name === 'logs' && d.mount === '/mnt'), 'In use. Now imagine it fills up.'],
      ['Grow it by 30G while it stays mounted. Grow the filesystem in the same command.', 'sudo lvextend -r -L +30G /dev/tank/logs', 'sudo lvextend -r -L +30G /dev/tank/logs', s => s.disks.some(d => d.name === 'logs' && d.size === 50 && d.grown), 'No downtime. `-r` resizes the filesystem too, which people often forget.']],
    qa: ['What is LVM and why use it?', 'Logical Volume Manager. It pools disks into a volume group and cuts logical volumes from it. You can grow volumes while they are in use and take snapshots.'] },
  { id: 'swap', name: 'Swap', view: 'stats', setup: s => { s.swap = 0; s.procs.push({ pid: 2305, user: 'shop', cpu: 8, mem: 61, cmd: 'shop-api' }); }, intro: [
    ['What swap is', 'Swap is disk space used when memory is full. Disk is far slower than memory, so swap does not make a server bigger. It gives you time instead of a sudden crash.'],
    ['A swap file', 'You do not need a new disk. An ordinary file can be swap. Only root may read it, because it holds pieces of what programs had in memory.']],
    steps: [
      ['Check memory and swap.', 'free -h', 'free -h', ran(/^free/), 'Swap is 0. There is no safety net.'],
      ['Create a 2G file called `/swapfile`.', 'sudo fallocate -l 2G /swapfile', 'sudo fallocate -l 2G /swapfile', s => { const n = s.node('/swapfile'); return n && n.size === 2 * G; }, 'It is only a big empty file so far.'],
      ['Make it readable and writable for root only.', 'sudo chmod 600 /swapfile', 'sudo chmod 600 /swapfile', s => { const n = s.node('/swapfile'); return n && n.m === 0o600; }, 'Passwords can end up in swap, so nobody else may read it.'],
      ['Prepare it as swap and turn it on.', 'sudo mkswap /swapfile, then sudo swapon /swapfile', 'sudo mkswap /swapfile && sudo swapon /swapfile', s => s.swap === 2, 'To keep it after a restart, add it to `/etc/fstab` as well.'],
      ['Check memory again.', 'free -h', 'free -h', (s, l) => /free/.test(l.cmd) && s.swap === 2 && l.code === 0, 'The safety net is there.']],
    qa: ['A server is swapping a lot. Is that a problem?', 'Yes, if it goes on. Constant si and so in vmstat mean memory is too small for the work, and everything slows down. Find what uses the memory, or add more. A little unused data in swap is harmless.'] }
]);

zone('Advanced Linux', 'Processes', 'Performance and Internals', 'Find out why a server is slow, stuck or crashing.', [
  { id: 'slow', name: 'vmstat, iostat, iotop', view: 'stats', setup: s => { s.stats = { wa: 71, io: 99.4, sw: 0 }; s.procs.push({ pid: 2311, user: 'shop', cpu: 3, mem: 4, cmd: 'shop-api' }, { pid: 2340, user: 'backup', cpu: 4, mem: 2, io: 47.1, cmd: 'backup-all --everything', onKill: () => { s.stats = { wa: 1, io: 2, sw: 0 }; } }); }, intro: [
    ['Slow is not one problem', 'A server can be slow because of four things: CPU, memory, disk or network. Before you fix anything, find out which one it is.'],
    ['vmstat in one look', 'In `vmstat 1 3`: `r` is how many programs wait for the CPU. `b` is how many wait for the disk. `si` and `so` show swapping, so memory trouble. `wa` is the percent of time the CPU sits waiting for the disk.']],
    steps: [
      ['Get the overview, one line per second, three times.', 'vmstat 1 3', 'vmstat 1 3', ran(/^vmstat/), 'CPU use is low, but `wa` is 71 and `b` is 6. The CPU is bored. Everything waits for the disk.'],
      ['Confirm it. Look at how busy the disk is.', 'iostat -x', 'iostat -x', ran(/iostat/), '`%util` is near 100 and `await` is over 200 ms. A healthy disk answers in a few.'],
      ['Find out which process is hammering the disk.', 'sudo iotop', 'sudo iotop', (s, l) => /iotop/.test(l.cmd) && /backup-all/.test(l.out), 'A full backup in the middle of the day.'],
      ['Stop it.', 'sudo kill 2340', 'sudo kill 2340', s => !s.procs.some(p => p.pid === 2340) && s.procs.some(p => p.pid === 2311), 'Next time run it at night, and start it with `ionice -c3` so it only uses the disk when nobody else does.'],
      ['Check that the waiting is gone.', 'vmstat 1 3', 'vmstat 1 3', (s, l) => /vmstat|iostat/.test(l.cmd) && s.stats.wa < 5, 'Back to normal.']],
    qa: ['A server is slow. How do you find out why?', 'Check load with uptime, then vmstat for CPU, memory, swap and disk wait. iostat -x for disks, top for CPU, free for memory, ss and ping for network. Find the bottleneck first, then the process that causes it.'] },
  { id: 'strace', name: 'Debug with strace', view: 'services', setup: s => { s.root.c.etc.c.shop = D({ 'app.conf': F('db_host=10.0.0.40\ndb_port=5432\n') }); s.services.shop = { desc: 'Shop API', active: false, enabled: true, cmd: 'shop-api --config /etc/shop/app.conf', check: () => null }; s.startSvc('shop'); const p = s.procs.find(p => p.svc === 'shop'); s.stuck = p.pid; p.trace = 'connect(7, {sa_family=AF_INET, sin_port=htons(5432), sin_addr=inet_addr("10.0.0.40")}, 16) = -1 ETIMEDOUT (Connection timed out)\nconnect(7, {sa_family=AF_INET, sin_port=htons(5432), sin_addr=inet_addr("10.0.0.40")}, 16) = -1 ETIMEDOUT (Connection timed out)'; }, intro: [
    ['Running, but doing nothing', 'The shop service is green. It writes no errors. But it answers nobody. The log does not help, so you have to look inside.'],
    ['System calls', 'A program cannot touch files or the network by itself. It asks the kernel, and each request is called a system call. `strace` lets you listen to those requests.'],
    ['The new facts', 'The team moved the database last night. Its new address is `10.0.0.21`.']],
    steps: [
      ['Find the process number (PID) of `shop-api`.', 'pgrep -f shop-api, or ps aux | grep shop', 'ps aux | grep shop', (s, l) => new RegExp('\\b' + s.stuck + '\\b').test(l.out), 'You need this number for the next step.'],
      ['Attach strace to that process.', 'sudo strace -p PID, with the number you found', 'sudo strace -p $(pgrep -f shop-api)', (s, l) => /ETIMEDOUT/.test(l.err + l.out), 'Over and over it tries to reach `10.0.0.40` port 5432, and nobody answers. That is the old database.'],
      ['Fix the address in `/etc/shop/app.conf`.', "sudo sed -i 's/10.0.0.40/10.0.0.21/' /etc/shop/app.conf", "sudo sed -i 's/10.0.0.40/10.0.0.21/' /etc/shop/app.conf", s => /db_host=10\.0\.0\.21/.test(txt(s, '/etc/shop/app.conf')), 'The file is right, but the program read it when it started.'],
      ['Restart the service so it reads the new setting.', 'sudo systemctl restart shop', 'sudo systemctl restart shop', s => { const p = s.procs.find(p => p.svc === 'shop'); return p && p.pid !== s.stuck; }, 'Solved without a single error message.']],
    qa: ['What is strace used for?', 'It shows the system calls a process makes. Use it when a program hangs or fails with no useful log, to see which file or network address it is stuck on. It slows the process down, so be careful in production.'] },
  { id: 'oom', name: 'Out of memory (OOM)', view: 'procs', setup: s => { s.services.shop = { desc: 'Shop API', active: false, enabled: true, failed: 'Main process exited, code=killed, status=9/KILL', cmd: 'shop-api', check: s => s.procs.some(p => p.pid === 2350) ? 'Main process exited, code=killed, status=9/KILL' : null }; s.procs.push({ pid: 2350, user: 'reports', cpu: 12, mem: 78, cmd: 'report-maker --all-years' }); s.kmsg.push('report-maker invoked oom-killer: gfp_mask=0x140cca, order=0', 'Out of memory: Killed process 2298 (shop-api) total-vm:3120044kB, anon-rss:2210332kB'); }, intro: [
    ['When memory runs out', 'If Linux has no memory left, it kills a program to save the system. This is the OOM killer. OOM means out of memory. The victim gets no chance to write a log.'],
    ['The killed one may be innocent', 'The kernel often picks a big process, not the guilty one. Look for what really ate the memory.'],
    ['Where it leaves a note', 'The kernel writes it down in its own log. Read that with `dmesg`.']],
    steps: [
      ['See what happened to the `shop` service.', 'systemctl status shop', 'systemctl status shop', (s, l) => /shop/.test(l.cmd) && /KILL|failed/i.test(l.out), 'Killed with signal 9, and nobody on the team did it.'],
      ['Look for the killer in the kernel log.', 'sudo dmesg | grep -i "out of memory"', 'sudo dmesg | grep -i "out of memory"', (s, l) => /dmesg|journalctl/.test(l.cmd) && /Out of memory/.test(l.out), 'There it is: `Killed process 2298 (shop-api)`.'],
      ['Find which process uses the most memory now.', 'ps aux --sort=-%mem', 'ps aux --sort=-%mem', (s, l) => /^(ps|top|htop)/.test(l.cmd) && /report-maker/.test(l.out), '`report-maker` takes 78%. The shop was only the victim.'],
      ['Stop `report-maker`.', 'sudo kill 2350', 'sudo kill 2350', s => !s.procs.some(p => p.pid === 2350), 'Memory is free again. The real fix is a limit: `MemoryMax=1G` in its service file.'],
      ['Bring the shop back.', 'sudo systemctl start shop', 'sudo systemctl start shop', s => s.services.shop.active, 'Found the cause, not only the symptom.']],
    qa: ['What is the OOM killer?', 'When memory runs out, the kernel kills a process to keep the system alive. You see it in dmesg or journalctl -k as "Out of memory: Killed process". Fix it with memory limits, by fixing the leak, or with more memory.'] },
  { id: 'zombie', name: 'Zombie processes', view: 'procs', setup: s => { s.procs.push({ pid: 2360, user: 'you', cpu: 0.2, mem: 0.5, cmd: 'job-runner', onKill: () => { s.procs = s.procs.filter(p => p.stat !== 'Z'); } }); for (const p of [2361, 2362, 2363]) s.procs.push({ pid: p, ppid: 2360, user: 'you', cpu: 0, mem: 0, stat: 'Z', cmd: '[job] <defunct>' }); }, intro: [
    ['What a zombie is', 'When a program ends, its parent must collect the result. Until then a tiny entry stays in the process list. That is a zombie. It uses no CPU and no memory, only a number.'],
    ['You cannot kill the dead', '`kill -9` does nothing to a zombie, because it has already ended. You have to deal with the parent.']],
    steps: [
      ['List all processes and find the ones with `Z` in the STAT column.', 'ps aux', 'ps aux', (s, l) => /ps/.test(l.cmd) && /defunct/.test(l.out) && /\bZ\b/.test(l.out), 'Three of them, all marked `<defunct>`.'],
      ['Try to kill one with force and see what happens.', 'kill -9 2361', 'kill -9 2361', (s, l) => /kill/.test(l.cmd) && /236[123]/.test(l.cmd) && s.procs.some(p => p.stat === 'Z'), 'Nothing. It is still there.'],
      ['Find the parent. The PPID column shows it.', 'ps -ef', 'ps -ef', (s, l) => /ps/.test(l.cmd) && /PPID/.test(l.out), 'All three belong to 2360, the `job-runner`.'],
      ['Stop the parent.', 'kill 2360', 'kill 2360', s => !s.procs.some(p => p.stat === 'Z'), 'With the parent gone, process 1 adopts the zombies and cleans them up at once.']],
    qa: ['How do you get rid of zombie processes?', 'You cannot kill them because they are already dead. Find the parent with ps -ef (PPID) and fix or restart it. A few are harmless. Many mean the parent has a bug and you could run out of process numbers.'] },
  { id: 'boot', name: 'Boot process', view: 'tree', viewRoot: '/boot', setup: s => { s.root.c.boot = D({ 'vmlinuz-6.8.0-45-generic': F('kernel\n', { size: 14 * M }), 'initrd.img-6.8.0-45-generic': F('initrd\n', { size: 68 * M }), grub: D({ 'grub.cfg': F('menuentry Ubuntu { linux /vmlinuz-6.8.0-45-generic root=/dev/sda1 ro quiet }\n') }) }); s.root.c.proc = D({ cmdline: F('BOOT_IMAGE=/vmlinuz-6.8.0-45-generic root=/dev/sda1 ro quiet\n') }); home(s, { 'a.txt': me('same file\n') }); }, intro: [
    ['Five steps', 'First, the firmware (BIOS or UEFI) checks the hardware and finds a disk. Second, the boot loader GRUB starts. Third, GRUB loads the kernel. Fourth, a small helper called the initrd lets the kernel reach the real disk. Fifth, the kernel starts process 1, systemd, and systemd starts everything else.'],
    ['This is a favourite question', 'Interviewers ask it because each step is a place where a server can get stuck.']],
    steps: [
      ['Look at the kernel and the initrd in `/boot`.', 'ls -lh /boot', 'ls -lh /boot', (s, l) => /vmlinuz/.test(l.out), '`vmlinuz` is the kernel. `initrd.img` is the helper.'],
      ['See what GRUB told the kernel. Read `/proc/cmdline`.', 'cat /proc/cmdline', 'cat /proc/cmdline', (s, l) => /root=/.test(l.out), '`root=/dev/sda1` tells the kernel which disk holds `/`.'],
      ['Find out which program has process number 1.', 'ps -p 1, or ps aux | head -3', 'ps aux | head -3', (s, l) => /init|systemd/.test(l.out), '`init` is systemd. Every other process comes from it.'],
      ['Ask which services made the last boot slow.', 'systemd-analyze blame', 'systemd-analyze blame', ran(/systemd-analyze\s+blame/), 'The slowest is at the top. Useful when a server takes minutes to start.'],
      ['Read the kernel messages from the boot.', 'sudo dmesg', 'sudo dmesg', ran(/dmesg/), 'Broken disks and missing drivers show up here.']],
    qa: ['What happens when a Linux server boots?', 'Firmware, then the GRUB boot loader, then the kernel with its initrd, then systemd as process 1, then the services of the default target. If it hangs, I check the console, GRUB options, fstab and journalctl -b.'] },
  { id: 'isolate', name: 'Namespaces and cgroups', view: 'procs', setup: s => { s.root.c.sys = D({ fs: D({ cgroup: D({ shop: D({ 'memory.max': F('max\n'), 'cpu.max': F('max 100000\n'), 'cgroup.procs': F('') }) }) }) }); }, intro: [
    ['There is no container in the kernel', 'Linux has no thing called a container. Docker combines two kernel features. Namespaces decide what a process can see. Cgroups decide how much it can use.'],
    ['You can do it by hand', '`unshare` starts a program in a new namespace. With `--pid --fork --mount-proc` it gets its own private process list.'],
    ['Limits are files', 'Cgroups live in `/sys/fs/cgroup`. To set a memory limit, you write a number into a file.']],
    steps: [
      ['List the namespaces that exist now.', 'lsns', 'lsns', ran(/lsns/), 'One of each type: processes, network, hostname, mounts. Everybody shares them.'],
      ['Run `ps aux` inside a new process namespace.', 'sudo unshare --pid --fork --mount-proc ps aux', 'sudo unshare --pid --fork --mount-proc ps aux', (s, l) => /unshare/.test(l.cmd) && /ps/.test(l.cmd) && !/sshd/.test(l.out) && l.code === 0, 'It sees only itself, and thinks it is process 1. That is how a container feels from the inside.'],
      ['Run `ps aux` normally and compare.', 'ps aux', 'ps aux', (s, l) => /^ps/.test(l.cmd) && /sshd/.test(l.out), 'The real machine still has all its processes.'],
      ['Limit the group `shop` to 100M of memory. Write `100M` into `/sys/fs/cgroup/shop/memory.max`.', 'echo 100M | sudo tee /sys/fs/cgroup/shop/memory.max', 'echo 100M | sudo tee /sys/fs/cgroup/shop/memory.max', s => /^(100M|104857600)\s*$/.test(txt(s, '/sys/fs/cgroup/shop/memory.max')), '`docker run -m 100m` does exactly this for you.']],
    qa: ['How do containers work under the hood?', 'They are normal Linux processes. Namespaces give them their own view of processes, network, mounts and hostname. Cgroups limit CPU and memory. The image gives them their own files. They share the host kernel.'] }
]);

zone('Advanced Linux', 'Security', 'Linux Security', 'Firewall, SSH hardening and SELinux.', [
  { id: 'ufw', name: 'Firewall (ufw)', view: 'fw', setup: s => { s.addNginx(); s.startSvc('nginx'); s.procs.push({ pid: 2370, user: 'postgres', cpu: 0.4, mem: 3, cmd: 'postgres', port: 5432 }); }, intro: [
    ['What a firewall does', 'It decides which ports strangers may knock on. Here a web server and a database are both open to the whole internet. The database should not be.'],
    ['ufw', '`ufw` means uncomplicated firewall. It writes the harder `iptables` or `nftables` rules for you.'],
    ['The classic disaster', 'If you turn the firewall on before allowing SSH, you throw yourself out of the server. Always allow port 22 first.']],
    steps: [
      ['Check whether the firewall is on.', 'sudo ufw status', 'sudo ufw status', ran(/ufw\s+status/), 'Inactive. Every open port can be reached.'],
      ['Allow SSH before anything else.', 'sudo ufw allow 22', 'sudo ufw allow 22', s => !s.fw.on && s.fw.rules.some(r => r[0] === '22' && r[1] === 'ALLOW'), 'Now you cannot lock yourself out.'],
      ['Allow web traffic on port 80.', 'sudo ufw allow 80', 'sudo ufw allow 80', s => s.fw.rules.some(r => r[0] === '80' && r[1] === 'ALLOW'), 'Visitors may come in.'],
      ['Turn the firewall on.', 'sudo ufw enable', 'sudo ufw enable', s => s.fw.on && fwOpen(s, 22) && fwOpen(s, 80) && !fwOpen(s, 5432), 'Everything that is not on the list is now blocked, including the database on 5432.'],
      ['See the lower level rules it made.', 'sudo iptables -L -n', 'sudo iptables -L -n', ran(/iptables/), '`policy DROP` means: throw away what no rule allows. Interviewers like to see that you know this exists.']],
    qa: ['What is the difference between a port that is refused and one that times out?', 'Refused means the machine answered but nothing listens there. A timeout usually means a firewall silently dropped the packets, or the machine is unreachable.'] },
  { id: 'sshd', name: 'SSH hardening', view: 'tree', viewRoot: '/etc/ssh', setup: s => { s.root.c.etc.c.ssh = D({ sshd_config: F('Port 22\nPermitRootLogin yes\nPasswordAuthentication yes\nPubkeyAuthentication yes\n') }); }, intro: [
    ['Robots are knocking right now', 'Any server on the internet gets thousands of password guesses a day. Two settings stop almost all of them.'],
    ['The two settings', '`PermitRootLogin no` means nobody logs in directly as root. `PasswordAuthentication no` means only SSH keys work, so there is nothing to guess.'],
    ['Do it safely', 'Test the file with `sshd -t` before you reload. And keep your current session open until a second one works.']],
    steps: [
      ['Read `/etc/ssh/sshd_config`.', 'cat /etc/ssh/sshd_config', 'cat /etc/ssh/sshd_config', (s, l) => /PermitRootLogin/.test(l.out), 'Both doors are open.'],
      ['Set `PermitRootLogin` to `no`.', "sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config, or use sudo vim", "sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config", s => /^PermitRootLogin no\s*$/m.test(txt(s, '/etc/ssh/sshd_config')), 'People log in as themselves and use `sudo`, so the log shows who did what.'],
      ['Set `PasswordAuthentication` to `no`.', "sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config", "sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config", s => /^PasswordAuthentication no\s*$/m.test(txt(s, '/etc/ssh/sshd_config')), 'Only keys from now on. Check that your own key works first.'],
      ['Test the file for mistakes.', 'sudo sshd -t', 'sudo sshd -t', ran(/sshd\s+-t/), 'Silence means it is fine.'],
      ['Reload SSH so the settings take effect.', 'sudo systemctl reload ssh', 'sudo systemctl reload ssh', ran(/systemctl\s+(reload|restart)\s+sshd?/), 'Open sessions survive this.']],
    qa: ['How do you secure SSH on a server?', 'Keys only, no passwords, no root login, limit users with AllowUsers, put it behind a firewall or VPN, keep it updated, and use fail2ban against guessing. Test with sshd -t before reloading.'] },
  { id: 'selinux', name: 'SELinux', view: 'sel', setup: s => { s.addNginx(); s.sel = { mode: 'Enforcing', log: [] }; const h = s.root.c.var.c.www.c.html.c; h['index.html'].ctx = 'user_home_t'; s.startSvc('nginx'); }, intro: [
    ['A second guard', 'On Red Hat, CentOS and Fedora, SELinux checks every access as well. Even if `rwx` allows something, SELinux can still say no.'],
    ['Labels', 'Each file has a label, and each program too. The web server may only read files labelled `httpd_sys_content_t`. A file moved with `mv` from a home folder keeps its old label, and then the website breaks.'],
    ['Do not turn it off', 'Many guides say to disable SELinux. In an interview, say that you would fix the label instead.']],
    steps: [
      ['See the problem.', 'curl -I localhost', 'curl -I localhost', (s, l) => /403/.test(l.out), '403 Forbidden. You have met this before.'],
      ['Check the normal permissions of the page.', 'ls -l /var/www/html', 'ls -l /var/www/html', (s, l) => /ls/.test(l.cmd) && /rw-r--r--/.test(l.out), 'Everyone may read it. So `rwx` is not the reason.'],
      ['Check if SELinux is on.', 'getenforce', 'getenforce', ran(/getenforce/), '`Enforcing` means it blocks. `Permissive` would only write a note.'],
      ['Show the labels of the files.', 'ls -Z /var/www/html', 'ls -Z /var/www/html', (s, l) => /user_home_t/.test(l.out), '`user_home_t` says: this belongs in a home folder. The web server may not touch it.'],
      ['Put the correct labels back on everything in `/var/www`.', 'sudo restorecon -Rv /var/www', 'sudo restorecon -Rv /var/www', s => s.sel.mode === 'Enforcing' && txt(s, '/var/www/html/index.html') && s.node('/var/www/html/index.html').ctx === 'httpd_sys_content_t', 'It knows which label belongs to which folder.'],
      ['Prove it.', 'curl localhost', 'curl localhost', (s, l) => /curl/.test(l.cmd) && l.code === 0 && !/403/.test(l.out), 'Fixed, and the guard is still on duty.']],
    qa: ['A service is denied access but file permissions look right. What now?', 'Check SELinux or AppArmor. getenforce shows the mode, ls -Z shows labels, ausearch -m avc shows denials. Fix the label with restorecon or semanage, or allow it with a boolean. Do not just disable it.'] }
]);

const fnS = '#!/bin/bash\nlog() {\n  echo "[$1] $2"\n}\nlog INFO "backup started"\nlog ERROR "disk is full"\n';
const arS = '#!/bin/bash\nservers=(web01 web02 db01)\necho "count: ${#servers[@]}"\nfor s in "${servers[@]}"; do\n  echo "checking $s"\ndone\n';
const stS = '#!/bin/bash\nset -euo pipefail\ntrap \'rm -f work.tmp; echo cleaned up\' EXIT\ntouch work.tmp\ncp missing.txt work.tmp\necho finished\n';
const ctS = '#!/bin/bash\ncase "$1" in\n  start) echo "starting shop" ;;\n  stop) echo "stopping shop" ;;\n  *) echo "usage: $0 start|stop" >&2; exit 2 ;;\nesac\n';
const bkS = '#!/bin/bash\nset -euo pipefail\nsrc=$1\nname="${src%/}-backup.tar.gz"\nif [ ! -d "$src" ]; then\n  echo "no such folder: $src" >&2\n  exit 1\nfi\ntar -czf "$name" "$src"\necho "saved $name"\n';
zone('Advanced Linux', 'Scripting', 'Advanced Bash', 'Functions, arrays, error handling and arguments.', [
  { id: 'funcs', name: 'Functions', view: 'vars', intro: [
    ['Give a name to a few lines', 'When you write the same lines twice, make a function. `greet() { echo "hi $1"; }` creates one, and `greet Ana` runs it.'],
    ['Arguments', 'Inside a function, `$1` is the first thing you gave it and `$2` the second. Use `local name=$1` so the variable does not leak out.'],
    ['Result', 'A function gives back an exit code with `return 0` or `return 1`. To give back text, `echo` it and catch it with `$( )`.']],
    steps: [
      ['Create a function `greet` that prints `hi` and its first argument.', 'greet() { echo "hi $1"; }', 'greet() { echo "hi $1"; }', s => !!s.fns.greet, 'Nothing happened yet. You only taught the shell a new word.'],
      ['Use it to greet `Ana`.', 'greet Ana', 'greet Ana', (s, l) => /^greet/.test(l.cmd) && /^hi Ana$/m.test(l.out), 'It works like any other command.'],
      ['Write `log.sh` with a function `log` that prints `[LEVEL] message`. Call it once for INFO and once for ERROR.', fnS, 'nano log.sh', s => { const t = txt(s, '~/log.sh'); return /log\s*\(\)\s*\{/.test(t) && /\$1/.test(t) && /\$2/.test(t) && /^\s*log\s+ERROR/m.test(t) && /^\s*log\s+INFO/m.test(t); }, 'Almost every real script has a function like this.', fnS],
      ['Run it.', 'bash log.sh', 'bash log.sh', (s, l) => /log\.sh/.test(l.cmd) && /\[INFO\]/.test(l.out) && /\[ERROR\]/.test(l.out), 'One place to change the format for every message.']],
    qa: ['How does a bash function return a value?', 'return only gives an exit code from 0 to 255. For text, echo it and capture it with $(function). Use local for variables inside so they do not overwrite others.'] },
  { id: 'arrays', name: 'Arrays', view: 'vars', intro: [
    ['An array holds many values', '`servers=(web01 web02)` makes a list. Counting starts at 0, so `${servers[0]}` is the first.'],
    ['All of them', '`"${servers[@]}"` means every item, each kept whole even if it has spaces. `${#servers[@]}` is how many there are. `servers+=(db01)` adds one.']],
    steps: [
      ['Create an array `servers` with `web01` and `web02`.', 'servers=(web01 web02)', 'servers=(web01 web02)', s => Array.isArray(s.vars.servers) && s.vars.servers.join() === 'web01,web02', 'Look at the table. It has numbered boxes.'],
      ['Print only the second one.', 'echo ${servers[1]}', 'echo ${servers[1]}', (s, l) => /servers\[1\]/.test(l.cmd) && /^web02$/m.test(l.out), 'Number 1 is the second, because counting starts at 0.'],
      ['Add `db01` to the list.', 'servers+=(db01)', 'servers+=(db01)', s => Array.isArray(s.vars.servers) && s.vars.servers.join() === 'web01,web02,db01', 'Without the `+` you would have replaced the list.'],
      ['Write `check.sh`. It has an array of three servers, prints `count: 3`, and then prints `checking NAME` for each.', arS, 'nano check.sh', s => { const t = txt(s, '~/check.sh'); return /=\(/.test(t) && /\[@\]/.test(t) && /\bfor\b/.test(t) && /\$\{#/.test(t); }, 'Keep the quotes around `"${servers[@]}"`.', arS],
      ['Run it.', 'bash check.sh', 'bash check.sh', (s, l) => /check\.sh/.test(l.cmd) && /count: 3/.test(l.out) && (l.out.match(/checking/g) || []).length === 3, 'The same loop could restart 300 servers.']],
    qa: ['How do you loop over an array in bash?', 'for s in "${servers[@]}"; do ...; done. The quotes and the @ keep items with spaces in one piece.'] },
  { id: 'strict', name: 'Error handling (set -e, trap)', view: 'tree', setup: s => home(s, { 'careless.sh': me('#!/bin/bash\ncp missing.txt backup.txt\necho "backup finished"\n') }), intro: [
    ['Bash keeps going', 'If a line fails, bash carries on with the next one. A backup script can fail completely and still say "finished".'],
    ['Three switches', '`set -e` stops at the first error. `set -u` stops if you use a variable that does not exist. `set -o pipefail` notices errors in the middle of a pipeline. Together: `set -euo pipefail`.'],
    ['Clean up, always', '`trap "command" EXIT` runs the command when the script ends, no matter why. Use it to remove temporary files.']],
    steps: [
      ['Run `careless.sh` and read what it claims.', 'bash careless.sh', 'bash careless.sh', (s, l) => /careless/.test(l.cmd) && /finished/.test(l.out), 'The copy failed, but the script said finished. Somebody will believe it.'],
      ['Write `strict.sh`. Start with `set -euo pipefail`, set a `trap` that removes `work.tmp` and prints `cleaned up`, then create `work.tmp`, then copy `missing.txt`, then print `finished`.', stS, 'nano strict.sh', s => { const t = txt(s, '~/strict.sh'); return /^set -euo pipefail/m.test(t) && /^trap .*EXIT/m.test(t) && /missing\.txt/.test(t) && /finished/.test(t); }, 'The trap has to be set before the thing that can fail.', stS],
      ['Run it. It should stop at the error and still clean up.', 'bash strict.sh', 'bash strict.sh', (s, l) => /strict\.sh/.test(l.cmd) && l.code !== 0 && /cleaned up/.test(l.out) && !/finished/.test(l.out), 'It stopped, it told the truth, and it left nothing behind.'],
      ['Check that `work.tmp` is really gone.', 'ls', 'ls', (s, l) => /^ls/.test(l.cmd) && !s.node('~/work.tmp') && l.code === 0, 'Clean.']],
    qa: ['What does set -euo pipefail do?', '-e stops the script when a command fails. -u makes an unset variable an error. -o pipefail makes a pipeline fail if any part fails, not only the last. I use it at the top of most scripts.'] },
  { id: 'casesh', name: 'case and arguments', view: 'tree', setup: s => home(s, { photos: own(D({ 'a.jpg': me('img\n'), 'b.jpg': me('img\n') })) }), intro: [
    ['Choosing with case', 'When one value can be many things, `case` is easier to read than a long `if`. Each choice ends with `;;`, and `*)` catches everything else.'],
    ['Help people who get it wrong', 'A good script prints how to use it, sends that message to stderr with `>&2`, and exits with a code that is not 0.'],
    ['Cutting names', '`${file%.txt}` removes `.txt` from the end. `${path##*/}` keeps only what comes after the last slash.']],
    steps: [
      ['Write `shop.sh` that accepts `start` and `stop`. For anything else print a usage line to stderr and exit with 2.', ctS, 'nano shop.sh', s => { const t = txt(s, '~/shop.sh'); return /\bcase\b/.test(t) && /start\)/.test(t) && /stop\)/.test(t) && /\*\)/.test(t) && /esac/.test(t) && /exit 2/.test(t); }, 'Scripts in `/etc/init.d` look just like this.', ctS],
      ['Run it with `start`.', 'bash shop.sh start', 'bash shop.sh start', (s, l) => /shop\.sh\s+start/.test(l.cmd) && l.code === 0 && /start/.test(l.out), 'The right branch ran.'],
      ['Run it with a word it does not know, and check that it fails.', 'bash shop.sh dance', 'bash shop.sh dance', (s, l) => /shop\.sh/.test(l.cmd) && l.code === 2, 'Exit code 2 is the usual sign for wrong use.'],
      ['Now a useful one. Write `backup.sh` that takes a folder name, checks that it exists, and packs it into `NAME-backup.tar.gz`.', bkS, 'nano backup.sh', s => { const t = txt(s, '~/backup.sh'); return /\$1/.test(t) && /-d /.test(t) && /tar\s+-?c/.test(t) && /exit 1/.test(t); }, 'Check the input first, act second.', bkS],
      ['Back up the `photos` folder with it.', 'bash backup.sh photos', 'bash backup.sh photos', s => !!s.node('~/photos-backup.tar.gz'), 'You just wrote a tool.']],
    qa: ['Write a script that backs up a folder passed as an argument.', 'Start with set -euo pipefail. Check that $1 is a folder with [ -d "$1" ], print an error to stderr and exit 1 if not, then tar -czf with a name and date. Quote every variable.'] }
]);
root.LQ2 = { Z, zone, me, home, boss, txt, ran, kit, up, work, rp, tree, commits, y, ready };
})(typeof window !== 'undefined' ? window : globalThis);
