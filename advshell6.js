/* AWS, the last round: KMS, CloudTrail and Config, GuardDuty, WAF, ALB rules and NLB, Transit Gateway with Reachability Analyzer, Site-to-Site VPN, RDS Multi-AZ and read replicas, ElastiCache, S3 replication and Object Lock, EFS, Kinesis, AWS Backup, Route 53 failover, Spot, Step Functions and EventBridge, ECR, Logs Insights, X-Ray, ACM, and a zone outage.
   State lives in s.cloud.X.g and is made by LQ.awsG(s, show, g). Anything this file does not know goes on to advshell5.js. */
(function (root) {
'use strict';
const L = root.LQ, { C } = L, { pad } = L.kit, R0 = 'eu-central-1', ACC = '111122223333', NEXT = {};
const er = (q, m) => { throw 'An error occurred (' + q + '): ' + m; }, J = o => JSON.stringify(o, null, 2);
const table = (io, R) => { const w = R[0].map((_, i) => Math.max(...R.map(r => String(r[i] ?? '').length))); R.forEach(r => io.ln(r.map((c, i) => i === r.length - 1 ? String(c ?? '') : pad(String(c ?? ''), w[i] + 3)).join(''))); };
const MANY = /^(subnet-ids|subnets|security-groups|security-group-ids|finding-ids|resources|tags|conditions|actions|targets|instance-ids|addresses|trace-ids|instance-types|groups|tag-filters|network-insights-analysis-ids|product-descriptions|auto-scaling-group-names|alarm-names|dimensions)$/;
const kv = v => Object.fromEntries([].concat(v || []).flatMap(q => q.split(/,(?=[\w.-]+=)/)).map(q => q.split(/=(.*)/s)).map(([k, x]) => [k, x]));
const pick = (o, q) => q.split('.').reduce((v, k) => { if (v == null) return v; const m = /^(\w+)\[(\d+)\]$/.exec(k); return m ? (v[m[1]] || [])[+m[2]] : v[k]; }, o);
const ALB = 'arn:aws:elasticloadbalancing:' + R0 + ':' + ACC + ':loadbalancer/app/shop-lb/1a2b', LIS = 'arn:aws:elasticloadbalancing:' + R0 + ':' + ACC + ':listener/app/shop-lb/1a2b/3c4d';
const SM = n => 'arn:aws:states:' + R0 + ':' + ACC + ':stateMachine:' + n, EXA = (n, r) => 'arn:aws:states:' + R0 + ':' + ACC + ':execution:' + n + ':' + r, ECR = ACC + '.dkr.ecr.' + R0 + '.amazonaws.com';
const CERT = 'arn:aws:acm:' + R0 + ':' + ACC + ':certificate/c0ffee00-1', TOKEN = 'eyJwYXlsb2FkIjoiZWNyLWxvZ2luIn0';
L.awsG = (s, show, g, x) => { const { show: old0, ...rest } = x || {}; L.awsX(s, show.map(k => 'x:' + k).concat(old0 || []), rest); s.cloud.X.g = g; return g; };
L.ECR = ECR;

/* ---------- small helpers for the services ---------- */
const sameNet = (cidr, ip) => { const [b, n] = cidr.split('/'), v = q => q.split('.').reduce((a, c) => a * 256 + +c, 0), m = n === '0' ? 0 : 2 ** 32 - 2 ** (32 - +n); return Math.floor(v(b) / 2 ** (32 - n)) === Math.floor(v(ip) / 2 ** (32 - n)) && m >= 0; };
const route = (rt, ip) => rt.filter(r => sameNet(r[0], ip)).sort((a, b) => +b[0].split('/')[1] - +a[0].split('/')[1])[0];
/* Step Functions: walk the states, ChargeCard fails once with PaymentTimeout */
const runFlow = (def, name) => { const ev = [['ExecutionStarted', '']], S = def.States || {}; let cur = def.StartAt, ok = true, err = null; for (let i = 0; cur && i < 20; i++) { const st = S[cur]; if (!st) { ok = false; err = 'States.Runtime: no state ' + cur; break; } ev.push(['TaskStateEntered', cur]); let tries = 1; if (cur === 'ChargeCard') { const r = [].concat(st.Retry || []).find(q => [].concat(q.ErrorEquals || []).some(e => ['PaymentTimeout', 'States.ALL', 'States.TaskFailed'].includes(e))); const max = r ? (r.MaxAttempts == null ? 3 : +r.MaxAttempts) : 0; ev.push(['TaskFailed', cur + ': PaymentTimeout, the bank did not answer in 10 seconds']); if (max < 1) { ok = false; err = 'PaymentTimeout'; ev.push(['ExecutionFailed', 'PaymentTimeout in ' + cur]); break; } ev.push(['TaskRetry', cur + ' after ' + ((r.IntervalSeconds ?? 1)) + ' s']); tries = 2; } ev.push(['TaskSucceeded', cur + (tries > 1 ? ' (try ' + tries + ')' : '')]); if (st.End) { cur = null; break; } cur = st.Next; } if (ok) ev.push(['ExecutionSucceeded', '']); return { name, ok, err, ev }; };
/* Logs Insights: a small engine for fields, filter, stats, sort and limit */
const insights = (rows, q) => {
  let R = rows.map(r => ({ ...r })), cols = null;
  for (const part of q.split('|').map(x => x.trim()).filter(Boolean)) {
    let m;
    if ((m = /^fields\s+(.+)$/i.exec(part))) { cols = m[1].split(',').map(x => x.trim()); continue; }
    if ((m = /^filter\s+(.+)$/i.exec(part))) { const e = m[1]; let f; if ((m = /^(@?\w+)\s+like\s+\/(.+)\/$/.exec(e))) { const re = new RegExp(m[2]), k = m[1]; f = r => re.test(String(r[k] ?? '')); } else if ((m = /^(@?\w+)\s*(=|!=|>|<|>=|<=)\s*"?([^"]*)"?$/.exec(e))) { const [, k, op, v] = m, n = isNaN(v) ? v : +v; f = r => { const x = r[k]; return op === '=' ? x == n : op === '!=' ? x != n : op === '>' ? x > n : op === '<' ? x < n : op === '>=' ? x >= n : x <= n; }; } else throw 'MalformedQueryException: cannot read the filter: ' + e; R = R.filter(f); continue; }
    if ((m = /^stats\s+(.+?)(?:\s+by\s+(.+))?$/i.exec(part))) {
      const aggs = m[1].split(/,(?![^(]*\))/).map(x => { const a = /^(\w+)\(([^)]*)\)(?:\s+as\s+(\w+))?$/i.exec(x.trim()); if (!a) throw 'MalformedQueryException: cannot read: ' + x; return { fn: a[1].toLowerCase(), f: a[2].trim(), as: a[3] || a[1] + '(' + a[2] + ')' }; });
      const by = m[2] ? m[2].split(',').map(x => x.trim()) : [], key = r => by.map(b => { const bm = /^bin\((\d+)m\)$/.exec(b); if (bm) { const t = r['@timestamp'], mi = +t.slice(14, 16); return t.slice(0, 14) + String(mi - mi % +bm[1]).padStart(2, '0') + ':00'; } return r[b]; });
      const G = new Map(); R.forEach(r => { const k = JSON.stringify(key(r)); if (!G.has(k)) G.set(k, []); G.get(k).push(r); });
      R = [...G.entries()].map(([k, l]) => { const o = {}; JSON.parse(k).forEach((v, i) => { o[by[i]] = v; }); aggs.forEach(a => { const v = l.map(r => +r[a.f]).filter(x => !isNaN(x)); o[a.as] = a.fn === 'count' ? l.length : a.fn === 'avg' ? Math.round(v.reduce((p, c) => p + c, 0) / (v.length || 1)) : a.fn === 'max' ? Math.max(...v) : a.fn === 'min' ? Math.min(...v) : a.fn === 'sum' ? v.reduce((p, c) => p + c, 0) : (() => { throw 'MalformedQueryException: unknown function ' + a.fn; })(); }); return o; });
      cols = [...by, ...aggs.map(a => a.as)]; continue;
    }
    if ((m = /^sort\s+(@?[\w()*]+)(?:\s+(asc|desc))?$/i.exec(part))) { const k = m[1], d = (m[2] || 'asc').toLowerCase() === 'desc' ? -1 : 1; R.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * d); continue; }
    if ((m = /^limit\s+(\d+)$/i.exec(part))) { R = R.slice(0, +m[1]); continue; }
    throw 'MalformedQueryException: unknown command: ' + part.split(' ')[0];
  }
  cols = cols || ['@timestamp', '@message']; return [cols, ...R.map(r => cols.map(c => r[c]))];
};

const wrap = (n, f) => { const o = C[n]; C[n] = function (a, io) { return f.call(this, a, io, o); }; };
wrap('aws', function (a, io, orig) {
  const X = this.cloud.X, G = X && X.g; if (!G) return orig.call(this, a, io);
  const f = {}, P = []; let k = null;
  for (const x of a) { const m = /^--([\w-]+)(?:=([\s\S]*))?$/.exec(x); if (m) { k = m[1]; f[k] = f[k] && m[2] == null ? f[k] : m[2] != null ? [m[2]] : []; } else if (k && (!f[k].length || MANY.test(k))) f[k].push(x); else P.push(x); }
  const [sv, c] = P, g = q => f[q] && f[q][0], has = q => q in f, reg = g('region') || R0;
  const need = (...q) => { const m = q.filter(z => g(z) == null); if (m.length) throw 'aws: error: the following arguments are required: ' + m.map(z => '--' + z).join(', '); return q.map(g); };
  const file = v => /^fileb?:\/\//.test(v) ? this.read(v.replace(/^fileb?:\/\//, '')) : v, js = v => { try { return JSON.parse(file(v)); } catch (e) { if (typeof e === 'string') throw e; throw 'aws: error: Invalid JSON. Check commas, quotes and brackets'; } };
  const say = o => { let v = o; if (g('query')) v = pick(o, g('query').replace(/^['"]|['"]$/g, '')); if (g('output') === 'text' && (v == null || typeof v !== 'object')) io.ln(String(v)); else if (g('output') === 'text' && Array.isArray(v)) io.ln(v.join('\t')); else io.ln(J(v)); };
  const h = H[sv] && H[sv].call(this, { c, g, f, P, has, need, file, js, say, io, G, X, reg, orig: () => orig.call(this, a, io) });
  return h === NEXT || h === undefined && !H[sv] ? orig.call(this, a, io) : h;
});

const H = {
  kms({ c, g, need, file, say, io, G }) {
    const K = G.kms; if (!K) return NEXT;
    const key = (id, noAlias) => { const q = String(id || ''); if (noAlias && /^alias\//.test(q)) er('NotFoundException', 'Invalid keyId ' + q + '. Here you need the key id or its ARN, not the alias'); const kid = K.alias[q] || q.replace(/^arn:aws:kms:[^:]+:\d+:key\//, ''); return K.keys[kid] || er('NotFoundException', 'Key \'' + q + '\' does not exist'); };
    const meta = k => ({ KeyId: k.id, Arn: k.arn, Description: k.desc, KeyState: k.st, KeyManager: 'CUSTOMER', KeySpec: 'SYMMETRIC_DEFAULT' });
    switch (c) {
      case 'create-key': { const id = '0a1b2c3d-' + String(K.n++).padStart(4, '0'), k = K.keys[id] = { id, arn: 'arn:aws:kms:' + R0 + ':' + ACC + ':key/' + id, desc: g('description') || '', rot: false, st: 'Enabled' }; return say({ KeyMetadata: meta(k) }); }
      case 'create-alias': { const [al, t] = need('alias-name', 'target-key-id'); if (!/^alias\//.test(al)) er('ValidationException', 'An alias must start with alias/'); if (/^alias\/aws\//.test(al)) er('NotAuthorizedException', 'alias/aws/ is reserved for keys that AWS manages'); if (K.alias[al]) er('AlreadyExistsException', 'An alias with the name ' + al + ' already exists'); K.alias[al] = key(t).id; return; }
      case 'list-aliases': return table(io, [['AliasName', 'TargetKeyId'], ['alias/aws/s3', '(managed by AWS)'], ...Object.entries(K.alias).map(([a, i]) => [a, i])]);
      case 'list-keys': return table(io, [['KeyId', 'State'], ...Object.values(K.keys).map(k => [k.id, k.st])]);
      case 'describe-key': return say({ KeyMetadata: meta(key(need('key-id')[0])) });
      case 'enable-key-rotation': key(need('key-id')[0], true).rot = true; return;
      case 'get-key-rotation-status': return say({ KeyRotationEnabled: key(need('key-id')[0], true).rot });
      case 'disable-key': key(need('key-id')[0], true).st = 'Disabled'; return;
      case 'enable-key': { const k = key(need('key-id')[0], true); if (k.st === 'Disabled') k.back = true; k.st = 'Enabled'; return; }
      case 'schedule-key-deletion': { const k = key(need('key-id')[0], true), d = +(g('pending-window-in-days') || 30); if (d < 7 || d > 30) er('ValidationException', 'PendingWindowInDays must be between 7 and 30'); k.st = 'PendingDeletion'; return say({ KeyId: k.arn, KeyState: 'PendingDeletion', PendingWindowInDays: d }); }
      case 'encrypt': { const [kid, pt] = need('key-id', 'plaintext'), k = key(kid); if (k.st !== 'Enabled') er('DisabledException', k.arn + ' is disabled.'); return say({ CiphertextBlob: 'AQICAH' + btoa(unescape(encodeURIComponent(k.id + '|' + file(pt)))), KeyId: k.arn, EncryptionAlgorithm: 'SYMMETRIC_DEFAULT' }); }
      case 'decrypt': { const b = file(need('ciphertext-blob')[0]).trim(); if (!b.startsWith('AQICAH')) er('InvalidCiphertextException', 'This is not data that KMS encrypted'); let t; try { t = decodeURIComponent(escape(atob(b.slice(6)))); } catch { er('InvalidCiphertextException', 'The data is damaged'); } const [kid, ...r] = t.split('|'), k = K.keys[kid]; if (!k) er('NotFoundException', 'The key no longer exists. The data cannot be read by anyone'); if (k.st !== 'Enabled') er('DisabledException', k.arn + ' is disabled.'); return say({ KeyId: k.arn, Plaintext: btoa(unescape(encodeURIComponent(r.join('|')))), EncryptionAlgorithm: 'SYMMETRIC_DEFAULT' }); }
    }
    return NEXT;
  },
  s3api(x) {
    const { c, g, need, js, say, G } = x, B = this.cloud.s3;
    if (G.kms && /bucket-encryption$/.test(c)) { const [b] = need('bucket'); if (!B[b]) er('NoSuchBucket', 'The specified bucket does not exist'); if (c === 'get-bucket-encryption') return say({ ServerSideEncryptionConfiguration: G.kms.enc[b] || er('ServerSideEncryptionConfigurationNotFoundError', 'The server side encryption configuration was not found') }); const j = js(need('server-side-encryption-configuration')[0]), r = (j.Rules || [])[0] || {}, d = r.ApplyServerSideEncryptionByDefault || {}; if (!['aws:kms', 'AES256'].includes(d.SSEAlgorithm)) er('MalformedXML', 'SSEAlgorithm must be aws:kms or AES256'); if (d.SSEAlgorithm === 'aws:kms') { const id = d.KMSMasterKeyID || ''; if (!(G.kms.alias[id] || G.kms.keys[id.replace(/^arn:aws:kms:[^:]+:\d+:key\//, '')])) er('InvalidArgument', 'The KMS key ' + id + ' does not exist'); } G.kms.enc[b] = j; return; }
    if (G.ct && /public-access-block$/.test(c)) { const [b] = need('bucket'); if (c === 'get-public-access-block') return say({ PublicAccessBlockConfiguration: G.ct.pab[b] || er('NoSuchPublicAccessBlockConfiguration', 'The public access block configuration was not found') }); const v = g('public-access-block-configuration'); const o = /^\s*\{/.test(v || '') ? js(v) : Object.fromEntries(Object.entries(kv(v)).map(([k, q]) => [k, q === 'true'])); G.ct.pab[b] = o; return; }
    const S = G.s3x; if (!S) return NEXT; const known = b => B[b] || er('NoSuchBucket', 'The specified bucket does not exist');
    switch (c) {
      case 'put-bucket-versioning': { const [b] = need('bucket', 'versioning-configuration'); known(b); const v = g('versioning-configuration'); S.ver[b] = /Enabled/.test(v) ? 'Enabled' : 'Suspended'; return; }
      case 'get-bucket-versioning': { const [b] = need('bucket'); known(b); return say(S.ver[b] ? { Status: S.ver[b] } : {}); }
      case 'put-bucket-replication': { const [b] = need('bucket', 'replication-configuration'), j = js(g('replication-configuration')), r = (j.Rules || [])[0] || {}, d = ((r.Destination || {}).Bucket || '').replace('arn:aws:s3:::', ''); known(b); if (!j.Role) er('InvalidRequest', 'A replication configuration needs a Role'); if (!B[d]) er('InvalidRequest', 'Destination bucket must exist: ' + d); if (S.ver[b] !== 'Enabled' || S.ver[d] !== 'Enabled') er('InvalidRequest', "Versioning must be 'Enabled' on the bucket and on the destination bucket"); S.repl = { from: b, to: d, status: r.Status }; return; }
      case 'get-bucket-replication': { const [b] = need('bucket'); if (!S.repl || S.repl.from !== b) er('ReplicationConfigurationNotFoundError', 'The replication configuration was not found'); return say({ ReplicationConfiguration: { Rules: [{ Status: S.repl.status, Destination: { Bucket: 'arn:aws:s3:::' + S.repl.to } }] } }); }
      case 'put-object-lock-configuration': { const [b] = need('bucket', 'object-lock-configuration'), j = js(g('object-lock-configuration')), d = ((j.Rule || {}).DefaultRetention) || {}; known(b); if (S.ver[b] !== 'Enabled') er('InvalidBucketState', 'Versioning must be enabled to use Object Lock'); if (!['COMPLIANCE', 'GOVERNANCE'].includes(d.Mode)) er('MalformedXML', 'Mode must be COMPLIANCE or GOVERNANCE'); S.lock[b] = { mode: d.Mode, days: +(d.Days || 0) || 365 * +(d.Years || 0) }; return; }
      case 'get-object-lock-configuration': { const [b] = need('bucket'); const l = S.lock[b] || er('ObjectLockConfigurationNotFoundError', 'Object Lock configuration does not exist for this bucket'); return say({ ObjectLockConfiguration: { ObjectLockEnabled: 'Enabled', Rule: { DefaultRetention: { Mode: l.mode, Days: l.days } } } }); }
      case 'list-object-versions': { const [b] = need('bucket'); const F = known(b).files, Hd = S.hidden[b] || {}, p = g('prefix') || ''; const V = [...Object.keys(F).filter(n => n.startsWith(p)).map(n => ({ Key: n, VersionId: 'v1', IsLatest: true })), ...Object.keys(Hd).filter(n => n.startsWith(p)).map(n => ({ Key: n, VersionId: 'v1', IsLatest: false }))], D = Object.keys(Hd).filter(n => n.startsWith(p)).map(n => ({ Key: n, VersionId: 'dm1', IsLatest: true })); return say({ Versions: V, DeleteMarkers: D }); }
      case 'delete-object': { const [b, key] = need('bucket', 'key'), vid = g('version-id'), l = S.lock[b]; known(b); if (vid && l && (S.hidden[b] || {})[key] != null) er('AccessDenied', 'Access Denied: the object version is protected by Object Lock (' + l.mode + ') until 2027-12-22'); return NEXT; }
    }
    return NEXT;
  },
  s3(x) { const S = x.G.s3x; if (!S) return NEXT; const [, c, a1, a2] = x.P, u = q => /^s3:\/\/([^/]+)\/(.+)$/.exec(q || ''); if (c === 'rm') { const m = u(a1); if (m && S.lock[m[1]] && S.ver[m[1]] === 'Enabled') { const F = this.cloud.s3[m[1]].files; if (F[m[2]] == null) er('NoSuchKey', 'The specified key does not exist'); (S.hidden[m[1]] = S.hidden[m[1]] || {})[m[2]] = F[m[2]]; delete F[m[2]]; x.io.ln('delete: s3://' + m[1] + '/' + m[2]); return; } } const r = x.orig(); if (c === 'cp' && S.repl && S.repl.status === 'Enabled') { const m = u(a2); if (m && m[1] === S.repl.from) this.cloud.s3[S.repl.to].files[m[2]] = this.cloud.s3[m[1]].files[m[2]]; } return r; },
  cloudtrail({ c, g, need, has, say, io, G }) {
    const T = G.ct; if (!T) return NEXT;
    switch (c) {
      case 'describe-trails': return say({ trailList: Object.values(T.trails).map(t => ({ Name: t.name, S3BucketName: t.b, IsMultiRegionTrail: t.multi, LogFileValidationEnabled: t.val, HomeRegion: R0 })) });
      case 'create-trail': { const [n, b] = need('name', 's3-bucket-name'); if (!this.cloud.s3[b]) er('S3BucketDoesNotExistException', 'S3 bucket ' + b + ' does not exist'); if (T.trails[n]) er('TrailAlreadyExistsException', 'Trail ' + n + ' already exists'); T.trails[n] = { name: n, b, multi: has('is-multi-region-trail'), val: has('enable-log-file-validation'), on: false }; return say({ Name: n, S3BucketName: b, IsMultiRegionTrail: has('is-multi-region-trail'), LogFileValidationEnabled: has('enable-log-file-validation') }); }
      case 'start-logging': case 'stop-logging': { const t = T.trails[need('name')[0]] || er('TrailNotFoundException', 'Unknown trail'); t.on = c === 'start-logging'; return; }
      case 'get-trail-status': { const t = T.trails[need('name')[0]] || er('TrailNotFoundException', 'Unknown trail'); return say({ IsLogging: t.on }); }
    }
    return NEXT;
  },
  configservice({ c, need, js, io, say, G }) {
    const T = G.ct; if (!T) return NEXT; const rules = T.rules, bad = () => Object.keys(T.pub).filter(b => T.pub[b] && !['BlockPublicPolicy', 'RestrictPublicBuckets'].every(q => (T.pab[b] || {})[q] === true));
    const state = r => r.src === 'S3_BUCKET_PUBLIC_READ_PROHIBITED' ? (bad().length ? 'NON_COMPLIANT' : 'COMPLIANT') : 'COMPLIANT';
    switch (c) {
      case 'put-config-rule': { const j = js(need('config-rule')[0]), s = (j.Source || {}).SourceIdentifier; if (!j.ConfigRuleName || !s) er('InvalidParameterValueException', 'The rule needs ConfigRuleName and Source.SourceIdentifier'); if (!['S3_BUCKET_PUBLIC_READ_PROHIBITED', 'S3_BUCKET_SERVER_SIDE_ENCRYPTION_ENABLED', 'RESTRICTED_INCOMING_TRAFFIC'].includes(s)) er('InvalidParameterValueException', 'Unknown managed rule ' + s); rules[j.ConfigRuleName] = { src: s }; return; }
      case 'describe-config-rules': return table(io, [['ConfigRuleName', 'Checks'], ...Object.entries(rules).map(([n, r]) => [n, r.src])]);
      case 'describe-compliance-by-config-rule': return table(io, [['ConfigRuleName', 'Compliance'], ...Object.entries(rules).map(([n, r]) => [n, state(r)])]);
      case 'get-compliance-details-by-config-rule': { const n = need('config-rule-name')[0], r = rules[n] || er('NoSuchConfigRuleException', 'The rule ' + n + ' does not exist'); return table(io, [['Resource', 'Compliance'], ...Object.keys(T.pub).map(b => [b, r.src === 'S3_BUCKET_PUBLIC_READ_PROHIBITED' && bad().includes(b) ? 'NON_COMPLIANT' : 'COMPLIANT'])]); }
    }
    return NEXT;
  },
  guardduty({ c, f, need, say, io, G }) {
    const D = G.gd; if (!D) return NEXT; const det = () => { const d = need('detector-id')[0]; if (d !== D.det) er('BadRequestException', 'The request is rejected because the input detectorId is not owned by the current account.'); };
    switch (c) {
      case 'list-detectors': return say({ DetectorIds: [D.det] });
      case 'list-findings': det(); return say({ FindingIds: D.f.filter(q => !D.arch.includes(q.id)).map(q => q.id) });
      case 'get-findings': { det(); need('finding-ids'); const want = f['finding-ids'] || []; return say({ Findings: D.f.filter(q => want.includes(q.id)).map(q => ({ Id: q.id, Type: q.type, Severity: q.sev, Title: q.title, Resource: { ResourceType: 'Instance', InstanceDetails: { InstanceId: q.inst } }, Service: { Count: q.n, EventFirstSeen: '2026-12-22T03:12:09Z' } })) }); }
      case 'archive-findings': { det(); (f['finding-ids'] || []).forEach(i => { if (!D.f.some(q => q.id === i)) er('BadRequestException', 'Unknown finding ' + i); D.arch.push(i); }); return; }
    }
    return NEXT;
  },
  wafv2({ c, g, need, js, say, io, G, reg }) {
    const W = G.waf; if (!W) return NEXT;
    switch (c) {
      case 'list-available-managed-rule-groups': return table(io, [['VendorName', 'Name', 'Protects against'], ['AWS', 'AWSManagedRulesCommonRuleSet', 'common web attacks (OWASP Top 10)'], ['AWS', 'AWSManagedRulesSQLiRuleSet', 'SQL injection'], ['AWS', 'AWSManagedRulesKnownBadInputsRuleSet', 'known bad inputs such as Log4j'], ['AWS', 'AWSManagedRulesAmazonIpReputationList', 'addresses known for bots and attacks']]);
      case 'create-web-acl': { const [n, sc] = need('name', 'scope', 'default-action'); if (!['REGIONAL', 'CLOUDFRONT'].includes(sc)) er('WAFInvalidParameterException', 'Scope must be REGIONAL or CLOUDFRONT'); if (sc === 'CLOUDFRONT' && reg !== 'us-east-1') er('WAFInvalidParameterException', 'A web ACL for CloudFront must be created in us-east-1. For a load balancer use REGIONAL'); const R = g('rules') ? js(g('rules')) : []; if (!Array.isArray(R)) er('WAFInvalidParameterException', 'Rules must be a list'); const id = 'a1b2', arn = 'arn:aws:wafv2:' + R0 + ':' + ACC + ':regional/webacl/' + n + '/' + id; W.acls[n] = { n, id, arn, rules: R, def: g('default-action') }; return say({ Summary: { Name: n, Id: id, ARN: arn } }); }
      case 'list-web-acls': return table(io, [['Name', 'Id', 'ARN'], ...Object.values(W.acls).map(q => [q.n, q.id, q.arn])]);
      case 'get-web-acl': { const n = need('name', 'scope', 'id')[0], q = W.acls[n] || er('WAFNonexistentItemException', 'The web ACL does not exist'); return say({ WebACL: { Name: q.n, Rules: q.rules.map(r => ({ Name: r.Name, Priority: r.Priority, Statement: r.Statement })), DefaultAction: q.def } }); }
      case 'associate-web-acl': { const [w, r] = need('web-acl-arn', 'resource-arn'), q = Object.values(W.acls).find(z => z.arn === w) || er('WAFNonexistentItemException', 'The web ACL does not exist'); if (r !== ALB) er('WAFNonexistentItemException', 'The resource ' + r + ' does not exist. The load balancer is ' + ALB); W.assoc = q.n; return; }
    }
    return NEXT;
  },
  elbv2({ c, g, f, need, say, io, G }) {
    const B = G.lb; if (!B) return NEXT;
    switch (c) {
      case 'describe-load-balancers': return table(io, [['LoadBalancerName', 'Type', 'Arn'], ['shop-lb', 'application', ALB], ...B.nlb.map(n => [n.name, 'network', n.arn])]);
      case 'describe-listeners': return table(io, [['ListenerArn', 'Port', 'Default action'], [LIS, 80, 'forward to web']]);
      case 'create-target-group': { const [n, pr, po, v] = need('name', 'protocol', 'port', 'vpc-id'); if (B.tg[n]) er('DuplicateTargetGroupName', 'A target group with the same name already exists'); const arn = 'arn:aws:elasticloadbalancing:' + R0 + ':' + ACC + ':targetgroup/' + n + '/5e6f'; B.tg[n] = { n, arn, pr, po: +po, v, hc: g('health-check-path') || '/', t: [] }; return say({ TargetGroups: [{ TargetGroupName: n, TargetGroupArn: arn, Port: +po, HealthCheckPath: B.tg[n].hc }] }); }
      case 'register-targets': { const [arn] = need('target-group-arn'), t = Object.values(B.tg).find(q => q.arn === arn) || er('TargetGroupNotFound', 'One or more target groups not found'); (f.targets || []).forEach(x => { const id = kv(x).Id; if (!B.inst[id]) er('InvalidTarget', 'The following targets are not in a running state: ' + id); if (!t.t.includes(id)) t.t.push(id); }); return; }
      case 'describe-target-health': { const [arn] = need('target-group-arn'), t = Object.values(B.tg).find(q => q.arn === arn) || er('TargetGroupNotFound', 'One or more target groups not found'); return table(io, [['Target', 'Port', 'State', 'Reason'], ...t.t.map(i => { const ok = B.inst[i] === 'api' && t.hc === '/health' && t.po === 8080; return [i, t.po, ok ? 'healthy' : 'unhealthy', ok ? '' : (t.po !== 8080 ? 'nothing answers on port ' + t.po : 'the health check path ' + t.hc + ' returns 404')]; })]); }
      case 'create-rule': { const [l, p] = need('listener-arn', 'priority', 'conditions', 'actions'); if (l !== LIS) er('ListenerNotFound', 'One or more listeners not found'); const cn = kv(f.conditions), ac = kv(f.actions); if (cn.Field !== 'path-pattern' && cn.Field !== 'host-header') er('ValidationError', 'Field must be path-pattern or host-header'); const t = Object.values(B.tg).find(q => q.arn === ac.TargetGroupArn) || er('TargetGroupNotFound', 'The target group in the action does not exist'); if (B.rules.some(r => r.p === +p)) er('PriorityInUse', 'Priority ' + p + ' is currently in use'); B.rules.push({ p: +p, field: cn.Field, val: (cn.Values || '').replace(/^['"]|['"]$/g, ''), tg: t.n }); return; }
      case 'describe-rules': return table(io, [['Priority', 'Condition', 'Forward to'], ...B.rules.slice().sort((a, b) => a.p - b.p).map(r => [r.p, r.field + ' ' + r.val, r.tg]), ['default', '-', 'web']]);
      case 'create-load-balancer': { const [n] = need('name'), t = g('type') || 'application', S = f.subnets || []; if (!S.length) er('ValidationError', 'At least two subnets in two different Availability Zones must be specified'); if (t === 'application' && S.length < 2) er('ValidationError', 'An Application Load Balancer needs subnets in two zones'); const arn = 'arn:aws:elasticloadbalancing:' + R0 + ':' + ACC + ':loadbalancer/' + (t === 'network' ? 'net' : 'app') + '/' + n + '/7a8b'; if (t === 'network') B.nlb.push({ name: n, arn, subnets: S }); return say({ LoadBalancers: [{ LoadBalancerName: n, Type: t, LoadBalancerArn: arn, DNSName: n + '-7a8b.elb.' + R0 + '.amazonaws.com' }] }); }
    }
    return NEXT;
  },
  ec2(x) {
    const { c, g, f, need, has, say, io, G } = x;
    if (G.gd && c === 'modify-instance-attribute' && has('groups')) { const [i] = need('instance-id'); if (!G.gd.inst[i]) er('InvalidInstanceID.NotFound', 'The instance ID ' + i + ' does not exist'); f.groups.forEach(q => { if (!G.gd.sgs[q]) er('InvalidGroup.NotFound', 'The security group ' + q + ' does not exist'); }); G.gd.inst[i].sg = f.groups.slice(); return; }
    if (G.gd && c === 'create-snapshot') { const [v] = need('volume-id'); if (!Object.values(G.gd.inst).some(q => q.vol === v)) er('InvalidVolume.NotFound', 'The volume ' + v + ' does not exist'); const id = 'snap-0forensic' + (G.gd.snaps.length || ''); G.gd.snaps.push({ id, v, d: g('description') || '' }); return say({ SnapshotId: id, VolumeId: v, State: 'pending', Description: g('description') || '' }); }
    if (G.gd && c === 'describe-security-groups') return table(io, [['GroupId', 'Inbound', 'Outbound'], ...Object.entries(G.gd.sgs).map(([n, q]) => [n, q[0], q[1]])]);
    if (G.tg) return H.tgw.call(this, x);
    if (G.vpn) return H.vpn.call(this, x);
    if (G.efs && c === 'authorize-security-group-ingress') { const [gi] = need('group-id'); if (gi !== 'sg-efs') er('InvalidGroup.NotFound', 'Use the security group of the file system: sg-efs'); const po = +(g('port') || 0), src = g('source-group') || g('cidr'); G.efs.rules.push([po, src]); return say({ Return: true }); }
    if (G.efs && c === 'describe-security-groups') return table(io, [['GroupId', 'Inbound port', 'From'], ['sg-web', 80, '0.0.0.0/0'], ...(G.efs.rules.length ? G.efs.rules.map(r => ['sg-efs', r[0], r[1]]) : [['sg-efs', '-', 'nothing']])]);
    if (G.bk && c === 'create-tags') { (f.resources || []).forEach(r => { const q = G.bk.res.find(z => z.id === r) || er('InvalidID', 'The ID \'' + r + '\' is not valid'); (f.tags || []).forEach(t => { const o = kv(t); q.tags[o.Key] = o.Value; }); }); return; }
    if (G.spot && c === 'describe-spot-price-history') { const T = f['instance-types'] || ['m5.large']; return table(io, [['InstanceType', 'AvailabilityZone', 'SpotPrice', 'On-Demand'], ...T.flatMap(t => ['a', 'b'].map((z, i) => [t, R0 + z, ((G.spot.price[t] || 0.04) * (1 + i * 0.05)).toFixed(4), (G.spot.od[t] || 0.115).toFixed(4)]))]); }
    if (G.az) return H.azdown.call(this, x);
    return NEXT;
  },
  tgw({ c, g, f, need, say, io, G }) {
    const T = G.tg, vOf = rtb => T.rtb[rtb] || er('InvalidRouteTableID.NotFound', 'The route table ' + rtb + ' does not exist');
    switch (c) {
      case 'describe-vpcs': return table(io, [['VpcId', 'CidrBlock', 'Name'], ...Object.entries(T.vpcs).map(([v, q]) => [v, q, T.names[v]])]);
      case 'describe-route-tables': return table(io, [['RouteTableId', 'VPC', 'Destination', 'Target'], ...Object.entries(T.rtb).flatMap(([r, v]) => [[r, v, T.vpcs[v], 'local'], ...T.rt[v].map(q => [r, v, q[0], q[1]])])]);
      case 'describe-vpc-peering-connections': return table(io, [['VpcPeeringConnectionId', 'Between', 'State'], ...Object.entries(T.peer).map(([p, q]) => [p, q.join(' and '), 'active'])]);
      case 'create-transit-gateway': if (T.gw) er('TransitGatewayLimitExceeded', 'You already have tgw-0hub. One is enough for this account'); T.gw = 'tgw-0hub'; return say({ TransitGateway: { TransitGatewayId: 'tgw-0hub', State: 'available', Options: { DefaultRouteTableAssociation: 'enable', DefaultRouteTablePropagation: 'enable' } } });
      case 'create-transit-gateway-vpc-attachment': { const [t, v] = need('transit-gateway-id', 'vpc-id', 'subnet-ids'); if (t !== T.gw) er('InvalidTransitGatewayID.NotFound', 'Transit gateway ' + t + ' does not exist'); if (!T.vpcs[v]) er('InvalidVpcID.NotFound', 'The vpc ID ' + v + ' does not exist'); if (T.att[v]) er('DuplicateTransitGatewayAttachment', v + ' is already attached'); T.att[v] = 'tgw-attach-' + v.slice(4); return say({ TransitGatewayVpcAttachment: { TransitGatewayAttachmentId: T.att[v], VpcId: v, State: 'available' } }); }
      case 'describe-transit-gateway-attachments': return table(io, [['AttachmentId', 'VPC', 'State'], ...Object.entries(T.att).map(([v, i]) => [i, v, 'available'])]);
      case 'create-route': case 'replace-route': { const [r, d] = need('route-table-id', 'destination-cidr-block'), v = vOf(r), to = g('transit-gateway-id') || g('vpc-peering-connection-id') || g('gateway-id') || er('MissingParameter', 'Give a target, for example --transit-gateway-id tgw-0hub'); if (/^tgw-/.test(to) && to !== T.gw) er('InvalidTransitGatewayID.NotFound', to + ' does not exist'); const ex = T.rt[v].find(q => q[0] === d); if (ex && c === 'create-route') er('RouteAlreadyExists', 'The route identified by ' + d + ' already exists'); if (ex) ex[1] = to; else T.rt[v].push([d, to]); return say({ Return: true }); }
      case 'create-network-insights-path': { const [s, d, pr, po] = need('source', 'destination', 'protocol'); void pr; if (!T.inst[s] || !T.inst[d]) er('InvalidParameterValue', 'Source and destination must be instances: ' + Object.keys(T.inst).join(', ')); const id = 'nip-0' + (Object.keys(T.paths).length + 1); T.paths[id] = { s, d, po: +(g('destination-port') || po || 0) }; return say({ NetworkInsightsPath: { NetworkInsightsPathId: id, Source: s, Destination: d } }); }
      case 'start-network-insights-analysis': { const [p] = need('network-insights-path-id'), q = T.paths[p] || er('InvalidNetworkInsightsPathId.NotFound', p + ' does not exist'), id = 'nia-0' + (T.an.length + 1), r = reach(T, q.s, q.d); T.an.unshift({ id, p, ...r }); return say({ NetworkInsightsAnalysis: { NetworkInsightsAnalysisId: id, NetworkInsightsPathId: p, Status: 'running' } }); }
      case 'describe-network-insights-analyses': { const want = f['network-insights-analysis-ids'], A = want ? T.an.filter(z => want.includes(z.id)) : T.an; return say({ NetworkInsightsAnalyses: A.map(z => ({ NetworkInsightsAnalysisId: z.id, Status: 'succeeded', NetworkPathFound: z.ok, Explanations: z.why ? [{ ExplanationCode: z.code, Detail: z.why }] : [] })) }); }
    }
    return NEXT;
  },
  vpn({ c, g, need, say, io, G }) {
    const V = G.vpn;
    switch (c) {
      case 'create-customer-gateway': { const [t, ip] = need('type', 'public-ip'); if (t !== 'ipsec.1') er('InvalidParameterValue', 'type must be ipsec.1'); if (ip !== V.office) er('InvalidParameterValue', 'The office router has the public address ' + V.office); V.cgw = 'cgw-0office'; return say({ CustomerGateway: { CustomerGatewayId: V.cgw, IpAddress: ip, BgpAsn: g('bgp-asn') || '65000', State: 'available' } }); }
      case 'create-vpn-gateway': need('type'); V.vgw = 'vgw-0shop'; return say({ VpnGateway: { VpnGatewayId: V.vgw, State: 'available', Type: 'ipsec.1' } });
      case 'attach-vpn-gateway': { const [gw, v] = need('vpn-gateway-id', 'vpc-id'); if (gw !== V.vgw) er('InvalidVpnGatewayID.NotFound', 'The virtual private gateway ' + gw + ' does not exist'); if (v !== 'vpc-01') er('InvalidVpcID.NotFound', 'The vpc ID ' + v + ' does not exist'); V.att = v; return say({ VpcAttachment: { VpcId: v, State: 'attached' } }); }
      case 'create-vpn-connection': { const [t, cg, gw] = need('type', 'customer-gateway-id', 'vpn-gateway-id'); void t; if (cg !== V.cgw) er('InvalidCustomerGatewayID.NotFound', cg + ' does not exist'); if (gw !== V.vgw) er('InvalidVpnGatewayID.NotFound', gw + ' does not exist'); V.conn = { id: 'vpn-0office', stat: /StaticRoutesOnly["':=\s]*true/i.test(g('options') || '') }; return say({ VpnConnection: { VpnConnectionId: 'vpn-0office', State: 'pending', Options: { StaticRoutesOnly: V.conn.stat } } }); }
      case 'create-vpn-connection-route': { const [id, d] = need('vpn-connection-id', 'destination-cidr-block'); if (!V.conn || id !== V.conn.id) er('InvalidVpnConnectionID.NotFound', id + ' does not exist'); V.routes.push(d); return; }
      case 'enable-vgw-route-propagation': { const [r, gw] = need('route-table-id', 'gateway-id'); if (gw !== V.vgw) er('Gateway.NotAttached', gw + ' is not a virtual private gateway of this VPC'); if (r !== 'rtb-private') er('InvalidRouteTableID.NotFound', 'The server is in the subnet that uses rtb-private'); V.prop = true; return; }
      case 'describe-vpn-connections': { if (!V.conn) return say({ VpnConnections: [] }); const up = !!(V.att && V.cgw); return say({ VpnConnections: [{ VpnConnectionId: V.conn.id, State: 'available', Routes: V.routes.map(d => ({ DestinationCidrBlock: d, State: 'available' })), VgwTelemetry: ['3.121.10.1', '3.121.10.2'].map(ip => ({ OutsideIpAddress: ip, Status: up ? 'UP' : 'DOWN', StatusMessage: up ? '' : 'the gateway is not attached to a VPC' })) }] }); }
      case 'describe-route-tables': return table(io, [['RouteTableId', 'Destination', 'Target'], ['rtb-private', '10.0.0.0/16', 'local'], ['rtb-private', '0.0.0.0/0', 'nat-0a'], ...(V.prop && V.att ? V.routes.map(d => ['rtb-private', d, V.vgw + ' (propagated)']) : [])]);
    }
    return NEXT;
  },
  rds({ c, g, need, has, say, io, G, reg }) {
    if (G.dr) { const D = G.dr; if (c === 'promote-read-replica') { const [n] = need('db-instance-identifier'); if (reg !== 'eu-west-1' || n !== 'shop-dr') er('DBInstanceNotFound', 'DBInstance ' + n + ' not found in ' + reg + '. The copy lives in eu-west-1'); D.promoted = true; return say({ DBInstance: { DBInstanceIdentifier: n, DBInstanceStatus: 'modifying', ReadReplicaSourceDBInstanceIdentifier: null } }); } if (c === 'describe-db-instances') return table(io, [['DBInstanceIdentifier', 'Region', 'Status', 'Role'], ['shop', 'eu-central-1', 'unreachable', 'primary'], ['shop-dr', 'eu-west-1', 'available', D.promoted ? 'standalone, read and write' : 'read replica of shop']]); return NEXT; }
    const R = G.rds; if (!R) return NEXT; const db = n => R.dbs[n] || er('DBInstanceNotFound', 'DBInstance ' + n + ' not found.'), ep = n => n + '.c9x.' + R0 + '.rds.amazonaws.com';
    const show = (n, d) => ({ DBInstanceIdentifier: n, DBInstanceClass: d.cls, Engine: 'postgres', DBInstanceStatus: 'available', Endpoint: { Address: ep(n), Port: 5432 }, AvailabilityZone: d.az, MultiAZ: d.multi, SecondaryAvailabilityZone: d.multi ? (d.az.endsWith('a') ? R0 + 'b' : R0 + 'a') : undefined, ReadReplicaSourceDBInstanceIdentifier: d.src || undefined, ReadReplicaDBInstanceIdentifiers: Object.keys(R.dbs).filter(q => R.dbs[q].src === n) });
    switch (c) {
      case 'describe-db-instances': { const n = g('db-instance-identifier'); return say({ DBInstances: (n ? [n] : Object.keys(R.dbs)).map(q => show(q, db(q))) }); }
      case 'modify-db-instance': { const [n] = need('db-instance-identifier'), d = db(n); if (has('multi-az')) d.multi = true; if (has('no-multi-az')) d.multi = false; if (g('db-instance-class')) d.cls = g('db-instance-class'); d.later = !has('apply-immediately'); return say({ DBInstance: { ...show(n, d), PendingModifiedValues: has('apply-immediately') ? {} : { MultiAZ: d.multi } } }); }
      case 'create-db-instance-read-replica': { const [n, s] = need('db-instance-identifier', 'source-db-instance-identifier'); db(s); if (R.dbs[n]) er('DBInstanceAlreadyExists', 'DB instance already exists'); R.dbs[n] = { az: R0 + 'c', multi: false, src: s, cls: R.dbs[s].cls }; return say({ DBInstance: show(n, R.dbs[n]) }); }
      case 'reboot-db-instance': { const [n] = need('db-instance-identifier'), d = db(n); if (has('force-failover')) { if (!d.multi || d.later) er('InvalidParameterCombination', 'Cannot fail over: the instance ' + n + ' is not Multi-AZ'); d.az = d.az.endsWith('a') ? R0 + 'b' : R0 + 'a'; R.fails = (R.fails || 0) + 1; } return say({ DBInstance: { DBInstanceIdentifier: n, DBInstanceStatus: 'rebooting' } }); }
    }
    return NEXT;
  },
  elasticache({ c, g, need, say, io, G }) {
    const E = G.ec; if (!E) return NEXT; const ep = n => n + '.x1y2z3.ng.0001.euc1.cache.amazonaws.com';
    switch (c) {
      case 'create-replication-group': { const [n, , en, ty] = need('replication-group-id', 'replication-group-description', 'engine', 'cache-node-type'); if (!['redis', 'valkey'].includes(en)) er('InvalidParameterValue', 'For a cache with copies use the engine redis or valkey'); const k = +(g('num-cache-clusters') || 1); if (arguments[0].has('automatic-failover-enabled') && k < 2) er('InvalidParameterCombination', 'Automatic failover needs at least 2 nodes: --num-cache-clusters 2'); E.groups[n] = { n, ty, k, fo: arguments[0].has('automatic-failover-enabled') }; return say({ ReplicationGroup: { ReplicationGroupId: n, Status: 'creating', MemberClusters: Array.from({ length: k }, (_, i) => n + '-00' + (i + 1)) } }); }
      case 'describe-replication-groups': { const n = g('replication-group-id'), L0 = n ? [E.groups[n] || er('ReplicationGroupNotFoundFault', 'Replication group ' + n + ' not found')] : Object.values(E.groups); return say({ ReplicationGroups: L0.map(q => ({ ReplicationGroupId: q.n, Status: 'available', AutomaticFailover: q.fo ? 'enabled' : 'disabled', NodeGroups: [{ PrimaryEndpoint: { Address: ep(q.n), Port: 6379 }, ReaderEndpoint: { Address: ep(q.n).replace('.ng.', '-ro.ng.'), Port: 6379 } }] })) }); }
    }
    return NEXT;
  },
  efs({ c, g, need, say, io, G }) {
    const E = G.efs; if (!E) return NEXT;
    switch (c) {
      case 'create-file-system': { need('creation-token'); if (E.fs) er('FileSystemAlreadyExists', 'File system fs-0shop already exists with this creation token'); E.fs = { enc: arguments[0].has('encrypted') }; return say({ FileSystemId: 'fs-0shop', LifeCycleState: 'available', Encrypted: E.fs.enc, PerformanceMode: 'generalPurpose', ThroughputMode: 'elastic' }); }
      case 'describe-file-systems': return say({ FileSystems: E.fs ? [{ FileSystemId: 'fs-0shop', LifeCycleState: 'available', Encrypted: E.fs.enc, NumberOfMountTargets: Object.keys(E.mt).length }] : [] });
      case 'create-mount-target': { const [fs, sn] = need('file-system-id', 'subnet-id'); if (fs !== 'fs-0shop' || !E.fs) er('FileSystemNotFound', 'File system ' + fs + ' does not exist'); if (!E.subnets[sn]) er('SubnetNotFound', 'The subnet ' + sn + ' does not exist'); if (E.mt[sn]) er('MountTargetConflict', 'There is already a mount target in ' + sn); E.mt[sn] = (arguments[0].f['security-groups'] || ['sg-default'])[0]; return say({ MountTargetId: 'fsmt-0' + sn.slice(-1), SubnetId: sn, AvailabilityZoneName: E.subnets[sn], IpAddress: '10.0.' + (sn.endsWith('a') ? 1 : 2) + '.50', LifeCycleState: 'available' }); }
      case 'describe-mount-targets': need('file-system-id'); return table(io, [['MountTargetId', 'SubnetId', 'Zone', 'SecurityGroup'], ...Object.entries(E.mt).map(([s, q]) => ['fsmt-0' + s.slice(-1), s, E.subnets[s], q])]);
    }
    return NEXT;
  },
  kinesis({ c, g, need, js, say, io, G }) {
    const K = G.kin; if (!K) return NEXT; const st = n => K.streams[n] || er('ResourceNotFoundException', 'Stream ' + n + ' under account ' + ACC + ' not found.');
    switch (c) {
      case 'create-stream': { const [n] = need('stream-name'); if (K.streams[n]) er('ResourceInUseException', 'Stream ' + n + ' already exists'); K.streams[n] = { n, sh: +(g('shard-count') || 1), recs: [] }; return; }
      case 'list-streams': return say({ StreamNames: Object.keys(K.streams) });
      case 'describe-stream-summary': { const s = st(need('stream-name')[0]); return say({ StreamDescriptionSummary: { StreamName: s.n, StreamStatus: 'ACTIVE', OpenShardCount: s.sh, RetentionPeriodHours: 24, StreamModeDetails: { StreamMode: 'PROVISIONED' } } }); }
      case 'put-record': { const [n, pk, d0] = need('stream-name', 'partition-key', 'data'), s = st(n); let d = d0; if (g('cli-binary-format') !== 'raw-in-base64-out') { try { if (!/^[A-Za-z0-9+/]+=*$/.test(d0)) throw 0; d = atob(d0); } catch { throw "Invalid base64: \"" + d0 + "\". The AWS CLI v2 expects base64 here. For plain text add --cli-binary-format raw-in-base64-out"; } } const seq = '4963' + String(s.recs.length + 1).padStart(8, '0'); s.recs.push({ Data: d, PartitionKey: pk, SequenceNumber: seq }); return say({ ShardId: 'shardId-00000000000' + (pk.length % s.sh), SequenceNumber: seq }); }
      case 'put-records': { const [n, r] = need('stream-name', 'records'), s = st(n), R = js(r); if (!Array.isArray(R)) er('ValidationException', 'Records must be a list'); const fail = Math.max(0, R.length - s.sh * 1000); R.slice(0, R.length - fail).forEach(q => s.recs.push({ Data: q.Data, PartitionKey: q.PartitionKey, SequenceNumber: '4963' + String(s.recs.length + 1).padStart(8, '0') })); K.last = fail; return say({ FailedRecordCount: fail, Records: fail ? [{ ErrorCode: 'ProvisionedThroughputExceededException', ErrorMessage: 'Rate exceeded for shard shardId-000000000000 in stream ' + n + ': ' + fail + ' of ' + R.length + ' records were refused' }] : [{ ShardId: 'shardId-000000000000', SequenceNumber: '...' }] }); }
      case 'get-shard-iterator': { const [n, sh, ty] = need('stream-name', 'shard-id', 'shard-iterator-type'); st(n); if (!/^shardId-\d{12}$/.test(sh)) er('ResourceNotFoundException', 'Shard ' + sh + ' does not exist. Shards are called shardId-000000000000'); if (!['TRIM_HORIZON', 'LATEST', 'AT_SEQUENCE_NUMBER', 'AFTER_SEQUENCE_NUMBER', 'AT_TIMESTAMP'].includes(ty)) er('ValidationException', 'Unknown iterator type ' + ty); return say({ ShardIterator: 'AAAA' + btoa(n + ':' + (ty === 'LATEST' ? st(n).recs.length : 0)) }); }
      case 'get-records': { const [it] = need('shard-iterator'); let n, p; try { [n, p] = atob(it.slice(4)).split(':'); } catch { er('InvalidArgumentException', 'The shard iterator is not valid'); } const s = st(n), R = s.recs.slice(+p, +p + 25).map(r => ({ ...r, Data: btoa(r.Data) })); return say({ Records: R, NextShardIterator: 'AAAA' + btoa(n + ':' + (+p + R.length)), MillisBehindLatest: 0 }); }
      case 'update-shard-count': { const [n, t] = need('stream-name', 'target-shard-count', 'scaling-type'), s = st(n); if (+t > s.sh * 2) er('ValidationException', 'You can at most double the shards in one step'); s.sh = +t; return say({ StreamName: n, CurrentShardCount: s.sh, TargetShardCount: +t }); }
    }
    return NEXT;
  },
  backup({ c, g, need, js, say, io, G }) {
    const B = G.bk; if (!B) return NEXT;
    switch (c) {
      case 'create-backup-vault': { const [n] = need('backup-vault-name'); B.vaults[n] = { n, lock: null }; return say({ BackupVaultName: n, BackupVaultArn: 'arn:aws:backup:' + R0 + ':' + ACC + ':backup-vault:' + n }); }
      case 'list-backup-vaults': return table(io, [['BackupVaultName', 'Locked', 'RecoveryPoints'], ...Object.values(B.vaults).map(v => [v.n, v.lock ? 'yes, min ' + v.lock + ' days' : 'no', B.rps.filter(r => r.v === v.n).length])]);
      case 'create-backup-plan': { const j = js(need('backup-plan')[0]), r = (j.Rules || [])[0] || {}; if (!j.BackupPlanName || !r.TargetBackupVaultName) er('InvalidParameterValueException', 'The plan needs BackupPlanName and a rule with TargetBackupVaultName'); if (!B.vaults[r.TargetBackupVaultName]) er('InvalidParameterValueException', 'The vault ' + r.TargetBackupVaultName + ' does not exist'); B.plan = { name: j.BackupPlanName, rule: r }; return say({ BackupPlanId: 'plan-0shop', BackupPlanArn: 'arn:aws:backup:' + R0 + ':' + ACC + ':backup-plan:plan-0shop' }); }
      case 'create-backup-selection': { const [p, s] = need('backup-plan-id', 'backup-selection'); if (p !== 'plan-0shop' || !B.plan) er('ResourceNotFoundException', 'Backup plan ' + p + ' not found'); const j = js(s), t = (j.ListOfTags || [])[0]; if (!j.IamRoleArn) er('InvalidParameterValueException', 'The selection needs an IamRoleArn'); B.sel = t ? { k: t.ConditionKey, v: t.ConditionValue } : null; return say({ SelectionId: 'sel-0tags' }); }
      case 'start-backup-job': { const [v, r] = need('backup-vault-name', 'resource-arn', 'iam-role-arn'); if (!B.vaults[v]) er('ResourceNotFoundException', 'Vault ' + v + ' not found'); const q = B.res.find(z => z.arn === r) || er('InvalidParameterValueException', 'Unknown resource ' + r); B.rps.push({ v, r: q.arn, at: '2026-12-22 10:1' + B.rps.length }); return say({ BackupJobId: 'job-0' + B.rps.length, CreationDate: '2026-12-22T10:10:00Z' }); }
      case 'list-recovery-points-by-backup-vault': { const [v] = need('backup-vault-name'); return table(io, [['Resource', 'Created', 'Status'], ...B.rps.filter(r => r.v === v).map(r => [r.r, r.at, 'COMPLETED'])]); }
      case 'put-backup-vault-lock-configuration': { const [v] = need('backup-vault-name'), q = B.vaults[v] || er('ResourceNotFoundException', 'Vault ' + v + ' not found'), m = +(g('min-retention-days') || 0); if (m < 1) er('InvalidParameterValueException', 'Give --min-retention-days, at least 1'); q.lock = m; return; }
    }
    return NEXT;
  },
  resourcegroupstaggingapi({ c, f, say, G }) { const B = G.bk; if (!B || c !== 'get-resources') return NEXT; const tf = (f['tag-filters'] || []).join(','), k = (/Key=([\w-]+)/.exec(tf) || [])[1], v = (/Values=([\w-]+)/.exec(tf) || [])[1]; return say({ ResourceTagMappingList: B.res.filter(r => !k || (k in r.tags && (!v || r.tags[k] === v))).map(r => ({ ResourceARN: r.arn, Tags: Object.entries(r.tags).map(([Key, Value]) => ({ Key, Value })) })) }); },
  route53({ c, g, need, js, say, io, G }) {
    const D = G.dr; if (!D) return NEXT;
    switch (c) {
      case 'create-health-check': { need('caller-reference', 'health-check-config'); const o = kv(g('health-check-config')); if (!o.Type || !o.FullyQualifiedDomainName) er('InvalidInput', 'The config needs Type and FullyQualifiedDomainName'); D.hc = { id: 'hc-0shop', ...o }; return say({ HealthCheck: { Id: 'hc-0shop', HealthCheckConfig: o } }); }
      case 'get-health-check-status': { const [i] = need('health-check-id'); if (!D.hc || i !== D.hc.id) er('NoSuchHealthCheck', 'No health check exists with the ID ' + i); return say({ HealthCheckObservations: ['Frankfurt', 'Ireland', 'Virginia'].map(r => ({ Region: r, StatusReport: { Status: 'Failure: HTTP Status Code 503, Service Unavailable' } })) }); }
      case 'list-resource-record-sets': need('hosted-zone-id'); return table(io, [['Name', 'Type', 'Failover', 'Goes to', 'HealthCheck'], ...(D.fo ? D.fo.map(r => ['shop.iceberg.shop', 'A', r.f, r.to, r.hc || '-']) : [['shop.iceberg.shop', 'A', '-', 'shop-lb.eu-central-1.elb.amazonaws.com', '-']])]);
      case 'change-resource-record-sets': { const [z, b] = need('hosted-zone-id', 'change-batch'); if (z !== 'Z0SHOP') er('NoSuchHostedZone', 'No hosted zone found with ID: ' + z); const R = (js(b).Changes || []).map(q => q.ResourceRecordSet || {}); if (!R.length) er('InvalidInput', 'The change batch needs Changes'); const fo = R.filter(r => r.Failover).map(r => ({ f: r.Failover, id: r.SetIdentifier, hc: r.HealthCheckId, to: ((r.AliasTarget || {}).DNSName || ((r.ResourceRecords || [])[0] || {}).Value || '') })); if (fo.some(r => !r.id)) er('InvalidInput', 'Failover records need a SetIdentifier'); const p = fo.find(r => r.f === 'PRIMARY'), s = fo.find(r => r.f === 'SECONDARY'); if (!p || !s) er('InvalidInput', 'Give one PRIMARY and one SECONDARY record'); if (p.hc && (!D.hc || p.hc !== D.hc.id)) er('NoSuchHealthCheck', 'No health check exists with the ID ' + p.hc); D.fo = fo; return say({ ChangeInfo: { Status: 'PENDING' } }); }
    }
    return NEXT;
  },
  autoscaling({ c, g, f, need, js, has, say, io, G, reg }) {
    if (G.dr) { if (c === 'update-auto-scaling-group') { const [n] = need('auto-scaling-group-name'); if (n !== 'shop-dr' || reg !== 'eu-west-1') er('ValidationError', 'AutoScalingGroup name not found - ' + n + ' in ' + reg + '. The standby group shop-dr is in eu-west-1'); G.dr.n = +(g('desired-capacity') || G.dr.n); return; } if (c === 'describe-auto-scaling-groups') return table(io, [['Group', 'Region', 'Desired', 'Instances'], ['shop-dr', 'eu-west-1', G.dr.n, G.dr.n]]); return NEXT; }
    if (G.spot) { const S = G.spot; if (c === 'create-auto-scaling-group') { const [n] = need('auto-scaling-group-name', 'min-size', 'max-size'); const j = js(need('mixed-instances-policy')[0]), d = j.InstancesDistribution || {}, O = ((j.LaunchTemplate || {}).Overrides || []).map(q => q.InstanceType); if (O.length < 2) er('ValidationError', 'Give several instance types in Overrides, so that Spot has more pools to choose from'); const want = +(g('desired-capacity') || 0), base = +(d.OnDemandBaseCapacity || 0), pc = +(d.OnDemandPercentageAboveBaseCapacity ?? 100); const od = Math.min(want, base + Math.round((want - base) * pc / 100)); S.asg = { n, want, od, types: O, rebalance: has('capacity-rebalance'), strat: d.SpotAllocationStrategy || 'lowest-price', inst: Array.from({ length: want }, (_, i) => ({ id: (i < od ? 'i-0od' : 'i-0sp') + (i + 1), ty: O[i % O.length], life: i < od ? 'on-demand' : 'spot' })) }; return; } if (c === 'describe-auto-scaling-groups') { if (!S.asg) return say({ AutoScalingGroups: [] }); return table(io, [['InstanceId', 'Type', 'Lifecycle', 'Zone'], ...S.asg.inst.map((q, i) => [q.id, q.ty, q.life, R0 + (i % 2 ? 'b' : 'a')])]); } if (c === 'describe-scaling-activities') return table(io, [['Time', 'Description'], ...(S.asg ? [['10:30', 'Launching ' + S.asg.want + ' instances: ' + S.asg.od + ' On-Demand, ' + (S.asg.want - S.asg.od) + ' Spot']] : []), ...(S.notice ? [['10:40', 'Spot interruption notice for i-0sp2. ' + (S.asg && S.asg.rebalance ? 'Capacity rebalancing: launching a new EC2 instance: i-0sp5 (' + S.asg.types[1] + ') before i-0sp2 stops' : 'Terminating i-0sp2 at 10:42, a new instance starts after that')]] : [])]); return NEXT; }
    if (G.az) return H.azdown.call(this, arguments[0]);
    return NEXT;
  },
  azdown({ c, g, need, say, io, G }) {
    const Z = G.az, ok = () => Z.subnets.includes('subnet-b') && Z.rt['rtb-priv-b'] === 'nat-b' && Z.nat['nat-b'];
    switch (c) {
      case 'describe-auto-scaling-groups': return table(io, [['Group', 'Subnets', 'Desired', 'InstanceId', 'Zone', 'Health'], ...(Z.subnets.includes('subnet-b') ? [['shop', Z.subnets.join(','), 2, 'i-0b1', R0 + 'b', ok() ? 'Healthy' : 'Unhealthy'], ['shop', '', '', 'i-0b2', R0 + 'b', ok() ? 'Healthy' : 'Unhealthy']] : [['shop', Z.subnets.join(','), 2, 'i-0a1', R0 + 'a', 'Unhealthy'], ['shop', '', '', 'i-0a2', R0 + 'a', 'Unhealthy']])]);
      case 'update-auto-scaling-group': { const [n] = need('auto-scaling-group-name'); if (n !== 'shop') er('ValidationError', 'AutoScalingGroup name not found - ' + n); const v = g('vpc-zone-identifier'); if (v) { const S = v.split(',').map(q => q.trim()); S.forEach(q => { if (!['subnet-a', 'subnet-b'].includes(q)) er('ValidationError', 'The subnet ID \'' + q + '\' does not exist. The private subnets are subnet-a and subnet-b'); }); Z.subnets = S; } return; }
      case 'describe-scaling-activities': return table(io, [['Time', 'Status', 'Description'], ['09:58', 'Failed', 'Launching a new EC2 instance in eu-central-1a. Status Reason: We currently do not have sufficient capacity in the Availability Zone you requested (eu-central-1a)'], ...(Z.subnets.includes('subnet-b') ? [['10:06', 'Successful', 'Launching a new EC2 instance: i-0b1 in eu-central-1b'], ['10:12', ok() ? 'Successful' : 'In progress', ok() ? 'i-0b1 passed the health check' : 'i-0b1 failed the ELB health check: the app could not download its settings from S3 (connection timed out)']] : [])]);
      case 'describe-route-tables': return table(io, [['RouteTableId', 'Subnet', 'Destination', 'Target'], ['rtb-priv-a', 'subnet-a', '0.0.0.0/0', Z.rt['rtb-priv-a']], ['rtb-priv-b', 'subnet-b', '0.0.0.0/0', Z.rt['rtb-priv-b']]]);
      case 'describe-nat-gateways': return table(io, [['NatGatewayId', 'Subnet', 'Zone', 'State'], ...Object.entries(Z.nat).map(([n, s]) => [n, s, R0 + s.slice(-1), n === 'nat-a' ? 'available (zone is down)' : 'available'])]);
      case 'create-nat-gateway': { const [s, al] = need('subnet-id', 'allocation-id'); if (!/^subnet-pub-[ab]$/.test(s)) er('InvalidSubnet', 'A NAT gateway belongs in a public subnet: subnet-pub-a or subnet-pub-b'); if (al !== 'eipalloc-0b') er('InvalidAllocationID.NotFound', 'The allocation ID \'' + al + '\' does not exist. A free Elastic IP: eipalloc-0b'); const id = 'nat-' + s.slice(-1); if (Z.nat[id]) er('NatGatewayAlreadyExists', id + ' exists'); Z.nat[id] = s; return say({ NatGateway: { NatGatewayId: id, SubnetId: s, State: 'pending' } }); }
      case 'replace-route': case 'create-route': { const [r, d] = need('route-table-id', 'destination-cidr-block'), n = g('nat-gateway-id') || er('MissingParameter', 'Give --nat-gateway-id'); if (!Z.rt[r]) er('InvalidRouteTableID.NotFound', 'The route table ' + r + ' does not exist'); if (d !== '0.0.0.0/0') er('InvalidParameterValue', 'Change the default route 0.0.0.0/0'); if (!Z.nat[n]) er('InvalidNatGatewayID.NotFound', 'The NAT gateway ' + n + ' does not exist'); Z.rt[r] = n; return; }
    }
    return NEXT;
  },
  stepfunctions({ c, g, need, file, say, io, G }) {
    const F = G.sf; if (!F) return NEXT; const def = v => { try { return JSON.parse(file(v)); } catch { er('InvalidDefinition', 'The definition is not valid JSON'); } }, chk = d => { if (!d.StartAt || !d.States || !d.States[d.StartAt]) er('InvalidDefinition', 'Invalid State Machine Definition: StartAt must name a state in States'); return d; };
    const sm = a => { const n = String(a || '').split(':').pop(); return F.sm[n] || er('StateMachineDoesNotExist', 'State Machine Does Not Exist: ' + a); };
    switch (c) {
      case 'create-state-machine': { const [n, d] = need('name', 'definition', 'role-arn'); if (F.sm[n]) er('StateMachineAlreadyExists', 'State machine already exists: ' + n); F.sm[n] = { n, d: chk(def(d)), runs: 0 }; return say({ stateMachineArn: SM(n), creationDate: '2026-12-22T10:00:00Z' }); }
      case 'update-state-machine': { const [a, d] = need('state-machine-arn', 'definition'); sm(a).d = chk(def(d)); return say({ updateDate: '2026-12-22T10:20:00Z' }); }
      case 'list-state-machines': return table(io, [['name', 'stateMachineArn'], ...Object.keys(F.sm).map(n => [n, SM(n)])]);
      case 'start-execution': { const [a] = need('state-machine-arn'), m = sm(a), n = g('name') || 'run-' + (++m.runs); if (F.ex.some(e => e.sm === m.n && e.name === n)) er('ExecutionAlreadyExists', 'Execution Already Exists: ' + EXA(m.n, n)); F.ex.push({ sm: m.n, ...runFlow(m.d, n) }); return say({ executionArn: EXA(m.n, n), startDate: '2026-12-22T10:05:00Z' }); }
      case 'list-executions': { const [a] = need('state-machine-arn'), m = sm(a); return table(io, [['name', 'status'], ...F.ex.filter(e => e.sm === m.n).map(e => [e.name, e.ok ? 'SUCCEEDED' : 'FAILED'])]); }
      case 'describe-execution': case 'get-execution-history': { const [a] = need('execution-arn'), p = a.split(':'), e = F.ex.find(z => z.sm === p[p.length - 2] && z.name === p[p.length - 1]) || er('ExecutionDoesNotExist', 'Execution Does Not Exist: ' + a); if (c === 'describe-execution') return say({ executionArn: a, status: e.ok ? 'SUCCEEDED' : 'FAILED', error: e.err || undefined, cause: e.err ? 'The bank did not answer within 10 seconds' : undefined }); return table(io, [['#', 'Type', 'Detail'], ...e.ev.map((q, i) => [i + 1, q[0], q[1]])]); }
    }
    return NEXT;
  },
  events({ c, g, f, need, say, io, G }) {
    const F = G.sf; if (!F) return NEXT;
    switch (c) {
      case 'put-rule': { const [n] = need('name'), x = g('schedule-expression'), p = g('event-pattern'); if (!x && !p) er('ValidationException', 'Give --schedule-expression or --event-pattern'); if (x) { const m = /^cron\((.+)\)$/.exec(x) || /^rate\((\d+ (minute|minutes|hour|hours|day|days))\)$/.exec(x); if (!m) er('ValidationException', 'Parameter ScheduleExpression is not valid. Use cron(...) or rate(...)'); if (/^cron/.test(x) && m[1].trim().split(/\s+/).length !== 6) er('ValidationException', 'An EventBridge cron has 6 fields: minutes hours day-of-month month day-of-week year, for example cron(0 2 * * ? *)'); if (/^cron/.test(x)) { const q = m[1].trim().split(/\s+/); if (q[2] !== '?' && q[4] !== '?') er('ValidationException', 'Parameter ScheduleExpression is not valid: day-of-month or day-of-week must be ?'); } } F.rules[n] = { x: x || p, t: [] }; return say({ RuleArn: 'arn:aws:events:' + R0 + ':' + ACC + ':rule/' + n }); }
      case 'put-targets': { const [n] = need('rule', 'targets'), r = F.rules[n] || er('ResourceNotFoundException', 'Rule ' + n + ' does not exist'); (f.targets || []).forEach(t => { const o = kv(t); if (!o.Id || !o.Arn) er('ValidationException', 'A target needs Id and Arn'); if (/states/.test(o.Arn) && !o.RoleArn) er('ValidationException', 'RoleArn is required for target arn ' + o.Arn); if (/states/.test(o.Arn) && !F.sm[o.Arn.split(':').pop()]) er('ValidationException', 'The state machine ' + o.Arn + ' does not exist'); r.t.push(o); }); return say({ FailedEntryCount: 0, FailedEntries: [] }); }
      case 'list-rules': return table(io, [['Name', 'Schedule'], ...Object.entries(F.rules).map(([n, r]) => [n, r.x])]);
      case 'list-targets-by-rule': { const [n] = need('rule'), r = F.rules[n] || er('ResourceNotFoundException', 'Rule ' + n + ' does not exist'); return table(io, [['Id', 'Arn'], ...r.t.map(t => [t.Id, t.Arn])]); }
    }
    return NEXT;
  },
  ecr({ c, g, need, has, js, say, io, G }) {
    const E = G.ecr; if (!E) return NEXT; const repo = n => E.repos[n] || er('RepositoryNotFoundException', "The repository with name '" + n + "' does not exist in the registry with id '" + ACC + "'");
    switch (c) {
      case 'create-repository': { const [n] = need('repository-name'); if (E.repos[n]) er('RepositoryAlreadyExistsException', 'The repository with name \'' + n + '\' already exists'); E.repos[n] = { n, scan: /scanOnPush=true/.test(g('image-scanning-configuration') || ''), immutable: g('image-tag-mutability') === 'IMMUTABLE', images: {}, life: null }; return say({ repository: { repositoryName: n, repositoryUri: ECR + '/' + n, imageTagMutability: E.repos[n].immutable ? 'IMMUTABLE' : 'MUTABLE', imageScanningConfiguration: { scanOnPush: E.repos[n].scan } } }); }
      case 'describe-repositories': return table(io, [['repositoryName', 'repositoryUri', 'tags'], ...Object.values(E.repos).map(r => [r.n, ECR + '/' + r.n, r.immutable ? 'IMMUTABLE' : 'MUTABLE'])]);
      case 'get-login-password': return io.ln(TOKEN);
      case 'list-images': { const r = repo(need('repository-name')[0]); return say({ imageIds: Object.keys(r.images).map(t => ({ imageTag: t, imageDigest: 'sha256:' + r.images[t].d })) }); }
      case 'describe-image-scan-findings': { const [n] = need('repository-name', 'image-id'), r = repo(n), t = (/imageTag=([\w.-]+)/.exec(g('image-id')) || [])[1], im = r.images[t] || er('ImageNotFoundException', 'The image with imageId {imageTag:' + t + '} does not exist'); if (!r.scan) er('ScanNotFoundException', 'Image scan does not exist. Turn on scanOnPush or run start-image-scan'); return say({ imageScanStatus: { status: 'COMPLETE' }, imageScanFindings: { findingSeverityCounts: { CRITICAL: 1, HIGH: 3, MEDIUM: 7 }, findings: [{ name: 'CVE-2024-5535', severity: 'CRITICAL', description: 'openssl 3.0.11 in the base image debian:11 lets an attacker read memory', attributes: [{ key: 'package_name', value: 'openssl' }, { key: 'package_version', value: '3.0.11' }] }] } }); }
      case 'put-lifecycle-policy': { const [n, t] = need('repository-name', 'lifecycle-policy-text'), j = js(t); if (!Array.isArray(j.rules) || !j.rules.length) er('InvalidParameterException', 'The policy needs a list called rules'); repo(n).life = j; return say({ repositoryName: n, lifecyclePolicyText: JSON.stringify(j) }); }
      case 'get-lifecycle-policy': { const r = repo(need('repository-name')[0]); return say({ lifecyclePolicyText: r.life ? JSON.stringify(r.life) : er('LifecyclePolicyNotFoundException', 'Lifecycle policy does not exist') }); }
    }
    return NEXT;
  },
  logs({ c, g, need, say, io, G }) {
    const Q = G.li; if (!Q) return NEXT;
    switch (c) {
      case 'start-query': { const [lg, , , q] = need('log-group-name', 'start-time', 'end-time', 'query-string'); if (lg !== '/shop/app') er('ResourceNotFoundException', 'Log group ' + lg + ' does not exist. There is: /shop/app'); let res; try { res = insights(Q.rows, q); } catch (e) { er('MalformedQueryException', String(e).replace(/^MalformedQueryException: /, '')); } const id = 'q-' + (Object.keys(Q.q).length + 1); Q.q[id] = res; return say({ queryId: id }); }
      case 'get-query-results': { const [id] = need('query-id'), r = Q.q[id] || er('ResourceNotFoundException', 'Query ' + id + ' does not exist'); io.ln('Status: Complete'); return table(io, r.map(row => row.map(x => x ?? '-'))); }
      case 'put-metric-filter': { const [lg, n, p, t] = need('log-group-name', 'filter-name', 'filter-pattern', 'metric-transformations'); void lg; const o = kv(t); if (!o.metricName || !o.metricNamespace || o.metricValue == null) er('InvalidParameterException', 'metric-transformations needs metricName, metricNamespace and metricValue'); if (!/level|ERROR/.test(p)) er('InvalidParameterException', 'This pattern matches nothing useful. Try \'{ $.level = "ERROR" }\''); Q.filters[n] = { p, m: o.metricName, ns: o.metricNamespace }; return; }
      case 'describe-metric-filters': return table(io, [['filterName', 'pattern', 'metric'], ...Object.entries(Q.filters).map(([n, q]) => [n, q.p, q.ns + '/' + q.m])]);
    }
    return NEXT;
  },
  cloudwatch({ c, g, f, need, say, io, G }) {
    const Q = G.li || G.acm; if (!Q) return NEXT; Q.alarms = Q.alarms || {};
    switch (c) {
      case 'put-metric-alarm': { const [n, ns, m, , , th, op] = need('alarm-name', 'namespace', 'metric-name', 'statistic', 'period', 'threshold', 'comparison-operator', 'evaluation-periods'); if (G.li && !Object.values(G.li.filters).some(q => q.m === m && q.ns === ns)) er('ValidationError', 'No metric ' + ns + '/' + m + ' exists. It is created by the metric filter: use its metricNamespace and metricName'); if (G.acm && !(ns === 'AWS/CertificateManager' && m === 'DaysToExpiry')) er('ValidationError', 'ACM sends the metric AWS/CertificateManager DaysToExpiry'); Q.alarms[n] = { ns, m, th: +th, op, stat: g('statistic'), act: f['alarm-actions'] || [] }; return; }
      case 'describe-alarms': { const A = Object.entries(Q.alarms).filter(([n]) => !f['alarm-names'] || f['alarm-names'].includes(n)); return table(io, [['AlarmName', 'Metric', 'Threshold', 'State'], ...A.map(([n, q]) => [n, q.ns + '/' + q.m, q.op + ' ' + q.th, G.li ? (/Greater/.test(q.op) && worst(G.li.rows) > q.th ? 'ALARM' : 'OK') : 'OK'])]); }
    }
    return NEXT;
  },
  xray({ c, g, need, say, io, G, f }) {
    const R = G.xr; if (!R) return NEXT; const fast = /bank-eu/.test((this.cloud.X.par['/payments/bank-url'] || {}).v || ''), b = fast ? 90 : 2310, T = '1-6767a1b2-0f9e8d7c6b5a4f3e2d1c0b9a';
    switch (c) {
      case 'get-service-graph': need('start-time', 'end-time'); return table(io, [['Service', 'Type', 'Avg response', 'Errors', 'Calls'], ['shop-frontend', 'ECS', (b + 300) + ' ms', '0.4%', 1840], ['orders', 'ECS', (b + 240) + ' ms', '0.4%', 1840], ['payments', 'Lambda', (b + 120) + ' ms', fast ? '0.0%' : '2.1%', 610], [fast ? 'api.bank-eu.example.com' : 'api.bank-us.example.com', 'remote', b + ' ms', fast ? '0.0%' : '2.1%', 610], ['orders-db', 'RDS', '8 ms', '0.0%', 5520]]);
      case 'get-trace-summaries': { need('start-time', 'end-time'); const fe = g('filter-expression') || '', m = /responsetime\s*>\s*([\d.]+)/i.exec(fe), lim = m ? +m[1] * 1000 : 0; return say({ TraceSummaries: (b + 300 > lim ? [{ Id: T, Duration: (b + 300) / 1000, Http: { HttpURL: 'https://shop.iceberg.shop/checkout', HttpStatus: 200 } }] : []), TracesProcessedCount: 1840 }); }
      case 'batch-get-traces': { const ids = f['trace-ids'] || []; if (!ids.includes(T)) er('InvalidRequestException', 'Unknown trace id. Copy it from get-trace-summaries'); io.ln('Trace ' + T); [['shop-frontend', 'GET /checkout', b + 300, 0], ['orders', 'POST /orders', b + 240, 1], ['orders-db', 'INSERT orders', 8, 2], ['payments', 'Invoke', b + 120, 2], [fast ? 'api.bank-eu.example.com' : 'api.bank-us.example.com', 'POST /charge (region ' + (fast ? 'eu-central-1' : 'us-east-1') + ')', b, 3]].forEach(([s, w, ms, d]) => io.ln('  '.repeat(d) + s.padEnd(26 - 2 * d) + String(ms).padStart(6) + ' ms   ' + w)); return; }
    }
    return NEXT;
  },
  acm({ c, need, say, io, G }) {
    const A = G.acm; if (!A) return NEXT; const has = () => this.cloud.X.recs.some(r => r.t === 'CNAME' && r.n === A.rec.n && r.v.replace(/\.$/, '') === A.rec.v);
    switch (c) {
      case 'list-certificates': return table(io, [['CertificateArn', 'DomainName', 'Status', 'NotAfter'], [CERT, 'shop.iceberg.shop', 'ISSUED', has() ? '2027-11-25' : '2026-12-25']]);
      case 'describe-certificate': { const [a] = need('certificate-arn'); if (a !== CERT) er('ResourceNotFoundException', 'Could not find certificate ' + a); const ok = has(); if (ok) A.renewed = true; return say({ Certificate: { CertificateArn: CERT, DomainName: 'shop.iceberg.shop', Status: 'ISSUED', NotAfter: ok ? '2027-11-25T23:59:59Z' : '2026-12-25T23:59:59Z', InUseBy: [ALB], RenewalEligibility: 'ELIGIBLE', RenewalSummary: { RenewalStatus: ok ? 'SUCCESS' : 'FAILED', RenewalStatusReason: ok ? undefined : 'The DNS validation record could not be found', DomainValidationOptions: [{ DomainName: 'shop.iceberg.shop', ValidationMethod: 'DNS', ValidationStatus: ok ? 'SUCCESS' : 'FAILED', ResourceRecord: { Name: A.rec.n + '.', Type: 'CNAME', Value: A.rec.v + '.' } }] } } }); }
    }
    return NEXT;
  }
};
const worst = rows => { const b = {}; rows.filter(r => r.level === 'ERROR').forEach(r => { const m = +r['@timestamp'].slice(14, 16), k = r['@timestamp'].slice(11, 14) + (m - m % 5); b[k] = (b[k] || 0) + 1; }); return Math.max(0, ...Object.values(b)); };
/* can a packet go from one VPC to another and back? */
const reach = (T, s, d) => {
  const vs = T.inst[s], vd = T.inst[d], ipd = T.ips[d], ips = T.ips[s];
  const hop = (a, b, ip) => { const r = route(T.rt[a], ip); if (!r) return { code: 'NO_ROUTE', why: 'No route to ' + ip + ' in the route table of ' + a + ' (' + Object.keys(T.rtb).find(k => T.rtb[k] === a) + ')' }; const t = r[1]; if (/^pcx-/.test(t)) { const p = T.peer[t]; return p && p.includes(a) && p.includes(b) ? null : { code: 'NOT_TRANSITIVE', why: 'Route ' + r[0] + ' uses peering ' + t + ', which connects ' + (p || []).join(' and ') + ' only. Peering is not transitive' }; } if (/^tgw-/.test(t)) { if (!T.att[a]) return { code: 'NO_ATTACHMENT', why: a + ' is not attached to ' + t }; if (!T.att[b]) return { code: 'NO_ATTACHMENT', why: b + ' is not attached to ' + t + ', so the transit gateway has no route to ' + ip }; return null; } return { code: 'BAD_TARGET', why: 'Route ' + r[0] + ' goes to ' + t }; };
  const go = hop(vs, vd, ipd); if (go) return { ok: false, ...go }; const back = hop(vd, vs, ips); if (back) return { ok: false, code: back.code, why: 'The way back fails: ' + back.why }; return { ok: true };
};

/* EFS mount, ECR login and push */
wrap('mount', function (a, io, o) {
  const G = this.cloud && this.cloud.X && this.cloud.X.g, E = G && G.efs, src = a.find(x => /fs-\w+/.test(x)); if (!E || !src) return o.call(this, a, io);
  this.needRoot('only root can do that'); const dir = a[a.indexOf(src) + 1]; if (!dir) throw 'mount: give a folder, for example /mnt/shared';
  if (!/fs-0shop/.test(src) || !E.fs) { io.e('mount.nfs4: Failed to resolve server ' + src.split(':')[0] + ': Name or service not known\n'); return 32; }
  if (!E.mt['subnet-a']) { io.e('Failed to resolve "fs-0shop.efs.eu-central-1.amazonaws.com" - check that your file system ID is correct, and ensure that the VPC has an EFS mount target for this file system ID.\n'); return 32; }
  if (!E.rules.some(r => r[0] === 2049 && /sg-web|10\.0\.0\.0/.test(r[1]))) { io.e('mount.nfs4: Connection timed out\n'); return 32; }
  if (!this.node(dir)) C.mkdir.call(this, ['-p', dir]); E.on = dir; const n = this.node(dir); Object.entries(E.files).forEach(([k, v]) => { n.c[k] = L.F(v, { o: 'root', g: 'root' }); }); this.disks.push({ name: 'efs', dev: 'fs-0shop.efs.' + R0 + '.amazonaws.com:/', size: 8e15, mount: dir, fs: 'nfs4' });
});
wrap('docker', function (a, io, o) {
  const G = this.cloud && this.cloud.X && this.cloud.X.g, E = G && G.ecr; if (!E) return o.call(this, a, io);
  if (a[0] === 'login') { const host = a.filter((x, i) => x[0] !== '-' && !/^(-u|--username|-p|--password)$/.test(a[i - 1] || '')).slice(1)[0], u = a[a.indexOf('--username') + 1] || a[a.indexOf('-u') + 1]; if (host !== ECR) throw 'Error response from daemon: Get "https://' + (host || '') + '/v2/": no such host. The registry is ' + ECR; const pw = a.includes('--password-stdin') ? (io.in.s || '').trim() : a[a.indexOf('-p') + 1]; if (u !== 'AWS' || pw !== TOKEN) throw 'Error response from daemon: login attempted with an unsupported provider or wrong password. Use: aws ecr get-login-password | docker login --username AWS --password-stdin ' + ECR; E.logged = true; io.ln('Login Succeeded'); return; }
  if (a[0] === 'push' && (a[1] || '').startsWith(ECR + '/')) { if (!E.logged) throw 'no basic auth credentials'; const [nm, t = 'latest'] = a[1].slice(ECR.length + 1).split(':'), r = E.repos[nm]; if (!r) throw "name unknown: The repository with name '" + nm + "' does not exist in the registry with id '" + ACC + "'"; if (r.images[t] && r.immutable) throw "tag invalid: The image tag '" + t + "' already exists in the '" + nm + "' repository and cannot be overwritten because the repository is immutable."; const c = o.call(this, a, io); r.images[t] = { d: Math.random().toString(16).slice(2, 14) }; return c; }
  return o.call(this, a, io);
});

/* what the account view shows for this file */
const old = L.awsxSec, O = Object.entries;
const V = {
  kms: g => [['KMS keys', ['Key', 'Alias', 'State', 'Yearly rotation'], O(g.kms.keys).map(([i, k]) => [i, O(g.kms.alias).filter(([, v]) => v === i).map(([a]) => a).join(', ') || '-', k.st, k.rot ? 'yes' : 'no'])], ['Default encryption of buckets', ['Bucket', 'Encryption'], O(g.kms.enc).map(([b, j]) => [b, ((j.Rules || [])[0] || {}).ApplyServerSideEncryptionByDefault.SSEAlgorithm + ' ' + (((j.Rules || [])[0] || {}).ApplyServerSideEncryptionByDefault.KMSMasterKeyID || '')])]],
  ct: g => [['Trails', ['Trail', 'All regions', 'Logging'], O(g.ct.trails).map(([n, t]) => [n, t.multi ? 'yes' : 'no', t.on ? 'yes' : 'no'])], ['Config rules', ['Rule', 'Checks'], O(g.ct.rules).map(([n, r]) => [n, r.src])], ['Buckets', ['Bucket', 'Public policy', 'Public access blocked'], O(g.ct.pub).map(([b, p]) => [b, p ? 'yes' : 'no', g.ct.pab[b] ? 'yes' : 'no'])]],
  gd: g => [['Findings', ['Finding', 'Severity', 'Instance', 'State'], g.gd.f.map(q => [q.type, q.sev, q.inst, g.gd.arch.includes(q.id) ? 'archived' : 'active'])], ['Instances', ['Instance', 'Security groups'], O(g.gd.inst).map(([i, q]) => [i, q.sg.join(', ')])], ['Snapshots', ['Snapshot', 'Disk'], g.gd.snaps.map(q => [q.id, q.v])]],
  waf: g => [['Web ACLs', ['Name', 'Rules', 'Protects'], O(g.waf.acls).map(([n, q]) => [n, q.rules.map(r => r.Name).join(', '), g.waf.assoc === n ? 'shop-lb' : 'nothing yet'])]],
  lb: g => [['Listener rules of shop-lb', ['Priority', 'Condition', 'Forward to'], [...g.lb.rules.map(r => [r.p, r.field + ' ' + r.val, r.tg]), ['default', '-', 'web']]], ['Target groups', ['Group', 'Port', 'Health check', 'Targets'], O(g.lb.tg).map(([n, t]) => [n, t.po, t.hc, t.t.join(', ') || '-'])], ['Network load balancers', ['Name', 'Subnets'], g.lb.nlb.map(n => [n.name, n.subnets.join(', ')])]],
  tg: g => [['Route tables', ['VPC', 'To', 'Through'], O(g.tg.rt).flatMap(([v, R]) => R.map(r => [g.tg.names[v], r[0], r[1]]))], ['Transit gateway ' + (g.tg.gw || '(none yet)'), ['Attached VPC'], O(g.tg.att).map(([v]) => [g.tg.names[v]])]],
  vpn: g => [['Office connection', ['Part', 'State'], [['Customer gateway (office router)', g.vpn.cgw || 'missing'], ['Virtual private gateway', g.vpn.vgw ? g.vpn.vgw + (g.vpn.att ? ', attached' : ', not attached') : 'missing'], ['VPN connection', g.vpn.conn ? g.vpn.conn.id : 'missing'], ['Route to 192.168.0.0/16', g.vpn.routes.length ? 'yes' : 'no'], ['Routes in rtb-private', g.vpn.prop ? 'propagated' : 'no']]]],
  rds: g => [['Databases', ['Name', 'Zone', 'Multi-AZ', 'Copy of'], O(g.rds.dbs).map(([n, d]) => [n, d.az, d.multi ? 'yes' : 'no', d.src || '-'])]],
  ec: g => [['Caches', ['Group', 'Nodes', 'Failover'], O(g.ec.groups).map(([n, q]) => [n, q.k, q.fo ? 'yes' : 'no'])]],
  s3x: g => [['Buckets', ['Bucket', 'Versioning', 'Object Lock'], g.s3x.bk.map(b => [b, g.s3x.ver[b] || 'off', g.s3x.lock[b] ? g.s3x.lock[b].mode + ', ' + g.s3x.lock[b].days + ' days' : 'no'])], ['Replication', ['From', 'To'], g.s3x.repl ? [[g.s3x.repl.from, g.s3x.repl.to]] : []]],
  efs: g => [['File system', ['Id', 'Mount targets', 'Port 2049 open from', 'Mounted at'], [[g.efs.fs ? 'fs-0shop' : 'none yet', O(g.efs.mt).map(([s]) => s).join(', ') || '-', g.efs.rules.filter(r => r[0] === 2049).map(r => r[1]).join(', ') || 'nobody', g.efs.on || '-']]]],
  kin: g => [['Streams', ['Stream', 'Shards', 'Records', 'Last batch refused'], O(g.kin.streams).map(([n, s]) => [n, s.sh, s.recs.length, g.kin.last || 0])]],
  bk: g => [['Vaults', ['Vault', 'Locked'], O(g.bk.vaults).map(([n, v]) => [n, v.lock ? 'min ' + v.lock + ' days' : 'no'])], ['Resources', ['Resource', 'Tags', 'Covered by the plan'], g.bk.res.map(r => [r.id, O(r.tags).map(([k, v]) => k + '=' + v).join(', ') || '-', g.bk.sel && r.tags[g.bk.sel.k] === g.bk.sel.v ? 'yes' : 'no'])]],
  dr: g => [['Two regions', ['Part', 'Frankfurt (primary)', 'Ireland (standby)'], [['Load balancer', 'down', 'ready'], ['Servers', 'none healthy', String(g.dr.n)], ['Database', 'unreachable', g.dr.promoted ? 'read and write' : 'read only copy'], ['DNS', g.dr.fo ? 'primary, checked by ' + g.dr.fo[0].hc : 'only this', g.dr.fo ? 'secondary' : '-']]]],
  spot: g => [['Group batch', ['Instance', 'Type', 'Lifecycle'], g.spot.asg ? g.spot.asg.inst.map(q => [q.id, q.ty, q.life]) : []]],
  sf: g => [['State machines', ['Name', 'States'], O(g.sf.sm).map(([n, m]) => [n, Object.keys(m.d.States || {}).map(k => k + ((m.d.States[k].Retry || []).length ? ' (retry)' : '')).join(' > ')])], ['Executions', ['Name', 'Status'], g.sf.ex.map(e => [e.name, e.ok ? 'SUCCEEDED' : 'FAILED'])], ['Schedules', ['Rule', 'When', 'Starts'], O(g.sf.rules).map(([n, r]) => [n, r.x, r.t.map(t => t.Arn.split(':').pop()).join(', ') || 'nothing yet'])]],
  ecr: g => [['Repositories', ['Repository', 'Tags', 'Scan on push', 'Images', 'Cleanup rule'], O(g.ecr.repos).map(([n, r]) => [n, r.immutable ? 'IMMUTABLE' : 'MUTABLE', r.scan ? 'yes' : 'no', Object.keys(r.images).join(', ') || '-', r.life ? 'yes' : 'no'])]],
  li: g => [['Metric filters', ['Filter', 'Metric'], O(g.li.filters).map(([n, q]) => [n, q.ns + '/' + q.m])], ['Alarms', ['Alarm', 'When'], O(g.li.alarms || {}).map(([n, q]) => [n, q.m + ' ' + q.op + ' ' + q.th])]],
  xr: () => [], acm: g => [['Certificate shop.iceberg.shop', ['Renewal', 'Valid until'], [[g.acm.renewed ? 'SUCCESS' : 'FAILED', g.acm.renewed ? '2027-11-25' : '2026-12-25']]], ['Alarms', ['Alarm', 'Metric'], O(g.acm.alarms || {}).map(([n, q]) => [n, q.m + ' ' + q.op + ' ' + q.th])]],
  az: g => [['Group shop', ['Subnets'], [[g.az.subnets.join(', ')]]], ['Private routes', ['Table', 'Internet through'], O(g.az.rt).map(([r, n]) => [r, n + (n === 'nat-a' ? ' (zone a is down)' : '')])], ['NAT gateways', ['Gateway', 'Subnet'], O(g.az.nat).map(([n, s]) => [n, s])]]
};
L.awsxSec = s => { const X = s.cloud.X, mine = X.show.filter(k => k.startsWith('x:')), rest = X.show.filter(k => !k.startsWith('x:')); if (!mine.length) return old(s); X.show = rest; let A; try { A = rest.length ? old(s) : []; } finally { X.show = [...rest, ...mine]; } return [...A, ...mine.flatMap(k => (V[k.slice(2)] || (() => []))(X.g || {}))]; };
})(typeof window !== 'undefined' ? window : globalThis);
