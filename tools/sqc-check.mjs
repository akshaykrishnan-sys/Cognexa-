// Checks the survey question bias rules in public/assets/js/sqc.js against fixed examples.
// The examples are made up to test the rules. Run: node tools/sqc-check.mjs (exits 1 on any failure).
import { check, checkQuestion, parse, syllables, flesch, scaleBalance, rangeIssues, report, RULES, EXAMPLES, MAX_LINES } from '../public/assets/js/sqc.js';

let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) fail++; };
const ids = (q) => checkQuestion(typeof q === 'string' ? parse(q).questions[0] : q).map((f) => f.id).sort().join(',');
const same = (q, want) => { const got = ids(q); ok(got === [...want].sort().join(','), `"${q.replace(/\n/g, ' | ')}" -> [${got}], expected [${[...want].sort().join(',')}]`); };

// every rule has what the page and the report need
for (const r of RULES) {
  ok(r.id && r.name && r.looks && r.why && r.fix && r.ex?.length === 2 && r.src?.length >= 1 && ['fix', 'check'].includes(r.sev), `rule ${r.id} is complete`);
  for (const [t, u] of r.src) ok(t && /^(https:\/\/|\/)/.test(u), `rule ${r.id} source "${t}" has a link`);
}
ok(new Set(RULES.map((r) => r.id)).size === RULES.length, 'rule ids are unique');
ok(!/[\u2013\u2014]/.test(JSON.stringify(RULES)), 'no en or em dashes in rule copy');

// the test vectors from the research brief (r13)
same('How satisfied are you with our prices and delivery?', ['double', 'onesided']);
same('Don\'t you agree our new app is amazing?', ['leading', 'loaded', 'agree']);
same('Would you buy this product if it cost £20?', ['future']);
same('Do you usually shop online?', ['yesno', 'vague']);
same('I never find it hard not to use the app.', ['negative', 'absolute']);
same('In the past 30 days, how many times did you order groceries online?', []);

// more rules
same('What did you like most about our award-winning support team?', ['loaded', 'assume']);
same('How would you rate the onboarding UX? (Excellent / Very good / Good / Poor)', ['jargon', 'scale']);
same('How old are you?\n- 18-25\n- 25-34\n- 35-44\n- 45-54', ['ranges']);
same('To what extent do you agree that the app is not reliable?', ['agree', 'negative']);
same('Most people say our prices are fair, isn\'t it?', ['leading']);
same('How often do you eat out?', ['vague']);
same('How often did you eat out in the past 7 days?', []);
same('How much do you earn each year?', ['sensitive']);
same('Do you always read reviews before buying?', ['absolute', 'yesno']);
same('How likely are you to buy the premium plan next month?', ['future', 'onesided']);
same('Are you happy with your broadband?', ['yesno']);
same('Considering every aspect of your most recent interaction with our customer service organisation, including communication, responsiveness and the eventual resolution, how would you evaluate it?', ['absolute', 'double', 'readability']);

// things that must not be flagged
same('How satisfied or dissatisfied are you with our delivery?', []);
same('How easy or difficult was it to find what you needed?', []);
same('Which of these do you use: email, phone and chat?', []);
same('Select all that apply.', []);
same('How many people live in your household?', []);
same('What is the best time to call you?', []);
same('How would you rate our terms and conditions page?', []);
same('On a scale between 0 and 10, how would you rate the checkout?', []);
same('What, if anything, did you like about our support team?', []);
same('How satisfied are you with the app? (Very dissatisfied / Dissatisfied / Neither / Satisfied / Very satisfied)', []);
same('What is your age?\n- Under 18\n- 18-24\n- 25-34\n- 35 or over', []);

// the yes or no flag is stronger for opinions
{ const f = checkQuestion(parse('Do you like the new design?').questions[0]).find((x) => x.id === 'yesno'); ok(f && f.sev === 'fix', 'opinion yes or no is "fix"'); }
{ const f = checkQuestion(parse('Do you own a car?').questions[0]).find((x) => x.id === 'yesno'); ok(f && f.sev === 'check', 'factual yes or no is "check"'); }

// highlights point at the right words
{ const q = 'Don\'t you agree our new app is amazing?'; const f = checkQuestion(parse(q).questions[0]).find((x) => x.id === 'loaded'); ok(f && q.slice(f.hits[0][0], f.hits[0][1]) === 'amazing', 'loaded highlight covers "amazing"'); }

// rewrite suggestions
{ const f = checkQuestion(parse('How satisfied are you with our prices and delivery?').questions[0]); const d = f.find((x) => x.id === 'double'), o = f.find((x) => x.id === 'onesided');
  ok(d.suggest === 'How satisfied are you with our prices? Then: How satisfied are you with our delivery?', `split suggestion: ${d.suggest}`);
  ok(o.suggest === 'How satisfied or dissatisfied are you with our prices and delivery?', `both ends suggestion: ${o.suggest}`); }

// parsing
{ const p = parse('1. How was your visit? (Good / Poor)\nQ2: Why?\n  - Price\n  - Speed\n\n3) Anything else?');
  ok(p.questions.length === 3, '3 questions parsed');
  ok(p.questions[0].text === 'How was your visit?' && p.questions[0].options.join('|') === 'Good|Poor', 'numbering stripped and bracketed options read');
  ok(p.questions[1].text === 'Why?' && p.questions[1].options.join('|') === 'Price|Speed', 'dash options read');
  ok(p.questions[2].text === 'Anything else?', 'numbering "3)" stripped'); }
{ const p = parse('How was it? Good / OK / Poor'); ok(p.questions[0].options.length === 3, 'options after the question mark'); }
{ const p = parse('Was it good and/or fast?'); ok(p.questions[0].options.length === 0, '"and/or" inside a question is not an options list'); }
{ const p = parse(Array.from({ length: MAX_LINES + 5 }, (_, i) => `Question ${i}?`).join('\n')); ok(p.questions.length === MAX_LINES && p.truncated, `stops at ${MAX_LINES} lines`); }
{ const q = parse('How\u2019s the app? Don\u2019t you love it?').questions[0]; ok(q.text.includes('Don\'t'), 'curly apostrophes are normalised'); }

// syllables and Flesch Reading Ease
for (const [w, n] of [['the', 1], ['make', 1], ['table', 2], ['groceries', 3], ['online', 2], ['free', 1], ['satisfied', 3], ['a', 1]]) ok(syllables(w) === n, `syllables("${w}") = ${syllables(w)}, expected ${n}`);
{ const f = flesch('The cat sat on the mat.'); ok(f.words === 6 && f.sentences === 1 && f.syllables === 6 && Math.abs(f.score - 116.145) < 0.01, `Flesch of a simple sentence = ${f.score.toFixed(3)}, expected 116.145`); }
{ const f = flesch('In the past 30 days, how many times did you order groceries online?'); ok(f.words === 12 && f.syllables === 18 && Math.abs(f.score - (206.835 - 1.015 * 12 - 84.6 * 1.5)) < 1e-9, `Flesch of the clean example = ${f.score.toFixed(1)}`); }

// scales and ranges
ok(scaleBalance(['Excellent', 'Good', 'Fair', 'Poor']) === '2 positive, 1 negative, 1 middle options.', 'Excellent/Good/Fair/Poor is unbalanced');
ok(scaleBalance(['Strongly agree', 'Agree', 'Neither agree nor disagree', 'Disagree', 'Strongly disagree']) === '', 'five-point agree scale is balanced');
ok(scaleBalance(['Red', 'Green', 'Blue']) === '', 'a list of colours is not a scale');
ok(/overlap/i.test(rangeIssues(['18-25', '25-35', '35+'])), '18-25 and 25-35 overlap');
ok(/between/i.test(rangeIssues(['1-5', '7-10', '11 or more'])), 'gap between 5 and 7');
ok(rangeIssues(['Under £10', '£10-£19.99', '£20-£49.99', '£50 or more']) === '', 'money bands with decimals are fine');
ok(/no option above/i.test(rangeIssues(['0-10', '11-20'])), 'missing top option');

// the whole example set and the report
{ const r = check(EXAMPLES);
  ok(r.questions.length === 9 && r.flagged === 8, `examples: ${r.flagged} of ${r.questions.length} flagged, expected 8 of 9`);
  ok(r.counts.double === 1 && r.counts.ranges === 1, 'counts per rule');
  const t = report(r, { url: 'https://cognexadigital.com/tools/survey-question-checker/' });
  ok(t.includes('[Fix] Double-barrelled') && t.includes('No wording issues found') && t.includes('https://www.pewresearch.org/'), 'text report has flags, the clean result and sources');
  ok(!/[\u2013\u2014]/.test(t), 'no en or em dashes in the report'); }

console.log(fail ? `\n${fail} check(s) failed` : '\nAll checks passed');
process.exit(fail ? 1 : 0);
