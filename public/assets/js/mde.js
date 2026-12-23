// Minimum detectable effect calculator for A/B tests on conversion rates.
// Pure functions are exported for tools/mde-check.mjs. The page UI attaches only in a browser.
// Everything runs locally: no network calls, nothing stored.

/** Inverse of the standard normal CDF (Acklam's rational approximation, relative error about 1e-9). */
export function zInv(p) {
  if (!(p > 0 && p < 1)) throw new RangeError('p must be between 0 and 1');
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425, hi = 1 - lo;
  let q, r;
  if (p < lo) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > hi) {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** z values for a test. confidence and power are fractions (0.95, 0.8). Bonferroni: alpha is divided by (variants - 1). */
export function zs({ confidence = 0.95, power = 0.8, variants = 2, sides = 2 } = {}) {
  const alpha = (1 - confidence) / Math.max(1, variants - 1);
  return { za: zInv(1 - alpha / (sides === 1 ? 1 : 2)), zb: zInv(power) };
}

/** Per-variant sample size (not rounded) to tell baseline p1 from p2, two-proportion z-test. */
export function nFor(p1, p2, opts = {}) {
  const { za, zb } = zs(opts);
  const p = (p1 + p2) / 2;
  const top = za * Math.sqrt(2 * p * (1 - p)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return (top * top) / ((p2 - p1) * (p2 - p1));
}

/** Visitors needed per variant, rounded up, to detect a relative lift (0.1 = 10%) on baseline p1. */
export function sampleSize(p1, lift, opts = {}) {
  const p2 = p1 * (1 + lift);
  if (!(p1 > 0 && p1 < 1) || !(lift > 0) || !(p2 < 1)) return NaN;
  return Math.ceil(nFor(p1, p2, opts));
}

/** Smallest detectable relative lift with n visitors per variant: bisection for p2 between p1 and 1, 60 iterations. */
export function mde(p1, n, opts = {}) {
  if (!(p1 > 0 && p1 < 1) || !(n > 0)) return NaN;
  let lo = p1, hi = 1 - 1e-12;
  if (nFor(p1, hi, opts) > n) return NaN; // not detectable even at a 100% conversion rate
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (nFor(p1, mid, opts) > n) lo = mid; else hi = mid;
  }
  return hi / p1 - 1;
}

/** Visitors each variant gets in a week: weekly visitors split evenly across all variants, control included. */
export const perVariantWeekly = (weekly, variants) => weekly / variants;

export const WEEKS = [1, 2, 3, 4, 6, 8];

/** The table rows: visitors per variant, relative MDE and absolute change in percentage points. */
export function table({ weekly, rate, variants = 2, confidence = 0.95, power = 0.8, sides = 2 }, weeks = WEEKS) {
  const p1 = rate, o = { confidence, power, variants, sides };
  return weeks.map((w) => {
    const n = Math.floor(perVariantWeekly(weekly, variants) * w);
    const m = mde(p1, n, o);
    return { weeks: w, n, mde: m, pp: m * p1 * 100 };
  });
}

/** Weeks needed for a target lift, rounded up, at least 2 (a full weekly cycle twice over). */
export function plan({ weekly, rate, variants = 2, confidence = 0.95, power = 0.8, sides = 2, lift }) {
  const n = sampleSize(rate, lift, { confidence, power, variants, sides });
  const per = perVariantWeekly(weekly, variants);
  return { n, total: n * variants, weeks: Number.isFinite(n) && per > 0 ? Math.max(2, Math.ceil(n / per)) : NaN };
}

/** Verdict on the 4-week MDE. The 10% and 20% thresholds are Cognexa defaults, not a statistical rule. */
export function verdict(m4) {
  if (!Number.isFinite(m4) || m4 > 0.2) return ['large', 'Your traffic can only detect very large changes. Test bold changes, or do research first to find what to change.'];
  if (m4 >= 0.1) return ['big', 'Testable, but only for big ideas.'];
  return ['ok', 'You have enough traffic for regular testing.'];
}

/* ---------- page UI ---------- */
if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-mde]');
  if (root) {
    const $ = (s) => root.querySelector(s);
    const F = { v: $('#mde-v'), cr: $('#mde-cr'), k: $('#mde-k'), c: $('#mde-c'), p: $('#mde-p'), s: $('#mde-s'), l: $('#mde-l') };
    const D = { v: '1000', cr: '2', k: '2', c: '95', p: '80', s: '2', l: '20' };
    const ALLOWED = { k: ['2', '3', '4'], c: ['90', '95', '99'], p: ['80', '90'], s: ['1', '2'] };
    const int = (x) => Math.round(x).toLocaleString('en-GB');
    const pct = (x) => (Number.isFinite(x) ? (x >= 10 ? '1,000%+' : `${int(x * 100)}%`) : 'Not detectable');
    const pp = (x) => (Number.isFinite(x) ? `${x < 10 ? x.toFixed(2) : x.toFixed(1)} pp` : 'n/a');

    // restore from the query string (only the numbers this tool uses)
    const q = new URLSearchParams(location.search);
    for (const k of Object.keys(F)) {
      let val = q.get(k);
      if (val == null || val === '') continue;
      if (ALLOWED[k] && !ALLOWED[k].includes(val)) continue;
      if (!ALLOWED[k] && !/^\d+(\.\d+)?$/.test(val)) continue;
      F[k].value = val;
    }

    const read = () => ({
      weekly: parseFloat(F.v.value), rate: parseFloat(F.cr.value) / 100, variants: +F.k.value,
      confidence: +F.c.value / 100, power: +F.p.value / 100, sides: +F.s.value, lift: parseFloat(F.l.value) / 100,
    });

    // the share link holds only the tool's own numbers; the address bar changes only after the visitor edits something
    let touched = q.has('v');
    function share() {
      const u = new URLSearchParams();
      for (const k of Object.keys(F)) if (F[k].value !== '') u.set(k, F[k].value);
      const url = `${location.pathname}?${u}`;
      if (touched) history.replaceState(null, '', url);
      const s = $('#mde-url'); if (s) s.value = location.origin + url;
    }

    function render() {
      const x = read(), err = $('[data-err]');
      const bad = !(x.weekly > 0) ? 'Enter your weekly visitors.' : !(x.rate > 0 && x.rate < 1) ? 'Enter a conversion rate between 0 and 100%.' : '';
      err.textContent = bad; err.hidden = !bad;
      root.classList.toggle('is-bad', !!bad);
      share();
      if (bad) return;
      const rows = table(x);
      $('[data-rows]').innerHTML = rows.map((r) => `<tr${r.weeks === 4 ? ' class="is-4"' : ''}><th scope="row">${r.weeks} ${r.weeks === 1 ? 'week' : 'weeks'}</th><td>${int(r.n)}</td><td data-m="${r.weeks}">${pct(r.mde)}</td><td>${pp(r.pp)}</td></tr>`).join('');
      const m4 = rows.find((r) => r.weeks === 4).mde, [key, text] = verdict(m4);
      const v = $('[data-verdict]'); v.dataset.v = key;
      $('[data-vt]').textContent = text;
      $('[data-v4]').textContent = Number.isFinite(m4) ? `After four weeks, the smallest lift you can reliably detect is about ${pct(m4)} (from ${(x.rate * 100).toFixed(2).replace(/\.?0+$/, '')}% to ${(x.rate * (1 + m4) * 100).toFixed(2).replace(/\.?0+$/, '')}%).` : 'After four weeks, no realistic lift is detectable with this traffic.';
      const b = $('[data-plan]');
      if (!(x.lift > 0)) { b.textContent = 'Enter the lift you want to detect.'; return; }
      if (!(x.rate * (1 + x.lift) < 1)) { b.textContent = 'That lift would take the conversion rate above 100%.'; return; }
      const pl = plan(x);
      b.innerHTML = `<span><b data-pn>${int(pl.n)}</b> visitors per variant</span><span><b>${int(pl.total)}</b> visitors in total</span><span><b data-pw>${int(pl.weeks)}</b> ${pl.weeks === 1 ? 'week' : 'weeks'} at your traffic</span>`;
    }

    const edit = (e) => { if (e.target.id === 'mde-url') return; touched = true; render(); };
    root.addEventListener('input', edit);
    root.addEventListener('change', edit);
    root.addEventListener('submit', (e) => { e.preventDefault(); render(); });
    const reset = $('[data-reset]');
    if (reset) reset.addEventListener('click', () => { for (const k of Object.keys(F)) F[k].value = D[k]; touched = true; render(); F.v.focus(); });

    // copy buttons (share link and the cite box)
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest && e.target.closest('[data-copy]');
      if (!btn) return;
      const src = document.querySelector(btn.dataset.copy);
      if (!src) return;
      const done = () => { const t = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = t; }, 1600); };
      try { await navigator.clipboard.writeText(src.value); done(); } catch (_) { src.focus(); src.select(); }
    });
    render();
  }
}
