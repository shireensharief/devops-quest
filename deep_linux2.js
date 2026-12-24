// "Interview depth" pages for the six newest Linux missions, same format as deep_linux.js.
(function (root) {
'use strict';
const S = root.LQ.STUDY;
Object.assign(S.deep, {
  links: {
    how: [
      ["What `rm` really does","It removes a name and lowers the counter in the inode. When the counter is 0 and no program has the file open, the space is free. That is why a deleted log can still fill a disk."],
      ["Why hard links stay on one disk","Inode numbers are counted for each filesystem. The same number on another disk is another file. For folders they are forbidden, because loops would confuse every tool."]
    ],
    out: { note: "Two lines of `ls -li`:", text: "262401 -rw-rw-r-- 2 you you 19 Dec 24 11:02 backup.txt\n262402 lrwxrwxrwx 1 you you 10 Dec 24 11:02 latest.txt -> report.txt", rows: [
      ["262401","The inode number. Equal numbers on one disk mean the same file."],
      ["2","How many names this inode has."],
      ["l at the start","A soft link. Its size, 10, is the length of the path in it."]
    ] },
    wrong: [
      ["A relative path in a soft link","It is read from the folder of the link, not from where you stand. Use a full path if the link is in another folder."],
      ["Thinking a hard link is a backup","There is only one copy of the data. If you change it under one name, it is changed under the other too."]
    ],
    ask: [
      ["What is stored in an inode, and what is not?","Type, rights, owner, size, times, the number of names, and where the data blocks are. Not the file name and not the content. The name stands in the folder."],
      ["How do teams use soft links for releases?","Each release gets its own folder, and a link called `current` points to the active one. To release, I create a new link and rename it over the old one with `mv -T`, so there is no moment without a link. A rollback is the same with the old folder."],
      ["Can a disk with free space refuse new files?","Yes, when all inodes are used, usually because of millions of tiny files. `df -i` shows it. On ext4 the number is fixed when the filesystem is created, so I delete files or build it again with more inodes. XFS creates inodes as it needs them."]
    ]
  },
  tmpfs: {
    how: [
      ["Where the data lives","In the page cache of the kernel. If memory gets tight, tmpfs pages can move to swap."],
      ["Containers","A container normally gets only 64 MB of `/dev/shm`. Databases and browsers in containers often need more, so you set `--shm-size` in Docker or an `emptyDir` with `medium: Memory` in Kubernetes."]
    ],
    wrong: [
      ["Forgetting that it uses memory","`free` shows it under shared and buff/cache. Files in a tmpfs cannot be thrown away like normal cache."],
      ["Important data in `/tmp`","On some systems `/tmp` is a tmpfs, and on others it is cleaned at every start."]
    ],
    ask: [
      ["Memory is used, but no process has it. Where do you look?","At files in tmpfs. `df -h -t tmpfs` shows if somebody left big files in `/dev/shm` or `/run`. In `free`, the column shared is high. After that I look at the kernel memory with `slabtop`."],
      ["What is the difference between tmpfs and a RAM disk?","A RAM disk is a block device with a fixed size, and it needs a filesystem on top. tmpfs is a filesystem itself, grows with its content up to the limit, and can use swap. Today people almost always use tmpfs."],
      ["Does a tmpfs in a pod count against its memory limit?","Yes. Files in an `emptyDir` with `medium: Memory` count as memory of the container that wrote them. Too many files can get it killed. So I set `sizeLimit` too."]
    ]
  },
  fsck: {
    how: [
      ["The journal","ext4 writes down its plan before it changes something. After a power cut it only has to replay the journal, which takes seconds. A full check is needed only if the filesystem is really damaged."],
      ["Read-only by choice","The option `errors=remount-ro` tells ext4 to stop writing after an error. Another choice is `continue`, which is dangerous."]
    ],
    out: { note: "The exit codes of `fsck`:", text: "0   no errors\n1   errors corrected\n4   errors left uncorrected\n8   operational error", rows: [
      ["1","Not a failure. The repair worked."],
      ["4","Also normal after `fsck -n`, because it repairs nothing."]
    ] },
    wrong: [
      ["Running it on a mounted disk","It can destroy a healthy filesystem."],
      ["Mounting it writable again and going on","`mount -o remount,rw` hides the problem. Find out why it happened."],
      ["`xfs_repair -L` as the first try","It throws the journal away, and data can be lost. Mount and unmount the disk first, so the journal is replayed."]
    ],
    ask: [
      ["How do you check the root filesystem? You cannot unmount it.","At the start, before it is mounted for writing: `fsck.mode=force` as a kernel option, or from a rescue system. In the cloud I stop the server, attach its volume to another server, and check it there."],
      ["`fsck` says the superblock is bad. What now?","ext4 keeps copies of it. `mke2fs -n` shows where they would be without writing anything, or `dumpe2fs` if it still can read the disk. Then I run `e2fsck -b` with the number of a copy. Before that I copy the whole disk with `dd` or `ddrescue`."],
      ["This happens on an EBS volume. What do you do?","I look at the volume status in AWS and take a snapshot first. Then I detach the volume, attach it to a helper server and check it there. If the data is damaged, I restore the last good snapshot. Then I look why, for example a volume that was attached to two servers."]
    ]
  },
  tunnel: {
    how: [
      ["Three directions","`-L` brings a remote service to you. `-R` offers a service of yours to the other side. `-D` opens a SOCKS proxy, so the browser can reach every address behind the jump host."],
      ["What the target sees","The connection comes from the jump host. So its firewall must allow the jump host, not your laptop."]
    ],
    wrong: [
      ["Agent forwarding with `-A`","An administrator of the jump host could use your key while you are logged in. `-J` does not have this problem."],
      ["`localhost` in the middle part","In `-L 9000:localhost:8080` it means the jump host itself, not your laptop."]
    ],
    ask: [
      ["The tunnel is open, but the page does not load. What do you check?","If ssh says \"open failed\", the jump host cannot reach the target: a wrong address, a firewall, or nobody listens. I test from the jump host with `nc -zv 10.0.5.30 8080`. If ssh is not allowed to forward at all, `AllowTcpForwarding` is off on the server."],
      ["How do you make a jump host safe?","It has no other job. Only keys or short-lived certificates, with a second factor, open only to known addresses. All logins are logged. Even better is no open SSH port at all, with Session Manager in AWS or a zero trust proxy."],
      ["What is a reverse tunnel good for?","A machine behind a firewall connects to the outside and offers its port there: `ssh -R 8000:localhost:3000 user@server`. It is used for support or a quick demo. By default the port is open only on the server itself. Many companies forbid it, because it goes around the firewall."]
    ]
  },
  clock: {
    how: [
      ["Stratum","How far a server is from an exact clock. An atomic clock or GPS is 0, a server directly on it is 1, and so on."],
      ["Step or slew","Step jumps to the right time. Slew makes the clock run slightly faster or slower until it fits. Databases do not like jumps, most of all not backwards."],
      ["Time zone is something else","The kernel counts in UTC. The time zone only changes how it is shown. Keep servers in UTC, so logs fit together."]
    ],
    wrong: [
      ["Two time services at once","`chrony` and `systemd-timesyncd` would both correct the clock. Use one."],
      ["Setting the time by hand","It is wrong again after some days, and nobody knows why."]
    ],
    ask: [
      ["How much difference is too much?","It depends. Kerberos allows 5 minutes by default, and AWS refuses signed requests that are more than about 5 to 15 minutes off, depending on the service. For the order of log lines even some milliseconds matter. I set an alert at a tenth of a second."],
      ["Certificates fail on only one server. What do you check first?","The time with `timedatectl`. \"Not yet valid\" means the clock is behind, \"expired\" can mean it is ahead. If the time is right, I check the CA certificates on that server and if a proxy sits in between."],
      ["What about time in containers?","A container uses the clock of its host, so I only need NTP on the hosts. A container can have another time zone, but it cannot normally change the clock."]
    ]
  },
  sar: {
    how: [
      ["How it collects","A timer or cron job runs `sadc` every 10 minutes. Each run saves the counters, and `sar` shows the averages in between. A short peak of 20 seconds disappears."],
      ["Live too","`sar -u 1 5` measures now: every second, 5 times. `sar -n DEV 1` shows the network."]
    ],
    out: { note: "One line of `sar -u`:", text: "03:10:00       all      7.40      0.00      5.10     71.30      0.00     16.20", rows: [
      ["7.40","`%user`: programs calculate very little."],
      ["71.30","`%iowait`: the CPU had nothing to do while it waited for a disk."],
      ["0.00 before the last","`%steal`: time that the cloud host gave to other machines."]
    ] },
    wrong: [
      ["Reading `%iowait` as CPU use","It is idle time while a disk works. On a server with many free cores it can be low although the disk is the problem."],
      ["`%util` of 99 on an NVMe disk","Such disks do many things at once, so 99 percent does not mean full. Look at `await`."]
    ],
    ask: [
      ["iowait is high. Is the disk always too slow?","No. Maybe a program reads much more than usual, like a backup, or the server swaps because memory is short. I check `sar -r` and `sar -W`, then `iotop` or `pidstat -d` for the program, and only then think about a faster disk."],
      ["You have Prometheus. Do you still need `sar`?","Often not. But it works when the network or the monitoring is down, costs almost nothing, and has numbers of every disk. On servers without an agent it is the only history."],
      ["How do you find a job that runs only at night?","I list `/etc/crontab`, `/etc/cron.d`, `crontab -l` of each user and `systemctl list-timers`. Then I compare with the logs at that minute. If it is still not clear, I let `pidstat` or `atop` write to a file during the night."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
