/* The roadmap flow chart. s = subject id in subjects.js, or null when it is not in the game yet. */
(function (root) {
'use strict';
const D = 'Go deep', W = 'Know it well', E = 'Enough to explain';
root.LQ.ROADMAP = [
  { name: 'Foundation', why: 'Most first rounds start here.', nodes: [
    { s: 'linux', name: 'Linux, networking and Bash', depth: D, solve: ['The disk is full, but you find no big file', 'The server is slow: CPU, memory, disk or network?', 'A service does not start after a reboot', 'A website does not open: check DNS, port, firewall, app', 'Write a script that cleans old logs and reports errors'],
      b: 'Files, permissions, processes, services, pipes, SSH, cron', i: 'awk and sed, systemd units, LVM, users and sudo, safe Bash scripts', a: 'strace, inodes, OOM killer, boot problems, routes, DNS, TLS, tcpdump, SELinux' },
    { s: 'git', name: 'Git', depth: W, solve: ['Two people changed the same line', 'Undo a commit that is already pushed', 'Get back a deleted branch', 'Find the commit that broke the app'],
      b: 'Commit, branch, merge, push, pull', i: 'Conflicts, revert and reset, stash, pull requests', a: 'Rebase, cherry-pick, reflog, bisect, hooks, branching strategies' }],
    gate: 'Somebody gives you a broken server. You find the cause in 15 minutes, and you explain each command aloud.', no: 'Repeat the Linux troubleshooting missions until you need no hints.' },
  { name: 'Cloud', why: 'Nearly every job description asks for one cloud. Know one really well.', nodes: [
    { s: 'aws', name: 'AWS', depth: D, solve: ['A server in a private subnet has no internet', 'The load balancer returns 502 or 504', 'AccessDenied: which policy says no?', 'The bill doubled: where does it come from?', 'Keep the app alive when one zone fails', 'A certificate did not renew', 'Move the shop to a second region'],
      b: 'Regions, IAM, EC2, EBS, S3, RDS, costs', i: 'VPC, security groups, roles, Lambda, CloudWatch, Route 53, KMS, CloudTrail, WAF, RDS Multi-AZ, caches', a: 'Auto scaling, ECS and EKS, Transit Gateway and VPN, Kinesis, Step Functions, AWS Backup, disaster recovery, Spot, X-Ray, cost saving' }],
    gate: 'You draw a web app on paper: two zones, load balancer, servers, database. You say what happens when each part fails.', no: 'Build the VPC mission again by hand, then draw it from memory.' },
  { name: 'Containers', why: 'The second technical round is often half Kubernetes.', nodes: [
    { s: 'docker', name: 'Docker', depth: W, solve: ['The container stops right after it starts', 'The image has 2 GB: make it small', 'The app runs, but nobody can reach the port', 'Data is gone after a restart'],
      b: 'Run, logs, exec, ports, volumes', i: 'Dockerfile, layers, networks, Compose', a: 'Multi-stage builds, no root user, scanning, namespaces and cgroups' },
    { s: 'k8s', name: 'Kubernetes', depth: D, solve: ['CrashLoopBackOff, ImagePullBackOff, Pending, OOMKilled', 'All pods are green, but users get 502', 'Roll back a bad release without downtime', 'Empty a node for maintenance', 'Explain what happens after kubectl apply'],
      b: 'Architecture, pods, deployments, services, YAML', i: 'Probes, requests and limits, ingress, ConfigMaps, storage', a: 'HPA, RBAC, Helm, taints, network policies, upgrades, etcd backup' }],
    gate: 'A pod does not start. You name the cause from get, describe and logs, without searching online.', no: 'Play Kubernetes Troubleshooting again and write down the order in which you look.' },
  { name: 'Automation', why: 'This separates an engineer from somebody who only watches dashboards.', nodes: [
    { s: 'cicd', name: 'CI/CD', depth: W, solve: ['The pipeline fails only on the server', 'Deploy without downtime', 'A password was printed in the build log', 'Go back to the last good version'],
      b: 'Stages, jobs, tests on every push', i: 'GitLab CI, GitHub Actions and Jenkins, artifacts, secrets', a: 'Blue-green and canary releases, GitOps with Argo CD, security checks' },
    { s: 'iac', name: 'Terraform and Ansible', depth: W, solve: ['Somebody changed a server by hand: drift', 'Two people run apply at the same time', 'Bring an existing server under Terraform', 'Set up 50 servers in the same way'],
      b: 'Provider, resource, plan, apply', i: 'State, remote backend, locking, variables, modules', a: 'Import, workspaces, environments, testing, Ansible roles' },
    { s: null, name: 'Python for operations', depth: W, solve: ['Count the errors for each hour in a log file', 'Call an API and react when it fails', 'List all AWS disks nobody uses, with boto3'],
      b: 'Variables, loops, functions, files', i: 'JSON, requests, errors, command line options', a: 'boto3, small tools with tests, simple coding questions' }],
    gate: 'You push a change, and it is tested, built and deployed without you touching a server.', no: 'Do one small project with a pipeline and Terraform, and put it on GitHub.' },
  { name: 'Reliability', why: 'This is the SRE part. Your 3 years of real work count most here.', nodes: [
    { s: 'mon', name: 'Monitoring and logs', depth: D, solve: ['200 alerts in one night: which of them matter?', 'Write a query for the error rate', 'Average time is fine, but users complain: look at p99', 'Find one failed request in the logs'],
      b: 'Metrics, logs, traces, dashboards', i: 'Prometheus, PromQL, Grafana, alert rules', a: 'OpenSearch or Splunk, Dynatrace, tracing, alert on symptoms' },
    { s: null, name: 'SRE practice', depth: D, solve: ['Set an SLO for a payment page', 'The error budget is used up: what now?', 'Lead an outage from the first alert to the last message', 'Write a root cause analysis without blame'],
      b: 'SLI, SLO, SLA, on-call', i: 'Error budgets, incident roles, runbooks', a: 'Toil, capacity planning, testing failures on purpose' },
    { s: null, name: 'System design', depth: E, solve: ['Design a shop that survives a sale day', 'Remove each single point of failure', 'Choose between cache, queue and replica'],
      b: 'Load balancer, cache, database, queue', i: 'Scaling, replication, health checks', a: 'Several regions, RTO and RPO, trade-offs and cost' }],
    gate: 'You tell one real outage in 3 minutes: what users saw, how you found it, how you fixed it, what you changed afterwards.', no: 'Write the story down. Add the numbers: how long, how many users, how much better afterwards.' },
  { name: 'Get the job', why: 'Knowing it is one half. Showing it is the other.', nodes: [
    { s: 'final', name: 'Final project', depth: W, solve: ['An app from git to Kubernetes, with pipeline and monitoring', 'A README with a picture of the design', 'You can explain each choice'] },
    { s: null, go: 'interview', name: 'Interview practice', depth: D, solve: ['5 stories from your own work', 'Each resume line survives three questions of "why?"', 'One mock interview every day', 'Say "I would check..." when you do not know'] },
    { s: null, plain: true, name: 'Resume and applying', depth: W, solve: ['Results with numbers, not lists of tools', 'Only tools you can talk about', 'Apply while you still learn, do not wait for 100%', 'After each interview, write down what you could not answer'] }],
    gate: 'In a mock interview you answer 8 of 10 questions aloud, without notes.', no: 'Take the weakest subject from the mock interview and go back to it.' }
];
root.LQ.ROUNDS = [['1. Phone call', 'Your experience, salary and notice period. Have a 2-minute introduction ready.'], ['2. Technical round', 'Linux, networking, scripting, Git, Docker and the basics of AWS.'], ['3. Scenario round', 'Kubernetes, AWS, Terraform, CI/CD. "This is broken, what do you do?"'], ['4. Manager round', 'Outages you handled, working in a team, SLOs, some design.'], ['5. HR and offer', 'Know your number, the fixed part and your reason for changing.']];
})(typeof window !== 'undefined' ? window : globalThis);
