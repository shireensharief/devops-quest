// "Interview depth" pages for AWS, same format as deep_linux.js.
(function (root) {
'use strict';
const S = root.LQ.STUDY;
Object.assign(S.deep, {
  az1: {
    how: [
      ["Region, zone, edge","Most services belong to one region: a server in Frankfurt does not appear in Mumbai. Some are global, such as IAM, Route 53 and CloudFront. Edge locations are a third thing: small sites that keep copies close to users."],
      ["Shared responsibility","AWS looks after the buildings, the hardware and the services. You look after your data, your permissions, your firewall rules and, on EC2, the operating system."]
    ],
    out: { note: "The answer of `aws sts get-caller-identity`:", text: "{ \"UserId\": \"AIDAEXAMPLE\", \"Account\": \"111122223333\", \"Arn\": \"arn:aws:iam::111122223333:user/you\" }", rows: [
      ["Account","The 12-digit number of the account."],
      ["Arn","Who you are. It says `user/...` for a person and `assumed-role/...` if you use a role."]
    ] },
    wrong: [
      ["Looking for a resource in the wrong region","It seems to be gone. Check the region first."],
      ["Thinking zone names are the same in every account","`us-east-1a` can be another building in another account. The zone id, such as `use1-az1`, is the same for all."]
    ],
    ask: [
      ["How do you choose a region?","I look at four things: distance to the users, laws about where data may be, whether the services I need exist there, and the price, because regions cost different amounts."],
      ["What is the shared responsibility model?","AWS is responsible for the security of the cloud: buildings, hardware and managed services. I am responsible for security in the cloud: data, IAM, network rules and patches on my servers. With managed services AWS takes over more."],
      ["Which cloud do you know, and can you switch?","I know AWS best. The ideas are the same in Azure and Google Cloud: regions, virtual networks, IAM, object storage, load balancers. I would mostly have to learn new names and details."]
    ]
  },
  az2: {
    how: [
      ["Policies are JSON","AWS managed policies are made by Amazon, customer managed ones by you. Inline policies belong to only one user, group or role."],
      ["Better than users","IAM Identity Center connects the company login to all accounts and gives short-lived access. IAM users with permanent keys are the old way."]
    ],
    wrong: [
      ["Using the root user for daily work","Nobody can limit it from inside the account. Give it MFA and lock it away."],
      ["Giving `AdministratorAccess` to be quick","It is rarely taken back later."]
    ],
    ask: [
      ["What is the difference between a user, a group and a role?","A user is one identity with permanent credentials. A group is only a way to give several users the same policies. A role has no permanent credentials: a person, a service or another account takes it and gets temporary ones."],
      ["How do you find rights that nobody uses?","IAM shows when a service was last accessed for a user or role. IAM Access Analyzer finds unused access and can suggest a smaller policy from CloudTrail records. The credential report lists old keys and users without MFA."],
      ["Somebody needs admin rights for one hour. How do you do that?","With a role that the person can assume for a limited time, with MFA and a record in CloudTrail. Identity Center can do this with a permission set. I would not attach an admin policy to the user."]
    ]
  },
  az3: {
    how: [
      ["States","A server is pending, running, stopping, stopped or terminated. While it is stopped you do not pay for the server, but you pay for its disk. When it starts again, its public IP is new, unless it has an Elastic IP."],
      ["Metadata","A server can ask the address 169.254.169.254 about itself, for example for its role credentials. IMDSv2 needs a token first and protects against tricks through a web app."]
    ],
    wrong: [
      ["Putting passwords into user data","Anybody on the server, and anybody who may read the instance attributes, can see it. Read secrets from Secrets Manager."],
      ["Losing the key and thinking the server is lost","Session Manager or a repair through its disk still gets you in."]
    ],
    ask: [
      ["Your user data script did not work. How do you debug it?","I log in and read `/var/log/cloud-init-output.log`. Typical causes are a missing first line, no internet when it ran, or a package error. I also remember that it runs only at the first boot, not after each restart."],
      ["What is the difference between stop, reboot and terminate?","Reboot keeps everything, also the address. Stop keeps the EBS disk, but the server may move to other hardware and gets a new public IP. Terminate deletes the server, and by default its root disk."],
      ["How do you choose an instance type?","From the need: `m` for balance, `c` for CPU, `r` for memory, `t` for small loads with short peaks. I begin small, measure with CloudWatch and change it. If the software runs on ARM, I take a Graviton type, because it is usually cheaper."]
    ]
  },
  aws2: {
    how: [
      ["Only allow","A security group has allow rules only. What is not allowed is denied. If a server has several groups, all their rules are added together."],
      ["Stateful","It remembers connections. An answer to an allowed request may always leave."]
    ],
    wrong: [
      ["`0.0.0.0/0` for SSH or a database","Robots find an open port within minutes. Allow an office range, another security group, or use Session Manager."],
      ["Removing the old rule before adding the new one","Between the two commands nobody can connect."]
    ],
    ask: [
      ["How do you make sure SSH is never open to the world?","I use Session Manager, so port 22 is not needed. An AWS Config rule finds groups that open it, and a service control policy or a check in the pipeline prevents it. Security groups are created only with Terraform."],
      ["Why use a security group as the source of a rule?","Servers come and go, and their addresses change. If the rule names the group of the web servers, each new web server is allowed automatically and nothing else is."],
      ["A security group change does not seem to work. What do you check?","That I changed the group that is really attached to the network card, that port, protocol and source are right, and that the network ACL and the routes allow it too. Changes to groups work at once, so waiting does not help."]
    ]
  },
  az4: {
    how: [
      ["Types","gp3 is the normal SSD, with 3,000 IOPS and 125 MB/s included, and you can buy more. io2 is for heavy databases. st1 and sc1 are cheap hard disks for big sequential data."],
      ["Snapshots","Each new one stores only changed blocks, but each can be restored completely. You can delete an old one safely, because AWS keeps the blocks that others still need."]
    ],
    wrong: [
      ["Growing the disk and stopping there","The partition and the filesystem must grow too: `growpart`, then `resize2fs` or `xfs_growfs`."],
      ["Forgetting instance store","Some types have a disk inside the host. It is very fast, but its data is gone when the server stops."]
    ],
    ask: [
      ["Can one EBS volume be used by two servers?","Normally not. io1 and io2 have Multi-Attach for servers in the same zone, but the software must handle it, and a normal filesystem would break. For shared files I use EFS."],
      ["How do you encrypt a volume that is not encrypted?","I cannot switch it on for an existing volume. I make a snapshot, copy the snapshot with encryption, create a new volume from it and swap the disks. For the future I turn on encryption by default in the region."],
      ["The disk of a server is slow. What do you look at?","In CloudWatch the IOPS, the throughput and the queue length, compared with the limits of the volume and also of the instance type. A gp2 disk can have used up its burst credits. Moving to gp3 with more IOPS often solves it."]
    ]
  },
  aws1: {
    how: [
      ["Objects, not files","S3 has no real folders. `2026/jan.csv` is just a long name. A change always writes the whole object again."],
      ["Safe and consistent","S3 Standard keeps data in at least three zones and is built for 99.999999999 percent durability. After a write, every read sees the new version."]
    ],
    wrong: [
      ["`aws s3 sync --delete` in the wrong direction","It deletes everything at the target that is missing at the source. Try `--dryrun` first."],
      ["Choosing the bucket name carelessly","It cannot be renamed, and normally it must be unique in the whole world. Buckets in your account's own namespace are the exception."]
    ],
    ask: [
      ["Which storage classes do you know?","Standard for data in use, Intelligent-Tiering if I do not know the pattern, Standard-IA for rare access, One Zone-IA if I can create the data again, and the Glacier classes for archives. The rare classes cost less to store, but reading costs extra."],
      ["How do you give somebody one file for one hour?","With a presigned URL. It carries the rights of the one who created it and stops working after the time I set. So the bucket stays private and the person needs no AWS account."],
      ["How do you upload very large files?","With multipart upload. The CLI does it by itself for big files: it sends parts at the same time and repeats only a failed part. One object may be far bigger than the 5 GB limit of a single upload. A lifecycle rule should remove unfinished uploads."]
    ]
  },
  az5: {
    how: [
      ["What you cannot do","You have no SSH and no full superuser. Settings go into a parameter group, and some need a restart."],
      ["Backups","Automatic backups are kept for up to 35 days. They are deleted with the database unless you choose to keep them. Manual snapshots stay until you delete them."]
    ],
    wrong: [
      ["Connecting with an IP address","After a failover the address is different. Always use the endpoint name."],
      ["Making the database publicly accessible to test quickly","Use a tunnel through Session Manager."]
    ],
    ask: [
      ["RDS or Aurora?","Both are managed. Aurora has its own storage, with six copies over three zones, faster failover and up to 15 replicas, and it speaks MySQL or PostgreSQL. RDS is simpler, often cheaper for small loads, and has more engines."],
      ["How do you upgrade a database with little downtime?","I test on a copy from a snapshot first. For a big version jump I use RDS Blue/Green Deployments: AWS keeps a second database in sync, I test it and switch in about a minute. I also have a snapshot and a way back."],
      ["The database is slow. What do you check?","CPU, connections, free memory and disk waits in CloudWatch, then Performance Insights for the queries that take the most time. Often it is a missing index. Only after that I think about a bigger class, a replica or a cache."]
    ]
  },
  az7: {
    how: [
      ["What people forget","Data between zones costs money in both directions, NAT gateways cost per gigabyte, every public IPv4 address costs per hour, and logs that are never deleted grow."],
      ["Tags","Without tags nobody knows which team pays for what. A tag must be activated in billing before it appears in Cost Explorer."]
    ],
    wrong: [
      ["Waiting for the bill","Set a budget and turn on Cost Anomaly Detection, so you hear about it in a day and not in a month."],
      ["Deleting without asking","Look at the owner, make a snapshot, wait some days."]
    ],
    ask: [
      ["The AWS bill doubled. What do you do?","In Cost Explorer I compare the two months by service, then by region, account and usage type. This shows whether it is servers, traffic or logs. Then I ask what changed at that date. Regions we never use also make me think of a stolen key."],
      ["How do you keep costs under control for good?","Tags that are required, budgets with alarms for each team, automatic shut-down of test systems at night, lifecycle rules for logs and snapshots, and a short review each month. Savings Plans come after the sizes are right."],
      ["What is the difference between On-Demand, Savings Plans and Spot?","On-Demand has no promise and the full price. With a Savings Plan I promise an amount per hour for one or three years and pay clearly less. Spot is spare capacity, up to 90 percent cheaper, but AWS can take it back after a two minute warning."]
    ]
  },
  az6: {
    how: [
      ["Five addresses are gone","In each subnet AWS keeps the first four addresses and the last one. A /24 has 251 for you, and a /28 has 11."],
      ["Plan the ranges","Choose ranges that do not overlap with the office or with other VPCs. Two networks with the same range cannot be connected directly later."]
    ],
    wrong: [
      ["A subnet that is too small","EKS gives every pod an address, so a /24 can run out quickly. A subnet cannot grow later."],
      ["Using the main route table for everything","A new subnet gets it automatically. Keep it private and give public subnets their own."]
    ],
    ask: [
      ["How would you plan a VPC for a normal web app?","A /16 in three zones. In each zone one public subnet for the load balancer and NAT, one private subnet for the apps, and one for databases. The private ones are bigger. An S3 gateway endpoint saves NAT cost, and flow logs help with problems."],
      ["What makes a subnet private?","Its route table has no route to an internet gateway. It may have one to a NAT gateway, so servers can go out, but nobody can come in from outside."],
      ["You ran out of addresses in the VPC. What can you do?","I can add a second range to the VPC and make new subnets in it. The old subnets cannot be changed. For EKS I can give pods their own range, or use prefix delegation to have more addresses for each node."]
    ]
  },
  ad1: {
    how: [
      ["How a route is chosen","The most exact route wins. The `local` route for the VPC is always there."],
      ["Public IP","The server does not know its public address. `ip a` shows only the private one. The internet gateway translates between them."]
    ],
    wrong: [
      ["Thinking a public IP is enough","Without the route to the gateway, nothing gets in or out."],
      ["Calling it public because of its name","Only the route table decides."]
    ],
    ask: [
      ["Timeout or connection refused: what do you conclude?","Timeout means no answer came back: routing, a security group or a network ACL. Refused means that the packet reached the machine, but nothing listens on that port. So with refused I look at the app and not at the network."],
      ["How do you find where a packet is dropped in a VPC?","Reachability Analyzer checks the configuration between two points and names the part that blocks. VPC flow logs show if real traffic was accepted or rejected. If flow logs say accept and there is still no answer, I look inside the server."],
      ["What do VPC flow logs show?","For each connection: source, target, ports, protocol, bytes, and ACCEPT or REJECT. They do not show the content. They go to CloudWatch Logs or S3."]
    ]
  },
  ad2: {
    how: [
      ["How NAT works","It replaces the private source address with its own and remembers the connection, so the answer finds its way back. Nobody can start a connection from outside."],
      ["Zonal","A classic NAT gateway lives in one zone. If all subnets use the same one, that zone is a single point of failure, and traffic between zones costs extra."]
    ],
    wrong: [
      ["Putting the NAT gateway into a private subnet","Then it has no way out itself."],
      ["Sending S3 traffic through NAT","A gateway endpoint is free."]
    ],
    ask: [
      ["How does a server in a private subnet get updates?","Through a NAT gateway in a public subnet: the private route table sends `0.0.0.0/0` to it. For AWS services I use VPC endpoints. The strictest way is no internet at all and an own package mirror."],
      ["NAT costs too much. What do you do?","First I look at who sends the traffic, with flow logs. Usually it is S3, ECR or logs. Gateway endpoints for S3 and DynamoDB are free, and interface endpoints are cheaper per gigabyte. In test systems one NAT gateway may be enough."],
      ["How do you reach a database in a private subnet from your laptop?","With port forwarding in Session Manager through a small server in the VPC, or with a company VPN. I do not make the database public, not even for a short time."]
    ]
  },
  aw9: {
    how: [
      ["Default and own ACLs","The default network ACL allows everything. A new one that you create yourself denies everything until you add rules."],
      ["Where it works","Only at the border of the subnet. Traffic between two servers in the same subnet never passes it."]
    ],
    wrong: [
      ["Allowing port 443 in and nothing out","The answers go to high ports and are dropped."],
      ["Rules without gaps in the numbers","Count in steps of 10 or 100, so that you can put one in between later."]
    ],
    ask: [
      ["When would you really use a network ACL?","To block a certain address range, because security groups cannot deny. Or as a second wall around a database subnet if a rule demands it. For everything else I use security groups, because they are easier to keep correct."],
      ["Are security groups and ACLs checked in an order?","For incoming traffic the network ACL of the subnet comes first, then the security group of the server. For outgoing traffic it is the other way round. Both must allow it."],
      ["One user cannot reach the site, everyone else can. Could it be an ACL?","Yes, if a deny rule covers that address range. I look for low rule numbers with deny, and check WAF rules as well. VPC flow logs show REJECT for this address if the ACL or group is the cause."]
    ]
  },
  dg1: {
    how: [
      ["Say why","For each box name the reason: load balancer against the loss of a server, second zone against the loss of a building, private subnet against attackers."],
      ["Ask first","How many users, how much downtime is allowed, what does it cost if data is lost, what is the budget? The best design depends on the answers."]
    ],
    wrong: [
      ["Drawing everything you know","A simple design with reasons is better than twenty boxes."],
      ["Forgetting the boring parts","Say one sentence about logs, alarms, backups and how releases get there."]
    ],
    ask: [
      ["What is the weak point of this design?","The region. If all of Frankfurt fails, the shop is down. Most companies accept that and keep backups in a second region. If the business needs more, I would add a pilot light or warm standby there."],
      ["Where do you keep the user sessions?","Not on the servers, because any of them may disappear. I put them in Redis or DynamoDB, or use signed tokens. Then every server can answer every user, and scaling is easy."],
      ["Could you build the same without servers?","Yes: CloudFront and S3 for the page, API Gateway and Lambda for the logic, DynamoDB for the data. It costs almost nothing without traffic. It is harder with long tasks, heavy steady load or a relational database."]
    ]
  },
  dg2: {
    how: [
      ["A fixed order","Go through security, availability, scaling, cost and operations. Then you do not forget one."],
      ["The Well-Architected Framework","AWS has six pillars: operational excellence, security, reliability, performance efficiency, cost optimization and sustainability."]
    ],
    wrong: [
      ["Only naming mistakes","Say what could happen, how likely it is, and how to repair it."],
      ["Blaming the person who drew it","Ask why it was done. There may be a reason, such as cost."]
    ],
    ask: [
      ["You find ten problems. Which one first?","The one with the biggest damage that is likely: open customer data comes before everything. Then single points of failure for the main function. Cost and comfort come last. I write the others down with an owner."],
      ["What is a single point of failure? Give an example that people miss.","One part whose failure stops everything. People see the database, but they miss a NAT gateway shared by all zones, one DNS provider, or one person who alone knows how to release."],
      ["How do you move a database to a private subnet without losing data?","I plan a window, take a snapshot, and prepare a subnet group with private subnets. Depending on the setup I switch off public access, or restore the snapshot into the right subnets and point the app to it. I test the way back first."]
    ]
  },
  aw1: {
    how: [
      ["How failover routing works","Checkers in many places ask your page. If enough of them fail, Route 53 stops giving out that record. The TTL decides how quickly users follow."],
      ["Private zones","A private hosted zone answers only inside your VPCs, for names such as `db.internal`."]
    ],
    wrong: [
      ["Changing the zone but not the name servers","The domain must point to the four name servers of your hosted zone, or nobody sees your records."],
      ["A long TTL before a move","Lower it at least one old TTL before the change."]
    ],
    ask: [
      ["Which routing policies do you know, and when do you use them?","Simple for one target. Weighted for canary releases. Latency for several regions. Failover for a standby. Geolocation for laws or languages. Multivalue answer returns several healthy addresses, but it does not replace a load balancer."],
      ["You changed the record, but users still reach the old server. Why?","Their resolver still has the old answer until the TTL is over. I check with `dig` against the name servers of the zone and against a public resolver. Some programs also keep DNS answers for longer than they should."],
      ["How do you move a domain to Route 53 without downtime?","I create the hosted zone and copy all records, including mail records. I compare the answers of both sides with `dig`. Then I change the name servers at the registrar and leave the old zone running for some days."]
    ]
  },
  aw2: {
    how: [
      ["Cache key","CloudFront decides by path, and by the headers, cookies and query strings you choose, whether two requests are the same. The more you add, the fewer hits you get."],
      ["Headers win","`Cache-Control` from the origin says how long a copy lives, inside the minimum and maximum of the cache policy."]
    ],
    wrong: [
      ["Making the bucket public to get rid of a 403","Use Origin Access Control and a bucket policy."],
      ["Invalidating everything after each release","It costs money after the first 1,000 paths a month. Names with a version are better."]
    ],
    ask: [
      ["Why does the certificate for CloudFront have to be in us-east-1?","CloudFront is a global service, and it reads its certificates from that region. The certificate for a load balancer must be in the region of the load balancer. So I sometimes need two."],
      ["How do you protect paid content behind CloudFront?","With signed URLs for single files or signed cookies for many files. They expire. The bucket stays private with Origin Access Control, so nobody can go around CloudFront."],
      ["The hit rate is only 20 percent. What do you do?","I look at what is in the cache key. Cookies or query strings that nobody needs make each request different. I remove them, set longer times for static files, and separate static paths from dynamic ones."]
    ]
  },
  ad3: {
    how: [
      ["Two sides of a role","The trust policy says who may take the role. The permission policy says what the role may do. Both must fit."],
      ["Conditions","A policy can demand more, such as MFA, a source address, a tag or an encrypted connection."]
    ],
    out: { note: "A policy line by line:", text: "{ \"Effect\": \"Allow\", \"Action\": \"s3:GetObject\", \"Resource\": \"arn:aws:s3:::iceberg-invoices/*\" }", rows: [
      ["Effect","`Allow` or `Deny`. A Deny always wins."],
      ["Action","Service and API call. `s3:*` would be everything in S3."],
      ["Resource","On which things. `/*` means the files in the bucket, without it the bucket itself."]
    ] },
    wrong: [
      ["Mixing up bucket and object","`s3:ListBucket` needs the bucket ARN, `s3:GetObject` needs the ARN with `/*`."],
      ["A star in `iam:PassRole`","Somebody could give an admin role to a server and use it. Name the role."]
    ],
    ask: [
      ["What happens when a server uses a role?","The instance profile connects the role to the server. The SDK gets temporary keys from the metadata service and renews them before they expire. So there is nothing to store and nothing to rotate by hand."],
      ["What is a permission boundary?","An upper limit for a user or role. The real rights are what the policy and the boundary both allow. I use it when developers may create roles, so they cannot create one that is stronger than they are."],
      ["How do you write a policy with least privilege?","I begin with the actions the app surely needs, on exact resources. I test, read the AccessDenied messages and add only that. Access Analyzer can create a policy from the real calls in CloudTrail."]
    ]
  },
  ad8: {
    how: [
      ["Four switches","Two of them stop new and existing public ACLs, two stop public policies. New buckets have all four on by default."],
      ["Several places decide","IAM policy, bucket policy, Block Public Access, and endpoint policy. Old ACLs are switched off in new buckets."]
    ],
    wrong: [
      ["Versioning without a lifecycle rule","Old versions stay for ever and cost money, although you do not see them in a normal list."],
      ["Emptying the bucket to \"fix\" a leak","First close access, then look in the logs at who read the files."]
    ],
    ask: [
      ["Somebody tells you a bucket was public for a week. What do you do?","I block public access at once. Then I find out what was in it and who read it, from server access logs or CloudTrail data events if they were on. I inform security and the legal team, because there may be a duty to report it. Then I add a rule against it."],
      ["How do you force HTTPS and encryption?","A bucket policy with a Deny when `aws:SecureTransport` is false. New objects are encrypted by default since 2023. If the company needs its own key, I set SSE-KMS as the bucket default."],
      ["What does a delete marker do?","In a bucket with versions, a delete without a version id only adds a marker on top. The file looks gone, but the versions are there. If I delete the marker, the file is back. A delete with a version id is final."]
    ]
  },
  aw7: {
    how: [
      ["Caching","Do not ask Secrets Manager for each request. The AWS libraries can keep the value for some minutes, which saves money and time."],
      ["How rotation works","A Lambda function creates a new password, sets it in the database, tests it, and then marks the new version as current."]
    ],
    wrong: [
      ["Printing a secret in a log","Then it is stored in clear text again. Treat it as leaked and rotate it."],
      ["A secret as a plain environment variable in a task definition","Everybody who can read the definition sees it. Use the `secrets` field with the ARN."]
    ],
    ask: [
      ["A password is in the git history. Is it enough to delete the line?","No. The history still has it, and others may have copies. I change the password first, because that makes the leaked one useless. Then I clean the history if needed and add a scanner to the pipeline."],
      ["The app fails each time the secret rotates. Why?","It reads the password only at the start and keeps it. The app must read the secret again when a login fails. Rotation with two alternating users also helps, because the old password works a little longer."],
      ["How does a container on ECS get a secret?","The task definition names the secret ARN, and the execution role may read it. ECS puts the value into the container at the start. A new value needs a new task, or the app reads it itself with the task role."]
    ]
  },
  aw8: {
    how: [
      ["Endpoints","Without internet the server needs interface endpoints for `ssm`, `ssmmessages` and, for older agents, `ec2messages`."],
      ["Records","Sessions can be written to S3 or CloudWatch Logs, and CloudTrail shows who opened one."]
    ],
    wrong: [
      ["Attaching the role and expecting it at once","The agent may need some minutes, or a restart."],
      ["Thinking no port means no risk","Whoever has `ssm:StartSession` can get a shell. Limit it by tag."]
    ],
    ask: [
      ["What are the advantages over a bastion?","There is no open port, no SSH key to hand out, and no extra server to patch. IAM decides who may connect, and everything is recorded. It also works for servers in private subnets."],
      ["How do you reach a private database through Session Manager?","With port forwarding to a remote host: I start a session with the document `AWS-StartPortForwardingSessionToRemoteHost`, name the database and the ports, and then connect to localhost with my normal tool."],
      ["How do you patch 300 servers?","With Patch Manager: a baseline says which patches are allowed, and maintenance windows say when. Test servers come first. For auto scaling groups I build a new image and replace the servers, which is cleaner than patching."]
    ]
  },
  ad6: {
    how: [
      ["Memory is also CPU","More memory gives more CPU. A function with double memory may run in half the time and cost the same."],
      ["Retries","A synchronous call gives the error back to the caller. An asynchronous one is tried again twice. Messages from a queue come back until they work or go to a dead letter queue."]
    ],
    wrong: [
      ["Raising the timeout and stopping there","Find out why it is slow. Behind API Gateway the client gives up after about 29 seconds by default anyway."],
      ["Alarms without data","If a function never runs, there are no errors. Decide what missing data means."]
    ],
    ask: [
      ["Your function works alone, but fails under load. Why?","I look at `Throttles` and `ConcurrentExecutions`: maybe the account limit is reached. Or the function opens too many database connections, and then RDS Proxy helps. Or a service behind it is too slow."],
      ["How do you make a good alarm?","It rings for something users feel, such as the error rate and not a single error. It has a sensible time, says what to do, and goes to somebody who can act. If nobody has to do anything, it should not ring."],
      ["What is the difference between metrics and logs in CloudWatch?","Metrics are numbers over time, cheap and good for graphs and alarms. Logs are lines of text with details. A metric filter can turn log lines into a number."]
    ]
  },
  aw6: {
    how: [
      ["What stays alive","After a run the environment is kept for a while. Code outside the handler runs only once per environment, so connections belong there."],
      ["Role and permission","The execution role is what the function may do. The resource policy is who may call the function."]
    ],
    wrong: [
      ["Writing files and expecting them later","Only `/tmp` can be written, and it goes away with the environment."],
      ["One big function for everything","It starts slowly, has too many rights, and is hard to change."]
    ],
    ask: [
      ["When is Lambda the wrong choice?","For tasks over 15 minutes, for steady heavy load where servers are cheaper, for programs that need special hardware or lots of local state, and when a cold start is not acceptable. Then I use Fargate or EC2."],
      ["How do you limit what one function can take from the others?","With reserved concurrency. It guarantees the function a number of runs and is also its maximum. So one function cannot use up the account limit, and a database behind it is protected."],
      ["API Gateway gives \"Internal Server Error\", but the function log is empty. Why?","The function was never called. Usually the permission for API Gateway is missing, or the integration has a wrong ARN. If there is a log but still an error, the answer often has the wrong format."]
    ]
  },
  aw3: {
    how: [
      ["At least once","A standard queue can deliver a message twice and not in order. A FIFO queue keeps the order within a message group and removes duplicates that arrive within five minutes."],
      ["Long polling","With a wait time of up to 20 seconds the worker asks less often. This saves money and is quicker."],
      ["Limits","Messages are kept for 4 days by default and at most 14."]
    ],
    wrong: [
      ["A visibility timeout that is too short","A second worker takes the message while the first one still works. AWS advises six times the function timeout for Lambda."],
      ["Big data in the message","Put the file into S3 and only its address into the message."]
    ],
    ask: [
      ["How do you make a worker safe against double messages?","I make it idempotent. Each order has an id, and the worker writes it with a condition such as \"only if not there yet\". The second time nothing happens. For payments I send the same idempotency key to the provider."],
      ["How do you scale the workers?","By the number of waiting messages per worker, not by CPU. For servers or containers I use target tracking on that number. Lambda does it alone, and there I set a maximum so that the database survives."],
      ["When do you use SNS and SQS together?","When several systems need the same event. The topic sends a copy to each queue. So each system works at its own speed, and nothing is lost if one is down."]
    ]
  },
  aw4: {
    how: [
      ["Read the age","`ApproximateAgeOfOldestMessage` tells you how late you are. A large number of messages can be fine if it goes down."],
      ["After the fix","A DLQ redrive sends the messages back to the first queue. Repair the code first, or they come straight back."]
    ],
    wrong: [
      ["A DLQ without an alarm","It is a place where orders disappear quietly."],
      ["Retention that is too short in the DLQ","For a standard queue the age counts from the first queue. Set the DLQ to 14 days."]
    ],
    ask: [
      ["The queue grows, but nothing is broken. What do you do?","Then the workers are too slow for what comes in. I check how long one message takes and where the time goes. Then I add workers, handle messages in batches, or make the slow part faster. I check first that the database can take it."],
      ["How do you choose maxReceiveCount?","High enough for short problems, so that a brief network error does not move good messages, and low enough to stop a poison message soon. I usually begin with 3 to 5."],
      ["One message in a batch fails in Lambda. What happens?","By default the whole batch comes back, also the good ones. I turn on partial batch responses, so the function reports only the failed ids. The work must be safe to repeat in any case."]
    ]
  },
  aw5: {
    how: [
      ["Limits to remember","One item can have up to 400 KB. One partition takes about 3,000 read units and 1,000 write units per second."],
      ["GSI and LSI","A global secondary index has another partition key and can be added later. A local one has the same partition key with another sort key and must be made with the table."],
      ["Consistency","Reads are eventually consistent by default and cost half. A strongly consistent read sees the newest write."]
    ],
    wrong: [
      ["Designing it like SQL","There are no joins. First write down the questions, then the table."],
      ["A filter to save money","The filter works after the read. You pay for everything that was read."]
    ],
    ask: [
      ["What is a hot partition and how do you fix it?","Too many requests hit one key, so they are throttled although the table has room. I choose a key with more different values, add a random or computed suffix to spread writes, or put a cache in front for reads."],
      ["On-demand or provisioned?","On-demand for new apps and traffic that jumps: no planning. Provisioned with auto scaling for steady traffic, because it can be cheaper. The mode can be changed later."],
      ["How do you delete old items without cost?","With TTL. I store an end time in seconds in a field, and DynamoDB deletes the item some time after that, usually within a few days. So my code must still check the time when it reads."]
    ]
  },
  ax1: {
    how: [
      ["Three kinds of keys","AWS owned keys are invisible and free. AWS managed keys, such as `aws/s3`, cannot be changed. Customer managed keys give you the policy, the rotation and the deletion."],
      ["Key policy first","Without a key policy that allows it, not even an admin can use the key. It can hand the decision to IAM."]
    ],
    wrong: [
      ["Deleting a key to save money","Everything encrypted with it is lost. Disable it first and watch."],
      ["Sharing a snapshot encrypted with the AWS managed key","Other accounts can never use that key. You need a customer managed one."]
    ],
    ask: [
      ["Another account must read an encrypted file. What is needed?","Three things: the bucket policy allows the other account, the key policy allows it to use `kms:Decrypt`, and the IAM policy in the other account allows both. It must be a customer managed key."],
      ["What does rotation change?","AWS makes new key material and uses it for new data. The old material stays, so old data can still be opened. The key id and the alias stay the same, so no code changes. It does not encrypt old data again."],
      ["KMS requests are throttled. What do you do?","I look at who calls it so often. For S3 I turn on bucket keys. In my own code I use data keys and keep them for a short time. If that is not enough, I ask for a higher limit."]
    ]
  },
  ax2: {
    how: [
      ["Management and data events","Changes to resources are recorded by default. Reading single S3 files or calling a Lambda are data events. You must turn them on, and they cost money."],
      ["Delay","Events usually arrive after some minutes. For quick reactions use EventBridge."]
    ],
    out: { note: "The important parts of an event:", text: "{ \"eventTime\": \"2026-12-11T23:41:07Z\", \"eventName\": \"PutBucketPolicy\",\n  \"userIdentity\": { \"type\": \"IAMUser\", \"userName\": \"tom\", \"accessKeyId\": \"AKIATOM1\" },\n  \"sourceIPAddress\": \"198.51.100.23\", \"errorCode\": \"AccessDenied\" }", rows: [
      ["eventName","The API call."],
      ["userIdentity","Who did it. With a role you see the role and the session name."],
      ["sourceIPAddress","From where. An AWS service name means a service did it for somebody."],
      ["errorCode","Only there if it failed. Many of them can be an attacker who tries things."]
    ] },
    wrong: [
      ["Keeping the logs in the same account","An attacker with admin rights deletes them. Send them to a separate log account."],
      ["Believing the trail is on because it exists","Check that it is logging."]
    ],
    ask: [
      ["How do you see who deleted a server?","I search CloudTrail for `TerminateInstances` in that region, with the time or the instance id. The event shows the user or role, the address and the time. If it was an auto scaling group, the event shows the service."],
      ["How do you react to a dangerous change within a minute?","EventBridge matches the CloudTrail event, such as an opened security group, and starts a Lambda or sends a message. Config can also repair it automatically. I begin with messages, so that automation does not break something by itself."],
      ["How do you prove that nobody changed the logs?","With log file validation. CloudTrail writes signed digest files, and the CLI can check them. The bucket has versions and Object Lock, and only the security team can reach the log account."]
    ]
  },
  ax4: {
    how: [
      ["Count first","A rule in Count mode only reports. After some days you see which good requests it would have blocked."],
      ["Rate rules","They count requests per address over a time window and block above a limit. Good against simple floods and password guessing."]
    ],
    wrong: [
      ["Believing WAF replaces safe code","An attacker finds a way around. The real fix for SQL injection is prepared statements."],
      ["Leaving the origin open","If people can reach the load balancer directly, a WAF on CloudFront is useless. Let in only CloudFront."]
    ],
    ask: [
      ["WAF blocks real customers. What do you do?","I look in the WAF logs for the rule that matched. I switch only that rule to Count or make an exception for that path, and do not turn the whole WAF off. Then I test and tighten it again."],
      ["How do you protect a site against DDoS?","AWS Shield Standard is always on against network attacks. I put CloudFront in front, use rate rules in WAF, hide the origin and let the app scale. For large risks there is Shield Advanced with a support team."],
      ["How does SQL injection work, and what is the fix?","The app builds a query by joining text with user input, so the input can change the query. The fix is prepared statements, where input is only data. The database user should also have few rights."]
    ]
  },
  ax8: {
    how: [
      ["What happens in a failover","The DNS name moves to the standby. Open connections break. The app must connect again, and Java programs must not keep DNS answers for ever."],
      ["Newer kind","A Multi-AZ cluster has two standbys that can also be read, and fails over faster. The classic kind has one standby that cannot be read."]
    ],
    wrong: [
      ["Reading from a replica directly after a write","The change may not be there yet. Read your own writes from the main database."],
      ["Thinking a replica is a backup","A wrong delete is copied as well."]
    ],
    ask: [
      ["How do you see that a replica is behind, and what helps?","The metric is `ReplicaLag`. Typical causes are a too small replica, long queries on it, or a big change on the main database. I make it at least as strong as the main one and split large changes."],
      ["What does the app need for a smooth failover?","Short DNS caching, connection checks, retries with a growing pause, and a limit for waiting. RDS Proxy helps, because it holds the connections and finds the new main database itself."],
      ["When does RDS fail over by itself?","When the zone or the hardware fails, the network to it is lost, or during some maintenance such as a change of the class. A slow query or a full disk does not start a failover."]
    ]
  },
  ax9: {
    how: [
      ["Other patterns","With write-through the app writes to cache and database together, so the cache is fresh, but it also holds things nobody reads."],
      ["Memory full","The eviction policy decides what goes. For a pure cache `allkeys-lru` throws away what was not used for longest."]
    ],
    wrong: [
      ["Using it as the only store","If the cache is empty, the app must still work, only slower."],
      ["One time to live for all keys","They all expire at once. Add some random seconds."]
    ],
    ask: [
      ["How do you decide the time to live?","I ask how old the answer may be. Prices need seconds or a delete on change, a list of countries can stay for a day. Then I look at the hit rate and the load of the database."],
      ["The hit rate suddenly falls. What do you check?","Evictions and memory first: maybe it is full. Then whether a release changed the key names, whether a node was replaced, and whether something deletes many keys. During that time I watch the database."],
      ["Redis or DynamoDB for sessions?","Redis is faster and simple, but lives in memory, so I need a replica. DynamoDB is durable, needs no servers and deletes old sessions with TTL. For most apps both work, and I take what the team already runs."]
    ]
  },
  ax10: {
    how: [
      ["What is copied","New objects and, if you choose it, delete markers. Deleting a certain version is never copied, which protects against bad intent."],
      ["Another account","Replication into another account with changed ownership protects also when the first account is taken over."]
    ],
    wrong: [
      ["Expecting old files in the copy","Replication starts with new ones. Use Batch Replication for the rest."],
      ["Testing COMPLIANCE mode with a long time","Nobody can delete it, and you pay for it until then. Try it with one day."]
    ],
    ask: [
      ["Is replication a backup?","Only partly. It protects against the loss of a region or bucket. A bad change is copied too. With versions, Object Lock and another account it becomes a real protection."],
      ["What is the difference between governance and compliance mode?","In governance mode people with a special right can remove the lock. In compliance mode nobody can, not even root, until the date. I use governance for tests and accidents, and compliance for legal rules."],
      ["How do you keep the cost of versions low?","A lifecycle rule deletes old versions after some days or moves them to a cheaper class, keeps for example the last three, and removes unfinished uploads and lonely delete markers."]
    ]
  },
  ax11: {
    how: [
      ["Speed","Each file operation goes over the network. Many tiny files are slow. Elastic throughput grows with the need."],
      ["Access","The security group decides who can connect. Access points give an app its own folder and user."],
      ["Windows","EFS is for Linux. For Windows shares there is FSx for Windows File Server."]
    ],
    wrong: [
      ["Putting a database on EFS","Use EBS or RDS."],
      ["Never cleaning up","You pay per GB. A lifecycle rule moves files that nobody reads to a cheaper class."]
    ],
    ask: [
      ["Mounting EFS hangs. What do you check?","A hang or timeout means network: does the security group of the mount target allow port 2049 from the servers, is there a mount target in this zone, does the DNS name resolve in the VPC. \"Access denied\" would point to a policy."],
      ["When do you choose S3 over EFS?","If the app can use an API and does not need a real folder. S3 is much cheaper, has no servers and works with CloudFront. EFS is for programs that must open, change and lock files in a shared folder."],
      ["How do pods in EKS share files?","With the EFS CSI driver and a volume with ReadWriteMany. An EBS volume can usually be used only by pods on one node."]
    ]
  },
  ad4: {
    how: [
      ["Health checks have numbers","Interval, timeout, and how many good or bad answers are needed. With 30 seconds and 2 failures it takes about a minute until a server gets no more visitors."],
      ["Draining","A server that is taken out gets time to finish its requests, 300 seconds by default."]
    ],
    wrong: [
      ["A health check that tests the database","If the database is slow, all servers become unhealthy at once."],
      ["Forgetting the grace period","A new server that needs 3 minutes to start is replaced before it is ready."]
    ],
    ask: [
      ["An ALB returns 502, 503 or 504. What does each mean?","502: the server closed the connection or sent a broken answer. 503: no healthy or no registered server. 504: the server did not answer in time. The metrics tell me if the error comes from the load balancer or from the target."],
      ["All targets are unhealthy, but the app works with curl on the server. Why?","The load balancer sees something else: a wrong port or path, a redirect or 401 where 200 is expected, the app listening only on 127.0.0.1, or a security group that does not let the load balancer in."],
      ["What are sticky sessions, and do you like them?","A cookie keeps a user on the same server. It helps old apps that store sessions in memory. But load is not spread well, and sessions are lost with the server. I prefer sessions in Redis."]
    ]
  },
  ad5: {
    how: [
      ["Two kinds of health","The group first looks only at the EC2 status. Turn on the load balancer health check, or a server with a dead app stays."],
      ["Kinds of scaling","Target tracking for most cases, step scaling for special rules, scheduled for known times, predictive for daily patterns."]
    ],
    wrong: [
      ["Desired equal to maximum","The group cannot grow, and nobody notices until the sale."],
      ["Slow start","If a server needs 10 minutes, scaling comes too late. Bake a ready image, or keep a warm pool."]
    ],
    ask: [
      ["How do you release a new version with an auto scaling group?","I make a new version of the launch template and start an instance refresh. It replaces servers in steps, keeps enough healthy ones, and can stop or roll back when an alarm rings."],
      ["The group starts servers and terminates them again and again. Why?","Usually they fail the health check: wrong path, app not started yet, grace period too short, or an error in user data. I read the scaling activities, then keep one server out of the group to look at its log."],
      ["CPU is low, but the app is slow. What do you scale on?","On what really is the limit: requests per server, the length of a queue, or response time. For an app that mostly waits, CPU never goes up, so scaling on CPU does nothing."]
    ]
  },
  ad7: {
    how: [
      ["Two roles","The execution role is for ECS itself: pull the image, write logs, read secrets. The task role is for your code."],
      ["During a release","minimumHealthyPercent and maximumPercent say how many tasks may be missing or extra. The circuit breaker stops a release that never gets healthy, and can go back."]
    ],
    out: { note: "The part of describe-tasks that matters:", text: "\"stoppedReason\": \"CannotPullContainerError: ... shop:5: not found\",\n\"containers\": [ { \"name\": \"shop\", \"exitCode\": 137, \"reason\": \"OutOfMemoryError\" } ]", rows: [
      ["stoppedReason","Why ECS stopped the task."],
      ["CannotPullContainerError","Wrong tag, no right to pull, or no way to ECR."],
      ["exitCode 137","Killed, usually too little memory. 1 is an error of the app, 0 means it ended normally."]
    ] },
    wrong: [
      ["Using the tag `latest`","Nobody knows what runs, and going back is not possible."],
      ["Giving the rights to the wrong role","\"Cannot pull\" is the execution role, \"AccessDenied\" in the app log is the task role."]
    ],
    ask: [
      ["ECS or EKS?","ECS is simpler, has no cluster fee, and fits well with AWS. EKS is standard Kubernetes with a large choice of tools, but needs more knowledge and updates. Without Kubernetes experience or a need for it, I would start with ECS on Fargate."],
      ["Fargate or EC2?","Fargate: no servers to patch, pay per task, good for small and changing loads. EC2: cheaper for large steady loads, possible with GPUs and special settings, but I look after the servers."],
      ["How do you get into a running container on Fargate?","With ECS Exec: `aws ecs execute-command`. It uses Session Manager, needs rights in the task role and must be switched on for the service. I use it to look, not to repair, because the next task is new."]
    ]
  },
  aw14: {
    how: [
      ["Who pays for what","You pay for the control plane per hour, plus the nodes, load balancers and disks. Old Kubernetes versions cost much more in extended support."],
      ["Pod addresses","Every pod takes an address from the subnet. How many pods fit on a node depends on its type."]
    ],
    wrong: [
      ["Updating everything at once","Control plane first, one version at a time, then add-ons and nodes. Check for removed APIs before."],
      ["Admin rights for everyone","Use access entries that connect IAM roles to Kubernetes groups."]
    ],
    ask: [
      ["kubectl says \"You must be logged in to the server\". What do you check?","Which identity I have with `aws sts get-caller-identity`, whether kubeconfig points to the right cluster and region, and whether that role has an access entry in the cluster. The one who created the cluster gets in, others must be added."],
      ["Pods are pending. What are the reasons on EKS?","Not enough CPU or memory on the nodes, no free addresses in the subnet, a taint or selector that fits no node, or a disk that is in another zone. `kubectl describe pod` tells me which one."],
      ["Karpenter or Cluster Autoscaler?","The Cluster Autoscaler changes the size of node groups that exist. Karpenter starts exactly the node types that waiting pods need, is quicker, mixes Spot, and also removes nodes that are half empty. For new clusters I would look at Karpenter or Auto Mode first."]
    ]
  },
  ax5: {
    how: [
      ["What a listener does","It has a port and a protocol, a certificate for HTTPS, and rules. Each rule has conditions and an action: forward, redirect, fixed answer or login."],
      ["Client address","The app behind an ALB sees the address of the load balancer. The real one is in the header `X-Forwarded-For`."]
    ],
    wrong: [
      ["Two rules in the wrong order","`/api/*` with priority 20 never works if `/*` has priority 10."],
      ["Expecting the path to be cut off","By default the app receives the full path, `/api/orders` and not `/orders`."]
    ],
    ask: [
      ["How do you put 20 small services behind one load balancer?","One ALB with a rule per host name or path, and one target group for each service. It saves money. The risk is that one mistake touches all, so I manage the rules in code."],
      ["How do you do HTTPS on a load balancer?","A certificate from ACM on the listener for port 443, and a second listener on port 80 that redirects to HTTPS. ACM renews the certificate. Behind the load balancer I can use HTTP or HTTPS, depending on the rules of the company."],
      ["Can an ALB have a fixed IP?","No, its addresses change. If a partner needs fixed ones, I put an NLB with Elastic IPs in front of the ALB, or use Global Accelerator, which gives two fixed addresses."]
    ]
  },
  ax17: {
    how: [
      ["Tag and digest","A tag is a name that can move. A digest, `sha256:...`, is the content itself. Deploying by digest is the safest."],
      ["Who pulls","On ECS the execution role, on EKS the role of the node. In a private subnet they need NAT or endpoints for ECR and S3, because the layers lie in S3."]
    ],
    wrong: [
      ["Long-lived keys in CI","Use OIDC and a role."],
      ["A cleanup rule that deletes what is running","Keep enough images, or mark production images with an own tag prefix."]
    ],
    ask: [
      ["The node cannot pull an image from ECR. What do you check?","The name and tag, the rights of the role, the region and account in the address, and the way to ECR: NAT or endpoints. If the image is in another account, its repository policy must allow mine."],
      ["The scan finds 200 problems. What do you do?","I sort by severity and by whether a fix exists and the package is used. A newer or smaller base image usually removes most of them. I block releases only for critical ones with a fix, or the team stops reading the reports."],
      ["How do you use the same image in all stages?","I build it once, test it, and promote the same digest from test to production. Only the settings differ. If I built it again for production, I would release something that nobody tested."]
    ]
  },
  aw10: {
    how: [
      ["Gateway endpoint","It works only inside the VPC. The office behind a VPN or a peered VPC cannot use it."],
      ["Interface endpoint","It has a private address and a security group. With private DNS the normal service name points to it, so the code stays the same."],
      ["Endpoint policy","It can limit which buckets are reachable through the door. That stops people from copying data to their own bucket."]
    ],
    wrong: [
      ["Forgetting a route table","The endpoint works only for the route tables you name."],
      ["A security group that blocks 443","The interface endpoint is there, but all calls time out."]
    ],
    ask: [
      ["How do you make sure a bucket is reachable only from our VPC?","With a bucket policy that denies requests unless `aws:SourceVpce` is our endpoint. I am careful: this also locks out the console and other tools, so I keep an exception for an admin role."],
      ["Are interface endpoints always cheaper than NAT?","No. Each costs per hour and zone. For little traffic to many services, NAT can be cheaper. I compare the gigabytes to each service. The gateway endpoint for S3 and DynamoDB is free, so I always create it."],
      ["What is PrivateLink?","A way to offer a service privately to other VPCs. The provider puts it behind an NLB, and the user creates an interface endpoint. The networks are not joined, so the ranges may even overlap."]
    ]
  },
  aw11: {
    how: [
      ["DNS","Turn on DNS resolution for the peering, or names of the other side give public addresses."],
      ["Security groups","In the same region you can name a group of the other VPC as a source."]
    ],
    wrong: [
      ["Overlapping ranges","Peering is refused. This is why ranges need a plan for the whole company."],
      ["Forgetting the route back","The question arrives and the answer is lost, so you see a timeout."]
    ],
    ask: [
      ["Peering is active, but there is no connection. What do you check?","Routes on both sides, for the right subnets. Then security groups and network ACLs, then DNS. Reachability Analyzer shows the missing part."],
      ["Two companies merge and both use 10.0.0.0/16. What now?","Peering is not possible. For single services I use PrivateLink, because it does not join networks. A private NAT gateway can translate addresses. In the long run one side gets new ranges."],
      ["What does peering cost?","The connection itself is free. Data between zones costs the normal price, and data between regions costs the inter-region price. Inside one zone it is free."]
    ]
  },
  ax6: {
    how: [
      ["Route tables in the hub","You can give prod and dev different tables, so both reach shared services but not each other."],
      ["Inspection","All traffic can be sent through one VPC with a firewall."]
    ],
    wrong: [
      ["Routes only in the hub","The route tables of the VPCs need a route to the hub as well."],
      ["One wide route without thinking","`10.0.0.0/8` to the hub also catches ranges that do not exist. That is fine if you know it."]
    ],
    ask: [
      ["When does a Transit Gateway pay off?","From about four or five VPCs, or when VPN and Direct Connect join. Each attachment costs per hour and each gigabyte too. For two or three VPCs with much traffic, peering is cheaper."],
      ["How do you separate prod and dev on one Transit Gateway?","With two route tables. Prod attachments use one, dev the other, and neither has a route to the other. Shared services appear in both. I test it with Reachability Analyzer."],
      ["Reachability Analyzer says \"reachable\", but the app does not answer. Why?","It reads only the AWS configuration. It does not know if the program runs, listens on the right address, or if a firewall on the server blocks. So next I look on the server."]
    ]
  },
  ax7: {
    how: [
      ["Two tunnels","They end in two zones. AWS does maintenance on them one at a time, so the office router should use both."],
      ["MTU","IPsec needs some bytes for itself. If large packets hang while small ones work, lower the MSS on the router."]
    ],
    wrong: [
      ["Only one tunnel configured","Everything works until AWS updates that side."],
      ["Forgetting the firewall of the office","UDP 500 and 4500 must be allowed."]
    ],
    ask: [
      ["The tunnel is up, but no traffic flows. What do you check?","Routes first: the VPC table must send the office range to the gateway, and the office router the VPC range into the tunnel. Then security groups and ACLs, then the firewall in the office. Overlapping ranges are also a common cause."],
      ["Static routes or BGP?","BGP, if the router can do it. It announces networks itself and moves to the second tunnel when one fails. Static routes are simple and fine for one small office."],
      ["How do single employees connect?","Site-to-Site connects networks. For people I use AWS Client VPN or a zero trust tool. If they only need servers, Session Manager may be enough."]
    ]
  },
  ax12: {
    how: [
      ["Reading limits","Each shard gives 2 MB per second to all normal readers together. With enhanced fan-out each reader gets its own 2 MB."],
      ["Retention","24 hours by default, up to 365 days."],
      ["Iterator age","The metric `IteratorAgeMilliseconds` shows how far a reader is behind."]
    ],
    wrong: [
      ["A partition key with few values","All records go to one shard, and more shards do not help."],
      ["Ignoring FailedRecordCount","The call says success, but some records were refused."]
    ],
    ask: [
      ["A consumer is falling behind. What do you do?","I look at the iterator age and at errors. One bad record can block a shard, because order is kept. With Lambda I raise the parallelization factor or the batch size, split a bad batch, and send failures aside. Or I add shards."],
      ["Kinesis or Kafka?","Kinesis is easier: nothing to run, IAM built in. Kafka, on AWS as MSK, has a larger ecosystem, longer storage and no lock-in, but more work. If the team already uses Kafka tools, I take MSK."],
      ["How is order guaranteed?","Only within one shard, so I use the customer or order id as the partition key. After resharding, a reader must finish the old shards before the new ones. The official library does that."]
    ]
  },
  ax16: {
    how: [
      ["Standard and Express","Standard runs up to a year, keeps every step and starts each run once. Express runs up to five minutes, is cheap for very many runs, and may run twice."],
      ["Direct calls","It can call many AWS services directly, without a Lambda in between."]
    ],
    wrong: [
      ["Large data between steps","The limit is 256 KB. Put the data in S3 and pass the address."],
      ["Retrying everything","A wrong card number stays wrong. Retry only errors that can pass by themselves."]
    ],
    ask: [
      ["How do you undo half of a failed order?","With the saga pattern. Each step has a step that takes it back, such as releasing the stock. A Catch leads to those steps in reverse order. There is no single transaction over all services."],
      ["How does a workflow wait for a person?","With a task token. The workflow sends the token, for example in a mail link, and pauses without cost for compute. When the person clicks, a function returns the token and it goes on. I add a timeout."],
      ["A scheduled rule did not run. What do you check?","Whether it is enabled, the time in UTC, the cron fields, and the rights to start the target. The metrics Invocations and FailedInvocations show if it tried. A dead letter queue keeps what failed."]
    ]
  },
  aw12: {
    how: [
      ["Change set","It shows before the update what will be added, changed or replaced. \"Replacement: True\" on a database is a warning."],
      ["Drift","If somebody changes things by hand, drift detection shows the difference."],
      ["Order","`!Ref` and `!GetAtt` tell CloudFormation what depends on what. `DependsOn` is for the rest."]
    ],
    wrong: [
      ["Changing things by hand in the console","The next update can fail or take the change back."],
      ["Reading only the last error","The first CREATE_FAILED is the cause. \"Resource creation cancelled\" is only a result."]
    ],
    ask: [
      ["A stack hangs in UPDATE_ROLLBACK_FAILED. What do you do?","Something could not be put back, often because it was changed or deleted by hand. I find it in the events, repair the cause, and run continue-update-rollback. If needed I skip that resource and correct it later."],
      ["How do you protect a database in a stack?","DeletionPolicy and UpdateReplacePolicy set to Retain or Snapshot, a stack policy that forbids replacing it, termination protection for the stack, and a change set before each update."],
      ["How do you use one template for test and production?","With parameters and conditions for size and number, and mappings per region. Bigger setups are split into several stacks. CloudFormation StackSets put the same stack into many accounts."]
    ]
  },
  aw13: {
    how: [
      ["Compare fairly","Compare the error rate of green with blue at the same time, not with yesterday."],
      ["Database in three steps","Add the new column, release code that can use both, remove the old one later. This is called expand and contract."]
    ],
    wrong: [
      ["Switching off blue at once","Keep it for some hours or days. It is your way back."],
      ["Looking only at the average","With 10 percent of traffic, a broken green hardly moves the total."]
    ],
    ask: [
      ["How do you automate a canary release?","With CodeDeploy, ECS or a tool such as Argo Rollouts. It sends 10 percent, waits, checks alarms, and goes on or back by itself. The important part is choosing metrics that show real trouble."],
      ["What about users who are in the middle of an order during the switch?","Sessions must not live on the servers. Both versions read the same session store and must understand its data. Old connections are drained, so requests that are running can finish."],
      ["When is a rolling release enough?","When versions can run side by side, going back may take some minutes, and the risk is low. Most internal services are like that. I use blue-green or canary where an error quickly costs money."]
    ]
  },
  aw15: {
    how: [
      ["Role chain","Your user or role must be allowed to call `sts:AssumeRole`, and the trust policy of the target role must allow you. Both sides, always."],
      ["Control Tower","It sets up many accounts with logging, guard rails and single sign-on in a standard way."]
    ],
    out: { note: "The end of an AccessDenied message:", text: "... is not authorized to perform: cloudtrail:StopLogging with an explicit deny in a service control policy", rows: [
      ["is not authorized to perform","Which action was refused."],
      ["explicit deny","Somebody forbade it. A new Allow does not help."],
      ["service control policy","Which kind of policy. Others are identity-based, resource-based, or permissions boundary."]
    ] },
    wrong: [
      ["Working in the management account","SCPs do not limit it. Keep it empty."],
      ["A role that a foreign company can use without an external id","Another customer of that company could get in by a trick, the confused deputy."]
    ],
    ask: [
      ["An SCP allows everything, but the user still cannot do it. Why?","An SCP gives no rights. It only sets the limit. The user still needs an IAM policy that allows the action."],
      ["Which accounts would you create for a small company?","One management account with nothing in it, one for logs and security, one for shared tools, and separate ones for development, test and production. Everybody signs in through Identity Center."],
      ["How do you give an outside monitoring company access?","With a role in my account that trusts their account number, with an external id and read-only rights. No user and no keys. I can remove the role at any time and see its use in CloudTrail."]
    ]
  },
  aw16: {
    how: [
      ["How exact","RDS saves the transaction logs every five minutes. So you can go back to any second, up to about the last five minutes."],
      ["A new database has default settings","Check the security group, the parameter group and Multi-AZ after a restore."]
    ],
    wrong: [
      ["Restoring over the running system","It is not possible, and good so. You get a second database and decide in peace."],
      ["Never testing","Most teams find out in the emergency that a restore takes four hours."]
    ],
    ask: [
      ["How do you decide RPO and RTO?","The business decides. I ask what an hour of downtime and an hour of lost data cost, and show the price of each solution. A shop may need minutes, an internal wiki can wait a day."],
      ["Only one table was destroyed. Do you switch to the restored database?","Not always. New data has come in since. I restore to a second database, export only that table and put the rows back. So nothing else is lost."],
      ["How do you test disaster recovery?","With a planned exercise at least once or twice a year. We restore into another account or region, start the app, measure the time and write down what was missing. The runbook is corrected after each one."]
    ]
  },
  aw17: {
    how: [
      ["Know the limits of the tool","Compute Optimizer sees memory only if the CloudWatch agent reports it."],
      ["Utilization and coverage","Utilization: do we use what we promised? Coverage: how much of our use has a discount? Look at both each month."]
    ],
    wrong: [
      ["Buying a three-year plan for today's size","Begin with one year and cover only the base that always runs."],
      ["Forgetting the software","ARM needs ARM images and libraries."]
    ],
    ask: [
      ["Tell me about a cost you reduced.","I would tell it in this order: what I saw in Cost Explorer, what I checked before touching anything, what I changed, how much it saved each month in numbers, and what stops it from coming back, such as a rule or an alarm."],
      ["How do you reduce the cost of logs?","I set a retention time for each log group, because the default is to keep them for ever. I lower the log level, drop noise before it is sent, and move old logs to S3. I check which group is the largest first."],
      ["Development systems run all night. What do you do?","I stop them with a schedule in the evening and start them in the morning, for servers and databases, chosen by tag. That saves about two thirds. Teams can exclude a system for one night if they need it."]
    ]
  },
  ax13: {
    how: [
      ["Full or incremental","For most services the first backup is full and the next ones only hold changes."],
      ["Two lock modes","In governance mode people with rights can remove the vault lock. In compliance mode it is final after a cooling-off time."]
    ],
    wrong: [
      ["Tags with a small difference","`Backup=Daily` is not `backup=daily`. Those resources are not covered."],
      ["Backups in the same account only","An attacker with admin rights deletes both. Copy to another account."]
    ],
    ask: [
      ["How do you find resources without a backup?","AWS Backup Audit Manager and a Config rule report what has no plan. I send that list to the owners every week. New resources get the tag from Terraform by default."],
      ["How long do you keep backups?","As long as the law and the business need. A usual pattern is daily for 35 days, monthly for a year, yearly for longer in cold storage. Personal data must also be deleted at some time, so for ever is not a good answer."],
      ["How do you prove that a restore works?","With restore testing in AWS Backup. It restores on a schedule into a test place, I run a check on the data, and it records how long it took. Then it cleans up."]
    ]
  },
  ax15: {
    how: [
      ["Pools","Each type in each zone is its own pool. If you accept ten types in three zones, you have thirty pools and are rarely left without servers."],
      ["Two signals","The rebalance recommendation can come earlier and says the risk is higher. The interruption notice comes two minutes before."]
    ],
    wrong: [
      ["One type in one zone","AWS can take all your servers in one moment."],
      ["A job without saved progress","Six hours of work are gone. Save a checkpoint every few minutes."]
    ],
    ask: [
      ["Which work would you never put on Spot?","A single database, anything that cannot be interrupted, and long jobs that cannot save their progress. For everything else I ask what happens if this server disappears in two minutes."],
      ["How do you use Spot in Kubernetes?","Separate node pools or Karpenter with many types, important pods on On-Demand, and several copies spread over nodes. When the warning comes, the node is drained so that pods move before it ends."],
      ["How do you mix On-Demand and Spot?","A small base on On-Demand, covered by a Savings Plan, that can carry the minimum. Everything above it is Spot. The mixed instances policy of the auto scaling group does exactly that."]
    ]
  },
  ax18: {
    how: [
      ["What a good log line has","Time, level, message, request id, path, duration, and no personal data or passwords."],
      ["Metric filters","They count only new lines, from the moment you create them."]
    ],
    wrong: [
      ["A query over 30 days of all groups","You pay for each GB that is read. Take a short time first."],
      ["Alarm on one error","Use a rate or a number over some minutes."]
    ],
    ask: [
      ["How do you follow one request through several services?","Each request gets an id at the entry, and every service writes it into each line and passes it on. Then I filter by this id. With tracing the same id also leads me to X-Ray."],
      ["What do you do with logs after 30 days?","I export them to S3 with a lifecycle rule and read them with Athena if needed. CloudWatch keeps only the recent days that we really search. Audit logs have their own, longer rule."],
      ["Errors rose at 10:40. What are your next steps?","I compare the time with releases, changes in CloudTrail and scaling events. Then I group errors by path, version and server to see what they share. If a release fits the time, I roll back first and analyse later."]
    ]
  },
  ax19: {
    how: [
      ["Segments","Each service sends a segment. Calls to databases or other services are subsegments. Together they make the picture of one request."],
      ["Sampling","Not every request is recorded. By default it is one per second and five percent of the rest, which keeps the cost low."]
    ],
    wrong: [
      ["Passing no trace header","The chain breaks at that service, and you see two short traces."],
      ["Optimising the wrong part","Look at the longest bar first."]
    ],
    ask: [
      ["A request is slow only sometimes. How do you find out why?","I look at the slow percentiles, not the average, and open several slow traces next to fast ones. I look for what they share: a certain customer, a cold start, a retry, a certain server."],
      ["What is OpenTelemetry, and why do people use it?","An open standard for traces, metrics and logs. The code uses one library, and I can send the data to X-Ray, Grafana, Datadog or others. So changing the tool does not mean changing the code. For new projects I would choose it."],
      ["A partner API is slow. What can you do on your side?","Set a short timeout, retry with a pause, and use a circuit breaker so that we do not wait for something dead. If possible I cache the answer or do the call in the background with a queue. And I show the partner our numbers."]
    ]
  },
  dg3: {
    how: [
      ["Where it breaks first","Usually the database, then connections, then the servers. Static files are the easiest win."],
      ["Limits of the account","Check quotas for servers, Lambda runs and load balancers weeks before, because raising them can take days."]
    ],
    wrong: [
      ["Testing only the start page","Test the way people buy: search, basket, payment."],
      ["Scaling only the front","More app servers mean more pressure on the database."]
    ],
    ask: [
      ["How do you run a load test?","I model what real users do, use a tool such as k6 or JMeter, and raise the load in steps in a system like production. I watch every layer and note what breaks first. I warn partners, such as the payment provider, before."],
      ["What do you switch off if it is still too much?","Things that are nice but not needed: recommendations, search suggestions, reports. Feature flags make this quick. A waiting room lets in only as many visitors as the shop can serve, so that those inside can buy."],
      ["What do you do on the evening before the sale?","Raise the minimum of the group, warm the cache, freeze releases, check quotas, alarms and the on-call list, and make sure everybody knows the plan and the way back."]
    ]
  },
  ad9: {
    how: [
      ["Which part speaks?","504 from a load balancer means it waited and got nothing. The metric `HTTPCode_ELB_504_Count` counts them. An error from the app has its own look."],
      ["Time is a clue","Everything worked until 09:42. A change at that minute is the first suspect."]
    ],
    wrong: [
      ["Restarting servers at random","You lose time, and the reason stays."],
      ["Repairing it wider than before","Opening port 80 to the world works, and creates the next problem."]
    ],
    ask: [
      ["Explain your steps in a production incident.","I confirm what users see, tell people, and look for the last change. I follow the request from outside to inside until a part fails. I repair or roll back with the smallest step, check, and then write down the cause and what prevents it."],
      ["How do you stop changes by hand in production?","People have read-only rights there, and changes go through Terraform with a review. For emergencies there is a special role that raises an alarm. Drift detection shows what was changed anyway."],
      ["The app takes 70 seconds for a report and users get a 504. What do you do?","The ALB waits 60 seconds by default. I could raise the idle timeout, but it is better to do the report in the background: the user gets an answer at once and a link when it is ready."]
    ]
  },
  aw18: {
    how: [
      ["Where a no can come from","Identity policy, resource policy, permission boundary, SCP, session policy, endpoint policy, and the key policy of KMS."],
      ["Implicit and explicit","\"No identity-based policy allows\" means something is missing. \"Explicit deny\" means somebody forbade it."]
    ],
    out: { note: "The error, read slowly:", text: "User: arn:aws:sts::111122223333:assumed-role/reporter/i-0rep is not authorized to perform: kms:Decrypt\n  on resource: arn:aws:kms:eu-central-1:111122223333:key/rep-01 because no identity-based policy allows the kms:Decrypt action", rows: [
      ["assumed-role/reporter","Who asked: the role on the server. Check that it is the one you expect."],
      ["kms:Decrypt","What is missing. Not S3 at all."],
      ["key/rep-01","On which thing."],
      ["no identity-based policy allows","Why: the role has no Allow for it."]
    ] },
    wrong: [
      ["Adding `*` until it works","It works, and it stays for years."],
      ["Testing with your own admin user","You must test as the role, or you see another result."]
    ],
    ask: [
      ["How do you debug AccessDenied step by step?","I read who, what and on which resource. I check the identity with `aws sts get-caller-identity`. Then I look for an explicit deny, then for the missing allow, in the identity policy, the resource policy and the key policy. CloudTrail shows the failed call."],
      ["S3 says 403, but the file does not exist. Why not 404?","Without the right to list the bucket, S3 does not tell you that a file is missing. It says 403, so nobody can guess names. With `s3:ListBucket` you would get a 404."],
      ["The role works from the server but not from Lambda. Why?","Lambda uses its own role. Or the policy has a condition, such as a source VPC or an endpoint, that fits only the server. I compare the two CloudTrail events: identity, address and endpoint."]
    ]
  },
  aw19: {
    how: [
      ["The sum","Maximum of servers times pool size must be smaller than the limit of the database, with some room for admins and jobs."],
      ["Pinning","RDS Proxy cannot share a connection when a session keeps its own state, such as some prepared statements or temporary tables."]
    ],
    wrong: [
      ["Raising max_connections","Each PostgreSQL connection needs memory. The database gets slower or runs out of memory."],
      ["A large pool on each server","More connections than CPUs can work on only makes them wait inside the database."]
    ],
    ask: [
      ["How do you choose the pool size?","Small. A database with 4 CPUs can work on only a few queries at the same moment. I start with about 10 per server, measure the waiting time in the pool, and check the total at the maximum number of servers."],
      ["Connections are not many, but queries wait. What is it?","Probably locks: a long transaction holds rows that others need. In PostgreSQL I look at `pg_stat_activity` for what waits and who blocks. I end the blocker if needed, and keep transactions short."],
      ["Why is this worse with Lambda?","Each running function has its own connection, and a thousand can start at once. There is no shared pool. So I put RDS Proxy between them and limit the concurrency."]
    ]
  },
  aw20: {
    how: [
      ["What AWS does","When a key appears on GitHub, AWS often finds it and attaches a quarantine policy. It limits some actions, but it does not make the key safe."],
      ["Temporary keys","If the stolen thing is a role session, disabling a user key does not help. Revoke the sessions of the role: a Deny for all tokens issued before now."]
    ],
    wrong: [
      ["Deleting the commit and hoping","Robots copied it within minutes."],
      ["Looking only in your own region","Attackers choose regions you never open."]
    ],
    ask: [
      ["A key leaked. What are the first three steps?","Disable the key, search CloudTrail for everything done with it in all regions, and look for things it created: users, keys, roles, servers and functions. After that I clean up, tell security, and replace the key with a role."],
      ["How do you prevent keys from getting into git?","Best is to have no keys: roles for servers, OIDC for pipelines, Identity Center for people. Also a scanner before each commit, and secret scanning with push protection on GitHub."],
      ["How do you find old access keys?","The IAM credential report lists every user with key age and last use. A Config rule marks keys older than 90 days. I ask the owner, disable the key, wait, and then delete it."]
    ]
  },
  ax3: {
    how: [
      ["What it reads","CloudTrail events, VPC flow logs and DNS logs, directly and without an agent. You do not have to turn on flow logs yourself. More plans cover S3, EKS, RDS logins and malware."],
      ["Severity","Low, medium, high and critical. Decide before which ones wake somebody."]
    ],
    wrong: [
      ["Isolating with a security group and forgetting open connections","Tracked connections may live on for a while. A network ACL cuts them."],
      ["Leaving the role on the server","The attacker may have copied its credentials. Revoke its sessions."]
    ],
    ask: [
      ["Why do you not terminate a hacked server at once?","Its disk and memory show how they got in and what they took. I isolate it, take snapshots, and then stop it. If data is flowing out right now, stopping the damage is more important than evidence."],
      ["How do you automate the first reaction?","GuardDuty sends findings to EventBridge. A function puts the server into the quarantine group, takes a snapshot, adds a tag and calls the team. I test it, because a false alarm must not take down production."],
      ["How do you know the attacker is out?","I replace everything they could touch: servers from a clean image, all keys and passwords, and I look for new users, roles and scheduled jobs. Then I watch closely for some weeks. The hole they used must be closed first."]
    ]
  },
  ax14: {
    how: [
      ["Do not depend on the broken region","Failover should use things that work without it. Health checks and DNS answers of Route 53 do not need Frankfurt."],
      ["Data loss","A replica in another region is a little behind. What was not copied yet is lost or must be merged later."]
    ],
    wrong: [
      ["Failing over too quickly","A short problem may be over before you finish. Agree on a time before the emergency."],
      ["Forgetting quotas and images in the second region","Then no servers start there."]
    ],
    ask: [
      ["Who decides to fail over?","The runbook names one person and clear conditions, for example no recovery after 15 minutes. It is a business decision, because some data may be lost. The technical steps are prepared, so nobody has to invent anything."],
      ["How do you go back to the first region?","Not in a hurry. The new main database is in Ireland, so I build a new replica in Frankfurt, wait until it has caught up, and switch in a quiet hour, with the same steps in the other direction."],
      ["How do you avoid two databases that both take writes?","Before I promote the second, I make sure that the first cannot take writes any more: stop the apps there or close its security group. Otherwise data goes to both and must be merged by hand."]
    ]
  },
  ax20: {
    how: [
      ["Two ways to validate","DNS: a CNAME that stays, and renewal is automatic. Email: somebody has to click each time."],
      ["Imported certificates","ACM does not renew certificates that you imported. You must bring a new one."]
    ],
    wrong: [
      ["Deleting records nobody knows","Ask first, lower the risk with a note, and keep a copy of the zone."],
      ["Renewed but not used","On your own servers the program must load the new file."]
    ],
    ask: [
      ["The certificate is valid, but some clients complain. Why?","Maybe the chain is incomplete, the client is old and does not know the root, or the name does not fit, for example `www` is missing. I check with `openssl s_client -connect HOST:443 -servername HOST`."],
      ["Can you use an ACM certificate on your own nginx?","The normal free public ones only work with AWS services such as load balancers and CloudFront. But ACM also has exportable public certificates that I can install anywhere, at no extra charge. After each renewal I must put the new one on the server myself. Let's Encrypt is the other common way."],
      ["How do you keep an overview of all certificates?","A check from outside that opens every public name and reports the days left. It also finds those that are not in ACM. New names are added by the same code that creates them."]
    ]
  },
  ax21: {
    how: [
      ["Static stability","The best design does not need to do anything when a zone fails. Enough servers already run in the other zones."],
      ["The arithmetic","Two zones: each must be able to carry 100 percent. Three zones: each must carry 50 percent. So three zones need less spare capacity."]
    ],
    wrong: [
      ["Only the servers in two zones","NAT, routes, cache and disks must be there too."],
      ["Starting new servers during the outage","Everybody does this at the same time, and capacity can be short."]
    ],
    ask: [
      ["One zone is unstable, not completely dead. What do you do?","That is harder, because health checks go up and down. I take the zone out on purpose: zonal shift on the load balancer moves traffic away within minutes. After it is stable, I bring it back."],
      ["How do you practise the loss of a zone?","First in a test system, with AWS Fault Injection Service or by closing the subnets. We say what we expect, watch, and stop if it gets dangerous. Later we do it in production at a quiet time."],
      ["Which parts are tied to one zone?","EC2 servers, EBS disks, subnets, NAT gateways in their classic form, and an RDS database without Multi-AZ. S3, DynamoDB, SQS, Lambda and the load balancer work over several zones by themselves."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
