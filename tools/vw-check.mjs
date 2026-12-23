// Checks the Van Westendorp maths and parsing in public/assets/js/vw.js against fixed test vectors.
// Vectors come from the r13 tools research (reference code run on 23 December 2026).
// Run: node tools/vw-check.mjs (exits 1 on any failure).
import { readData, analyse, crossing, toNumber, guessColumns, detectDelimiter, sharesAt, table, ticks, SAMPLE_CSV, r2 } from '../public/assets/js/vw.js';

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) fail++; };
const near = (a, b, tol) => a != null && Math.abs(a - b) <= tol;
const pts = (res) => Object.fromEntries(Object.entries(res.points).map(([k, v]) => [k, v ? r2(v.price) : null]));

// 1. Hand-checkable example: four respondents
const tiny = [[5, 10, 15, 20], [10, 15, 20, 25], [15, 20, 25, 30], [20, 25, 30, 35]];
{
  const B = pts(analyse(tiny, { convention: 'B' }));
  for (const [k, want] of [['PMC', 15], ['OPP', 20], ['IPP', 20], ['PME', 25]]) ok(near(B[k], want, 0.02), `tiny, not cheap/not expensive: ${k} ${B[k]}, expected ${want} (within one grid step)`);
  const A = pts(analyse(tiny, { convention: 'A' }));
  for (const [k, want] of [['PMC', 17.5], ['OPP', 20], ['IPP', 20], ['PME', 22.5]]) ok(near(A[k], want, 0.5), `tiny, cheap/expensive: ${k} ${A[k]}, expected about ${want}`);
}

// 2. Illustrative 200-row sample, including two invalid rows
{
  const d = readData(SAMPLE_CSV);
  ok(d.header !== null, 'sample: header row detected');
  ok(d.valid.length === 200 && d.excluded === 2 && d.notNumeric === 1 && d.outOfOrder === 1, `sample: ${d.valid.length} valid, ${d.notNumeric} not numeric, ${d.outOfOrder} out of order (expected 200, 1, 1)`);
  const want = { A: { PMC: 21.97, OPP: 25.01, IPP: 28.48, PME: 31.96 }, B: { PMC: 19.02, OPP: 25.01, IPP: 28.48, PME: 41.05 } };
  for (const c of ['A', 'B']) {
    const res = analyse(d.valid, { convention: c }), got = pts(res);
    for (const k of Object.keys(want[c])) ok(near(got[k], want[c][k], 0.011), `sample ${c}: ${k} ${got[k]}, expected ${want[c][k]}`);
    ok(res.range && res.range.ok, `sample ${c}: acceptable range ${r2(res.range.low)} to ${r2(res.range.high)}`);
    // at the optimal price point the too cheap and too expensive shares are equal
    const s = res.points.OPP.share, te = res.shares.te, grid = res.grid;
    const i = grid.findIndex((p) => p >= res.points.OPP.price);
    ok(Math.abs(te[i] - s) < 0.03, `sample ${c}: too expensive share at OPP ${te[i].toFixed(3)} matches too cheap share ${s.toFixed(3)}`);
  }
  // the curves are monotone
  const res = analyse(d.valid);
  const mono = (a, dir) => a.every((v, i) => i === 0 || (dir > 0 ? v >= a[i - 1] : v <= a[i - 1]));
  ok(mono(res.shares.tc, -1) && mono(res.shares.ch, -1) && mono(res.shares.ex, 1) && mono(res.shares.te, 1), 'sample: too cheap and cheap fall, expensive and too expensive rise');
  ok(res.grid.length === 1001 && res.grid[0] === res.lo && Math.abs(res.grid[1000] - res.hi) < 1e-9, 'sample: grid has 1,001 prices from the lowest to the highest answer');
  const t = table(res);
  ok(t.length === 20 && r2(t[0].price) === r2(res.lo) && r2(t[19].price) === r2(res.hi), 'sample: table has 20 evenly spaced prices');
  const at = sharesAt(res, 25);
  ok(at.tc >= 0 && at.tc <= 1 && at.te >= 0 && at.te <= 1, `sample: shares at 25 are too cheap ${(at.tc * 100).toFixed(1)}%, too expensive ${(at.te * 100).toFixed(1)}%`);
}

// 3. Cleaning
{
  const d = readData('30,20,40,50\n,1,2,3\n10,20,30,40');
  ok(d.valid.length === 1 && d.outOfOrder === 1 && d.notNumeric === 1, 'cleaning: out-of-order and missing rows are excluded and counted');
  const e = readData('a,b,c,d\n10,20,30,40\n10,20,abc,40\n10,20,30');
  ok(e.header && e.valid.length === 1 && e.notNumeric === 2, 'cleaning: text and short rows count as not numeric');
}

// 4. Parsing
{
  ok(detectDelimiter('1\t2\t3\t4') === '\t' && detectDelimiter('1;2;3;4') === ';' && detectDelimiter('1,2,3,4') === ',', 'delimiters: tab, semicolon, comma');
  const cases = [['£1,200', 1200], ['$19.99', 19.99], ['AED 45', 45], ['45 SAR', 45], ['12,50', 12.5], ['1.234,56', 1234.56], ['1,234.56', 1234.56], ['€ 9', 9], ['1 000', 1000], ['0', 0], ['-5', NaN], ['', NaN], ['abc', NaN], ['12abc', NaN]];
  for (const [s, want] of cases) { const v = toNumber(s); ok(Number.isNaN(want) ? Number.isNaN(v) : v === want, `toNumber(${JSON.stringify(s)}) = ${v}`); }
  const semi = readData('too cheap;cheap;expensive;too expensive\n5,50;10;15;20\n"6";11;16;21');
  ok(semi.valid.length === 2 && semi.valid[0][0] === 5.5, 'semicolon file with decimal commas and quoted cells');
  const quoted = readData('"1,000","1,500","2,000","2,500"');
  ok(quoted.valid.length === 1 && quoted.valid[0][3] === 2500, 'comma file with quoted thousands');
  const extra = readData('id,too_cheap,cheap,expensive,too_expensive,age\n1,5,10,15,20,34');
  ok(extra.width === 6 && extra.cols.join() === '1,2,3,4' && extra.valid.length === 1 && extra.valid[0][0] === 5, 'extra columns: mapped from the header names');
  ok(guessColumns(['Respondent', 'Too expensive', 'Expensive', 'Cheap', 'Too cheap']).join() === '4,3,2,1', 'columns: reordered header is mapped by name');
  ok(guessColumns(['q1', 'q2', 'q3', 'q4']).join() === '0,1,2,3', 'columns: unknown names fall back to the first four');
  const manual = readData('1,5,10,15,20', [1, 2, 3, 4]);
  ok(manual.valid.length === 1 && manual.valid[0][3] === 20, 'columns: manual mapping is used');
}

// 5. Crossings
{
  const grid = [0, 1, 2, 3, 4];
  ok(crossing([4, 3, 2, 1, 0], [0, 1, 2, 3, 4], grid).price === 2, 'crossing at a grid point');
  ok(crossing([4, 3, 1, 0, 0], [0, 1, 2, 3, 4], grid).price === 1 + 2 / 3, 'crossing interpolated between grid points');
  ok(crossing([3, 2, 2, 2, 0], [0, 2, 2, 2, 4], grid).price === 2, 'level stretch: midpoint of the run');
  ok(crossing([4, 4, 4, 4, 4], [0, 1, 2, 3, 3], grid) === null, 'no crossing returns nothing, not an invented value');
  ok(crossing([3, 2, 2, 3, 4], [0, 2, 2, 1, 0], grid) === null, 'touching without crossing is not a crossing');
  const flat = analyse([[10, 10, 10, 10]]);
  ok(flat.error === 'flat', 'all answers equal: no curves');
  ok(analyse([]).error === 'none', 'no valid rows: no result');
}

// 6. Axis ticks
ok(ticks(5, 35, 6).join() === '5,10,15,20,25,30,35', `ticks 5 to 35: ${ticks(5, 35, 6).join(', ')}`);

console.log(fail ? `\n${fail} check(s) failed` : '\nAll checks passed');
process.exit(fail ? 1 : 0);
