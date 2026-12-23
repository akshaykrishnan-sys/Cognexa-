// Survey question bias checker: wording rules for survey questions, each with a reason, a fix and a source.
// Pure functions are exported for src/routes/survey-checker.mjs (the rule list on the page) and tools/sqc-check.mjs (tests).
// The page UI attaches only in a browser. Everything runs locally: no network calls, no AI, nothing stored.

export const MAX_LINES = 100;

/* ---------- sources (checked 23 December 2026) ---------- */
const S = {
  pew: ['Pew Research Center: writing survey questions', 'https://www.pewresearch.org/methods/u-s-surveys/writing-survey-questions/'],
  kantar: ['Kantar: writing unbiased survey questions', 'https://www.kantar.com/inspiration/research-services/unbiased-survey-questions-pf'],
  attest: ['Attest: biased survey questions', 'https://www.askattest.com/blog/articles/biased-survey-questions'],
  scribbr: ['Scribbr: double-barrelled questions', 'https://www.scribbr.com/methodology/double-barreled-question/'],
  saris: ['Saris, Revilla, Krosnick and Shaeffer (2010), Survey Research Methods', 'https://ojs.ub.uni-konstanz.de/srm/article/view/2682'],
  monkey: ['SurveyMonkey: common survey question mistakes', 'https://www.surveymonkey.com/mp/5-common-survey-mistakes-ruin-your-data'],
  qualtrics: ['Qualtrics: measuring behavioural frequency', 'https://www.qualtrics.com/articles/strategy-research/measuring-behavioral-frequency/'],
  alchemer: ['Alchemer: avoiding overlapping ranges', 'https://www.alchemer.com/resources/blog/receiving-quality-survey-data-by-avoiding-overlapping-ranges/'],
  flesch: ['Microsoft: Flesch Reading Ease formula', 'https://support.microsoft.com/en-au/word/about-flesch-kincaid-readability-and-level-statistics'],
  methods: ['Cognexa: consumer research methods', '/thinking/consumer-research-methods/'],
};

/* ---------- the rules (sev: 'fix' changes answers; 'check' worth a second look) ---------- */
export const RULES = [
  { id: 'double', name: 'Double-barrelled', sev: 'fix',
    looks: 'Two things joined by "and", "&", "as well as" or "plus" in one question, or by "or" in a rating question.',
    why: 'People can give only one answer to two things. If they like the price but not the delivery, their answer means neither.',
    fix: 'Split it into one question per thing.',
    ex: ['How satisfied are you with our prices and delivery?', 'How satisfied or dissatisfied are you with our prices? Then the same for delivery.'],
    src: [S.pew, S.scribbr] },
  { id: 'leading', name: 'Leading wording', sev: 'fix',
    looks: 'Phrases that suggest the answer: "don\'t you", "isn\'t it", "wouldn\'t you agree", "how much do you love", "most people say", "experts say", "is the best".',
    why: 'Wording that hints at the expected answer pushes people towards it. Pew notes that even small wording differences can substantially change answers.',
    fix: 'Ask neutrally and name both sides, or ask an open question.',
    ex: ['Don\'t you agree the new checkout is faster?', 'How would you rate the speed of the new checkout, from very slow to very fast?'],
    src: [S.pew, S.kantar, S.attest] },
  { id: 'loaded', name: 'Loaded or emotive words', sev: 'fix',
    looks: 'About 75 emotive words such as amazing, award-winning, terrible, outrageous, rip-off or wasteful in the question itself.',
    why: 'A single emotive word sets a tone and tells people how the writer feels, so answers drift towards it.',
    fix: 'Replace the word with a neutral description, or remove it.',
    ex: ['How much did you enjoy our amazing new menu?', 'How would you rate the new menu?'],
    src: [S.attest, S.kantar, S.pew], note: 'The word list is a Cognexa heuristic.' },
  { id: 'assume', name: 'Assumes something', sev: 'fix',
    looks: 'Questions that take an experience for granted: "what did you like most", "why do you prefer", "how has it improved".',
    why: 'People who did not like it, or did not use it, have no honest answer, so they pick one anyway or drop out.',
    fix: 'Ask a filter question first, or add "if anything" and offer "none of these".',
    ex: ['What did you like most about our support team?', 'What, if anything, did you like about our support team?'],
    src: [S.attest] },
  { id: 'agree', name: 'Agree or disagree format', sev: 'fix',
    looks: '"Agree", "disagree", "to what extent do you agree".',
    why: 'Agree and disagree questions invite acquiescence, a tendency to agree whatever the statement. Questions with item-specific answers gave better quality data in a 2010 experiment.',
    fix: 'Ask about the thing itself, with answers that describe it.',
    ex: ['To what extent do you agree that the app is easy to use?', 'How easy or difficult is the app to use? Very easy to very difficult.'],
    src: [S.saris, S.pew] },
  { id: 'yesno', name: 'Yes or no answer', sev: 'check',
    looks: 'Questions that start "Do you", "Are you", "Would you", "Is it" and so on, with no "or" and no answer options given.',
    why: 'A yes or no question about an opinion invites people to say yes, and it hides how much or how often. For a plain fact ("Do you own a car?") it is fine.',
    fix: 'Offer balanced alternatives, or ask how much or how often.',
    ex: ['Are you happy with your broadband?', 'How satisfied or dissatisfied are you with your broadband?'],
    src: [S.pew] },
  { id: 'onesided', name: 'One-sided question', sev: 'fix',
    looks: '"How satisfied", "how likely", "how easy" and similar, with no opposite ("dissatisfied", "unlikely", "difficult").',
    why: 'Naming only the positive end suggests that end is normal and nudges answers up.',
    fix: 'Name both ends: "How satisfied or dissatisfied...". If you use a standard measure such as Net Promoter Score, keep its wording so results stay comparable.',
    ex: ['How easy was it to find what you needed?', 'How easy or difficult was it to find what you needed?'],
    src: [S.kantar, S.pew], note: 'The word pairs are a Cognexa heuristic.' },
  { id: 'negative', name: 'Negative or double negative', sev: 'fix',
    looks: 'Two negatives in one question ("not", "never", "don\'t", "no"), or a negative statement people must agree or disagree with.',
    why: 'Negatives are easy to misread. People have to untangle the logic, and some answer the opposite of what they mean.',
    fix: 'Rewrite it in the positive.',
    ex: ['Do you oppose not allowing refunds?', 'Should refunds be allowed? Yes or no.'],
    src: [S.pew] },
  { id: 'absolute', name: 'Absolute words', sev: 'check',
    looks: '"Always", "never", "every", "all", "ever", "none", "everyone", "nothing".',
    why: 'Few people always or never do anything, so an absolute question leaves no room for the honest answer, which is usually "most of the time".',
    fix: 'Ask how often, within a time frame.',
    ex: ['Do you always read reviews before buying?', 'Of your last five online purchases, how many did you read reviews for?'],
    src: [S.monkey], note: 'The word list is a Cognexa heuristic.' },
  { id: 'future', name: 'Future intention', sev: 'fix',
    looks: '"Would you buy", "would you pay", "would you use", "how likely are you to buy", "do you plan to".',
    why: 'What people say they will do is a weak guide to what they do. Psychologists call it the intention-behaviour gap (Sheeran, 2002, European Review of Social Psychology). Price questions are especially prone to it.',
    fix: 'Ask about past behaviour: "When did you last buy...", "What did you pay...".',
    ex: ['Would you pay £10 a month for this?', 'What do you pay now, each month, for the tools you use for this?'],
    src: [S.methods] },
  { id: 'vague', name: 'Vague time frame', sev: 'fix',
    looks: '"Usually", "often", "regularly", "recently", "normally", "how often" with no number of days, weeks or months.',
    why: '"Often" means different things to different people. A defined period makes answers comparable and easier to recall.',
    fix: 'Add a time frame and ask for a number: "In the past 30 days, how many times...".',
    ex: ['How often do you eat out?', 'In the past 7 days, how many times did you eat a meal out?'],
    src: [S.qualtrics], note: 'The word list is a Cognexa heuristic.' },
  { id: 'jargon', name: 'Jargon or abbreviation', sev: 'check',
    looks: 'Abbreviations in capitals (NPS, UX, SKU) and business words such as onboarding, touchpoint, functionality or omnichannel.',
    why: 'People answer the question they think you asked. Unfamiliar terms and abbreviations mean some guess, and you cannot tell which.',
    fix: 'Use the words your customers use. Spell out abbreviations.',
    ex: ['How would you rate the onboarding UX?', 'How easy or difficult was it to set up your account?'],
    src: [S.pew], note: 'The word list is a Cognexa heuristic.' },
  { id: 'readability', name: 'Hard to read', sev: 'check',
    looks: 'More than 25 words, or a Flesch Reading Ease score below 50 for questions of 12 words or more.',
    why: 'Long, complex questions are skimmed and misread, especially on phones.',
    fix: 'Shorten it, use plain words, and move any context into a short line before the question.',
    ex: ['Considering all aspects of your recent interaction with our organisation, including communication, responsiveness and resolution, how would you evaluate it overall?', 'Overall, how would you rate your last contact with us?'],
    src: [S.flesch, S.pew], note: 'The 25-word and score-of-50 thresholds are Cognexa defaults. Syllables are counted with a simple rule, so the score is approximate.' },
  { id: 'sensitive', name: 'Sensitive topic', sev: 'check',
    looks: 'Topics such as income, debt, alcohol, drugs, tax, weight, religion or voting.',
    why: 'People tend to under-report some behaviour, such as alcohol and drug use, to look good. Pew lists these among the topics where answers are understated.',
    fix: 'Keep the survey anonymous, ask in ranges, and offer "prefer not to say".',
    ex: ['How much do you earn?', 'Which band is your household income in? Include "prefer not to say".'],
    src: [S.pew] },
  { id: 'scale', name: 'Unbalanced answer scale', sev: 'fix',
    looks: 'Answer options with more positive than negative choices, or the other way round (only checked when you include the options).',
    why: 'An unbalanced scale gives one side more room, so answers drift towards it.',
    fix: 'Use the same number of positive and negative options, with a clear middle if you want one.',
    ex: ['Excellent / Very good / Good / Poor', 'Very good / Good / Neither good nor poor / Poor / Very poor'],
    src: [S.kantar], note: 'How options are sorted into positive and negative is a Cognexa heuristic.' },
  { id: 'ranges', name: 'Overlapping or missing ranges', sev: 'fix',
    looks: 'Number ranges that share a value (18 to 25, 25 to 34), leave a gap, or have no top option (only checked when you include the options).',
    why: 'A 25-year-old fits two answers, a gap leaves some people nowhere to go, and both distort the counts.',
    fix: 'Make ranges meet without sharing a value (18 to 24, 25 to 34) and add an open top option ("65 or over").',
    ex: ['18-25 / 25-35 / 35-45', 'Under 18 / 18-24 / 25-34 / 35-44 / 45 or over'],
    src: [S.alchemer] },
];
export const RULE = Object.fromEntries(RULES.map((r) => [r.id, r]));

/* ---------- word lists ---------- */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (list) => new RegExp(`\\b(?:${list.map(esc).join('|')})\\b`, 'gi');

const LEADING = ['don\'t you', 'doesn\'t it', 'isn\'t it', 'aren\'t you', 'aren\'t they', 'wouldn\'t you', 'wouldn\'t it', 'won\'t you', 'didn\'t you', 'shouldn\'t we', 'shouldn\'t you', 'wasn\'t it', 'would you agree', 'how much do you love', 'how much did you love', 'how great', 'how amazing', 'how wonderful', 'how much better', 'how much easier', 'most people say', 'most people think', 'most people agree', 'most people prefer', 'many people say', 'many people think', 'many people agree', 'most customers say', 'most of our customers', 'everyone knows', 'experts say', 'experts agree', 'experts recommend', 'doctors recommend', 'studies show', 'research shows', 'as you know', 'as you may know', 'obviously', 'surely', 'of course', 'is the best', 'are the best', 'was the best', 'as the best', 'is the leading', 'is the most popular', 'are the most popular', 'like most people', 'like other customers'];
const TAG_END = /,\s*(?:(?:don't|doesn't|isn't|aren't|wasn't|weren't|won't|wouldn't|didn't|haven't|hasn't|can't|shouldn't)\s+(?:you|it|they|we|he|she|there|i)|right|correct|yes)\s*\?\s*$/i;
const LOADED = ['amazing', 'awesome', 'incredible', 'fantastic', 'wonderful', 'brilliant', 'superb', 'outstanding', 'stunning', 'perfect', 'delightful', 'terrific', 'fabulous', 'exceptional', 'phenomenal', 'remarkable', 'revolutionary', 'innovative', 'cutting-edge', 'world-class', 'best-in-class', 'award-winning', 'industry-leading', 'market-leading', 'state-of-the-art', 'unbeatable', 'unrivalled', 'unrivaled', 'beloved', 'trusted', 'generous', 'terrible', 'awful', 'horrible', 'horrendous', 'dreadful', 'disgusting', 'pathetic', 'ridiculous', 'outrageous', 'scandalous', 'shameful', 'appalling', 'atrocious', 'unfair', 'greedy', 'wasteful', 'lazy', 'useless', 'worthless', 'pointless', 'rip-off', 'ripoff', 'overpriced', 'bloated', 'clunky', 'outdated', 'annoying', 'frustrating', 'painful', 'nightmare', 'disaster', 'disastrous', 'crisis', 'harmful', 'toxic', 'reckless', 'irresponsible', 'unacceptable', 'inexcusable', 'radical', 'hate', 'hated', 'love', 'loved'];
const AGREE = /\b(?:dis)?agree(?:s|d|ment)?\b/gi;
const OPINION = /\b(?:like|enjoy|love|think|feel|believe|trust|prefer|find|happy|satisfied|pleased|agree|recommend|say|consider|want|worth|good|easy|useful|helpful|value|important)\b/i;
const YESNO_START = /^(?:[^,?]{0,60},\s*)?(?:do|does|did|are|is|was|were|would|will|have|has|had|can|could|should|shall|may|might)\s+(?:you|your|it|this|that|they|we|the|our|there|these|those|any|anyone)\b/i;
const ONESIDED = { satisfied: ['dissatisfied', 'unsatisfied'], likely: ['unlikely'], easy: ['difficult', 'hard'], happy: ['unhappy'], helpful: ['unhelpful'], important: ['unimportant'], useful: ['useless', 'not useful'], good: ['bad', 'poor'], effective: ['ineffective'], clear: ['unclear', 'confusing'], comfortable: ['uncomfortable'], confident: ['unconfident', 'not confident'], interested: ['uninterested', 'not interested'], valuable: ['not valuable', 'worthless'], fair: ['unfair'], convenient: ['inconvenient'], relevant: ['irrelevant'], pleased: ['displeased'], appealing: ['unappealing'], attractive: ['unattractive'], trustworthy: ['untrustworthy'], reliable: ['unreliable'], accurate: ['inaccurate'], simple: ['complicated', 'complex', 'difficult'], fast: ['slow'], quick: ['slow'] };
const ONESIDED_RE = new RegExp(`\\bhow\\s+(?:very\\s+|much\\s+|well\\s+)?(${Object.keys(ONESIDED).join('|')})\\b`, 'gi');
const NEG = /\b(?:not|never|no|none|nobody|nothing|neither|nor|cannot|can't|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|won't|wouldn't|shouldn't|couldn't|haven't|hasn't|hadn't|without)\b/gi;
const ABSOLUTE = /\b(?:always|never|every|everyone|everybody|everything|all|ever|none|nobody|nothing)\b/gi;
const ABS_SKIP = /\b(?:at all|all that apply|all of the following|all the following|above all|if ever|first ever|of all time)\b/gi;
const FUTURE = ['would you buy', 'would you pay', 'would you use', 'would you try', 'would you switch', 'would you sign up', 'would you subscribe', 'would you order', 'would you purchase', 'would you upgrade', 'would you recommend', 'would you consider', 'would you be willing', 'would you be interested', 'how much would you pay', 'what would you pay', 'will you buy', 'will you use', 'will you renew', 'do you plan to', 'do you intend to', 'are you planning to', 'are you likely to', 'if we launched', 'if we offered', 'if we introduced'];
const FUTURE_LIKELY = /\bhow likely (?:are you|is it that you would|would you be) to (?:buy|use|pay|try|switch|purchase|order|subscribe|sign up|upgrade|renew|return|visit)\b/gi;
const VAGUE = ['usually', 'often', 'regularly', 'recently', 'normally', 'frequently', 'sometimes', 'occasionally', 'typically', 'generally', 'lately', 'rarely', 'seldom', 'these days', 'nowadays', 'most of the time', 'from time to time', 'a lot', 'how often'];
const TIMEFRAME = /\b(?:(?:in|over|during|within|for) the (?:past|last|previous|next) |(?:past|last|previous) (?:\d+|one|two|three|four|five|six|seven|ten|twelve|thirty|few|week|month|year|day|fortnight)|today|yesterday|this (?:week|month|year|morning)|per (?:day|week|month|year)|a (?:day|week|month|year)|each (?:day|week|month|year)|since \w+|in \d{4}|\d+ (?:days?|weeks?|months?|years?))/i;
const JARGON = ['leverage', 'synergy', 'synergies', 'omnichannel', 'omni-channel', 'touchpoint', 'touchpoints', 'onboarding', 'offboarding', 'user journey', 'customer journey', 'value proposition', 'stakeholder', 'stakeholders', 'bandwidth', 'functionality', 'functionalities', 'usability', 'workflow', 'workflows', 'ecosystem', 'utilise', 'utilize', 'utilisation', 'utilization', 'optimise', 'optimize', 'scalable', 'scalability', 'streamline', 'paradigm', 'holistic', 'deliverables', 'granular', 'actionable', 'end-to-end', 'seamless', 'frictionless', 'robust', 'proposition', 'brand equity', 'engagement', 'retention', 'churn', 'conversion', 'cohort', 'interface', 'integration', 'integrations', 'solution', 'solutions', 'deployment', 'monetisation', 'monetization', 'best practice', 'best practices', 'net promoter'];
const ACRONYM = /\b[A-Z][A-Z0-9&]{1,6}s?\b/g;
const ACRONYM_OK = new Set(['UK', 'US', 'USA', 'UAE', 'EU', 'TV', 'OK', 'ID', 'PIN', 'PDF', 'NHS', 'BBC', 'GP', 'VAT', 'ATM', 'SMS', 'PC', 'AM', 'PM', 'DIY', 'CEO', 'CV', 'DVD', 'CD', 'MP', 'MPS', 'GCSE', 'GCSES', 'NYC', 'LA', 'IT', 'HR', 'COVID', 'MOT', 'KSA', 'GCC', 'DM', 'DMS', 'Q', 'A', 'B', 'C', 'I']);
const SENSITIVE = ['income', 'salary', 'salaries', 'earn', 'earnings', 'wage', 'wages', 'debt', 'debts', 'loan', 'loans', 'savings', 'credit score', 'alcohol', 'drinking', 'drunk', 'drug', 'drugs', 'smoke', 'smoking', 'vape', 'vaping', 'gamble', 'gambling', 'weight', 'religion', 'religious', 'sexual', 'sexuality', 'vote', 'voted', 'voting', 'tax', 'taxes', 'criminal', 'arrested', 'mental health', 'disability', 'ethnicity'];
const ASSUME = [
  /\bhow much (?:did|do) you (?:like|enjoy|appreciate|value)\b/gi,
  /\bwhat (?:did|do) you (?:like|love|enjoy|value|appreciate) (?:most|best)\b/gi,
  /\bwhat (?:is|was) your favou?rite (?:thing|part|feature)\b/gi,
  /\bwhy (?:do|did) you (?:like|love|prefer|enjoy|trust|choose|recommend|value)\b/gi,
  /\bhow (?:has|have|did) [^?,]{1,40}?\b(?:improved?|helped?|benefit(?:t?ed)?|made [^?,]{1,20}? (?:easier|better))\b/gi,
  /\bwhat (?:problems?|issues?) (?:did|does|has|have) [^?]{1,40}?\b(?:solve|fix)\b/gi,
  /\bwhen did you stop\b/gi,
];
const ASSUME_OK = /\b(?:if any|if anything|if at all|if so)\b/i;
const FIXED_PAIRS = new Set(['terms|conditions', 'health|safety', 'research|development', 'fish|chips', 'salt|pepper', 'black|white', 'bed|breakfast', 'rock|roll', 'pros|cons', 'ups|downs', 'back|forth', 'more|more', 'trial|error', 'friends|family', 'family|friends', 'click|collect', 'pick|mix', 'ladies|gentlemen', 'arts|crafts', 'food|drink', 'food|beverage', 'hair|beauty', 'health|beauty', 'q|a', 'r|d', 'marks|spencer', 'procter|gamble', 'johnson|johnson', 'bread|butter', 'law|order', 'peace|quiet', 'over|over', 'again|again', 'here|there', 'now|then', 'buy|sell', 'up|running', 'nice|easy', 'safe|sound', 'black|decker', 'dungeons|dragons', 'cheese|onion', 'sweet|sour', 'fruit|veg', 'fruit|vegetables', 'wear|tear', 'odds|ends', 'bits|pieces', 'rules|regulations', 'pick|choose']);
const OPPOSITE_PAIRS = new Set(['agree|disagree', 'likely|unlikely', 'satisfied|dissatisfied', 'satisfied|unsatisfied', 'easy|difficult', 'easy|hard', 'good|bad', 'good|poor', 'better|worse', 'more|less', 'more|fewer', 'yes|no', 'favour|oppose', 'favor|oppose', 'support|oppose', 'approve|disapprove', 'positive|negative', 'increase|decrease', 'higher|lower', 'up|down', 'true|false', 'agree|not', 'like|dislike', 'fast|slow', 'clear|unclear', 'helpful|unhelpful', 'happy|unhappy', 'important|unimportant', 'fair|unfair', 'well|badly', 'valuable|worthless', 'useful|useless']);
const RATING = /\b(?:how (?:satisfied|happy|likely|easy|difficult|important|useful|helpful|good|well|clear|confident|fair|would you rate|do you rate|would you describe)|rate|rating|score|agree|disagree)\b/i;
const CHOICE_START = /^(?:which|select|tick|choose|rank|please (?:select|tick|choose|rank)|what is your (?:age|gender|role|job)|are you (?:male|female|a|an))\b/i;
const POS_OPT = /\b(?:excellent|outstanding|exceptional|superb|very good|good|great|satisfied|agree|likely|easy|helpful|important|useful|happy|pleased|positive|love|like|better|best|clear|effective|reliable|appealing|convenient|relevant|comfortable|valuable|always|often|very|extremely)\b/i;
const NEG_OPT = /\b(?:not|no|never|poor|bad|terrible|awful|worse|worst|difficult|hard|hate|dislike|disagree|dissatisfied|unsatisfied|unlikely|unhappy|unhelpful|unimportant|useless|negative|disappointed|disappointing|unacceptable|inadequate|unclear|ineffective|unreliable|unappealing|inconvenient|irrelevant|uncomfortable|rarely|seldom)\b/i;
const MID_OPT = /\b(?:neither|neutral|no opinion|don't know|do not know|not sure|unsure|n\/a|not applicable|prefer not|undecided|average|fair|okay|ok|about the same|mixed|sometimes|no difference|indifferent)\b/i;

/* ---------- text helpers ---------- */
const norm = (s) => s.replace(/[\u2018\u2019\u02bc]/g, '\'').replace(/[\u201c\u201d]/g, '"');
function all(re, s) {
  const out = [];
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(s))) { out.push([m.index, m.index + m[0].length, m[0]]); if (m[0] === '') re.lastIndex++; }
  return out;
}
const inside = (a, spans) => spans.some(([s, e]) => a[0] >= s && a[1] <= e);
const tokens = (s) => s.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
const wordBefore = (s, i) => ((s.slice(0, i).toLowerCase().match(/([a-z]+)[^a-z]*$/) || [])[1] || '');
const wordAfter = (s, i) => ((s.slice(i).toLowerCase().match(/^[^a-z]*([a-z]+)/) || [])[1] || '');

/** Syllables by vowel groups (a, e, i, o, u, y), minus a silent final "e", at least one. Approximate by design. */
export function syllables(word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  let n = (w.match(/[aeiouy]+/g) || []).length;
  if (w.length > 2 && w.endsWith('e') && !/[^aeiouy]le$/.test(w) && !/[aeiouy]e$/.test(w)) n--;
  return Math.max(1, n);
}

/** Flesch Reading Ease = 206.835 - 1.015 x (words / sentences) - 84.6 x (syllables / words). Number tokens are skipped. */
export function flesch(text) {
  const w = tokens(text);
  if (!w.length) return { words: 0, sentences: 0, syllables: 0, score: NaN };
  const sentences = Math.max(1, (String(text).match(/[.!?]+(?=\s|$)/g) || []).length);
  const syl = w.reduce((t, x) => t + syllables(x), 0);
  return { words: w.length, sentences, syllables: syl, score: 206.835 - 1.015 * (w.length / sentences) - 84.6 * (syl / w.length) };
}

/* ---------- parsing ---------- */
const OPT_LINE = /^\s*(?:[-*\u2022\u00b7\u25cb\u25a1\u2610\u2013\u2014]|\(\s?\)|\[\s?\]|[a-h][).])\s*/i;
const NUMBERING = /^\s*(?:q(?:uestion)?\s*\d+\s*[.:)]?|\d+\s*[.):]|\d+\s+[-\u2013\u2014]\s)\s*/i;
const splitOpts = (s) => s.split(/\s*[/|;]\s*/).map((x) => x.trim()).filter(Boolean);

/** Splits pasted text into questions. Answer options: lines starting with a dash, bullet, box or "a)", indented lines, or a bracketed list after the question ("(Good / Poor)"). */
export function parse(text) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  const qs = [];
  let used = 0, truncated = false;
  for (const raw of lines) {
    if (!raw.trim()) continue;
    if (++used > MAX_LINES) { truncated = true; break; }
    const last = qs[qs.length - 1];
    if (last && (OPT_LINE.test(raw) || /^\s{2,}|^\t/.test(raw))) { last.options.push(raw.replace(OPT_LINE, '').trim()); continue; }
    let stem = norm(raw.replace(NUMBERING, '').trim());
    let options = [];
    const br = stem.match(/^(.*?)\s*[([]([^()[\]]*[/|][^()[\]]*)[)\]]\s*\.?$/);
    if (br && br[1].trim()) { stem = br[1].trim(); options = splitOpts(br[2]); }
    else {
      const q = stem.lastIndexOf('?');
      if (q > 0 && q < stem.length - 1 && /[/|]/.test(stem.slice(q + 1))) { options = splitOpts(stem.slice(q + 1)); stem = stem.slice(0, q + 1); }
    }
    qs.push({ text: stem, options });
  }
  return { questions: qs, truncated };
}

/* ---------- rules on one question ---------- */
function checkDouble(s) {
  if (CHOICE_START.test(s)) return [];
  const quoted = all(/"[^"]*"|(?:^|\s)'[^']{2,}'(?=[\s?.,!]|$)/g, s).map(([a, b]) => [a, b]);
  const hits = [];
  for (const m of all(/\b(?:and\/or|and|as well as|plus|along with|together with)\b|\s&\s/gi, s)) {
    if (inside(m, quoted)) continue;
    const pre = s.slice(0, m[0]), post = s.slice(m[1]);
    if (/\bbetween\b[^,;?]*$/i.test(pre)) continue;
    if (/\d\s*%?\s*$/.test(pre) && /^\s*[£$€]?\d/.test(post)) continue;
    const a = wordBefore(s, m[0]), b = wordAfter(s, m[1]);
    if (FIXED_PAIRS.has(`${a}|${b}`)) continue;
    hits.push(m);
  }
  if (RATING.test(s)) {
    for (const m of all(/\bor\b/gi, s)) {
      if (inside(m, quoted)) continue;
      const a = wordBefore(s, m[0]), b = wordAfter(s, m[1]);
      if (b === 'not' || b === 'neither') continue;
      if (OPPOSITE_PAIRS.has(`${a}|${b}`) || OPPOSITE_PAIRS.has(`${b}|${a}`) || [`un${a}`, `dis${a}`, `in${a}`, `im${a}`, `ir${a}`, `il${a}`].includes(b) || [`un${b}`, `dis${b}`].includes(a)) continue;
      hits.push(m);
    }
  }
  return hits;
}

function splitSuggestion(s) {
  const m = s.match(/^(.*\b(?:with|about|of|for|on|in|by|to|rate|describe)\s+(?:the |our |your |this |their |its |these |my )?)([^?,]{1,40}?)\s+(?:and|&|as well as|plus)\s+(?:the |our |your |their |its |my )?([^?,]{1,40}?)(\s*\?)?$/i);
  if (!m || /\band\b/i.test(m[2])) return '';
  const end = m[4] ? '?' : '';
  return `${m[1]}${m[2]}${end} Then: ${m[1]}${m[3]}${end}`;
}

/** Runs every rule on one parsed question. Returns flags in rule order: { id, hits: [[start, end, text]], detail, suggest }. */
export function checkQuestion(q) {
  const s = norm(typeof q === 'string' ? q : q.text);
  const options = (typeof q === 'string' ? [] : q.options) || [];
  const flags = {};
  const add = (id, hits = [], detail = '', suggest = '') => { flags[id] = { id, hits, detail, suggest }; };

  // leading (also covers tag questions such as "..., isn't it?")
  const lead = all(words(LEADING), s).filter((h) => !(/^(?:is|are|was) /i.test(h[2]) && /^(?:what|which|when|where|who|how)$/.test(wordBefore(s, h[0]))));
  const tag = s.match(TAG_END);
  if (tag) lead.push([tag.index, s.length, tag[0]]);
  if (lead.length) add('leading', lead, `Suggests the answer: ${lead.map((h) => `"${h[2].replace(/^,\s*/, '').trim()}"`).join(', ')}.`);

  const loaded = all(words(LOADED), s);
  if (loaded.length) add('loaded', loaded, `Emotive: ${loaded.map((h) => `"${h[2]}"`).join(', ')}.`);

  if (!ASSUME_OK.test(s)) {
    const as = ASSUME.flatMap((re) => all(re, s));
    if (as.length) add('assume', as, `Takes for granted: "${as[0][2]}".`);
  }

  const agree = all(AGREE, s);
  if (agree.length) add('agree', agree);

  const dbl = checkDouble(s);
  if (dbl.length) add('double', dbl, `Joined by ${[...new Set(dbl.map((h) => `"${h[2].trim()}"`))].join(', ')}. Check whether the parts are separate things.`, splitSuggestion(s));

  const fut = [...all(words(FUTURE), s), ...all(FUTURE_LIKELY, s)];
  if (fut.length) add('future', fut);

  // one-sided stems, unless the opposite end is named anywhere in the question or its options
  const hay = `${s} ${options.join(' ')}`.toLowerCase();
  const one = all(ONESIDED_RE, s).filter((h) => { const k = h[2].toLowerCase().split(/\s+/).pop(); return !ONESIDED[k].some((o) => new RegExp(`\\b${o}\\b`).test(hay)); });
  if (one.length) {
    const k = one[0][2].toLowerCase().split(/\s+/).pop();
    const opp = ONESIDED[k][0];
    const sug = s.slice(0, one[0][1]) + ` or ${opp}` + s.slice(one[0][1]);
    add('onesided', one, `Names "${k}" but not "${opp}".`, sug);
  }

  // negatives: ignore the ones inside leading tags and scale phrases
  const skipNeg = [...lead.map(([a, b]) => [a, b]), ...all(/\b(?:not at all|or not|whether or not|no one else)\b/gi, s).map(([a, b]) => [a, b])];
  const neg = all(NEG, s).filter((h) => !inside(h, skipNeg));
  if (neg.length >= 2) add('negative', neg, `${neg.length} negatives in one question.`);
  else if (neg.length === 1 && flags.agree) add('negative', neg, 'A negative statement in an agree or disagree question.');

  const skipAbs = all(ABS_SKIP, s).map(([a, b]) => [a, b]);
  const abs = all(ABSOLUTE, s).filter((h) => !inside(h, skipAbs));
  if (abs.length) add('absolute', abs);

  if (!TIMEFRAME.test(s)) {
    const v = all(words(VAGUE), s);
    if (v.length) add('vague', v, 'No time frame such as "in the past 30 days".');
  }

  const jar = [...all(words(JARGON), s), ...all(ACRONYM, s).filter((h) => {
    const k = h[2].replace(/s$/, '');
    if (ACRONYM_OK.has(h[2]) || ACRONYM_OK.has(k)) return false;
    if (s.slice(Math.max(0, h[0] - 1), h[0]) === '(' && s.slice(h[1], h[1] + 1) === ')') return false; // spelled out just before
    return !(s === s.toUpperCase());
  })].sort((a, b) => a[0] - b[0]);
  if (jar.length) add('jargon', jar, `Check that your respondents use: ${[...new Set(jar.map((h) => `"${h[2]}"`))].join(', ')}.`);

  const fr = flesch(s);
  if (fr.words > 25) add('readability', [], `${fr.words} words.`);
  else if (fr.words >= 12 && fr.score < 50) add('readability', [], `Reading ease about ${Math.round(fr.score)} (50 or more is easier).`);

  const sen = all(words(SENSITIVE), s);
  if (sen.length) add('sensitive', sen);

  // yes or no: only when nothing more specific explains the problem, and no answer options were given
  if (!options.length && YESNO_START.test(s) && !/\bor\b/i.test(s) && !flags.leading && !flags.future && !flags.agree) {
    add('yesno', [], OPINION.test(s) ? 'Asks for an opinion with a yes or no answer.' : 'Asks for a yes or no answer.');
  }

  if (options.length) {
    const sc = scaleBalance(options);
    if (sc) add('scale', [], sc);
    const rg = rangeIssues(options);
    if (rg) add('ranges', [], rg);
  }

  return RULES.map((r) => flags[r.id]).filter(Boolean).map((f) => ({ ...f, sev: f.id === 'yesno' && OPINION.test(s) ? 'fix' : RULE[f.id].sev }));
}

/** Counts positive, negative and middle options. Returns a message when a scale of 3+ options is lopsided. */
export function scaleBalance(options) {
  let pos = 0, neg = 0, mid = 0, other = 0;
  for (const o of options) {
    const t = norm(o);
    if (MID_OPT.test(t) && !/\b(?:very|extremely)\b/i.test(t)) mid++;
    else if (NEG_OPT.test(t)) neg++;
    else if (POS_OPT.test(t)) pos++;
    else other++;
  }
  if (pos + neg + mid < 3 || other > 1 || (pos === 0 && neg === 0)) return '';
  if (pos === neg) return '';
  return `${pos} positive, ${neg} negative${mid ? `, ${mid} middle` : ''} option${pos + neg + mid === 1 ? '' : 's'}.`;
}

const num = (x) => parseFloat(String(x).replace(/,/g, ''));
/** Finds overlapping ranges, gaps between ranges and a missing open top option. */
export function rangeIssues(options) {
  const R = [];
  for (const o of options) {
    const t = norm(o).toLowerCase();
    let m;
    if ((m = t.match(/(?:under|less than|below|up to|fewer than|younger than)\s*[£$€]?\s*(\d[\d,]*(?:\.\d+)?)/))) R.push({ lo: -Infinity, hi: num(m[1]), open: 'hi', label: o });
    else if ((m = t.match(/[£$€]?\s*(\d[\d,]*(?:\.\d+)?)\s*(?:\+|or (?:more|over|older|above)|and (?:over|above|older)|plus)/)) || (m = t.match(/(?:over|more than|above|at least|older than)\s*[£$€]?\s*(\d[\d,]*(?:\.\d+)?)/))) R.push({ lo: num(m[1]), hi: Infinity, label: o });
    else if ((m = t.match(/[£$€]?\s*(\d[\d,]*(?:\.\d+)?)\s*(?:-|\u2013|\u2014|to)\s*[£$€]?\s*(\d[\d,]*(?:\.\d+)?)/))) R.push({ lo: num(m[1]), hi: num(m[2]), label: o });
  }
  if (R.length < 2) return '';
  const ints = R.every((r) => (!Number.isFinite(r.lo) || Number.isInteger(r.lo)) && (!Number.isFinite(r.hi) || Number.isInteger(r.hi)));
  const sorted = [...R].sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  const issues = [];
  for (let i = 1; i < sorted.length; i++) {
    const p = sorted[i - 1], c = sorted[i];
    const overlap = p.open === 'hi' ? c.lo < p.hi : c.lo <= p.hi;
    if (overlap) issues.push(`"${p.label}" and "${c.label}" overlap`);
    else {
      const step = p.open === 'hi' ? 0 : ints ? 1 : 0.01;
      if (c.lo - p.hi > step + 1e-9) issues.push(`nothing covers the values between "${p.label}" and "${c.label}"`);
    }
  }
  if (!R.some((r) => r.hi === Infinity)) issues.push(`no option above "${sorted[sorted.length - 1].label}"`);
  if (!issues.length) return '';
  const msg = issues.join('; ');
  return msg.charAt(0).toUpperCase() + msg.slice(1) + '.';
}

/** Checks pasted text. Returns the questions with their flags, counts per rule and totals. */
export function check(text) {
  const { questions, truncated } = parse(text);
  const out = questions.map((q) => ({ ...q, flags: checkQuestion(q) }));
  const counts = Object.fromEntries(RULES.map((r) => [r.id, out.filter((q) => q.flags.some((f) => f.id === r.id)).length]));
  return { questions: out, counts, flagged: out.filter((q) => q.flags.length).length, truncated };
}

/** Plain-text report for copying or downloading. */
export function report(res, { url = '' } = {}) {
  const L = ['Survey question bias check', `${res.questions.length} question${res.questions.length === 1 ? '' : 's'} checked, ${res.flagged} with something to look at.`, ''];
  res.questions.forEach((q, i) => {
    L.push(`${i + 1}. ${q.text}`);
    if (q.options.length) L.push(`   Options: ${q.options.join(' / ')}`);
    if (!q.flags.length) L.push('   No wording issues found. Answer scale, order and sampling still need a human check.');
    for (const f of q.flags) {
      const r = RULE[f.id];
      L.push(`   [${f.sev === 'fix' ? 'Fix' : 'Check'}] ${r.name}. ${f.detail ? f.detail + ' ' : ''}${r.why}`);
      L.push(`   Better: ${r.fix}`);
      if (f.suggest) L.push(`   Possible rewrite: ${f.suggest}`);
      L.push(`   Source: ${r.src.map(([t, u]) => `${t} (${u.startsWith('/') ? 'https://cognexadigital.com' + u : u})`).join('; ')}`);
    }
    L.push('');
  });
  L.push('This tool checks wording patterns only. Pilot your survey with real people before you send it.');
  if (url) L.push(`Checked with the survey question bias checker: ${url}`);
  return L.join('\n');
}

export const EXAMPLES = [
  'How satisfied are you with our prices and delivery?',
  'Don\'t you agree our new app is amazing?',
  'Would you buy this product if it cost £20?',
  'Do you usually shop online?',
  'I never find it hard not to use the app.',
  'What did you like most about our award-winning support team?',
  'How would you rate the onboarding UX? (Excellent / Very good / Good / Poor)',
  'How old are you?\n- 18-25\n- 25-34\n- 35-44\n- 45-54',
  'In the past 30 days, how many times did you order groceries online?',
].join('\n');

/* ---------- page UI ---------- */
if (typeof document !== 'undefined') {
  const root = document.querySelector('[data-sqc]');
  if (root) {
    const $ = (s) => root.querySelector(s);
    const ta = $('#sqc-in'), out = $('[data-out]'), sum = $('[data-sum]'), list = $('[data-list]'), count = $('[data-lines]'), acts = $('[data-acts]');
    const h = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    let last = null, live = false, timer = 0;

    function marked(text, flags) {
      const spans = flags.flatMap((f) => f.hits.map(([a, b]) => [a, b])).sort((x, y) => x[0] - y[0]);
      const merged = [];
      for (const sp of spans) { const p = merged[merged.length - 1]; if (p && sp[0] <= p[1]) p[1] = Math.max(p[1], sp[1]); else merged.push([...sp]); }
      let html = '', i = 0;
      for (const [a, b] of merged) { html += h(text.slice(i, a)) + `<mark>${h(text.slice(a, b))}</mark>`; i = b; }
      return html + h(text.slice(i));
    }
    const src = (r) => r.src.map(([t, u]) => `<a href="${h(u)}"${u.startsWith('/') ? '' : ' rel="noopener" target="_blank"'}>${h(t)}</a>`).join(', ');

    function lines() { return ta.value.split(/\r?\n/).filter((x) => x.trim()).length; }
    function updateCount() { const n = lines(); count.textContent = `${n} of ${MAX_LINES} lines`; count.classList.toggle('is-over', n > MAX_LINES); }

    function run() {
      const res = check(ta.value);
      last = res;
      out.hidden = false;
      if (!res.questions.length) { sum.innerHTML = '<p class="sqc-none">Paste at least one question to check.</p>'; list.innerHTML = ''; acts.hidden = true; return; }
      const rows = RULES.filter((r) => res.counts[r.id]).map((r) => `<li><span>${h(r.name)}</span><b>${res.counts[r.id]}</b></li>`).join('');
      const n = res.questions.length;
      sum.innerHTML = `<p class="sqc-tot"><b>${res.flagged}</b> of ${n} question${n === 1 ? '' : 's'} ${res.flagged === 1 ? 'has' : 'have'} something to look at.</p>${rows ? `<ul class="sqc-counts" aria-label="Questions flagged by each check">${rows}</ul>` : ''}${res.truncated ? `<p class="sqc-trunc">Only the first ${MAX_LINES} lines were checked.</p>` : ''}`;
      list.innerHTML = res.questions.map((q, i) => `<li class="sqc-q${q.flags.length ? '' : ' is-ok'}">
  <p class="sqc-qn">Question ${i + 1}</p>
  <p class="sqc-qt">${marked(q.text, q.flags)}</p>${q.options.length ? `<p class="sqc-opts"><span>Options:</span> ${q.options.map(h).join(' / ')}</p>` : ''}
  ${q.flags.length ? `<ul class="sqc-fl">${q.flags.map((f) => { const r = RULE[f.id]; return `<li class="sqc-f">
    <p class="sqc-fh"><span class="sqc-sev sqc-${f.sev}">${f.sev === 'fix' ? 'Fix' : 'Check'}</span> <span class="sqc-fname">${h(r.name)}</span></p>
    <p>${f.detail ? `${h(f.detail)} ` : ''}${h(r.why)}</p>
    <p><b>Better:</b> ${h(r.fix)}</p>${f.suggest ? `<p class="sqc-sug"><b>Possible rewrite:</b> ${h(f.suggest)}</p>` : `<p class="sqc-ex"><b>Example:</b> "${h(r.ex[0])}" becomes "${h(r.ex[1])}"</p>`}
    <p class="sqc-src">Source: ${src(r)}${r.note ? `. ${h(r.note)}` : ''}</p>
  </li>`; }).join('')}</ul>` : '<p class="sqc-okmsg">No wording issues found. Answer scale, order and sampling still need a human check.</p>'}
</li>`).join('');
      acts.hidden = false;
    }

    root.addEventListener('submit', (e) => { e.preventDefault(); live = true; run(); out.focus({ preventScroll: false }); });
    ta.addEventListener('input', () => { updateCount(); if (!live) return; clearTimeout(timer); timer = setTimeout(run, 250); });
    $('[data-ex]').addEventListener('click', () => { ta.value = EXAMPLES; updateCount(); live = true; run(); });
    $('[data-clear]').addEventListener('click', () => { ta.value = ''; updateCount(); live = false; out.hidden = true; last = null; ta.focus(); });
    const status = $('[data-status]');
    const say = (t) => { status.textContent = t; setTimeout(() => { if (status.textContent === t) status.textContent = ''; }, 2500); };
    $('[data-copyrep]').addEventListener('click', async () => {
      if (!last) return;
      try { await navigator.clipboard.writeText(report(last, { url: location.origin + location.pathname })); say('Report copied.'); } catch (_) { say('Copy failed. Use the download instead.'); }
    });
    $('[data-dl]').addEventListener('click', () => {
      if (!last) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([report(last, { url: location.origin + location.pathname })], { type: 'text/plain;charset=utf-8' }));
      a.download = 'survey-question-check.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say('Report downloaded.');
    });
    // the cite box's copy button is handled by site.js ([data-copy])
    updateCount();
    if (ta.value.trim()) { live = true; run(); }
  }
}
