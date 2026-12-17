/* Linux Architecture: how the system is built. Placed right after Files and Directories. */
(function (root) {
'use strict';
const LQ = root.LQ, { archFs } = LQ, { ran, home, me } = root.LQ2, setup = s => archFs(s);
root.LQ2.arch = { part: 'Linux from zero', topic: 'Architecture', name: 'Linux Architecture', about: 'How Linux is built: hardware, kernel, system calls, shell and programs.', levels: [
  { id: 'arch1', name: 'The layers of Linux', view: 'arch', setup, intro: [
    ['Built in layers', 'Think of a restaurant. The kitchen is the hardware: CPU, memory, disk. Guests may not walk into the kitchen. The waiter takes the order, brings it to the kitchen and comes back with the food. In Linux the waiter is the kernel.'],
    ['From bottom to top', 'Hardware is at the bottom. Above it is the kernel, which controls the hardware. Above that are libraries, the shell and your programs. You are at the top.'],
    ['Linux is only the kernel', 'Strictly speaking, the name Linux means just the kernel. Ubuntu or Red Hat is the kernel plus a shell, tools and a package manager. That whole package is called a distribution.'],
    ['Watch the picture', 'The picture shows the layers. After each command, the orange parts show which way it went.']],
    steps: [
      ['Start at the bottom. Ask about the CPU.', 'lscpu', 'lscpu', ran(/^lscpu/), '`x86_64` is the kind of CPU. Cloud servers with ARM chips say `aarch64`. Programs are built for one kind.'],
      ['One layer up: ask for the version of the kernel.', 'uname -r', 'uname -r', ran(/^uname\s+-\w*[ra]/), '6.8 is the kernel version. Companies check this number when a security hole is found.'],
      ['Ask which distribution is built around it.', 'cat /etc/os-release', 'cat /etc/os-release', (s, l) => /Ubuntu/.test(l.out), 'The kernel is Linux, the distribution is Ubuntu.'],
      ['Ask which shell you are using.', 'echo $SHELL', 'echo $SHELL', (s, l) => /SHELL/.test(l.cmd) && /bash/.test(l.out), 'The shell is an ordinary program. You could replace it and Linux would not mind.'],
      ['Is `cd` a program, or part of the shell? And `ls`?', 'type cd ls', 'type cd ls', (s, l) => /^type/.test(l.cmd) && /cd is a shell builtin/.test(l.out) && /ls is/.test(l.out), '`cd` is built into bash. `ls` is a separate program in `/usr/bin` that bash starts for you.']],
    qa: ['Explain the architecture of Linux.', 'Hardware at the bottom. The kernel controls it and manages processes, memory, filesystems, network and drivers. Programs, libraries and the shell run above it in user space and ask the kernel for things through system calls.'] },
  { id: 'arch2', name: 'Kernel and system calls', view: 'arch', setup: s => { archFs(s); home(s, { 'hello.txt': me('hi there\n') }); }, intro: [
    ['Two worlds', 'Kernel space is where the kernel works, with full power over the machine. User space is where all programs run, with almost no power. If a program crashes in user space, the rest goes on. If the kernel crashes, everything stops. That is called a kernel panic.'],
    ['The only door', 'A program cannot read the disk by itself. It has to ask the kernel: "please open this file". Such a request is called a system call, or syscall. `open`, `read`, `write`, `fork` and `exec` are the famous ones.'],
    ['Libraries help', 'Programs rarely make system calls by hand. They use a library called libc, which contains ready-made code for it.'],
    ['The five jobs of the kernel', 'It shares out the CPU between processes. It shares out memory. It manages files. It handles the network. It talks to devices through drivers.']],
    steps: [
      ['Read `hello.txt` the normal way.', 'cat hello.txt', 'cat hello.txt', (s, l) => /^cat/.test(l.cmd) && /hi there/.test(l.out), 'It looks simple. Now see what really happened.'],
      ['Run the same thing with `strace` in front. It shows each system call.', 'strace cat hello.txt', 'strace cat hello.txt', (s, l) => /^strace\s+cat/.test(l.cmd) && /openat.*hello\.txt/.test(l.err), '`execve` starts the program. `openat` opens the file, `read` reads it, and `write(1` prints to the screen. Number 1 is the normal output.'],
      ['Do it with a file that does not exist: `nofile.txt`.', 'strace cat nofile.txt', 'strace cat nofile.txt', (s, l) => /strace/.test(l.cmd) && /ENOENT/.test(l.err), 'The kernel answered `ENOENT`, which means: no such entry. `cat` turned that into a sentence for humans.'],
      ['See which libraries `ls` needs.', 'ldd /bin/ls', 'ldd /bin/ls', (s, l) => /^ldd/.test(l.cmd) && /libc/.test(l.out), 'Almost every program needs `libc`. Because they share it, programs stay small.'],
      ['The kernel can load drivers while it runs. List the loaded modules.', 'lsmod', 'lsmod', ran(/^lsmod/), 'Linux is a monolithic kernel: all its parts run together in kernel space. But it can add and remove pieces, called modules, without a restart.']],
    qa: ['What is a system call?', 'A request from a program to the kernel, for example to open a file, send data or start a process. The CPU switches from user mode to kernel mode, the kernel does the work, and returns the result. strace shows them.'] },
  { id: 'arch3', name: 'The folder structure (FHS)', view: 'tree', viewRoot: '/', setup, intro: [
    ['Every folder has a job', 'All distributions put things in the same places. The rule is called FHS, the Filesystem Hierarchy Standard. Learn it once and you find your way on any Linux server.'],
    ['Settings and data', '`/etc` holds settings. `/var` holds things that grow: logs, mail, databases. `/home` holds the files of people. `/root` is the home of the user root. `/tmp` is for temporary files.'],
    ['Programs', '`/bin` and `/usr/bin` hold programs. `/sbin` holds programs for admins. `/lib` holds libraries. `/opt` holds extra software. `/boot` holds the kernel itself.'],
    ['Not real files', '`/proc`, `/sys` and `/dev` do not exist on the disk. The kernel makes them up in memory, so that you can look inside it and reach devices as if they were files.']],
    steps: [
      ['List everything directly under `/`.', 'ls /', 'ls /', (s, l) => /^ls/.test(l.cmd) && /proc/.test(l.out) && /etc/.test(l.out), 'About twenty folders, and the same ones on almost every server.'],
      ['Find the kernel. It is a file in `/boot`.', 'ls -lh /boot', 'ls -lh /boot', (s, l) => /vmlinuz/.test(l.out), 'The whole kernel is one file of about 14 MB.'],
      ['Where would the settings for names and addresses be? Print the file `hosts` from the settings folder.', 'cat /etc/hosts', 'cat /etc/hosts', (s, l) => /\/etc\/hosts/.test(l.cmd) && l.code === 0, 'Settings are in `/etc`. In Linux they are nearly always plain text.'],
      ['Where do logs live? List that folder.', 'ls /var/log', 'ls /var/log', (s, l) => /syslog/.test(l.out) && l.code === 0, '`/var` is for data that changes and grows. If a disk fills up, look here first.'],
      ['Ask the kernel directly about memory. Read `/proc/meminfo`.', 'cat /proc/meminfo', 'cat /proc/meminfo', (s, l) => /MemTotal/.test(l.out), 'This file is made at the moment you read it. `free` and `top` get their numbers from here.']],
    qa: ['What are /proc and /sys, and why do they have no size on disk?', 'They are virtual filesystems that the kernel creates in memory. /proc shows processes and kernel data such as meminfo and cpuinfo. /sys shows devices and lets you change some settings.'] },
  { id: 'arch4', name: 'Everything is a file', view: 'arch', setup, intro: [
    ['One simple idea', 'In Linux, a disk looks like a file. So does a keyboard, a terminal, and even information about a process. Because of this, the same small tools work on everything.'],
    ['File types', 'The first letter in `ls -l` tells you the type. `-` is a normal file. `d` is a directory, the technical word for a folder. `l` is a link. `b` is a block device such as a disk. `c` is a character device such as a terminal. There are also `s` for sockets and `p` for pipes.'],
    ['Useful strange files', '`/dev/null` swallows everything. `/dev/zero` gives endless zeros. `/dev/urandom` gives random data.']],
    steps: [
      ['List the devices with details.', 'ls -l /dev', 'ls -l /dev', (s, l) => /^b.*sda/m.test(l.out) && /^c.*null/m.test(l.out), '`sda` starts with `b`: it is a disk and works in blocks. `tty` starts with `c`: it works one character at a time.'],
      ['Send the word `hello` into `/dev/null`.', 'echo hello > /dev/null', 'echo hello > /dev/null', (s, l) => />\s*\/dev\/null/.test(l.cmd) && l.code === 0 && !l.out, 'Gone forever. Scripts use this to stay quiet.'],
      ['Read the CPU facts from a file: `/proc/cpuinfo`.', 'cat /proc/cpuinfo', 'cat /proc/cpuinfo', (s, l) => /model name/.test(l.out) && /proc\/cpuinfo/.test(l.cmd), 'Even the CPU can be read like a text file.'],
      ['Count the CPUs with the tool you know: count the lines with `processor`.', 'grep -c processor /proc/cpuinfo', 'grep -c processor /proc/cpuinfo', (s, l) => /cpuinfo/.test(l.cmd) && /^2\s*$/.test(l.out.trim()), '`grep` finds lines with a word and `-c` counts them. You will learn it properly in the next section.']],
    qa: ['What types of files are there in Linux?', 'Regular files (-), directories (d), symbolic links (l), block devices (b), character devices (c), sockets (s) and named pipes (p). The first letter of ls -l shows the type.'] },
  { id: 'arch5', name: 'How a program starts', view: 'arch', setup, intro: [
    ['Program and process', 'A program is a file on the disk. When it runs, it becomes a process: it has a number (PID), some memory and an owner. You can run the same program ten times and get ten processes.'],
    ['Copy, then change', 'When you type `ls`, bash asks the kernel to make a copy of bash. That is called `fork`. The copy then replaces itself with `ls`. That is called `exec`. When `ls` is done, bash is told and shows the prompt again.'],
    ['A family tree', 'So every process has a parent. At the top is process number 1, systemd, which the kernel starts at boot. If a parent ends, systemd adopts its children.'],
    ['Sharing the CPU', 'Two CPUs can only do two things at a time, yet hundreds of processes run. The scheduler in the kernel gives each a tiny slice of time and switches so fast that you do not notice.']],
    steps: [
      ['Show all processes as a tree.', 'pstree', 'pstree', (s, l) => /^pstree/.test(l.cmd) && /bash/.test(l.out), '`systemd` is the root. Below `sshd` is your `bash`, and below that the command you just ran.'],
      ['Show the tree again, with the process numbers.', 'pstree -p', 'pstree -p', (s, l) => /\(1\)/.test(l.out) && /pstree/.test(l.cmd), 'PID 1 is at the top.'],
      ['Ask the kernel about process 1. Read `/proc/1/status`.', 'cat /proc/1/status', 'cat /proc/1/status', (s, l) => /PPid:\s*0/.test(l.out), 'Its parent has the number 0, the kernel itself. Every process has a folder like this in `/proc`.'],
      ['Watch a program being started: trace `ls`.', 'strace ls', 'strace ls', (s, l) => /^strace\s+ls/.test(l.cmd) && /execve/.test(l.err), 'The first line is `execve`: the moment the copy of bash becomes `ls`.']],
    qa: ['What happens when you type ls and press Enter?', 'The shell reads the line, expands variables and wildcards, finds ls through PATH, and calls fork to make a child. The child calls exec to become ls, which asks the kernel for the folder contents and writes them out. The shell waits, takes the exit code, and shows the prompt.'] }
] };
/* a short look at the big picture, before the very first command */
root.LQ2.archIntro = { id: 'bigpicture', name: 'What is Linux made of?', view: 'arch', intro: [
    ['What is Linux?', 'Linux is an operating system, like Windows or macOS. It runs most of the servers behind websites and apps. Servers usually have no mouse and no desktop, so people control them by typing.'],
    ['The parts', 'Look at the picture. At the bottom is the hardware: the CPU that calculates, the memory, the disk and the network card. At the top are you and your programs.'],
    ['The kernel is in the middle', 'Programs may not touch the hardware themselves. They ask the kernel, and the kernel does it for them. It is the boss of the machine, and the kernel is what the name Linux really means.'],
    ['The shell listens to you', 'You type a command. The shell reads it and starts the right program. The program asks the kernel, the kernel uses the hardware, and the answer comes back to your screen.'],
    ['You do not need to remember this yet', 'This is only the map. You will meet each part again in the section Linux Architecture. Now try one command and watch the picture.']],
    steps: [
      ['The dark box is the terminal. Click in it, type `uname` and press Enter. It asks: which kernel is this?', 'Type exactly: uname', 'uname', (s, l) => /^uname(\s|$)/.test(l.cmd) && /Linux/.test(l.out), 'It answered `Linux`. The orange parts in the picture show the way your command took: through the shell to the kernel, and back.']],
    qa: ['What is Linux?', 'A free, open source operating system kernel, started by Linus Torvalds in 1991. Together with a shell, tools and a package manager it becomes a distribution such as Ubuntu or Red Hat. Most servers and cloud machines run it.'] };
root.LQ2.archQ = [['Architecture', 1, ...root.LQ2.archIntro.qa],
  ['Architecture', 1, 'What are the main components of Linux?', 'The kernel, the shell, system libraries such as libc, system tools, and the applications. The kernel sits between the hardware and everything else.'],
  ['Architecture', 1, 'What are the main jobs of the kernel?', 'Process scheduling, memory management, filesystems, networking, and talking to devices through drivers. It also enforces permissions.'],
  ['Architecture', 2, 'What is the difference between user mode and kernel mode?', 'They are privilege levels of the CPU. In kernel mode code may do anything with the hardware. In user mode it may not, and has to use system calls. This protects the system from faulty programs.'],
  ['Architecture', 2, 'What is the difference between a monolithic kernel and a microkernel?', 'In a monolithic kernel such as Linux, drivers and filesystems run inside kernel space, which is fast. A microkernel keeps only the basics there and runs the rest as separate processes, which is safer but slower. Linux adds flexibility with loadable modules.'],
  ['Architecture', 2, 'What is virtual memory?', 'Each process sees its own private range of addresses. The kernel and the CPU map them to real memory in pages, usually 4 KB. This isolates processes and lets unused pages move to swap.'],
  ['Architecture', 3, 'What is a page fault?', 'A process touches a page that is not in memory at that moment. The kernel loads or creates it and lets the process go on. Minor faults need no disk, major faults do and are slow. An access that is not allowed ends in a segmentation fault.'],
  ['Architecture', 3, 'What is a context switch?', 'The kernel stops one process, saves its state, and loads another. It costs a little time, so very many switches per second reduce performance. vmstat shows them in the cs column.'],
  ['Architecture', 2, 'What is the VFS?', 'The virtual filesystem layer. It gives programs the same open, read and write for ext4, XFS, NFS and /proc, so they do not need to know which one is below.'],
  ['Architecture', 3, 'What is an interrupt?', 'A signal from hardware, for example that a network packet has arrived. The CPU pauses, the kernel handles it, and then the work goes on. /proc/interrupts counts them.'],
  ['Architecture', 2, 'What is a kernel panic?', 'The kernel met an error it cannot recover from and stops the machine. Causes are faulty hardware, a bad driver or a missing root disk. Look at the console, the logs of the last boot and kdump.'],
  ['Architecture', 2, 'What is initramfs for?', 'A small temporary filesystem loaded with the kernel. It has the drivers needed to reach the real root disk, for example LVM, RAID or encryption, and then hands over.'],
  ['Architecture', 2, 'How can processes talk to each other?', 'Through pipes, named pipes, sockets, shared memory, message queues and signals. Together this is called IPC, inter-process communication.']
];
})(typeof window !== 'undefined' ? window : globalThis);
