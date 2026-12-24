// "Interview depth" pages for Monitoring, same format as deep_linux.js.
(function (root) {
'use strict';
const S = root.LQ.STUDY;
Object.assign(S.deep, {
  prom1: {
    how: [
      ["Four types","Counter, gauge, histogram and summary. A summary calculates percentiles inside the program, so you cannot join the ones of several servers. That is why people prefer histograms."],
      ["Counters restart","When a program restarts, its counter begins at zero. `rate` notices this. So always calculate `rate` first and `sum` after it, never the other way round."]
    ],
    out: { note: "The answer to a question, piece by piece:", text: "http_requests_total{service=\"shop\", status=\"500\"} => 932", rows: [
      ["http_requests_total","The name. `_total` at the end tells you that it is a counter."],
      ["{service=..., status=...}","The labels. Each mix of values is its own series."],
      ["932","The number since the program started. Alone it says little, only its growth is interesting."]
    ] },
    wrong: [
      ["`rate(sum(...))`","A restart of one server then looks like a huge jump. Write `sum(rate(...))`."],
      ["Watching only CPU and memory","A server can be calm while every customer gets an error. Begin with what users feel."]
    ],
    ask: [
      ["Metrics, logs or traces: which do you open first?","Metrics, because they are quick and show how bad it is and since when. Traces then show which service in the chain is slow or fails. Logs of that service tell me the exact reason. The better they share the same ids, the faster this goes."],
      ["What happens if Prometheus itself is down?","No metrics are collected and no alert rings, so silence is dangerous. I let one alert ring all the time and send it to an outside service, which calls me when it stops. For important systems I run two equal Prometheus servers."],
      ["Prometheus or CloudWatch?","CloudWatch has the metrics of AWS services without any work. Prometheus is stronger for my own apps and Kubernetes, has a better language and works in every cloud. Many teams use both and show them together in Grafana."]
    ]
  },
  mn1: {
    how: [
      ["The interval","The default is one minute, many teams use 15 or 30 seconds. After a scrape fails, `up` becomes 0 and the old series are marked as gone."],
      ["How an app gets metrics","A library, such as the Prometheus client for Python or Go, counts inside the code and offers the page. You do not write the page by hand."]
    ],
    wrong: [
      ["A metrics page that is open to the internet","It tells strangers a lot about your system. Keep it inside the network."],
      ["Reloading without a check","With a broken file Prometheus keeps the old settings. You think the new target is watched, and it is not. The metric `prometheus_config_last_reload_successful` shows it."]
    ],
    ask: [
      ["How does Prometheus find its targets in Kubernetes?","With service discovery: it asks the Kubernetes API for pods, services and nodes. Relabeling rules choose which ones to scrape, often by label. With the Prometheus Operator I create a ServiceMonitor, and the settings are written for me."],
      ["When do you use the Pushgateway?","Only for short jobs that end before a scrape, such as a nightly backup. It is not for normal services: it keeps old values for ever, and I lose the `up` signal."],
      ["A target is shown as down, but the app works. What do you check?","I open the metrics address from the Prometheus server with curl. Typical causes are a wrong port or path, a firewall, a login that is needed, or a page that takes longer than the scrape timeout."]
    ]
  },
  prom2: {
    how: [
      ["Symptom or cause","\"Customers get errors\" is a symptom, \"CPU is at 90 percent\" is a possible cause. Call people for symptoms. Causes belong on a dashboard or in a ticket."],
      ["States","An alert is inactive, pending while the `for` time runs, and then firing."]
    ],
    out: { note: "One rule, line by line:", text: "- alert: ServerDown\n  expr: up == 0\n  for: 2m\n  labels: { severity: page }\n  annotations: { summary: ... }", rows: [
      ["expr","The question. Each result becomes one alert."],
      ["for","So long must it be true before it rings."],
      ["labels","Used to decide who gets it."],
      ["annotations","Text for people: a summary and a link to the runbook."]
    ] },
    wrong: [
      ["No `for` on a noisy question","A single failed scrape wakes somebody."],
      ["An alert nobody can act on","Delete it, or make it a ticket."]
    ],
    ask: [
      ["What makes a good alert?","It is about something users feel, it needs a person now, and it says what to do. It has a link to a runbook and rings rarely enough that people trust it. If I get up and there is nothing to do, the alert is wrong."],
      ["How do you notice that data is missing?","A rule like `x > 5` stays silent if `x` does not exist. So I add `absent(x)` for important metrics, and an alert on `up == 0` for each job."],
      ["How do you test alerts?","`promtool check rules` finds writing mistakes in the pipeline. `promtool test rules` feeds invented numbers and checks when the alert fires. And from time to time we cause the problem on purpose in a test system."]
    ]
  },
  mn2: {
    how: [
      ["Where the error comes from","The function thinks that values are spread evenly inside a bucket. If p99 falls into the bucket from 5 to 10 seconds, the real value can be anywhere in it. Put borders near the values you care about."],
      ["The highest bucket","If the percentile lies in the last bucket, `+Inf`, you only get the border before it. Then the real value is higher."]
    ],
    wrong: [
      ["Taking the average of p99 values","The result means nothing. Add up buckets first."],
      ["Looking at p99 with ten requests an hour","One slow request is then the whole p99. Use a longer window."]
    ],
    ask: [
      ["Why do you look at p99 and not only at p50?","p50 is the typical user, p99 the unlucky one. A page that loads 100 things hits the slow one percent quite often, so many users feel it. And the slow requests are often the important ones, with large carts."],
      ["p99 is high, p50 is normal. What do you think of?","Something that hits only some requests: a slow query for big customers, a lock, garbage collection, one bad server, retries, or a cold cache. I split p99 by page, server and version to see what the slow ones share, and open a trace of one."],
      ["Histogram or summary?","Histogram, because I can add buckets of all servers and choose the percentile later. A summary is exact for one program, but its percentiles cannot be joined. Native histograms choose their buckets themselves and are more exact."]
    ]
  },
  mn5: {
    how: [
      ["Grouping","`group_by` puts alerts together. If a switch dies, you get one message with 50 servers and not 50 messages."],
      ["Three times","`group_wait` waits a little to collect alerts, `group_interval` is the pause before news about a group, and `repeat_interval` is when it reminds you again."],
      ["Inhibition","If the whole data center is down, the alerts for each server are hidden, because the big one explains them."]
    ],
    wrong: [
      ["A silence without an end or a reason","Nobody remembers it, and a real problem stays quiet."],
      ["Everything into one chat","People stop reading. A page must reach a phone."]
    ],
    ask: [
      ["An alert fired, but nobody was called. How do you find out why?","I follow its path. Is it firing in Prometheus? Did Alertmanager get it? Is it silenced or inhibited? Which route do its labels take, tested with `amtool config routes test`? Then the receiver: an old key or a wrong phone number. The log of Alertmanager shows failed messages."],
      ["How do you organise on-call fairly?","Enough people, so nobody is on call more than about one week in four. Google plans at least eight people for a team in one place, with a first and a second person each week. There is a handover with open problems, time off after a bad night, and pay for it. We look at the number of calls each week. More than two per shift is a sign to repair something."],
      ["Silence or inhibition: what is the difference?","A silence is set by a person for some time, for example for planned work. Inhibition is a rule: while alert A fires, alerts of kind B are hidden, because A is the reason for B."]
    ]
  },
  mn7: {
    how: [
      ["Why Loki is cheap","It does not index the text, only the labels. So it searches fast if you choose labels and a short time, and slowly if you search everything."],
      ["Good log lines","JSON, one event per line, with time, level, service, request id and a clear message."]
    ],
    wrong: [
      ["An order id as a Loki label","The same problem as in Prometheus: too many streams. Keep it in the line and search for it."],
      ["Passwords and personal data in logs","Many people can read logs, and they are kept for a long time. Remove such data in the app."]
    ],
    ask: [
      ["Loki or Elasticsearch?","Elasticsearch indexes every word, so free search over a lot of text is fast, but it needs much memory and disk. Loki indexes only labels and stores the text cheaply in object storage. For normal work on incidents Loki is enough. For complex search I would take Elasticsearch or OpenSearch."],
      ["The logs cost too much. What do you do?","I look at which service writes most. I turn off debug lines in production, drop health checks, keep only a part of the successful requests but all errors, and shorten the time we keep them. Numbers that we count often become metrics."],
      ["How do logs get from a pod to Loki?","The app writes to standard output, and the container runtime stores it in files on the node. An agent runs on every node as a DaemonSet, for example Grafana Alloy or Fluent Bit. It adds labels such as namespace and app, and sends the lines on."]
    ]
  },
  mn3: {
    how: [
      ["Which requests are good","The SLI must match what users feel. A request that works but takes 20 seconds is not good. So there is often a second SLO for speed, such as 99 percent under 1 second."],
      ["What to count","Errors of the client, such as 404, normally do not count. Measure at the load balancer, because there you also see requests that never reached the app."]
    ],
    out: { note: "The common goals in minutes of 30 days:", text: "99%     432 minutes\n99.9%   43.2 minutes\n99.95%  21.6 minutes\n99.99%  4.3 minutes", rows: [
      ["99.9%","Enough time for a person to be called and to roll back."],
      ["99.99%","No person is fast enough. Failures must heal by themselves."]
    ] },
    wrong: [
      ["100 percent as a goal","It is impossible, and it forbids every release."],
      ["An SLO nobody uses","If nothing changes when the budget is gone, it is only a number on a wall."]
    ],
    ask: [
      ["Who decides the SLO?","The product team and the engineers together. Product knows what users need and what it is worth, engineers know what is possible and what it costs. The answer about what happens when the budget is empty must be agreed before it is empty."],
      ["The budget is gone after ten days. What happens now?","We follow the policy: no risky releases, only repairs and security. We look at what used it up, often one or two big incidents, and work on that. If the budget is empty each month although users are happy, the goal may be too strict."],
      ["Your service depends on another with 99.5 percent. Can you promise 99.9?","Not if every request needs it. Either I need less of it, with a cache, a queue or an answer without that part, or I retry on a second copy, or I promise less. The sum of all needed parts sets the limit."]
    ]
  },
  mn4: {
    how: [
      ["Where 14.4 comes from","2 percent of a 30 day budget in one hour: 0.02 times 720 hours is 14.4. For 5 percent in 6 hours it is 6. For 10 percent in 3 days it is 1."],
      ["The short window","It is usually one twelfth of the long one: 1 hour with 5 minutes, 6 hours with 30 minutes."]
    ],
    wrong: [
      ["Only one long window","The alert keeps ringing for up to an hour after the repair."],
      ["Very little traffic","At night one error of ten requests is 10 percent. Add a minimum number of requests, or send test requests."]
    ],
    ask: [
      ["Why not simply alert on an error rate above 1 percent?","With a fixed limit I must choose between noise and missing slow problems. The burn rate connects the alert to the damage: a big problem rings in minutes, a small one after hours, and both only if they really cost budget."],
      ["Which alerts would you set for one SLO?","Two that call somebody: burn rate 14.4 over 1 hour and 6 over 6 hours, each with its short window. And one that makes a ticket: burn rate 1 over 3 days. These are the values from the SRE workbook of Google, and I adjust them if they are too loud."],
      ["A question over 30 days is slow. What do you do?","I use recording rules: Prometheus calculates the error share every minute and saves it as a new metric. The alerts and dashboards read only that. Tools such as Sloth or Pyrra write these rules for me."]
    ]
  },
  mn6: {
    how: [
      ["Why memory","Prometheus keeps the newest two to three hours of all series in memory. So memory grows with the number of series, not with the number of days."],
      ["Multiplying","20 paths, 5 status codes, 4 methods and 50 pods make 20,000 series of one metric. A histogram with 12 buckets multiplies this again."]
    ],
    wrong: [
      ["`labeldrop` without thinking","If two series are equal after a label is removed, the samples collide. Drop the whole metric or remove the label in the code."],
      ["Full web addresses as a label","`/order/1`, `/order/2` and so on never end. Use the pattern `/order/:id`."]
    ],
    ask: [
      ["How do you find the metric that causes the trouble?","The status page of Prometheus lists the metrics and labels with the most series. With PromQL it is `topk(10, count by (__name__) ({__name__=~\".+\"}))`, but that question is heavy itself. Then I look which label has the most values and which release brought it."],
      ["How do you prevent it?","`sample_limit` for each job, so a bad target is refused and not everything breaks. An alert when the number of series grows quickly. And a review rule: labels only with small, fixed lists."],
      ["You really need numbers per customer. What do you do?","Not in Prometheus labels. I write an event or a log line with the customer id and count it later in Loki, ClickHouse or a data warehouse. For ten big customers a label is fine, for a million it is not."]
    ]
  },
  mn11: {
    how: [
      ["A straight line","`predict_linear` only knows straight lines. After a big clean-up or a copy job it can be very wrong. A longer window and `for` help."],
      ["Other things that fill up","Inodes, connections of a database, memory of a cache, addresses in a subnet, and the limits of your cloud account."]
    ],
    wrong: [
      ["The same limit for every disk","10 percent of 20 GB is little, 10 percent of 10 TB is a lot."],
      ["Only an alert and no plan","Say in the runbook what may be deleted, and how to make the disk bigger."]
    ],
    ask: [
      ["What is capacity planning?","I look at how the use grows, add what is coming, such as a sale, and compare it with what we can carry. A load test shows the real limit. Then I decide early whether to grow, to tune or to remove load, and I keep spare room for the loss of a zone."],
      ["When is a service full? CPU is at 60 percent.","Maybe it is already full. The limit can be the connection pool, a lock or a disk. I look at when the answer time begins to rise in a load test. That number of requests is the limit, and I plan to stay well below it."],
      ["How much spare room do you keep?","Enough to lose one zone or a third of the servers at the busiest time, plus time to grow. For auto scaling that means: the target is not 90 percent, because new servers need minutes. 50 to 60 percent is a usual beginning."]
    ]
  },
  mn8: {
    how: [
      ["The order","Confirm, tell people, stop the damage, check, find the cause, learn. Most people want to begin with the cause, and that costs the users time."],
      ["Ways to stop damage","Rollback, turning off a feature flag, moving traffic to another region, more servers, or limiting requests. Know which of them you have before you need them."]
    ],
    wrong: [
      ["Changing three things at once","Then you do not know which one helped. One change, then look."],
      ["A rollback after a database change","Old code may not work with the new tables. So changes of the database must fit both versions."]
    ],
    ask: [
      ["Tell me about an incident you worked on.","I tell it in this order: what users saw and how bad it was, how we noticed, what I did first to stop it, how we found the cause, and what we changed so it does not come back. I say honestly what I did wrong or would do faster. It must be a true story, because they ask for details."],
      ["Rollback or fix forward?","Rollback is the normal choice, because it is quick and known to work. I fix forward only if I cannot go back, for example after a database change, or if the repair is tiny and surely right. In both cases I check the numbers after it."],
      ["When do you call more people?","Early. If I do not know what is wrong after 10 or 15 minutes, if many customers are hit, or if data may be lost. Waking somebody for nothing costs a little sleep, waiting too long costs much more. An incident lead then keeps the overview."],
      ["How do you stop such a release from reaching everybody?","Canary: 5 percent of the traffic gets the new version, and the pipeline compares its errors with the old one. If they rise, it goes back alone. And the database change runs first, in its own step."]
    ]
  },
  mn9: {
    how: [
      ["Why it does not heal alone","The extra load is made by the failure itself. Even if the first problem is gone, the retries keep the service down. This is called a metastable failure."],
      ["Retries multiply","Three layers with 3 tries each can make 27 calls out of one. Retry at only one layer."],
      ["Backoff and jitter","Wait 1, 2, 4 seconds, and add some chance. Without chance all clients come back in the same moment."]
    ],
    wrong: [
      ["Retrying a payment without a key","The customer may pay twice. Send an idempotency key, so the service knows the repeat."],
      ["A timeout that is longer than the one of the caller","You go on working for somebody who left long ago. Timeouts should get shorter from the outside to the inside."]
    ],
    ask: [
      ["What is a circuit breaker?","A switch in the caller. After many errors it opens and does not call the ill service for a while, but answers at once with an error or a simpler result. After a pause it lets a few calls through. If they work, it closes again. So the ill service can recover, and the caller does not fill up with waiting requests."],
      ["What is load shedding?","The service refuses work it cannot finish in time, quickly and with status 503 or 429. So the accepted requests stay fast. I refuse the unimportant ones first, such as reports before payments. It feels wrong, but 80 percent good answers are better than none."],
      ["How do you choose a timeout?","I look at the p99 of the called service in normal times and add some room, for example 300 milliseconds become 1 second. The standard value in many libraries is no limit or 30 seconds, and both are dangerous. Then I check that the sum with all retries fits into the timeout of the caller."]
    ]
  },
  mn10: {
    how: [
      ["When to write one","After each incident that users noticed, after data loss, or when somebody had to be called. Decide the rules before. Near misses are worth it too."],
      ["Several causes","There is rarely one root cause. A bug, a missing test, a slow alert and an unclear runbook came together. Each of them can become an action."]
    ],
    wrong: [
      ["\"Human error\" as the cause","It ends the thinking. Ask why it was so easy to do, and why nothing stopped it."],
      ["Twenty actions","None of them is done. Choose the three that help most, with an owner and a date."]
    ],
    ask: [
      ["How do you keep it blameless if one person clearly made the mistake?","I write roles and not names, and ask what the person saw and knew at that time. Usually the step made sense to them. Then I ask what would have stopped it: a check, a warning, a safer tool. If the person can explain openly, we learn the real story."],
      ["What are the 5 whys?","You ask why again and again until you reach something you can change. The shop failed. Why? A column was missing. Why? The app was released before the database. Why? The pipeline has no order. That is where I act. I do not follow only one line, because there may be several causes."],
      ["How do you make sure the actions are done?","They are normal tickets with an owner, a date and a high priority, and not a list in a document. Somebody looks at the open ones every two weeks. If they are never done, I show the management which incident came back because of that."]
    ]
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
