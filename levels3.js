/* DevOps tool missions, extra incidents, interview cards. Joins everything together at the end. */
(function (root) {
'use strict';
const LQ = root.LQ, { D, F, own, M, G, newRepo, cluster, ends } = LQ, { Z, zone, me, home, boss, txt, ran, kit, up, work, rp, tree, commits, y, ready } = root.LQ2;
const P3 = 'DevOps tools', SH = '/home/you/shop', mk = (s, f) => home(s, { shop: own(D(Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, me(v)])))) });
const repo = (s, commitsList, o) => { mk(s); const r = newRepo(s, SH, commitsList, o); work(s); return r; };
const withRemote = (s, r) => { r.rem = { br: { main: r.br.main }, obj: r.obj }; r.url = 'git@github.com:ice/shop.git'; };
const msg = s => { const r = rp(s), h = LQ.gitHead(r); return h ? r.obj[h].msg : ''; }, clean = s => !/<<<<<<<|=======|>>>>>>>/.test(txt(s, SH + '/prices.txt'));

zone(P3, 'Git', 'Git', 'Version control and working in a team.', [
  { id: 'git1', name: 'init, add, commit', view: 'git', setup: s => { kit(s, 'git'); mk(s, { 'index.html': '<h1>Shop</h1>\n', '.env': 'DB_PASSWORD=secret\n' }); work(s); }, intro: [
    ['What git is', 'Git remembers every version of your files. You can go back, see who changed what, and work on the same code as other people without overwriting each other.'],
    ['Three places', 'Your files are in the working folder. `git add` puts a change in the waiting room, called the staging area. `git commit` takes everything in the waiting room and saves it for good, with a message.'],
    ['Never commit secrets', 'Passwords must stay out of git, because git never forgets. List such files in `.gitignore` and git acts as if they are not there.']],
    steps: [
      ['Turn this folder into a git repository.', 'git init', 'git init', s => !!s.git[SH], 'Git keeps its memory in a hidden folder called `.git`.'],
      ['Ask git what it sees.', 'git status', 'git status', (s, l) => /git\s+status/.test(l.cmd) && /Untracked/.test(l.out), 'Two files it does not know yet. One of them holds a password.'],
      ['Tell git to ignore `.env`.', 'echo .env > .gitignore', 'echo .env > .gitignore', s => /^\.env\s*$/m.test(txt(s, SH + '/.gitignore')), 'Check with `git status`: it has disappeared from the list.'],
      ['Stage everything.', 'git add .', 'git add .', s => { const i = rp(s).idx; return 'index.html' in i && '.gitignore' in i && !('.env' in i); }, 'They are in the waiting room.'],
      ['Commit with the message `first version`.', 'git commit -m "first version"', 'git commit -m "first version"', s => commits(s) === 1 && !('.env' in tree(s)), 'Saved for good. Each commit gets an id.'],
      ['Change the page, then look at the difference before you save it.', 'echo "<p>Open</p>" >> index.html, then git diff', 'echo "<p>Open</p>" >> index.html && git diff', (s, l) => /git\s+diff/.test(l.cmd) && /^\S*\+/m.test(l.out) && /index/.test(l.out), 'Green lines with `+` are new, red lines with `-` are gone.'],
      ['Stage and commit the change.', 'git commit -am "add opening note"', 'git commit -am "add opening note"', s => commits(s) === 2 && /<h1>/.test(tree(s)['index.html'] || ''), '`-a` stages files git already knows.'],
      ['Read the history, one line per commit.', 'git log --oneline', 'git log --oneline', ran(/git\s+log/), 'The newest is on top.']],
    qa: ['What is the staging area in git?', 'A place between your files and the history. git add puts chosen changes there, and git commit saves exactly those. It lets you make small, clear commits.'] },
  { id: 'git2', name: 'Branches', view: 'git', setup: s => repo(s, [['first version', { 'index.html': '<h1>Shop</h1>\n' }], ['add prices', { 'prices.txt': 'tea 3\n' }]]), intro: [
    ['A branch is a side road', 'You try something on a branch while `main` stays working. If it is good, you merge it back. If not, you delete it.'],
    ['HEAD', '`HEAD` is git\'s word for where you are now. When you switch branches, git swaps the files in your folder.']],
    steps: [
      ['Create a branch called `banner` and switch to it.', 'git switch -c banner', 'git switch -c banner', s => rp(s).head === 'banner', 'Older guides write `git checkout -b banner`. It does the same.'],
      ['Create `banner.txt` with any text and commit it.', 'echo SALE > banner.txt, then git add . and git commit -m "add banner"', 'echo SALE > banner.txt && git add . && git commit -m "add banner"', s => rp(s).head === 'banner' && 'banner.txt' in tree(s), 'This commit exists only on your branch.'],
      ['Go back to `main` and look at the files.', 'git switch main, then ls', 'git switch main && ls', (s, l) => rp(s).head === 'main' && /ls/.test(l.cmd) && !/banner/.test(l.out), 'The banner is gone. It is safe on the other branch.'],
      ['Merge `banner` into `main`.', 'git merge banner', 'git merge banner', s => rp(s).head === 'main' && 'banner.txt' in tree(s), 'Fast-forward: `main` had no new commits, so git only moved it ahead.'],
      ['Delete the branch. It has done its job.', 'git branch -d banner', 'git branch -d banner', s => !rp(s).br.banner && 'banner.txt' in tree(s), 'The commits stay, only the name is gone.']],
    qa: ['What is the difference between merge and rebase?', 'Merge joins two branches and keeps the history as it happened, often with a merge commit. Rebase moves your commits on top of the other branch, so history is a straight line. Do not rebase commits other people already use.'] },
  { id: 'git3', name: 'Merge conflicts', view: 'git', setup: s => { const r = repo(s, [['prices', { 'prices.txt': 'tea 3\ncoffee 4\n' }]]); s.run('git switch -c maya; sed -i "s/coffee 4/coffee 5/" prices.txt; git commit -am "maya: coffee costs 5"; git switch main; sed -i "s/coffee 4/coffee 6/" prices.txt; git commit -am "raise coffee to 6"'); s.hist = []; s.stages = []; s.code = 0; void r; }, intro: [
    ['What a conflict is', 'You and Maya changed the same line in different ways. Git will not guess who is right. It stops and asks you.'],
    ['How it looks', 'Git writes both versions into the file. Your version is between `<<<<<<<` and `=======`. The other version is between `=======` and `>>>>>>>`.'],
    ['How to fix it', 'Edit the file so it holds what you want, and remove the three marker lines. Then `git add` the file and `git commit`.']],
    steps: [
      ['Merge the branch `maya` into `main`.', 'git merge maya', 'git merge maya', s => !!rp(s).merge, 'Conflict. Do not panic, nothing is lost.'],
      ['Look at the file.', 'cat prices.txt', 'cat prices.txt', (s, l) => /cat|less|head/.test(l.cmd) && /<<<<<<</.test(l.out), 'Yours says 6, Maya\'s says 5.'],
      ['You asked Maya, and 5 is right. Edit the file so it says `coffee 5`, with no marker lines left.', 'nano prices.txt and leave only:\n\ntea 3\ncoffee 5', 'nano prices.txt', s => clean(s) && /^tea 3\s*$/m.test(txt(s, SH + '/prices.txt')) && /^coffee 5\s*$/m.test(txt(s, SH + '/prices.txt')) && !/coffee 6/.test(txt(s, SH + '/prices.txt')), 'A human decided. That is all a conflict needs.', 'tea 3\ncoffee 5\n'],
      ['Tell git it is solved, and finish the merge.', 'git add prices.txt, then git commit -m "merge maya"', 'git add prices.txt && git commit -m "merge maya"', s => !rp(s).merge && /coffee 5/.test(tree(s)['prices.txt']) && commits(s) === 4, 'Both histories are joined.'],
      ['See how the two lines came together.', 'git log --oneline --graph', 'git log --oneline --graph', ran(/git\s+log/), 'Small commits and frequent merges keep conflicts small.']],
    qa: ['How do you resolve a merge conflict?', 'git status shows the files. Open them, choose the right content, remove the markers, test, then git add and git commit. If it gets messy, git merge --abort takes you back.'] },
  { id: 'git4', name: 'restore, revert, stash', view: 'git', setup: s => repo(s, [['first version', { 'index.html': '<h1>Shop</h1>\n' }], ['add cart', { 'cart.js': 'cart()\n' }], ['new checkout', { 'checkout.js': 'broken(\n' }]]), intro: [
    ['Which undo?', 'It depends on where the mistake is. In your folder: `git restore`. In the waiting room: `git restore --staged`. In a commit that others have: `git revert`. In a commit only you have: `git reset`.'],
    ['Safe and unsafe', '`git revert` makes a new commit that does the opposite. History stays true, so it is safe on shared branches. `git reset --hard` erases changes, so think twice.'],
    ['Put it aside', '`git stash` hides unfinished work for a moment. `git stash pop` brings it back.']],
    steps: [
      ['Damage a file: overwrite `index.html` with junk. Then bring it back.', 'echo oops > index.html, then git restore index.html', 'echo oops > index.html && git restore index.html', (s, l) => /git\s+(restore|checkout)/.test(l.cmd) && /<h1>Shop/.test(txt(s, SH + '/index.html')), 'Back to the last saved version.'],
      ['The commit `new checkout` broke the live site. Undo it with a new commit.', 'git revert HEAD', 'git revert HEAD', s => /^Revert/.test(msg(s)) && !('checkout.js' in tree(s)) && 'cart.js' in tree(s), 'The bad commit is still in the history, with its opposite on top. This is how you undo in a team.'],
      ['You started work on the cart when something urgent came in. Change `cart.js`, then stash it.', 'echo "// todo" >> cart.js, then git stash', 'echo "// todo" >> cart.js && git stash', s => rp(s).st.length === 1 && !/todo/.test(txt(s, SH + '/cart.js')), 'Your folder is clean again.'],
      ['The urgent thing is done. Bring your work back.', 'git stash pop', 'git stash pop', s => rp(s).st.length === 0 && /todo/.test(txt(s, SH + '/cart.js')), 'As if nothing happened.'],
      ['Show the list of every move `HEAD` has made.', 'git reflog', 'git reflog', ran(/git\s+reflog/), 'The last safety net. Even "lost" commits can be found here for weeks.']],
    qa: ['What is the difference between git reset and git revert?', 'revert adds a new commit that undoes an old one, so it is safe on shared branches. reset moves the branch back and rewrites history. --soft keeps changes staged, --hard throws them away.'] },
  { id: 'git5', name: 'Remotes, push, pull', view: 'git', setup: s => { const r = repo(s, [['first version', { 'index.html': '<h1>Shop</h1>\n' }]]); withRemote(s, r); const id = 'c0ffee1'; r.obj[id] = { id, msg: 'maya: add footer', t: { 'index.html': '<h1>Shop</h1>\n', 'footer.html': '<p>Iceberg Ltd</p>\n' }, p: [r.br.main], n: ++r.n }; r.rem.br.main = id; }, intro: [
    ['The shared copy', 'GitHub or GitLab holds a copy of the repository that the whole team can reach. Git calls it `origin`. `git push` sends your commits there, and `git pull` brings the others\' commits to you.'],
    ['Pull requests', 'In most teams nobody pushes to `main` directly. You push a branch, open a pull request, someone reviews it, and then it is merged.']],
    steps: [
      ['See which remote this repository has.', 'git remote -v', 'git remote -v', ran(/git\s+remote/), '`origin` is only a nickname for that address.'],
      ['Create `hours.txt`, commit it, and try to push.', 'echo "9 to 5" > hours.txt && git add . && git commit -m "add hours", then git push', 'echo "9 to 5" > hours.txt && git add . && git commit -m "add hours"; git push', (s, l) => /git\s+push/.test(l.cmd) && /rejected/.test(l.err), 'Rejected. Maya pushed something while you were working. Git protects the team from you overwriting it.'],
      ['Bring in the new commits.', 'git pull --no-rebase', 'git pull --no-rebase', s => 'footer.html' in tree(s) && 'hours.txt' in tree(s), 'Maya\'s footer and your hours are now together. You both had new commits, so a plain `git pull` would stop and ask how to join them: `--no-rebase` merges, `--rebase` puts yours on top.'],
      ['Push again.', 'git push', 'git push', s => { const r = rp(s); return r.rem && r.rem.br.main === r.br.main && 'hours.txt' in tree(s); }, 'Now the team has your work.'],
      ['Do it the team way: create a branch `contact`, commit a file there, and push the branch.', 'git switch -c contact, create a file, git add ., git commit -m "add contact", git push -u origin contact', 'git switch -c contact && echo mail > contact.txt && git add . && git commit -m "add contact" && git push -u origin contact', s => !!(rp(s).rem && rp(s).rem.br.contact), 'On GitHub you would now open a pull request for this branch.']],
    qa: ['What is the difference between git fetch and git pull?', 'fetch downloads new commits but does not touch your files. pull is fetch plus merge (or rebase). fetch first is safer if you want to look before you mix.'] }
]);

zone(P3, 'Docker', 'Docker', 'Containers, images and Compose.', [
  { id: 'dk1', name: 'Run containers', view: 'docker', setup: s => kit(s, 'docker.io'), intro: [
    ['"It works on my machine"', 'An app needs the right version of everything around it. Docker packs the app with all of that into one box, so it runs the same on every machine.'],
    ['Image and container', 'An image is the packed box, like a recipe. A container is a running copy of it, like the cake. You can make many containers from one image.'],
    ['Opening a door', 'A container has its own network. `-p 8080:80` connects port 8080 of your machine to port 80 inside. The order is outside first, then inside.']],
    steps: [
      ['Check that Docker works with the test image `hello-world`.', 'docker run hello-world', 'docker run hello-world', (s, l) => /Hello from Docker/.test(l.out), 'The image was not here, so Docker downloaded it. It said hello and ended.'],
      ['Run `nginx` in the background with the name `web`. Open port 8080 outside to port 80 inside.', 'docker run -d --name web -p 8080:80 nginx', 'docker run -d --name web -p 8080:80 nginx', s => { const c = up(s, 'web'); return c && c.ports.some(p => p[0] === 8080 && p[1] === 80); }, '`-d` means detached: it runs without holding your terminal.'],
      ['Visit it.', 'curl localhost:8080', 'curl localhost:8080', (s, l) => /curl/.test(l.cmd) && /nginx/.test(l.out), 'A web server, with nothing installed on the machine itself.'],
      ['List the running containers, then list all of them, including the stopped ones.', 'docker ps, then docker ps -a', 'docker ps && docker ps -a', (s, l) => /ps\s+(-\w*a|--all)/.test(l.cmd) && /Exited/.test(l.out), '`hello-world` is there with `Exited (0)`. Code 0 means it ended well.'],
      ['Stop `web` and remove it.', 'docker stop web, then docker rm web', 'docker stop web && docker rm web', s => !s.dk.ctr.some(c => c.name === 'web') && s.dk.images['nginx:latest'], 'The container is gone, but the image stays. A new one starts in a second.']],
    qa: ['What is the difference between an image and a container?', 'An image is a read-only package with the app and everything it needs. A container is a running instance of it with its own writable layer. Many containers can come from one image.'] },
  { id: 'dk2', name: 'Logs, exec, volumes', view: 'docker', setup: s => { kit(s, 'docker.io'); s.run('docker run -d --name web -p 8080:80 nginx'); s.hist = []; s.stages = []; s.code = 0; }, intro: [
    ['Containers fail too', 'The steps are always the same: is it running, what does the log say, what does it look like inside.'],
    ['Settings from outside', 'Apps in containers get their settings through environment variables: `-e NAME=value`.'],
    ['Containers forget', 'When you remove a container, everything written inside it is lost. A volume is storage that survives: `-v name:/path/inside`.']],
    steps: [
      ['Start a database: image `postgres`, name `db`, in the background.', 'docker run -d --name db postgres', 'docker run -d --name db postgres', s => s.dk.ctr.some(c => c.name === 'db'), 'It printed an id, so it looks fine. Is it?'],
      ['Check if it is running.', 'docker ps -a', 'docker ps -a', (s, l) => /docker\s+ps/.test(l.cmd) && /Exited \(1\)/.test(l.out), '`Exited (1)`: it crashed right away.'],
      ['Ask why.', 'docker logs db', 'docker logs db', (s, l) => /logs/.test(l.cmd) && /POSTGRES_PASSWORD/.test(l.out), 'The log says exactly what is missing.'],
      ['Remove it and start it again with a password and a volume called `pgdata` on `/var/lib/postgresql/data`.', 'docker rm db, then docker run -d --name db -e POSTGRES_PASSWORD=ice -v pgdata:/var/lib/postgresql/data postgres', 'docker rm db && docker run -d --name db -e POSTGRES_PASSWORD=ice -v pgdata:/var/lib/postgresql/data postgres', s => { const c = up(s, 'db'); return c && c.env.POSTGRES_PASSWORD && c.vols.some(v => /^pgdata:/.test(v)); }, 'The data now lives in `pgdata`, even if the container is removed.'],
      ['Run `whoami` inside the `web` container.', 'docker exec web whoami', 'docker exec web whoami', (s, l) => /docker\s+exec/.test(l.cmd) && /root/.test(l.out), 'Inside, you are root. For a real session use `docker exec -it web bash`.']],
    qa: ['A container exits right after it starts. How do you debug it?', 'docker ps -a for the exit code, docker logs for the reason, docker inspect for the settings. Common causes are a missing environment variable, a wrong command, or a main process that ends. Code 137 often means out of memory.'] },
  { id: 'dk3', name: 'Dockerfile and build', view: 'docker', setup: s => { kit(s, 'docker.io'); mk(s, { 'app.py': '# tiny shop\nport = 5000\nmessage = "Welcome to the iceberg shop"\nserve(port, message)\n', 'requirements.txt': 'flask==3.0\n' }); work(s); }, intro: [
    ['The Dockerfile', 'A Dockerfile is a list of steps to build an image. `FROM` picks a base, `WORKDIR` a folder, `COPY` brings files in, `RUN` runs a command while building, and `CMD` says what to start.'],
    ['Layers', 'Every line makes a layer, and Docker keeps finished layers. If a line did not change, it is reused. So copy things that rarely change first. That makes builds fast.'],
    ['Small and safe', 'Use a small base such as `python:3.12-slim`. Do not run as root. `USER` switches to another user.']],
    steps: [
      ['Write a `Dockerfile` for `app.py`. Base it on `python:3.12-slim`, work in `/app`, install the requirements, copy the rest, and start with `python app.py`.', 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nUSER nobody\nEXPOSE 5000\nCMD ["python", "app.py"]', 'nano Dockerfile', s => { const t = txt(s, SH + '/Dockerfile'); return /^FROM python/m.test(t) && /^WORKDIR/m.test(t) && /^COPY/m.test(t) && /^CMD.*app\.py/m.test(t); }, 'The requirements are copied before the code. When only the code changes, the slow install is skipped.', 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nUSER nobody\nEXPOSE 5000\nCMD ["python", "app.py"]\n'],
      ['Build it with the name `shop` and the tag `1.0`.', 'docker build -t shop:1.0 . (the dot at the end is part of it)', 'docker build -t shop:1.0 .', s => !!s.dk.images['shop:1.0'], 'The dot means: use the files in this folder.'],
      ['Run it as `shop`, with port 5000 open on both sides.', 'docker run -d --name shop -p 5000:5000 shop:1.0', 'docker run -d --name shop -p 5000:5000 shop:1.0', s => { const c = up(s, 'shop'); return c && c.ports.some(p => p[0] === 5000 && p[1] === 5000); }, 'Your app, in a box.'],
      ['Visit it.', 'curl localhost:5000', 'curl localhost:5000', (s, l) => /Welcome/.test(l.out) && /curl/.test(l.cmd), 'This same box would run on any server in the world.'],
      ['Compare the sizes of the images you have.', 'docker images', 'docker images', ran(/docker\s+(images|image ls)/), 'Slim and alpine images download faster and have fewer holes to patch.']],
    qa: ['How do you make a Docker image smaller?', 'Use a slim or alpine base, use multi-stage builds so build tools stay out of the final image, combine RUN lines and clean caches, and add a .dockerignore file.'] },
  { id: 'dk4', name: 'Docker Compose', view: 'docker', setup: s => { kit(s, 'docker.io'); mk(s); work(s); }, intro: [
    ['One app, many boxes', 'A real app is a web server, a database, maybe a cache. Starting each by hand gets old quickly. Docker Compose describes all of them in one file.'],
    ['YAML', 'The file is written in YAML. Spaces show what belongs to what. Never use tabs, and always put a space after the colon. You will meet YAML everywhere in DevOps.'],
    ['Names are addresses', 'Containers in the same Compose file can reach each other by name. The web app finds the database at the address `db`.']],
    steps: [
      ['Write `compose.yaml` with two services. `web` uses `nginx` on port 8080:80 and depends on `db`. `db` uses `postgres` with a `POSTGRES_PASSWORD`.', 'services:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"\n    depends_on:\n      - db\n  db:\n    image: postgres\n    environment:\n      POSTGRES_PASSWORD: ice', 'nano compose.yaml', s => { const S = (y(s, SH + '/compose.yaml').services) || (y(s, SH + '/docker-compose.yml').services) || {}; return S.web && S.db && /nginx/.test(S.web.image) && /postgres/.test(S.db.image) && S.web.ports && JSON.stringify(S.db.environment || '').includes('POSTGRES_PASSWORD'); }, 'A whole system in eleven lines.', 'services:\n  web:\n    image: nginx\n    ports:\n      - "8080:80"\n    depends_on:\n      - db\n  db:\n    image: postgres\n    environment:\n      POSTGRES_PASSWORD: ice\n'],
      ['Start everything in the background.', 'docker compose up -d', 'docker compose up -d', s => up(s, 'shop-web-1') && up(s, 'shop-db-1'), 'The database started first, because `web` depends on it.'],
      ['Check the state of both.', 'docker compose ps', 'docker compose ps', ran(/compose\s+ps/), 'Both are up.'],
      ['Read the logs of all services at once.', 'docker compose logs', 'docker compose logs', ran(/compose\s+logs/), 'Each line starts with the name of its container.'],
      ['Take everything down again.', 'docker compose down', 'docker compose down', (s, l) => /compose\s+down/.test(l.cmd) && !s.dk.ctr.length, 'Anyone who has this file can start the same system with one command.']],
    qa: ['When would you use Docker Compose and when Kubernetes?', 'Compose is for one machine: development, tests, small setups. Kubernetes runs containers over many machines, replaces broken ones, scales and does rolling updates.'] }
]);

const CI1 = 'name: ci\non: push\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Run tests\n        run: bash test.sh\n';
const CI2 = CI1 + '  deploy:\n    needs: test\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - name: Deploy\n        run: bash deploy.sh\n';
const ciFiles = { 'price.txt': '5\n', 'test.sh': '#!/bin/bash\nprice=$(cat price.txt)\nif [ "$price" -gt 0 ]; then\n  echo "price test passed"\nelse\n  echo "price test FAILED: price is $price"\n  exit 1\nfi\n', 'deploy.sh': '#!/bin/bash\necho "shop deployed"\n' };
const jobs = s => y(s, SH + '/.github/workflows/ci.yml').jobs || {}, last = s => s.ghub.runs[0];
zone(P3, 'CI/CD', 'CI/CD', 'Automatic tests and deployment with GitHub Actions.', [
  { id: 'ci1', name: 'First pipeline', view: 'ci', setup: s => withRemote(s, repo(s, [['shop with a test', ciFiles]])), intro: [
    ['What CI means', 'CI is continuous integration. Every time someone pushes code, a fresh machine downloads it and runs the tests. Mistakes are found in minutes, not at release time.'],
    ['What CD means', 'CD is continuous delivery or deployment. If the tests pass, the same pipeline ships the new version.'],
    ['GitHub Actions', 'The pipeline is a YAML file in `.github/workflows`. It has jobs, and each job has steps. Every job starts on an empty machine, so the first step is nearly always to get your code with `actions/checkout`.']],
    steps: [
      ['Run the test yourself first.', 'bash test.sh', 'bash test.sh', (s, l) => /test\.sh/.test(l.cmd) && /passed/.test(l.out), 'It passes here. Now let a robot do it.'],
      ['Create the folder `.github/workflows`.', 'mkdir -p .github/workflows', 'mkdir -p .github/workflows', s => !!s.node(SH + '/.github/workflows'), 'GitHub only looks in this exact folder.'],
      ['Write `.github/workflows/ci.yml`. On every push, a job `test` should check out the code and run `bash test.sh`.', CI1, 'nano .github/workflows/ci.yml', s => { const j = jobs(s).test; return j && Array.isArray(j.steps) && j.steps.some(q => q && /checkout/.test(q.uses || '')) && j.steps.some(q => q && /test\.sh/.test(q.run || '')) && /push/.test(txt(s, SH + '/.github/workflows/ci.yml')); }, '`runs-on` picks the kind of machine.', CI1],
      ['Commit it and push.', 'git add . && git commit -m "add ci" && git push', 'git add . && git commit -m "add ci" && git push', s => s.ghub.runs.length > 0, 'The push started a run.'],
      ['Look at the result.', 'gh run view', 'gh run view', (s, l) => /gh\s+run/.test(l.cmd) && last(s) && last(s).ok && l.code === 0, 'Green. From now on every push is checked.']],
    qa: ['What is the difference between continuous delivery and continuous deployment?', 'In both, every change is built and tested automatically. In delivery a person presses the button for production. In deployment it goes live by itself when the tests pass.'] },
  { id: 'ci2', name: 'Test and deploy jobs', view: 'ci', setup: s => { const r = repo(s, [['shop with a test', { ...ciFiles, '.github/workflows/ci.yml': CI1 }]]); withRemote(s, r); }, intro: [
    ['Jobs in order', 'Jobs run at the same time unless you say otherwise. `needs: test` makes a job wait, and it is skipped if `test` fails. That is how you stop broken code from going live.'],
    ['A red pipeline is good news', 'It caught the problem before a customer did. Read the log of the failed step, fix it, push again.']],
    steps: [
      ['Add a second job `deploy` to `.github/workflows/ci.yml`. It needs `test`, checks out the code and runs `bash deploy.sh`.', 'Add this below the test job:\n\n' + CI2.slice(CI1.length), 'nano .github/workflows/ci.yml', s => { const j = jobs(s); return j.test && j.deploy && [].concat(j.deploy.needs || []).includes('test') && (j.deploy.steps || []).some(q => q && /deploy\.sh/.test(q.run || '')); }, 'Now there is a gate between test and live.', CI2],
      ['Commit and push, and look at the run.', 'git commit -am "add deploy" && git push, then gh run view', 'git commit -am "add deploy" && git push && gh run view', (s, l) => /gh\s+run/.test(l.cmd) && last(s) && last(s).ok && last(s).jobs.length === 2, 'Tested, then deployed.'],
      ['Break it on purpose. Put `0` in `price.txt`, commit and push.', 'echo 0 > price.txt && git commit -am "free tea" && git push', 'echo 0 > price.txt && git commit -am "free tea" && git push', s => last(s) && !last(s).ok, 'A run just turned red.'],
      ['Find out what failed, and what happened to the deploy.', 'gh run view', 'gh run view', (s, l) => /gh\s+run\s+view/.test(l.cmd) && /FAILED/.test(l.out) && /skipped/.test(l.out), '`deploy` was skipped. Free tea never reached the customers.'],
      ['Fix the price and push again until it is green.', 'echo 5 > price.txt && git commit -am "fix price" && git push', 'echo 5 > price.txt && git commit -am "fix price" && git push', s => s.ghub.runs.length >= 2 && last(s).ok && last(s).jobs.length === 2 && /^[1-9]/.test(tree(s)['price.txt']), 'Green again. `git revert HEAD` would have worked too.']],
    qa: ['What stages does a good pipeline have?', 'Check out, lint, unit tests, build an image, scan it, push it to a registry, deploy to a test stage, run quick checks, then production, with a fast way to roll back.'] }
]);

const KY = 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: shop\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: shop\n  template:\n    metadata:\n      labels:\n        app: shop\n    spec:\n      containers:\n        - name: shop\n          image: nginx:1.27\n          ports:\n            - containerPort: 80\n', SY = 'apiVersion: v1\nkind: Service\nmetadata:\n  name: shop\nspec:\n  type: NodePort\n  selector:\n    app: shop\n  ports:\n    - port: 80\n      targetPort: 80\n      nodePort: 30080\n';
const quiet = s => { s.hist = []; s.stages = []; s.code = 0; };
zone(P3, 'Kubernetes', 'Kubernetes', 'Run, scale and update containers on many machines.', [
  { id: 'k1', name: 'Pods and deployments', view: 'kube', setup: s => { cluster(s); }, intro: [
    ['Why Kubernetes?', 'Docker runs containers on one machine. If that machine dies, they are gone. Kubernetes runs them on many machines and replaces whatever breaks. People write it K8s.'],
    ['You say what you want', 'You do not say "start this". You say "I want three copies". Kubernetes compares that wish with reality, again and again, and fixes the difference.'],
    ['The words', 'A node is a machine. A pod is one running copy, usually one container. A deployment is the wish: which image, how many copies. `kubectl` is how you talk to it.']],
    steps: [
      ['See the machines in the cluster.', 'kubectl get nodes', 'kubectl get nodes', (s, l) => /node-1/.test(l.out), 'Three machines, all ready.'],
      ['Create a deployment called `web` with the image `nginx:1.27`.', 'kubectl create deployment web --image=nginx:1.27', 'kubectl create deployment web --image=nginx:1.27', s => ready(s, 'web') >= 1, 'You wished for one copy, and here it is.'],
      ['Ask for three copies.', 'kubectl scale deployment web --replicas=3', 'kubectl scale deployment web --replicas=3', s => s.kube.deps.web && s.kube.deps.web.replicas === 3 && ready(s, 'web') === 3, 'They are spread over the machines.'],
      ['Delete one pod. Copy its name from `kubectl get pods`.', 'kubectl get pods, then kubectl delete pod NAME', 'kubectl delete $(kubectl get pods -o name | head -1)', s => !!s.kube.healed, 'You asked for three, so three is what you get. A new one is already there.'],
      ['List the pods and the machine each one runs on.', 'kubectl get pods -o wide', 'kubectl get pods -o wide', (s, l) => /get\s+(po|pods?)/.test(l.cmd) && /node-/.test(l.out), 'If `node-2` caught fire, its pods would move to the others.']],
    qa: ['What is the difference between a pod and a deployment?', 'A pod is the smallest unit, one or more containers that run together. It does not come back if it dies. A deployment keeps the number of pods you asked for and handles updates and rollbacks.'] },
  { id: 'k2', name: 'Services', view: 'kube', setup: s => { cluster(s); s.run('kubectl create deployment web --image=nginx:1.27 --replicas=3'); quiet(s); }, intro: [
    ['The problem', 'Pods come and go, and each new one has a new address. Nobody can keep up with that.'],
    ['A service', 'A service is one fixed address in front of many pods. It finds them by label, for example `app=web`, and shares the visitors between them.'],
    ['Three kinds', '`ClusterIP` works only inside the cluster. `NodePort` opens a port on every machine. `LoadBalancer` asks the cloud for a public address.']],
    steps: [
      ['Put a service in front of `web`: port 80, type NodePort.', 'kubectl expose deployment web --port=80 --type=NodePort', 'kubectl expose deployment web --port=80 --type=NodePort', s => s.kube.svcs.web && s.kube.svcs.web.type === 'NodePort' && ends(s.kube, s.kube.svcs.web).length === 3, 'The picture shows which pods stand behind it.'],
      ['Find the port it opened.', 'kubectl get services', 'kubectl get services', (s, l) => /get\s+(svc|services?|all)/.test(l.cmd) && /30080/.test(l.out), '`80:30080` means: 80 inside, 30080 outside.'],
      ['Visit it. Do it two or three times.', 'curl localhost:30080', 'curl localhost:30080', (s, l) => /curl/.test(l.cmd) && /Hello from web/.test(l.out), 'A different pod answers each time. That is load balancing.'],
      ['See which addresses are behind the service.', 'kubectl get endpoints', 'kubectl get endpoints', (s, l) => /10\.244/.test(l.out), 'If this list is empty, the labels do not match. Remember that for later.']],
    qa: ['How does a Kubernetes service find its pods?', 'By labels. The service has a selector, and every ready pod with those labels becomes an endpoint. An empty endpoints list means the labels do not match or no pod is ready.'] },
  { id: 'k3', name: 'Rolling update and rollback', view: 'kube', setup: s => { cluster(s); s.run('kubectl create deployment web --image=nginx:1.26 --replicas=3'); quiet(s); }, intro: [
    ['Rolling update', 'When you change the image, Kubernetes starts a new pod first and stops an old one only when the new one works. Visitors notice nothing.'],
    ['If the new version is broken', 'The new pods never become ready, so the old ones stay. Then you go back with `kubectl rollout undo`.']],
    steps: [
      ['Update `web` to `nginx:1.27`. The container is called `nginx`.', 'kubectl set image deployment/web nginx=nginx:1.27', 'kubectl set image deployment/web nginx=nginx:1.27', s => s.kube.deps.web.image === 'nginx:1.27' && ready(s, 'web') === 3, 'All pods are new.'],
      ['Check that the rollout finished.', 'kubectl rollout status deployment/web', 'kubectl rollout status deployment/web', ran(/rollout\s+status/), 'Pipelines use this command to know whether a deployment worked.'],
      ['Now make a typing mistake: set the image to `nginx:typo`.', 'kubectl set image deployment/web nginx=nginx:typo', 'kubectl set image deployment/web nginx=nginx:typo', s => s.kube.deps.web.image === 'nginx:typo', 'Look at the picture. The old pods still work.'],
      ['Find out what is wrong with the new pod.', 'kubectl get pods shows the state. kubectl describe pod NAME shows the reason', 'kubectl get pods', (s, l) => /ImagePullBackOff|Failed to pull/.test(l.out), '`ImagePullBackOff` means the image cannot be downloaded: a wrong name, a wrong tag, or no permission.'],
      ['Go back to the last version that worked.', 'kubectl rollout undo deployment/web', 'kubectl rollout undo deployment/web', s => s.kube.deps.web.image === 'nginx:1.27' && ready(s, 'web') === 3 && s.kube.pods.every(p => p.st === 'Running'), 'Seconds to recover, and no visitor was harmed.']],
    qa: ['How do you roll back a bad deployment in Kubernetes?', 'kubectl rollout undo deployment/name goes back to the previous version. rollout history shows versions, and --to-revision picks one. With GitOps you revert the commit instead.'] },
  { id: 'k4', name: 'YAML manifests', view: 'kube', setup: s => { cluster(s); mk(s); work(s); }, intro: [
    ['Commands are forgotten', 'In real teams nobody types `create` and `scale`. The wish is written in YAML files, kept in git, and sent with `kubectl apply -f`.'],
    ['The four parts', 'Every file has `apiVersion`, `kind`, `metadata` with a name, and `spec` with the details.'],
    ['Labels must match', 'In a deployment, `selector.matchLabels` has to be the same as `template.metadata.labels`. This is the most common mistake of beginners.']],
    steps: [
      ['Write `deploy.yaml`: a Deployment `shop` with 3 replicas of `nginx:1.27` and the label `app: shop`.', KY, 'nano deploy.yaml', s => { const d = y(s, SH + '/deploy.yaml'); return d.kind === 'Deployment' && d.metadata && d.metadata.name === 'shop' && d.spec && d.spec.replicas === 3; }, 'Nobody writes this from memory. Everybody copies and changes it.', KY],
      ['Send it to the cluster.', 'kubectl apply -f deploy.yaml', 'kubectl apply -f deploy.yaml', s => ready(s, 'shop') === 3, 'If you run it again with no changes, nothing happens. That is the point.'],
      ['Write `service.yaml`: a NodePort service `shop` for `app: shop`, port 80, nodePort 30080.', SY, 'nano service.yaml', s => { const d = y(s, SH + '/service.yaml'); return d.kind === 'Service' && d.spec && d.spec.selector && d.spec.selector.app === 'shop'; }, 'Now apply it.', SY],
      ['Apply the service and visit the shop.', 'kubectl apply -f service.yaml, then curl localhost:30080', 'kubectl apply -f service.yaml && curl localhost:30080', (s, l) => /Hello from shop/.test(l.out) && /curl/.test(l.cmd), 'Everything about this app is now in two files.'],
      ['Change the replicas to 5 in the file and apply it again.', "sed -i 's/replicas: 3/replicas: 5/' deploy.yaml, then kubectl apply -f deploy.yaml", "sed -i 's/replicas: 3/replicas: 5/' deploy.yaml && kubectl apply -f deploy.yaml", s => ready(s, 'shop') === 5 && /replicas: 5/.test(txt(s, SH + '/deploy.yaml')), 'The file is the truth. If it is in git, you can see who changed what and when.']],
    qa: ['What is GitOps?', 'The desired state of the cluster lives in git. A tool such as Argo CD or Flux compares the cluster with git and applies the difference. Changes go through pull requests, and a rollback is a git revert.'] },
  { id: 'k5', name: 'CrashLoopBackOff', view: 'kube', setup: s => { cluster(s); s.kube.good = ['api:2.1']; s.kube.needs = { api: 'DB_HOST' }; s.write('/tmp/a.yaml', KY.replace(/shop/g, 'api').replace('nginx:1.27', 'api:2.1').replace('replicas: 3', 'replicas: 2')); s.run('kubectl apply -f /tmp/a.yaml'); s.del('/tmp/a.yaml'); quiet(s); }, intro: [
    ['The word everybody meets', '`CrashLoopBackOff` means: the container starts, crashes, is started again, crashes again, and Kubernetes waits longer each time.'],
    ['Where to look', 'First `kubectl get pods` for the state. Then `kubectl describe pod` for events. Then `kubectl logs` for what the app itself said.']],
    steps: [
      ['Look at the pods.', 'kubectl get pods', 'kubectl get pods', (s, l) => /CrashLoopBackOff/.test(l.out), 'The image is fine, or it would say ImagePullBackOff. The app itself crashes.'],
      ['Describe one of the pods.', 'kubectl describe pod NAME. The start of the name is enough: kubectl describe pod api', 'kubectl describe pod api', (s, l) => /describe/.test(l.cmd) && /Events/.test(l.out), 'The events only say it keeps failing. Ask the app.'],
      ['Read the logs of the app.', 'kubectl logs deployment/api', 'kubectl logs deployment/api', (s, l) => /logs/.test(l.cmd) && /DB_HOST/.test(l.out), 'It needs a setting called `DB_HOST` and nobody gave it.'],
      ['Set `DB_HOST` to `db` on the deployment.', 'kubectl set env deployment/api DB_HOST=db', 'kubectl set env deployment/api DB_HOST=db', s => ready(s, 'api') === 2, 'New pods started with the setting. In real life you would also put it in the YAML file, or in a ConfigMap.'],
      ['Check that everything runs.', 'kubectl get pods', 'kubectl get pods', (s, l) => /get\s+(po|pods?|all)/.test(l.cmd) && !/CrashLoop/.test(l.out) && l.code === 0, 'You can now answer one of the most common Kubernetes questions.']],
    qa: ['A pod is in CrashLoopBackOff. What do you do?', 'kubectl describe pod for events and the exit code, kubectl logs, and logs --previous for the crashed one. Usual causes: missing config or secret, wrong command, failing liveness probe, or too little memory (OOMKilled, code 137).'] }
]);

const TF1 = 'resource "aws_instance" "web" {\n  ami           = "ami-0abc123"\n  instance_type = "t3.micro"\n\n  tags = {\n    Name = "web"\n  }\n}\n', TF2 = TF1 + '\nresource "aws_s3_bucket" "backup" {\n  bucket = "iceberg-tf-backup"\n}\n';
const HO = '[web]\nweb01\nweb02\n\n[db]\ndb01\n', PB = '- name: Set up web servers\n  hosts: web\n  become: true\n  tasks:\n    - name: Install nginx\n      apt:\n        name: nginx\n        state: present\n    - name: Start nginx\n      service:\n        name: nginx\n        state: started\n';
const inst = (s, n) => s.cloud.ec2.find(i => i.name === n && i.state === 'running');
zone(P3, 'Cloud', 'Cloud and IaC', 'AWS, Terraform and Ansible.', [
  { id: 'aws1', name: 'AWS S3', view: 'cloud', setup: s => { kit(s, 'awscli'); home(s, { 'backup.tar.gz': me('packed data\n'), site: own(D({ 'index.html': me('<h1>Shop</h1>\n'), 'about.html': me('<h1>About</h1>\n') })) }); }, intro: [
    ['What the cloud is', 'You rent computers and storage by the hour instead of buying them. Amazon calls its cloud AWS. Microsoft has Azure and Google has Google Cloud. The ideas are the same.'],
    ['S3', 'S3 stores files of any size. Files live in buckets, and a bucket name normally has to be unique in the whole world. Addresses look like `s3://bucket/file`.'],
    ['IAM', 'IAM decides who may do what. Give each person and program only what they need. This is called least privilege, and interviewers love to hear it.']],
    steps: [
      ['Check which account you are using.', 'aws sts get-caller-identity', 'aws sts get-caller-identity', (s, l) => /Account/.test(l.out), 'Always check this first. People have deleted the wrong account.'],
      ['Create a bucket called `iceberg-backup`.', 'aws s3 mb s3://iceberg-backup', 'aws s3 mb s3://iceberg-backup', s => !!s.cloud.s3['iceberg-backup'], '`mb` means make bucket.'],
      ['Upload `backup.tar.gz` to it.', 'aws s3 cp backup.tar.gz s3://iceberg-backup/', 'aws s3 cp backup.tar.gz s3://iceberg-backup/', s => { const b = s.cloud.s3['iceberg-backup']; return b && 'backup.tar.gz' in b.files; }, 'The same idea as `cp`, with an address in the cloud.'],
      ['Copy the whole `site` folder with `sync`.', 'aws s3 sync site s3://iceberg-backup', 'aws s3 sync site s3://iceberg-backup', s => { const b = s.cloud.s3['iceberg-backup']; return b && Object.keys(b.files).filter(k => /html/.test(k)).length === 2; }, '`sync` uploads only what changed, so it is quick the second time.'],
      ['List what is in the bucket.', 'aws s3 ls s3://iceberg-backup', 'aws s3 ls s3://iceberg-backup', (s, l) => /s3\s+ls/.test(l.cmd) && /backup\.tar\.gz/.test(l.out), 'Never make a bucket public unless it has to be. Many data leaks started that way.']],
    qa: ['What does least privilege mean?', 'Give a person or program only the permissions it needs, and nothing more. In AWS that means narrow IAM policies, roles instead of long-lived keys, and no daily work as root.'] },
  { id: 'aws2', name: 'AWS EC2, security groups', view: 'cloud', setup: s => { kit(s, 'awscli'); s.cloud.sg = [['22', '0.0.0.0/0']]; s.cloud.ec2.push({ id: 'i-0aa11bb22', type: 't3.large', state: 'running', ip: '3.120.14.9', name: 'old-test' }); }, intro: [
    ['EC2', 'A virtual server in AWS is an EC2 instance. You choose an image (AMI) and a size, such as `t3.micro`. You pay while it runs.'],
    ['Security groups', 'A security group is the firewall around an instance. `0.0.0.0/0` means the whole internet. That is right for a website and wrong for SSH.'],
    ['The network around it', 'A VPC is your private network in the cloud. A public subnet can be reached from the internet, a private one cannot. Databases belong in the private one.']],
    steps: [
      ['List the servers.', 'aws ec2 describe-instances', 'aws ec2 describe-instances', (s, l) => /i-0aa11bb22/.test(l.out), 'A forgotten test server, costing money every hour.'],
      ['Stop `i-0aa11bb22`.', 'aws ec2 stop-instances --instance-ids i-0aa11bb22', 'aws ec2 stop-instances --instance-ids i-0aa11bb22', s => s.cloud.ec2[0].state !== 'running', 'Stopped servers keep their disk. Terminated ones are gone for good.'],
      ['Read the rules of the security group.', 'aws ec2 describe-security-groups', 'aws ec2 describe-security-groups', (s, l) => /0\.0\.0\.0\/0/.test(l.out), 'Port 22 is open to the whole world.'],
      ['Allow HTTPS (port 443) from everywhere. The group id is `sg-0a1`.', 'aws ec2 authorize-security-group-ingress --group-id sg-0a1 --protocol tcp --port 443 --cidr 0.0.0.0/0', 'aws ec2 authorize-security-group-ingress --group-id sg-0a1 --protocol tcp --port 443 --cidr 0.0.0.0/0', s => s.cloud.sg.some(r => r[0] === '443' && r[1] === '0.0.0.0/0'), 'Right for a website.'],
      ['Take away the SSH rule for the whole internet.', 'The same command with revoke instead of authorize, and --port 22', 'aws ec2 revoke-security-group-ingress --group-id sg-0a1 --protocol tcp --port 22 --cidr 0.0.0.0/0', s => !s.cloud.sg.some(r => r[0] === '22' && r[1] === '0.0.0.0/0') && s.cloud.sg.some(r => r[0] === '443'), 'SSH should be reachable only from your office or a VPN.']],
    qa: ['What is the difference between a security group and a network ACL?', 'A security group protects an instance and remembers connections, so replies are allowed automatically. A network ACL protects a whole subnet, has no memory, and can also deny.'] },
  { id: 'tf1', name: 'Terraform basics', view: 'cloud', setup: s => { kit(s, 'terraform', 'awscli'); home(s, { infra: own(D({})) }); s.cwd = '/home/you/infra'; }, intro: [
    ['Clicking does not scale', 'If you make servers by clicking on a website, nobody knows later what was done. With Terraform you describe them in a file. This is infrastructure as code.'],
    ['Three commands', '`terraform init` downloads what it needs. `terraform plan` shows what would change. `terraform apply` does it.'],
    ['The state', 'Terraform remembers what it made in a state file. Teams keep it in shared storage with a lock, so two people cannot change things at the same time.']],
    steps: [
      ['Write `main.tf` with an `aws_instance` called `web`: ami `ami-0abc123`, type `t3.micro`, and a Name tag `web`.', TF1, 'nano main.tf', s => { const t = txt(s, '/home/you/infra/main.tf'); return /resource\s+"aws_instance"\s+"web"/.test(t) && /t3\.micro/.test(t) && /Name\s*=\s*"web"/.test(t); }, 'It reads like a description, not like steps.', TF1],
      ['Prepare the folder.', 'terraform init', 'terraform init', s => s.tf.init, 'It downloaded the AWS provider.'],
      ['See what would happen.', 'terraform plan', 'terraform plan', (s, l) => /plan/.test(l.cmd) && /1 to add/.test(l.out), '`+` means it will be created. Nothing has happened yet.'],
      ['Make it real.', 'terraform apply', 'terraform apply', s => !!inst(s, 'web') && !!s.tf.state['aws_instance.web'], 'The server exists.'],
      ['Run the plan again.', 'terraform plan', 'terraform plan', (s, l) => /plan/.test(l.cmd) && /No changes/.test(l.out), 'The wish and the world are the same, so there is nothing to do. This is called idempotent.']],
    qa: ['What is Terraform state and why does it matter?', 'A file that links your code to real resources. Without it Terraform does not know what it owns. Keep it in remote storage with locking, never in git, because it can hold secrets.'] },
  { id: 'tf2', name: 'Terraform drift', view: 'cloud', setup: s => { kit(s, 'terraform', 'awscli'); home(s, { infra: own(D({ 'main.tf': me(TF1) })) }); s.cwd = '/home/you/infra'; s.run('terraform init; terraform apply'); quiet(s); s.cloud.ec2[0].type = 't3.2xlarge'; }, intro: [
    ['Drift', 'Someone changed a server by hand on the AWS website. Now the file and the world no longer agree. That is called drift.'],
    ['Read the plan', '`+` create, `~` change, `-` destroy. Always read the last line before you say yes. "1 to destroy" should make you stop.']],
    steps: [
      ['Find out what is different.', 'terraform plan', 'terraform plan', (s, l) => /t3\.2xlarge/.test(l.out), 'Someone made it 16 times bigger, and more expensive.'],
      ['Put it back to what the file says.', 'terraform apply', 'terraform apply', s => s.cloud.ec2[0].type === 't3.micro', 'The file wins. If the change was needed, it belongs in the file.'],
      ['Add an `aws_s3_bucket` called `backup` with the bucket name `iceberg-tf-backup` to `main.tf`.', 'Add to main.tf:\n\nresource "aws_s3_bucket" "backup" {\n  bucket = "iceberg-tf-backup"\n}', 'nano main.tf', s => /resource\s+"aws_s3_bucket"\s+"backup"/.test(txt(s, '/home/you/infra/main.tf')) && /aws_instance/.test(txt(s, '/home/you/infra/main.tf')), 'Now tell AWS about it.', TF2],
      ['Apply the change.', 'terraform apply', 'terraform apply', s => !!s.cloud.s3['iceberg-tf-backup'] && !!inst(s, 'web'), 'Only the new thing was made. The server was left alone.'],
      ['List everything Terraform looks after.', 'terraform state list', 'terraform state list', ran(/terraform\s+state\s+list/), 'Two resources.'],
      ['The project is over. Remove all of it.', 'terraform destroy', 'terraform destroy', s => !inst(s, 'web') && !s.cloud.s3['iceberg-tf-backup'], 'Nothing is left behind to pay for. Be very careful with this one at work.']],
    qa: ['What is configuration drift and how do you handle it?', 'Real infrastructure no longer matches the code, usually because of manual changes. terraform plan shows it. Either apply to put it back or move the change into code, and take away manual access.'] },
  { id: 'ans1', name: 'Ansible playbooks', view: 'hosts', setup: s => { kit(s, 'ansible'); home(s, { ops: own(D({ 'hosts.ini': me(HO) })) }); s.cwd = '/home/you/ops'; for (const h of ['web01', 'web02', 'db01']) s.hostsA[h] = { pkgs: [], svc: {}, files: {} }; }, intro: [
    ['Terraform makes servers, Ansible sets them up', 'Ansible logs in over SSH and brings each machine into the state you describe. Nothing has to be installed on those machines.'],
    ['Inventory and playbook', 'The inventory is the list of machines, in groups. The playbook is a YAML file that says what they should look like.'],
    ['Run it twice', 'A good playbook can run again and again. The second time it changes nothing, because all is already as it should be.']],
    steps: [
      ['Read the inventory.', 'cat hosts.ini', 'cat hosts.ini', (s, l) => /\[web\]/.test(l.out), 'Two groups: `web` and `db`.'],
      ['Check that you can reach all machines.', 'ansible all -i hosts.ini -m ping', 'ansible all -i hosts.ini -m ping', (s, l) => (l.out.match(/pong/g) || []).length === 3, 'This is not a network ping. It logs in and checks that Ansible works.'],
      ['Write `site.yml` that installs and starts `nginx` on the `web` group.', PB, 'nano site.yml', s => { const t = txt(s, '/home/you/ops/site.yml'); return /hosts:\s*web/.test(t) && /nginx/.test(t) && /become:\s*(true|yes)/.test(t) && /tasks:/.test(t); }, '`become: true` means use sudo.', PB],
      ['Run it.', 'ansible-playbook -i hosts.ini site.yml', 'ansible-playbook -i hosts.ini site.yml', s => ['web01', 'web02'].every(h => s.hostsA[h].svc.nginx === 'started') && !s.hostsA.db01.pkgs.length, 'Two servers set up. With 200 it would be the same command.'],
      ['Run it a second time and read the last lines.', 'ansible-playbook -i hosts.ini site.yml', 'ansible-playbook -i hosts.ini site.yml', (s, l) => /ansible-playbook/.test(l.cmd) && /changed=0/.test(l.out) && /failed=0/.test(l.out), '`changed=0`. That is the sign of a good playbook.']],
    qa: ['What is the difference between Terraform and Ansible?', 'Terraform creates infrastructure such as servers and networks and tracks it in state. Ansible configures machines that exist: packages, files, services. Many teams use both.'] }
]);

const metrics = () => [['up', { job: 'web', instance: 'web01' }, 1], ['up', { job: 'web', instance: 'web02' }, 0], ['up', { job: 'db', instance: 'db01' }, 1], ['http_requests_total', { service: 'shop', status: '200' }, 48211, 40.2], ['http_requests_total', { service: 'shop', status: '500' }, 932, 8.1], ['http_requests_total', { service: 'search', status: '200' }, 22110, 18.4], ['http_requests_total', { service: 'search', status: '500' }, 3, 0], ['disk_used_percent', { instance: 'web01' }, 41], ['disk_used_percent', { instance: 'db01' }, 93]].map(([n, l, v, r]) => ({ n, l, v, r: r ?? 0 }));
const AL = 'groups:\n  - name: shop\n    rules:\n      - alert: ServerDown\n        expr: up == 0\n        for: 2m\n        labels:\n          severity: page\n        annotations:\n          summary: A server has been down for 2 minutes\n', PQ = 'promtool query instant http://localhost:9090 ';
zone(P3, 'Monitoring', 'Monitoring', 'Prometheus metrics and alerts.', [
  { id: 'prom1', name: 'Prometheus and PromQL', view: 'prom', setup: s => { kit(s, 'prometheus'); s.prom = metrics(); }, intro: [
    ['Metrics, logs, traces', 'Metrics are numbers over time, such as requests per second. Logs are written events. Traces follow one request through many services. Metrics tell you that something is wrong. Logs and traces tell you why.'],
    ['Prometheus and Grafana', 'Prometheus collects the numbers every few seconds. Grafana draws them. The language to ask questions is called PromQL.'],
    ['Reading a metric', '`up{job="web", instance="web01"}` is a name with labels. `up` is 1 if the server answers and 0 if not.'],
    ['Four golden signals', 'Google\'s advice on what to watch: latency (how slow), traffic (how much), errors (how many fail), and saturation (how full).']],
    steps: [
      ['Ask which servers are up.', PQ + "'up'", PQ + "'up'", (s, l) => /web02/.test(l.out) && /web01/.test(l.out), 'One line shows 0: `web02` is down.'],
      ['Show only the ones that are down.', PQ + "'up == 0'", PQ + "'up == 0'", (s, l) => /web02/.test(l.out) && !/web01/.test(l.out), 'This exact line can become an alert.'],
      ['Counters only go up. Use `rate` to get requests per second over the last 5 minutes, for status 500.', PQ + "'rate(http_requests_total{status=\"500\"}[5m])'", PQ + "'rate(http_requests_total{status=\"500\"}[5m])'", (s, l) => /rate/.test(l.cmd) && /500/.test(l.out) && /8\.1/.test(l.out) && !/"200"/.test(l.out), 'The shop fails 8 times a second. The search is fine.'],
      ['Add up all requests per service.', PQ + "'sum by (service) (rate(http_requests_total[5m]))'", PQ + "'sum by (service) (rate(http_requests_total[5m]))'", (s, l) => /sum/.test(l.cmd) && /shop/.test(l.out) && /48\.3/.test(l.out), '48 requests a second, 8 of them errors. About 17 percent of the customers see a failure.'],
      ['Which server has more than 90 percent of its disk used?', PQ + "'disk_used_percent > 90'", PQ + "'disk_used_percent > 90'", (s, l) => /disk_used/.test(l.cmd) && /db01/.test(l.out) && !/web01/.test(l.out), '`db01`. You found it before it broke.']],
    qa: ['What are the four golden signals?', 'Latency, traffic, errors and saturation. If you can only watch four things about a service, watch these.'] },
  { id: 'prom2', name: 'Alert rules', view: 'prom', setup: s => { kit(s, 'prometheus'); s.prom = metrics(); }, intro: [
    ['A good alert', 'It tells you about something users feel, and that a human has to fix now. If nobody has to act, it is not an alert. Too many false alarms and people stop looking. This is called alert fatigue.'],
    ['Wait a little', '`for: 2m` means the problem has to last two minutes. One short hiccup wakes nobody.'],
    ['SLO', 'An SLO is a promise to yourselves, such as "99.9 percent of requests work this month". What is left over, 0.1 percent, is the error budget. If it is used up, you stop new features and fix reliability.']],
    steps: [
      ['Test the rule as a question first: which servers have `up` equal to 0?', PQ + "'up == 0'", PQ + "'up == 0'", (s, l) => /up\s*==\s*0/.test(l.cmd) && /web02/.test(l.out), 'It finds what it should.'],
      ['Write `alerts.yml` with an alert `ServerDown` for `up == 0` that lasts `2m`.', AL, 'nano alerts.yml', s => { const g = y(s, '~/alerts.yml').groups, r = g && g[0] && (g[0].rules || [])[0]; return r && r.alert === 'ServerDown' && /up\s*==\s*0/.test(r.expr || '') && r.for; }, 'The summary is what you will read at 3 in the morning. Make it helpful.', AL],
      ['Check the file for mistakes.', 'promtool check rules alerts.yml', 'promtool check rules alerts.yml', ran(/promtool\s+check\s+rules/), 'Run this in your pipeline, so a broken rule never goes live.']],
    qa: ['What is the difference between SLI, SLO and SLA?', 'An SLI is the measurement, for example the share of good requests. An SLO is your internal goal for it, such as 99.9%. An SLA is the contract with customers, with consequences if you miss it.'] }
]);

/* ================= incidents ================= */
zone(P3, 'DevOps', 'DevOps Troubleshooting', 'Harder incidents, and the final project.', [
  { id: 'ghost', boss, name: 'Disk full, no files', view: 'disk', setup: s => { s.base = 19.2 * G; s.services.shop = { desc: 'Shop API', active: false, enabled: true, cmd: 'shop-api' }; s.startSvc('shop'); const p = s.procs.find(p => p.svc === 'shop'); s.ghost = p.pid; p.held = ['/var/log/shop/access.log', 7.4 * G]; p.onKill = () => { s.base = 11.8 * G; }; }, intro: [
    ['The disk is full, but there is nothing on it', 'Someone already deleted the giant log an hour ago. `df` still says full. `du` finds almost nothing. They called you.'],
    ['Where can 7 GB hide?', 'A deleted file keeps its space while a program still has it open. Think about which tool lists open files.']],
    steps: [
      ['Confirm what `df` says.', 'df -h', 'df -h', ran(/^df/), 'Almost full.'],
      ['Find deleted files that are still open.', 'sudo lsof +L1', 'sudo lsof +L1', (s, l) => /deleted/.test(l.out), '`shop-api` still holds a file of 7.4G that has no name any more.'],
      ['Free the space. Restart the service that holds the file.', 'sudo systemctl restart shop', 'sudo systemctl restart shop', s => s.services.shop.active && !s.procs.some(p => p.pid === s.ghost), 'When the program closed the file, the space came back.'],
      ['Prove it.', 'df -h', 'df -h', (s, l) => /^df/.test(l.cmd) && s.used() / s.disk < 0.8, 'Next time, empty the log instead of deleting it. And set up `logrotate`.']],
    qa: ['You deleted a huge log but the disk is still full. Why?', 'A process still has the file open, so the kernel keeps the space. lsof +L1 shows it. Restart or reload that process. Use logrotate so it does not happen again.'] },
  { id: 'nopods', boss, name: 'Pods run, site is down', view: 'kube', setup: s => { cluster(s); mk(s, { 'deploy.yaml': KY, 'service.yaml': SY.replace('app: shop', 'app: shopp') }); work(s); s.run('kubectl apply -f deploy.yaml; kubectl apply -f service.yaml'); quiet(s); }, intro: [
    ['All pods are running', 'The dashboard is green. Customers see an error page. Yesterday somebody "cleaned up" the YAML files.'],
    ['Follow the request', 'From the visitor to the service, from the service to the pods. Where does the chain break?']],
    steps: [
      ['Confirm the problem on port 30080.', 'curl localhost:30080', 'curl localhost:30080', (s, l) => /curl/.test(l.cmd) && l.cmd.includes('30080') && (l.code !== 0 || /502|no pods/.test(l.out)), 'The service answers, but has nobody to send you to.'],
      ['Find out how many pods stand behind the service.', 'kubectl get endpoints, or kubectl describe service shop', 'kubectl get endpoints', (s, l) => /<none>/.test(l.out), '`<none>`. The pods run, but the service cannot find them.'],
      ['Compare the selector of the service with the labels of the deployment, and fix `service.yaml`.', "kubectl describe service shop shows app=shopp. Fix it: sed -i 's/shopp/shop/' service.yaml", "sed -i 's/shopp/shop/' service.yaml", s => { const d = y(s, SH + '/service.yaml'); return d.spec && d.spec.selector && d.spec.selector.app === 'shop'; }, 'One letter too many.'],
      ['Bring the fix to the cluster.', 'kubectl apply -f service.yaml', 'kubectl apply -f service.yaml', s => ends(s.kube, s.kube.svcs.shop).length === 3, 'Three pods behind it.'],
      ['Prove it.', 'curl localhost:30080', 'curl localhost:30080', (s, l) => /Hello from shop/.test(l.out), 'The site is back.']],
    qa: ['Pods are running but the service does not respond. What do you check?', 'kubectl get endpoints. If it is empty, the selector and labels do not match or pods are not ready. If not, check targetPort against the port the app listens on, then network policies and the ingress.'] },
  { id: 'badrel', boss, name: 'Pipeline is failing', view: 'ci', setup: s => { const r = repo(s, [['shop with a test', { ...ciFiles, '.github/workflows/ci.yml': CI2 }], ['add opening hours', { 'hours.txt': '9 to 5\n' }]]); withRemote(s, r); r.idx = { ...r.idx }; s.run('echo -3 > price.txt; git commit -am "quick price change"; git push'); quiet(s); }, intro: [
    ['The pipeline is red', 'A colleague pushed a "quick" change and left for the weekend. Nobody can release anything until `main` is green.'],
    ['Undo first, ask later', 'Do not try to guess what they meant. Take the change out, get back to green, and talk on Monday.']],
    steps: [
      ['Find out which step failed.', 'gh run view', 'gh run view', (s, l) => /FAILED/.test(l.out), 'The price is -3.'],
      ['See which commit did it.', 'git log --oneline', 'git log --oneline', (s, l) => /git\s+(log|show)/.test(l.cmd) && /quick price/.test(l.out), 'The newest one.'],
      ['Undo that commit in a way that is safe for a shared branch.', 'git revert HEAD', 'git revert HEAD', s => /^Revert/.test(msg(s)) && /^5/.test(tree(s)['price.txt']), 'History stays honest. Not `reset`, because the others already have that commit.'],
      ['Push it and make sure the pipeline is green.', 'git push, then gh run view', 'git push && gh run view', (s, l) => last(s).ok && /gh\s+run/.test(l.cmd), 'Now you may leave for the weekend too.']],
    qa: ['A bad commit reached main. What do you do?', 'git revert it, push, and check that the pipeline is green and the old version is live. Then find out why the tests or the review did not stop it before it got there.'] },
  { id: 'noport', boss, name: 'Container not reachable', view: 'docker', setup: s => { kit(s, 'docker.io'); mk(s, { 'app.py': '# shop\nport = 5000\nhost = "127.0.0.1"\nmessage = "Shop is open"\nserve(host, port, message)\n', Dockerfile: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nCMD ["python", "app.py"]\n' }); work(s); s.run('docker build -t shop:1.0 .; docker run -d --name shop -p 5000:5000 shop:1.0'); quiet(s); }, intro: [
    ['The container is up, the port is open', 'A developer says "it works on my laptop". In Docker nobody can reach it.'],
    ['Whose localhost?', 'Every container has its own network, and its own `127.0.0.1`. If an app listens only there, nobody outside the container can knock.']],
    steps: [
      ['Try to reach the app.', 'curl localhost:5000', 'curl localhost:5000', (s, l) => /curl/.test(l.cmd) && l.code !== 0, 'No answer, although `docker ps` says it is up.'],
      ['Read what the app says about itself.', 'docker logs shop', 'docker logs shop', (s, l) => /127\.0\.0\.1/.test(l.out), 'It serves on `127.0.0.1`, which is only the inside of the container.'],
      ['Fix `app.py` so that it listens on `0.0.0.0`, which means all addresses.', "sed -i 's/127.0.0.1/0.0.0.0/' app.py", "sed -i 's/127.0.0.1/0.0.0.0/' app.py", s => /host\s*=\s*"0\.0\.0\.0"/.test(txt(s, SH + '/app.py')), 'The code is fixed, but the image still has the old file.'],
      ['Build version `1.1` and replace the running container.', 'docker build -t shop:1.1 . && docker rm -f shop && docker run -d --name shop -p 5000:5000 shop:1.1', 'docker build -t shop:1.1 . && docker rm -f shop && docker run -d --name shop -p 5000:5000 shop:1.1', s => { const c = up(s, 'shop'); return c && c.image === 'shop:1.1' && !c.im.local; }, 'You never change a running container. You build a new image and replace it.'],
      ['Prove it.', 'curl localhost:5000', 'curl localhost:5000', (s, l) => /Shop is open/.test(l.out), 'Open to everyone.']],
    qa: ['An app runs in a container but you cannot reach it. What do you check?', 'Is the port published with -p, and to the right inside port? Does the app listen on 0.0.0.0 and not 127.0.0.1? Then docker logs, the host firewall, and the cloud security group.'] },
  { id: 'exam', boss, name: 'Final project: deploy an app', view: 'kube', setup: s => { cluster(s); kit(s, 'git', 'docker.io', 'prometheus'); mk(s, { 'app.py': '# shop 2.0\nport = 5000\nmessage = "Shop 2.0"\nserve(port, message)\n' }); work(s); }, intro: [
    ['The final exam', 'You have an app and an empty cluster. Take it from a file on your machine to a running, reachable service with three copies. This is the whole job in one mission.'],
    ['The path', 'Dockerfile, build, push to a registry, deploy, expose, check. The registry is `registry.iceberg.io`.']],
    steps: [
      ['Save the work in git first: create the repository and make a commit.', 'git init && git add . && git commit -m "shop 2.0"', 'git init && git add . && git commit -m "shop 2.0"', s => commits(s) >= 1, 'Everything starts with a commit.'],
      ['Write a `Dockerfile` for `app.py`.', 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nUSER nobody\nCMD ["python", "app.py"]', 'nano Dockerfile', s => { const t = txt(s, SH + '/Dockerfile'); return /^FROM/m.test(t) && /^COPY/m.test(t) && /^CMD.*app\.py/m.test(t); }, 'Small base, not root.', 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nUSER nobody\nCMD ["python", "app.py"]\n'],
      ['Build it as `registry.iceberg.io/shop:2.0` and push it.', 'docker build -t registry.iceberg.io/shop:2.0 . && docker push registry.iceberg.io/shop:2.0', 'docker build -t registry.iceberg.io/shop:2.0 . && docker push registry.iceberg.io/shop:2.0', s => (s.dk.reg || []).includes('registry.iceberg.io/shop:2.0'), 'The cluster can only run what it can download.'],
      ['Create a deployment `shop` from that image with 3 replicas.', 'kubectl create deployment shop --image=registry.iceberg.io/shop:2.0 --replicas=3', 'kubectl create deployment shop --image=registry.iceberg.io/shop:2.0 --replicas=3', s => ready(s, 'shop') === 3, 'Three copies, spread over three machines.'],
      ['Open it to the outside: port 80, target port 5000, type NodePort.', 'kubectl expose deployment shop --port=80 --target-port=5000 --type=NodePort', 'kubectl expose deployment shop --port=80 --target-port=5000 --type=NodePort', s => { const v = s.kube.svcs.shop; return v && v.type === 'NodePort' && v.target === 5000 && ends(s.kube, v).length === 3; }, 'One address for all three.'],
      ['Visit your shop.', 'curl localhost:30080', 'curl localhost:30080', (s, l) => /Hello from shop/.test(l.out), 'From a file to a live service, by yourself. When you started, you did not know what `pwd` was.']],
    qa: ['Tell me how code gets from your laptop to production.', 'I push to git, a pull request is reviewed, CI tests it and builds an image tagged with the commit, the image is scanned and pushed to a registry, then deployed to a test stage and production with a rolling update. Monitoring watches it, and rollback is one command.'] }
]);

/* ================= interview cards ================= */
const Q = [
  ['Services', 2, 'What are the main sections of a systemd unit file?', '[Unit] for description and ordering, [Service] for ExecStart, User and Restart, [Install] for WantedBy, which says when it starts at boot.'],
  ['Processes', 3, 'How do you read vmstat?', 'r is processes waiting for CPU, b is blocked on disk, si and so are swap in and out, us and sy are CPU in user and kernel, wa is waiting for disk. High wa means a disk problem, high r a CPU problem.'],
  ['Processes', 2, 'What is the difference between SIGTERM and SIGKILL?', 'SIGTERM (15) asks a program to stop, so it can clean up. SIGKILL (9) ends it at once and cannot be caught. Try TERM first.'],
  ['Storage', 2, 'Why use a UUID in /etc/fstab?', 'Device names such as /dev/sdb can change after a reboot or when disks are added. The UUID belongs to the filesystem and stays the same.'],
  ['Storage', 2, 'What does mount -a do and when do you use it?', 'It mounts everything in /etc/fstab that is not mounted yet. Run it after editing the file, so you find mistakes before the next reboot does.'],
  ['Security', 1, 'What is a firewall?', 'Rules that decide which network traffic may come in or go out, usually by port, protocol and address. Block by default and allow only what is needed.'],
  ['Security', 2, 'What is the difference between symmetric and asymmetric encryption?', 'Symmetric uses one shared key and is fast. Asymmetric uses a public and a private key. TLS uses asymmetric to agree on a key, then symmetric for the data.'],
  ['Security', 2, 'How does HTTPS work, briefly?', 'The server sends a certificate signed by a trusted authority. The browser checks it, both sides agree on a session key, and everything after that is encrypted.'],
  ['Security', 3, 'A password was pushed to git. What now?', 'Change the password first, because it must be treated as known. Then remove it from the code, clean the history if needed, check the logs for misuse, and add a secret scanner to the pipeline.'],
  ['Scripting', 2, 'How do you make a script clean up after itself?', 'trap "cleanup command" EXIT near the top. It runs when the script ends, even after an error.'],
  ['Git', 1, 'What does git clone do?', 'It copies a whole repository with its history to your machine and sets the source as the remote called origin.'],
  ['Git', 2, 'What is a pull request for?', 'It asks to merge a branch. Others review the code and CI runs the tests before it reaches main.'],
  ['Git', 2, 'What is cherry-pick?', 'It copies one commit from another branch onto yours. Useful to bring a single fix to a release branch.'],
  ['Git', 3, 'Compare Git Flow and trunk-based development.', 'Git Flow has long-lived develop and release branches. Trunk-based uses one main branch with very short branches and feature flags. Trunk-based suits continuous deployment and has fewer painful merges.'],
  ['Docker', 1, 'What does docker run -d -p 8080:80 nginx do?', 'It starts an nginx container in the background and connects port 8080 of the host to port 80 in the container.'],
  ['Docker', 2, 'What is the difference between CMD and ENTRYPOINT?', 'ENTRYPOINT is the program that always runs. CMD gives default arguments, or a default command, that you can replace on the command line.'],
  ['Docker', 2, 'What is the difference between COPY and ADD?', 'COPY copies files. ADD can also unpack archives and download URLs, which can surprise you. Use COPY unless you need that.'],
  ['Docker', 2, 'What is a volume and why do you need it?', 'Storage that lives outside the container. Data written inside a container is lost when it is removed, so databases need volumes.'],
  ['Docker', 3, 'What is a multi-stage build?', 'A Dockerfile with several FROM lines. One stage compiles, and the final one copies only the result. The image is small and has no build tools in it.'],
  ['Docker', 2, 'What does exit code 137 mean?', '128 plus 9, so it was killed with SIGKILL. Very often it used more memory than its limit.'],
  ['Docker', 3, 'How do you make containers safer?', 'Small trusted base images, no root user, fixed versions, scanning for holes, no secrets in the image, read-only filesystem, and limits on memory and CPU.'],
  ['CI/CD', 1, 'What is CI/CD?', 'CI builds and tests every change automatically. CD brings the tested change to users automatically, or with one button.'],
  ['CI/CD', 2, 'What is an artifact?', 'The result of a build that you deploy, such as a Docker image or a package. Build it once and move the same one through test and production.'],
  ['CI/CD', 2, 'How do you handle secrets in a pipeline?', 'Keep them in the secret store of the CI system or in a vault, pass them as masked variables, give them little power and a short life. Never put them in the YAML or the logs.'],
  ['CI/CD', 3, 'What is the difference between blue-green and canary deployment?', 'Blue-green has two full environments and switches all traffic at once, so going back is instant. Canary sends a small part of the traffic to the new version first and grows it if the numbers look good.'],
  ['CI/CD', 3, 'The pipeline takes 40 minutes. How do you make it faster?', 'Measure the steps first. Cache dependencies and image layers, run tests in parallel, run only what the change touches, put quick checks first, and use bigger runners if it pays off.'],
  ['Kubernetes', 1, 'What is Kubernetes?', 'A system that runs containers over many machines. It places them, restarts them, scales them and updates them, according to the state you describe.'],
  ['Kubernetes', 2, 'What are the parts of the control plane?', 'The API server takes all requests, etcd stores the state, the scheduler chooses a node for each pod, and the controller manager makes reality match the wish. On each node, the kubelet runs the pods.'],
  ['Kubernetes', 2, 'What is the difference between a liveness and a readiness probe?', 'If liveness fails, the container is restarted. If readiness fails, the pod gets no traffic until it is ready again. Mixing them up can cause endless restarts.'],
  ['Kubernetes', 2, 'What is the difference between a ConfigMap and a Secret?', 'Both hold settings outside the image. Secrets are for passwords and keys. They are only base64 encoded by default, so turn on encryption and limit who can read them.'],
  ['Kubernetes', 3, 'When do you use a StatefulSet or a DaemonSet?', 'StatefulSet for things that need a fixed name and their own storage, such as databases. DaemonSet for one pod on every node, such as log collectors.'],
  ['Kubernetes', 3, 'What are requests and limits?', 'A request is what the scheduler reserves for a container. A limit is the most it may use. Over the memory limit it is killed, over the CPU limit it is slowed down.'],
  ['Kubernetes', 2, 'What is an Ingress?', 'A set of rules that sends web traffic from outside to services, by host name or path. It usually also handles HTTPS. It needs an ingress controller, such as nginx.'],
  ['Kubernetes', 3, 'A pod stays Pending. Why?', 'No node can take it. Usually not enough CPU or memory for its request, a taint or a node selector that does not fit, or a volume that is missing. kubectl describe pod shows the reason.'],
  ['Kubernetes', 2, 'What is Helm?', 'A package manager for Kubernetes. A chart holds templates of YAML files, and values fill them in, so one chart works for test and production.'],
  ['Cloud', 1, 'What are regions and availability zones?', 'A region is a place in the world. Each has several zones, which are separate data centres. Spread servers over zones, so one failure does not take you down.'],
  ['Cloud', 2, 'What is a load balancer?', 'It spreads requests over several servers and stops sending them to broken ones. Layer 4 works with connections, layer 7 understands HTTP and can route by path.'],
  ['Cloud', 2, 'What is the difference between vertical and horizontal scaling?', 'Vertical means a bigger machine. Horizontal means more machines. Horizontal has no hard ceiling and survives failures, but the app must not keep state on one machine.'],
  ['Cloud', 2, 'What is a VPC?', 'Your own private network in the cloud, with subnets, routing and firewalls. Public subnets can be reached from the internet, private ones cannot.'],
  ['Cloud', 2, 'What does idempotent mean?', 'Running it many times gives the same result as running it once. Terraform and Ansible work this way, so it is safe to run them again.'],
  ['Cloud', 3, 'How would you cut a cloud bill?', 'Find what costs most, stop what nobody uses, choose smaller sizes based on real usage, scale down at night, use reserved or spot capacity, and move old data to cheap storage.'],
  ['Monitoring', 1, 'What is the difference between logs, metrics and traces?', 'Metrics are numbers over time and show that something is wrong. Logs are events and show details. Traces follow one request through all services and show where time is lost.'],
  ['Monitoring', 2, 'What makes a good alert?', 'It is about something users feel, somebody has to act now, and it says what to do. Everything else belongs on a dashboard.'],
  ['Monitoring', 2, 'How does Prometheus collect data?', 'It pulls. Every few seconds it asks each target for its /metrics page and stores the numbers with labels.'],
  ['Monitoring', 3, 'Why do people prefer percentiles to averages?', 'An average hides the slow ones. If p99 is 4 seconds, one in a hundred requests takes 4 seconds or more, even if the average looks fine.'],
  ['DevOps', 3, 'What are the DORA metrics?', 'How often you deploy, how long a change takes to go live, how many changes fail, and how fast you recover. Together they measure speed and stability.'],
  ['DevOps', 2, 'What is a blameless postmortem?', 'A review after an incident that asks how the system allowed the mistake, not who made it. It ends with concrete actions. People speak openly when nobody is punished.']
];
const R = [
  ['Save and leave vim', ':wq'], ['Leave vim without saving', ':q!'], ['Delete a line in vim', 'dd'], ['Make systemd read a new unit file', 'sudo systemctl daemon-reload'], ['List the disks of a machine', 'lsblk'], ['Put a filesystem on a new disk', 'sudo mkfs.ext4 /dev/sdb'], ['Test /etc/fstab without a reboot', 'sudo mount -a'],
  ['Grow a logical volume and its filesystem', 'sudo lvextend -r -L +10G /dev/vg/lv'], ['See if the CPU waits for the disk', 'vmstat 1 3'], ['See what a stuck process is doing', 'sudo strace -p 2310'], ['Find deleted files that still use space', 'sudo lsof +L1'], ['Look for out of memory kills', 'sudo dmesg'], ['Allow SSH through the firewall', 'sudo ufw allow 22'], ['Repair SELinux labels', 'sudo restorecon -Rv /var/www'], ['Stop a script at the first error', 'set -e'],
  ['Create a branch and switch to it', 'git switch -c fix'], ['See changes you have not staged', 'git diff'], ['Undo a commit that others already have', 'git revert HEAD'], ['Hide unfinished work for a moment', 'git stash'], ['Get the team\'s new commits', 'git pull'], ['Show history in short form', 'git log --oneline'],
  ['Show stopped containers too', 'docker ps -a'], ['Read what a container printed', 'docker logs web'], ['Open a shell in a running container', 'docker exec -it web bash'], ['Build an image from this folder', 'docker build -t shop .'], ['Start everything in a Compose file', 'docker compose up -d'],
  ['List the pods', 'kubectl get pods'], ['See why a pod does not start', 'kubectl describe pod web'], ['Send a YAML file to the cluster', 'kubectl apply -f deploy.yaml'], ['Go back to the previous version in Kubernetes', 'kubectl rollout undo deployment/web'], ['Run 5 copies', 'kubectl scale deployment web --replicas=5'],
  ['See what Terraform would change', 'terraform plan'], ['Copy a folder to S3', 'aws s3 sync site s3://shop'], ['Set up many servers from a playbook', 'ansible-playbook -i hosts site.yml'], ['Check Prometheus alert rules', 'promtool check rules a.yml']
];
/* ================= join ================= */
LQ.ZONES.forEach(z => { z.part = 'Linux from zero'; });
const sre = root.LQ2.sre; Z.push(...sre.zones); const base = LQ.ZONES.length; LQ.ZONES.push(...Z); const added = Z.flatMap((z, i) => z.levels.map(l => ({ ...l, zone: base + i }))); LQ.LEVELS.push(...added);
const more = root.LQ2.more; LQ.QUESTIONS.push(...more.X, ...Q, ...sre.Q, ...added.map(l => [LQ.ZONES[l.zone].topic, l.boss ? 3 : 2, ...l.qa])); LQ.RUSH.push(...more.R, ...R, ...sre.R);
/* architecture comes early: right after files and folders */
LQ.ZONES.splice(2, 0, root.LQ2.arch); LQ.ZONES[0].levels.unshift(root.LQ2.archIntro); LQ.LEVELS.splice(0, 1e4, ...LQ.ZONES.flatMap((z, i) => z.levels.map(l => ({ ...l, zone: i })))); LQ.QUESTIONS.push(...root.LQ2.archQ, ...root.LQ2.arch.levels.map(l => ['Architecture', 1, ...l.qa]));
const seen = new Set(); LQ.QUESTIONS.splice(0, 1e4, ...LQ.QUESTIONS.filter(q => !seen.has(q[2]) && seen.add(q[2])));
})(typeof window !== 'undefined' ? window : globalThis);
