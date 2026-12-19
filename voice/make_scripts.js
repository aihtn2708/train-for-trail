// node voice/make_scripts.js  -> voice/scripts.json (spoken text for every clip)
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = p => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8');
vm.runInThisContext(src('content.js') + src('voice.js') + ';globalThis.EX=EX;globalThis.exScript=exScript;globalThis.CUES=CUES;');
const out = {};
for (const l of ['vi', 'en']) { for (const x of EX) out[`${l}/${x.id}`] = exScript(x, l); }
fs.writeFileSync(path.join(__dirname, 'scripts.json'), JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'clips');
