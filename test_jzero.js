// Regression harness: compare jZero() from chladni.js against reference zeros.
const fs = require('fs');
const src = fs.readFileSync('chladni.js', 'utf8');
// extract besselJ and jZero function bodies
function grab(name) {
  const i = src.indexOf(`function ${name}(`);
  let depth = 0, j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === '{') depth++;
    else if (src[k] === '}') { depth--; if (depth === 0) return src.slice(i, k + 1); }
  }
}
const besselJ = eval('(' + grab('besselJ').replace('function besselJ', 'function') + ')');
const jZero = eval('(' + grab('jZero').replace('function jZero', 'function') + ')');
const ref = JSON.parse(fs.readFileSync('/home/agentuser/jzeros_ref.json', 'utf8'));
let fails = 0, total = 0;
for (const [mStr, zeros] of Object.entries(ref)) {
  const m = +mStr;
  // UI only uses n=0..10 but circular presets use n=0 with jZero(m,n): n index k
  for (let k = 0; k <= 10; k++) {
    if (k >= zeros.length) break;
    total++;
    const got = jZero(m, k);
    const want = zeros[k];
    if (Math.abs(got - want) > 0.05 * want) {
      fails++;
      console.log(`FAIL jZero(${m},${k}) = ${got.toFixed(3)}, want ${want.toFixed(3)}`);
    }
  }
}
console.log(`${total - fails}/${total} passed`);
process.exit(fails ? 1 : 0);
