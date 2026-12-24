// Puts a short content hash behind every script and style in index.html (app.js?v=1a2b3c), so a browser
// never mixes old and new files. Run `node tools/stamp.js` after an edit; test.js fails if you forget.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), F = path.join(R, 'index.html');
const stamped = () => fs.readFileSync(F, 'utf8').replace(/((?:src|href)=")([\w-]+\.(?:js|css))(?:\?v=\w+)?"/g, (m, a, f) => `${a}${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(path.join(R, f))).digest('hex').slice(0, 8)}"`);
module.exports = { stamped };
if (require.main === module) { fs.writeFileSync(F, stamped()); console.log('index.html stamped'); }
