// Study material for the six newest Linux missions, same format as study_linux.js. Loaded after it.
(function (root) {
'use strict';
const S = root.LQ.STUDY, SA = ' -f /var/log/sysstat/sa07';
S.rows.push(
  [/\bls -li\b/, 'ls -li', 'Shows the inode number first. The number after the rights says how many names the file has.', 'ls -li /etc/hosts'],
  [/\bln (?!-s)/, 'ln FILE SECOND-NAME', 'Creates a hard link: a second name for the same file.', 'ln notes.txt keep.txt'],
  [/\bln -s/, 'ln -s TARGET LINK', 'Creates a soft link: a signpost to a path.', 'ln -s /var/log logs'],
  ['df -h -t', 'df -h -t TYPE', 'Shows only filesystems of one type.', 'df -h -t ext4'],
  [/mount -t tmpfs/, 'sudo mount -t tmpfs -o size=SIZE tmpfs FOLDER', 'Puts a filesystem in memory on a folder.', 'sudo mount -t tmpfs -o size=1G tmpfs /mnt/fast'],
  [/umount/, 'sudo umount FOLDER', 'Takes a disk away from its folder.', 'sudo umount /mnt/usb'],
  [/fsck -n/, 'sudo fsck -n DISK', 'Checks a filesystem and changes nothing.', 'sudo fsck -n /dev/sdz'],
  [/fsck -y/, 'sudo fsck -y DISK', 'Repairs a filesystem and says yes to every question. The disk must not be mounted.', 'sudo fsck -y /dev/sdz'],
  [/smartctl/, 'sudo smartctl -H DISK', 'Asks a disk about its own health.', 'sudo smartctl -H /dev/sdz'],
  [/curl -m/, 'curl -m SECONDS ADDRESS', 'Opens an address, but gives up after some seconds.', 'curl -m 5 http://10.1.1.1/'],
  [/ssh -fN -L/, 'ssh -fN -L MY-PORT:TARGET:TARGET-PORT USER@JUMP-HOST', 'Opens a tunnel. `-f` puts it into the background, `-N` starts no shell.', 'ssh -fN -L 7000:10.9.9.9:3306 anna@door'],
  [/\bss -tln/, 'ss -tln', 'Lists the open ports of this machine. `127.0.0.1` means: only for programs on this machine.', 'ss -tlnp'],
  [/ssh -J/, 'ssh -J USER@JUMP-HOST USER@SERVER COMMAND', 'Goes through a jump host to a server. Without a command you get a shell.', 'ssh -J anna@door anna@db7 uptime'],
  [/pkill -f/, 'pkill -f TEXT', 'Ends every process with this text in its command line.', 'pkill -f backup.py'],
  [/sar -u/, 'sar -u -f FILE -s START -e END', 'Shows the CPU numbers of the past. Without `-f` it is today.', 'sar -u' + SA + ' -s 10:00:00 -e 11:00:00'],
  [/sar -d/, 'sar -d -f FILE -s START -e END', 'The same for disks. `%util` is how busy, `await` is how long a request waits.', 'sar -d' + SA],
  ['timedatectl', 'timedatectl', 'Shows the time, the time zone, and if the clock is synchronized.', 'timedatectl list-timezones'],
  [/chronyc sources/, 'chronyc sources', 'Lists the time servers. `^*` is the one in use, `^?` gives no answer.', 'chronyc sources -v']
);
Object.assign(S.ask, {
  links: { 4: ['Which name is the same file as `report.txt`?', ['backup.txt', 'latest.txt'], 0], 6: ['Does the soft link still work?', ['Yes', 'No'], 1] },
  tmpfs: { 4: ['Did the file survive the unmount?', ['Yes', 'No'], 1] },
  fsck: { 1: ['Can you write to `/data`?', ['Yes', 'No'], 1], 7: ['Is the disk healthy?', ['Yes', 'No'], 1] },
  tunnel: { 1: ['Can you reach the page directly?', ['Yes', 'No'], 1], 3: ['Can other computers use your tunnel?', ['Yes', 'No'], 1] },
  sar: { 2: ['What did the CPU do at 03:10?', ['It calculated', 'It waited for a disk'], 1], 3: ['Which disk was busy?', ['sda', 'sdb'], 1], 4: ['Which job starts at that time?', ['backup', 'mails'], 0] },
  clock: { 2: ['Is the clock synchronized?', ['Yes', 'No'], 1], 3: ['Does the time server answer?', ['Yes', 'No'], 1] }
});
})(typeof window !== 'undefined' ? window : globalThis);
