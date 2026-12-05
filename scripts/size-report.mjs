// Prints the size of the built web app and fails if it grows past the budget.
// The APK adds the Capacitor/WebView shell (a few MB) on top of this.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
const BUDGET_GZIP_KB = 700;

let raw = 0;
let gz = 0;
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const buf = readFileSync(p);
      raw += buf.length;
      gz += gzipSync(buf).length;
    }
  }
};
walk(DIST);
const kb = (n) => (n / 1024).toFixed(1);
console.log(`dist: ${kb(raw)} KB raw, ${kb(gz)} KB gzip (budget ${BUDGET_GZIP_KB} KB gzip)`);
if (gz / 1024 > BUDGET_GZIP_KB) {
  console.error('ERROR: web bundle over budget');
  process.exit(1);
}
