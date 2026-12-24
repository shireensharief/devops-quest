(function (root) {
'use strict';
const { D, F, own, M, G, DAY } = root.LQ;
const me = (x, o) => F(x, { o: 'you', g: 'you', ...o }), dir = (c, o) => own(D(c, o));
const home = (s, c) => Object.assign(s.root.c.home.c.you.c, c);
const is = (s, p, t) => { const n = s.node(p); return !!n && (!t || n.t === t); };
const txt = (s, p) => (s.node(p) || {}).x || '';
const ran = re => (s, l) => re.test(l.cmd) && l.code === 0;
const mode = (s, p) => (s.node(p) || {}).m;
const Z = [];
const zone = (name, about, levels) => Z.push({ name, about, levels });
// step: [task, hint, solution, check, what just happened, text to type in the editor (tests only)]

const people = 'ana,london,34\nbilal,chennai,29\nchen,berlin,41\ndiya,chennai,25\nerik,berlin,38\n';
const applog = () => { const L = []; for (let i = 1; i <= 40; i++) L.push('09:' + String(i).padStart(2, '0') + ' ' + (i % 9 === 0 ? 'ERROR payment failed for order ' + (500 + i) : i % 7 === 0 ? 'WARN slow response 2.' + i + 's' : 'INFO request ok')); return L.join('\n') + '\n'; };
const access = '10.0.0.5 GET /home 200\n10.0.0.9 GET /login 500\n10.0.0.5 GET /cart 200\n10.0.0.7 GET /home 200\n10.0.0.5 GET /pay 500\n10.0.0.9 GET /login 500\n10.0.0.5 GET /home 200\n10.0.0.7 GET /cart 404\n';

zone('Linux Basics', 'Commands, the terminal and moving between folders.', [
  { id: 'hello', name: 'First commands', view: 'tree', intro: [
    ['What is this black box?', 'It is a terminal. You type a command, press Enter, and the computer replies with text. The program reading your commands is called the shell. The most common one is called `bash`.'],
    ['Reading the prompt', '`you@iceberg:~$` means: user `you`, on a machine called `iceberg`, standing in `~`, which is short for your home folder. The `$` means it is ready for you to type.']],
    steps: [
      ['Make the computer talk. Type `echo hello` and press Enter.', 'Type exactly: echo hello', 'echo hello', ran(/^echo\s+\S/), '`echo` is the command. `hello` is its argument: the thing you give it to work on.'],
      ['Ask the computer who you are with `whoami`.', 'It is one word, no spaces: whoami', 'whoami', ran(/^whoami$/), 'Every command runs as some user. Later this decides what you are allowed to touch.'],
      ['Ask where you are standing with `pwd`.', 'pwd is short for print working directory.', 'pwd', ran(/^pwd$/), '`/home/you` is a path. Directory is simply the Linux word for folder.']],
    qa: ['What is a shell?', 'A program that reads the commands you type, asks the system to run them, and shows the result. Bash is the most common one on Linux servers.'] },
  { id: 'look', name: 'List files (ls)', view: 'tree', setup: s => home(s, { Documents: dir({ 'plan.txt': me('cross the ice\n') }), Photos: dir({ 'seal.jpg': me('jpg', { size: 2.1 * M }) }), 'notes.txt': me('buy fish\n'), '.secret': me('the map is under the igloo\n') }), intro: [
    ['Seeing what is here', '`ls` lists what is inside the folder you are standing in. The picture beside the terminal shows the same folders, with the penguin standing where you are.'],
    ['Options change behaviour', 'Most commands accept options that start with a dash. `ls -l` gives a long, detailed list. `ls -a` shows all files, including hidden ones. A file is hidden when its name starts with a dot.']],
    steps: [
      ['List what is in this folder.', 'Two letters: ls', 'ls', ran(/^ls$/), 'Blue names are folders. White names are files.'],
      ['Now list it with details.', 'Add the option for long: ls -l', 'ls -l', ran(/^ls\s+-\w*l/), 'Each line shows permissions, owner, size, date and name. A line that starts with `d` is a directory.'],
      ['There is a hidden file here. Reveal it.', 'The option is a, for all: ls -a', 'ls -a', ran(/^ls\s+-\w*a/), '`.` means this folder and `..` means the folder above. You can join options too: `ls -la`.']],
    qa: ['How do you list hidden files?', 'ls -a. Hidden files are only files whose names start with a dot. They are often settings, such as .bashrc.'] },
  { id: 'walk', name: 'Change directory (cd)', view: 'tree', viewRoot: '/', setup: s => home(s, { Documents: dir({ maps: dir({ 'north.txt': me('go north\n') }) }) }), intro: [
    ['One big tree', 'Linux has a single tree of folders, and it starts at `/`, called the root. There is no C: drive. Settings live in `/etc`, logs in `/var/log`, and people in `/home`.'],
    ['Two ways to give directions', 'An absolute path starts with `/` and works from anywhere, like a full postal address: `/var/log`. A relative path starts from where you stand, like "next door": `Documents/maps`.'],
    ['Shortcuts', '`..` is one folder up. `~` is your home. Press Tab while typing a name and the shell finishes it for you. Press the up arrow to bring back your last command.']],
    steps: [
      ['Walk into `Documents`. Use `cd`, which means change directory.', 'cd Documents (capital D matters)', 'cd Documents', s => s.cwd === '/home/you/Documents', 'No message means it worked. Linux is usually quiet when things go well. Watch the prompt and the penguin.'],
      ['Go one folder up.', 'Two dots mean up: cd ..', 'cd ..', s => s.cwd === '/home/you', 'You are home again.'],
      ['Jump straight to `/var/log` using its absolute path.', 'cd /var/log', 'cd /var/log', s => s.cwd === '/var/log', 'This is where Linux keeps its logs. You will come here often.'],
      ['Return home from here in one jump.', 'cd ~ works, and so does cd alone.', 'cd ~', s => s.cwd === '/home/you', '`cd -` is handy too: it takes you back to the previous folder.']],
    qa: ['What is the difference between an absolute and a relative path?', 'An absolute path starts with / and means the same thing from anywhere. A relative path is read from your current folder.'] },
  { id: 'helpme', name: 'Help and man pages', view: 'tree', setup: s => home(s, { 'notes.txt': me('buy fish\n') }), intro: [
    ['Nobody remembers everything', 'Experienced engineers look up options every day. What matters is knowing how to look them up quickly.'],
    ['The manual is built in', '`man ls` opens the manual for `ls`. On a real machine you scroll with the arrow keys and press `q` to leave. Most commands also answer to `--help`, which is shorter.']],
    steps: [
      ['Open the manual for `ls`.', 'man, then the command name', 'man ls', ran(/^man\s+ls$/), 'Remember `q` to quit. Everyone gets stuck in there once.'],
      ['Get the short help for `mkdir` with `--help`.', 'mkdir --help', 'mkdir --help', ran(/^mkdir\s+--help$/), 'Now you know what `mkdir` does before ever using it.'],
      ['Find out where the program `ls` is stored, using `which`.', 'which ls', 'which ls', ran(/^which\s+ls$/), 'Commands are mostly just files. The shell searches a list of folders called PATH to find them.'],
      ['See everything you have typed so far with `history`.', 'One word: history', 'history', ran(/^history$/), 'On a real machine Ctrl+R searches through this list. It saves a lot of typing.']],
    qa: ['How do you find out what an unknown command does?', 'man command for the full manual, command --help for a summary, and which command to see which file would run.'] }
]);

zone('Files and Directories', 'Create, read, copy, move and delete.', [
  { id: 'make', name: 'Create files and folders', view: 'tree', intro: [
    ['Making folders and files', '`mkdir camp` makes a folder. `touch list.txt` makes an empty file. Avoid spaces in names, because the shell uses spaces to separate words.'],
    ['Several levels at once', '`mkdir a/b/c` fails if `a/b` does not exist yet. Add `-p` and Linux builds the missing parents too.']],
    steps: [
      ['Make a folder called `camp`.', 'mkdir camp', 'mkdir camp', s => is(s, '~/camp', 'd'), 'It appeared on the map.'],
      ['Create an empty file called `list.txt` inside `camp`.', 'touch camp/list.txt, or cd into camp first', 'touch camp/list.txt', s => is(s, '~/camp/list.txt', 'f'), 'You did not have to walk there. You can give a path to almost any command.'],
      ['In your home folder, build `trip/day1/food` with a single command.', 'mkdir needs the -p option here', 'cd ~; mkdir -p trip/day1/food', s => is(s, '~/trip/day1/food', 'd'), '`-p` also stays quiet if the folder already exists, so scripts use it a lot.']],
    qa: ['What does mkdir -p do?', 'It creates any missing parent folders, and it does not complain if the folder already exists.'] },
  { id: 'write', name: 'Read and write files', view: 'tree', setup: s => home(s, { 'letter.txt': me('Dear traveller,\nthe ice is thick today.\n') }), intro: [
    ['Reading', '`cat file` prints a whole file. For long files use `less`, which shows one page at a time.'],
    ['Sending output into a file', '`>` takes whatever a command prints and puts it in a file. It replaces what was there. `>>` adds to the end and keeps the old text. Mixing these up has cost people real data.']],
    steps: [
      ['Read `letter.txt`.', 'cat letter.txt', 'cat letter.txt', ran(/^(cat|less)\s+(\S*\/)?letter\.txt$/), '`cat` is short for concatenate, because it can join several files.'],
      ['Write the word `fish` into a new file `food.txt` using `echo` and `>`.', 'echo fish > food.txt', 'echo fish > food.txt', s => /^fish\n$/.test(txt(s, '~/food.txt')), 'Nothing showed on screen because the output went into the file instead.'],
      ['Add `bread` on a new line without losing `fish`.', 'Two arrows add to the end: echo bread >> food.txt', 'echo bread >> food.txt', s => /fish[\s\S]*bread/.test(txt(s, '~/food.txt')), 'One arrow would have wiped out the fish.'],
      ['Check the result.', 'cat food.txt', 'cat food.txt', (s, l) => /cat/.test(l.cmd) && /fish\nbread/.test(l.out), 'Always check what you wrote.']],
    qa: ['What is the difference between > and >>?', '> overwrites the file. >> appends to the end of it. Both create the file if it does not exist.'] },
  { id: 'copy', name: 'Copy and move (cp, mv)', view: 'tree', setup: s => home(s, { 'config.txt': me('port=80\n'), 'repotr.txt': me('all good\n'), site: dir({ 'index.html': me('<h1>hi</h1>\n') }), archive: dir({}) }), intro: [
    ['Copy', '`cp old new` makes a second copy. To copy a folder with everything in it, add `-r`, for recursive.'],
    ['Move and rename are the same thing', '`mv old new` renames. If the second name is an existing folder, the file moves into it.']],
    steps: [
      ['Back up `config.txt` as `config.bak`.', 'cp config.txt config.bak', 'cp config.txt config.bak', s => is(s, '~/config.txt') && is(s, '~/config.bak'), 'Make this a habit before editing any config file on a server.'],
      ['`repotr.txt` has a typo. Rename it to `report.txt`.', 'mv repotr.txt report.txt', 'mv repotr.txt report.txt', s => is(s, '~/report.txt') && !is(s, '~/repotr.txt'), 'There is no rename command to learn. `mv` does it.'],
      ['Move `report.txt` into the `archive` folder.', 'mv report.txt archive/', 'mv report.txt archive/', s => is(s, '~/archive/report.txt'), 'The slash at the end is optional, but it makes your intention clear.'],
      ['Copy the whole `site` folder to `site-backup`.', 'Folders need -r: cp -r site site-backup', 'cp -r site site-backup', s => is(s, '~/site-backup/index.html') && is(s, '~/site'), 'Without `-r`, cp refuses to copy folders.']],
    qa: ['How do you rename a file in Linux?', 'With mv oldname newname. Moving and renaming are the same operation.'] },
  { id: 'remove', name: 'Delete files (rm)', view: 'tree', setup: s => home(s, { 'old.txt': me('x\n'), empty: dir({}), 'cache': dir({ 'a.tmp': me('1'), 'b.tmp': me('2') }), 'x1.tmp': me(''), 'x2.tmp': me(''), 'keep.txt': me('important\n') }), intro: [
    ['There is no bin', '`rm file` deletes at once. There is no recycle bin and no undo. Read the line again before you press Enter.'],
    ['Wildcards', '`*` matches any characters, so `*.tmp` means every file that ends in .tmp. Run `ls *.tmp` first to see what would be hit.'],
    ['The famous dangerous one', '`rm -rf` deletes folders without asking any questions. With a wrong path it can wipe a server. Interviewers like asking how you protect yourself: check with `pwd` and `ls` first, and keep backups.']],
    steps: [
      ['Delete `old.txt`.', 'rm old.txt', 'rm old.txt', s => !is(s, '~/old.txt'), 'Gone for good.'],
      ['Delete both `.tmp` files in this folder with one command. Keep `keep.txt`.', 'Use the star: rm *.tmp', 'rm *.tmp', s => !is(s, '~/x1.tmp') && !is(s, '~/x2.tmp') && is(s, '~/keep.txt'), 'The shell turned `*.tmp` into the two file names before `rm` even started.'],
      ['Remove the folder `cache` and everything in it.', 'rm needs -r for folders: rm -r cache', 'rm -r cache', s => !is(s, '~/cache') && is(s, '~/keep.txt'), 'For an empty folder, `rmdir` is safer, because it refuses if something is inside.'],
      ['Remove the folder `empty` the safe way.', 'rmdir empty', 'rmdir empty', s => !is(s, '~/empty'), 'Good habit.']],
    qa: ['What does rm -rf do and why is it risky?', '-r goes through folders, -f skips all questions. Together they delete everything under a path with no undo, so a wrong path or an empty variable in a script can be a disaster.'] }
]);

zone('Searching and Pipes', 'Logs, grep, pipelines and find.', [
  { id: 'peek', name: 'View logs (head, tail)', view: 'tree', setup: s => home(s, { 'app.log': me(applog()) }), intro: [
    ['Logs are diaries', 'Programs write down what they do in log files. These can have millions of lines, so you almost never `cat` them.'],
    ['Top, bottom and size', '`head` shows the first 10 lines, `tail` the last 10. Add `-n 3` to choose how many. `wc -l` counts lines. `tail -f` keeps watching as new lines arrive.']],
    steps: [
      ['Count the lines in `app.log`.', 'wc -l app.log', 'wc -l app.log', ran(/wc\s+-l.*app\.log/), '40 lines. A busy server writes that in a blink.'],
      ['Show only the first 3 lines.', 'head -n 3 app.log', 'head -n 3 app.log', (s, l) => /^head/.test(l.cmd) && l.out.split('\n').length === 4, 'Useful for seeing what a file looks like.'],
      ['Show the last 5 lines.', 'tail -n 5 app.log', 'tail -n 5 app.log', (s, l) => /^tail/.test(l.cmd) && l.out.split('\n').length === 6, 'The newest lines are at the bottom, so `tail` is where most investigations start.']],
    qa: ['How do you watch a log file live?', 'tail -f /path/to/log. For a systemd service, journalctl -u name -f does the same.'] },
  { id: 'grep', name: 'Search text (grep)', view: 'tree', setup: s => home(s, { 'app.log': me(applog()), conf: dir({ 'db.conf': me('host=db1\npassword=seal123\n'), 'web.conf': me('port=80\n') }) }), intro: [
    ['grep finds lines', '`grep ERROR app.log` prints only the lines that contain ERROR. It is probably the command you will use most on servers.'],
    ['Options worth knowing', '`-i` ignores upper and lower case. `-n` shows line numbers. `-c` counts. `-v` flips it, showing lines that do not match. `-r` searches every file in a folder.']],
    steps: [
      ['Show every line with `ERROR` in `app.log`.', 'grep ERROR app.log', 'grep ERROR app.log', (s, l) => /grep/.test(l.cmd) && /ERROR/.test(l.out) && !/INFO/.test(l.out), 'From 40 lines down to the ones that matter.'],
      ['Count how many `WARN` lines there are.', 'grep -c WARN app.log', 'grep -c WARN app.log', (s, l) => /grep/.test(l.cmd) && /^\d+$/.test(l.out.trim()), '`-c` gives the number instead of the lines.'],
      ['Show everything that is not `INFO`.', '-v inverts the match: grep -v INFO app.log', 'grep -v INFO app.log', (s, l) => /grep/.test(l.cmd) && /WARN/.test(l.out) && /ERROR/.test(l.out) && !/INFO/.test(l.out), 'Removing the noise is often faster than guessing the right word.'],
      ['Someone left a `password` in a file under `conf`. Find which file.', 'Search the folder: grep -r password conf', 'grep -r password conf', (s, l) => /grep/.test(l.cmd) && /db\.conf/.test(l.out), 'It prints the file name before each match.']],
    qa: ['How would you find every file under /etc that mentions a certain IP?', 'grep -r "10.0.0.5" /etc, usually with sudo. Add -l to print only the file names.'] },
  { id: 'pipes', name: 'Pipes', view: 'pipe', setup: s => home(s, { 'visitors.txt': me('seal\norca\nseal\nwhale\nseal\norca\n'), 'app.log': me(applog()) }), intro: [
    ['Connecting commands', 'The `|` sign is called a pipe. It passes the output of one command to the next, like a factory belt. Each tool does one small job.'],
    ['Watch the belt', 'The picture now shows what is travelling between the commands at each stage. `sort` puts lines in order. `uniq` merges repeated lines, but only when they are next to each other, so sort first.']],
    steps: [
      ['Sort the lines of `visitors.txt`.', 'sort visitors.txt', 'sort visitors.txt', ran(/^sort\s+visitors\.txt$|visitors\.txt\s*\|\s*sort$/), 'Equal names are now neighbours.'],
      ['Sort it, then send that into `uniq -c` to count each visitor.', 'sort visitors.txt | uniq -c', 'sort visitors.txt | uniq -c', (s, l) => /\|\s*uniq\s+-c/.test(l.cmd) && /3 seal/.test(l.out), 'You just answered "who visited most?" without writing a program.'],
      ['Add one more stage so the biggest count comes first.', 'End with: | sort -rn (reverse, numeric)', 'sort visitors.txt | uniq -c | sort -rn', (s, l) => /uniq\s+-c\s*\|\s*sort/.test(l.cmd) && /^\s*3 seal/.test(l.out), '`sort | uniq -c | sort -rn` comes up in real work and in interviews. Keep it.'],
      ['Count the `ERROR` lines in `app.log` with `grep`, a pipe and `wc -l`.', 'grep ERROR app.log | wc -l', 'grep ERROR app.log | wc -l', (s, l) => /grep.*\|\s*wc\s+-l/.test(l.cmd) && l.out.trim() === '4', 'Same idea as `grep -c`, built from parts.']],
    qa: ['What does a pipe do?', 'It connects the standard output of one command to the standard input of the next, so small tools can be combined.'] },
  { id: 'find', name: 'Find files (find)', view: 'tree', setup: s => home(s, { project: dir({ 'main.py': me('print(1)\n'), 'old.log': me('x', { mt: Date.now() - 30 * DAY }), 'new.log': me('y'), data: dir({ 'video.mp4': me('v', { size: 800 * M }), 'small.csv': me('a,b\n'), 'run.log': me('z') }) }) }), intro: [
    ['find searches for files, grep searches inside them', 'People mix these up in interviews. `find where -name "what"` walks through folders and prints files whose names match.'],
    ['More filters', '`-type f` means files only, `-type d` folders only. `-size +100M` means bigger than 100 MB. `-mtime +7` means changed more than 7 days ago. Put patterns in quotes so the shell leaves the star alone.']],
    steps: [
      ['Find every file ending in `.log` inside `project`.', 'find project -name "*.log"', 'find project -name "*.log"', (s, l) => /^find/.test(l.cmd) && /run\.log/.test(l.out) && !/main/.test(l.out), 'It went into `data` too, without being asked.'],
      ['Find files larger than 100 MB in `project`.', 'find project -size +100M', 'find project -type f -size +100M', (s, l) => /-size/.test(l.cmd) && /video/.test(l.out) && !/small/.test(l.out), 'The first question when a disk fills up.'],
      ['Find `.log` files older than 7 days in `project`.', 'Combine two filters: -name "*.log" -mtime +7', 'find project -name "*.log" -mtime +7', (s, l) => /-mtime/.test(l.cmd) && l.out.trim().endsWith('old.log') && !/new/.test(l.out), 'Check this list before the next step.'],
      ['Delete those old logs by adding `-delete` at the very end.', 'Press the up arrow and add -delete', 'find project -name "*.log" -mtime +7 -delete', s => !is(s, '~/project/old.log') && is(s, '~/project/new.log') && is(s, '~/project/main.py'), 'Look first, delete second. This is how log clean-up jobs work.']],
    qa: ['What is the difference between find and grep?', 'find looks for files by name, size, age or owner. grep looks for text inside files.'] }
]);

zone('Users and Permissions', 'Who may read, change or run what.', [
  { id: 'perms', name: 'Read permissions', view: 'perms', setup: s => home(s, { 'diary.txt': me('dear diary\n', { m: 0o600 }), 'poster.txt': me('party tonight\n'), 'run.sh': me('#!/bin/bash\necho running\n', { m: 0o755 }), 'sealed.txt': me('you opened it\n', { m: 0 }) }), intro: [
    ['Three groups of people', 'Every file has an owner, a group, and everyone else. Each of the three gets its own set of rights.'],
    ['Three rights', '`r` read, `w` write (change), `x` execute (run as a program). On a folder, `x` means you may enter it.'],
    ['Reading the string', '`-rw-r--r--`: the first character is the type (`-` file, `d` folder). Then three letters for owner, three for group, three for others. A dash means "not allowed".']],
    steps: [
      ['List the files with details and compare them with the picture.', 'ls -l', 'ls -l', ran(/^ls\s+-\w*l/), '`diary.txt` is `rw-------`: only the owner can read it.'],
      ['Try to read `sealed.txt`. It should fail.', 'cat sealed.txt', 'cat sealed.txt', (s, l) => /sealed/.test(l.cmd) && /Permission denied/.test(l.err), '"Permission denied" is the most common error you will meet. The file has no rights at all, even for you.'],
      ['Inspect it with `stat sealed.txt`.', 'stat sealed.txt', 'stat sealed.txt', ran(/^stat\s+sealed/), 'See the number `000`. Permissions can be written as numbers too, and that is the next stop.']],
    qa: ['What does -rwxr-xr-- mean?', 'A regular file. The owner can read, write and run it. The group can read and run it. Everyone else can only read it. As a number, 754.'] },
  { id: 'chmod', name: 'Change permissions (chmod)', view: 'perms', setup: s => home(s, { 'deploy.sh': me('#!/bin/bash\necho "Deployed!"\n'), 'id_key': me('PRIVATE KEY\n', { m: 0o644 }), 'page.html': me('<h1>hi</h1>\n', { m: 0o600 }) }), intro: [
    ['Numbers', 'Read is 4, write is 2, execute is 1. Add them up for each group. `7` is 4+2+1, everything. `6` is read and write. `5` is read and run. `4` is read only.'],
    ['Put three together', '`chmod 755 file`: owner 7, group 5, others 5. `644` is normal for files, `755` for scripts and folders, `600` for private keys.'],
    ['Letters', '`chmod +x file` adds the run right. `chmod g-w file` takes write away from the group. Be wary of `777`: it lets everyone do everything, and interviewers see it as a red flag.']],
    steps: [
      ['Try to run the script with `./deploy.sh`. It will be refused.', './deploy.sh (the dot and slash mean "in this folder")', './deploy.sh', (s, l) => /deploy/.test(l.cmd) && /denied/.test(l.err), 'New files are never runnable by default.'],
      ['Give it the right to run.', 'chmod +x deploy.sh', 'chmod +x deploy.sh', s => !!(mode(s, '~/deploy.sh') & 0o100), 'The `x` lamps lit up.'],
      ['Run it again.', './deploy.sh', './deploy.sh', (s, l) => /Deployed/.test(l.out) && /deploy/.test(l.cmd), 'It works.'],
      ['`id_key` is a private key. Only the owner should read and write it. Use numbers.', 'Read and write is 6, nothing is 0: chmod 600 id_key', 'chmod 600 id_key', s => mode(s, '~/id_key') === 0o600, 'SSH refuses to use a private key that others can read.'],
      ['Make `page.html` readable by everyone, writable only by you.', 'chmod 644 page.html', 'chmod 644 page.html', s => mode(s, '~/page.html') === 0o644, 'A web server runs as a different user, so it needs that last `r`.']],
    qa: ['What does chmod 755 mean?', 'Owner can read, write and run (7). Group and others can read and run (5 and 5). It is typical for scripts and folders.'] },
  { id: 'sudo', name: 'Root and sudo', view: 'perms', viewRoot: '/opt', setup: s => { s.root.c.opt.c.shop = D({ 'app.py': F('run()\n'), 'settings.conf': F('debug=true\n', { m: 0o600 }) }); }, intro: [
    ['root', 'root is the all-powerful user. It ignores every lock. Logging in as root is dangerous, because one typo can break the machine.'],
    ['sudo', '`sudo command` runs just that one command as root. It also leaves a record of who did what, which is why companies prefer it.'],
    ['Changing owners', '`chown ana file` gives a file to ana. `chown ana:team file` sets owner and group together. `-R` covers a whole folder.']],
    steps: [
      ['Try to read `/opt/shop/settings.conf`.', 'cat /opt/shop/settings.conf', 'cat /opt/shop/settings.conf', (s, l) => /settings/.test(l.cmd) && /denied/.test(l.err), 'It belongs to root and nobody else may look.'],
      ['Read it using `sudo`.', 'Put sudo in front: sudo cat /opt/shop/settings.conf', 'sudo cat /opt/shop/settings.conf', (s, l) => /^sudo/.test(l.cmd) && /debug/.test(l.out), 'Use sudo because you know why you need it, not just because something failed.'],
      ['You will look after this app. Make `you` the owner and group of `/opt/shop` and everything in it.', 'sudo chown -R you:you /opt/shop', 'sudo chown -R you:you /opt/shop', s => ['/opt/shop', '/opt/shop/app.py', '/opt/shop/settings.conf'].every(p => s.node(p).o === 'you' && s.node(p).g === 'you'), 'All three changed owner.'],
      ['Change the setting without sudo: write `debug=false` into that file.', 'echo debug=false > /opt/shop/settings.conf', 'echo debug=false > /opt/shop/settings.conf', s => txt(s, '/opt/shop/settings.conf') === 'debug=false\n', 'The right owner means nobody needs root for daily work.']],
    qa: ['Why use sudo instead of logging in as root?', 'It limits root power to single commands, records who ran them, and lets you give people only the rights they need.'] },
  { id: 'users', name: 'Users and groups', view: 'users', intro: [
    ['Users are lines in a file', 'Every account is one line in `/etc/passwd`. Despite its name, passwords are not in there. Their hashes are in `/etc/shadow`, which only root can read.'],
    ['Groups share access', 'Put people in a group and give the group access. `usermod -aG group user` adds someone. The `a` means append. Forget it, and the user loses all their other groups.']],
    steps: [
      ['Create a user `maya` with a home folder.', 'sudo useradd -m maya', 'sudo useradd -m maya', s => !!s.groups.maya && is(s, '/home/maya'), '`-m` made `/home/maya`.'],
      ['Create a group called `deploy`.', 'sudo groupadd deploy', 'sudo groupadd deploy', s => /^deploy:/m.test(txt(s, '/etc/group')), 'An empty group, for now.'],
      ['Add `maya` to the `deploy` group.', 'sudo usermod -aG deploy maya', 'sudo usermod -aG deploy maya', s => s.groups.maya.includes('deploy') && s.groups.maya.includes('maya'), 'On a real system she must log in again before it counts.'],
      ['Check it with `id maya`.', 'id maya', 'id maya', ran(/^(id|groups)\s+maya$/), 'uid is the user number, gid the main group number. root is always uid 0.']],
    qa: ['What is the difference between /etc/passwd and /etc/shadow?', 'passwd lists accounts and anyone can read it. shadow holds the password hashes and only root can read it.'] }
]);

zone('Processes and Services', 'Processes, signals, disk usage, packages and systemd.', [
  { id: 'procs', name: 'List processes (ps)', view: 'procs', setup: s => { s.procs.push({ pid: 2310, user: 'you', cpu: 94.2, mem: 12, cmd: 'python3 count_stars.py' }, { pid: 2322, user: 'you', cpu: 1.2, mem: 3, cmd: 'python3 web.py' }); }, intro: [
    ['A process is a running program', 'Each one has a number, the PID. `ps aux` lists all of them. `top` shows the busiest and keeps updating.'],
    ['Stopping one', '`kill PID` politely asks a process to finish. It sends a signal called SIGTERM, so the program can save its work first.']],
    steps: [
      ['List all processes.', 'ps aux (no dash needed)', 'ps aux', ran(/^ps\s+(-?aux|-ef)$/), 'PID 1 is the first process. Everything else descends from it.'],
      ['Something is eating the CPU. Look at the busiest processes.', 'top', 'top', ran(/^h?top$/), 'One process is using 94% of a CPU.'],
      ['Show only the python processes, using `ps aux` and `grep`.', 'ps aux | grep python', 'ps aux | grep python', (s, l) => /\|\s*grep/.test(l.cmd) && /count_stars/.test(l.out), 'There are two. Be careful to pick the right PID.'],
      ['Stop `count_stars.py` but leave `web.py` running.', 'kill 2310', 'kill 2310', s => !s.procs.some(p => p.pid === 2310) && s.procs.some(p => p.pid === 2322), 'The bar dropped. The machine can breathe again.']],
    qa: ['A server is slow. What do you check first?', 'uptime or top for load and CPU, free -h for memory, df -h for disk space, then the logs of the service that looks guilty.'] },
  { id: 'signals', name: 'Signals and kill', view: 'procs', setup: s => { s.procs.push({ pid: 2350, user: 'you', cpu: 61, mem: 8, cmd: 'node frozen.js', stubborn: true }); }, intro: [
    ['Two ways to stop', '`kill PID` sends SIGTERM (15): please finish. `kill -9 PID` sends SIGKILL: the kernel removes it immediately. The program gets no chance to save or clean up.'],
    ['Order matters', 'Try the polite way first. Use -9 only if it ignores you. Saying this in an interview shows experience.'],
    ['Background jobs', 'Put `&` at the end and a command runs in the background while you keep typing. `jobs` lists them.']],
    steps: [
      ['Politely stop `node frozen.js` (PID 2350).', 'kill 2350', 'kill 2350', s => s.procs.some(p => p.pid === 2350 && p.ignored), 'Look at the picture. It is still there, because it ignored the request.'],
      ['Force it.', 'kill -9 2350', 'kill -9 2350', s => !s.procs.some(p => p.pid === 2350), 'No program can ignore signal 9.'],
      ['Start `sleep 300` in the background.', 'sleep 300 &', 'sleep 300 &', s => s.jobs.length > 0, 'You got the job number and the PID, and your prompt back.'],
      ['List your background jobs.', 'jobs', 'jobs', ran(/^jobs/), 'If you close the terminal these stop. `nohup` or a real service avoids that.']],
    qa: ['What is the difference between SIGTERM and SIGKILL?', 'SIGTERM (15) asks a process to stop and it can clean up first. SIGKILL (9) is done by the kernel and cannot be caught or ignored. Try TERM first.'] },
  { id: 'disk', name: 'Disk usage (df, du)', view: 'disk', setup: s => { s.base = 11 * G; s.root.c.var.c.backups = D({ 'db-old.sql': F('', { size: 3.4 * G }), 'db-new.sql': F('', { size: 0.6 * G }) }); s.root.c.var.c.log.c['app.log'] = F('', { size: 420 * M }); }, intro: [
    ['df: the whole disk', '`df -h` shows how full each disk is. `-h` means human readable, so you see 5G and not 5242880.'],
    ['du: who is using it', '`du -sh folder` gives the total size of a folder. `du -h --max-depth=1 /var | sort -h` ranks the folders inside /var with the biggest at the bottom.'],
    ['Memory is separate', 'Disk stores files. Memory (RAM) holds running programs. `free -h` shows memory.']],
    steps: [
      ['See how full the disk is.', 'df -h', 'df -h', ran(/^df\s+-h/), 'Watch the Use% column. Above 90% is time to act.'],
      ['Measure each folder directly inside `/var` and sort by size.', 'du -h --max-depth=1 /var | sort -h', 'du -h --max-depth=1 /var | sort -h', (s, l) => /^(sudo )?du/.test(l.cmd) && /\/var\/backups/.test(l.out), 'Backups are the biggest.'],
      ['Look inside `/var/backups` with readable sizes.', 'ls -lh /var/backups', 'ls -lh /var/backups', (s, l) => /backups/.test(l.cmd) && /db-old/.test(l.out), 'The old one is 3.4G.'],
      ['Delete `db-old.sql`. It belongs to root.', 'sudo rm /var/backups/db-old.sql', 'sudo rm /var/backups/db-old.sql', s => !is(s, '/var/backups/db-old.sql') && is(s, '/var/backups/db-new.sql'), 'Run `df -h` again if you like.'],
      ['Finally, check the memory.', 'free -h', 'free -h', ran(/^free/), 'Look at "available" and not "free". Linux borrows spare memory to speed up files and gives it back when needed.']],
    qa: ['What is the difference between df and du?', 'df reports free and used space for whole filesystems. du adds up the size of files and folders. They can disagree when a deleted file is still held open by a process.'] },
  { id: 'apt', name: 'Packages (apt)', view: 'services', setup: s => { s.aptFresh = false; }, intro: [
    ['Package managers', 'On Linux you rarely download installers from websites. A package manager fetches trusted software for you. Ubuntu and Debian use `apt`. Red Hat and Fedora use `dnf`.'],
    ['Update, then install', '`apt update` refreshes the list of what is available. It does not upgrade anything. `apt install name` installs. Both change the system, so they need sudo.']],
    steps: [
      ['Try to run `tree`. It is not installed.', 'tree', 'tree', (s, l) => /^tree/.test(l.cmd) && l.code === 127, '"command not found" means a typo or a missing package.'],
      ['Refresh the package list.', 'sudo apt update', 'sudo apt update', s => s.aptFresh, 'On a fresh server or container, installs fail until you do this.'],
      ['Install `tree`.', 'sudo apt install tree (on real machines add -y to skip the question)', 'sudo apt install tree', s => s.pkgs.has('tree'), 'Done.'],
      ['Install `nginx`, a very popular web server.', 'sudo apt install nginx', 'sudo apt install nginx', s => s.pkgs.has('nginx'), 'It started by itself and opened port 80. See the picture.']],
    qa: ['What is the difference between apt update and apt upgrade?', 'update downloads the newest package lists. upgrade installs newer versions of what you already have. You run update first.'] },
  { id: 'systemd', name: 'Services (systemctl)', view: 'services', setup: s => { s.addNginx({ enabled: false }); }, intro: [
    ['What is a service?', 'A service is a program that runs in the background for as long as the machine is on, such as a web server. A program called systemd looks after them. You talk to it with `systemctl`.'],
    ['Start is not enable', '`start` runs it now. `enable` makes it start at every boot. You usually want both. Forgetting enable is why sites stay down after a reboot.'],
    ['Reading its log', '`journalctl -u nginx` shows the log for one service.']],
    steps: [
      ['Check the status of `nginx`.', 'systemctl status nginx', 'systemctl status nginx', (s, l) => /status\s+nginx/.test(l.cmd), 'inactive (dead) means it is not running. Nobody can open the website.'],
      ['Start it.', 'sudo systemctl start nginx', 'sudo systemctl start nginx', s => s.services.nginx.active, 'The lamp is on and port 80 is open.'],
      ['Make sure it also starts after a reboot.', 'sudo systemctl enable nginx', 'sudo systemctl enable nginx', s => s.services.nginx.enabled, 'Now it survives a restart.'],
      ['Read the log of this service.', 'journalctl -u nginx', 'journalctl -u nginx', ran(/journalctl.*-u\s*nginx/), 'When a service will not start, the reason is nearly always here.']],
    qa: ['What is the difference between systemctl start and enable?', 'start runs the service right now. enable makes it start automatically at boot. enable --now does both.'] }
]);

zone('Networking and SSH', 'IP addresses, DNS, ports and remote login.', [
  { id: 'net', name: 'IP addresses and DNS', view: 'net', intro: [
    ['Every machine has an address', 'An IP address such as `10.0.0.12` is like a phone number. `127.0.0.1`, also called localhost, always means "this machine".'],
    ['Names are easier', 'DNS is the phone book that turns `example.com` into an IP address. When DNS breaks, everything looks broken.'],
    ['Check step by step', 'Do I have an address? Does the name resolve? Does the other side answer? Asking in that order finds most network problems.']],
    steps: [
      ['Show the addresses of this machine.', 'ip a', 'ip a', ran(/^ip\s+(a|addr|-br)/), '`eth0` is the network card. `lo` is the loopback, the machine talking to itself.'],
      ['Ask DNS for the address of `example.com`.', 'dig +short example.com, or nslookup example.com', 'dig +short example.com', (s, l) => /^(dig|nslookup|host)/.test(l.cmd) && /example\.com/.test(l.cmd) && l.code === 0, 'The name works.'],
      ['Ping `example.com` exactly 3 times.', 'ping -c 3 example.com', 'ping -c 3 example.com', (s, l) => /ping/.test(l.cmd) && /3 packets/.test(l.out), 'Some servers block ping, so silence does not always mean it is down.'],
      ['Read `/etc/hosts`.', 'cat /etc/hosts', 'cat /etc/hosts', (s, l) => /\/etc\/hosts/.test(l.cmd) && l.code === 0, 'This file is checked before DNS. It is a quick way to point a name somewhere while testing.']],
    qa: ['What happens when you type a URL in a browser?', 'The name is resolved to an IP by DNS, the browser opens a TCP connection to port 443, a TLS handshake secures it, an HTTP request goes out, and the server answers with the page.'] },
  { id: 'ports', name: 'Ports and curl', view: 'net', setup: s => { s.addNginx(); s.startSvc('nginx'); s.procs.push({ pid: 2360, user: 'you', cpu: 1, mem: 2, cmd: 'node api.js', port: 3000, http: p => p === '/health' ? [200, '{"status":"ok"}\n'] : [500, '{"error":"database not reachable"}\n'] }); }, intro: [
    ['Ports are doors', 'One machine runs many services, and each listens at a numbered door. 22 is SSH, 80 is HTTP, 443 is HTTPS, 3306 is MySQL, 5432 is PostgreSQL, 6379 is Redis.'],
    ['Seeing open doors', '`ss -tulnp` lists listening ports. t is TCP, u is UDP, l is listening, n is numbers, p is the process.'],
    ['Knocking', '`curl` makes a web request from the terminal. The status code tells you how it went: 200 fine, 301 moved, 403 forbidden, 404 not found, 500 the app broke, 502 the server behind it did not answer.']],
    steps: [
      ['List the listening ports with their processes.', 'sudo ss -tulnp', 'sudo ss -tulnp', ran(/^(sudo\s+)?(ss|netstat)\s+-\w*l/), 'Three doors are open: 22, 80 and 3000.'],
      ['Request the page on port 80 of this machine.', 'curl localhost', 'curl localhost', (s, l) => /^curl/.test(l.cmd) && /Iceberg/.test(l.out), 'That is the HTML a browser would draw.'],
      ['Ask only for the headers.', 'curl -I localhost', 'curl -I localhost', (s, l) => /curl.*-I/.test(l.cmd) && /200 OK/.test(l.out), 'The fastest way to see a status code.'],
      ['An API runs on port 3000. Call its `/health` page.', 'curl localhost:3000/health', 'curl localhost:3000/health', (s, l) => /3000\/health/.test(l.cmd) && /ok/.test(l.out), 'Load balancers and Kubernetes call pages like this to decide if an app is alive.']],
    qa: ['"Connection refused" or a timeout: what does each tell you?', 'Refused means the machine answered but nothing listens on that port. A timeout usually means a firewall or routing problem is dropping the traffic.'] },
  { id: 'ssh', name: 'SSH and scp', view: 'net', setup: s => { s.remotes.web01 = { keys: false, root: D({ home: D({ you: own(D({ 'todo.txt': F('rotate the logs\n') })) }), var: D({ log: D() }), etc: D({ hosts: F('127.0.0.1 localhost\n'), passwd: F(''), group: F('') }), tmp: D({}, { m: 0o777 }) }) }; home(s, { 'release.txt': me('version 2.0\n') }); }, intro: [
    ['SSH', '`ssh user@machine` opens a terminal on another computer, and everything in between is encrypted. This is how you reach nearly every server.'],
    ['Keys instead of passwords', 'You create a pair. The private key stays with you and is never shared. The public key goes on the server, like fitting a lock that only your key opens.'],
    ['Copying files', '`scp file user@machine:/path` copies a file over the same secure connection.']],
    steps: [
      ['Create a key pair.', 'ssh-keygen -t ed25519', 'ssh-keygen -t ed25519', s => !!s.keyFile(), 'Two files in `~/.ssh`. The one ending in `.pub` is safe to share. The other never is.'],
      ['Install your public key on the server `web01` as user `you`.', 'ssh-copy-id you@web01', 'ssh-copy-id you@web01', s => s.remotes.web01.keys, 'It was added to `~/.ssh/authorized_keys` over there.'],
      ['Copy `release.txt` to `/tmp` on `web01`.', 'scp release.txt you@web01:/tmp/', 'scp release.txt you@web01:/tmp/', s => !!s.remotes.web01.root.c.tmp.c['release.txt'], 'The colon separates the machine from the path.'],
      ['Log in to `web01`.', 'ssh you@web01', 'ssh you@web01', s => s.host === 'web01', 'Read the prompt. You are on another machine now. People have rebooted the wrong server by not looking.'],
      ['Come back.', 'exit', 'exit', s => s.host === 'iceberg', 'Home again.']],
    qa: ['How does SSH key login work?', 'The server holds your public key in authorized_keys. Your machine signs data of this session with the private key, and the server checks the signature with the public key. The private key never leaves your machine.'] }
]);

zone('Bash Scripting', 'Variables, conditions, loops and cron jobs.', [
  { id: 'vars', name: 'Variables', view: 'vars', intro: [
    ['Boxes with names', '`NAME=value` stores something. There must be no spaces around the `=`. `$NAME` reads it back.'],
    ['Quotes matter', 'Double quotes keep spaces together but still fill in variables. Single quotes print everything exactly as typed.'],
    ['Catching output', '`$(command)` is replaced by what that command prints. And `export NAME=value` passes a variable on to programs you start. Apps get settings like database addresses this way.']],
    steps: [
      ['Store `penguin` in a variable called `PET`.', 'PET=penguin (no spaces)', 'PET=penguin', s => s.vars.PET === 'penguin', 'It is in the picture.'],
      ['Print `I like penguin` using the variable.', 'echo "I like $PET"', 'echo "I like $PET"', (s, l) => /\$\{?PET/.test(l.cmd) && /I like penguin/.test(l.out), 'Try single quotes as well and see the difference.'],
      ['Store the name of the current user in `ME` by running `whoami` inside it.', 'ME=$(whoami)', 'ME=$(whoami)', (s, l) => s.vars.ME === 'you' && /\$\(|`/.test(l.cmd), 'This is called command substitution.'],
      ['Export a variable `STAGE` with the value `prod`.', 'export STAGE=prod', 'export STAGE=prod', s => s.vars.STAGE === 'prod' && s.exported.has('STAGE'), 'Programs you start from here can now see it.'],
      ['Print your `PATH` variable.', 'echo $PATH', 'echo $PATH', (s, l) => /\$\{?PATH/.test(l.cmd) && /\/usr\/bin/.test(l.out), 'The shell looks in these folders, in this order, to find commands.']],
    qa: ['What is PATH?', 'A variable holding a list of folders separated by colons. The shell searches them in order to find the program for a command.'] },
  { id: 'script', name: 'Your first script', view: 'tree', intro: [
    ['A script is a saved list of commands', 'Put commands in a file, one per line, and run them all at once.'],
    ['The first line', '`#!/bin/bash` tells Linux which program should read the file. It is called a shebang.'],
    ['Arguments', 'Inside a script `$1` is the first word given after its name, `$2` the second, and `$#` is how many there are.']],
    steps: [
      ['Open a new file called `hello.sh` in the editor with `nano hello.sh`. Type the two lines below, then save.\n`#!/bin/bash`\n`echo "Hello $1"`', 'Line 1: #!/bin/bash   Line 2: echo "Hello $1"   Then press Save.', 'nano hello.sh', s => /^#!\/bin\/(ba)?sh\s*\n[\s\S]*echo.*\$\{?1/.test(txt(s, '~/hello.sh')), 'In real nano you save with Ctrl+O, Enter, and leave with Ctrl+X.', '#!/bin/bash\necho "Hello $1"'],
      ['Make it runnable.', 'chmod +x hello.sh', 'chmod +x hello.sh', s => !!(mode(s, '~/hello.sh') & 0o100), 'You know this one already.'],
      ['Run it and give it your name.', './hello.sh Pip', './hello.sh Pip', (s, l) => /hello\.sh\s+\S+/.test(l.cmd) && /Hello \S+/.test(l.out), 'You have written a program.']],
    qa: ['What is a shebang?', 'The #! line at the top of a script. It tells the kernel which interpreter should run the file, for example #!/bin/bash.'] },
  { id: 'ifs', name: 'Conditions (if)', view: 'vars', setup: s => home(s, { 'data.txt': me('ok\n') }), intro: [
    ['Exit codes', 'Every command finishes with a number. 0 means success. Anything else means something went wrong. `$?` holds the number of the last command.'],
    ['And, or', '`a && b` runs b only if a worked. `a || b` runs b only if a failed.'],
    ['if', '`if [ -f data.txt ]; then echo yes; else echo no; fi`. Keep the spaces inside the brackets. `-f` checks for a file, `-d` for a folder. Numbers are compared with `-eq`, `-gt` and `-lt`.']],
    steps: [
      ['Run `ls nothing` (it will fail).', 'ls nothing', 'ls nothing', (s, l) => l.code !== 0 && /^ls/.test(l.cmd), 'Now find out how badly.'],
      ['Print the exit code of that command.', 'echo $?', 'echo $?', (s, l) => /\$\?/.test(l.cmd) && /^[1-9]/.test(l.out), 'Not zero, so it failed. CI pipelines use this number to decide pass or fail.'],
      ['In one line: make a folder `build`, and only if that works, print `ready`.', 'mkdir build && echo ready', 'mkdir build && echo ready', (s, l) => /&&/.test(l.cmd) && is(s, '~/build') && /ready/.test(l.out), 'Run it twice and the second time prints no "ready".'],
      ['Write an `if` in one line that prints `found` when the file `data.txt` exists.', 'if [ -f data.txt ]; then echo found; fi', 'if [ -f data.txt ]; then echo found; fi', (s, l) => /\bif\b/.test(l.cmd) && /-[fe]/.test(l.cmd) && /found/.test(l.out), 'Every `if` closes with `fi`, which is if backwards.']],
    qa: ['What does $? contain?', 'The exit code of the last command. 0 is success, anything else is an error.'] },
  { id: 'loops', name: 'Loops (for, while)', view: 'tree', setup: s => home(s, { 'a.txt': me('1\n'), 'b.txt': me('2\n'), 'servers.txt': me('web01\nweb02\ndb01\n') }), intro: [
    ['for', '`for x in one two three; do echo $x; done` runs the middle part once for each item.'],
    ['Looping over files', '`for f in *.txt; do ... done` gives you every matching file in turn. Put quotes around `"$f"` in case a name contains a space.'],
    ['Reading line by line', '`while read line; do echo "$line"; done < file` goes through a file one line at a time.']],
    steps: [
      ['Print the numbers 1 to 3 with a for loop.', 'for i in 1 2 3; do echo $i; done', 'for i in 1 2 3; do echo $i; done', (s, l) => /\bfor\b/.test(l.cmd) && /1\n2\n3\n/.test(l.out), '`{1..3}` is a shorter way to write 1 2 3.'],
      ['Back up every `.txt` file: copy each to the same name with `.bak` added.', 'for f in *.txt; do cp "$f" "$f.bak"; done', 'for f in *.txt; do cp "$f" "$f.bak"; done', s => ['a', 'b', 'servers'].every(f => is(s, '~/' + f + '.txt.bak')), 'Works the same for three files or three thousand.'],
      ['Read `servers.txt` line by line and print `checking NAME` for each.', 'while read s; do echo "checking $s"; done < servers.txt', 'while read s; do echo "checking $s"; done < servers.txt', (s, l) => /\b(while|for)\b/.test(l.cmd) && /checking web01\nchecking web02\nchecking db01/.test(l.out), 'Swap the echo for `ssh` and you have managed three servers at once.']],
    qa: ['Write a loop that renames all .txt files to .md', 'for f in *.txt; do mv "$f" "${f%.txt}.md"; done. The ${f%.txt} part cuts .txt off the end.'] },
  { id: 'cron', name: 'Cron jobs', view: 'cron', setup: s => home(s, { 'backup.sh': me('#!/bin/bash\ntar -czf backup.tar.gz notes\n', { m: 0o755 }), notes: dir({ 'a.txt': me('1\n') }) }), intro: [
    ['cron runs things on time', 'You give it a schedule and a command. It is used for backups, clean-ups and reports.'],
    ['Five fields', 'minute, hour, day of month, month, day of week. A `*` means every. `30 2 * * *` is 02:30 each day. `*/5 * * * *` is every 5 minutes. `0 9 * * 1` is Monday at 09:00.'],
    ['Classic trap', 'cron has a very small PATH and does not start in your folder. Always write full paths, and send the output to a log file.']],
    steps: [
      ['Open your schedule with `crontab -e`. Add a line that runs `/home/you/backup.sh` every day at 02:30, then save.', '30 2 * * * /home/you/backup.sh', 'crontab -e', s => /^\s*30\s+0?2\s+\*\s+\*\s+\*\s+\/home\/you\/backup\.sh/m.test(s.cron || ''), 'It will run while you sleep.', '30 2 * * * /home/you/backup.sh\n'],
      ['List your schedule to check it.', 'crontab -l', 'crontab -l', ran(/^crontab\s+-l/), 'Never trust a backup you have not checked.'],
      ['Open it again and add a second job: `/usr/bin/uptime` every 5 minutes.', '*/5 * * * * /usr/bin/uptime', 'crontab -e', s => /^\s*\*\/5\s+\*\s+\*\s+\*\s+\*\s+\/usr\/bin\/uptime/m.test(s.cron || '') && /backup/.test(s.cron), 'You can read any schedule now.', '30 2 * * * /home/you/backup.sh\n*/5 * * * * /usr/bin/uptime\n']],
    qa: ['A script works by hand but not from cron. Why?', 'Usually the environment. cron has a short PATH, a different working folder and no profile loaded. Use full paths and redirect output to a log to see the error.'] }
]);

zone('Text Processing', 'cut, awk, sed, tar and xargs.', [
  { id: 'awk', name: 'cut and awk', view: 'pipe', setup: s => home(s, { 'people.csv': me(people), 'access.log': me(access) }), intro: [
    ['cut', '`cut -d, -f2 file` splits each line at commas and keeps field 2.'],
    ['awk', '`awk \'{print $1}\' file` prints the first column. It splits on spaces unless you say otherwise: `-F,` splits on commas. `$0` is the whole line and `$NF` the last column.'],
    ['Conditions', '`awk \'$4 == 500\' file` prints the lines whose fourth column is 500. Always put the awk part in single quotes, or the shell grabs the `$` first.']],
    steps: [
      ['Print only the cities (field 2) from `people.csv` using `cut`.', 'cut -d, -f2 people.csv', 'cut -d, -f2 people.csv', (s, l) => /cut/.test(l.cmd) && /^london\nchennai\nberlin/.test(l.out), 'cut is perfect for simple, regular files.'],
      ['Print the IP addresses (first column) from `access.log` with `awk`.', "awk '{print $1}' access.log", "awk '{print $1}' access.log", (s, l) => /awk/.test(l.cmd) && /^10\.0\.0\.5\n10\.0\.0\.9\n/.test(l.out), 'awk copes with several spaces in a row. cut does not.'],
      ['Interview classic: count the requests per IP, most active first.', "awk '{print $1}' access.log | sort | uniq -c | sort -rn", "awk '{print $1}' access.log | sort | uniq -c | sort -rn", (s, l) => /uniq\s+-c/.test(l.cmd) && /^\s*4 10\.0\.0\.5\n\s*2 10/.test(l.out), 'Add `| head -n 10` for a top ten. This is asked all the time.'],
      ['Show only the lines in `access.log` with status 500 (column 4), using `awk`.', "awk '$4 == 500' access.log", "awk '$4 == 500' access.log", (s, l) => /awk/.test(l.cmd) && /GET/.test(l.out) && l.out.trim().split('\n').length === 3 && !/ 200/.test(l.out), 'Safer than `grep 500`, which would also match an order number.']],
    qa: ['How do you find the top 10 IPs in an access log?', "awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 10"] },
  { id: 'sed', name: 'sed', view: 'pipe', setup: s => home(s, { 'app.conf': me('host=localhost\nport=8080\n# old comment\nmode=dev\nbackup_host=localhost\n') }), intro: [
    ['Find and replace without opening a file', "`sed 's/old/new/' file` prints the file with the first match on each line replaced. Add `g` at the end to replace every match on the line."],
    ['Print or save', 'By default sed only prints the result. `-i` writes the change into the file. Run it without -i first to check.'],
    ['Deleting lines', "`sed '/word/d' file` removes lines that contain a word. `sed -n '2,4p' file` prints lines 2 to 4."]],
    steps: [
      ['Print `app.conf` with `localhost` replaced by `db01`. Do not change the file yet.', "sed 's/localhost/db01/' app.conf", "sed 's/localhost/db01/' app.conf", (s, l) => /sed/.test(l.cmd) && /host=db01/.test(l.out) && /host=localhost/.test(txt(s, '~/app.conf')), 'Looks right, and the file is untouched.'],
      ['Now change `port=8080` to `port=80` in the file itself.', "sed -i 's/8080/80/' app.conf", "sed -i 's/8080/80/' app.conf", s => /^port=80$/m.test(txt(s, '~/app.conf')), 'No editor needed, so it works in scripts and Dockerfiles.'],
      ['Delete the comment lines (those starting with `#`) from the file.', "sed -i '/^#/d' app.conf (^ means start of line)", "sed -i '/^#/d' app.conf", s => !/#/.test(txt(s, '~/app.conf')) && /mode=dev/.test(txt(s, '~/app.conf')), '`^` is the start of a line and `$` is the end. You have started learning regular expressions.']],
    qa: ['How do you replace a word in a file from the command line?', "sed -i 's/old/new/g' file. Use sed -i.bak to keep a backup copy at the same time."] },
  { id: 'pack', name: 'tar, links and xargs', view: 'tree', setup: s => home(s, { site: dir({ 'index.html': me('<h1>hi</h1>\n'), 'style.css': me('body{}\n') }), 'app-v1': dir({ 'v.txt': me('1\n') }), 'app-v2': dir({ 'v.txt': me('2\n') }), logs: dir({ 'a.tmp': me('x'), 'b.tmp': me('y'), 'c.log': me('z') }) }), intro: [
    ['tar', '`tar -czf name.tar.gz folder` packs a folder. c is create, z is compress, f is the file name. `-xzf` extracts. `-tzf` lists what is inside.'],
    ['Symbolic links', '`ln -s target name` makes a shortcut. Teams point a link called `current` at the live version, so rolling back means changing one link.'],
    ['xargs', 'Some commands want names as arguments, not as input. `xargs` takes lines from a pipe and puts them after a command.']],
    steps: [
      ['Pack the `site` folder into `site.tar.gz`.', 'tar -czf site.tar.gz site', 'tar -czf site.tar.gz site', s => !!(s.node('~/site.tar.gz') || {}).tar, 'One small file that is easy to move.'],
      ['List what is inside without unpacking.', 'tar -tzf site.tar.gz', 'tar -tzf site.tar.gz', (s, l) => /tar\s+-?\w*t/.test(l.cmd) && /index/.test(l.out), 'Check before you extract.'],
      ['Make a symbolic link `current` that points to `app-v2`.', 'ln -s app-v2 current', 'ln -s app-v2 current', s => { const n = s.node('~/current', true); return !!n && n.t === 'l' && /app-v2/.test(n.to); }, '`cat current/v.txt` now shows version 2.'],
      ['Find the `.tmp` files in `logs` and delete them with `xargs rm`.', 'find logs -name "*.tmp" | xargs rm', 'find logs -name "*.tmp" | xargs rm', (s, l) => /xargs/.test(l.cmd) && !is(s, '~/logs/a.tmp') && !is(s, '~/logs/b.tmp') && is(s, '~/logs/c.log'), 'For odd file names, the safe form is `find -print0 | xargs -0`.']],
    qa: ['What is the difference between a hard link and a symbolic link?', 'A hard link is a second name for the same data (same inode), and it keeps working if the first name is deleted. A symbolic link stores a path, so it breaks if the target goes away, but it can cross filesystems and point at folders.'] }
]);

const boss = true;
zone('Troubleshooting', 'Real incidents. Nobody tells you the command.', [
  { id: 'down', boss, name: 'Website is down', view: 'services', setup: s => { s.addNginx(); s.root.c.etc.c.nginx.c['nginx.conf'].x = 'server {\n    listen 80\n    root /var/www/html;\n    index index.html;\n}\n'; s.startSvc('nginx'); }, intro: [
    ['03:12, your phone rings', 'Customers cannot open the shop. A colleague edited the nginx settings last night and went to bed. You have a terminal and everything you have learned.'],
    ['A method', 'Confirm the problem. Check the service. Read the log. Fix the cause. Confirm the fix. Interviewers care more about this order than about the commands.']],
    steps: [
      ['Confirm it. Request the site from this machine.', 'curl localhost', 'curl localhost', (s, l) => /^curl/.test(l.cmd) && l.code !== 0, 'Refused: nothing is listening on port 80.'],
      ['Find the reason nginx will not start.', 'Try systemctl status nginx, journalctl -u nginx, or sudo nginx -t', 'sudo nginx -t', (s, l) => /not terminated/.test(l.out + l.err), 'It names the file and the line. A `;` is missing after `listen 80`.'],
      ['Fix the file `/etc/nginx/nginx.conf`.', "sudo nano /etc/nginx/nginx.conf and put ; after listen 80. Or: sudo sed -i 's/listen 80/listen 80;/' /etc/nginx/nginx.conf", "sudo sed -i 's/listen 80/listen 80;/' /etc/nginx/nginx.conf", s => !s.confOk() && /listen 80\s*;/.test(txt(s, '/etc/nginx/nginx.conf')), 'Run `sudo nginx -t` to test a config before you restart. It could have prevented this night.'],
      ['Bring the site back.', 'sudo systemctl start nginx', 'sudo systemctl start nginx', s => s.services.nginx.active, 'The lamp is green.'],
      ['Prove that it works.', 'curl -I localhost', 'curl -I localhost', (s, l) => /curl/.test(l.cmd) && l.code === 0, '200 OK. Write down what happened, then go back to sleep.']],
    qa: ['A website is down. Walk me through it.', 'Check from outside and with curl on the server. systemctl status, then journalctl for the reason. Check ports with ss, disk with df, config with nginx -t. Fix the cause, confirm with curl, then write up how to prevent it.'] },
  { id: 'full', boss, name: 'Disk is full', view: 'disk', setup: s => { s.base = 12 * G; const l = s.root.c.var.c.log.c; l.shop = D({ 'debug.log': F('DEBUG noise\n', { size: 7.6 * G }), 'orders.log': F('order 1\n', { size: 20 * M }) }); }, intro: [
    ['"No space left on device"', 'The shop cannot save orders. The disk is full. Find out what filled it, and do not delete the wrong thing.'],
    ['Why not just rm the log?', 'If a program still has the file open, `rm` removes the name but the space stays used until the program stops. Emptying the file keeps it in place and frees the space at once. `truncate` does this, and so does `sudo sh -c "> file"` or `sudo tee file < /dev/null`.']],
    steps: [
      ['Confirm that the disk is full.', 'df -h', 'df -h', ran(/^df/), 'Nearly 100%. Keep digging.'],
      ['Find the huge file. It is somewhere in `/var`.', 'sudo find /var -type f -size +1G', 'sudo find /var -type f -size +1G', (s, l) => /debug\.log/.test(l.out) && /^(sudo\s+)?(find|du|ls)/.test(l.cmd), 'A debug log of 7.6G. Somebody left debug mode on.'],
      ['Empty `/var/log/shop/debug.log` without removing the file. Leave `orders.log` alone.', 'sudo sh -c "> /var/log/shop/debug.log", or sudo truncate -s 0 /var/log/shop/debug.log', 'sudo truncate -s 0 /var/log/shop/debug.log', s => { const n = s.node('/var/log/shop/debug.log'), o = s.node('/var/log/shop/orders.log'); return !!n && !!o && s.size(n) < 100 && s.size(o) > M; }, 'The permanent fix is log rotation with `logrotate`, and turning debug off.'],
      ['Check that the space is back.', 'df -h', 'df -h', ran(/^df/), 'Orders are flowing again.']],
    qa: ['df says the disk is full but du finds almost nothing. Why?', 'A deleted file is probably still held open by a process. lsof +L1 shows it. Restart that process to free the space. Running out of inodes (df -i) is the other possibility for "no space" errors.'] },
  { id: 'port', boss, name: 'Port already in use', view: 'net', setup: s => { s.procs.push({ pid: 2377, user: 'you', cpu: 0.3, mem: 1, cmd: 'python3 -m http.server 80', port: 80, http: () => [200, 'old test server\n'] }); s.addNginx(); s.startSvc('nginx'); }, intro: [
    ['"Address already in use"', 'nginx refuses to start after a deployment. Only one program can listen on a port at a time, and something else got there first.']],
    steps: [
      ['Find out why nginx failed.', 'journalctl -u nginx', 'journalctl -u nginx', (s, l) => /already in use/.test(l.out), 'Port 80 is taken.'],
      ['Find out which process holds port 80.', 'sudo ss -tulnp, or sudo lsof -i :80', 'sudo ss -tulnp', (s, l) => /2377/.test(l.out), 'A forgotten python test server.'],
      ['Stop that process.', 'kill 2377', 'kill 2377', s => !s.procs.some(p => p.pid === 2377), 'The door is free.'],
      ['Start nginx.', 'sudo systemctl start nginx', 'sudo systemctl start nginx', s => s.services.nginx.active, 'Solved. Check with curl if you like.']],
    qa: ['How do you find which process is using port 8080?', 'sudo ss -tulnp | grep 8080, or sudo lsof -i :8080. Both show the PID.'] },
  { id: 'forbidden', boss, name: '403 Forbidden', view: 'perms', viewRoot: '/var/www', setup: s => { s.addNginx(); const h = s.root.c.var.c.www.c.html.c; h['index.html'].m = 0o600; h['about.html'] = F('<h1>About</h1>\n'); s.startSvc('nginx'); }, intro: [
    ['The site is up, but nobody may enter', 'Someone copied a new `index.html` to the server. Now visitors get 403. The service is running, so do not restart things blindly.'],
    ['Think like the web server', 'nginx reads files as the user `www-data`. That user is neither you nor root, so it falls under "others".']],
    steps: [
      ['See the error for yourself.', 'curl -I localhost', 'curl -I localhost', (s, l) => /curl/.test(l.cmd) && /403/.test(l.out), '403 means the server found the file but is not allowed to hand it over.'],
      ['Compare the permissions of the files in `/var/www/html`.', 'ls -l /var/www/html', 'ls -l /var/www/html', (s, l) => /^(sudo )?(ls|stat|cd)/.test(l.cmd) && /rw-------/.test(l.out), '`index.html` is `rw-------`, while the working page has `r` for everyone.'],
      ['Repair it with the smallest change that works. Not 777.', 'sudo chmod 644 /var/www/html/index.html', 'sudo chmod 644 /var/www/html/index.html', s => { const m = mode(s, '/var/www/html/index.html'); return !!(m & 4) && !(m & 2); }, 'The minimum needed, and nothing more.'],
      ['Prove it.', 'curl localhost', 'curl localhost', (s, l) => /curl/.test(l.cmd) && /Iceberg|200/.test(l.out), 'Open for business.']],
    qa: ['Why is chmod 777 a bad fix?', 'It lets every user and every compromised program change the file. Find out which user needs access and give only that, often through ownership or a group.'] },
  { id: 'final', boss, name: 'Health check script', view: 'tree', setup: s => { s.addNginx(); s.startSvc('nginx'); }, intro: [
    ['Let the machine watch', 'You have fixed four incidents by hand. Now write a script that notices the next one before the customers do. This is a common live coding task in DevOps interviews.'],
    ['What it should do', 'Request the page. If it works, print `OK` and finish with exit code 0. If not, print `DOWN` and finish with exit code 1. `curl -sf` stays quiet and fails on errors, and `> /dev/null` throws the page away.']],
    steps: [
      ['Write `check.sh`. It should print `OK` or `DOWN` and use the right exit code. Make use of `if`, `curl -sf localhost` and `exit 1`.', '#!/bin/bash\nif curl -sf localhost > /dev/null; then\n  echo OK\nelse\n  echo DOWN\n  exit 1\nfi', 'nano check.sh', s => { const t = txt(s, '~/check.sh'); return /^#!/.test(t) && /curl/.test(t) && /OK/.test(t) && /DOWN/.test(t) && /exit 1/.test(t); }, 'Now test both outcomes.', '#!/bin/bash\nif curl -sf localhost > /dev/null; then\n  echo OK\nelse\n  echo DOWN\n  exit 1\nfi'],
      ['Make it runnable and run it. It should print `OK`.', 'chmod +x check.sh && ./check.sh', 'chmod +x check.sh && ./check.sh', (s, l) => /check\.sh/.test(l.cmd) && /^OK$/m.test(l.out) && l.code === 0, 'That is the good case.'],
      ['Stop nginx on purpose.', 'sudo systemctl stop nginx', 'sudo systemctl stop nginx', s => !s.services.nginx.active, 'A check you have never seen fail is not a check.'],
      ['Run the script again. It should print `DOWN`.', './check.sh', './check.sh', (s, l) => /check\.sh/.test(l.cmd) && /^DOWN$/m.test(l.out) && l.code === 1, 'It works both ways. Put it in cron and you have built monitoring.']],
    qa: ['What should a good script do when something fails?', 'Print a clear message to stderr, exit with a non-zero code, and leave nothing half done. Many people start scripts with set -euo pipefail so errors stop them.'] }
]);

/* ---------- interview cards: [topic, level 1-3, question, answer] ---------- */
const Q = [
  ['Basics', 1, 'What is the Linux kernel?', 'The core of the system. It manages CPU, memory, devices and files, and programs ask it for things through system calls. Ubuntu or Red Hat is the kernel plus tools, called a distribution.'],
  ['Basics', 1, 'What are the important folders under / ?', '/etc settings, /var changing data such as logs, /home user folders, /usr installed programs, /tmp temporary files, /opt extra software, /proc live kernel and process information, /dev devices.'],
  ['Basics', 2, 'What are stdin, stdout and stderr?', 'The three standard streams of every process: input (0), normal output (1), errors (2). command > out.log 2>&1 sends both outputs to one file.'],
  ['Basics', 2, 'What does 2>&1 mean?', 'Send stream 2 (errors) to wherever stream 1 (output) is going now. Order matters: > file 2>&1 captures both, but 2>&1 > file leaves errors on the screen.'],
  ['Basics', 2, 'What is an inode?', 'A record holding everything about a file except its name: size, owner, permissions, times and where the data sits. Folders map names to inodes. ls -i shows the number.'],
  ['Basics', 3, 'Describe the Linux boot process.', 'Firmware (BIOS or UEFI) starts the bootloader, usually GRUB. GRUB loads the kernel and initramfs. The kernel mounts the root filesystem and starts systemd as PID 1. systemd starts services until it reaches the target, such as multi-user.'],
  ['Permissions', 1, 'What permissions does 640 give?', 'Owner read and write, group read, others nothing.'],
  ['Permissions', 2, 'What does execute mean on a folder?', 'You may enter it and reach the files in it. Read only lets you list names. With read but no execute, you can see names but not open the files.'],
  ['Permissions', 2, 'What is umask?', 'The rights removed from new files. With umask 022, files are created as 644 and folders as 755.'],
  ['Permissions', 3, 'What are SUID, SGID and the sticky bit?', 'SUID runs a program as its owner, as passwd does. SGID on a folder makes new files inherit its group. The sticky bit on a shared folder such as /tmp lets people delete only their own files.'],
  ['Permissions', 2, 'What does usermod -G without -a do?', 'It replaces all extra groups with the new list. Someone can lose sudo access this way. Use -aG to add.'],
  ['Processes', 1, 'How do you find and stop a process by name?', 'pgrep -a name to see it, then kill PID. pkill name does both. Check the list first.'],
  ['Processes', 2, 'What is a zombie process?', 'A process that has finished, but whose parent has not collected its exit code. It uses almost nothing except a PID. Killing it does nothing. Fix or restart the parent.'],
  ['Processes', 3, 'What is the difference between a process and a thread?', 'A process has its own memory. Threads live inside one process and share its memory. Threads are cheaper to create, but one bad thread can bring down the whole process.'],
  ['Processes', 2, 'What does load average mean?', 'The average number of processes running or waiting over 1, 5 and 15 minutes. Compare it with the number of CPU cores (nproc). A load of 4 is fine on 8 cores and bad on 1. On Linux it also counts processes waiting on disk.'],
  ['Processes', 3, 'CPU is low but load is high. Why?', 'Processes are probably stuck waiting for disk or network storage (state D). Check the wa value in top, then iostat or iotop.'],
  ['Processes', 2, 'What is the OOM killer?', 'When memory runs out, the kernel kills a process to save the system. Look for it with dmesg | grep -i oom or journalctl -k. In containers it shows up as exit code 137.'],
  ['Processes', 2, 'How do you keep a command running after you log out?', 'nohup command &, or a tmux or screen session. For anything permanent, write a systemd service.'],
  ['Storage', 1, 'How do you find the biggest folders in /var?', 'du -h --max-depth=1 /var | sort -h. Then go into the largest and repeat.'],
  ['Storage', 3, 'Disk has free space but you get "No space left on device". Why?', 'Probably out of inodes, caused by millions of tiny files. Check with df -i and clean up the small files.'],
  ['Storage', 2, 'How do you add a new disk to a server?', 'lsblk to find it, make a filesystem with mkfs.ext4, create a mount folder, mount it, then add it to /etc/fstab using its UUID so it returns after a reboot. Test with mount -a.'],
  ['Storage', 3, 'What is LVM for?', 'It puts a flexible layer over disks: physical volumes form a volume group, which you cut into logical volumes. You can grow volumes while they are in use and take snapshots.'],
  ['Storage', 2, 'What is swap?', 'Disk space used as overflow for memory. It avoids crashes but it is slow. Constant swapping means the machine needs more RAM or a process is leaking.'],
  ['Services', 1, 'A service does not start. What do you do?', 'systemctl status name, then journalctl -u name -n 50. Test its config, check that the port is free, check permissions and disk space.'],
  ['Services', 2, 'How do you create your own systemd service?', 'Write /etc/systemd/system/app.service with [Unit], [Service] (ExecStart, User, Restart=on-failure) and [Install] (WantedBy=multi-user.target). Then systemctl daemon-reload and systemctl enable --now app.'],
  ['Services', 2, 'What does logrotate do?', 'It renames, compresses and deletes old logs on a schedule so they do not fill the disk. Config lives in /etc/logrotate.conf and /etc/logrotate.d.'],
  ['Services', 2, 'Restart or reload: what is the difference?', 'Restart stops and starts the process, so connections drop. Reload asks it to read its config again while running. nginx supports reload.'],
  ['Network', 1, 'Which ports do SSH, HTTP, HTTPS and DNS use?', '22, 80, 443 and 53.'],
  ['Network', 1, 'What is the difference between TCP and UDP?', 'TCP sets up a connection, checks delivery and keeps order, so it suits web and SSH. UDP just sends, which is faster with no guarantees, so it suits DNS, video and games.'],
  ['Network', 2, 'You cannot reach a server. How do you investigate?', 'Does the name resolve (dig)? Does it answer (ping, though that may be blocked)? Is the port open (nc -zv host port)? On the server: is the service listening (ss -tulnp), and does a firewall or cloud security group block it?'],
  ['Network', 2, 'A service listens on 127.0.0.1:3000. Why can nobody reach it from outside?', '127.0.0.1 accepts connections only from the same machine. It must listen on 0.0.0.0 or the real IP. This is a very common mistake in containers.'],
  ['Network', 3, 'What does 10.0.0.0/24 mean?', 'A network where the first 24 bits are fixed. That leaves 8 bits, 256 addresses, of which 254 can be used by machines: 10.0.0.1 to 10.0.0.254.'],
  ['Network', 2, 'What does a 502 error mean?', 'The front server, for example nginx, could not get a valid answer from the app behind it. Check that the app is running and listening on the port nginx expects.'],
  ['Network', 2, 'How do you make SSH safer?', 'Use keys and turn off password login, forbid root login, limit who can connect with a firewall or VPN, keep it updated, and use fail2ban against guessing.'],
  ['Scripting', 1, 'What is the difference between $@ and $# ?', '$@ is all the arguments. $# is how many there are. Use "$@" in quotes so arguments with spaces stay whole.'],
  ['Scripting', 2, 'What does set -euo pipefail do?', '-e stops on an error, -u treats unset variables as errors, pipefail makes a pipeline fail if any part of it fails. It stops scripts from carrying on after something broke.'],
  ['Scripting', 2, 'Single quotes or double quotes?', 'Double quotes fill in $variables and $(commands). Single quotes keep everything exactly as typed.'],
  ['Scripting', 2, 'Write a command to delete .log files older than 30 days.', 'find /var/log/app -type f -name "*.log" -mtime +30 -delete. Run it once without -delete to check the list.'],
  ['Scripting', 3, 'Write a script line that alerts when the disk is above 90%.', 'use=$(df / | awk \'NR==2 {print $5}\' | tr -d %); if [ "$use" -gt 90 ]; then echo "Disk at $use%"; fi'],
  ['Scripting', 2, 'What does */15 9-17 * * 1-5 mean in cron?', 'Every 15 minutes, from 09:00 to 17:45, Monday to Friday.'],
  ['DevOps', 1, 'What is DevOps, in plain words?', 'Developers and operations sharing responsibility for getting software out and keeping it healthy, with automation doing the repetitive parts: building, testing, deploying and monitoring.'],
  ['DevOps', 2, 'What is the difference between a container and a virtual machine?', 'A VM runs a full operating system with its own kernel. A container shares the host kernel and packages only the app and its files, so it is smaller and starts in moments. VMs isolate more strongly.'],
  ['DevOps', 3, 'Which kernel features make containers possible?', 'Namespaces limit what a process can see (its own processes, network, mounts). cgroups limit what it can use (CPU, memory). A layered filesystem such as overlayfs provides the image.'],
  ['DevOps', 2, 'A container keeps restarting. How do you debug it?', 'docker ps -a for the exit code, docker logs for the error, docker inspect for settings. 137 often means it was killed for memory, 127 a command not found, 126 not executable.'],
  ['DevOps', 2, 'What happens in a CI/CD pipeline?', 'A push triggers a build, tests run, an artifact or image is made and stored, then it is deployed to staging and production. Each step passes or fails by exit code.'],
  ['DevOps', 2, 'What is infrastructure as code?', 'Describing servers, networks and settings in files kept in Git, then applying them with tools such as Terraform or Ansible. You can review, repeat and roll back changes.'],
  ['DevOps', 2, 'Where should secrets go?', 'Not in Git or in images. Use a secret manager, or protected CI variables, and give each app only what it needs. If a secret leaks, replace it, because deleting the commit is not enough.'],
  ['DevOps', 3, 'Tell me how you would handle a production incident.', 'Work out who is affected, tell people, and restore service first, often by rolling back. Find the root cause afterwards from logs and metrics. Then write a review without blame, with actions to stop it happening again.']
];

/* ---------- one-minute rush: [need, right command] ---------- */
const R = [
  ['See which folder you are in', 'pwd'], ['Show hidden files too', 'ls -a'], ['List files with sizes and owners', 'ls -l'], ['Go one folder up', 'cd ..'], ['Go to your home folder', 'cd ~'], ['Go back to the previous folder', 'cd -'],
  ['Make a folder and its missing parents', 'mkdir -p a/b/c'], ['Create an empty file', 'touch notes.txt'], ['Rename a file', 'mv old.txt new.txt'], ['Copy a whole folder', 'cp -r site backup'], ['Delete a folder and its contents', 'rm -r cache'],
  ['Add a line to the end of a file', 'echo hi >> f.txt'], ['Replace everything in a file', 'echo hi > f.txt'], ['Show the last lines of a log', 'tail app.log'], ['Watch a log live', 'tail -f app.log'], ['Count lines in a file', 'wc -l app.log'],
  ['Find text inside a file', 'grep ERROR app.log'], ['Search text in every file of a folder', 'grep -r text folder'], ['Show lines that do not match', 'grep -v INFO app.log'], ['Find files by name', 'find . -name "*.log"'], ['Find files over 1 GB', 'find / -size +1G'],
  ['Count repeated lines', 'sort f | uniq -c'], ['Print the first column', "awk '{print $1}' f"], ['Replace a word inside a file', "sed -i 's/a/b/g' f"],
  ['Make a script runnable', 'chmod +x run.sh'], ['Protect a private key', 'chmod 600 id_key'], ['Change who owns a file', 'sudo chown ana file'], ['Add a user to a group safely', 'sudo usermod -aG team ana'],
  ['List all processes', 'ps aux'], ['Ask a process to stop', 'kill 2310'], ['Force a process to stop', 'kill -9 2310'], ['Run something in the background', 'sleep 300 &'], ['See how full the disk is', 'df -h'], ['Size of one folder', 'du -sh folder'], ['Check memory', 'free -h'],
  ['Start a service now', 'systemctl start nginx'], ['Start a service at every boot', 'systemctl enable nginx'], ['Read the log of one service', 'journalctl -u nginx'], ['Test the nginx config', 'nginx -t'], ['Refresh the package list', 'sudo apt update'],
  ['Show your IP address', 'ip a'], ['See which ports are open', 'ss -tulnp'], ['Look up a DNS name', 'dig example.com'], ['See only the response headers', 'curl -I localhost'], ['Log in to another machine', 'ssh you@web01'], ['Copy a file to a server', 'scp f you@web01:/tmp'],
  ['Pack a folder', 'tar -czf a.tar.gz dir'], ['Unpack an archive', 'tar -xzf a.tar.gz'], ['Make a shortcut to a folder', 'ln -s app-v2 current'], ['Print the last exit code', 'echo $?'], ['Edit scheduled jobs', 'crontab -e'], ['Run b only if a worked', 'a && b'], ['Run b only if a failed', 'a || b']
];
const ALL = Z.flatMap((z, zi) => z.levels.map(l => ({ ...l, zone: zi })));
Object.assign(root.LQ, { ZONES: Z, LEVELS: ALL, QUESTIONS: Q.concat(ALL.map(l => [Z[l.zone].name, l.boss ? 3 : l.zone < 3 ? 1 : 2, ...l.qa]).map(q => [{ 'Linux Basics': 'Basics', 'Files and Directories': 'Basics', 'Searching and Pipes': 'Text tools', 'Users and Permissions': 'Permissions', 'Processes and Services': 'Services', 'Networking and SSH': 'Network', 'Bash Scripting': 'Scripting', 'Text Processing': 'Text tools', 'Troubleshooting': 'DevOps' }[q[0]], ...q.slice(1)])), RUSH: R });
})(typeof window !== 'undefined' ? window : globalThis);
