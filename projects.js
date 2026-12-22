/* One real hands-on project at the end of every subject. Not simulated: done on your own computer, a free VM or a cloud account.
   steps: [title, what to do]; done: how you know it works; talk: how to describe it in an interview; clean: how to remove it so nothing costs money. */
(function (root) {
'use strict';
const P = {};

P.linux = { title: 'Run your own web server, then break it on purpose', time: '1 or 2 weekends', cost: 'Free (a VM on your laptop)',
  needs: 'A Mac or Windows laptop with about 10 GB free. On a Mac, install Multipass with `brew install multipass`. On Windows, use WSL or VirtualBox with Ubuntu Server.',
  steps: [
    ['Create the server', 'Start an Ubuntu 24.04 VM: `multipass launch --name web 24.04`, then `multipass shell web`. This is now a real Linux server.'],
    ['Make a safe admin account', 'Add your own user with `adduser` and `usermod -aG sudo`. Log in with an SSH key, then set `PasswordAuthentication no` in `/etc/ssh/sshd_config` and restart sshd. Keep a second session open while you test, so you cannot lock yourself out.'],
    ['Serve a website', 'Install nginx, put your own `index.html` in `/var/www/html`, and open it from your laptop with `curl http://VM-IP`.'],
    ['Run an app as a service', 'Write a tiny app (for example `python3 -m http.server 8080` in its own folder) and a systemd unit for it with `User=`, `Restart=always` and `WorkingDirectory=`. Enable it, kill it with `kill -9`, and watch systemd bring it back.'],
    ['Put nginx in front', 'Make nginx a reverse proxy: `location /app/ { proxy_pass http://127.0.0.1:8080/; }`. Test with `nginx -t` before every reload.'],
    ['Lock the doors', 'Turn on the firewall: `ufw allow 22`, `ufw allow 80`, `ufw enable`. Check with `ss -tlnp` that the app port 8080 is not reachable from outside.'],
    ['Backups on a timer', 'Write a script that packs `/var/www` into `/backup/www-DATE.tar.gz` and deletes copies older than 7 days. Run it daily with a systemd timer, and check it with `systemctl list-timers`.'],
    ['Logs that do not fill the disk', 'Add a logrotate rule for your app log. Find your service in `journalctl -u NAME --since today`.'],
    ['Drill 1: full disk', 'Fill the disk with `fallocate -l 5G /var/tmp/big`. Find it with `df -h` and `du -xh / | sort -h | tail`, then fix it. Time yourself.'],
    ['Drill 2: broken permissions', 'Run `chmod 000 /var/www/html/index.html`. Find the 403 with `curl` and the nginx error log, then fix it.'],
    ['Drill 3: slow server', 'Start `stress-ng --cpu 2` or a loop that writes to disk. Find the cause with `uptime`, `top`, `vmstat 1` and `iostat -x 1`, as in the missions.'],
    ['Write it down', 'Make a one-page runbook: how the server is built, where the logs are, and the fix for each drill.']],
  done: ['The page works through nginx, and the app restarts by itself after `kill -9`', 'Password login is off and only ports 22 and 80 are open', 'A daily backup timer is running and old copies are deleted', 'You fixed each drill in under 10 minutes without looking at notes'],
  talk: 'I built an Ubuntu server from scratch as a lab: SSH keys only, a firewall, nginx as a reverse proxy for a systemd service, and backups on a timer. Then I broke it on purpose (full disk, wrong permissions, high load) and wrote a runbook for each case.',
  clean: '`multipass delete web` then `multipass purge`.' };

P.aws = { title: 'A website that survives a server dying, on AWS', time: '1 weekend, plus 1 evening to clean up', cost: 'Free tier and credits if you clean up the same day. Some parts cost money every hour.',
  needs: 'A new AWS account and a card. New accounts get free credits for the first months: read the current Free Tier page before you start.',
  steps: [
    ['Protect the account first', 'Turn on MFA for the root user, then never use root again. Create a budget of 5 USD with an email alert in Billing. Do this before anything else.'],
    ['Your own admin login', 'Create an admin user in IAM Identity Center (or an IAM user with MFA), then `aws configure sso` on your laptop. Check with `aws sts get-caller-identity`.'],
    ['The network', 'Use a VPC with public subnets in 2 Availability Zones. Do not create a NAT gateway: it costs money every hour. Security groups: the load balancer allows 80 from anywhere; the servers allow 80 only from the load balancer\'s security group.'],
    ['A server template', 'Make a launch template: a free-tier instance type, Amazon Linux or Ubuntu, and user data that installs nginx and writes the instance ID and zone into the page.'],
    ['Auto Scaling across 2 zones', 'Create an Auto Scaling group with minimum 2, maximum 4, across both zones, with ELB health checks.'],
    ['A load balancer', 'Create an Application Load Balancer and a target group with a health check on `/`. Open the load balancer\'s DNS name and refresh: the instance ID should change.'],
    ['Kill a server', 'Terminate one instance by hand. Keep refreshing: the site stays up, and Auto Scaling starts a new one within a few minutes.'],
    ['Files in S3', 'Put the images in a private S3 bucket with Block Public Access on. Give the instances a role (instance profile) that can only read that bucket. No access keys on the servers.'],
    ['Alarms', 'Create a CloudWatch alarm on the target group\'s `UnHealthyHostCount` and on 5xx errors, sending email through SNS. Stop nginx on one server and check that the email arrives.'],
    ['Draw it', 'Draw the architecture (VPC, 2 zones, load balancer, Auto Scaling group, S3, CloudWatch) as you practised in the diagram missions. Keep it for your portfolio.'],
    ['Clean up the same day', 'Delete in this order: Auto Scaling group, load balancer, target group, launch template, S3 bucket, alarms. Check Billing the next day.']],
  done: ['The site keeps working while you terminate a server', 'Servers are reachable only through the load balancer', 'No access keys are stored on any server', 'An alarm email arrived when a server became unhealthy', 'The bill the next day is 0, or covered by credits'],
  talk: 'I built a highly available web tier on AWS: an Application Load Balancer in front of an Auto Scaling group spread over two Availability Zones, private S3 access through an instance role, and CloudWatch alarms through SNS. I tested it by terminating instances and watched it heal itself.',
  clean: 'Delete the Auto Scaling group first (otherwise it starts new servers), then the load balancer, target group, S3 bucket and alarms. Look at Billing the next day.' };

P.git = { title: 'Run a GitHub repository like a real team', time: '1 weekend', cost: 'Free',
  needs: 'A free GitHub account and Git on your laptop.',
  steps: [
    ['A real repository', 'Create a repo with a README, a `.gitignore` and a small app (any language). Clone it and commit with your real name and email.'],
    ['Protect main', 'In Settings, add a ruleset for `main`: require a pull request, block force pushes and deletions. Working alone, set required approvals to 0.'],
    ['Work through pull requests', 'Make every change on a branch and merge it through a pull request, even alone. Use `gh pr create` from the terminal at least once.'],
    ['Make a conflict on purpose', 'Change the same line on two branches, merge the first, then resolve the conflict in the second by hand.'],
    ['Clean history', 'Make 4 small "wip" commits on a branch and squash them into one with `git rebase -i` before the pull request.'],
    ['Signed commits', 'Set up SSH commit signing (`gpg.format ssh`, `user.signingkey`), add the key to GitHub as a Signing key, and check for the Verified badge.'],
    ['A hook that stops secrets', 'Add a pre-commit hook that refuses commits containing `password=` or `AKIA`. Try to commit a fake secret and watch it get blocked.'],
    ['Lose a commit and get it back', 'Run `git reset --hard HEAD~2` on a branch, then find the commits again with `git reflog` and restore them.'],
    ['Find a bug with bisect', 'Plant a bug 10 commits ago, write a script that returns 1 when the bug is there, and let `git bisect run ./test.sh` find the commit.'],
    ['Release it', 'Tag `v1.0.0` with `git tag -a`, push the tag, and create a GitHub release with notes.']],
  done: ['main cannot be pushed to directly', 'Every change arrived through a pull request', 'Commits show Verified on GitHub', 'A fake secret was blocked by your hook', 'bisect found the planted bug by itself'],
  talk: 'I run my repositories like a team: protected main, everything through pull requests, signed commits, a pre-commit hook against secrets, and tagged releases. I have also used reflog to recover lost work and bisect to find a regression.',
  clean: 'Nothing to clean. Keep the repo public as part of your portfolio.' };

P.docker = { title: 'Package an app and its database with Docker', time: '1 weekend', cost: 'Free',
  needs: 'Docker Desktop (free for personal use) or Colima on a Mac. The small app from the Git project.',
  steps: [
    ['Give the app a health check', 'Add a `/health` URL that returns 200 when the app can reach its database.'],
    ['A good Dockerfile', 'Use a small base image, copy the dependency file before the code (better caching), add `USER` so it does not run as root, and add a `.dockerignore`. Use a multi-stage build if your language compiles.'],
    ['Check the size', 'Run `docker images`. Aim for under 200 MB, and use `docker history` to find the big layers.'],
    ['App and database together', 'Write `compose.yaml` with the app and Postgres. Keep the data in a named volume, add a healthcheck for Postgres, and start the app only when the database is healthy (`depends_on` with `condition: service_healthy`).'],
    ['Secrets outside the image', 'Pass the database password from a `.env` file that is in `.gitignore`. Check with `docker history` that it is not inside the image.'],
    ['Data that survives', 'Add a row, run `docker compose down` (without `-v`) and `up` again: the row is still there.'],
    ['Scan it', 'Scan the image with `docker scout cves` or `trivy image`, and fix at least one finding by changing the base image.'],
    ['Publish it', 'Push it to GitHub Container Registry or Docker Hub with a version tag such as `1.0.0`, never only `latest`.'],
    ['Drills', 'Stop the database and watch the app\'s health check fail. Use `docker logs`, `docker exec -it` and `docker stats` to find out what is happening.']],
  done: ['`docker compose up` starts everything from nothing with one command', 'The app does not run as root', 'Data survives a restart', 'No secret is inside the image', 'The image is in a registry with a version tag'],
  talk: 'I containerised an app with its Postgres database: a small non-root image with good layer caching, compose with health checks and a named volume, secrets passed at runtime, the image scanned for vulnerabilities and pushed with version tags.',
  clean: '`docker compose down -v` and `docker image prune`.' };

P.k8s = { title: 'Run your app on a Kubernetes cluster on your laptop', time: '1 or 2 weekends', cost: 'Free',
  needs: 'Docker from the Docker project, plus `kind` (or minikube), `kubectl` and `helm`.',
  steps: [
    ['A cluster', 'Create a cluster with 1 control plane and 2 workers using a kind config file. Check with `kubectl get nodes`.'],
    ['Deploy the app', 'A Deployment with 3 replicas of your image from the Docker project, with requests and limits, and a Service in front.'],
    ['Probes', 'Add a readiness probe and a liveness probe on `/health`. Break the database and watch the pods leave the Service without restarting in a loop.'],
    ['Settings and secrets', 'Move settings into a ConfigMap and the password into a Secret, and mount both. Know why a Secret is only base64, not encrypted.'],
    ['Reach it from your browser', 'Install an ingress controller or Gateway API implementation with Helm (map port 80 in the kind config) and route a host name to your Service.'],
    ['Updates and rollback', 'Change the image tag, watch `kubectl rollout status`, then deploy a broken tag and get back with `kubectl rollout undo`.'],
    ['Autoscaling', 'Install metrics-server (on kind it needs `--kubelet-insecure-tls`), add a HorizontalPodAutoscaler on CPU, and create load with a busybox pod running wget in a loop. Watch it scale up and back down.'],
    ['Maintenance', 'Add a PodDisruptionBudget, then `kubectl drain` one worker: the app stays up.'],
    ['Make it a Helm chart', 'Package everything as your own Helm chart with values for the image tag and replicas, and install it with `helm upgrade --install`.'],
    ['Drills', 'Cause and fix each: a wrong image tag (ImagePullBackOff), a memory limit that is too low (OOMKilled), a Service selector with a typo (no endpoints).']],
  done: ['3 replicas run across 2 worker nodes', 'A bad release was rolled back in under a minute', 'The HPA scaled up under load and back down', 'Draining a node did not take the app down', 'The whole app installs with one helm command'],
  talk: 'I ran my containerised app on a multi-node kind cluster: probes, resource limits, ConfigMaps and Secrets, an ingress, autoscaling with metrics-server, a PodDisruptionBudget, and my own Helm chart. I practised rollbacks and fixed ImagePullBackOff, OOMKilled and empty endpoints on purpose.',
  clean: '`kind delete cluster`.' };

P.cicd = { title: 'From a pull request to a running app, with nobody typing commands', time: '1 weekend', cost: 'Free (GitHub Actions minutes for public repos)',
  needs: 'The repo from the Git project, the image from the Docker project, and the kind cluster from the Kubernetes project.',
  steps: [
    ['Tests on every pull request', 'A GitHub Actions workflow that runs lint and tests on `pull_request`, with dependency caching.'],
    ['Make the check required', 'In the ruleset for main, require the CI check. Open a pull request with a failing test and see that it cannot be merged.'],
    ['Build and push the image', 'On a push to main, build the image and push it to GitHub Container Registry, tagged with the commit SHA. Log in with the built-in `GITHUB_TOKEN`, not a personal password.'],
    ['A deploy job with a gate', 'Add a deploy job that `needs` the build and uses a GitHub environment called `production` with a required reviewer. You approve each deploy with one click.'],
    ['Deploy to your cluster', 'Register a self-hosted runner on your laptop (free), so the deploy job can reach the kind cluster and run `helm upgrade --install` with the new SHA tag.'],
    ['Check after deploying', 'Finish the job with `kubectl rollout status` and a smoke test with `curl -f`. If either fails, the job fails.'],
    ['Roll back through Git', 'Merge a bad change, then fix production by reverting the pull request, so the pipeline deploys the old version again.'],
    ['Keep it safe', 'Pin actions to a version, set `permissions:` to the minimum, and never print secrets in logs.']],
  done: ['A failing test blocks the merge', 'A merged pull request reaches the cluster after one approval click', 'Every image is tagged with its commit SHA', 'A bad release was undone with a git revert'],
  talk: 'I built a pipeline in GitHub Actions: tests as required checks on pull requests, images built and tagged by commit SHA in GHCR, and a gated deploy job with Helm onto Kubernetes through a self-hosted runner, finished by a rollout check and a smoke test. Rollback is a git revert.',
  clean: 'Remove the self-hosted runner in the repo settings and stop it on your laptop.' };

P.iac = { title: 'Build the AWS network with Terraform and set up servers with Ansible', time: '1 or 2 weekends', cost: 'Almost free if you destroy it the same day. No NAT gateway.',
  needs: 'The AWS account from the AWS project (budget alert on), plus Terraform and Ansible on your laptop.',
  steps: [
    ['Remote state first', 'Create an S3 bucket for state by hand, with versioning on. Use it as the backend with `use_lockfile = true` (Terraform 1.10 or newer), so two people cannot change the state at once.'],
    ['A network as code', 'Write a VPC, 2 public subnets in 2 zones, an internet gateway, routes and security groups. `terraform plan`, read it, then `apply`.'],
    ['Variables and outputs', 'Move the region, CIDR ranges and instance type into variables, and output the server IPs.'],
    ['A module', 'Turn the network into your own module in `modules/network` and call it from the root.'],
    ['Two small servers', 'Add 2 free-tier instances with your SSH key, in the security group that allows 22 only from your own IP.'],
    ['Drift', 'Add a rule to the security group in the AWS console by hand, then run `terraform plan` and see Terraform want to remove it.'],
    ['Import', 'Create one S3 bucket by hand, then bring it under Terraform with an `import` block, until `plan` shows no changes.'],
    ['Ansible inventory', 'Put the two IPs (from the Terraform output) into an inventory file and run `ansible all -m ping`.'],
    ['A playbook with a role', 'Write a role that installs nginx, deploys a page from a template and restarts nginx through a handler only when the page changes. Run it twice: the second run must show `changed=0`.'],
    ['A secret', 'Keep one secret in `ansible-vault` and use it in the template.'],
    ['Destroy', '`terraform destroy`, then check the console that nothing is left except the state bucket.']],
  done: ['The whole network comes back with one `terraform apply`', 'State is remote and locked', 'Drift was found by plan', 'The second Ansible run shows changed=0', 'Everything is destroyed afterwards'],
  talk: 'I wrote the AWS network as Terraform modules with remote state in S3 and locking, found drift with plan, imported a hand-made resource, and configured the servers with an idempotent Ansible role with handlers and vault secrets.',
  clean: '`terraform destroy`. Delete the state bucket at the very end if you do not need it.' };

P.mon = { title: 'Monitor your app and get alerted before users notice', time: '1 weekend', cost: 'Free',
  needs: 'Docker and the app from the Docker project.',
  steps: [
    ['Let the app report metrics', 'Add a Prometheus client library to your app and expose `/metrics` with a request counter and a latency histogram, labelled by status code.'],
    ['A monitoring stack', 'With compose, run Prometheus, node_exporter, Grafana and Alertmanager next to the app. In Prometheus, Status, Targets: everything is UP.'],
    ['Questions in PromQL', 'Write queries for requests per second (`rate(...[5m])`), the share of 5xx errors, and the p95 latency with `histogram_quantile`.'],
    ['A dashboard', 'Build a Grafana dashboard with the RED method: rate, errors, duration. Add CPU, memory and disk from node_exporter.'],
    ['Alerts that matter', 'Alert rules for: target down, error rate above 5% for 5 minutes, disk over 85%. Send them through Alertmanager to an email or a free Discord or Slack webhook.'],
    ['An SLO', 'Pick an SLO, for example 99.5% of requests succeed over 30 days. Work out the error budget in minutes, and add a fast burn-rate alert for it.'],
    ['Logs too', 'Add Loki and send the container logs to it, so you can jump from a spike on the dashboard to the logs at that time.'],
    ['Drill and postmortem', 'Stop the database, wait for the alert, fix it, and write a blameless postmortem: timeline, impact, cause, what you will change.']],
  done: ['All targets are UP', 'The dashboard shows rate, errors and duration', 'Stopping the database sent you an alert within 5 minutes', 'You can explain your SLO and how much error budget is left', 'A written postmortem exists'],
  talk: 'I instrumented my app with Prometheus metrics, built RED dashboards in Grafana, wrote alert rules routed through Alertmanager, defined an SLO with an error budget and burn-rate alert, added Loki for logs, and wrote a postmortem after a drill.',
  clean: '`docker compose down -v`.' };

P.final = { title: 'Your portfolio project: everything together', time: '2 to 4 weekends', cost: 'Free on your laptop. A small cloud bill only if you choose to host it.',
  needs: 'The projects from the earlier subjects. This one joins them into one story.',
  steps: [
    ['One repository', 'App code, Dockerfile, Helm chart, Terraform, Ansible, monitoring config and the pipeline, all in one repo (or a small set of repos) with a clear README.'],
    ['One command to start', 'A `make up` (or a script) that builds the kind cluster, installs the app with Helm and starts the monitoring stack.'],
    ['GitOps', 'Install Argo CD in the cluster and let it deploy from Git. The pipeline only updates the image tag in Git, it never runs kubectl.'],
    ['A safe release', 'Do a canary or blue-green release of a new version (Argo Rollouts, or two Deployments with weights) and roll back on errors.'],
    ['Observability included', 'Dashboards and alerts are part of the repo, not clicked by hand.'],
    ['Documents a team would want', 'An architecture diagram, a runbook for the 3 most likely incidents, and your SLO.'],
    ['Game day', 'Break 3 things in a row (a bad release, a dead database, a full node), handle them using only your runbook and dashboards, and write one postmortem.'],
    ['Show it', 'A 3-minute screen recording or a GIF in the README: push a change, watch it deploy, watch the dashboards, roll back.']],
  done: ['A stranger can start it with one command from the README', 'A git push reaches the cluster through Argo CD', 'A bad release was rolled back automatically or with one action', 'The repo has a diagram, a runbook, an SLO and a postmortem'],
  talk: 'This is the project to walk an interviewer through: why each piece exists, what broke on game day, how you found it, and what you would change at a bigger scale.',
  clean: '`kind delete cluster` and `docker compose down -v`. If you hosted it in the cloud, run `terraform destroy`.' };

(root.LQ = root.LQ || {}).PROJECTS = P;
})(typeof window !== 'undefined' ? window : globalThis);
