// Study material for the Monitoring subject, same format as study_linux.js. Loaded after it.
(function (root) {
'use strict';
const S = root.LQ.STUDY, P = 'promtool query instant http://localhost:9090 ';
S.subjects.push('mon'); (S.named = S.named || []).push('mon');
S.rows.push(
  ['promtool query instant', P + "'QUESTION'", 'Asks Prometheus a question in its language, PromQL. The question stands in single quotes.', P + "'node_load1'"],
  [/promtool query.*[a-z_]\{[^}]*="/, 'METRIC{LABEL="VALUE"}', 'Only the series with this label. `!=` means not equal, `=~` compares with a pattern.', 'node_load1{instance="web07"}'],
  [/promtool query.*=~"5/, 'status=~"5.."', 'A pattern: a 5 and two more characters. So it fits 500, 502 and 503.', 'http_requests_total{status=~"4.."}'],
  [/promtool query.*rate\(/, 'rate(COUNTER[5m])', 'How much a counter grows per second, on average over the last 5 minutes. Other windows: `[1h]`, `[30d]`.', 'rate(node_network_receive_bytes_total[5m])'],
  [/promtool query.*sum\(/, 'sum(QUESTION)', 'Adds up all series to one number.', 'sum(rate(emails_sent_total[5m]))'],
  [/promtool query.*(sum|count) by/, 'sum by (LABEL) (QUESTION)', 'Adds up, but keeps one result for each value of the label. `count by` counts the series instead.', 'sum by (country) (rate(emails_sent_total[5m]))'],
  [/promtool query.*(sum\(.*\/ ?sum\(|avail_bytes \/)/, 'QUESTION / QUESTION', 'Divides one result by the other, for example errors by all requests. This gives a share: 0.02 is 2 percent.', 'sum(rate(emails_failed_total[5m])) / sum(rate(emails_sent_total[5m]))'],
  [/promtool query.*histogram_quantile/, 'histogram_quantile(0.99, sum by (le) (rate(NAME_bucket[5m])))', 'Calculates a percentile: 0.99 is the p99, 0.5 is the median. To split it by another label, write it next to `le`.', 'histogram_quantile(0.95, sum by (le) (rate(mail_seconds_bucket[5m])))'],
  [/promtool query.*topk/, 'topk(N, QUESTION)', 'Shows only the N highest results.', 'topk(5, node_load1)'],
  [/promtool query.*__name__/, '{__name__=~".+"}', 'Every metric there is. `__name__` is the name of the metric, and `.+` fits any text.', 'count({__name__=~"node_.+"})'],
  [/promtool query.*predict_linear/, 'predict_linear(GAUGE[6h], SECONDS)', 'Draws a line through the last 6 hours and tells the value after so many seconds. 3600 seconds are one hour.', 'predict_linear(queue_length[1h], 2 * 3600)'],
  [/promtool query.*offset/, 'METRIC[5m] offset 1h', 'The same question, but one hour ago. `offset` stands directly after the window.', 'rate(emails_sent_total[5m] offset 1d)'],
  [/promtool query.*\) (>|<|and) /, 'QUESTION > NUMBER and QUESTION > NUMBER', 'Keeps only results that fit. With `and`, both sides must have a result.', 'node_load1 > 4 and node_load5 > 4'],
  [/promtool query.*(==|percent) ?[>0]/, 'METRIC > NUMBER', 'Shows only the series that fit. Also `<`, `>=`, `==` and `!=`.', 'node_load1 > 4'],
  ['promtool check rules', 'promtool check rules FILE', 'Looks for mistakes in a file with alert rules.', 'promtool check rules mail.yml'],
  ['promtool check config', 'promtool check config FILE', 'Looks for mistakes in the settings of Prometheus.', 'promtool check config test.yml'],
  [/curl -X POST/, 'curl -X POST ADDRESS', 'Sends a POST request. Here it tells Prometheus to read its settings again.', 'curl -X POST http://localhost:8000/restart'],
  ['amtool alert query', 'amtool alert query', 'Lists the alerts that are ringing. Silenced ones are hidden, add `--silenced` to see them.', 'amtool alert query --silenced'],
  ['amtool config routes test', 'amtool config routes test --config.file=FILE LABEL=VALUE', 'Tells which receiver gets an alert with these labels.', 'amtool config routes test --config.file=test.yml team=mail'],
  ['amtool check-config', 'amtool check-config FILE', 'Looks for mistakes in the settings of Alertmanager.', 'amtool check-config test.yml'],
  ['amtool silence add', 'amtool silence add LABEL=VALUE --duration=TIME --comment="WHY"', 'Mutes the alerts with these labels for some time.', 'amtool silence add alertname=MailSlow --duration=30m --comment="planned restart"'],
  ['logcli query', 'logcli query \'{LABEL="VALUE"}\' --since=TIME', 'Shows log lines from Loki. The labels stand in curly brackets.', 'logcli query \'{app="mail"}\' --since=30m'],
  [/logcli.*\|= /, '|= "TEXT"', 'Keeps only the lines with this text. `!=` keeps the lines without it.', '{app="mail"} |= "timeout"'],
  [/logcli.*\| json/, '| json | FIELD > NUMBER', 'Reads each line as JSON. After that you can filter by its fields.', '{app="mail"} | json | tries > 3'],
  ['logcli instant-query', "logcli instant-query 'QUESTION'", 'For questions with a number as the answer.', 'logcli instant-query \'sum by (level) (count_over_time({app="mail"} | json [1h]))\''],
  [/logcli.*count_over_time/, 'sum by (FIELD) (count_over_time({LABEL="VALUE"} | json [1h]))', 'Counts the lines of the last hour, for each value of the field.', 'sum by (level) (count_over_time({app="mail"} | json [1h]))'],
  ['kubectl rollout history', 'kubectl rollout history deployment/NAME', 'Lists the releases of a deployment.', 'kubectl rollout history deployment/mail'],
  ['kubectl rollout undo', 'kubectl rollout undo deployment/NAME', 'Goes back to the release before. `--to-revision=N` chooses another one.', 'kubectl rollout undo deployment/mail'],
  ['kubectl set env', 'kubectl set env deployment/NAME KEY=VALUE KEY=VALUE', 'Changes settings of a deployment and restarts its pods. `--list` only shows them.', 'kubectl set env deployment/mail LOG_LEVEL=warn']
);
Object.assign(S.ask, {
  prom1: { 1: ['Which server is down?', ['web01', 'web02', 'db01'], 1], 5: ['Which server has a disk that is almost full?', ['web01', 'db01'], 1] },
  mn1: { 3: ['Does Prometheus watch `shop-api`?', ['Yes', 'No'], 1] },
  mn2: { 3: ['Which page is slow?', ['/checkout', '/search'], 0], 4: ['Does the typical customer notice the problem?', ['Yes', 'No'], 1] },
  mn5: { 2: ['Does a page reach the person on call?', ['Yes', 'No'], 1] },
  mn7: { 5: ['Which service knows the real reason?', ['shop', 'payments', 'mail'], 1] },
  mn3: { 1: ['Did the shop reach its goal of 99.9 percent?', ['Yes', 'No'], 0], 4: ['Is the budget used faster than planned?', ['Yes', 'No'], 0] },
  mn4: { 3: ['Would this alert ring now?', ['Yes', 'No'], 0] },
  mn6: { 3: ['Should `user_id` be a label?', ['Yes', 'No'], 1] },
  mn11: { 1: ['Which server has the least free space?', ['db01', 'web01', 'web02'], 2], 3: ['Which server will be full first?', ['db01', 'web02'], 0] },
  mn8: { 3: ['Which version fails?', ['2.41', '2.42'], 1], 8: ['Why did the release fail?', ['The servers were too small', 'The database has no column `coupon`'], 1] },
  mn9: { 3: ['Does `payments` get more requests than the shop?', ['Yes', 'No'], 0], 4: ['Was it the same an hour ago?', ['Yes', 'No'], 1] },
  mn10: { 1: ['How long did customers see errors?', ['9 minutes', '14 minutes', '23 minutes'], 2], 3: ['Is this draft blameless?', ['Yes', 'No'], 1] }
});
})(typeof window !== 'undefined' ? window : globalThis);
