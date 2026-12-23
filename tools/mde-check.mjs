// Checks the minimum detectable effect maths in public/assets/js/mde.js against fixed test vectors.
// Run: node tools/mde-check.mjs (exits 1 on any failure).
import { zInv, sampleSize, mde, perVariantWeekly } from '../public/assets/js/mde.js';

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) fail++; };
const O = { confidence: 0.95, power: 0.8, variants: 2, sides: 2 };

for (const [p, z] of [[0.95, 1.6449], [0.975, 1.96], [0.995, 2.5758], [0.8, 0.8416], [0.9, 1.2816]]) {
  const v = zInv(p);
  ok(Math.abs(v - z) < 5e-5, `z(${p}) = ${v.toFixed(4)}, expected ${z.toFixed(4)}`);
}
{ const v = zInv(1 - 0.05 / 4); ok(Math.abs(v - 2.2414) < 5e-4, `z(1 - 0.05/4) = ${v.toFixed(4)}, expected 2.2414 to 3 decimals`); }

for (const [b, l, want] of [[0.05, 0.1, 31234], [0.02, 0.2, 21109], [0.03, 0.1, 53211], [0.1, 0.1, 14751]]) {
  const n = sampleSize(b, l, O);
  ok(Math.abs(n - want) <= 1, `baseline ${b * 100}%, lift ${l * 100}%: ${n.toLocaleString('en-GB')} per variant, expected ${want.toLocaleString('en-GB')}`);
}

for (const [weekly, b, wants] of [[1000, 0.02, [166, 108, 72, 49]], [5000, 0.03, [50, 34, 24, 17]], [20000, 0.025, [26, 18, 13, 9]]]) {
  [1, 2, 4, 8].forEach((w, i) => {
    const n = perVariantWeekly(weekly, 2) * w, m = mde(b, n, O) * 100;
    ok(Math.abs(m - wants[i]) <= 1, `${weekly.toLocaleString('en-GB')} a week at ${b * 100}%, ${w} week${w > 1 ? 's' : ''}: MDE ${m.toFixed(1)}%, expected ${wants[i]}%`);
  });
}

// round trip: the MDE for the sample size of a lift gives that lift back
{ const n = sampleSize(0.04, 0.15, O), m = mde(0.04, n, O); ok(Math.abs(m - 0.15) < 0.001, `round trip at 4% and 15%: ${(m * 100).toFixed(2)}%`); }

console.log(fail ? `\n${fail} check(s) failed` : '\nAll checks passed');
process.exit(fail ? 1 : 0);
