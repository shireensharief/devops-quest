// "Interview depth" pages for the Docker subject, same format as deep_linux.js.
(function (root) {
'use strict';
const S = root.LQ.STUDY;
Object.assign(S.deep, {
  dk1: {
    how: [
      ["What `docker run` really does","The `docker` command only sends a request to the Docker service, `dockerd`. The service downloads the image if it is missing, creates the container, connects it to a network and starts its process."],
      ["How `-p` works","Docker writes firewall rules that send traffic from the port of the machine to the address of the container. These rules come before the ones of `ufw`. So a port you publish can be open to the internet although `ufw` says it is closed."]
    ],
    wrong: [
      ["Publishing on all addresses","`-p 5432:5432` opens the port on every network card. For yourself only, write `-p 127.0.0.1:5432:5432`."],
      ["Mixing up the two ports","The first number is outside, the second inside. The second must be the port the app really uses."]
    ],
    ask: [
      ["What happens step by step when you type `docker run nginx`?","The client sends the request to dockerd. If the image is not there, it is pulled from the registry, layer by layer. Then a container is created with a writable layer, a network address and its own namespaces. runc starts the main process, and I see its output, because I did not write `-d`."],
      ["What does `-it` mean, and when do you need it?","`-i` keeps the input open and `-t` gives a terminal. I need both for a shell, for example `docker run -it ubuntu bash`. For a server in the background I use `-d`."],
      ["Why should you be careful with `ufw` and Docker?","Docker writes its own rules in the firewall, and traffic to published ports does not pass the normal input rules. A database with `-p 5432:5432` can be public although ufw blocks it. I bind it to 127.0.0.1, or do not publish it at all, and use the firewall of the cloud too."]
    ]
  },
  dx1: {
    how: [
      ["Two families","A hypervisor such as KVM shares hardware between kernels. A container runtime shares one kernel between processes. That is why a Linux container on a Mac needs a small virtual machine: there is no Linux kernel on a Mac."],
      ["In between","gVisor puts its own small kernel in front of the app. Firecracker and Kata start a tiny virtual machine for each container. AWS Lambda uses Firecracker."]
    ],
    wrong: [
      ["\"A container is a light virtual machine\"","Interviewers wait for this sentence. Say: it is a process with its own view of the system."],
      ["Expecting another kernel","`FROM ubuntu:22.04` does not bring the kernel of 22.04. A program that needs a new kernel function depends on the host."]
    ],
    ask: [
      ["When would you still use a virtual machine?","When I need another operating system or kernel, strong separation between customers, or an old app that expects a whole server. In practice both are used: Kubernetes nodes are virtual machines, and containers run in them."],
      ["Can a Windows container run on Linux?","No, because it needs the Windows kernel. On Windows, Linux containers run in a small Linux virtual machine, usually WSL 2."],
      ["Why do containers start so fast?","There is no hardware to imitate and no kernel to boot. The kernel creates some namespaces and starts one process. What takes time is downloading the image and the start of the app itself."]
    ]
  },
  dk2: {
    how: [
      ["What `exec` does","It starts a second process in the same namespaces. It is not a login, and it disappears when the container ends. What you change by hand is lost with the container."],
      ["The database image and its folder","Up to version 17, the Postgres image keeps its data in `/var/lib/postgresql/data`. From version 18 the volume belongs on `/var/lib/postgresql`. So write the version, such as `postgres:17`, and read the page of the image before an upgrade."]
    ],
    wrong: [
      ["Data without a volume","`docker rm` deletes it. Many people learned this with a real database."],
      ["Repairing inside the container","The next start from the image does not have your repair. Change the image or the settings."]
    ],
    ask: [
      ["The container is running, but the app gives errors. How do you look inside?","First `docker logs`. Then `docker exec -it NAME sh`, and I check the settings with `env`, the files, and if it can reach the database. If the image has no shell, I use `nsenter` or a second container in the same network with `--network container:NAME`."],
      ["How do you back up a volume?","For a database I use its own tool, such as `pg_dump` with `docker exec`, because copying files while it is writing can give a broken copy. For normal files I start a small container with the volume and a backup folder, and run `tar`."],
      ["`docker logs` is empty. Why?","The app writes to a file and not to standard output, or it buffers its output. In Python I set `PYTHONUNBUFFERED=1`. Or another log driver is used, and the lines go directly to a central place."]
    ]
  },
  dx3: {
    how: [
      ["The states","created, running, paused, restarting, exited, dead. `docker ps` shows them in the column STATUS."],
      ["Which signal","`docker stop` sends SIGTERM, unless the image names another one with `STOPSIGNAL`. The nginx image uses SIGQUIT, because nginx then finishes open requests first."]
    ],
    out: { note: "Exit codes you should know:", text: "0     finished well\n1     error of the app\n125   docker run itself failed\n126   found, but cannot be executed\n127   command not found\n137   128 + 9, SIGKILL\n143   128 + 15, SIGTERM", rows: [
      ["125","The container was not even started, for example because of a wrong option."],
      ["127","Usually a typing mistake in CMD, or a program that is not in the image."],
      ["143","The app was asked to stop and did not handle the signal itself. After `docker stop` this is normal."]
    ] },
    wrong: [
      ["`CMD npm start` or `CMD python app.py`","A shell or npm becomes process 1 and may not pass on the signal. The app is killed after 10 seconds, in the middle of a request."],
      ["`--restart always` for jobs","A job that ends well is started again and again."]
    ],
    ask: [
      ["What is the difference between `always` and `unless-stopped`?","Both start the container again after a crash. If I stopped it by hand and the Docker service restarts, `always` starts it again and `unless-stopped` does not."],
      ["Stopping your container always takes 10 seconds. Why?","The app does not get or does not handle SIGTERM, so Docker waits and kills it. Often CMD is in the shell form. I write it with brackets, handle the signal in the app, or use `--init`."],
      ["How do you make a clean shutdown in the app?","On SIGTERM it takes no new requests, finishes the running ones, closes the database connections, and ends with 0. This must be shorter than the waiting time, otherwise I raise it with `docker stop -t` or `stop_grace_period` in Compose."]
    ]
  },
  dx2: {
    how: [
      ["What a tag points to","A tag points to a manifest. The manifest is a small list: one settings file and the layers, each with its sha256. For several processors there is an index above it with one manifest for each."],
      ["Where they are","On older installations in `/var/lib/docker/overlay2`. New installations from Docker 29 use the image store of containerd in `/var/lib/containerd`."]
    ],
    wrong: [
      ["Deleting files in a later layer","`RUN rm big.zip` in a new line does not make the image smaller. The file is still in the layer below. Download, use and delete it in one RUN line."],
      ["Adding up the sizes in `docker images`","Shared layers are counted for each image. `docker system df` shows the real space."]
    ],
    ask: [
      ["Two teams use the same base image. How much space does it take?","The base is stored once, because layers are found by their content. Only the layers on top are extra. This also makes pulls faster: Docker writes \"Already exists\"."],
      ["How do you make sure that production runs exactly what you tested?","I build once and pass the same image on. I deploy by digest or by a tag that nobody can change, such as the git commit. I can also sign images with cosign and let the cluster refuse images without a signature."],
      ["What is the difference between `docker save` and `docker export`?","`docker save` writes an image with all layers and settings into a file, for example for a server without internet. `docker export` writes the files of a container as one flat archive, without history and settings."]
    ]
  },
  dk3: {
    how: [
      ["What creates a layer","`RUN`, `COPY` and `ADD` create layers with files. `ENV`, `CMD`, `EXPOSE` or `USER` only change the settings of the image. `WORKDIR` creates the folder if it is missing."],
      ["The build context","The folder at the end of `docker build` is all that `COPY` can see. A file above this folder cannot be copied."]
    ],
    wrong: [
      ["`COPY . .` without `.dockerignore`","Your `.env`, `.git` and local packages land in the image."],
      ["`apt-get update` in its own line","The line stays in the cache, and weeks later you install from an old list. Write `apt-get update && apt-get install -y` in one RUN."]
    ],
    ask: [
      ["What is the difference between CMD and ENTRYPOINT when both are there?","ENTRYPOINT is the program, CMD the default arguments. What I write after the image name replaces only CMD. So an image for a tool has the tool as ENTRYPOINT and `--help` as CMD."],
      ["Your image works locally but not in CI. What could it be?","A file that is only on my laptop, a base with the tag latest that changed, another processor, or a build argument or secret that CI does not give. I build locally with `--no-cache` from a fresh clone, and compare."],
      ["How do you choose a base image?","As small as possible, but current and supported. Usually the slim version of the language, with a fixed version. Alpine is smaller but uses musl instead of glibc, and some Python packages have problems. Distroless for programs that need no shell."]
    ]
  },
  dx4: {
    how: [
      ["How the cache decides","For `RUN`, only the text of the line counts. For `COPY`, the content of the files counts, not the date. If one step is new, all later steps run again."],
      ["Caches in CI","Each run starts on an empty machine. `--cache-to` and `--cache-from` with `type=registry` or `type=gha` keep the cache between runs. `RUN --mount=type=cache` keeps the download folder of npm, pip or go."]
    ],
    wrong: [
      ["`npm install` instead of `npm ci`","`npm ci` installs exactly what is in the lock file. `npm install` may change it, and two builds are different."],
      ["Using the cache for security updates","`RUN apt-get upgrade` is taken from the cache for months. Build regularly with `--pull --no-cache`."]
    ],
    ask: [
      ["Which change makes the whole cache useless?","A change in an early step, such as another base image, or an ARG that is used at the top and changes with each build, such as a date or a commit. So I put such lines at the end."],
      ["What is a cache mount?","`RUN --mount=type=cache,target=/root/.npm npm ci` gives this step a folder that stays between builds, but is not in the image. If one package changes, only this one is downloaded."],
      ["What is BuildKit?","The builder of Docker, standard since version 23. It runs stages that do not depend on each other at the same time, skips unused stages, and offers secret mounts, cache mounts and builds for several processors."]
    ]
  },
  dx5: {
    how: [
      ["Not only two","You can have many stages: one for packages, one for tests, one for the result. BuildKit builds only what the last one needs. `--target test` stops at a stage."],
      ["For languages that need a runtime","Python and Node need their runtime in the end too. There you build packages in a full image and copy the finished folder into the slim one."]
    ],
    wrong: [
      ["Copying a program that needs libraries","\"no such file or directory\" although the file is there: the program looks for its C library. Build it static with `CGO_ENABLED=0`, or use a base that has the library."],
      ["Forgetting certificates","An image `FROM scratch` has no list of trusted certificates, and HTTPS fails. Distroless static has them."]
    ],
    ask: [
      ["What is the difference between scratch, distroless and Alpine?","scratch is empty. distroless has certificates, time zones and a user, but no shell. Alpine is a tiny Linux with a shell and a package manager. For Go I take distroless static, and Alpine only when I need tools."],
      ["How do you debug a container without a shell?","Logs and metrics first. Then a second container with tools in the same network and process namespace: `docker run -it --network container:shop --pid container:shop alpine sh`. In Kubernetes this is `kubectl debug`."],
      ["Is a small image automatically secure?","No, but it has less that can be attacked. My own packages can still have holes, and it can still run as root. So I scan it and set a USER too."]
    ]
  },
  dx9: {
    how: [
      ["What a push sends","Only the layers the registry does not have, then the manifest. So a second push of a similar image is fast."],
      ["Limits of Docker Hub","Docker Hub limits how many images you may pull without a login. A CI system with many builds hits this limit. Log in, or use a mirror such as the pull-through cache of ECR."]
    ],
    wrong: [
      ["The password in the config","After the login it is in `~/.docker/config.json`, only encoded and not encrypted. Use a credential helper, or short-lived tokens."],
      ["Tags that can be overwritten","Somebody pushes `1.4.2` again, and nobody knows what is running. Switch on immutable tags in the registry."]
    ],
    ask: [
      ["How does a server log in to ECR?","`aws ecr get-login-password` gives a token for 12 hours, and it goes into `docker login --password-stdin` with the user AWS. On EC2 or EKS the rights come from the IAM role, so no password is stored."],
      ["How do you clean up a registry?","With a lifecycle rule: delete images without a tag after some days, and keep the last 30 or so of the others. Images that are running in production must be protected, for example with a release tag that the rule leaves out."],
      ["How do you protect the way from code to production?","The build runs only in CI. The image is scanned, gets a list of its parts, called SBOM, and is signed. The cluster accepts only signed images from our registry. Base images come from a trusted source and are updated by a bot."]
    ]
  },
  dx6: {
    how: [
      ["Where volumes are","In `/var/lib/docker/volumes/NAME/_data` on the machine. Look, but do not write there."],
      ["Who owns the files","Only numbers count. If the app runs as user 10001, the folder on your machine must belong to 10001, otherwise you get \"Permission denied\"."],
      ["An empty volume is filled","If you mount a new named volume on a folder that has files in the image, Docker copies them into the volume first. A bind mount does not do that: it hides what was there."]
    ],
    wrong: [
      ["`docker compose down -v`","The `-v` deletes the volumes too. That is the database."],
      ["A bind mount over `node_modules`","You mount your project, and the packages of the image are hidden."]
    ],
    ask: [
      ["A container cannot write to its mounted folder. What do you check?","The user in the container with `id`, the owner and the rights of the folder on the host, if the mount has `:ro`, and on Red Hat systems SELinux, where I add `:Z`. I fix the owner, and do not use chmod 777."],
      ["Would you run a production database in Docker?","It works with a volume, limits and tested backups. But one machine is still one machine. In the cloud I prefer a managed database such as RDS, because backups, updates and a second copy are included."],
      ["What happens to a volume when the container is removed?","A named volume stays until I remove it. An anonymous one stays too, unless I used `--rm` or `docker rm -v`. Old anonymous volumes collect and fill the disk."]
    ]
  },
  dx7: {
    how: [
      ["How names work","In your own network, the container asks a small DNS server at `127.0.0.11`. It knows the names of the containers and sends other questions to the DNS of the machine."],
      ["What is behind it","Each network is a bridge on the machine, like a virtual switch. Each container gets a virtual cable, a veth pair: one end is `eth0` inside, the other is on the bridge. Outgoing traffic gets the address of the machine with NAT."]
    ],
    wrong: [
      ["`localhost` between containers","Inside a container, `localhost` is the container itself. Use the name of the other one."],
      ["The published port between containers","With `-p 8080:80`, other containers use port 80, not 8080."]
    ],
    ask: [
      ["How does a container reach a program on the host?","With the name `host.docker.internal`. Docker Desktop has it already, on Linux I add `--add-host=host.docker.internal:host-gateway`. The program must not listen only on 127.0.0.1 of the host."],
      ["The containers get addresses that are also used in the office network. What now?","Then some office servers cannot be reached. I set other ranges in `daemon.json` with `default-address-pools`, or give a network its own range with `--subnet`, and create the networks again."],
      ["How do you find a network problem between two containers?","Are both in the same network: `docker network inspect`. Does the name work: `getent hosts`. Is the port open: `nc -zv` from a helper container in this network. Does the app listen on 0.0.0.0: `ss -tln` with nsenter. So I go from the name to the port to the app."]
    ]
  },
  dk4: {
    how: [
      ["What Compose does for you","It creates a network, starts the services in the right order, and gives each its name as an address. The names begin with the folder: `shop-db-1`."],
      ["Changing things","Run `docker compose up -d` again. Compose compares, and only creates the containers whose settings changed."]
    ],
    wrong: [
      ["Two names for the file","Old projects have `docker-compose.yml` and the command `docker-compose`. Today it is `compose.yaml` and `docker compose`. The line `version:` is no longer needed."],
      ["Passwords in the file","The file is in git. Use an `.env` file that is not in git, or `secrets:`."]
    ],
    ask: [
      ["How do you use one Compose file for development and for production?","A common `compose.yaml` and a second file with the differences, joined with `-f compose.yaml -f compose.prod.yaml`. `compose.override.yaml` is read automatically, which is good for development. Optional services get a profile."],
      ["Where do the variables in a Compose file come from?","`${VERSION}` is filled from the shell or from the file `.env` in the project folder. `env_file:` is something else: it gives variables to the container. `docker compose config` shows the finished file, so I see what was filled in."],
      ["What are the limits of Compose?","It works on one machine. It does not move containers when the machine fails, does not scale by load, and has no rolling update without a gap. If I need that, I take Kubernetes or ECS."]
    ]
  },
  dx8: {
    how: [
      ["What a health check does and does not do","Docker runs the command every `interval`. After `retries` failures in a row the state is unhealthy. Docker alone then does nothing: it does not restart the container. Swarm does."],
      ["start_period","Failures in this time do not count. Give slow services enough of it, so they are not called unhealthy while they start."]
    ],
    out: { note: "Three different errors, three different reasons:", text: "ENOTFOUND db\nECONNREFUSED 172.18.0.2:5432\nETIMEDOUT 172.18.0.2:5432", rows: [
      ["ENOTFOUND","The name does not exist: another network or a typing mistake."],
      ["ECONNREFUSED","The machine answers, but nobody listens on this port: not ready yet, or crashed."],
      ["ETIMEDOUT","No answer at all: a firewall or a wrong address."]
    ] },
    wrong: [
      ["`sleep 10` before the start","Some days 10 seconds are too short, and on all others you wait for nothing."],
      ["`curl` in the health check","Slim images often have no curl, and the check fails although the app is fine. Test it with `docker exec` first."]
    ],
    ask: [
      ["What is the difference to the probes in Kubernetes?","Kubernetes ignores the HEALTHCHECK of the image. It has three own probes: startup waits for a slow start, readiness decides if it gets traffic, liveness restarts it. Docker has only one state."],
      ["What makes a good health check?","It is quick, tests what the service must be able to do, and does not test other services. If the check of the api asked the database, a slow database would make all api containers unhealthy at once."],
      ["How should an app behave if the database is not there?","Try again with growing pauses and a bit of chance, so not all do it at the same moment. Log it clearly. And say \"not ready\" until it works, but do not crash at once."]
    ]
  },
  dx11: {
    how: [
      ["How the limit works","Docker writes it into the cgroup of the container. The kernel counts all memory of the processes in it, also the files they have cached. It frees the cache first. If that is not enough, it kills a process."],
      ["CPU is different","`--cpus 1.5` gives 150 ms of CPU time in each 100 ms. If it is used up, the processes wait until the next 100 ms. This is called throttling, and you see it as slow answers, not as an error."]
    ],
    wrong: [
      ["A Java or Node app without its own limit","Old versions see the memory of the machine, not of the container. Set `-XX:MaxRAMPercentage` or `--max-old-space-size`, below the limit of the container."],
      ["A child process is killed","If the kernel kills a child and not process 1, the container goes on, but something is missing. Look at `dmesg` and not only at the exit code."]
    ],
    ask: [
      ["OOMKilled is false, but the code is 137. What else can it be?","`docker kill`, or `docker stop` after the 10 seconds, or the machine itself had too little memory and the kernel chose this process. `dmesg` tells the difference: \"Memory cgroup out of memory\" is the container, \"Out of memory\" without it is the whole machine."],
      ["How do you find the right limit?","I measure the normal use and the peak over some days and add some room, for example 30 percent. If the memory grows without end, I look for the leak instead. And there is an alert when it reaches 90 percent."],
      ["The app is slow, but the CPU of the machine is almost free. What do you check?","If the container is throttled: `cpu.stat` in its cgroup, the lines `nr_throttled` and `throttled_usec`. An app with many threads can use up its share in a few milliseconds. Then I raise the limit or lower the number of threads."]
    ]
  },
  dx10: {
    how: [
      ["What Docker does already","It takes away most capabilities and blocks dangerous system calls with a seccomp profile. `--privileged` switches all of this off."],
      ["Rootless and user namespaces","With `userns-remap`, root in the container is a normal user on the machine. In rootless mode even the Docker service runs without root."]
    ],
    wrong: [
      ["Being in the group `docker`","It is the same as having root: `docker run -v /:/host` gives you the whole disk."],
      ["`chmod 777` because of USER","Use `COPY --chown=app` instead."],
      ["A scan without a plan","136 results help nobody. Start with critical and high ones for which there is an update, and stop the build only for these."]
    ],
    ask: [
      ["How does an attacker get out of a container?","Through a hole in the kernel or runc, or because we opened the door: `--privileged`, the Docker socket, a mount of the root disk, or too many capabilities. So I avoid these options, keep the kernel and runc current, and run without root."],
      ["The scanner finds a critical hole in a package. What do you do?","Is there an update: a newer base and a new build. If not: do we use this part at all, and can it be reached from outside? Then I remove the package or write down an exception with a date, and look at it again."],
      ["A container must listen on port 80 without root. How?","Best is a high port inside, such as 8080, and `-p 80:8080` outside. If it must be 80 inside, only the capability NET_BIND_SERVICE is added after dropping all others. Current Docker versions also allow low ports in containers by a kernel setting."]
    ]
  },
  dx12: {
    how: [
      ["The way of a start","`docker` asks `dockerd`, it asks `containerd`, and this starts `runc`. runc creates the namespaces and the cgroup, starts the process and ends. A small program called shim stays as the parent, so containers can live on while Docker is updated."],
      ["copy-on-write","The first change of a big file copies the whole file up into the writable layer. So a database in the container layer is slow. A volume does not go through the overlay."]
    ],
    out: { note: "The limits as files, cgroup version 2:", text: "memory.max      268435456\nmemory.current  9437184\ncpu.max         150000 100000\npids.max        max", rows: [
      ["memory.current","What is used now, in bytes."],
      ["cpu.max","150000 of 100000 microseconds: one and a half processors."],
      ["pids.max","No limit. Set `--pids-limit` against a fork bomb."]
    ] },
    wrong: [
      ["Looking for a container in the kernel","There is none. There are only processes with the same namespaces."],
      ["Trusting `free` inside a container","It shows the memory of the whole machine, because `/proc/meminfo` is not separated."]
    ],
    ask: [
      ["Could you build a container without Docker?","Yes: `unshare` for the namespaces, a folder with the files of Alpine, `chroot` or `pivot_root` into it, and a cgroup with limits. That is the main work of runc. Podman does it without a service in the background."],
      ["Which namespaces are there?","mnt for mounts, pid for processes, net for the network, ipc for shared memory, uts for the hostname, user for user numbers, cgroup, and time. Docker uses its own for the first five and for cgroup. The user namespace is not separate, unless I switch it on."],
      ["How can two containers share a network?","They use the same net namespace: `--network container:NAME`. Then they reach each other over localhost and cannot use the same port twice. A Kubernetes pod works like this: a small pause container holds the namespace, and the others join it."]
    ]
  },
  noport: {
    how: [
      ["Why 127.0.0.1 is not enough","Each container has its own `127.0.0.1`. Docker sends the traffic to the address of the container, such as 172.17.0.2. An app that listens only on 127.0.0.1 does not hear it."],
      ["What the error tells you","\"Connection refused\": nobody is on this port of the machine. \"Empty reply\" or \"reset\": Docker took the connection, but the app inside did not."]
    ],
    wrong: [
      ["Thinking `EXPOSE` opens the port","It is only a note. You need `-p`."],
      ["Development servers","Flask, Vite and others listen on 127.0.0.1 by default. In a container start them with `--host 0.0.0.0`."]
    ],
    ask: [
      ["How do you check from outside where the app listens?","`docker port NAME` shows the published ports. With the process number from `docker inspect` I run `sudo nsenter -t PID -n ss -tln`. There I see 127.0.0.1:5000 or 0.0.0.0:5000, also for images without a shell."],
      ["It works with curl on the server, but not from your laptop. Why?","Then the container is fine. The port may be bound to 127.0.0.1 of the host, or the security group or the firewall blocks it, or I use the wrong address. I check `docker port` and then the way to the server."],
      ["Is 0.0.0.0 inside the container dangerous?","Not by itself. It means all network cards of the container, and it is reachable only in its networks. It becomes public when I publish the port with -p. So I decide there who can reach it."]
    ]
  },
  dx13: {
    how: [
      ["How Linux starts a program","The kernel reads the first bytes. An ELF file names its processor there. If it is a foreign one, the kernel says ENOEXEC, and this is shown as \"exec format error\"."],
      ["Why it sometimes works","With QEMU installed, the kernel can imitate the other processor. Docker Desktop has this. So an image for amd64 runs on a new Mac, only slower, and nobody notices the mistake."]
    ],
    wrong: [
      ["`FROM --platform=linux/arm64` in the Dockerfile","Then it is wrong on every other machine. Give the platform to the build command."],
      ["A script without a first line","`#!/bin/sh` is missing, and you get the same error. And with Windows line ends the error is \"no such file or directory\"."]
    ],
    ask: [
      ["How do you build for both processors in CI?","With `docker buildx build --platform linux/amd64,linux/arm64 --push`. QEMU is simple but slow. Faster is a runner for each processor, joining both at the end, or cross-compiling, which Go can do easily."],
      ["Why would you move servers to arm64?","On AWS, Graviton servers often do the same work for less money. All images and their packages must exist for arm64. I build for both first, test one service, compare speed and price, and then move the rest."],
      ["Docker says \"no matching manifest for linux/arm64\". What is that?","The image in the registry has no version for my processor. I choose another tag, build it myself, or run it with `--platform linux/amd64` as an imitation, if it is only for a test."]
    ]
  },
  dx16: {
    how: [
      ["How long it waits","100 ms, then twice as long each time, up to one minute. After it has run for 10 seconds, the waiting time starts from the beginning."],
      ["Reading old logs","`docker logs` shows the output of all starts of the same container. In Kubernetes you need `kubectl logs --previous`."]
    ],
    wrong: [
      ["Looking only once","With a crash every few seconds, `docker ps` may show \"Up 2 seconds\". Look at the time and at RestartCount."],
      ["Restarting as a repair","It may help for the moment, but save the log first. Otherwise the reason is gone."]
    ],
    ask: [
      ["The container ends at once and the log is empty. What do you do?","I read the exit code and `{{.State.Error}}`. Then I start the image with a shell instead of the app: `docker run -it --entrypoint sh IMAGE`, and run the command by hand. There I see a missing file, a missing right or a wrong path."],
      ["Would you use `on-failure` or `always`?","`on-failure:5` for jobs and for apps where I want it to give up after five times. `unless-stopped` for services. In both cases I need an alert, because the restart hides the crash."],
      ["How do you prevent a missing setting from reaching production?","The app checks all settings at the start and names the missing one. The settings are in git, without the secrets, next to the deployment. The pipeline starts the image in a test environment first and waits until it is healthy."]
    ]
  },
  dx14: {
    how: [
      ["What fills it","Images of old releases, the build cache, logs without a limit, ended containers, and anonymous volumes. On a build server it is mostly the cache."],
      ["Where to look","`/var/lib/docker` for containers, volumes and logs. On new installations from Docker 29 the images are in `/var/lib/containerd`."]
    ],
    wrong: [
      ["`docker system prune -a --volumes` on a server","It deletes everything that is not used at this moment. A stopped service loses its image, and anonymous volumes are gone."],
      ["`rm -rf` in `/var/lib/docker`","Docker does not notice it and is broken afterwards. Use the prune commands."],
      ["Deleting an open log","The space is only free when the process closes the file. Empty it with `truncate`."]
    ],
    ask: [
      ["How do you prevent it?","A limit for logs in `daemon.json`, a regular `docker image prune -a --filter until=168h`, a limit for the build cache, and an alert at 80 percent. And `/var/lib/docker` on its own disk, so the system still works when it is full."],
      ["Why did your new `daemon.json` not help?","Log options count only for new containers. I restart Docker and create the containers again, not only restart them. A mistake in the JSON stops Docker from starting, so I test it first with `dockerd --validate`."],
      ["`df` says full, but Docker shows little. Where is the rest?","In the logs of containers, which `docker system df` does not count, or in deleted files that are still open: `sudo lsof +L1`. Or it is not Docker at all, so I go through the folders with `du -xh --max-depth=1 /`."]
    ]
  },
  dx15: {
    how: [
      ["Where secrets hide","In the history as a build argument, in ENV, in a layer as a file that was deleted later, or in `.git` and `.env` copied with `COPY . .`."],
      ["How a secret mount works","The file is in memory under `/run/secrets/` during this one step. It is not written into a layer, and changing it does not change the cache."]
    ],
    wrong: [
      ["Deleting the file in the next line","The layer before still has it. Everybody can unpack it with `docker save`."],
      ["Repairing without revoking","The image was public. Copies may be anywhere. The old token must stop working first."]
    ],
    ask: [
      ["How do you give secrets to a running container?","Not in the image. As a file from a secret store: Docker or Compose secrets, Kubernetes Secrets, or directly from AWS Secrets Manager with the IAM role. Environment variables work, but they can be seen with `docker inspect` and often land in logs."],
      ["How do you find secrets in images and in git automatically?","Trivy scans images for secrets too, gitleaks or trufflehog scan git, as a hook on the laptop and in the pipeline. GitHub can block a push with a known kind of token. If something is found, it is revoked, not only deleted."],
      ["What belongs into the report of this incident?","When the token went public and when it was revoked, what it could do, if somebody used it, which images had it, and what we changed so it cannot happen again. Without blaming the person who wrote the line."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
