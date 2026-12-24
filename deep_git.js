// "Interview depth" pages for the Git subject, same format as deep_linux.js.
(function (root) {
'use strict';
const S = root.LQ.STUDY;
Object.assign(S.deep, {
  git1: {
    how: [
      ["What a commit really saves","A picture of all staged files, not a list of changes. Files that did not change are not stored again. Git calculates the difference only when you ask for it."],
      ["Why there is a staging area","You changed five files for two reasons. Stage and commit them in two steps, and each commit tells one story. `git add -p` even stages parts of one file."]
    ],
    wrong: [
      ["`git add .` without looking","Passwords, logs and huge files get in this way. Run `git status` first and `git diff --staged` before the commit."],
      ["One big commit at the end of the day","Nobody can review it, and you cannot undo one part of it."]
    ],
    ask: [
      ["You changed a file after `git add`. What does the commit contain?","The version from the moment of `git add`. The later change is not in it. `git status` shows the file twice, as staged and as changed. I run `git add` again."],
      ["How do you commit only a part of a file?","With `git add -p`. Git shows each block and asks. Then I check with `git diff --staged` and commit. So a bug fix and a refactoring in the same file become two commits."],
      ["What is the difference between the working folder, the index and HEAD?","The working folder is what I edit. The index is what the next commit will contain. HEAD is the last commit. `git diff` compares the first two, and `git diff --staged` the last two."]
    ]
  },
  git2: {
    how: [
      ["A branch costs nothing","It is a file with one commit id. Creating one copies no files, so make one for every small job."],
      ["Why `switch` is new","`git checkout` did two different jobs: changing branches and overwriting files. Since version 2.23 there are `git switch` and `git restore` for them."]
    ],
    wrong: [
      ["Long living branches","After three weeks everything around it has changed, and the merge hurts. Keep a branch for a few days at most."],
      ["Starting from the wrong place","`git switch -c` begins where you stand. Go to an up-to-date main first."]
    ],
    ask: [
      ["You committed to main by mistake, not pushed yet. What now?","I put a branch on it with `git branch feature`, move main back with `git reset --hard origin/main`, and switch to `feature`. The commit is safe on the branch. I check first that I have no unsaved changes."],
      ["How do you see which branches are already merged?","`git branch --merged main` lists them, and I can delete them with `-d`. After a squash merge this does not work, because the commits are different. There I look at the pull request. `git fetch --prune` removes names of branches that are gone on the server."],
      ["What happens to the commits when you delete a branch?","Only the name is gone. If they are merged, they are in main. If not, they stay for some weeks and I find them with `git reflog`. After that git may clean them up."]
    ]
  },
  gt1: {
    how: [
      ["Different settings for work and private","With `includeIf \"gitdir:~/work/\"` in `~/.gitconfig`, git reads another file for all repositories in this folder. So your work email is used only there."],
      ["How GitHub knows you","For logging in it uses your SSH key or token. For the name at a commit it uses the email. These two things are not connected."]
    ],
    wrong: [
      ["The wrong email","The commits do not count for your account, and maybe a private address is public now. GitHub offers a noreply address for this."],
      ["Changing the settings does not change old commits","Name and email are part of the commit."]
    ],
    ask: [
      ["Your last commit has the wrong author. How do you fix it?","I correct the setting and run `git commit --amend --reset-author --no-edit`. For several commits I use an interactive rebase. If it is already pushed to a shared branch, I leave it, because all ids would change."],
      ["SSH or HTTPS for GitHub?","SSH uses a key pair and is comfortable for people. HTTPS works through almost every firewall and needs a token instead of the password. In CI I use the short-lived token of the platform and no personal key."],
      ["How do you find out where a strange setting comes from?","`git config --list --show-origin` shows the file for each line. The closest one wins: the repository before the user, the user before the machine."]
    ]
  },
  gt2: {
    how: [
      ["Ranges","`main..feature` in a log means commits in feature but not in main. In a diff, `main...feature` with three dots shows what changed since the branch started. This is what a pull request shows."],
      ["Searching","`--grep` looks in messages, `-S` in the changes, `--since` in the dates, and after `--` come the paths. You can combine them."]
    ],
    out: { note: "How to read the head of a diff:", text: "diff --git a/prices.txt b/prices.txt\n--- a/prices.txt\n+++ b/prices.txt\n@@ -1,2 +1,3 @@", rows: [
      ["--- and +++","The old and the new version."],
      ["-1,2","The old part begins at line 1 and has 2 lines."],
      ["+1,3","The new part begins at line 1 and has 3 lines."]
    ] },
    wrong: [
      ["An empty `git diff`","It does not mean that nothing changed. Maybe all is staged. Look at `git status`."]
    ],
    ask: [
      ["What went live between two releases?","`git log --oneline v1.3.0..v1.4.0` for the list, and `git diff v1.3.0 v1.4.0 --stat` for the size. After an incident this is one of my first questions: what changed?"],
      ["How do you find a commit if you know only a piece of the code?","`git log -S \"text\"` finds commits where the number of this text changed. `-G` takes a pattern. With `--all` I search in all branches, and with `-p` I see the change."],
      ["What is the difference between two and three dots?","In a log, `A..B` is what B has and A has not. `A...B` is what only one of them has. In a diff, two dots compare the two ends, and three dots compare B with the point where the branches split."]
    ]
  },
  gt3: {
    how: [
      ["Where rules can be","In `.gitignore`, which the team shares. In `.git/info/exclude`, only for you in this repository. In a global file, for things such as `.DS_Store` of your Mac."],
      ["Exceptions","`!important.log` brings one file back. It does not work if the whole folder above it is ignored."]
    ],
    wrong: [
      ["Committing `.env` and deleting it later","It is still in the history. Treat the password as stolen."],
      ["`git rm --cached` surprises the team","When the others pull, the file is deleted on their disk. Tell them before."]
    ],
    ask: [
      ["How do you share settings without the secrets?","I commit `.env.example` with all names and empty or harmless values. The real `.env` is ignored. In production the values come from a secret store."],
      ["Should you commit the lock file?","Yes, for an application. `package-lock.json`, `poetry.lock` or `.terraform.lock.hcl` make sure that everybody and CI get the same versions. The downloaded packages themselves are not committed."],
      ["You want to change a tracked file only on your machine. Do you use `assume-unchanged`?","No, it is a hint for speed and can surprise you. Better is a second local file that is ignored and overrides the first one."]
    ]
  },
  gt22: {
    how: [
      ["Why it needs `-f`","Everything else in git can be undone somehow. These files were never in git, so nobody can bring them back."],
      ["Aliases with a shell","An alias that begins with `!` runs any command, for example `alias.root \"!git rev-parse --show-toplevel\"`."]
    ],
    wrong: [
      ["`git clean -fdx` against a strange build","It helps, but it also deletes `.env` and local databases. Use `-e .env` to keep a file."],
      ["Scripts that use your aliases","They exist only on your machine. In scripts always write the full command."]
    ],
    ask: [
      ["A build works in CI but not on your laptop. How can git help?","Old files may be left over. I look with `git clean -ndx` at what is not in git. Or I make a fresh clone in another folder and build there. If this works, the leftovers were the reason."],
      ["What do you set up in git on a new laptop?","Name, email, main as the first branch, how pull works, the editor, signing, and a global ignore file. I keep my `.gitconfig` in a small repository with my other settings."],
      ["What does `pull.rebase true` change?","`git pull` puts my local commits on top of the new ones and makes no merge commit. The history stays a straight line. I only have to know that my commits get new ids."]
    ]
  },
  gt4: {
    how: [
      ["Three places, three options","`--soft` moves only the branch. `--mixed` also empties the staging area. `--hard` also changes your files. Each one goes a step further."],
      ["Amend is a new commit","The old one stays in the reflog. So a wrong amend can be undone with `git reset --soft HEAD@{1}`."]
    ],
    wrong: [
      ["Amend after a push","Your branch and the one on GitHub are different now. On your own branch use `--force-with-lease`. On a shared one, make a new commit."],
      ["`--hard` with unsaved work","It deletes changes that were never committed, and the reflog does not have them."]
    ],
    ask: [
      ["You ran `git reset --hard` and had staged, but not committed, files. Can you save them?","Maybe. `git add` already stored their content. `git fsck --lost-found` lists such objects, and I read them with `git show`. Changes that were never staged are gone, unless the editor has a history."],
      ["How do you split one commit into two?","`git reset HEAD~1` takes it apart and keeps the files. Then I stage the first part with `git add -p`, commit, and commit the rest. For an older commit I stop there with `edit` in an interactive rebase."],
      ["When do you use reset, and when revert?","Reset for commits that only I have. Revert for everything that is pushed to a shared branch, because it adds a commit and does not take one away from the others."]
    ]
  },
  git3: {
    how: [
      ["Three versions","Git compares yours, theirs, and the last common one. If only one side changed a line, it takes this side. A conflict is only where both changed the same place."],
      ["See the original too","With `git config --global merge.conflictStyle zdiff3`, git also shows how the line was before. Often you then see at once who wanted what."]
    ],
    wrong: [
      ["Taking one side without reading","`--ours` or `--theirs` for a whole file can silently delete the work of a colleague."],
      ["No conflict does not mean it works","One renames a function, the other adds a new call to the old name. Git merges it well, and the program is broken. Tests find this."]
    ],
    ask: [
      ["What do ours and theirs mean in a rebase?","They are swapped. In a merge, ours is my branch. In a rebase, git stands on the other branch and adds my commits, so ours is main and theirs is my commit."],
      ["How do you handle a conflict in a lock file?","Not by hand. I take one version, usually the one from main, and let the tool write it again, for example with `npm install`. Then I run the tests and commit it."],
      ["The same conflict comes again and again. What can you do?","`git config rerere.enabled true`. Git remembers how I solved it and does it again. But the better way is to merge more often and keep branches short."]
    ]
  },
  git4: {
    how: [
      ["Revert is also a commit","So it goes through the same way: branch, pull request, tests. In an emergency many teams have a button for it on the pull request."],
      ["What a stash is","A commit that belongs to no branch. That is why it survives when you change branches. New files are not included unless you add `-u`."]
    ],
    wrong: [
      ["Reverting a revert is forgotten","If you want the change later, a new merge of the old branch brings nothing. You must revert the revert."],
      ["`git restore .`","It throws away all changes that are not staged, in the whole folder, without asking."]
    ],
    ask: [
      ["A release breaks production. Revert, roll back or fix forward?","First stop the damage. The fastest way is usually to deploy the last good version again, without git. Then I revert the commit in main, so the next release does not have the bug again. I fix forward only if the fix is tiny or a database change makes going back impossible."],
      ["How do you get one file from an older commit?","`git restore --source=HEAD~5 config.yml`. It puts this version into my folder, and I commit it. The rest does not change."],
      ["The revert gives a conflict. Why?","Later commits changed the same lines. I solve it like a merge conflict and look carefully if the later changes depend on the bad commit. If there are many, I revert them in order from new to old."]
    ]
  },
  gt5: {
    how: [
      ["Two parents","A merge commit remembers both sides. The first parent is the branch you were on. `HEAD^1` and `HEAD^2` are the two."],
      ["What GitHub offers","Merge commit keeps all commits and adds one. Squash makes one new commit. Rebase copies each commit without a merge commit. A team should choose one way."]
    ],
    wrong: [
      ["Squash and stacked branches","If a second branch starts on top of the first, and the first is squashed, git does not recognise its commits. Use `git rebase --onto`."],
      ["Fast-forward hides where a feature ended","To take out a whole feature you must find all its commits."]
    ],
    ask: [
      ["Which way of merging do you prefer?","For many teams squash: one pull request is one commit on main, easy to read and to revert. If the single commits are clean and important, a merge commit keeps them. The most important thing is that everybody does the same."],
      ["What does `git log --first-parent` show?","Only the main line: each merge as one entry, without the commits inside. It reads like a list of features. `git bisect --first-parent` uses it too, so half-finished commits do not disturb the search."],
      ["How do you find the commit where two branches split?","`git merge-base main feature`. Git uses the same point for a merge, and I use it to see everything since then: `git diff main...feature`."]
    ]
  },
  git5: {
    how: [
      ["origin/main is a memory","It says where main was on the server at your last fetch. It does not move by itself. `git fetch` updates it."],
      ["Pull with commits on both sides","Since version 2.33, `git pull` stops if you have not said how to join them. `--no-rebase` merges, `--rebase` puts yours on top, and `pull.rebase` saves your choice."]
    ],
    wrong: [
      ["Forcing a rejected push","The message says that somebody else pushed. `--force` would delete their commits."],
      ["Pulling with unsaved changes","Git may refuse, or you get a conflict in the middle of your work. Commit or stash first."]
    ],
    ask: [
      ["What does \"Your branch and origin/main have diverged\" mean?","Both have commits the other does not have. I look with `git log --oneline --left-right main...origin/main`. Then I rebase my local commits or merge. If main was rewritten on the server, I ask first."],
      ["Your push is rejected with \"protected branch\". What do you do?","That is on purpose. I push my commits to a new branch and open a pull request. I do not ask for the protection to be switched off."],
      ["What is an upstream branch?","The branch on the server that belongs to my local one. `git push -u` sets it. Then push and pull work without names, and `git status` tells how many commits I am ahead or behind."]
    ]
  },
  gt6: {
    how: [
      ["What happens after opening","CI runs, people review, and rules decide if the button is green: a number of approvals, passed checks, an up-to-date branch. The file `CODEOWNERS` calls the right people automatically."],
      ["Merge queue","Two pull requests can both be green and broken together. A merge queue tests them in the order in which they will be merged."]
    ],
    wrong: [
      ["A pull request with 2000 lines","It gets a quick \"looks good\". Under about 300 lines people really read it."],
      ["Secrets for pull requests from forks","Strangers could read them with a changed workflow. GitHub does not give secrets to forks by default. Be careful with `pull_request_target`."]
    ],
    ask: [
      ["What do you look at in a review?","Does it do what the description says. What happens with errors and empty values. Are there tests. Is there a risk at deployment, such as a database change. Can it be rolled back. Names and style are the job of a tool, not of people."],
      ["A colleague's review blocks you, and you disagree. What do you do?","I ask for the reason and explain mine with facts, for example a test. If we do not agree after two or three comments, we talk directly. If it is a matter of taste, I accept it. The result goes into the pull request."],
      ["How can you ship big changes in small pull requests?","First a refactoring without a change in behaviour, then the new code behind a feature flag, then switching it on, and at last removing the old code. Every step can be released and undone alone."]
    ]
  },
  gt7: {
    how: [
      ["What git refuses","It only stops you if the switch would overwrite your changes. If the changed files are the same on both branches, the changes simply come with you."],
      ["A stash can be named","`git stash push -m \"coupon\" -- coupon.js` stashes only one file, with a note."]
    ],
    wrong: [
      ["The stash as a drawer","After weeks nobody knows what is in it. Commit to a branch instead."],
      ["New files stay behind","Without `-u`, untracked files are not stashed and are still in the folder."]
    ],
    ask: [
      ["`git stash pop` gives a conflict. Is your work lost?","No. If there is a conflict, git keeps the stash. I solve the conflict, stage the files, and delete the stash myself with `git stash drop`."],
      ["You deleted a stash by mistake. Can you get it back?","Often. The command printed its id, and `git stash apply ID` works with it. Without the id I search with `git fsck --no-reflog` for lost commits. After some weeks it is gone."],
      ["What do you do instead of a stash for an urgent fix?","`git worktree add ../hotfix main`. My folder stays as it is, also with a running server, and I repair in a second folder."]
    ]
  },
  gt23: {
    how: [
      ["What a signature proves","That the owner of the key signed exactly this commit. Not that the code is good."],
      ["Signatures without a personal key","Tools such as gitsign use your login instead of a key that you keep. Commits made on the website are signed by GitHub."]
    ],
    wrong: [
      ["Rebase and squash","They make new commits. The old signature does not count for them. Your git signs again, and a squash on GitHub is signed by GitHub."],
      ["Losing the private key","Somebody could sign as you. Remove it from GitHub and make a new one."]
    ],
    ask: [
      ["Is a signed commit enough to trust a release?","No. I also want to know that the build comes from this commit. So the pipeline signs the image and writes down where it was built, for example with cosign and an attestation. The cluster checks this before it starts it."],
      ["GitHub shows \"Unverified\". What can be the reason?","The key is not uploaded as a signing key, the email of the commit is not confirmed in my account, or the key is expired. Without a signature GitHub shows nothing, unless vigilant mode is on."],
      ["Is author the same as committer?","Not always. The author wrote the change, the committer created this commit. After a rebase or a cherry-pick they can be different. `git log --format=fuller` shows both."]
    ]
  },
  gt24: {
    how: [
      ["Feature flags","The code is in production but switched off. You switch it on for 1 percent, look at the numbers, then for all. Releasing and deploying are two different things."],
      ["What trunk-based needs","Fast tests, small changes, and a quick way back. Without them it is only a risky main."]
    ],
    wrong: [
      ["Flags that stay forever","Each one doubles the possible states. Put a date on it and remove it."],
      ["A branch for each environment","With `dev`, `test` and `prod` branches nobody knows what is where. Better is one main and the same image in all environments."]
    ],
    ask: [
      ["How do you make a hotfix in trunk-based development?","The fix goes into main as a small pull request, is tested and released. If main has things that may not go out, I make a branch from the release tag and cherry-pick the fix. The fix is always in main first, so it does not get lost."],
      ["Your team has merges that take days. What would you change?","Smaller pull requests, main merged into the branch daily, feature flags for unfinished things, and faster CI, because slow tests make people collect changes. I would begin with one team and measure how long a change takes to production."],
      ["How do you support two versions at once?","A long branch for each supported version, such as `release/1.4`. Fixes go to main first and are cherry-picked with `-x`. Each version has its tags and its pipeline, and an end date."]
    ]
  },
  gt8: {
    how: [
      ["What happens inside","Git looks for the common commit, puts your commits aside, moves to the new base, and applies them one after another. So a conflict can come for each commit."],
      ["If it goes wrong","`git rebase --abort` brings everything back while it is running. Afterwards `ORIG_HEAD` or the reflog has the old end of the branch."]
    ],
    wrong: [
      ["Merging after a rebase","If `git status` says diverged after a rebase of a pushed branch, do not pull. You would get every commit twice. Push with `--force-with-lease`."],
      ["A rebase with 30 commits and the same conflict","Squash them first, or use a merge."]
    ],
    ask: [
      ["When do you prefer merge over rebase?","When others work on the same branch, when it was already reviewed and people want to see only the new commits, or when a rebase would give a conflict in every commit."],
      ["In the middle of a rebase there is a conflict. What are your options?","I solve it, `git add`, and `git rebase --continue`. `--skip` leaves this commit out. `--abort` ends it all and goes back to the start. I do not run `git commit --amend` in between, because that could change another commit."],
      ["Somebody rebased a shared branch, and you have old commits. What do you do?","`git fetch`, then I look which commits are only mine. I put them on the new branch with `git rebase --onto origin/feature OLD-BASE feature` or by cherry-pick. Then I talk to the team, so it does not happen again."]
    ]
  },
  gt9: {
    how: [
      ["The best way is while you work","`git commit --fixup ID` marks a repair. `git rebase -i --autosquash` puts it into the right place alone."],
      ["More words","`reword` changes the message, `edit` stops at this commit, `exec` runs a command after it, for example the tests."]
    ],
    wrong: [
      ["Deleting a line by mistake","A line that is missing is dropped, like `drop`. Check with `git diff OLD NEW` that only what you wanted is gone."],
      ["Cleaning up in the middle of a review","The reviewer cannot see what is new. Clean up before the review or at the end."]
    ],
    ask: [
      ["What is the difference between squash and fixup?","Both melt a commit into the one above it. `squash` lets me join the messages, `fixup` throws the message of the second one away."],
      ["How do you change the message of an older commit?","`git rebase -i` to the commit before it, and `reword` in front of the line. All later commits get new ids too. So only on a branch that is mine."],
      ["Is `--force-with-lease` always safe?","Not always. It compares with my `origin/branch`. If an editor fetches in the background, this is already new, and the lease helps nothing. `--force-if-includes` also checks that I had these commits in my branch."]
    ]
  },
  gt10: {
    how: [
      ["Why the id is different","The id is made of the content, the parent, the time and the message. The parent is another one, so it is another commit."],
      ["Finding out what is missing","`git cherry -v release main` marks commits whose change is already there with a minus. `git log --cherry-pick --right-only release...main` hides them."]
    ],
    wrong: [
      ["Picking a commit that needs another one","The fix uses a function from the commit before. It gives a conflict, or worse, it builds and fails later. Run the tests on the release branch."],
      ["Fixing only the release","The next version has the bug again. First main, then the release."]
    ],
    ask: [
      ["How do you cherry-pick several commits?","`git cherry-pick A^..B` takes all from A to B, in order. With `-n` it does not commit, so I can make one commit of them. If there is a conflict, I solve it and go on with `--continue`."],
      ["Does a cherry-pick cause problems in a later merge?","Usually not. Both sides have the same change, so git sees no difference there. It can give a conflict if one side changed the lines again. And the change is in the history twice."],
      ["How do you make sure that a fix gets to all supported versions?","A label on the pull request, such as `backport 1.4`. A bot then makes the cherry-pick and a pull request for each version. With `-x` the original id is in the message, so I can check it."]
    ]
  },
  gt11: {
    how: [
      ["Two kinds of tags","An annotated tag is an object with a name, a date and a message, and can be signed. A light tag is only a name. `git describe` uses only annotated tags by default."],
      ["Tags start releases","Many pipelines run when a tag `v*` is pushed. They build once and publish the image with this version."]
    ],
    wrong: [
      ["Moving a tag","Others already have the old one, and git does not update it for them. Make a new version instead."],
      ["Forgetting to push it","`git push` does not send tags. Use `git push origin v1.3.1` or `git push --follow-tags`."]
    ],
    ask: [
      ["You tagged the wrong commit and pushed it. What do you do?","If nobody used it, I delete it locally with `git tag -d` and on the server with `git push origin --delete v1.3.1`, and tag again. If it was already released, I make v1.3.2, because the old version may be in a cache or at a customer."],
      ["How can version numbers be made automatically?","With conventional commits: `fix:` raises PATCH, `feat:` raises MINOR, and a breaking change MAJOR. A tool such as semantic-release or release-please reads the messages, writes the changelog and sets the tag."],
      ["How do you know which commit runs in production?","The build writes the commit and the version into the image, as a label or a variable, and the app shows it on a page such as `/version`. The tag of the image has the commit too."]
    ]
  },
  gt25: {
    how: [
      ["Read it from right to left","\"Take the branch filters, leave out everything up to search, and put the rest on main.\""],
      ["Why the second merge does nothing","A merge looks at commits, not at content. The commits are already in the history, and the revert is just another commit after them."]
    ],
    wrong: [
      ["The wrong number after `-m`","With `-m 2` you would keep the feature and take out what main had. `git show MERGE` lists the parents in order."],
      ["New commits after a reverted merge","If you fix the branch and merge it, only the new fix arrives, without the rest. First revert the revert."]
    ],
    ask: [
      ["You have a branch on top of a branch, and the first one was squashed into main. What now?","`git rebase --onto main old-first second`. OLD is the old end of the first branch. So only the commits of the second are moved. A simple rebase would try to apply the commits of the first one again."],
      ["How do you see the parents of a merge?","`git show --no-patch --format=%P ID`, or the line `Merge:` in `git log`. The first is the branch where the merge was made, usually main."],
      ["After a reverted merge, is there another way than reverting the revert?","Yes, I can make new copies of the commits: on the branch, `git rebase --no-ff OLD-BASE`, with the commit where the branch began. The copies have new ids, so git merges them again. This is useful if I want to change the commits too."]
    ]
  },
  gt12: {
    how: [
      ["Which entries stay how long","Entries of your current history stay for 90 days. Entries that no branch can reach stay for 30 days. Then `git gc` may delete the commits."],
      ["Every branch has one","`git reflog show main` is the diary of main. `main@{yesterday}` is where it was yesterday."]
    ],
    wrong: [
      ["Looking for it in a fresh clone","The reflog is not copied. It is only on the machine where it happened."],
      ["Running `git gc --prune=now` while you search","It can delete exactly what you are looking for."]
    ],
    ask: [
      ["The branch was deleted yesterday, and you do not know the id. How do you find it?","`git reflog` shows where HEAD was, for example \"checkout: moving from feature to main\". The entry before it is the last commit of the branch. I put a new branch on it. If it was on GitHub, the closed pull request has a button to restore it."],
      ["The reflog does not help. What else can you try?","`git fsck --lost-found` lists commits that nobody points to. Then other places: GitHub, the clone of a colleague, or the folder of a CI runner. Each clone has the full history."],
      ["What is ORIG_HEAD?","A name that git sets before dangerous moves such as reset, merge or rebase. Right after a wrong reset, `git reset --hard ORIG_HEAD` brings me back."]
    ]
  },
  gt13: {
    how: [
      ["The number of steps","Each step halves the list: 1000 commits need about 10 steps."],
      ["Exit codes for `run`","0 is good. 1 to 127 is bad, except 125. 125 means: this commit cannot be tested, skip it. Anything from 128 stops the search."]
    ],
    out: { note: "A test script that knows this:", text: "#!/bin/bash\nmake || exit 125\n./test.sh", rows: [
      ["make || exit 125","If it does not even build, this commit says nothing. Skip it."],
      ["./test.sh","Its exit code becomes the exit code of the script."]
    ] },
    wrong: [
      ["A test that is sometimes red","One wrong answer leads to a wrong commit. Run it several times in the script."],
      ["The script is part of the repository","On old commits it does not exist yet, or it is different. Keep a copy outside."]
    ],
    ask: [
      ["Can bisect find something else than a bug?","Yes, any change with a before and an after: when it became slow, when a file became big, or when a bug was repaired. With `git bisect start --term-old slow --term-new fast` I can use fitting words."],
      ["You find the commit, but it is a merge. What does this mean?","Both sides were fine alone, but not together. I look at the merge itself: how conflicts were solved, and which changes of the two sides meet."],
      ["The bug exists only in production. Does bisect help?","Only if I can make a test for it. Otherwise I bisect the releases: deploy an older image to a test environment with the same data, and halve from there. Often the list between two releases is short enough to read."]
    ]
  },
  gt14: {
    how: [
      ["Looking behind formatting","`git blame -w` ignores spaces. `-C` finds lines that came from other files. With `--ignore-revs-file` you skip big formatting commits. GitHub reads the file `.git-blame-ignore-revs` by itself."],
      ["Follow a function","`git log -L :total:cart.js` shows the history of only this function."]
    ],
    wrong: [
      ["Stopping at the first name","The last change may only be a new line break. Go one commit further with `git blame ID^ -- FILE`."],
      ["Counting commits to measure people","It says who commits often, not who works well."]
    ],
    ask: [
      ["You find a strange line. Do you delete it?","Not before I know why it is there. Blame, the commit, the pull request, the ticket. If nobody knows, I write a test for the case, remove it in a small change and watch it. Afterwards I write the reason into the code or the commit."],
      ["What is the difference between `-S` and `-G`?","`-S` finds commits where the number of this text changed, so it was added or removed. `-G` finds commits where a changed line fits the pattern, also when the text was only moved."],
      ["How do you use the history in an incident?","I compare the time of the first error with the last deployments. Then `git log` between these two versions, only for the service that fails. If one commit looks suspicious, we roll back first and analyse later."]
    ]
  },
  gt15: {
    how: [
      ["Which one runs when","`pre-commit` before the commit, `commit-msg` checks the message, `pre-push` before a push. On the server there is `pre-receive`, which nobody can skip."],
      ["Sharing hooks","With `core.hooksPath` you point to a folder in the repository. The tool pre-commit reads `.pre-commit-config.yaml` and installs the checks for you."]
    ],
    wrong: [
      ["Slow hooks","If each commit takes a minute, everybody uses `--no-verify`. Check only the changed files, and leave the long tests to CI."],
      ["Trusting hooks for security","They are only on the laptop and can be skipped. The real gate is on the server."]
    ],
    ask: [
      ["Which checks belong in a hook, and which in CI?","In the hook what takes seconds: formatting, a linter, a search for secrets. In CI everything again, plus tests, builds and scans, because only CI is the same for all and cannot be skipped."],
      ["Why does a cloned repository not bring its hooks?","For safety. Otherwise a strange repository could run code on my machine as soon as I commit. So everybody installs them by hand, for example with `pre-commit install`."],
      ["How does GitHub stop secrets?","Push protection knows the form of many tokens and refuses the push before the secret is public. If something was already pushed, secret scanning reports it. For own formats one can add patterns."]
    ]
  },
  gt16: {
    how: [
      ["Four kinds of objects","blob is the content of a file without its name. tree is a folder with names and rights. commit has a tree, parents and a message. tag has a message for a commit."],
      ["Same content, one object","The name of an object is the hash of its content. Two equal files are stored once."],
      ["Packs","From time to time git puts objects together into a pack file and stores there only the differences between similar ones. So a snapshot does not cost much space."]
    ],
    wrong: [
      ["Editing files in `.git` by hand","You can break the repository. Use the commands, such as `git update-ref`."],
      ["Making `.git` public","If a web server shows this folder, everybody can download your whole code and its history. Block it."]
    ],
    ask: [
      ["Why does changing an old commit change all later ones?","Each commit has the id of its parent inside. If the parent gets another id, the content of the child changes, and so its id too. This goes on to the end, like a chain. So nobody can change history unnoticed."],
      ["Where are remote branches stored?","In `.git/refs/remotes/origin/`, or together in the file `.git/packed-refs`. They are only a memory of the last fetch."],
      ["The repository is 5 GB. How do you find the reason?","`git count-objects -vH` shows the size. Then I list the biggest objects with `git rev-list --objects --all` and `git cat-file --batch-check`, or with git-sizer. Usually it is a binary file in an old commit. I remove it with filter-repo and move such files to LFS."]
    ]
  },
  gt17: {
    how: [
      ["One history, many folders","The second folder has only a small file `.git` that points to the first. Fetching once is enough for all."],
      ["Good for","An urgent fix, a review with a running server, a long test, or several AI agents that work on the same repository at the same time."]
    ],
    wrong: [
      ["Deleting the folder with `rm -rf`","Git still thinks it exists. `git worktree prune` cleans it up."],
      ["Files that are not in git","`.env` and `node_modules` are missing in the new folder. You must create them there."]
    ],
    ask: [
      ["Why not simply clone again?","That works too. But a worktree is faster, needs less space, and shares branches and stashes. A commit made in one folder is visible in the other at once, without push and pull."],
      ["Git says the branch is already checked out. Why does it matter?","Two folders on the same branch would move it under each other. So git forbids it. I make a new branch, or look at the commit only, with `--detach`."],
      ["How would you test two versions at the same time?","One worktree for each tag: `git worktree add ../v1 v1.0` and `../v2`. I build both and start them on different ports. In the end I remove both folders."]
    ]
  },
  gt19: {
    how: [
      ["What git stores with LFS","A text of three lines: the version, the hash and the size. A filter exchanges it for the real file at checkout."],
      ["Limits on GitHub","From 50 MB there is a warning, over 100 MB the push is refused. LFS has its own limits for space and traffic, and can cost money."]
    ],
    wrong: [
      ["Tracking after the commit","The big file is already in the history. `git lfs migrate import` rewrites it, and everybody must clone again."],
      ["A small text instead of an image","In CI the files are missing, because LFS is not installed or not fetched. In GitHub Actions set `lfs: true` at the checkout step."]
    ],
    ask: [
      ["Do build results belong in LFS?","No. Results of a build go to a place for artifacts: a registry, Artifactory or S3, with the version in the name. LFS is for sources that are big, such as designs or test data."],
      ["You deleted the big file in a new commit, but the push is still refused. Why?","The commit before still has it, and git sends all commits. I take it out of the history: `git reset --soft` if it is the last one, otherwise an interactive rebase or filter-repo."],
      ["How do you make CI faster with a huge repository?","A shallow clone with `--depth 1` if the history is not needed. A partial clone with `--filter=blob:none`, which loads content only when it is used. Sparse checkout for the needed folders. And a cached copy on the runner."]
    ]
  },
  gt26: {
    how: [
      ["What is saved","In your tree there is an entry of a special kind with only a commit id. The address is in `.gitmodules`."],
      ["Sparse is not smaller by itself","The history is still downloaded completely. Together with `--filter=blob:none` you also save the download."]
    ],
    wrong: [
      ["Forgetting to push the submodule","Your repository points to a commit that only you have. The others get an error. `git push --recurse-submodules=check` warns you."],
      ["Working inside a submodule","It has a detached HEAD. Switch to a branch there before you commit."]
    ],
    ask: [
      ["How do you use private submodules in CI?","The normal token of the job often sees only its own repository. I use a deploy key or a GitHub App with read access to the second one, and `submodules: recursive` at the checkout. Better is to publish it as a package."],
      ["What are the alternatives to submodules?","A package with a version, which I prefer. A monorepo, if both are always changed together. `git subtree`, which copies the files into my repository, so nobody needs special commands."],
      ["How do you get updates of a submodule in a controlled way?","The commit stays fixed. A bot such as Dependabot or Renovate opens a pull request with the new commit, CI tests it, and somebody merges it. So an update is visible and can be reverted."]
    ]
  },
  gt18: {
    how: [
      ["Why cleaning is not enough","The commit can still be in forks, in clones, in pull requests, and in a cache of GitHub. Only the changed password makes it harmless."],
      ["Why plain `--force` here","`filter-repo` removed the remote, so your git does not know any more what is on the server. `--force-with-lease` has nothing to compare and refuses."]
    ],
    wrong: [
      ["Deleting the repository or making it private","Bots already have a copy. It feels good and changes nothing."],
      ["Rewriting history without telling anybody","The next push of a colleague brings the old commits back. Agree on a time, and let all clone again."]
    ],
    ask: [
      ["Do you always clean the history?","Not always. If the secret is changed and useless, a rewrite may cost more than it brings, because all ids change and open pull requests break. I do it for personal data, for secrets that cannot be changed, or if a rule demands it."],
      ["How do you find out if the leaked key was used?","For AWS I look in CloudTrail for this access key: which calls, from where, since when. For a database, the login log. If there are strange calls, it is a security incident with its own process, and I call the security team at once."],
      ["How do you prevent it?","Push protection on the server, a secret scan in a hook and in CI, and secrets in a store such as Vault or AWS Secrets Manager. Best is no long-lived secret at all: CI gets short-lived rights through OIDC."]
    ]
  },
  gt20: {
    how: [
      ["What a force push does","It only moves the name main on the server. The old commits are still in every clone, and for some time on the server too."],
      ["Three places to look","Your reflog, the clone of the person who made them, and on GitHub the activity view of the repository, which lists force pushes with the old id."]
    ],
    wrong: [
      ["Everybody pulls now","Then the others also get the broken state, and maybe merge it. First tell the team to wait."],
      ["Forcing again to repair it","You could delete what somebody pushed in the meantime. Merge and push normally."]
    ],
    ask: [
      ["Which rules do you set for main?","No direct push, no force push, no deletion. Pull requests with at least one approval and green checks. The rules also for administrators. For releases also signed commits. On GitHub this is a ruleset, and I manage it with Terraform."],
      ["How do you write about this in a post-mortem?","What happened and how long, without a name as the cause. The question is why one command could delete work on main. The action is to protect the branch, not \"be more careful\"."],
      ["Nobody has the lost commits locally. Is there still a chance?","Yes. GitHub may still show the commit if I know the id, for example from a mail, a CI log or a chat. I open it and create a branch from it. CI runners and deployed images can also have the code. In the worst case I ask the support."]
    ]
  },
  gt21: {
    how: [
      ["How you get there","`git switch --detach TAG`, `git checkout ID`, a bisect, a rebase in progress, or a submodule. CI often works like this too, because it checks out one commit."],
      ["It is not an error","Looking around and building is fine. Only new commits need a name before you leave."]
    ],
    wrong: [
      ["Ignoring the warning","When you leave, git prints the ids and even the command to save them. Read it."],
      ["Waiting too long","Commits that no branch reaches can be deleted after 30 days."]
    ],
    ask: [
      ["How do you see that HEAD is detached?","`git status` says \"HEAD detached at v1.2.0\". `git branch` shows it in brackets. `.git/HEAD` has an id instead of `ref: refs/heads/main`."],
      ["Why does your CI job fail with \"not currently on a branch\" when it pushes?","CI checked out only the commit. I push with a name: `git push origin HEAD:main`, or let the checkout step use the branch. And I make sure the job may push at all, and does not start itself again."],
      ["How should a fix for an old version be done from the start?","A branch from the tag: `git switch -c release-1.2 v1.2.0`. The fix is already in main, so I cherry-pick it with `-x`, run the tests, tag v1.2.1 and push the branch and the tag."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
