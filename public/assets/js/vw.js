// Van Westendorp price sensitivity calculator.
// Pure functions are exported for tools/vw-check.mjs. The page UI attaches only in a browser.
// Everything runs locally: no network calls, nothing stored.

/* Illustrative sample, not real survey data: 200 made-up respondents plus two rows that are
   deliberately invalid (one out of order, one with a missing value) to show the cleaning. */
const PACKED = '18,32,42,60 20,27,36,55 17,22,30,38 10,22,30,43 14,27,29,53 28,32,50,79 8,14,22,26 12,27,37,55 24,34,39,69 19,21,37,44 8,11,16,30 11,20,29,39 23,35,41,61 12,17,19,33 11,16,22,32 14,26,30,42 15,21,26,48 18,21,36,48 22,32,44,58 8,13,17,31 23,29,55,70 14,24,44,59 18,26,39,46 10,14,26,30 20,26,38,62 19,20,39,56 20,29,39,57 10,16,25,44 16,31,38,62 20,30,51,77 16,32,47,51 8,12,19,25 18,27,41,61 11,11,22,24 17,34,41,59 17,29,41,57 13,24,36,53 11,19,36,46 22,30,43,62 9,14,17,28 21,34,45,64 10,14,18,24 8,15,26,29 12,15,21,28 13,18,22,32 18,32,47,64 11,19,28,44 14,28,39,50 9,15,23,27 22,28,46,50 16,36,44,66 14,22,33,35 10,13,19,26 15,26,41,56 12,19,23,40 24,26,50,71 22,30,38,72 23,26,43,56 28,38,44,77 18,33,55,64 21,38,52,77 15,24,40,56 21,31,46,66 13,14,27,28 21,32,41,64 21,25,35,49 14,20,32,43 23,36,40,58 11,22,25,36 21,36,59,78 15,26,28,47 12,16,19,36 8,17,25,27 22,40,55,71 14,19,35,49 9,13,18,30 15,23,34,45 29,36,57,63 8,13,19,24 21,37,51,72 17,33,57,77 16,20,28,39 9,14,18,28 25,28,44,66 20,30,56,81 24,29,46,64 29,42,54,68 11,16,28,41 23,32,61,84 17,24,30,41 14,23,42,47 14,27,39,51 18,29,45,54 11,15,25,35 9,16,22,30 8,17,18,27 23,41,51,80 18,37,50,70 19,27,42,58 26,32,43,63 13,19,21,34 8,12,20,30 23,27,41,55 26,34,58,81 16,31,32,61 24,36,46,64 20,29,43,65 24,37,51,58 17,34,42,68 9,17,20,32 7,15,18,31 16,28,37,57 17,32,42,57 23,35,54,68 18,31,53,78 21,32,46,66 20,35,50,65 13,24,31,41 12,15,25,31 13,20,24,40 10,13,17,25 19,33,53,63 18,27,39,52 9,20,22,37 19,26,30,47 11,16,25,31 13,16,29,43 14,17,29,43 11,21,32,34 10,11,16,28 6,14,18,23 20,27,35,55 21,30,51,66 13,14,19,27 18,26,44,53 21,31,44,47 18,30,37,66 20,27,33,52 19,24,29,46 14,21,24,41 20,22,33,58 10,15,27,35 21,25,43,65 8,15,23,34 20,26,44,46 9,18,25,38 8,11,17,25 19,37,46,70 11,23,27,41 10,19,31,51 7,12,23,32 19,33,49,55 24,28,51,54 23,35,40,67 20,37,52,68 17,25,38,53 19,29,53,62 10,17,27,37 14,21,35,57 12,13,19,32 11,23,39,39 16,30,51,69 21,27,32,53 24,37,47,75 19,41,50,87 23,34,44,82 22,24,39,50 20,29,39,57 18,24,43,62 22,39,53,72 28,32,59,76 9,18,23,33 13,22,38,49 13,16,21,32 10,18,23,30 13,22,23,34 8,16,21,31 10,21,25,34 8,14,20,28 13,28,30,51 8,13,19,28 10,15,18,26 24,31,48,59 15,33,48,54 16,35,50,55 13,26,41,47 10,15,22,25 9,15,22,29 21,29,50,63 19,43,54,85 12,22,25,44 18,31,49,65 12,16,17,25 13,23,38,46 13,22,27,41 13,18,27,39 15,24,37,62 16,29,41,50 10,12,18,28 12,13,19,30 30,20,40,50 ,1,2,3';
export const SAMPLE_CSV = 'too_cheap,cheap,expensive,too_expensive\n' + PACKED.split(' ').join('\n');

export const KEYS = ['tc', 'ch', 'ex', 'te'];
export const LABELS = { tc: 'Too cheap', ch: 'Cheap', ex: 'Expensive', te: 'Too expensive', nc: 'Not cheap', ne: 'Not expensive' };

/* Curve pairs for each crossing. A: "cheap and expensive" curves (default). B: "not cheap and not expensive" curves. */
export const CONVENTIONS = {
  A: { PMC: ['tc', 'ex'], OPP: ['tc', 'te'], IPP: ['ch', 'ex'], PME: ['te', 'ch'], curves: ['tc', 'ch', 'ex', 'te'] },
  B: { PMC: ['tc', 'nc'], OPP: ['tc', 'te'], IPP: ['nc', 'ne'], PME: ['te', 'ne'], curves: ['tc', 'nc', 'ne', 'te'] },
};
export const POINTS = ['PMC', 'OPP', 'IPP', 'PME'];

/* ---------- parsing ---------- */

/** Delimiter of the first non-empty line: tab, then semicolon, then comma (outside quotes). */
export function detectDelimiter(text) {
  const line = String(text).split(/\r\n|\r|\n/).find((l) => l.trim() !== '') || '';
  const count = (ch) => { let n = 0, q = false; for (const c of line) { if (c === '"') q = !q; else if (!q && c === ch) n++; } return n; };
  if (count('\t')) return '\t';
  if (count(';')) return ';';
  return ',';
}

/** Splits text into rows of cells. Handles double-quoted cells and doubled quotes inside them. */
export function parseTable(text, delim = detectDelimiter(text)) {
  const rows = [];
  let row = [], cell = '', q = false;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return { delim, rows: rows.filter((r) => r.some((x) => x.trim() !== '')) };
}

const CUR = /^(?:(?:US|C|A)?\$|[£€¥₹]|(?:GBP|USD|EUR|AED|SAR|INR|QAR|KWD|BHD|OMR|Dhs?|SR|Rs)\.?)\s*|\s*(?:(?:US|C|A)?\$|[£€¥₹]|(?:GBP|USD|EUR|AED|SAR|INR|QAR|KWD|BHD|OMR|Dhs?|SR|Rs)\.?)$/gi;

/** A price from a cell: strips currency signs, codes, spaces and thousands separators. NaN if it is not a price of 0 or more. */
export function toNumber(cell) {
  let s = String(cell ?? '').trim().replace(/[\s\u00a0\u202f']/g, '').replace(CUR, '').replace(CUR, '');
  if (!/^\d[\d.,]*$/.test(s) && !/^[.,]\d+$/.test(s)) return NaN;
  const dot = s.lastIndexOf('.'), com = s.lastIndexOf(',');
  if (dot >= 0 && com >= 0) s = dot > com ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
  else if (com >= 0) s = /^\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : 'x';
  else if (dot >= 0 && /^\d{1,3}(\.\d{3}){2,}$/.test(s)) s = s.replace(/\./g, '');
  if (!/^\d*\.?\d+$/.test(s) && !/^\d+\.?$/.test(s)) return NaN;
  const n = parseFloat(s);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

/** True when a row looks like a header: no cell is a number and at least one has a letter. */
export function isHeader(row) {
  return row.every((c) => !Number.isFinite(toNumber(c))) && row.some((c) => /[a-z]/i.test(c));
}

/** Column indexes [too cheap, cheap, expensive, too expensive] guessed from header names; falls back to the first four columns. */
export function guessColumns(header) {
  const fallback = [0, 1, 2, 3];
  if (!header) return fallback;
  const h = header.map((x) => String(x).toLowerCase().replace(/[^a-z]+/g, ' ').trim());
  const find = (re, not) => h.findIndex((x) => re.test(x) && !(not && not.test(x)));
  const tc = find(/too (cheap|low)|doubt|quality/);
  const te = find(/too (expensive|high|dear)|not (consider|buy)/);
  const ex = find(/expensive|getting|high side|dear/, /too/);
  const ch = find(/cheap|bargain|good value|great buy|low side/, /too/);
  const got = [tc, ch, ex, te];
  return got.every((i) => i >= 0) && new Set(got).size === 4 ? got : fallback;
}

/**
 * Cleans rows into valid answers. cols maps [too cheap, cheap, expensive, too expensive] to column indexes.
 * A row is excluded if a value is missing or not a number, or if it breaks too cheap <= cheap <= expensive <= too expensive.
 */
export function clean(rows, cols = [0, 1, 2, 3]) {
  const valid = [];
  let notNumeric = 0, outOfOrder = 0, width = 0;
  for (const r of rows) {
    width = Math.max(width, r.length);
    const v = cols.map((i) => toNumber(r[i]));
    if (v.some((x) => !Number.isFinite(x))) { notNumeric++; continue; }
    if (!(v[0] <= v[1] && v[1] <= v[2] && v[2] <= v[3])) { outOfOrder++; continue; }
    valid.push(v);
  }
  return { valid, notNumeric, outOfOrder, excluded: notNumeric + outOfOrder, total: rows.length, extra: Math.max(0, width - 4) };
}

/** Parses pasted text end to end. Returns the header (or null), the column map used and the cleaning result. */
export function readData(text, cols = null) {
  const { delim, rows } = parseTable(text);
  const header = rows.length && isHeader(rows[0]) ? rows[0] : null;
  const body = header ? rows.slice(1) : rows;
  const map = cols || guessColumns(header);
  return { delim, header, cols: map, width: Math.max(0, ...rows.map((r) => r.length)), ...clean(body, map) };
}

/* ---------- maths ---------- */

const lowerBound = (a, x) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < x) lo = m + 1; else hi = m; } return lo; };
const upperBound = (a, x) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] <= x) lo = m + 1; else hi = m; } return lo; };

/** Counts at price p: too cheap and cheap answers at or above p (falling), expensive and too expensive answers at or below p (rising). */
export function countsAt(sorted, p) {
  const N = sorted.tc.length;
  const tc = N - lowerBound(sorted.tc, p), ch = N - lowerBound(sorted.ch, p);
  const ex = upperBound(sorted.ex, p), te = upperBound(sorted.te, p);
  return { tc, ch, ex, te, nc: N - ch, ne: N - ex };
}

/**
 * First crossing of two curves given as integer counts on the grid.
 * Finds the first step where f - g changes sign and interpolates linearly between the two grid prices.
 * If f - g is exactly 0 over a run of grid points where the curves cross, returns the midpoint of that run.
 * Returns null if the curves never cross.
 */
export function crossing(f, g, grid) {
  const d = f.map((v, i) => v - g[i]);
  const k = d.findIndex((v) => v !== 0);
  if (k < 0) return null;
  const s = Math.sign(d[k]);
  for (let i = k + 1; i < d.length; i++) {
    if (d[i] === 0) {
      let j = i;
      while (j + 1 < d.length && d[j + 1] === 0) j++;
      if (j + 1 >= d.length || Math.sign(d[j + 1]) !== s) return { price: (grid[i] + grid[j]) / 2, i0: i, i1: j };
      i = j; continue; // the curves touch and part again on the same side: not a crossing
    }
    if (Math.sign(d[i]) !== s) {
      const t = d[i - 1] / (d[i - 1] - d[i]);
      return { price: grid[i - 1] + t * (grid[i] - grid[i - 1]), i0: i - 1, i1: i, t };
    }
  }
  return null;
}

/** Linear interpolation of a curve (shares) at a price on the grid. */
export function valueAt(curve, grid, price) {
  if (price <= grid[0]) return curve[0];
  const last = grid.length - 1;
  if (price >= grid[last]) return curve[last];
  const step = (grid[last] - grid[0]) / last;
  const i = Math.min(last - 1, Math.floor((price - grid[0]) / step));
  const t = (price - grid[i]) / (grid[i + 1] - grid[i]);
  return curve[i] + t * (curve[i + 1] - curve[i]);
}

/**
 * The full analysis. valid is an array of [too cheap, cheap, expensive, too expensive].
 * Grid: steps + 1 prices from the lowest to the highest answer.
 */
export function analyse(valid, { convention = 'A', steps = 1000 } = {}) {
  const N = valid.length;
  if (!N) return { N, error: 'none' };
  const sorted = Object.fromEntries(KEYS.map((k, c) => [k, valid.map((r) => r[c]).sort((a, b) => a - b)]));
  const lo = Math.min(...sorted.tc), hi = Math.max(...sorted.te);
  if (!(hi > lo)) return { N, error: 'flat' };
  const grid = [];
  for (let i = 0; i <= steps; i++) grid.push(lo + (hi - lo) * i / steps);
  const counts = { tc: [], ch: [], ex: [], te: [], nc: [], ne: [] };
  for (const p of grid) { const c = countsAt(sorted, p); for (const k in counts) counts[k].push(c[k]); }
  const shares = Object.fromEntries(Object.entries(counts).map(([k, a]) => [k, a.map((v) => v / N)]));
  const conv = CONVENTIONS[convention] || CONVENTIONS.A;
  const points = {};
  for (const name of POINTS) {
    const [f, g] = conv[name];
    const x = crossing(counts[f], counts[g], grid);
    points[name] = x ? { price: x.price, share: valueAt(shares[f], grid, x.price), curves: [f, g] } : null;
  }
  const range = points.PMC && points.PME ? { low: points.PMC.price, high: points.PME.price, ok: points.PMC.price <= points.PME.price } : null;
  return { N, lo, hi, grid, shares, points, range, convention: conv === CONVENTIONS.B ? 'B' : 'A', sorted };
}

/** Shares of respondents at a single price (exact, not from the grid). */
export function sharesAt(res, p) {
  const c = countsAt(res.sorted, p);
  return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v / res.N]));
}

/** n evenly spaced prices from the lowest to the highest answer, with exact shares at each. */
export function table(res, n = 20) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = res.lo + (res.hi - res.lo) * i / (n - 1);
    out.push({ price: p, ...sharesAt(res, p) });
  }
  return out;
}

/** Rounds for display and comparison: 2 decimals. */
export const r2 = (x) => Math.round(x * 100) / 100;

/** "Nice" axis ticks between lo and hi, about n of them. */
export function ticks(lo, hi, n = 6) {
  const span = hi - lo;
  if (!(span > 0)) return [lo];
  const raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || 10 * mag;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}

/* ---------- page UI ---------- */
if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-vw]');
  if (root) {
    const $ = (s) => root.querySelector(s);
    const ta = $('#vw-data'), cur = $('#vw-cur'), mine = $('#vw-mine'), file = $('#vw-file');
    const colSel = [0, 1, 2, 3].map((i) => $(`#vw-col${i}`));
    const out = $('[data-out]'), status = $('[data-status]'), sampleNote = $('[data-sample]');
    const conv = () => (root.querySelector('input[name="conv"]:checked') || {}).value || 'A';
    let manualCols = null, lastRes = null, lastData = null, timer = 0, width = 0;

    const money = (x) => {
      try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur.value, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x); } catch (_) { return x.toFixed(2); }
    };
    const pc = (x) => `${Math.round(x * 100)}%`;
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const NAMES = { PMC: 'Point of marginal cheapness', OPP: 'Optimal price point', IPP: 'Indifference price point', PME: 'Point of marginal expensiveness' };

    function fillColumns(d) {
      const n = Math.max(4, d.width);
      const opts = Array.from({ length: n }, (_, i) => `<option value="${i}">Column ${i + 1}${d.header && d.header[i] ? `: ${esc(d.header[i].trim().slice(0, 28))}` : ''}</option>`).join('');
      colSel.forEach((s, k) => { const keep = s.innerHTML === opts; if (!keep) s.innerHTML = opts; s.value = String(d.cols[k]); });
    }

    function statusText(d) {
      const bits = [`${d.valid.length.toLocaleString('en-GB')} valid`, `${d.excluded.toLocaleString('en-GB')} excluded`];
      const why = [];
      if (d.notNumeric) why.push(`${d.notNumeric} missing or not a number`);
      if (d.outOfOrder) why.push(`${d.outOfOrder} out of order`);
      let t = `${bits[0]}, ${bits[1]}${why.length ? ` (${why.join(', ')})` : ''}.`;
      if (d.header) t += ' First row read as a header.';
      if (d.width > 4) t += ` ${d.width - 4} extra ${d.width - 4 === 1 ? 'column' : 'columns'} ignored.`;
      return t;
    }

    function reading(res) {
      const P = res.points, c = res.convention, p = [];
      const has = (k) => P[k] != null;
      p.push(`Based on ${res.N.toLocaleString('en-GB')} valid ${res.N === 1 ? 'answer' : 'answers'}, using the ${c === 'A' ? '"cheap and expensive"' : '"not cheap and not expensive"'} curves for the range.`);
      if (res.range && res.range.ok) p.push(`Prices from ${money(res.range.low)} to ${money(res.range.high)} fall inside the acceptable range.`);
      else if (res.range) p.push(`The lower bound (${money(res.range.low)}) is above the upper bound (${money(res.range.high)}), so this data does not give a usable range. Check the answers, or try the other curve convention.`);
      else p.push('The curves do not give both ends of an acceptable range in this data, so no range is shown.');
      if (has('PMC')) p.push(`Below ${money(P.PMC.price)}, more people say the price is too cheap than ${c === 'A' ? 'say it is getting expensive' : 'say it is no longer a bargain'}.`);
      if (has('PME')) p.push(`Above ${money(P.PME.price)}, more people say it is too expensive than ${c === 'A' ? 'call it a bargain' : 'say it is not yet getting expensive'}.`);
      if (has('OPP')) p.push(`At ${money(P.OPP.price)}, the same share of people, about ${pc(P.OPP.share)}, find the price too cheap as find it too expensive. This is the optimal price point.`);
      if (has('IPP')) p.push(`At ${money(P.IPP.price)}, as many people call the price a bargain as call it expensive (about ${pc(res.points.IPP.curves[0] === 'nc' ? 1 - P.IPP.share : P.IPP.share)} each). This is the indifference price point.`);
      const m = parseFloat(String(mine.value).replace(/,/g, ''));
      if (Number.isFinite(m) && m >= 0) {
        const s = sharesAt(res, m);
        let where = '';
        if (res.range && res.range.ok) where = m < res.range.low ? ' It is below the acceptable range.' : m > res.range.high ? ' It is above the acceptable range.' : ' It is inside the acceptable range.';
        p.push(`At your price of ${money(m)}, ${pc(s.tc)} would find it too cheap and ${pc(s.te)} too expensive.${where}`);
      }
      p.push('These are stated views, not purchases. Treat the range as the prices to test with real buyers, not as a forecast of sales.');
      return p;
    }

    function chart(res) {
      const box = $('[data-chart]');
      const W = Math.max(300, Math.round(box.clientWidth || 800)), small = W < 560;
      const H = small ? 380 : 460, m = { l: small ? 40 : 52, r: small ? 14 : 24, t: 30, b: 46 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const X = (p) => m.l + (p - res.lo) / (res.hi - res.lo) * iw, Y = (s) => m.t + (1 - s) * ih;
      const conv = CONVENTIONS[res.convention];
      const fs = small ? 12 : 13;
      const STY = { tc: ['#111', '2 5', 2.25], ch: ['#666', '9 5', 2], nc: ['#666', '9 5', 2], ex: ['#666', '14 4 2 4', 2], ne: ['#666', '14 4 2 4', 2], te: ['#111', '', 2.25] };
      let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
      if (res.range && res.range.ok) {
        const x0 = X(res.range.low), x1 = X(res.range.high);
        g += `<rect x="${x0.toFixed(1)}" y="${m.t}" width="${Math.max(1, x1 - x0).toFixed(1)}" height="${ih}" fill="#f4a024" fill-opacity=".16"/>`;
        g += `<text x="${((x0 + x1) / 2).toFixed(1)}" y="${m.t - 10}" text-anchor="middle" font-size="${fs}" fill="#111">Acceptable range</text>`;
      }
      for (const s of [0, 0.25, 0.5, 0.75, 1]) {
        g += `<line x1="${m.l}" x2="${m.l + iw}" y1="${Y(s).toFixed(1)}" y2="${Y(s).toFixed(1)}" stroke="${s === 0 ? '#111' : '#e2e2e2'}" stroke-width="1"/>`;
        g += `<text x="${m.l - 8}" y="${(Y(s) + 4).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="#555">${s * 100}%</text>`;
      }
      const tk = ticks(res.lo, res.hi, small ? 4 : 7);
      for (const v of tk) {
        const x = X(v).toFixed(1);
        g += `<line x1="${x}" x2="${x}" y1="${m.t + ih}" y2="${m.t + ih + 5}" stroke="#111"/>`;
        g += `<text x="${x}" y="${m.t + ih + 20}" text-anchor="middle" font-size="${fs}" fill="#555">${esc(money(v).replace(/\.00$/, ''))}</text>`;
      }
      g += `<text x="${m.l + iw}" y="${H - 6}" text-anchor="end" font-size="${fs}" fill="#555">Price (${esc(cur.value)})</text>`;
      g += `<text x="${m.l}" y="${H - 6}" font-size="${fs}" fill="#555">Share of respondents</text>`;
      // curves: one point per pixel is enough
      const n = res.grid.length, every = Math.max(1, Math.floor(n / iw));
      const labels = [];
      for (const k of conv.curves) {
        const [col, dash, w] = STY[k], s = res.shares[k];
        let d = '';
        for (let i = 0; i < n; i += every) d += `${i ? 'L' : 'M'}${X(res.grid[i]).toFixed(1)} ${Y(s[i]).toFixed(1)}`;
        d += `L${X(res.grid[n - 1]).toFixed(1)} ${Y(s[n - 1]).toFixed(1)}`;
        g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linecap="${k === 'tc' ? 'round' : 'butt'}" stroke-linejoin="round"/>`;
        // direct label where the curve passes 88% (falling curves) or 88% from the right (rising curves)
        const falling = k === 'tc' || k === 'ch' || k === 'ne';
        const target = 0.88;
        let idx = falling ? s.findIndex((v) => v <= target) : s.findIndex((v) => v >= target);
        if (idx < 0) idx = falling ? 0 : n - 1;
        labels.push({ k, x: X(res.grid[idx]), y: Y(target), anchor: falling ? 'start' : 'end', text: LABELS[k] });
      }
      // nudge labels that would overlap
      const bw = (t) => t.length * fs * 0.56;
      labels.sort((a, b) => a.y - b.y || a.x - b.x);
      const placed = [];
      for (const L of labels) {
        L.x += L.anchor === 'start' ? 8 : -8;
        const x0 = () => (L.anchor === 'start' ? L.x : L.x - bw(L.text)), x1 = () => x0() + bw(L.text);
        if (x0() < m.l + 2) { L.anchor = 'start'; L.x = m.l + 2; }
        if (x1() > m.l + iw - 2) { L.anchor = 'end'; L.x = m.l + iw - 2; }
        let guard = 0;
        while (placed.some((P) => !(x1() < P.a || x0() > P.b) && Math.abs(P.y - L.y) < fs + 4) && guard++ < 12) L.y += fs + 4;
        placed.push({ a: x0(), b: x1(), y: L.y });
        g += `<text x="${L.x.toFixed(1)}" y="${L.y.toFixed(1)}" text-anchor="${L.anchor}" font-size="${fs}" font-weight="500" fill="#111" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${L.text}</text>`;
      }
      // crossing markers
      const mk = [];
      for (const name of POINTS) {
        const P = res.points[name];
        if (!P) continue;
        mk.push({ name, x: X(P.price), y: Y(P.share) });
      }
      for (const M of mk) g += `<circle cx="${M.x.toFixed(1)}" cy="${M.y.toFixed(1)}" r="5.5" fill="#f4a024" stroke="#111" stroke-width="1.5"/>`;
      // marker labels: first spot (above, below, right, left) that clears every marker and every placed label
      const lw = fs * 1.95, lh = fs;
      const boxes = [];
      const hits = (bx) => mk.some((M) => M.x > bx.x0 - 7 && M.x < bx.x1 + 7 && M.y > bx.y0 - 7 && M.y < bx.y1 + 7) || boxes.some((o) => !(bx.x1 < o.x0 || bx.x0 > o.x1 || bx.y1 < o.y0 || bx.y0 > o.y1));
      for (const M of mk) {
        const spots = [[M.x, M.y - 11, 'middle'], [M.x, M.y + 11 + lh, 'middle'], [M.x + 10, M.y + lh / 2 - 1, 'start'], [M.x - 10, M.y + lh / 2 - 1, 'end'], [M.x, M.y - 13 - lh, 'middle'], [M.x, M.y + 13 + 2 * lh, 'middle']];
        const box = ([x, y, a]) => { const x0 = a === 'middle' ? x - lw / 2 : a === 'start' ? x : x - lw; return { x0, x1: x0 + lw, y0: y - lh + 2, y1: y + 2 }; };
        const inside = (bx) => bx.x0 >= m.l && bx.x1 <= m.l + iw && bx.y0 >= m.t && bx.y1 <= m.t + ih;
        const pick = spots.find((sp) => { const bx = box(sp); return inside(bx) && !hits(bx); }) || spots.find((sp) => inside(box(sp))) || spots[0];
        boxes.push(box(pick));
        g += `<text x="${pick[0].toFixed(1)}" y="${pick[1].toFixed(1)}" text-anchor="${pick[2]}" font-size="${fs}" font-weight="600" fill="#111" stroke="#fff" stroke-width="4" paint-order="stroke">${M.name}</text>`;
      }
      const desc = `Four cumulative curves from ${money(res.lo)} to ${money(res.hi)}. ` + POINTS.map((k) => `${NAMES[k]}: ${res.points[k] ? money(res.points[k].price) : 'no crossing'}`).join('. ') + '.';
      box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="vw-ct vw-cd" font-family="Inter Tight, Helvetica, Arial, sans-serif"><title id="vw-ct">Van Westendorp price sensitivity curves</title><desc id="vw-cd">${esc(desc)}</desc>${g}</svg>`;
      width = W;
    }

    function render() {
      const text = ta.value;
      const d = readData(text, manualCols);
      lastData = d;
      fillColumns(d);
      status.textContent = text.trim() ? statusText(d) : 'Paste your answers, upload a CSV or load the sample.';
      const warn = $('[data-warn]');
      const res = d.valid.length ? analyse(d.valid, { convention: conv() }) : { N: 0, error: 'none' };
      lastRes = res.error ? null : res;
      const few = d.valid.length > 0 && d.valid.length < 50;
      warn.hidden = !few && !res.error;
      warn.textContent = res.error === 'none' ? (text.trim() ? 'No valid rows yet. Each row needs four prices in the order too cheap, cheap, expensive, too expensive.' : '') : res.error === 'flat' ? 'Every answer is the same price, so there are no curves to draw.' : few ? `Only ${d.valid.length} valid ${d.valid.length === 1 ? 'row' : 'rows'}. With fewer than 50, the curves are jumpy and the crossing points can move a lot with a few answers. The 50 is a Cognexa rule of thumb, not a published standard.` : '';
      if (!warn.textContent) warn.hidden = true;
      out.hidden = !lastRes;
      if (!lastRes) return;
      for (const name of POINTS) {
        const el = $(`[data-pt="${name}"]`), P = res.points[name];
        el.textContent = P ? money(P.price) : 'No crossing in your data';
        el.classList.toggle('is-none', !P);
      }
      $('[data-range]').textContent = res.range && res.range.ok ? `${money(res.range.low)} to ${money(res.range.high)}` : 'Not available in your data';
      const cv = CONVENTIONS[res.convention];
      for (const name of POINTS) $(`[data-def="${name}"]`).textContent = `Where "${LABELS[cv[name][0]].toLowerCase()}" meets "${LABELS[cv[name][1]].toLowerCase()}"`;
      $('[data-reading]').innerHTML = reading(res).map((t) => `<p>${esc(t)}</p>`).join('');
      const head = cv.curves.map((k) => LABELS[k]);
      $('[data-thead]').innerHTML = `<tr><th scope="col">Price</th>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr>`;
      $('[data-rows]').innerHTML = table(res).map((r) => `<tr><th scope="row">${money(r.price)}</th>${cv.curves.map((k) => `<td>${(r[k] * 100).toFixed(1)}%</td>`).join('')}</tr>`).join('');
      chart(res);
    }
    const later = () => { clearTimeout(timer); timer = setTimeout(render, 220); };

    function download(name, type, body) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([body], { type }));
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
    function flash(btn, t = 'Copied') { const o = btn.textContent; btn.textContent = t; setTimeout(() => { btn.textContent = o; }, 1600); }
    async function copy(text, btn, fallbackEl) {
      try { await navigator.clipboard.writeText(text); flash(btn); } catch (_) { if (fallbackEl) { fallbackEl.focus(); fallbackEl.select(); } }
    }
    function summary() {
      const r = lastRes;
      const lines = [`Van Westendorp price sensitivity results (${r.N} valid answers, ${r.convention === 'A' ? '"cheap and expensive"' : '"not cheap and not expensive"'} curves)`];
      for (const name of POINTS) lines.push(`${NAMES[name]} (${name}): ${r.points[name] ? money(r.points[name].price) : 'no crossing in the data'}`);
      lines.push(`Acceptable range: ${r.range && r.range.ok ? `${money(r.range.low)} to ${money(r.range.high)}` : 'not available'}`);
      if (!sampleNote.hidden) lines.push('Data: illustrative sample, not real survey data');
      lines.push(`Calculated with the free Van Westendorp calculator from Cognexa: ${location.origin}${location.pathname}`);
      return lines.join('\n');
    }

    root.addEventListener('input', (e) => {
      if (e.target === ta) { sampleNote.hidden = true; manualCols = null; later(); }
      else if (colSel.includes(e.target)) { manualCols = colSel.map((s) => +s.value); render(); }
      else if (e.target === mine) later();
    });
    root.addEventListener('change', (e) => { if (e.target === cur || e.target.name === 'conv') render(); });
    root.addEventListener('submit', (e) => { e.preventDefault(); render(); });
    $('[data-sample-load]').addEventListener('click', () => { ta.value = SAMPLE_CSV; manualCols = null; sampleNote.hidden = false; render(); });
    $('[data-clear]').addEventListener('click', () => { ta.value = ''; manualCols = null; sampleNote.hidden = true; render(); ta.focus(); });
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { ta.value = String(rd.result || ''); manualCols = null; sampleNote.hidden = true; render(); };
      rd.readAsText(f);
      file.value = '';
    });
    $('[data-dl-csv]').addEventListener('click', () => {
      if (!lastRes) return;
      const r = lastRes, rows = ['price,too_cheap,cheap,expensive,too_expensive,not_cheap,not_expensive'];
      r.grid.forEach((p, i) => rows.push([p.toFixed(4), ...['tc', 'ch', 'ex', 'te', 'nc', 'ne'].map((k) => r.shares[k][i].toFixed(4))].join(',')));
      download('van-westendorp-curves.csv', 'text/csv', rows.join('\n') + '\n');
    });
    $('[data-dl-svg]').addEventListener('click', () => {
      const svg = $('[data-chart] svg');
      if (svg) download('van-westendorp-chart.svg', 'image/svg+xml', '<?xml version="1.0" encoding="UTF-8"?>\n' + svg.outerHTML);
    });
    $('[data-copy-sum]').addEventListener('click', (e) => { if (lastRes) copy(summary(), e.currentTarget); });
    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('[data-copy]');
      if (!btn) return;
      const src = document.querySelector(btn.dataset.copy);
      if (src) copy(src.value !== undefined && src.tagName === 'TEXTAREA' ? src.value : src.innerText, btn, src.tagName === 'TEXTAREA' ? src : null);
    });
    let rz = 0;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const b = $('[data-chart]'); if (lastRes && b && Math.abs((b.clientWidth || 0) - width) > 4) chart(lastRes); }, 150); });

    ta.value = SAMPLE_CSV;
    sampleNote.hidden = false;
    render();
  }
}
