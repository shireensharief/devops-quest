// "Interview depth" pages, opened after the tasks of a mission. study.js joins them by mission id.
// how: [title, text], out: { note, text, rows: [part, meaning] }, wrong: [mistake, why], ask: [question, spoken answer]
(function (root) {
'use strict';
const S = root.LQ.STUDY;
S.deep = Object.assign(S.deep || {}, {
  bigpicture: {
    how: [
      ["Kernel, distribution, shell","The kernel is one program that controls the hardware. A distribution such as Ubuntu adds a package manager, tools and settings around it. The shell is only one of those tools."],
      ["Why servers run Linux","It is free, it runs for months without a restart, everything can be done by text, and text can be put into scripts. That last point is why DevOps depends on it."]
    ],
    wrong: [
      ["Saying Linux is a programming language or an app","It is an operating system kernel. In daily speech people use the name for the whole system."],
      ["Saying every Linux is the same","The kernel is shared, but the package manager, the default tools and the support time differ between distributions."]
    ],
    ask: [
      ["What is the difference between Linux and Ubuntu?","Linux is the kernel, the part that talks to the hardware. Ubuntu is a distribution: the Linux kernel plus a package manager, a shell, system tools and default settings. Red Hat and Debian are other distributions built on the same kernel."],
      ["Why is Linux used on most servers?","It is stable, free to use and light, because it does not need a desktop. Almost everything can be automated from the command line. Containers and most cloud tools were also built on Linux features first."],
      ["Does an app talk to the hardware directly?","Normally no. The app asks the kernel with a system call, for example to read a file. The kernel checks if that is allowed, does the work and returns the result. This protects programs from each other."]
    ]
  },
  hello: {
    how: [
      ["What happens when you press Enter","The shell reads the line, splits it into words at the spaces, fills in variables and stars, finds the program and starts it. The first word is the command, the rest are arguments."],
      ["Terminal and shell are two things","The terminal is the window that shows text. The shell is the program inside it that understands your commands."]
    ],
    wrong: [
      ["Forgetting that Linux sees capital letters","`Echo` and `echo` are different names. Most commands are all small letters."],
      ["Working without knowing who and where you are","`whoami` and `pwd` take one second. Checking them before a risky command has saved many servers."]
    ],
    ask: [
      ["What is the difference between a terminal and a shell?","The terminal only shows text and sends my keys. The shell is the program that reads the command, runs it and gives back the prompt. I can run different shells, such as bash or zsh, in the same terminal."],
      ["What does the prompt tell you?","Usually the user, the machine name and the current folder. A dollar sign at the end means a normal user, a hash sign means root. I always read it before I run something risky, so I do not do it on the wrong server."],
      ["Which shells do you know?","Bash is the default on most Linux servers. `sh` is the simple standard shell that small systems use. Zsh is the default on macOS. For scripts I write bash and say so in the first line."]
    ]
  },
  look: {
    how: [
      ["Where the details come from","The name of a file is stored in its folder. Everything else, such as owner, size and dates, is stored in the inode of the file. `ls -l` has to read both."],
      ["Sorting","`ls -lt` puts the newest first and `ls -lS` the biggest first. Add `r` to turn the order around, so `ls -ltr` ends with the newest file, just above your prompt."]
    ],
    out: { note: "One line of `ls -l`:", text: "drwxr-x--- 3 ana dev 4096 Dec 12 09:14 reports", rows: [
      ["d","The type. `d` folder, `-` file, `l` link."],
      ["rwxr-x---","Rights of the owner, the group and all others."],
      ["3","Number of hard links. For a folder on ext4 it is 2 plus the number of folders inside."],
      ["ana dev","Owner and group."],
      ["4096","Size in bytes. For a folder this is the size of its list of names, not of its content."],
      ["Dec 12 09:14","When the content was last changed."]
    ] },
    wrong: [
      ["Reading the size of a folder from `ls`","It does not include what is inside. Use `du -sh FOLDER`."],
      ["Using the output of `ls` in scripts","Names with spaces break it. Use a star pattern or `find`."]
    ],
    ask: [
      ["How do you find the newest file in a folder?","I run `ls -lt` and look at the first line, or `ls -ltr` so that the newest is at the bottom next to my prompt. If I need it in a big tree, I use `find` with `-mmin` or `-mtime`."],
      ["Why does `ls -l` show 4096 for a folder full of big files?","That number is the space the folder uses for its list of names, one block. To see how much the files use, I run `du -sh` on the folder."],
      ["What are the three times a file has?","`mtime` is when the content changed, `ctime` is when the inode changed, for example the permissions, and `atime` is when it was last read. `ls -l` shows `mtime`. `stat` shows them all."]
    ]
  },
  walk: {
    how: [
      ["The current folder belongs to the process","Every process has its own current folder. That is why `cd` must be built into the shell: a separate program could only change its own folder and then end."],
      ["Dot and dot dot are real","`.` and `..` are entries in every folder. `..` points to the folder above. At `/` it points to itself."]
    ],
    wrong: [
      ["Using relative paths in cron or services","They do not start in your home folder. Write the full path there."],
      ["A space after the slash","`cd / var` is not `cd /var`. With `rm` the same slip deletes the wrong thing."]
    ],
    ask: [
      ["Why is `cd` built into the shell?","Because the current folder belongs to each process. If `cd` were a separate program, it would change its own folder and then exit, and my shell would still be where it was."],
      ["You are deep in a folder and want to jump somewhere and come back. How?","`cd -` takes me back to the last folder. For more places I use `pushd` and `popd`, which keep a stack of folders."],
      ["You cannot `cd` into a folder although you can list it. Why?","Listing needs the `r` right and entering needs `x`. So I have read but not execute on that folder. The owner or root can add it with `chmod`."]
    ]
  },
  helpme: {
    how: [
      ["Sections of the manual","The manual has numbered parts. 1 is commands, 5 is file formats and 8 is admin commands. `man passwd` explains the command, `man 5 passwd` explains the file `/etc/passwd`."],
      ["How the shell finds a command","It looks for an alias, then a function, then a builtin, then through the folders in `PATH`, from left to right. The first match wins. `type NAME` shows which one it takes."]
    ],
    wrong: [
      ["Trusting `which` for everything","It only looks through `PATH`. It does not know builtins, and often not aliases. `type` does."],
      ["Typing passwords on the command line","They stay in `~/.bash_history`, and others can see them in the process list."]
    ],
    ask: [
      ["You know what you want to do but not the command. What do you do?","I search the manual with `man -k` and a keyword, for example `man -k partition`. Then I read the man page or `--help`. If I use an example from the internet, I check each option before I run it on a server."],
      ["Two versions of a program are installed. Which one runs?","The one in the folder that comes first in `PATH`. `type -a NAME` lists all matches in order. If the wrong one runs, I use the full path or change the order in `PATH`."],
      ["A command is not found but the program is installed. Why?","Its folder is probably not in `PATH`. I look for the file with `find` or ask the package manager which files it installed. Then I add the folder to `PATH` or call it by its full path. In cron this happens a lot, because its `PATH` is short."]
    ]
  },
  make: {
    how: [
      ["What `touch` is really for","It updates the time of a file. Making an empty file is what happens when the file does not exist yet."],
      ["What a new file costs","Each file needs an inode and an entry in the folder. Very many tiny files can fill the inode table while the disk still has space."]
    ],
    wrong: [
      ["Expecting `mkdir -p` to set rights on all levels","With `-m` only the last folder gets the mode. The folders above get the default rights."],
      ["Names with spaces","`mkdir my folder` makes two folders. Use quotes, or better a dash."]
    ],
    ask: [
      ["How do you create many folders with one command?","With braces: `mkdir -p app/{logs,config,data}`. The shell writes out the three names before `mkdir` starts."],
      ["Why do scripts use `mkdir -p`?","It makes all missing folders on the way, and it does not fail if the folder is already there. So the script can run twice with the same result. That is called idempotent."],
      ["You get \"Permission denied\" from `touch`. What do you check?","Creating a file changes the folder, so I need write and execute on the folder. I check it with `ls -ld FOLDER` and see who I am with `id`."]
    ]
  },
  write: {
    how: [
      ["Who opens the file","The shell opens it before the command starts. That is why `sudo echo hi > /etc/file` fails: `sudo` covers only `echo`, while your own shell tries to open the file."],
      ["`less` and `cat`","`less` reads only what it shows, so it opens a file of many gigabytes at once. In it, `/word` searches, `G` goes to the end and `q` leaves."]
    ],
    wrong: [
      ["`sort file > file`","The shell empties the file before `sort` reads it, so all is lost. Write to another name, or use `sort -o file file`."],
      ["One arrow where you wanted two","`>` wipes the file. `set -o noclobber` makes bash refuse to overwrite with `>`."]
    ],
    ask: [
      ["Why does `sudo echo text > /etc/file` give \"Permission denied\"?","The redirect is done by my own shell, before `sudo` starts, and my shell is not root. I use `echo text | sudo tee /etc/file`, because then `tee` opens the file as root. With `-a` it adds to the end."],
      ["How do you look at a log of 10 GB?","Not with `cat` or an editor. I use `less`, which does not load the whole file, or `tail` for the end, and `grep` for the lines I need."],
      ["How do you empty a file without deleting it?","`> file` or `truncate -s 0 file`. This matters for logs that a program has open, because deleting the file would not free the space."]
    ]
  },
  copy: {
    how: [
      ["Why `mv` is so fast","On the same filesystem only the name changes, so even 100 GB moves at once. To another disk, `mv` has to copy everything and then delete the original."],
      ["What `cp` changes","The copy belongs to you and gets the time of now. `cp -a` keeps owner, rights, times and links. Keeping the owner needs root."]
    ],
    wrong: [
      ["`cp` over an existing file","It overwrites without asking. `-i` asks first, `-n` never overwrites."],
      ["Copying a live database","The files change while you copy, so the copy may be broken. Use the dump tool of the database or a snapshot."]
    ],
    ask: [
      ["Why is `mv` sometimes instant and sometimes slow?","Inside one filesystem it only changes the entry in the folder, so size does not matter. Between two filesystems it must copy all data and then remove the source."],
      ["How do you replace a config file safely?","I make a backup with a date in the name, change the copy, and test it if the program has a test command, such as `nginx -t`. Then I move it into place and reload. If it goes wrong I move the backup back."],
      ["What is the difference between `cp -r` and `cp -a`?","Both copy folders. `-a` also keeps rights, owner, times and symbolic links as they are, so I use it for backups and for moving application data. For large or remote copies I prefer `rsync -a`."]
    ]
  },
  remove: {
    how: [
      ["Deleting removes a name","`rm` removes the entry in the folder. The data is freed when no name and no open program uses the inode any more."],
      ["Rights","To delete a file you need write and execute on the folder, not on the file itself. The sticky bit, as on `/tmp`, limits this to the owner."]
    ],
    wrong: [
      ["A variable that is empty","`rm -rf \"$DIR\"/*` becomes `rm -rf /*` if `DIR` is empty. Use `set -u`, or write `\"${DIR:?}\"`, which stops the script."],
      ["`rm *` in a folder with a million files","The list is too long for one command. Use `find . -type f -delete`."]
    ],
    ask: [
      ["Can you get back a file after `rm`?","Not with normal tools, so I rely on backups or snapshots. There is one special case: if a program still has the file open, I can copy it back from `/proc/PID/fd`."],
      ["A file is not yours, but you could delete it. How?","Deleting changes the folder, not the file. I had write and execute on the folder and there was no sticky bit. That is why shared folders should have the sticky bit."],
      ["How do you protect yourself from a wrong `rm -rf`?","I check `pwd`, and I run `ls` with the same pattern first. In scripts I use `set -u` and full paths. I do not work as root all day, and there are tested backups."]
    ]
  },
  arch1: {
    how: [
      ["Layers","Hardware, kernel, libraries, shell and tools, applications. A request goes down through the layers and the answer comes back up."],
      ["What a distribution decides","The package manager, how long security updates come, the default services and the tested versions. Companies choose by support time and by what their tools support."],
      ["Architecture","A program is built for one CPU family. An image built for `aarch64` does not run on `x86_64` without emulation. This matters with ARM servers and with laptops that have ARM chips."]
    ],
    wrong: [
      ["Upgrading the kernel and forgetting the restart","The new kernel is on the disk, but `uname -r` still shows the old one until you reboot."],
      ["Thinking a container has its own kernel","It has its own files and tools, but it uses the kernel of the host."]
    ],
    ask: [
      ["You log in to an unknown server. What do you check first?","The distribution with `cat /etc/os-release`, the kernel with `uname -r`, the CPU and memory with `lscpu` and `free -h`, the disks with `df -h`, and how long it has been up with `uptime`. Then I look at what runs with `systemctl` and `ss -tulnp`."],
      ["A security hole in the kernel was fixed and you installed the update. Are you safe?","Not yet. The running kernel is still the old one, so I compare `uname -r` with the installed version and plan a restart. Some companies use live patching to bridge the time."],
      ["How can an Ubuntu container run on a Red Hat host?","The container brings only the Ubuntu files and tools. It makes system calls to the Red Hat kernel, and the system call interface is the same on both. So only the kernel is shared."],
      ["What does \"exec format error\" mean?","The program was built for another CPU, for example ARM on an Intel server, or a script has a broken first line. I check with `uname -m` and `file PROGRAM`, then build it for the right architecture."]
    ]
  },
  arch2: {
    how: [
      ["What a system call costs","The CPU switches from user mode to kernel mode and back. That is quick, but millions of tiny reads add up. This is why programs read in bigger blocks."],
      ["Return codes","The kernel answers with a number. If it is negative, it is an error such as `ENOENT` (does not exist), `EACCES` (not allowed) or `EAGAIN` (try again later)."]
    ],
    out: { note: "Part of an `strace`:", text: "openat(AT_FDCWD, \"/etc/app.conf\", O_RDONLY) = -1 EACCES (Permission denied)", rows: [
      ["openat","The name of the system call: open a file."],
      ["\"/etc/app.conf\"","The file it wanted. This shows which path a program really uses."],
      ["O_RDONLY","It only wanted to read."],
      ["-1 EACCES","It failed, and this is the exact reason."]
    ] },
    wrong: [
      ["Leaving `strace` on a busy production program","It can slow the program down a lot. Use it for a short time, or limit it with `-e trace=openat`."],
      ["Mixing up a system call and a library function","`printf` is a function in libc. In the end it calls `write`, which is the system call."]
    ],
    ask: [
      ["What is the difference between user space and kernel space?","Programs run in user space with limited rights and their own memory. The kernel runs in kernel space with full access. To do anything with hardware, a program must make a system call. If a program crashes, the system goes on; if the kernel crashes, the machine stops."],
      ["When would you use `strace`?","When a program fails and the log does not say why. It shows which files it opens, which addresses it connects to and which error the kernel gives back. I attach it with `-p PID` for a short time, because it slows the program down."],
      ["What are kernel modules?","Pieces of the kernel that can be loaded while it runs, mostly drivers and extra features. `lsmod` lists them, `modprobe` loads one and also what it depends on. To load one at every boot I put its name in a file in `/etc/modules-load.d`."],
      ["What is a shared library, and what happens if it is missing?","Code that many programs use, such as libc, stored once. `ldd` shows what a program needs. If one is missing, the program does not start and says \"cannot open shared object file\". I install the package that contains it."]
    ]
  },
  arch3: {
    how: [
      ["Why `/var` is often its own disk","Logs and databases grow. If `/var` fills up on its own disk, the rest of the system still works."],
      ["`/tmp` and `/var/tmp`","`/tmp` may be emptied at a restart, and on some systems it lives in memory. `/var/tmp` should survive a restart."],
      ["`/usr` today","On modern distributions `/bin` and `/sbin` are only links to `/usr/bin` and `/usr/sbin`. Software you install by hand belongs in `/usr/local` or `/opt`."]
    ],
    wrong: [
      ["Editing files in `/usr/lib/systemd`","The next update overwrites them. Your own settings go to `/etc`, which wins."],
      ["Counting `/proc` as used disk space","It is made by the kernel in memory. It uses no disk."]
    ],
    ask: [
      ["Where do you look for settings, logs and programs?","Settings in `/etc`, logs in `/var/log` or with `journalctl`, programs in `/usr/bin` and `/usr/sbin`. Software from outside the package manager is usually in `/opt` or `/usr/local`."],
      ["What is in `/proc`?","A view into the kernel. There is a folder for each process, with its limits, open files and memory, and files such as `/proc/cpuinfo` and `/proc/meminfo`. `ps`, `top` and `free` read from there. Files under `/proc/sys` can also be written to change settings."],
      ["What is in `/dev`?","Device files. `/dev/sda` is a disk, `/dev/tty` a terminal, and `/dev/null` throws everything away. `udev` creates them when the kernel finds a device."],
      ["The disk with `/` is full. Where do you look?","First `df -h` to be sure which filesystem it is. Then `du -xh --max-depth=1 /` and down into the biggest folder. It is usually `/var/log`, old packages in `/var/cache`, or container data in `/var/lib/docker`."]
    ]
  },
  arch4: {
    how: [
      ["One interface","Files, terminals, pipes and network connections all use a file descriptor, a small number. The program calls `read` and `write` and does not care what is behind it. A network card is an exception: it has no file in `/dev`."],
      ["The first three numbers","0 is input, 1 is output, 2 is errors. Files that a program opens get 3, 4 and so on."]
    ],
    wrong: [
      ["Writing to the wrong device","`dd of=/dev/sda` overwrites the disk without asking. Check with `lsblk` first."],
      ["Deleting `/dev/null` by accident","Then programs create a normal file there, and it grows. As root, make it again with `mknod -m 666 /dev/null c 1 3`."]
    ],
    ask: [
      ["What does \"everything is a file\" give you in practice?","I can use the same tools for everything. I can read CPU facts with `cat`, throw output away by writing to `/dev/null`, and count the open connections of a process by listing `/proc/PID/fd`."],
      ["What is a file descriptor?","A number that a process uses for an open file, socket or pipe. 0, 1 and 2 are input, output and errors. Each process has a limit, and if it leaks them you see \"Too many open files\"."],
      ["What is the difference between a block device and a character device?","A block device is read in blocks and you can jump to any position, like a disk. A character device gives a stream, one byte after another, like a terminal. In `ls -l` they start with `b` and `c`."]
    ]
  },
  arch5: {
    how: [
      ["Fork is cheap","The copy does not duplicate all memory. Parent and child share the pages until one of them writes. This is called copy-on-write."],
      ["Ending","When a child ends, the kernel keeps its exit code until the parent asks for it with `wait`. Until then it is a zombie. If the parent ends first, process 1 adopts the child, which is then called an orphan."],
      ["Context switch","The CPU stores the state of one process and loads that of another. Each switch costs a little. Very many switches mean time lost without real work."]
    ],
    wrong: [
      ["Thinking a script gets its own folder and variables back to you","A script runs in a child process. Its `cd` and its variables are gone when it ends. `source script.sh` runs it in your own shell."],
      ["Mixing up orphan and zombie","An orphan still runs and has a new parent. A zombie has ended and only waits to be collected."]
    ],
    ask: [
      ["What happens when you type `ls` and press Enter?","The shell reads the line and finds `ls` through `PATH`. It calls `fork` to make a copy of itself, and the copy calls `exec` to become `ls`. `ls` asks the kernel for the folder content, writes to the terminal and exits. The shell was waiting, takes the exit code and shows the prompt."],
      ["What is the difference between an orphan and a zombie?","An orphan is running but its parent has ended, so process 1 has adopted it. That is harmless. A zombie has already ended, but its parent has not collected the exit code. Many zombies point to a bug in the parent."],
      ["What is process 1?","The first process that the kernel starts, systemd on most servers. It starts the services, adopts orphans and collects them. In a container, process 1 is your app, so your app must handle signals and children, or you use a small init such as `tini`."],
      ["Why is a variable you set in a script gone afterwards?","The script runs in a child process with its own copy of the environment. A child can never change its parent. If I need the variables in my shell, I run the script with `source`."]
    ]
  },
  peek: {
    how: [
      ["How `tail -f` works","It keeps the file open and waits for new lines. If the log is rotated, `tail -f` stays on the old file. `tail -F` follows the name and opens the new one."],
      ["Reading the middle","`sed -n '100,120p' file` prints lines 100 to 120. In `less`, type `100g` to jump to a line."]
    ],
    wrong: [
      ["Opening a huge log in an editor","It may load the whole file into memory. On a server that is already in trouble that can make things worse."],
      ["Looking only at the last lines","The first error is often the cause, and the last ones are only results of it."]
    ],
    ask: [
      ["How do you watch a log live and see only errors?","`tail -F app.log | grep ERROR`. I use a capital F so that it goes on after log rotation. If I send it through one more pipe, I add `--line-buffered` to `grep`, or the lines arrive late."],
      ["An error happened at 14:05. How do you read that part of the log?","For a service I use `journalctl -u NAME --since \"14:00\" --until \"14:10\"`. For a file I search for the time with `grep -n '14:05'` and read around it, with `less` or `grep -C 20`."],
      ["Your `tail -f` suddenly shows nothing, but the app is running. Why?","The log was probably rotated and `tail` still holds the old file. I start it again with `tail -F`. If that also shows nothing, I check if the disk is full or if the app logs somewhere else."]
    ]
  },
  grep: {
    how: [
      ["Lines around a match","`-A 3` shows three lines after, `-B 3` before, and `-C 3` both. For errors with a stack trace this is what you need."],
      ["Exit code","`grep` ends with 0 if it found something and 1 if not. So scripts can write `if grep -q WORD file; then`."],
      ["Fixed text","`grep` reads your word as a pattern, and a dot matches any character. `grep -F` takes it as plain text, which is safer for IP addresses."]
    ],
    wrong: [
      ["No quotes","With `*`, `$` or a space the shell changes the pattern before `grep` sees it. Put it in single quotes."],
      ["`grep 10.0.0.1` also finds 10.0.0.10","Use `grep -Fw 10.0.0.1` for the whole word as plain text."]
    ],
    ask: [
      ["How do you find all files that contain a word, but only their names?","`grep -rl WORD FOLDER`. `-r` goes through all folders and `-l` prints only names. I can limit it with `--include=\"*.conf\"`."],
      ["How do you count errors per hour in a log?","I take the error lines, cut out the hour, then sort and count. For lines that begin with a time: `grep ERROR app.log | cut -d: -f1 | sort | uniq -c`."],
      ["How do you search in compressed logs?","With `zgrep`, which works like `grep` on `.gz` files. After log rotation most older logs are compressed, so I use `zgrep ERROR app.log*` to search old and new ones together."],
      ["How do you hide comments and empty lines of a config file?","`grep -Ev '^\\s*(#|$)' file`. It removes lines that start with a hash sign and lines that are empty, so I see only active settings."]
    ]
  },
  pipes: {
    how: [
      ["They run at the same time","All commands of a pipeline start together. If the reader is slow, the writer waits, because the pipe holds only 64 KB by default."],
      ["Only output goes through","Errors go past the pipe to your screen. `2>&1 |` sends both."],
      ["Exit code","The result of a pipeline is that of the last command. `set -o pipefail` makes it fail if any part fails."]
    ],
    wrong: [
      ["`uniq` without `sort`","It only joins neighbours, so equal lines far apart are counted twice."],
      ["Not seeing that the first command failed","`mysqldump db | gzip > backup.gz` looks fine even when the dump failed. Use `pipefail`."]
    ],
    ask: [
      ["How do you find the 10 IP addresses with the most requests?","`awk '{print $1}' access.log | sort | uniq -c | sort -rn | head`. First I take the column with the IP, sort so equal ones are together, count them, sort by number and take the top ten."],
      ["How does a pipe work inside?","The shell asks the kernel for a pipe, a small buffer in memory. It connects the output of the first process to one end and the input of the second to the other. Both run at the same time, and the kernel lets the faster one wait."],
      ["Why does `yes | head -1` end, although `yes` never stops?","`head` ends after one line and closes the pipe. The next time `yes` writes, the kernel sends it SIGPIPE, and that stops it."],
      ["A backup with a pipe was empty but the job was green. What went wrong?","The exit code came from the last command, for example `gzip`, which worked. I add `set -o pipefail`, and I also check the size of the file or test a restore."]
    ]
  },
  find: {
    how: [
      ["Order counts","`find` works through the tests from left to right. `-delete` at the front would delete everything before the name is checked."],
      ["`-exec` in two forms","`-exec CMD {} \\;` starts the command once per file. `-exec CMD {} +` gives many files at once and is much faster."],
      ["Time in days","`-mtime +7` means more than 7 full days, so at least 8 days old. `-mmin -30` means changed in the last 30 minutes."]
    ],
    wrong: [
      ["Forgetting the quotes","`find . -name *.log` lets the shell fill in the star first. It works or fails depending on the files in your folder."],
      ["Searching `/` without `-xdev`","It walks into `/proc` and network folders. `-xdev` stays on one disk."]
    ],
    ask: [
      ["How do you find files larger than 1 GB on a server?","`sudo find / -xdev -type f -size +1G`. I add `-exec ls -lh {} +` to see the sizes. `-xdev` keeps it on this filesystem."],
      ["How do you clean up logs older than 30 days?","`find /var/log/app -name \"*.log\" -mtime +30`, first without deleting, and I read the list. Then the same with `-delete` at the end. For a lasting solution I would set up logrotate."],
      ["What was changed on this server in the last hour?","`sudo find /etc -mmin -60 -type f`. That is one of my first questions in an incident, because most problems follow a change. I also look at the deployments and the package log."],
      ["What is the difference between `find` and `locate`?","`find` walks through the folders now, so it is correct but slower. `locate` reads a database that is updated from time to time, so it is fast but may be out of date."]
    ]
  },
  perms: {
    how: [
      ["Which rule counts","Linux checks in order: are you the owner, then are you in the group, else you are others. Only the first match counts. An owner without `r` cannot read, even if others can."],
      ["Folders are different","`r` lets you list the names. `w` lets you add, rename and delete. `x` lets you go in and reach what is inside. `w` without `x` is useless."],
      ["root","root may read and write everything. Only running a file still needs at least one `x`."]
    ],
    wrong: [
      ["Checking only the file","Every folder on the way needs `x` as well. `namei -l /path/to/file` shows the rights of each step."],
      ["Thinking you need `w` on a file to delete it","You need `w` and `x` on the folder."]
    ],
    ask: [
      ["A user can read the file rights with `ls -l`, but opening the file fails. Why?","The user has no `r` in the group that applies. I check in order: owner, group, others, and only the first match counts. I look at `id` for the groups. If it still looks right, I check for an ACL or SELinux."],
      ["What does `rwxr-x--x` mean on a folder?","The owner can do all. The group can list it and go in. Others cannot list the names, but they can reach a file inside if they know its name and have rights on it."],
      ["The file is 644, but the web server says permission denied. What do you check?","The folders above it. The user `www-data` needs `x` on every folder in the path. A home folder with 750 is a typical cause. `namei -l` shows it at once. After that I would check SELinux or AppArmor."]
    ]
  },
  chmod: {
    how: [
      ["Letters or numbers","Numbers set all rights at once. Letters change one thing and leave the rest, such as `g+w`. Use letters if you do not know the present state."],
      ["Capital X","`chmod -R u=rwX,go=rX folder` gives `x` only to folders and to files that already had it. This repairs a tree without making every file runnable."]
    ],
    wrong: [
      ["`chmod -R 777`","Any user, and any hacked program, can change your files. SSH also refuses keys and home folders that are open to others."],
      ["`chmod -R 755` on everything","All text files become runnable. Use `find` with `-type d` and `-type f`, or capital X."]
    ],
    ask: [
      ["How do you set 755 for folders and 644 for files in a tree?","`find site -type d -exec chmod 755 {} +` and `find site -type f -exec chmod 644 {} +`. Or in one command with a capital X: `chmod -R u=rwX,go=rX site`."],
      ["A developer asks for 777 because the app cannot write. What do you say?","I look for the real reason: which user runs the app, and who owns the folder. Then I give the folder to that user or group, for example with `chown`, and set 750 or 770. 777 would let every process on the server change the files."],
      ["You run a script and get \"Permission denied\" although it has `x`. Why?","The disk may be mounted with `noexec`, which is common for `/tmp`. Or the program named in the first line cannot be run. I check with `mount` and `head -1`. `bash script.sh` works as a test, because then only bash needs to be runnable."]
    ]
  },
  sudo: {
    how: [
      ["What `sudo` does","It checks the rules in `/etc/sudoers` and `/etc/sudoers.d`, asks for your own password, runs the command as root and writes it into the log."],
      ["`sudo -i` and `sudo su`","Both give you a root shell. Then the log only shows that you became root, not what you did next."]
    ],
    wrong: [
      ["Editing `/etc/sudoers` with a normal editor","One mistake locks everybody out of sudo. `visudo` checks it before saving."],
      ["Allowing an editor or `less` with sudo","They can start a shell from inside, so the user gets full root. Use `sudoedit` for files."]
    ],
    ask: [
      ["What is the difference between `su` and `sudo`?","`su` switches to another user and needs that user's password, so everybody would have to know the root password. `sudo` runs one command with my own password, can be limited to certain commands and is logged by name. That is why companies prefer it."],
      ["Why does `sudo cd /root` not work?","`cd` is part of the shell and not a program, so `sudo` finds nothing to run. Even if it did, it would change the folder of a child process. I use `sudo ls /root`, or `sudo -i` for a root shell."],
      ["You lost sudo rights by mistake. How do you get back in?","Another admin can repair it. If there is none, I need the console: boot into rescue mode, mount the disk writable and correct the sudoers file. In the cloud I can attach the disk to another server and repair it there."],
      ["Where do you see who used sudo?","In `/var/log/auth.log` on Ubuntu, `/var/log/secure` on Red Hat, or with `journalctl _COMM=sudo`. Each line has the user, the folder and the command."]
    ]
  },
  users: {
    how: [
      ["Four files","`/etc/passwd` lists the users, `/etc/shadow` the password hashes, `/etc/group` the groups, and `/etc/skel` holds the files that each new home folder starts with."],
      ["Numbers count, not names","Files store the UID. If two servers give `maya` different numbers, her files on a shared disk belong to somebody else. 0 is root. Real people usually start at 1000."],
      ["Main group and extra groups","New files get the main group. Extra groups only give access. A change counts after the next login."]
    ],
    out: { note: "One line of `/etc/passwd`:", text: "maya:x:1002:1002:Maya Rao:/home/maya:/bin/bash", rows: [
      ["maya","User name."],
      ["x","The password hash is in `/etc/shadow`."],
      ["1002:1002","User number and main group number."],
      ["Maya Rao","A comment, usually the full name."],
      ["/home/maya","Home folder."],
      ["/bin/bash","The shell. `/usr/sbin/nologin` means nobody can log in with this account."]
    ] },
    wrong: [
      ["`usermod -G` without `-a`","The user loses all other extra groups, maybe also `sudo`."],
      ["Letting apps run as root","Give each app its own system user with `useradd -r` and no login shell."]
    ],
    ask: [
      ["You added a user to the `docker` group and it still does not work. Why?","Groups are read at login. The user has to log out and in again, or run `newgrp docker` for one shell. I check with `id`. I also know that the docker group is as strong as root."],
      ["What is a system user?","An account for a service, such as `www-data`. It has a low number, usually no login shell and no password. If the service is hacked, the attacker has only the rights of that user."],
      ["Somebody leaves the company. What do you do on the servers?","I lock the account with `passwd -l` and `usermod -e 1`, remove the SSH keys and sudo rules, and stop running sessions and cron jobs. I keep the files until their manager decides, and delete the account later. With a central login I disable it there once."],
      ["How are passwords stored?","As a salted hash in `/etc/shadow`, which only root can read. The salt is random, so two users with the same password have different hashes. The system can check a password but not read it."]
    ]
  },
  signals: {
    how: [
      ["A signal is a short message from the kernel","A program can catch most of them and decide what to do. SIGKILL (9) and SIGSTOP (19) cannot be caught."],
      ["Useful ones","1 SIGHUP is often used to reload settings. 2 SIGINT is Ctrl+C. 9 is force. 15 SIGTERM is polite. 20 SIGTSTP is Ctrl+Z."],
      ["Stopping a service","`systemctl stop` sends SIGTERM, waits, usually 90 seconds, then sends SIGKILL. Kubernetes does the same with 30 seconds."]
    ],
    wrong: [
      ["`kill -9` on a database","It has no time to write its data. It must repair itself at the next start, and that can take long."],
      ["Thinking the background job survives","When the terminal closes, jobs get SIGHUP. Use a service, `tmux` or `nohup`."]
    ],
    ask: [
      ["What does a good app do when it gets SIGTERM?","It stops taking new requests, finishes the ones it has, closes its connections and files, and exits with 0. This is called graceful shutdown. Without it, users see errors at every deployment."],
      ["What do Ctrl+C and Ctrl+Z do?","Ctrl+C sends SIGINT, which normally ends the program. Ctrl+Z sends SIGTSTP, which pauses it. After that `bg` lets it go on in the background, and `fg` brings it back to the front."],
      ["A container always takes 30 seconds to stop. Why?","The app does not react to SIGTERM, so the platform waits and then kills it. Often the app is not process 1: a shell started it and does not pass the signal on. I use the exec form in the Dockerfile, or `exec` in the start script, and handle the signal in the app."],
      ["How do you stop all processes of one user?","`pkill -u NAME` sends SIGTERM to all of them. I check with `pgrep -u NAME -a` first, and use `-9` only for the ones that stay."]
    ]
  },
  disk: {
    how: [
      ["Why `df` and `du` differ","`df` asks the filesystem how many blocks are used. `du` adds up the files it can see. Deleted files that are still open count only in `df`."],
      ["Reserved space","ext4 keeps 5 percent for root by default. So users can get \"disk full\" while a little is left."],
      ["Memory","Linux uses free memory as a cache for files. It gives it back when programs need it. So look at `available`."]
    ],
    out: { note: "`free -h` on a server:", text: "               total        used        free      shared  buff/cache   available\nMem:           7.8Gi       2.1Gi       310Mi       120Mi       5.4Gi       5.3Gi\nSwap:          2.0Gi          0B       2.0Gi", rows: [
      ["used","What programs use."],
      ["free","Memory that nothing uses at all. It is normal that this is small."],
      ["buff/cache","File cache. Most of it can be given back at once."],
      ["available","How much new programs can get without swapping. This is the number that matters."]
    ] },
    wrong: [
      ["Alarm because `free` is low","That is healthy. Worry when `available` is low or swap is busy."],
      ["Deleting files in `/var/lib` to make space","That is where databases and Docker keep their data. Use their own clean-up commands."]
    ],
    ask: [
      ["`df` says 95% but `du` finds only half. Why?","Most likely a deleted file is still open in a program. `sudo lsof +L1` lists them. Restarting that program frees the space. Another cause is files hidden under a mount point."],
      ["The disk is full in production. What is your plan?","First `df -h` and `df -i` to see if space or inodes are gone. Then `du` to find the biggest folder. For quick relief I empty old logs or clean the package cache, never unknown files. Then I fix the cause, for example log rotation, and set an alert at 80%."],
      ["How much memory is really free on a Linux server?","I read `available` in `free -h`. The `free` column is misleading, because Linux uses spare memory as a file cache and returns it when programs need it."],
      ["How do you find what is filling a disk quickly?","`sudo du -xh --max-depth=1 / | sort -h`, then the same in the biggest folder until I find it. If `ncdu` is installed, that is faster to walk through. For single big files I use `find -size +1G`."]
    ]
  },
  apt: {
    how: [
      ["Where packages come from","Repositories listed in `/etc/apt/sources.list` and `/etc/apt/sources.list.d`. Each is signed, and `apt` checks the signature with a key it trusts."],
      ["`apt` and `dpkg`","`dpkg` installs one `.deb` file. `apt` works on top: it downloads and also installs what the package depends on."],
      ["Remove or purge","`remove` keeps the settings in `/etc`. `purge` deletes them too."]
    ],
    wrong: [
      ["Upgrading everything on a live server without a plan","Services may restart. Test it on another machine first and choose a quiet time."],
      ["Installing with a script from the internet as root","You give full control to an unknown file. Read it first, or use a signed repository."]
    ],
    ask: [
      ["What is the difference between `update`, `upgrade` and `full-upgrade`?","`update` only refreshes the list. `upgrade` installs new versions but never removes a package. `full-upgrade` may also remove packages if that is needed to finish."],
      ["`apt` says \"Could not get lock\". What do you do?","Another `apt` is running, often the automatic updates. I check with `ps aux | grep apt` and wait until it is done. I do not just delete the lock file, because that can break the package database."],
      ["How do you find out which package a file belongs to?","`dpkg -S /path/to/file` on Ubuntu, `rpm -qf /path/to/file` on Red Hat. To list all files of a package I use `dpkg -L NAME` or `rpm -ql NAME`."],
      ["How do you keep a package at one version?","`sudo apt-mark hold NAME`, and `unhold` later. I do this for Kubernetes tools or databases, where an upgrade must be planned. In a Dockerfile I write the exact version."]
    ]
  },
  systemd: {
    how: [
      ["Unit types","A service is one kind of unit. There are also timers, sockets, mounts and targets. A target is a group of units, such as `multi-user.target` for a normal server."],
      ["What `enable` does","It makes a link in a folder such as `multi-user.target.wants`. At boot systemd starts everything that is linked there."],
      ["Order and need","`After=` only sets the order. `Requires=` and `Wants=` say what else must be started."]
    ],
    out: { note: "`systemctl status` of a broken service:", text: "Loaded: loaded (/etc/systemd/system/shop.service; enabled)\nActive: failed (Result: exit-code) since Mon 09:14:02\nMain PID: 2310 (code=exited, status=203/EXEC)", rows: [
      ["Loaded","Where the unit file is, and whether it starts at boot."],
      ["Active","`active`, `inactive`, `failed`, or `activating` when it restarts again and again."],
      ["status=203/EXEC","systemd could not run the program: wrong path, no `x`, or a bad first line."],
      ["status=217/USER","The user named in `User=` does not exist."]
    ] },
    wrong: [
      ["Forgetting `daemon-reload`","systemd goes on with the old version of the file."],
      ["Changing files in `/lib/systemd/system`","An update removes your change. Use `systemctl edit NAME`, which makes an override in `/etc`."]
    ],
    ask: [
      ["A service fails to start. What are your steps?","`systemctl status NAME` for the state and exit code, then `journalctl -u NAME -n 50` for the reason. I test its settings if there is a command for it. I check the path, the user, the rights and whether the port is free. If nothing helps, I run the `ExecStart` command by hand as that user."],
      ["What is the difference between `stop`, `disable` and `mask`?","`stop` ends it now. `disable` means it does not start at boot, but somebody or another service can still start it. `mask` makes it impossible to start until I unmask it."],
      ["A service restarts all the time. What does systemd do?","With `Restart=always` it starts it again after `RestartSec`. If it fails too often in a short time, by default 5 times in 10 seconds, systemd gives up and marks it failed. After fixing the cause I run `systemctl reset-failed` and start it again."],
      ["How do you see all failed services?","`systemctl --failed`. I run that after every reboot. `systemctl list-units --type=service` shows all that are running."]
    ]
  },
  net: {
    how: [
      ["Three things a machine needs","An address with a netmask, a default gateway for everything outside, and a DNS server for names. If one is missing, a different thing breaks."],
      ["Who decides about names","`/etc/nsswitch.conf` sets the order, usually files first (`/etc/hosts`) and then DNS. `dig` skips `/etc/hosts` and asks DNS directly. `getent hosts NAME` does what programs do."]
    ],
    out: { note: "Part of `ip a`:", text: "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP\n    inet 10.0.0.12/24 brd 10.0.0.255 scope global eth0", rows: [
      ["UP","The card is switched on."],
      ["LOWER_UP","There is a real link, so the cable or the virtual port works."],
      ["mtu 1500","Biggest packet size in bytes. A wrong value makes small requests work and big ones hang."],
      ["/24","The network part. The neighbours are 10.0.0.1 to 10.0.0.254."]
    ] },
    wrong: [
      ["Saying it is down because `ping` fails","Many networks block ping. Test the real port with `curl` or `nc -zv HOST PORT`."],
      ["Setting an address with `ip addr add` and expecting it to stay","It is gone after a restart. Put it in netplan or NetworkManager."]
    ],
    ask: [
      ["A server cannot open a website. How do you go step by step?","Do I have an address, with `ip a`. Is there a default route, with `ip route`. Can I reach an outside address such as 8.8.8.8. Does the name resolve, with `dig`. Does the port answer, with `curl -v`. The first step that fails shows where the problem is."],
      ["`dig` finds the name but the app does not. Why?","`dig` asks DNS directly. The app goes through the system, so an old line in `/etc/hosts` can win. I compare with `getent hosts NAME`. It can also be a DNS cache in the app, which Java programs are known for."],
      ["What are the private address ranges?","10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. They are not routed on the internet, so machines with these addresses go out through NAT."],
      ["What does `/24` mean, and how many hosts fit?","24 of the 32 bits are the network, so 8 bits are left for hosts: 256 addresses, minus the network and the broadcast address makes 254. A `/16` has about 65,000 and a `/28` has 14."]
    ]
  },
  ports: {
    how: [
      ["Address and port","A service listens on an address and a port. `0.0.0.0:80` means on all cards. `127.0.0.1:80` means only this machine can reach it."],
      ["Below 1024","Only root, or a program with the right capability, may listen on these ports. nginx starts as root and then runs its workers as another user."]
    ],
    out: { note: "One line of `ss -tlnp`:", text: "LISTEN 0 511 127.0.0.1:3000 0.0.0.0:* users:((\"node\",pid=812,fd=18))", rows: [
      ["LISTEN","It waits for connections."],
      ["0 511","Connections waiting to be accepted, and the longest allowed queue. A first number near the second means the app is too slow."],
      ["127.0.0.1:3000","Only reachable from this machine."],
      ["node, pid=812","The program. Without sudo you see only your own."]
    ] },
    wrong: [
      ["Testing only on the server itself","`curl localhost` can work while the firewall blocks everybody else. Test from another machine too."],
      ["Reading only the text of `curl`","An error page is text as well. Look at the status code with `curl -i`."]
    ],
    ask: [
      ["\"Connection refused\" or \"timed out\": what is the difference?","Refused means the machine answered, but nothing listens on that port, or a firewall rejected it. So I check the service. Timed out means no answer at all, so I think of a firewall that drops packets, a security group, a wrong route or a machine that is down."],
      ["The app works with `curl localhost:3000` but not from outside. Why?","It probably listens on 127.0.0.1 only. `ss -tlnp` shows it. I change it to listen on 0.0.0.0, or better I put nginx in front. If the address is right, I check the firewall and the security group."],
      ["What do 401, 403, 404, 429, 500, 502, 503 and 504 mean?","401 not logged in, 403 logged in or not, but not allowed, 404 not found, 429 too many requests. 500 the app has an error, 502 the proxy got a bad answer or none, 503 the service is not available now, 504 the app was too slow for the proxy."],
      ["How do you find which process uses port 8080?","`sudo ss -tlnp | grep :8080` or `sudo lsof -i :8080`. Both show the name and the PID. I need sudo to see processes of other users."]
    ]
  },
  ssh: {
    how: [
      ["How login with a key works","The server has your public key. Your client proves that it has the private key by signing some data of this session. The private key never leaves your machine."],
      ["known_hosts","At the first connection you accept the key of the server, and it is saved in `~/.ssh/known_hosts`. If it changes later, SSH warns you. That can be a reinstalled server or an attack."],
      ["Settings","`~/.ssh/config` can hold a name, a user, a key and a jump host for each server, so `ssh web01` is enough."],
      ["Tunnels","`ssh -L 5433:db.internal:5432 user@bastion` lets you reach a private database at `localhost:5433` on your laptop."]
    ],
    wrong: [
      ["Rights that are too open","`~/.ssh` must be 700 and `authorized_keys` and private keys 600. Otherwise SSH ignores or refuses them."],
      ["Copying your private key to a server","Anybody with root there can use it. Use a jump host with `ssh -J` instead."]
    ],
    ask: [
      ["SSH says \"Permission denied (publickey)\". What do you check?","The user name first, then which key is offered, with `ssh -v`. On the server I check that my public key is in `authorized_keys` of that user, that the rights are 700 and 600, and what the server log says in `/var/log/auth.log`."],
      ["How do you reach a server that has no public address?","Through a jump host, also called bastion: `ssh -J user@bastion user@10.0.1.5`. My key stays on my laptop. In AWS I can use Systems Manager and need no open SSH port."],
      ["You see \"REMOTE HOST IDENTIFICATION HAS CHANGED\". What now?","The key of the server is not the one I saved. I do not just accept it. I ask if the server was rebuilt or the address reused, and compare the fingerprint. If that explains it, I remove the old entry with `ssh-keygen -R HOST`."],
      ["SSH connects but hangs or times out. How do you debug it?","`ssh -v` shows where it stops. If there is no connection at all, I check with `nc -zv HOST 22`, then the firewall and the route. If it is slow after the connection, I think of DNS lookups on the server or a full disk or high load."]
    ]
  },
  vars: {
    how: [
      ["Shell variable or environment variable","A plain variable lives only in this shell. `export` puts it into the environment, which every child process gets as a copy. A child can never change it for its parent."],
      ["Where to set them","`~/.bashrc` for each new interactive shell, `~/.profile` for login, `/etc/environment` for all users. A systemd service needs `Environment=` or `EnvironmentFile=`."],
      ["Default values","`${PORT:-8080}` gives 8080 if `PORT` is empty or not set. `${DB:?missing}` stops with a message."]
    ],
    wrong: [
      ["Spaces around the equals sign","`PET = penguin` looks for a command called `PET`."],
      ["Passwords in environment variables","root and the same user can read them in `/proc/PID/environ`, and they often land in logs. A secret store is better."]
    ],
    ask: [
      ["What is the difference between `VAR=x` and `export VAR=x`?","Without `export` only this shell knows it. With `export`, programs I start from here get a copy. I can also set it for one command only: `VAR=x command`."],
      ["Why should you write `\"$file\"` with quotes?","Without quotes the shell splits the value at spaces and fills in stars. A name like `my file.txt` becomes two words. With `rm` that can delete the wrong files."],
      ["The variable is set in your shell, but the service does not see it. Why?","systemd starts services with its own small environment and does not read my `.bashrc`. I set it in the unit with `Environment=` or `EnvironmentFile=`, run `daemon-reload` and restart the service."],
      ["What is the difference between single and double quotes?","In double quotes, variables and `$( )` are filled in. In single quotes everything stays as I typed it. I use single quotes for `awk` and `grep` patterns."]
    ]
  },
  script: {
    how: [
      ["The first line","The kernel reads `#!` and starts the named program with your file as an argument. `#!/usr/bin/env bash` finds bash through `PATH`, which helps on systems where it is elsewhere."],
      ["Three ways to run it","`./a.sh` needs the `x` right and uses the first line. `bash a.sh` needs neither. `source a.sh` runs it in your present shell."],
      ["All arguments","`\"$@\"` is every argument, each kept whole. `$#` is how many, and `$0` is the name of the script."]
    ],
    wrong: [
      ["Files written on Windows","They have an extra character at the end of each line. You get \"bad interpreter\" or `$'\\r': command not found`. `dos2unix` repairs them."],
      ["No check of the arguments","Without `$1` the script goes on with an empty value. Check `$#` at the top."]
    ],
    ask: [
      ["What is the difference between `./script.sh` and `source script.sh`?","`./script.sh` runs in a child process, so its variables and `cd` are gone afterwards. `source` runs the lines in my current shell, so they stay. That is why we `source` a `.bashrc` or a Python environment."],
      ["How do you debug a bash script?","`bash -n` checks the syntax without running it. `bash -x` prints each command with its values before it runs. I can also put `set -x` and `set +x` around one part. `shellcheck` finds many mistakes before that."],
      ["What makes a script good enough for production?","`set -euo pipefail`, quotes around variables, a check of the arguments, clear messages, useful exit codes and a clean-up with `trap`. It should be safe to run twice, and it should be in git."]
    ]
  },
  ifs: {
    how: [
      ["What `if` really tests","It runs a command and looks at the exit code. `[` is itself a command, and that is why it needs spaces around it."],
      ["`[ ]` or `[[ ]]`","`[ ]` is the old standard and works in every shell. `[[ ]]` is bash: it is safer with empty values and knows patterns with `==` and `=~`."],
      ["Common codes","0 good, 1 general error, 2 wrong use, 126 not runnable, 127 command not found, 130 stopped by Ctrl+C, 137 killed by force (128 plus 9)."]
    ],
    wrong: [
      ["`-gt` and `>`","In `[ ]`, `>` is a redirect and creates a file. Use `-gt` for numbers."],
      ["`a && b || c` as an if","If `b` fails, `c` runs as well. Use a real `if` when it matters."]
    ],
    ask: [
      ["A container ended with exit code 137. What does that tell you?","137 is 128 plus 9, so it was stopped with SIGKILL. Usually it used more memory than its limit, and the kernel killed it. I check for `OOMKilled` and the memory limit. It could also be a stop that took too long."],
      ["How does a script know if a command worked?","Every command returns an exit code. 0 means success. I can test it directly with `if command; then`, or read `$?` right after it. `$?` changes with every command, so I save it if I need it later."],
      ["How do you check that a file exists and is not empty?","`[ -s file ]`. `-e` only checks that it exists, `-f` that it is a normal file, `-d` that it is a folder, `-r` that I can read it."]
    ]
  },
  loops: {
    how: [
      ["`for` over files","If nothing matches `*.txt`, the loop runs once with the text `*.txt` itself. `shopt -s nullglob` avoids that."],
      ["`while read` well written","`while IFS= read -r line` keeps spaces at the start and does not eat backslashes."],
      ["Many at once","`xargs -P 5` runs five at the same time. That is quicker than a loop for many servers."]
    ],
    wrong: [
      ["`for line in $(cat file)`","It splits at every space, not at lines. Use `while read`."],
      ["`ssh` inside `while read`","`ssh` swallows the rest of the list, so only the first server is done. Use `ssh -n`."],
      ["A variable set after a pipe","In `cat f | while read ...` the loop runs in a child, so its variables are lost. Use `done < f`."]
    ],
    ask: [
      ["How would you run a command on 50 servers?","For a quick check I loop over a list: `while read -r h; do ssh -n \"$h\" uptime; done < servers.txt`. For real changes I use Ansible, because it runs in parallel, reports errors and can be repeated safely."],
      ["Write a loop that waits until a service answers.","`until curl -sf localhost:8080/health > /dev/null; do sleep 2; done`. In production I add a counter so that it gives up after some tries and exits with an error."],
      ["Why does your loop over servers stop after the first one?","`ssh` reads from the same input as the loop and takes the remaining lines. I use `ssh -n`, or give `ssh` `/dev/null` as input."]
    ]
  },
  cron: {
    how: [
      ["Where jobs live","Your own with `crontab -e`, system jobs in `/etc/crontab` and `/etc/cron.d`, which have an extra field for the user. Scripts in `/etc/cron.daily` run once a day."],
      ["Day of month and day of week","If you fill in both, the job runs when either one fits, not when both fit."],
      ["Missed runs","If the machine is off, cron does not catch up. `anacron` does, and systemd timers do with `Persistent=true`."]
    ],
    wrong: [
      ["A `%` in the command","cron reads it as a new line. Write `\\%`, for example in `date +\\%F`."],
      ["Two runs at the same time","If a job takes longer than its interval, copies pile up. `flock -n /tmp/job.lock command` prevents that."],
      ["Throwing all output away","Then nobody notices a failure. Write to a log and send an alert."]
    ],
    ask: [
      ["A script works by hand but not in cron. Why?","cron has a very small `PATH`, a different folder and does not load my shell settings. I use full paths, set the variables I need in the script, and send output and errors to a log. I can test it with `env -i /bin/sh -c 'command'`."],
      ["How do you check that a cron job ran?","I look in `/var/log/syslog` or `journalctl -u cron`. That only shows that it started, so the job should write its own log. For important jobs, I let it report to a monitoring service that alerts when the report is missing."],
      ["What does `0 2 * * 0` mean? And how do you write \"every weekday at 8:30\"?","The first is Sunday at 02:00. The second is `30 8 * * 1-5`."],
      ["How do you stop a job from running twice at the same time?","I start it with `flock -n /var/lock/job.lock`. If the lock is taken, the new run ends at once. With a systemd timer this is built in, because one service cannot run twice."]
    ]
  },
  awk: {
    how: [
      ["How it thinks","`awk` goes through the file line by line and splits each line into fields. For each line it checks a condition and runs the part in braces. `BEGIN` runs before the first line, `END` after the last."],
      ["Useful names","`NR` is the line number, `NF` the number of fields, `$NF` the last field. `-F` sets the separator."],
      ["It can count alone","`awk '{c[$1]++} END {for (k in c) print c[k], k}' file` counts without sorting first, which is faster on huge logs."]
    ],
    wrong: [
      ["Double quotes around the program","The shell then fills in `$1` itself, usually with nothing."],
      ["`cut` on text with several spaces","Each space is a new field for `cut`. Use `awk`."]
    ],
    ask: [
      ["How do you add up a column?","`awk '{s += $3} END {print s}' file`. For an average I print `s/NR`."],
      ["When do you use `cut`, `awk` or `sed`?","`cut` for simple columns with one clear separator. `awk` when I need conditions, sums or uneven spaces. `sed` for replacing or deleting text."],
      ["How do you find the slowest requests in a web log?","If the time is in the last column: `awk '$NF > 1 {print $NF, $7}' access.log | sort -rn | head`. That keeps requests over one second and shows the time and the path."]
    ]
  },
  sed: {
    how: [
      ["It works line by line","`sed` reads a line, changes it and prints it. The file is not touched without `-i`."],
      ["Another separator","With paths use another sign: `sed 's#/old/path#/new/path#'`. Then you do not have to escape each slash."],
      ["Groups","`sed -E 's/(user)=.*/\\1=hidden/'` keeps the part in brackets as `\\1`."]
    ],
    wrong: [
      ["`-i` without a backup","`sed -i.bak` keeps the old file with .bak at the end."],
      ["A dot in the pattern","`10.0.0.1` also matches `10a0b0c1`. Write `10\\.0\\.0\\.1`."],
      ["macOS and Linux differ","On a Mac `-i` needs an argument, so write `sed -i ''`."]
    ],
    ask: [
      ["How do you change a value in many config files at once?","First `grep -rl old-host /etc/app` to see which files. Then `sed -i.bak 's/old-host/new-host/g'` on those files, and I compare with `diff`. If I need this often, I use a template with Ansible."],
      ["How do you replace only on lines that contain a word?","I put the word in front: `sed '/database/s/old/new/' file`. Only lines with \"database\" are changed."],
      ["What does the `g` at the end do?","Without it, only the first match on each line is replaced. With `g`, all matches on the line are."]
    ]
  },
  pack: {
    how: [
      ["`tar` packs, `gzip` compresses","`tar` makes one file out of many and keeps rights and owners. `z` sends it through gzip. `-J` uses xz, which is smaller but slower."],
      ["Hard link and symbolic link","A hard link is a second name for the same inode, so the data stays until the last name is gone. It works only on the same filesystem and not for folders. A symbolic link is a small file that holds a path, and it breaks when the target is gone."]
    ],
    wrong: [
      ["Absolute paths in an archive","Use `-C` to change the folder first, so that unpacking does not surprise anyone."],
      ["Unpacking without looking","Some archives put hundreds of files into your current folder. Look with `-tzf` first."],
      ["`xargs` with odd names","Use `find -print0 | xargs -0`, or `find -exec ... +`."]
    ],
    ask: [
      ["What is the difference between a hard link and a symbolic link?","A hard link is another name for the same inode. If I delete the original name, the data is still there. A symbolic link only points to a path, so it breaks if the target is removed, but it can point to folders and to other disks."],
      ["How do you use links for a release without downtime?","Each release gets its own folder. A link called `current` points to the active one, and the web server uses `current`. To release I make a new link and move it over the old one, which is a single step. To go back I point it to the old folder."],
      ["How do you copy a folder with a million small files to another server?","As one stream: `tar -cz folder | ssh server 'tar -xz -C /target'`. That avoids the cost of starting each file. If it can break off, I use `rsync`, because it can continue."]
    ]
  },
  down: {
    how: [
      ["Order beats speed","Confirm, find out what changed, look at the service, read the log, fix, check, write it down. If a new release caused it, going back is usually quicker than repairing."],
      ["Tell people","Say early that you are working on it and when the next update comes. Silence makes an incident feel longer."]
    ],
    wrong: [
      ["Restarting before reading the log","It may help for an hour, and the evidence is gone."],
      ["Changing three things at once","Then nobody knows which one helped."]
    ],
    ask: [
      ["The website is down. Walk me through it.","I confirm it from outside and look at the exact error. I ask what changed in the last hours. On the server I check the service, its log and the port, then disk and memory. When I find the cause, I make the smallest fix or roll back. Then I confirm from outside and write down what happened."],
      ["How do you prevent this kind of mistake?","Test the config before the reload, for example with `nginx -t` in the pipeline. Keep the settings in git with a review, and let a health check alert us before customers do."],
      ["What belongs in a postmortem?","What happened, when, who was affected, the cause, how we found it, what helped, and actions with an owner and a date. It has no blame, because the aim is to improve the system and not to find a guilty person."]
    ]
  },
  full: {
    how: [
      ["Two kinds of full","Space with `df -h`, and inodes with `df -i`. Both give the same error message."],
      ["What breaks first","Databases stop writing, logins can fail and logs end. That is why a full disk looks like many different problems."]
    ],
    wrong: [
      ["Deleting a log that is open","The space is not freed until the program closes it. Empty the file instead."],
      ["Stopping after the clean-up","Without rotation and an alert it will be full again next week."]
    ],
    ask: [
      ["How do you make space quickly without risk?","I empty old logs, remove rotated ones, clean the package cache with `apt clean`, shorten the journal with `journalctl --vacuum-size=500M`, and clean unused Docker images after checking them. I do not touch files I do not know."],
      ["How do you make sure it does not happen again?","Log rotation, the right log level, a separate disk for logs or data, and an alert at 80 percent. Better still is an alert that predicts when it will be full."],
      ["You cleaned up, but `df` still shows full. Why?","A program holds a deleted file open. I find it with `lsof +L1` and restart that program. Or the space is on another filesystem than the one I cleaned."]
    ]
  },
  port: {
    how: [
      ["One address, one port, one listener","Two programs can share port 80 only on different addresses, or if both ask for it with a special option (SO_REUSEPORT)."],
      ["Who came first","Often it is the old version of the same app that did not stop, or Apache next to nginx after an installation."]
    ],
    wrong: [
      ["Killing the process without asking what it is","It may be a real service. Look at the command, the owner and the parent first."],
      ["Forgetting that it comes back","If the other program is a service, stop and disable it. Otherwise it wins again at the next boot."]
    ],
    ask: [
      ["You get \"Address already in use\". What do you do?","`sudo ss -tlnp | grep :80` shows the process. I find out what it is and who started it. If it is not needed, I stop it properly, also as a service, and then start mine. If both are needed, one gets another port, or a reverse proxy sits in front."],
      ["A restart fails with this error, but nothing listens on the port. Why?","Old connections may still be in TIME_WAIT, and the app did not set SO_REUSEADDR. After a minute it works. The right fix is to set that option in the app. I would also check that I looked in the right network namespace, for example a container."],
      ["How can two websites use port 80 on one server?","One web server listens on port 80 and chooses the site by the host name in the request. In nginx these are two `server` blocks with different `server_name`."]
    ]
  },
  forbidden: {
    how: [
      ["Three sources of 403","File rights, a rule in the web server such as `deny`, or a security layer such as SELinux or a web firewall. A missing index file also gives 403 if listing is off."],
      ["How nginx runs","The master process runs as root and opens the port. The workers that read the files run as `www-data`, or `nginx` on Red Hat."]
    ],
    wrong: [
      ["Repairing it with 777","A hole in the app could then change the page for everybody."],
      ["Checking the file but not the folders","Every folder on the way needs `x` for the web server."]
    ],
    ask: [
      ["How do you debug a 403?","The error log of the web server first, because it says \"permission denied\" or \"access forbidden by rule\". Then I test it as that user: `sudo -u www-data cat FILE`. If that fails, I check rights along the path with `namei -l`. If it works, I look at the web server rules and SELinux."],
      ["What is the difference between 401 and 403?","401 means the server does not know who I am, so I should log in. 403 means it understood the request but does not allow it. Logging in again will not help."],
      ["Which rights should a web folder have?","Folders 755 and files 644, owned by a deployment user and not by the web server. Only upload folders are writable for the web server, and scripts must not run from there."]
    ]
  },
  final: {
    how: [
      ["A good check tests what users feel","A running process can still give errors. Ask for a real page, look at the status code, and set a time limit."],
      ["Live, ready, deep","Live means the process answers. Ready means it can take traffic. A deep check also tests the database, but then a slow database makes every server look broken."]
    ],
    wrong: [
      ["No timeout","`curl` can wait very long. Use `--max-time 5`."],
      ["Alerting on one failure","A short network hiccup wakes people for nothing. Alert after three failures in a row."]
    ],
    ask: [
      ["Write a script that checks a website. What do you pay attention to?","I use `curl -sf --max-time 5`, print a clear message, and return 0 or 1 so that other tools can use it. I take the address as an argument. It logs the time, and it tries again before it alerts."],
      ["Why check a health page and not only the process?","Because the process can run and still be stuck, or have lost its database. The health page shows that it can really answer."],
      ["Where should the check run?","Not only on the same server, because if that is down there is no alert. I run one from outside, best from two places, and let the monitoring system call people."]
    ]
  },
  vim1: {
    how: [
      ["Modes","NORMAL for commands, INSERT for text, VISUAL to mark text with `v`, and the command line with `:`."],
      ["The swap file","vim keeps a hidden `.file.swp` while you edit. If you see a warning about it, somebody else has the file open, or vim crashed. `vim -r file` recovers the text."]
    ],
    wrong: [
      ["Editing a system file without sudo","You notice it only when saving. `:w !sudo tee %` saves it anyway."],
      ["Editing live config without a copy","Make a backup first, or keep the file in git."]
    ],
    ask: [
      ["You opened a file in vim by mistake. How do you leave?","Esc, then `:q!` and Enter. That leaves without saving, even if I changed something."],
      ["vim says a swap file exists. What do you do?","I check if somebody else is editing it. The message shows the user and the PID. If vim crashed, I recover the text with `r`, compare it, save and delete the swap file."],
      ["You edited a root file and cannot save it. What now?","`:w !sudo tee %` writes the text through `tee` as root. Next time I open it with `sudoedit`, which also keeps my own vim settings."]
    ]
  },
  vim2: {
    how: [
      ["Verb and target","Commands combine. `d` deletes and `w` is a word, so `dw` deletes a word. `d$` deletes to the end of the line, `3dd` three lines, `yy` copies."],
      ["Undo and repeat","`u` undoes, Ctrl+R brings it back, and `.` repeats the last change."]
    ],
    wrong: [
      ["Pasting code with strange indents","Use `:set paste` before you paste."],
      ["Replacing without looking","Add `c`: `:%s/old/new/gc` asks at each match."]
    ],
    ask: [
      ["How do you replace a word in the whole file?","`:%s/old/new/g`. The percent sign means all lines, `g` means all matches on a line, and with `c` at the end it asks each time."],
      ["How do you comment out ten lines at once?","Ctrl+V to mark a block, move down ten lines, then capital `I`, type the hash sign and press Esc. Or with a range: `:10,20s/^/#/`."],
      ["How do you jump to line 120?","`:120` and Enter, or open the file there with `vim +120 file`. That is useful when an error message names a line."]
    ]
  },
  unit: {
    how: [
      ["Types of service","`simple` means the command itself is the service. `forking` is for old programs that go to the background. `oneshot` does a job and ends. `notify` tells systemd when it is ready."],
      ["Limits and safety","You can add `MemoryMax=`, `CPUQuota=`, `LimitNOFILE=`, and for safety `NoNewPrivileges=true`, `ProtectSystem=strict` and `PrivateTmp=true`."],
      ["Overrides","`systemctl edit shop` makes a small file with only your changes. `systemctl cat shop` shows the result."]
    ],
    wrong: [
      ["Shell signs in `ExecStart`","`|`, `>` and `&&` do not work, because no shell is involved. Use a script, or `/bin/bash -c '...'`."],
      ["Letting the app put itself in the background","With `Type=simple` systemd then thinks it has ended."]
    ],
    ask: [
      ["Your service runs by hand but fails under systemd. Why?","systemd has a different user, environment, folder and `PATH`. I use full paths, set `WorkingDirectory=`, `User=` and `Environment=`, and read `journalctl -u NAME`. Then I test the command as that user with `sudo -u`."],
      ["How do you make a service start only after the database?","With `After=postgresql.service` and `Wants=` or `Requires=`. But that only waits until the database process has started, not until it answers. So the app should also try again by itself."],
      ["Why should a service not run as root?","If somebody breaks into the app, they would own the whole server. With its own user they can only reach what that user can. If it needs a port below 1024, I give it that single right with `AmbientCapabilities=CAP_NET_BIND_SERVICE`, or put nginx in front."]
    ]
  },
  newdisk: {
    how: [
      ["Why use the UUID","Names such as `/dev/sdb` can change at the next boot. The UUID is stored in the filesystem and stays the same."],
      ["The last two numbers","The first is for the old `dump` tool and is 0. The second is the order of the check at boot: 1 for `/`, 2 for others, 0 for never."],
      ["ext4 or XFS","XFS is the default on Red Hat and good with large files, but it cannot be made smaller. ext4 is the default on Ubuntu and can shrink when it is not mounted."]
    ],
    wrong: [
      ["Mounting over a folder with files","The old files are hidden, not deleted. They still use space and you do not see them."],
      ["A mistake in `/etc/fstab`","The next boot can end in emergency mode. Run `mount -a` after each change, and use `nofail` for disks that are not needed."]
    ],
    ask: [
      ["How do you add a disk to a running server?","`lsblk` to find it, `mkfs` for a filesystem, make a folder and mount it. Then I add the UUID from `blkid` to `/etc/fstab` and test with `mount -a`. If the disk should grow later, I put LVM in between."],
      ["In AWS you made a volume bigger, but `df` shows the old size. Why?","The disk is bigger, but the partition and the filesystem are not. I run `growpart /dev/nvme0n1 1`, then `resize2fs` for ext4 or `xfs_growfs` for XFS. It works while mounted."],
      ["`umount` says \"target is busy\". What do you do?","Somebody is using it. `sudo lsof +f -- /data` or `fuser -vm /data` shows who. Often it is my own shell standing in that folder. I stop the program and then unmount."],
      ["What does `fsck` do, and when do you run it?","It checks and repairs a filesystem. It must not be mounted for that, so I unmount it first or do it in rescue mode. For XFS the tool is `xfs_repair`."]
    ]
  },
  lvm: {
    how: [
      ["Extents","A volume group is cut into small blocks, usually 4 MB. A logical volume is a list of such blocks, so it can grow anywhere and across disks."],
      ["Snapshots","A snapshot keeps the state of one moment. It is good for a consistent backup, but it fills up while the original changes, and a full one is lost."]
    ],
    wrong: [
      ["Growing the volume but not the filesystem","`df` still shows the old size. Use `lvextend -r`."],
      ["Thinking LVM protects your data","If one disk of a group dies, the volumes on it are gone. For that you need RAID and backups."]
    ],
    ask: [
      ["`/var` is full and it is on LVM. What do you do?","`vgs` to see if the group has free space. If yes, `lvextend -r -L +10G /dev/vg/var`, which works while it is mounted. If not, I add a disk with `pvcreate` and `vgextend`, then extend."],
      ["Can you make a volume smaller?","ext4 yes, but only unmounted, and in the right order: check, shrink the filesystem, then the volume. XFS cannot shrink. It is risky, so I make a backup first. Often a new smaller volume and a copy are safer."],
      ["When is LVM not worth it?","In the cloud I can often just enlarge the volume, so one volume with one filesystem is simpler. LVM helps when I need to join disks, take snapshots or divide one disk flexibly."]
    ]
  },
  swap: {
    how: [
      ["How eager it is","`vm.swappiness` says how soon the kernel swaps. 60 is the default. Many database servers use 1 or 10."],
      ["Used is not the same as busy","Some swap in use is normal, because pages that nobody needs are moved out. It is a problem when `si` and `so` in `vmstat` are high all the time."]
    ],
    wrong: [
      ["Using swap instead of enough memory","The server does not crash, but it gets so slow that it feels dead. This is called thrashing."],
      ["Making the swap file readable","It can contain passwords and keys. It must be 600."]
    ],
    ask: [
      ["A server is swapping. Is that bad?","It depends. I look at `si` and `so` in `vmstat 1`. If they stay at zero, old pages were moved out once and that is fine. If they are high all the time, memory is short, and I find the process that uses it, then fix it or add memory."],
      ["Should Kubernetes nodes have swap?","Traditionally no. The kubelet refused to start with swap, because limits should be exact. Newer versions can support it on Linux, but many teams still turn it off to keep things predictable."],
      ["How do you empty the swap?","`swapoff -a` moves everything back into memory, then `swapon -a`. I first check that `available` memory is bigger than the used swap, or processes may be killed."]
    ]
  },
  umask: {
    how: [
      ["It removes bits","The umask is not really subtracted. It switches bits off. That is why 666 with 027 gives 640."],
      ["Where it is set","In `/etc/login.defs`, `/etc/profile` or `~/.bashrc` for people. For a service use `UMask=` in the unit file."]
    ],
    wrong: [
      ["Expecting `x` on new files","The umask can only take away, and files start without `x`."],
      ["Changing it only in your shell","A service has its own umask, so its files do not change."]
    ],
    ask: [
      ["With umask 027, what do new files and folders get?","Files get 640 and folders 750. The group can read, and others get nothing."],
      ["Files from a service are not readable for the group. How do you fix it for good?","I look at the umask of the service. In systemd I set `UMask=0027`, so new files get 640. For a shared folder I also set SGID, so that the group is right."],
      ["How is umask different from chmod?","`chmod` changes a file that exists. The umask decides which rights new files do not get."]
    ]
  },
  suid: {
    how: [
      ["Real and effective user","With SUID the real user is still you, but the effective user is the owner of the file. The kernel checks the effective one."],
      ["Scripts do not count","Linux ignores SUID on scripts, because it would be easy to misuse."],
      ["Capabilities","A better way than SUID. `setcap cap_net_bind_service=+ep app` gives a program only the right to use low ports, not all of root."]
    ],
    wrong: [
      ["Capital `S` in `ls -l`","It means the bit is set but `x` is missing, so it has no effect."],
      ["SUID on an editor or a shell","Anybody becomes root with it."]
    ],
    ask: [
      ["Why is SUID a security risk?","The program runs with the rights of its owner, often root. If it has a bug or can start a shell, a normal user becomes root. So I search for SUID files regularly, compare them with a known list, and mount places like `/tmp` with `nosuid`."],
      ["A team shares a folder, but new files have the wrong group. What do you do?","I set SGID on the folder with `chmod g+s`, so that new files get the group of the folder. The umask must also allow the group to write, or I use a default ACL."],
      ["Why can users not delete each other's files in `/tmp`?","`/tmp` has the sticky bit, shown as `t` at the end. Everybody can create files there, but only the owner of a file, the owner of the folder or root can delete it."]
    ]
  },
  acl: {
    how: [
      ["The mask","An ACL has a line `mask`. It limits all named users and groups. A `chmod` on the group part changes this mask, and extra rights can suddenly stop working."],
      ["Default ACL","`setfacl -d -m u:maya:rX folder` is passed on to new files in the folder."]
    ],
    wrong: [
      ["Forgetting the folder","Maya also needs `x` on each folder on the way."],
      ["Losing ACLs in backups","`cp` and `tar` drop them without `-a` or `--acls`. `rsync` needs `-A`."]
    ],
    ask: [
      ["When do you use an ACL and not a group?","When a single extra user or a second group needs access and I cannot change the main group. If the same people need it in many places, a group is cleaner, because ACLs are easy to overlook."],
      ["You gave a right with `setfacl`, but it does not work. Why?","I look at `getfacl`. If it says `effective`, the mask limits it, and I set the mask again. I also check `x` on the folders above, and whether the disk supports ACLs."],
      ["How do you see that a file has an ACL?","`ls -l` shows a plus sign after the rights. Then I read the details with `getfacl`."]
    ]
  },
  accounts: {
    how: [
      ["Central login","Bigger companies keep accounts in LDAP or Active Directory. The server asks through `sssd`. PAM is the layer that decides how a login is checked, with files in `/etc/pam.d`."],
      ["Least privilege","Give only the commands that are needed, with full paths and fixed arguments."]
    ],
    wrong: [
      ["Star patterns in sudo rules","`/usr/bin/systemctl restart *` or `/bin/cat /var/log/*` allows more than you think, for example `cat /var/log/../../etc/shadow`."],
      ["Locking only the password","SSH keys still work. Expire the account with `usermod -e 1` and remove the keys."]
    ],
    ask: [
      ["How do you give a developer the right to restart one service?","A file in `/etc/sudoers.d` with that one command and its full path, written with `visudo -f`. I test it with `sudo -l -U name`. For a whole team I write the rule for a group."],
      ["What is PAM?","A set of modules that decide how logins work: check the password, lock after wrong tries, ask for a second factor, set limits. Programs like `sshd` and `sudo` use it, so the rules are in one place."],
      ["How do you manage accounts on 200 servers?","Not by hand. Either central login with LDAP or Active Directory, or accounts and keys from Ansible. Short-lived SSH certificates are even better. When somebody leaves, one change is enough."]
    ]
  },
  regex: {
    how: [
      ["Greedy","`.*` takes as much as it can. In `\"a\" and \"b\"` the pattern `\".*\"` matches the whole text. `\"[^\"]*\"` stops at the next quote."],
      ["Basic and extended","Plain `grep` needs `\\+` and `\\|`. `grep -E` lets you write `+` and `|`. `grep -P` knows Perl patterns such as `\\d` and lookahead."]
    ],
    wrong: [
      ["A dot that is not escaped","It matches any character."],
      ["A pattern that is too loose","`[0-9]+` also finds parts of longer numbers. Tie it down with `^`, `$` or `-w`."]
    ],
    ask: [
      ["Write a pattern for an IPv4 address.","`([0-9]{1,3}\\.){3}[0-9]{1,3}`. It is good enough for logs. It would also accept 999, so to check user input I would use a library."],
      ["How do you get the text between two words?","With `sed`: `sed -n 's/.*from \\(.*\\) port.*/\\1/p'`. Or with `grep -oP 'from \\K\\S+'`, where `\\K` forgets what came before."],
      ["What is the difference between `*` in the shell and in a regular expression?","In the shell `*` means any text, so `*.log` is every name ending in .log. In a regular expression it means the thing before it, zero or more times, so any text is `.*`."]
    ]
  },
  redir: {
    how: [
      ["Copies of numbers","`2>&1` means: let 2 point to the place where 1 points right now. The shell works from left to right, and that is why order matters."],
      ["Short form","In bash `&> file` sends both to a file."],
      ["Logs of containers","Apps in containers should write to output and errors, not to files. The platform collects both."]
    ],
    wrong: [
      ["`2>&1 > file`","Errors go to the screen, only output goes to the file."],
      ["Using the same file to read and write","The shell empties it first."]
    ],
    ask: [
      ["Explain `command > file 2>&1`.","First, output is sent to the file. Then errors are sent to where output goes, which is the file now. So both land there. The other way round, errors would still go to the screen."],
      ["How do you see output on the screen and keep it in a file?","`command 2>&1 | tee -a file`. If I need the exit code of the command, I use `set -o pipefail` or `${PIPESTATUS[0]}`, because otherwise I get the code of `tee`."],
      ["Why does a program show output at once in the terminal but late in a file?","To a terminal it writes line by line. To a file or pipe it collects a few kilobytes first. `stdbuf -oL command` changes that, and Python has `-u`."]
    ]
  },
  jq: {
    how: [
      ["Pass values in","`jq --arg name \"$NAME\" '.[] | select(.name == $name)'` is safe. Do not glue variables into the program text."],
      ["Exit code","`jq -e` fails if the result is null or false, which is handy in scripts."],
      ["For spreadsheets","`jq -r '.[] | [.id, .name] | @csv'` makes CSV."]
    ],
    wrong: [
      ["Forgetting `-r`","The value keeps its quotes, and the next command fails."],
      ["Expecting an error for a missing field","You get `null`, and the script goes on with the word null."]
    ],
    ask: [
      ["How do you get all pod names that are not running?","`kubectl get pods -o json | jq -r '.items[] | select(.status.phase != \"Running\") | .metadata.name'`. I go through the list, keep the ones with another phase and print the name."],
      ["Why not use `grep` on JSON?","The order and the line breaks can change, and the same field name can appear in several places. `jq` understands the structure, so the script does not break."],
      ["How do you count items by a field?","`jq 'group_by(.status) | map({status: .[0].status, count: length})' file`. For a quick look I print the field with `-r` and use `sort | uniq -c`."]
    ]
  },
  rsync: {
    how: [
      ["How it decides","By default it compares size and time. With `-c` it compares checksums, which is exact but slow. Inside a changed file it sends only the parts that differ, when it works over the network."],
      ["Good options","`-z` compresses, `--partial` keeps half-sent files, `--bwlimit` limits the speed, `--exclude` leaves things out."]
    ],
    wrong: [
      ["The slash at the source","With it you copy the content, without it the folder."],
      ["`--delete` with an empty source","If the source disk is not mounted, everything at the target is deleted. Check first, and use `--max-delete`."]
    ],
    ask: [
      ["Is `rsync` a backup?","Only half. A mirror also copies deletions and mistakes. For a backup I need older versions, a copy at another place and restore tests. `rsync --link-dest` can make daily versions that share unchanged files."],
      ["How do you move 2 TB to a new server with little downtime?","I run `rsync -a` while the app is running, maybe several times. Then I stop the app, run it one last time, which is quick, and start on the new server. I keep the old one until everything is checked."],
      ["What is the 3-2-1 rule?","Three copies of the data, on two kinds of storage, one of them at another place. And a restore must be tested, because an untested backup is only a hope."]
    ]
  },
  tmux: {
    how: [
      ["Why the job dies","When the terminal closes, the kernel sends SIGHUP to its processes. `nohup` makes the program ignore it. In `tmux` the terminal belongs to the tmux server, so it never closes."],
      ["Nice and ionice","`nice` is only about the CPU. For the disk there is `ionice`. Hard limits come from cgroups, for example `CPUQuota=` in systemd."]
    ],
    wrong: [
      ["Running a real service in tmux","After a restart it is gone and nobody notices. Write a systemd unit."],
      ["Two people forget the open session","Name sessions clearly and close them when done."]
    ],
    ask: [
      ["You started a long job without tmux and have to leave. What can you do?","Ctrl+Z to pause it, `bg` to let it go on in the background, then `disown -h`. So it does not get SIGHUP when I log out. The output is lost if I did not redirect it, so next time I start it in tmux."],
      ["What is the difference between `nohup`, `tmux` and a service?","`nohup` lets one command survive a logout. `tmux` keeps a whole session that I can return to, good for long manual work. A service is for things that must always run: it starts at boot and restarts after a crash."],
      ["What does a nice value of 19 do?","The process gets the CPU mostly when others do not need it. If the machine is idle it still runs at full speed. It does not limit memory or disk."]
    ]
  },
  heredoc: {
    how: [
      ["Tabs","`<<-EOF` removes tabs at the start of the lines, so you can indent inside an `if`. It does not remove spaces."],
      ["Here string","`<<< \"text\"` gives one string as input, for example `grep a <<< \"$list\"`."],
      ["Root files","`sudo tee /etc/app.conf > /dev/null <<EOF` writes a file as root."]
    ],
    wrong: [
      ["A space after the closing word","The shell then does not see the end, and reads on to the end of the file."],
      ["Variables filled in too early","If you write a script with a heredoc, use `<<'EOF'`, or `$1` is replaced now."]
    ],
    ask: [
      ["When do you use `<<'EOF'` with quotes?","When the text must stay exactly as it is, for example if I create another script that has its own variables. Without quotes, my shell would fill them in while writing."],
      ["How do you handle options in a script?","`getopts` in a `while` loop with a `case`. A colon after a letter means it needs a value, which comes in `$OPTARG`. For wrong options I print the usage and exit with 2. For long options such as `--name` I write a small loop with `shift`."],
      ["How do you write a config file from a script safely?","I write it to a temporary file, check it if there is a test command, and then `mv` it into place. The move is one step, so no program ever reads half a file."]
    ]
  },
  funcs: {
    how: [
      ["Scope","Variables in a function are global unless you write `local`. That is a common source of strange bugs."],
      ["Text and code","`echo` gives text back, `return` only a number from 0 to 255."],
      ["Order","A function must be defined before it is called, because bash reads from top to bottom."]
    ],
    wrong: [
      ["`local x=$(cmd)` hides the error","The exit code is that of `local`, so it is always 0. Write `local x; x=$(cmd)`."],
      ["`exit` inside a function","It ends the whole script. Use `return`."]
    ],
    ask: [
      ["How does a bash function return a value?","`return` gives only an exit code. For text I `echo` it and catch it with `result=$(myfunc)`. Messages for people go to stderr then, so they do not end up in the result."],
      ["How do you share functions between scripts?","I put them in one file, for example `lib.sh`, and load it with `source`. The file only defines functions and runs nothing by itself."],
      ["When is bash the wrong tool?","When I need complex data, many API calls, tests or more than about a hundred lines. Then I use Python. Bash is best for joining commands."]
    ]
  },
  arrays: {
    how: [
      ["Two kinds","Normal arrays use numbers. `declare -A port` makes an associative array with names: `port[web]=80`."],
      ["`@` and `*`","`\"${a[@]}\"` gives each item as its own word. `\"${a[*]}\"` joins them to one text."],
      ["Reading a file into an array","`mapfile -t hosts < servers.txt`, one line per item."]
    ],
    wrong: [
      ["No quotes around `${a[@]}`","Items with spaces fall apart."],
      ["Using arrays in `sh`","Only bash and some other shells have them. With `#!/bin/sh` the script fails on Ubuntu, where `sh` is dash."]
    ],
    ask: [
      ["How do you build a command with optional arguments?","With an array: `args=(-a -v)`, then `[ \"$DRY\" = 1 ] && args+=(-n)`, and run `rsync \"${args[@]}\" src/ dst/`. This is safe even if values contain spaces."],
      ["How do you loop over the names of an associative array?","`for k in \"${!port[@]}\"; do echo \"$k ${port[$k]}\"; done`. The exclamation mark gives the names. The order is not fixed."],
      ["How do you get the number of items and the last item?","`${#a[@]}` is the number, and `${a[-1]}` is the last one in bash 4.3 or newer."]
    ]
  },
  strict: {
    how: [
      ["Where `set -e` does not stop","In an `if` condition, before `&&` or `||`, and in some functions called from there. So it is a safety net, not a full error check."],
      ["Expected failures","`grep` returns 1 when it finds nothing, and the script would stop. Write `grep x file || true` if that is fine."],
      ["Temporary files","`tmp=$(mktemp)` makes a safe unique name. Then `trap 'rm -f \"$tmp\"' EXIT`."]
    ],
    wrong: [
      ["Double quotes in `trap`","The variable is filled in at once. With single quotes it is read when the trap runs."],
      ["Fixed names in `/tmp`","Two runs disturb each other, and an attacker can prepare the file."]
    ],
    ask: [
      ["What does `set -euo pipefail` do?","`-e` stops at the first command that fails. `-u` stops when I use a variable that is not set. `pipefail` makes a pipeline fail if any part of it fails. I put it at the top of nearly every script."],
      ["What are the limits of `set -e`?","It does not work inside conditions, or for commands followed by `||` or `&&`. So for important steps I still check the result myself and print a useful message."],
      ["How do you make a script safe to run twice?","I check the state before I act: `mkdir -p`, `ln -sfn`, \"only add the line if it is missing\". I write to temporary files and move them. A lock with `flock` prevents two runs at the same time."]
    ]
  },
  casesh: {
    how: [
      ["Patterns","`case` knows shell patterns: `*.log)`, `[0-9]*)` or `yes|y)`. The first match wins."],
      ["Cutting text","`${f%.txt}` cuts at the end, `${f#pre}` at the start. A double sign takes the longest match. `${f/old/new}` replaces."],
      ["Exit codes for users","0 worked, 1 failed, 2 was called in the wrong way."]
    ],
    wrong: [
      ["Sending errors to normal output","If the script is used in a pipe, the message is taken as data. Use `>&2`."],
      ["Not checking input","A folder name with a slash at the end or an empty value gives strange results."]
    ],
    ask: [
      ["When is `case` better than `if`?","When I compare one value with several fixed choices, such as start, stop and status. It is easier to read, and the star at the end catches wrong input."],
      ["How do you get the file name and the ending without other programs?","`${path##*/}` is the name, `${name%.*}` the name without the ending, `${name##*.}` the ending. This is quicker than calling `basename` in a loop."],
      ["What makes a backup script trustworthy?","It checks the input and the free space, stops at errors, puts the date into the name, checks the result, removes old backups and reports success or failure. And somebody tests the restore."]
    ]
  },
  route: {
    how: [
      ["Which route wins","The most exact one. A route for 10.0.1.0/24 beats one for 10.0.0.0/8, and the default route is used last. If two are equal, the lower metric wins. `ip route get 8.8.8.8` shows the choice."],
      ["Neighbours","Inside the network the machine needs the hardware address of the other card. It asks with ARP. `ip neigh` shows the known ones."]
    ],
    out: { note: "A routing table:", text: "default via 10.0.0.1 dev eth0 proto dhcp metric 100\n10.0.0.0/24 dev eth0 proto kernel scope link src 10.0.0.12", rows: [
      ["default via","Everything that fits nowhere else goes to this router."],
      ["dev eth0","The card that is used."],
      ["scope link","Direct neighbours, no router needed."],
      ["src","The own address used for these packets."]
    ] },
    wrong: [
      ["Adding a route by hand and forgetting it","It is gone after a restart. Write it into netplan or NetworkManager."],
      ["Thinking only of the way out","The answer needs a route back as well. If it takes another way, a firewall may drop it."]
    ],
    ask: [
      ["A server can reach its neighbours but not the internet. What do you check?","The default route with `ip route`. If it is missing or wrong, I fix it. If it is there, I ping the router, then an outside address, then look at NAT and the firewall. In AWS I check the route table of the subnet and the internet or NAT gateway."],
      ["How does a packet get to another network?","The machine compares the target with its own network. If it is outside, it sends the packet to the default gateway, using the hardware address it learned with ARP. Each router looks into its own table and passes it on. The hardware address changes at every hop. The IP addresses stay the same unless there is NAT."],
      ["How can MTU cause trouble?","If a tunnel or VPN on the way allows only smaller packets and the ICMP messages about it are blocked, small requests work and large ones hang. I test it with `ping -M do -s 1472 HOST` and lower the MTU if needed."],
      ["What is bonding?","Two network cards act as one. It is for safety if a cable or switch fails, and with LACP also for more bandwidth in total. `/proc/net/bonding/bond0` shows the state."]
    ]
  },
  dns: {
    how: [
      ["The way of a question","Your machine asks a resolver. If it does not know the answer, it asks a root server, then the server for `.com`, then the one responsible for the domain. The answer is kept for the time of the TTL."],
      ["systemd-resolved","On Ubuntu `/etc/resolv.conf` often shows 127.0.0.53. That is a local helper. `resolvectl status` shows the real servers."]
    ],
    out: { note: "Part of a `dig` answer:", text: ";; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 4711\nexample.com.   300   IN   A   93.184.216.34\n;; SERVER: 10.0.0.2#53", rows: [
      ["status","`NOERROR` fine, `NXDOMAIN` the name does not exist, `SERVFAIL` the server had a problem."],
      ["300","The TTL in seconds. The answer may be stored for so long."],
      ["A","The type of record."],
      ["SERVER","Who answered. Check that it is the one you expect."]
    ] },
    wrong: [
      ["Forgetting the TTL before a move","Lower it a day before. Otherwise some users reach the old server for hours."],
      ["A CNAME at the top of a domain","The standard does not allow it next to other records. Providers offer ALIAS records instead."]
    ],
    ask: [
      ["DNS does not work on a server. How do you find out why?","I ping an outside address to be sure the network works. Then I look at `/etc/resolv.conf` or `resolvectl status`, ask that server directly with `dig @SERVER name`, and compare with a public one such as 1.1.1.1. So I know if the resolver, the record or the firewall on port 53 is the problem."],
      ["You changed a record, but some users still see the old server. Why?","Resolvers keep the old answer until the TTL is over. Browsers and apps can also cache. That is why I lower the TTL before a change and keep the old server running for a while."],
      ["What is the difference between A, CNAME, MX and TXT?","A gives an IPv4 address and AAAA an IPv6 address. CNAME points to another name. MX names the mail servers. TXT holds free text, for example to prove ownership of a domain or for SPF."],
      ["Does DNS use TCP or UDP?","Both on port 53. Normally UDP. TCP is used for large answers and for zone transfers. If a firewall blocks TCP 53, most things work and a few fail in strange ways."]
    ]
  },
  tcpdump: {
    how: [
      ["Good filters","`host 10.0.0.30 and port 5432` keeps the output small. `-i any` listens on all cards. `-w file.pcap` saves packets for Wireshark."],
      ["Where it listens","It sees incoming packets before the firewall. So seeing a SYN does not prove that it reached the app."]
    ],
    out: { note: "A short connection:", text: "10.0.0.30.51514 > 10.0.0.12.5432: Flags [S]\n10.0.0.12.5432 > 10.0.0.30.51514: Flags [S.]\n10.0.0.30.51514 > 10.0.0.12.5432: Flags [.]", rows: [
      ["[S]","SYN, the client wants to connect."],
      ["[S.]","SYN and ACK, the server agrees."],
      ["[.]","ACK. The connection is open."],
      ["[F.]","Somebody closes the connection normally."],
      ["[R]","Reset: nobody listens, or the connection was cut."]
    ] },
    wrong: [
      ["Capturing without a filter on a busy server","You get far too much, and it costs CPU and disk."],
      ["Sharing a capture carelessly","It can hold passwords and customer data."]
    ],
    ask: [
      ["How do you prove that a firewall drops packets?","I run `tcpdump` on both sides. If the client sends SYN and the server never sees it, something in between drops it. If the server sees it but does not answer, it is the firewall or the app on the server itself."],
      ["Explain the TCP handshake.","The client sends SYN, the server answers SYN-ACK, the client sends ACK, and then data can flow. Both sides agree on their start numbers this way. To close, each side sends FIN and the other confirms it."],
      ["What does a reset tell you?","The machine is reachable, but it refuses this connection. Usually nothing listens on that port, or the app crashed, or a load balancer closed an idle connection."]
    ]
  },
  proxy: {
    how: [
      ["Forward and reverse","A forward proxy stands in front of the users and goes out for them. A reverse proxy stands in front of the servers and takes requests for them."],
      ["Headers","The app sees only the address of the proxy. So nginx passes on `Host`, `X-Forwarded-For` and `X-Forwarded-Proto`, and the app has to use them."],
      ["Several apps","An `upstream` block lists several servers, and nginx shares the requests between them."]
    ],
    wrong: [
      ["The slash at the end of `proxy_pass`","With a slash or a path, nginx cuts off the part from `location`. Without it, it passes on the full path. This is a common reason for 404."],
      ["Default limits","nginx allows uploads of only 1 MB and waits 60 seconds. Larger uploads get 413, slower answers 504."]
    ],
    ask: [
      ["Why put nginx in front of an app?","It handles HTTPS, static files, compression, limits and logs, and it spreads the load over several copies of the app. The app can run without root on a high port and is not reachable directly."],
      ["Your app sees the same IP for all users. Why?","It sees the address of the proxy. I set `X-Forwarded-For` in nginx, and tell the app to trust that header only when it comes from the proxy, because users can fake it."],
      ["nginx gives 504. Where do you look?","504 means the app did not answer in time. I look at the app: slow database queries, too few workers, a call to another service that hangs. Raising `proxy_read_timeout` only hides it, unless the request really needs that long."],
      ["What is the difference between reload and restart?","Reload checks the new settings, starts new workers and lets the old ones finish their requests, so nobody is cut off. Restart stops everything first. If the new config is broken, a restart leaves the site down."]
    ]
  },
  tls: {
    how: [
      ["What happens at the start","The client says which versions and ciphers it knows. The server sends its certificate. The client checks the name, the date and the signature. Both agree on a key for this session, and from then on everything is encrypted with it."],
      ["The chain","The server certificate is signed by an intermediate, and that one by a root the browser knows. The server must send the intermediate too."],
      ["Two kinds of encryption","Public and private keys are slow and are used at the start. The session key is the same on both sides and fast."]
    ],
    wrong: [
      ["Missing intermediate certificate","Browsers may still work, but `curl` and apps fail with \"unable to get local issuer certificate\"."],
      ["Turning off the check with `curl -k` in scripts","Then anybody in between can read and change the data."]
    ],
    ask: [
      ["How do you check the certificate of a running site?","`openssl s_client -connect shop.example:443 -servername shop.example < /dev/null | openssl x509 -noout -dates -subject -issuer`. `-servername` matters, because one address can serve many sites."],
      ["How do you avoid expired certificates?","Automatic renewal, with certbot or cert-manager, or a managed service such as ACM. And a check from outside that alerts 30 days before the end, because renewals can fail silently. After renewal the web server must reload."],
      ["How does HTTPS protect the data?","It encrypts it, so nobody can read it on the way. It notices changes. And the certificate proves that I talk to the right server. It does not mean the site itself is honest."],
      ["What is mutual TLS?","Normally only the server shows a certificate. With mutual TLS the client shows one as well, so both know each other. It is used between services, for example in a service mesh."]
    ]
  },
  closewait: {
    how: [
      ["Who closes first","The side that closes first ends in TIME-WAIT. The other side gets into CLOSE-WAIT until its program closes too. So CLOSE-WAIT is always about your own program."],
      ["Why the kernel does not help","It cannot know if the program still wants to send something. So these connections can stay for ever."]
    ],
    wrong: [
      ["Raising the limit and going home","The leak goes on. It only takes longer until the next failure."],
      ["Blaming the other side","They closed correctly. Our code did not."]
    ],
    ask: [
      ["You see hundreds of CLOSE_WAIT connections. What does it mean?","The other side has closed, but our app has not. It is a bug in our code, often a response or connection that is not closed when an error happens. I find the target with `ss -tanp state close-wait`, restart to help users, and give the developers the address so they can find the call."],
      ["What is the difference between CLOSE_WAIT and TIME_WAIT?","TIME_WAIT is normal: the side that closed first waits 60 seconds in case late packets arrive. CLOSE_WAIT means the app forgot to close. The first goes away by itself, the second does not."],
      ["How do you notice a leak before it hurts?","I graph the number of open file descriptors and connections of the process. If it only goes up under the same load, there is a leak. An alert at 80 percent of the limit gives time to react."]
    ]
  },
  timewait: {
    how: [
      ["What makes a connection unique","Four things: source address, source port, target address, target port. So the ports run out per target. The same local port can be used for another target."],
      ["The rough limit","About 28,000 ports and 60 seconds of waiting give about 470 new connections per second to one target."]
    ],
    wrong: [
      ["Using `tcp_tw_recycle`","It broke clients behind NAT and was removed in Linux 4.12."],
      ["Treating TIME_WAIT as an error","Thousands of them are fine as long as ports are left."]
    ],
    ask: [
      ["\"Cannot assign requested address\" appears under load. What is wrong?","There is no free local port to that target. I confirm with `ss -s` and count TIME_WAIT per target. For quick help I widen the port range and allow reuse. The real fix is to keep connections open, with a pool or keep-alive."],
      ["Why does TIME_WAIT exist?","So that a late packet from the old connection is not taken for a new one, and so that the last ACK can be sent again if it got lost."],
      ["Where else do ports run out?","At a NAT gateway, because many machines share its address. In AWS a NAT gateway allows about 55,000 connections at a time to one target per address, and there is a metric for it, `ErrorPortAllocation`."]
    ]
  },
  slowpath: {
    how: [
      ["The times add up from the start","`time_connect` includes DNS, and `time_total` includes all. Subtract the one before to get each phase."],
      ["Five seconds is a clue","The normal wait for a DNS server is 5 seconds. A delay of 5 or 10 seconds often means a dead DNS server."]
    ],
    out: { note: "What `curl -w` can tell you:", text: "dns 0.004  connect 0.024  tls 0.081  first byte 2.310  total 2.315", rows: [
      ["connect - dns","One round trip to the server, here 20 ms. This is distance."],
      ["tls - connect","The handshake, a few round trips."],
      ["first byte - tls","The time the server worked. Here over 2 seconds, so the problem is in the app."],
      ["total - first byte","The download."]
    ] },
    wrong: [
      ["Believing loss in the middle of an `mtr`","Routers answer such packets with low priority. Only loss that goes on to the last hop is real."],
      ["Testing once","Take several samples, from two places."]
    ],
    ask: [
      ["Users say the site is slow. How do you find out where?","I split it up. `curl -w` tells me if it is DNS, the network, TLS or the server. If the server is slow, I look at its load, the logs and the database. If only some users are affected, I compare places and networks."],
      ["What is the difference between latency and bandwidth?","Latency is how long one packet takes. Bandwidth is how much fits through per second. A small API call depends on latency, a large download on bandwidth. More bandwidth does not make a far server closer."],
      ["Averages look fine but users complain. Why?","An average hides the slow ones. I look at percentiles: with a p99 of 4 seconds, one of a hundred requests is slower than that. One page can make dozens of requests, so many users feel it."]
    ]
  },
  part: {
    how: [
      ["Partition or whole disk","A single data disk in the cloud often gets a filesystem directly, which makes it easier to grow. A system disk needs partitions for the boot loader."],
      ["Alignment","Partitions should begin at 1 MB. Tools do this with percent values. A bad start makes the disk slower."],
      ["Tell the kernel","After a change `partprobe` makes the kernel read the table again."]
    ],
    wrong: [
      ["Choosing the wrong disk","Compare size and content in `lsblk` before you write."],
      ["MBR on a disk above 2 TB","The rest of the space cannot be used."]
    ],
    ask: [
      ["What is the difference between MBR and GPT?","MBR is old, supports up to 2 TB and four primary partitions. GPT supports far larger disks and 128 partitions, and keeps a second copy of the table at the end of the disk. New systems use GPT with UEFI."],
      ["How do you grow a partition without losing data?","I make a backup or snapshot, enlarge the disk, then the partition with `growpart` or `parted resizepart`, then the filesystem with `resize2fs` or `xfs_growfs`. It works for the last partition on the disk, because there must be free space behind it."],
      ["`lsblk` does not show the new partition. What do you do?","The kernel still has the old table. I run `partprobe` or `partx -u /dev/sdb`. If the disk is in use, sometimes only a restart helps."]
    ]
  },
  raid: {
    how: [
      ["Write cost","RAID 1 writes everything twice. RAID 5 must also read and calculate for small writes, so it is slow for databases. RAID 6 survives two failures."],
      ["The dangerous hours","While RAID 5 rebuilds, a second failure loses everything. With big disks a rebuild takes many hours."]
    ],
    out: { note: "`/proc/mdstat` during a rebuild:", text: "md0 : active raid1 sdd[2] sdb[0]\n      83819520 blocks [2/1] [U_]\n      [===>.................]  recovery = 18.4% finish=12.3min", rows: [
      ["[2/1]","Two disks wanted, one is up to date."],
      ["[U_]","U is up, the underscore is missing."],
      ["recovery","How far the copy to the new disk is."]
    ] },
    wrong: [
      ["No alert for a failed disk","The array goes on quietly with one disk. Let `mdadm --monitor` send a message."],
      ["Calling RAID a backup","Deletion, malware and broken software hit all disks at once."]
    ],
    ask: [
      ["Which RAID level do you choose for a database?","RAID 10. It is fast for reading and writing and rebuilds quickly, but half of the space is lost. RAID 5 saves space but is slow for small writes and risky during a rebuild."],
      ["A disk in a RAID 1 failed. What do you do?","I check `/proc/mdstat` and the disk with `smartctl`. I make sure there is a fresh backup, mark the disk as failed, remove it, put in a new one of at least the same size and add it. Then I watch the rebuild."],
      ["Do you need RAID in the cloud?","Mostly not for safety, because a volume such as EBS is already stored more than once inside its zone. RAID 0 can join volumes for speed. For safety across zones I use snapshots and replicas."]
    ]
  },
  nfs: {
    how: [
      ["Who may do what","The server lists its shares in `/etc/exports`. NFS compares user numbers, not names. root on the client is treated as nobody by default (`root_squash`)."],
      ["Hard and soft","`hard` waits until the server is back, which protects data but lets programs hang. `soft` gives an error after some time."]
    ],
    wrong: [
      ["Databases on NFS","Locking and delays can cause trouble. Use a real disk unless the maker supports it."],
      ["Forgetting `_netdev` or `nofail`","The machine can hang at boot when the server is away."]
    ],
    ask: [
      ["What is the difference between NFS and block storage?","NFS shares files, and many machines can use them at once. Block storage such as EBS or a SAN gives a raw disk, normally to one machine, which puts its own filesystem on it. Block storage is quicker, NFS is easier to share. In AWS they are EFS and EBS."],
      ["An NFS server is down and `df` hangs. What do you do?","Programs wait in state D until the server answers. `mount | grep nfs` shows the share. I bring the server back, or use `umount -f` or `umount -l`. On modern kernels `kill -9` can end most of these waiting programs, but new ones hang again while the share is dead. Mounting with `soft` gives an error after a while and does not hang, but it can damage data without a warning, so I use it only for shares that are read or not important."],
      ["Files on NFS belong to the wrong user. Why?","NFS version 3 sends only numbers. If `maya` is 1002 here and 1005 there, it does not fit. The fix is the same numbers everywhere, usually with central accounts such as LDAP."]
    ]
  },
  timer: {
    how: [
      ["Two kinds of time","`OnCalendar=` is a time on the clock. `OnBootSec=` and `OnUnitActiveSec=` count from the boot or from the last run."],
      ["Many servers at once","`RandomizedDelaySec=300` spreads the start, so 200 servers do not hit the backup server in the same second."],
      ["Test the time","`systemd-analyze calendar \"Mon *-*-* 08:30\"` shows when it runs next."]
    ],
    wrong: [
      ["Enabling the service and not the timer","Then it runs at boot and never again."],
      ["No look at the result","A failed run is only in `systemctl --failed`. Add `OnFailure=` with a unit that sends an alert."]
    ],
    ask: [
      ["When do you choose a timer over cron?","When I want logs in the journal, limits for memory and CPU, dependencies, catching up on missed runs and no double runs. Cron is fine for simple jobs and is known by everybody."],
      ["How do you check when a timer ran last and if it worked?","`systemctl list-timers` shows the last and next run. `systemctl status backup.service` shows the result, and `journalctl -u backup` the output."],
      ["Which time zone do timers use?","The one of the server. I keep servers on UTC, because then no run is skipped or done twice when clocks change. I can also write the zone behind the time."]
    ]
  },
  logrot: {
    how: [
      ["Rename or copy","By default the file is renamed and the program must open a new one. `copytruncate` copies and empties the file. It needs no signal, but a few lines can get lost."],
      ["Who starts it","A daily timer or cron job runs `logrotate`. It keeps the last dates in `/var/lib/logrotate/status`."],
      ["By size","`maxsize 500M` rotates early if the log grows fast, but only when `logrotate` runs, so run it every hour as well."]
    ],
    wrong: [
      ["The program goes on writing to the old file","It still has the old file open. Send it a signal in `postrotate`, or use `copytruncate`."],
      ["Rights of the new file","Without `create 0640 app app` the app may not be allowed to write."]
    ],
    ask: [
      ["After rotation the new log stays empty. Why?","The app still writes to the old file, because it holds that open. I add a `postrotate` step that makes it reopen the log, for nginx `kill -USR1`, or I use `copytruncate`."],
      ["How do you handle logs in containers?","The app writes to output and errors. The runtime stores it and must have limits, in Docker `max-size` and `max-file`. An agent sends the logs to a central place, because containers and their files disappear."],
      ["How is the systemd journal limited?","With `SystemMaxUse=` in `/etc/systemd/journald.conf`. To clean up now, I run `journalctl --vacuum-size=500M` or `--vacuum-time=7d`."]
    ]
  },
  sysctl: {
    how: [
      ["They are files","`net.ipv4.ip_forward` is the file `/proc/sys/net/ipv4/ip_forward`. `sysctl` only reads and writes these files."],
      ["Often asked settings","`vm.swappiness` for swapping, `net.core.somaxconn` for waiting connections, `fs.file-max` for open files in the whole system, `net.ipv4.ip_local_port_range` for outgoing ports."]
    ],
    wrong: [
      ["Copying settings from a blog","Many are old or made for other machines. Change one thing, measure, and write down why."],
      ["Changing it only with `-w`","It is gone after the restart, and the problem returns months later."]
    ],
    ask: [
      ["How do you change a kernel setting for good?","I test it with `sysctl -w`. If it helps, I write it into a file in `/etc/sysctl.d`, load it with `sysctl --system` and keep it in Ansible, so that new servers get it too."],
      ["What does `ip_forward` do and who needs it?","It lets the machine pass on packets that are not for itself. Routers, VPN servers, NAT machines and container hosts need it. On a normal server it should be off."],
      ["What is `somaxconn`?","The longest queue of connections waiting for the app to accept them. If it is full, new connections are dropped or slow. The app must also ask for a longer queue, so raising only the kernel value may change nothing."]
    ]
  },
  redhat: {
    how: [
      ["Family","Fedora is where new things are tried. CentOS Stream comes before Red Hat Enterprise Linux. Rocky and Alma are free rebuilds that aim to be compatible with it."],
      ["Going back","`dnf history` lists each change, and `dnf history undo 12` takes one back. `apt` has nothing as simple."]
    ],
    wrong: [
      ["Turning off SELinux because an app fails","Look into `/var/log/audit/audit.log` and fix the label or the setting."],
      ["Expecting a service to run after installing","On Red Hat you must start and enable it yourself."]
    ],
    ask: [
      ["What are the differences between Ubuntu and Red Hat for an admin?","`apt` and `.deb` against `dnf` and `.rpm`. AppArmor against SELinux. `ufw` against `firewalld`. Different package names such as `apache2` and `httpd`. Network settings in netplan or NetworkManager. The rest, like systemd, SSH and bash, is the same."],
      ["How do you find which package provides a command?","`dnf provides '*/dig'` on Red Hat. On Ubuntu `apt-file search bin/dig`. For a file that is already installed, `rpm -qf` or `dpkg -S`."],
      ["How do you patch many Red Hat servers?","In waves: test first, then a few, then the rest, with Ansible or Satellite. `dnf updateinfo list security` shows security fixes, and `needs-restarting -r` tells me if a reboot is needed. Behind a load balancer I take one server out at a time."]
    ]
  },
  slow: {
    how: [
      ["One method for all","For each resource ask three things: how busy is it, is there a queue, are there errors. This is the USE method by Brendan Gregg."],
      ["First minute","`uptime`, `dmesg | tail`, `vmstat 1`, `iostat -x 1`, `free -h`, `ss -s`, `top`. Together they show which way to go."],
      ["History","`sar` shows the values of the past days, if `sysstat` is installed. So you can see what happened last night at 3."]
    ],
    out: { note: "One line of `vmstat 1`:", text: " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n 1  6      0    812  94000 2100k    0    0  9120 48210 1200 3400  4  2 23 71  0", rows: [
      ["r","Running or waiting for the CPU. More than the number of CPUs means a queue."],
      ["b","Blocked, usually waiting for the disk."],
      ["si so","Swapping in and out. Should be near 0."],
      ["us sy","CPU used by programs and by the kernel."],
      ["wa","CPU idle while waiting for the disk."],
      ["st","Time stolen by the host. High values mean the virtual machine gets too little CPU."]
    ] },
    wrong: [
      ["Reading the first line of `vmstat`","It is the average since the boot. The second line is the present."],
      ["Judging SSDs only by `%util`","They work on many requests at once, so 100% does not have to be full. Look at `await` as well."]
    ],
    ask: [
      ["A server is slow. What do you do in the first five minutes?","I ask since when and what changed. Then `uptime` for the load, `top` for CPU and memory, `vmstat 1` to tell CPU, memory and disk apart, `iostat -x 1` for the disks, `df -h`, and `dmesg` for kernel errors. That tells me which resource is short, and then I look for the process."],
      ["What does high iowait mean?","The CPU has nothing to do, because processes wait for the disk. So the disk is the limit, or somebody loads it too much. I check with `iostat -x` and find the process with `iotop` or `pidstat -d`."],
      ["What is steal time?","On a virtual machine it is time when my system wanted the CPU but the host gave it to others. In the cloud it often means that a burstable machine has used up its CPU credits, or that neighbours are noisy. A t2 is a typical case. A t3 runs in unlimited mode by default, so it normally costs extra money and is not slowed down."],
      ["The server was slow last night, now it is fine. How do you investigate?","With history: `sar`, the graphs in monitoring, and the logs of that time. I compare with cron jobs, backups and deployments. If there is no history, I set it up now so that we have it next time."]
    ]
  },
  hiload: {
    how: [
      ["What is counted","Linux counts running, waiting for the CPU and state D. Other systems count only the first two. That is why a storage problem gives a high load on Linux."],
      ["Compare with the CPUs","Load 8 on 16 CPUs is relaxed. Load 8 on 2 CPUs is a queue."]
    ],
    wrong: [
      ["Taking a high load for a busy CPU","Check `top` first. If the CPU is idle, look for state D."],
      ["Trying `kill -9` on state D","With a broken disk the process cannot react until the kernel gets an answer. Waiting for NFS can usually be killed on modern kernels, but that does not repair the storage, and the next process hangs too."]
    ],
    ask: [
      ["The load is 14 but the CPU is idle. What is going on?","Processes wait in state D, normally for a disk or a network share. I list them with `ps -eo pid,stat,wchan:24,cmd` and look at what they wait for. Then I check `dmesg` for disk or NFS errors, and `iostat`. The fix is at the storage, not at the CPU."],
      ["How do you read 14.2, 13.9, 9.1?","These are the averages over 1, 5 and 15 minutes. The short ones are higher, so the load has gone up in the last minutes. If the first number were the lowest, it would be calming down."],
      ["Is load average a good thing to alert on?","Not alone, because it mixes CPU and storage and depends on the number of CPUs. I would rather alert on what users feel, such as response time and errors, and use the load to find the cause."]
    ]
  },
  perf: {
    how: [
      ["Sampling","`perf` looks many times per second at what each CPU is doing. A function that shows up in 58 percent of the samples uses about 58 percent of the time. It costs little, so it is fine in production for a short time."],
      ["Reading a flame graph","The width is time, the height is who called whom. The order from left to right means nothing. Look for wide boxes at the top."]
    ],
    wrong: [
      ["Reading missing names as a bug in perf","Without debug symbols you only see addresses. For Java and Node you need special options."],
      ["Optimising what is not hot","A function with 2 percent can save at most 2 percent."]
    ],
    ask: [
      ["A process uses all CPUs. How do you find out why?","`top` for the process, `top -H` for the threads, then `perf top -p PID` or `perf record -g` for the functions. That shows if it is, for example, compression, parsing or a loop. Then I check what changed and talk to the developers with that evidence."],
      ["CPU usage is low but the app is slow. Does `perf` help?","Not much, because it samples what runs on the CPU, and the app is waiting. I look at what it waits for: the database, locks or network calls. `strace -c -w` sums up the real waiting time per system call. Without `-w` it counts only CPU time, which hides the waiting. Tracing across services helps here."],
      ["What is eBPF?","A way to run small, checked programs inside the kernel without changing it. Tools such as `bcc` and `bpftrace` use it to watch system calls, disk and network with little cost. Cilium uses it for networking in Kubernetes."]
    ]
  },
  strace: {
    how: [
      ["Useful options","`-f` follows child processes, `-e trace=network` limits it, `-c` counts and sums up, `-T` shows how long each call took, `-o file` writes to a file."],
      ["Common patterns","Many `ENOENT` at the start are normal, because it searches in several folders. A `connect` that repeats means the other side does not answer. A `futex` that hangs means it waits for a lock."]
    ],
    wrong: [
      ["Running it for long in production","It stops the program at each call, so it can be many times slower."],
      ["Attaching without `-f`","Many servers do their work in threads or children, and you would see nothing."]
    ],
    ask: [
      ["A service is running but does not answer, and the log is empty. What do you do?","I check that it listens with `ss`, and what it is doing with `top`. Then I attach `strace -f -p PID` for some seconds. If it hangs in `connect`, I see the address. If it waits in `futex`, it is a lock. That tells me where to look next."],
      ["How do you find which config file a program reads?","`strace -f -e trace=openat PROGRAM 2>&1 | grep conf`. It shows each path it tries and if it was found. Often it is not the file I was editing."],
      ["What other tools show what a process is doing?","`lsof -p PID` for open files and connections, `/proc/PID` for limits and environment, `ltrace` for library calls, `perf` for CPU time, and `gdb` or a thread dump for the code position."]
    ]
  },
  oom: {
    how: [
      ["How the victim is chosen","Each process has a score in `/proc/PID/oom_score`, mostly by memory use. `OOMScoreAdjust=-900` in a unit protects a service, 500 makes it a likely victim."],
      ["Two kinds","The whole machine can run out, or only one cgroup that reached its limit. In a container it is nearly always the second."]
    ],
    out: { note: "The line in `dmesg`:", text: "Out of memory: Killed process 2298 (shop-api) total-vm:4210000kB, anon-rss:1530000kB", rows: [
      ["Killed process","The PID and the name."],
      ["total-vm","Virtual memory, not important."],
      ["anon-rss","What it really used, about 1.5 GB."],
      ["Memory cgroup out of memory","If this text is there, only the limit of one group was reached."]
    ] },
    wrong: [
      ["Looking only in the log of the app","SIGKILL gives it no time to write anything. Look in `dmesg` or `journalctl -k`."],
      ["Only raising the limit","If there is a leak, it only takes longer."]
    ],
    ask: [
      ["A process disappears without a log. What do you suspect?","The OOM killer. I check `journalctl -k | grep -i \"killed process\"`. For a container I look for exit code 137 and `OOMKilled`. Then I find out if the limit is too small or if memory grows without end."],
      ["How do you find a memory leak?","I watch RSS over hours under the same load. If it only grows, it is a leak. Then the developers take a heap dump or use a profiler. Until it is fixed, a limit with automatic restart protects the other services."],
      ["How do you protect an important service from the OOM killer?","I set limits for the others with `MemoryMax=`, give the important one `OOMScoreAdjust=` with a negative value, and add an alert for low available memory. The best protection is enough memory and no leaks."],
      ["What is memory overcommit?","Linux promises programs more memory than it has, because most never use all of it. If they do, the OOM killer has to act. `vm.overcommit_memory=2` makes the kernel stricter."]
    ]
  },
  zombie: {
    how: [
      ["Why it exists","The kernel keeps the exit code until the parent reads it with `wait`. Every process is a zombie for a tiny moment."],
      ["When it is a problem","Each one uses a PID. The limit is in `/proc/sys/kernel/pid_max`. If they run out, no new process can start."]
    ],
    wrong: [
      ["Trying `kill -9` on the zombie","It is already dead. Only the parent can remove it."],
      ["Killing the parent without looking","It may be an important service. Plan a restart if there are only a few zombies."]
    ],
    ask: [
      ["How do you get rid of zombies?","I find the parent with `ps -o ppid= -p PID`. First I can send it SIGCHLD as a reminder. If that does not help, I restart the parent. Then process 1 adopts the zombies and collects them. The real fix is in the code of the parent."],
      ["Why do containers often have zombies?","The app runs as process 1 and does not know that it has to collect adopted children. I use a small init such as `tini`, or `docker run --init`."],
      ["Are ten zombies dangerous?","No. They use no CPU and no memory apart from an entry in the table. But I would watch the number. If it grows, the parent has a bug."]
    ]
  },
  boot: {
    how: [
      ["BIOS and UEFI","BIOS reads the first sector of the disk. UEFI reads a file from a small partition, `/boot/efi`, and can check signatures (Secure Boot)."],
      ["Why an initramfs","The kernel needs a driver to read the real disk, and the driver may be on that disk. The initramfs holds the needed drivers and unlocks LVM, RAID or encryption."],
      ["Targets","`multi-user.target` is a server without a desktop, `graphical.target` with one, `rescue.target` is for one admin. `systemctl get-default` shows yours."]
    ],
    wrong: [
      ["Making a full `/boot`","Old kernels pile up, and the next update breaks half way. `apt autoremove` cleans up."],
      ["Editing GRUB files and forgetting `update-grub`","Changes in `/etc/default/grub` need that command, or `grub2-mkconfig` on Red Hat."]
    ],
    ask: [
      ["Describe the boot process.","The firmware checks the hardware and finds the boot loader. GRUB loads the kernel and the initramfs. The kernel starts, uses the initramfs to reach the root disk, mounts it and starts process 1. systemd then brings up the services until the default target is reached and I can log in."],
      ["A server does not come back after a kernel update. What do you do?","I open the console. In the GRUB menu I choose the older kernel, which is still installed. When it runs, I check the space in `/boot` and the initramfs and install the update again. In the cloud I can read the console output, or attach the disk to another machine."],
      ["How do you reset a lost root password?","I need the console. In GRUB I edit the kernel line and add `init=/bin/bash`, then `mount -o remount,rw /` and `passwd`. On Red Hat I add `rd.break`. There the real system is under `/sysroot`, so I run `mount -o remount,rw /sysroot` and `chroot /sysroot` before `passwd`, and create `/.autorelabel` for SELinux. Then I restart. This is why physical and console access must be protected."],
      ["How do you find out why a boot takes long?","`systemd-analyze` shows the total, `blame` the slowest units, and `critical-chain` which ones really held up the others. A slow unit that nobody waits for does not matter."]
    ]
  },
  isolate: {
    how: [
      ["The namespaces","pid (processes), net (network), mnt (files), uts (host name), ipc, user, cgroup and time. A container is a normal process with its own set of these."],
      ["Limits","cgroups limit CPU, memory, disk use and the number of processes. Over the CPU limit it is slowed down, over the memory limit it is killed."],
      ["Image layers","overlayfs puts read-only layers on top of each other and adds one layer for writing. This is why many containers can share one image."]
    ],
    wrong: [
      ["Calling a container a small virtual machine","There is only one kernel. A hole in the kernel can affect all containers."],
      ["Running containers as root with `--privileged`","That switches off most of the walls."]
    ],
    ask: [
      ["What is a container, really?","A normal process that the kernel isolates. Namespaces limit what it can see, cgroups limit what it can use, and an image gives it its own files. On the host I can see it with `ps`."],
      ["What is the difference between a container and a virtual machine?","A virtual machine has its own kernel on simulated hardware. That is heavier but better separated. A container shares the kernel of the host, so it starts in less than a second and needs little, but the separation is weaker."],
      ["What happens when a container reaches its limits?","For memory, the kernel kills a process in it, and I see exit code 137. For CPU, it is only slowed down, which shows up as slow answers although the host has free CPU. I can see it in `cpu.stat` as throttled time."],
      ["How do you enter the network of a container without tools inside?","From the host with `nsenter -t PID -n ss -tlnp`. I use the tools of the host in the network namespace of the container. In Kubernetes there is `kubectl debug`."]
    ]
  },
  ufw: {
    how: [
      ["State","The firewall remembers open connections. So you allow the way in, and the answers go out by themselves. A stateless one, such as a network ACL in AWS, needs both directions."],
      ["Drop or reject","Drop says nothing, so the client waits until it times out. Reject answers at once, so the client sees \"refused\"."],
      ["Under ufw","It writes rules for `iptables` or `nftables`. Those are tables with chains: INPUT for this machine, OUTPUT from it, FORWARD for what passes through."]
    ],
    wrong: [
      ["Docker and ufw","Docker writes its own rules. A port published with `-p` can be open although ufw says no. Bind it to 127.0.0.1."],
      ["Testing the firewall from the server itself","Local traffic is not filtered. Test from outside."]
    ],
    ask: [
      ["How do you turn on a firewall on a remote server without locking yourself out?","I allow SSH first, then enable it, keep my session open and test a second login. For risky changes I set a job that switches the firewall off after five minutes, and cancel it when all is fine."],
      ["Port 443 is open in ufw but not reachable. What else can block it?","The app may not listen, or only on localhost. Then there are security groups and network ACLs in the cloud, or a company firewall. I check with `ss -tlnp` on the server, and with `tcpdump` if the packets arrive at all."],
      ["What does a good default look like?","Deny everything incoming, allow only what is needed, and limit admin ports and databases to known addresses. On important servers outgoing traffic is limited too."]
    ]
  },
  sshd: {
    how: [
      ["More settings that help","`AllowUsers` or `AllowGroups`, `MaxAuthTries 3`, `ClientAliveInterval` for dead sessions, and `X11Forwarding no`."],
      ["Files in a folder","Newer systems also read `/etc/ssh/sshd_config.d/*.conf`. For each setting the first value found wins. `sshd -T` shows what is really active."],
      ["Changing the port","It keeps simple robots away and makes logs quiet, but it is no real protection."]
    ],
    wrong: [
      ["Closing your session after the change","Keep it open and test a new login first."],
      ["Turning off passwords before your key works","Then only the console helps."]
    ],
    ask: [
      ["How do you secure SSH?","Keys only, no root login, only named groups, and not open to the whole internet but through a VPN, bastion or Systems Manager. `fail2ban` blocks repeated tries. For more safety a second factor, and for many servers short-lived certificates."],
      ["You changed the setting, but password login still works. Why?","The service was not reloaded, or a file in `sshd_config.d` sets it first. `sudo sshd -T | grep -i password` shows the active value."],
      ["What does fail2ban do?","It reads the logs, and after several failed logins from an address it blocks that address in the firewall for some time. It helps against robots, but keys instead of passwords help more."]
    ]
  },
  selinux: {
    how: [
      ["Two systems of rights","Normal rights are decided by the owner. SELinux rules are set by the system, and even root's services must obey them. This is called mandatory access control. AppArmor on Ubuntu does it by path."],
      ["Booleans","Switches for common cases: `setsebool -P httpd_can_network_connect on` lets a web server connect to other machines. A reverse proxy on Red Hat needs it."]
    ],
    out: { note: "A line from the audit log:", text: "avc: denied { read } for comm=\"nginx\" name=\"index.html\" scontext=...:httpd_t tcontext=...:user_home_t", rows: [
      ["denied { read }","What was refused."],
      ["comm","The program."],
      ["scontext","The label of the program, `httpd_t`."],
      ["tcontext","The label of the file. `user_home_t` does not fit."]
    ] },
    wrong: [
      ["`chcon` for a lasting fix","The next relabel takes it away. Use `semanage fcontext` and then `restorecon`."],
      ["`setenforce 0` and forgetting it","The guard is off and nobody knows. Use it only for a short test."]
    ],
    ask: [
      ["The rights are right, but access is denied on Red Hat. What do you do?","I check `getenforce` and look for \"denied\" with `ausearch -m avc -ts recent`. If it is a label, `restorecon` fixes it. If a service uses another folder or port, I tell SELinux with `semanage`. I do not turn it off."],
      ["You want nginx to serve files from `/data/www`. What does SELinux need?","The right label for that folder: `semanage fcontext -a -t httpd_sys_content_t \"/data/www(/.*)?\"` and then `restorecon -Rv /data/www`. For another port I use `semanage port`."],
      ["What is the difference between enforcing and permissive?","Enforcing blocks and logs. Permissive only logs, so I can see what would be blocked. I use it to test a new app, and it can be set for one service only with `semanage permissive`."]
    ]
  },
  ghost: {
    how: [
      ["Name and data","A file is a name in a folder that points to an inode. `rm` removes the name. The inode and its blocks stay while a process has it open."],
      ["Without a restart","You can empty the file through the process: `: > /proc/PID/fd/4` as root. The space is free at once and the service goes on."]
    ],
    out: { note: "A line from `lsof +L1`:", text: "COMMAND   PID USER  FD  TYPE  SIZE/OFF NLINK NAME\nshop-api 2298 shop  4w  REG 7945689600     0 /var/log/shop/debug.log (deleted)", rows: [
      ["4w","File descriptor 4, open for writing."],
      ["SIZE/OFF","The space you get back, here about 7.4 GiB."],
      ["NLINK 0","No name points to it any more."]
    ] },
    wrong: [
      ["Restarting the whole server","It helps, but one service would have been enough."],
      ["Deleting the log by hand each week","Set up logrotate."]
    ],
    ask: [
      ["`df` and `du` show different numbers. What are the reasons?","Deleted files that are still open are the most common. Others are files hidden under a mount point, space reserved for root, and `du` running without the rights to see everything."],
      ["A 50 GB log was deleted, but the space is not back and you may not restart. What do you do?","I find the process and the descriptor with `lsof +L1` and empty the file through `/proc/PID/fd/NUMBER`. Then the space is free without a restart."],
      ["Can you save a file that was deleted while a program has it open?","Yes. `cp /proc/PID/fd/NUMBER /tmp/saved`. It works only as long as the program runs, so I must not restart it first."]
    ]
  },
  inodes: {
    how: [
      ["Fixed at the start","ext4 creates the inodes with the filesystem, one for each 16 KB by default. You cannot add more later without making it bigger. XFS creates them when needed."],
      ["What fills them","Session files, mail queues, caches, small images, and many layers of container images."]
    ],
    wrong: [
      ["Looking only at `df -h`","The error text is the same. Always run `df -i` too."],
      ["`rm *` with a million files","\"Argument list too long\". Use `find -delete`."]
    ],
    ask: [
      ["\"No space left on device\", but 60 percent is free. What is it?","Probably no inodes are left. `df -i` confirms it. Then I count files per folder to find the place, delete old ones with `find -delete`, and set up a regular clean-up. It could also be a quota."],
      ["How do you delete five million files without slowing the server?","`ionice -c3 find DIR -type f -delete`, so that it gives way to others. If everything in it can go, I rename the folder, create a new one for the app and delete the old one in the background."],
      ["What does an inode contain?","Type, rights, owner, size, times, the number of names and where the data blocks are. Not the name. The name is in the folder, and that is why one file can have several names."]
    ]
  },
  nofile: {
    how: [
      ["Several limits","Soft limit, which a process may raise itself, up to the hard limit. Then the limit for the whole system, `fs.file-max`. `ulimit -n` shows the soft one of your shell."],
      ["Who reads which file","`/etc/security/limits.conf` is for logins through PAM. Services use `LimitNOFILE=` in the unit. Containers get theirs from the runtime."]
    ],
    wrong: [
      ["Checking the limit in your own shell","The service has another one. Read `/proc/PID/limits`."],
      ["Raising the limit when there is a leak","Look at the number over time first."]
    ],
    ask: [
      ["\"Too many open files\": how do you handle it?","I read `/proc/PID/limits` and count `/proc/PID/fd`. If the number is stable and the load is high, I raise the limit in the unit file and restart. If it grows all the time, it is a leak and must be fixed in the code."],
      ["How do you see what a process has open?","`lsof -p PID` or `ls -l /proc/PID/fd`. I group it by type: many sockets point to connections that are not closed, many files to handles that are not closed."],
      ["Which limit makes sense for nginx?","As a proxy it needs two descriptors for each visitor, one to the client and one to the app. So for 10,000 connections I plan more than 20,000, and set `worker_rlimit_nofile` or `LimitNOFILE` to fit `worker_connections`."]
    ]
  },
  fstab: {
    how: [
      ["Emergency and rescue","Emergency mode gives you a shell with the root disk read-only and almost nothing else. Rescue mode mounts the disks and starts a few basic services."],
      ["Why it waits","systemd waits 90 seconds for each disk. `nofail` lets the boot go on, and `x-systemd.device-timeout=10` makes the wait shorter."]
    ],
    wrong: [
      ["Restarting to test `fstab`","Use `findmnt --verify` and `mount -a` first."],
      ["Forgetting that the disk is read-only","In emergency mode run `mount -o remount,rw /` before you edit."]
    ],
    ask: [
      ["A server is stuck in emergency mode. What do you do?","I open the console and read `journalctl -xb` for what failed. Most often it is a line in `/etc/fstab`. I make the root disk writable, compare the UUIDs with `blkid`, correct or comment out the line, test with `mount -a` and restart."],
      ["It is a cloud server and you have no console. How do you repair it?","I stop it, detach its disk, attach that to a healthy server, mount it, correct `etc/fstab` on it, and put it back. A snapshot first keeps me safe."],
      ["How do you prevent it?","UUIDs and not device names, `nofail` for data disks, `mount -a` after each change, and changes through Ansible with a review. A test restart in a planned window also shows problems while people are ready."]
    ]
  },
  gateway: {
    how: [
      ["Read the error log first","\"connect() failed (111: Connection refused)\" means nothing listens. \"upstream timed out\" means the app is slow. \"upstream prematurely closed\" means the app crashed while answering."],
      ["Follow the chain","Browser, DNS, load balancer, nginx, app, database. Test each step from the one before it."]
    ],
    wrong: [
      ["Restarting nginx for a 502","nginx works. It is only the messenger."],
      ["Raising timeouts for a crash","A longer wait does not bring back a dead app."]
    ],
    ask: [
      ["You get a 502. What are your steps?","I read the error log of nginx to see where it sends the request and what happened. Then I test the app directly with `curl` on its port. If nothing answers, I check the service and its log. If it answers, I check that the address and port in nginx are right, and on Red Hat also SELinux."],
      ["What is the difference between 502, 503 and 504?","502: the proxy got no valid answer from the app. 503: the service says it is not available, for example overloaded or no healthy server behind the balancer. 504: the app was reached but took too long."],
      ["Users see a 502 for a few seconds at every deployment. Why?","The old app stops before the new one is ready. I start the new one first, wait until its health check is good, then switch the traffic and let the old one finish its requests. In Kubernetes this needs a readiness probe and a graceful shutdown."]
    ]
  },
  procs: {
    how: [
      ["Where `ps` gets its facts","The kernel keeps a folder in `/proc` for every process, named after its PID. `ps` reads those folders once and prints them. So `ps` is a photo of one moment, while `top` takes a new photo every few seconds."],
      ["What a process has","A PID, a parent (PPID), an owner, its own memory, a list of open files and a state. The owner matters: a process may only touch what that user may touch, and you may only stop your own processes unless you are root."],
      ["Process and thread","A process has its own memory. Threads live inside one process and share its memory, so they are cheaper to start, but one bad thread can crash the whole process. `ps aux` shows one line per process. `ps -eLf` shows the threads too, and so does `top -H`."],
      ["Why most processes sleep","A web server with no visitors has nothing to do, so it waits. The kernel gives it no CPU until something arrives. Seeing `S` on almost every line is healthy."]
    ],
    out: { note: "A real server prints more columns than this game does. These two lines are from `ps aux`:", text: "USER   PID %CPU %MEM    VSZ   RSS TTY   STAT START   TIME COMMAND\nroot     1  0.0  0.4 168140 11320 ?     Ss   Dec12   0:09 /sbin/init\nyou   2310 94.2 12.0 512400 98304 pts/0 R+   09:14  41:07 python3 count_stars.py", rows: [
      ["%CPU","CPU time divided by how long the process has lived. It is an average, not this second. Use `top` for now. With several CPUs it can go above 100."],
      ["%MEM","Its share of the physical memory, worked out from RSS."],
      ["VSZ","Virtual size in KB: all the memory it has asked for or mapped. Often huge, and rarely a problem."],
      ["RSS","Resident size in KB: what is really in memory now. This is the number to watch. Shared libraries are counted in every process, so the sum of all RSS is too high."],
      ["TTY","The terminal it belongs to. `?` means none, which is normal for services."],
      ["STAT","First letter: `R` running or ready to run, `S` sleeping, `D` waiting for disk or network storage and not killable for now, `T` stopped, `Z` zombie. Extra signs: `s` leads a session, `+` is in the foreground, `l` has several threads, `N` has low priority."],
      ["TIME","CPU time used in total, not how long it has been running. Here it is 41 minutes."],
      ["[name]","A command in square brackets, such as `[kworker/0:1]`, is usually a kernel thread. Leave those alone."]
    ] },
    wrong: [
      ["`ps aux | grep python` also finds itself","On a real server the `grep` command has the word python in it, so it shows up in the list. Scripts that count lines this way are off by one. Use `pgrep -af python` instead."],
      ["Killing the wrong PID","PIDs are used again after a process ends. Look the number up right before you use it, and never take it from an old note."],
      ["Killing something that systemd looks after","With `Restart=always` it comes straight back with a new PID. Use `systemctl stop` for services."],
      ["Starting with `kill -9`","The program cannot save its data or remove its lock files. Send a normal `kill` first, wait a few seconds, then use force."]
    ],
    ask: [
      ["What is the difference between `ps` and `top`?","`ps` shows a snapshot of one moment, so it is good for scripts and for finding a PID. `top` keeps refreshing and sorts by CPU, so I use it when I want to see what is busy right now. One detail: the CPU number in `ps` is an average over the life of the process, so a program that went wild a minute ago can look calm in `ps` and busy in `top`."],
      ["A process uses 100% CPU. What do you do?","First I find it with `top` and note the PID, the owner and the command. Then I ask whether that is expected, because a backup or a build may be allowed to do it. If not, I look at its log and at what changed recently, and I check its threads with `top -H -p PID`. If I need to know which code is busy, I use `perf top -p PID`. If it hurts users, I restart the service properly, but I save the evidence first so that we can find the cause."],
      ["How do you find out which process started another one?","I look at the parent PID. `ps -ef` has a PPID column, and `pstree -p` draws the whole tree. `ps -o ppid= -p PID` prints only the parent. If the parent is 1, it was either started by systemd or its real parent has ended. On systemd machines `systemctl status PID` also tells me which service it belongs to."],
      ["You run `kill` and the process is still there. Why?","Plain `kill` sends SIGTERM, and a program may catch it. It may be busy cleaning up, or it may ignore the signal. So I wait a few seconds, then use `kill -9`. If even that does not work, I check the state. In `D` it is waiting inside the kernel, usually for a disk or a network share, and often cannot react, so I look for a storage problem. In `Z` it is already dead and its parent has to collect it."],
      ["What do `VSZ` and `RSS` mean, and which one do you watch?","`VSZ` is all the address space the process has mapped, also parts it never used. `RSS` is what is in physical memory now, so I watch that one. If it grows for hours and never goes down under the same load, I suspect a memory leak. `RSS` counts shared libraries in each process, so for an exact number I look at `Pss` in `/proc/PID/smaps_rollup`."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
