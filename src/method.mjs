// The Decision Moment Method: the one named way Cognexa works, used on the homepage, services, the method page and every service page.
export const METHOD_NAME = 'The Decision Moment Method';
export const METHOD_LINE = 'Find the moment people hesitate. Frame why. Make the change. Move the number.';
export const METHOD = [
  { k: 'Find', h: 'Find the moment people hesitate.', p: 'We read the numbers, then watch real behaviour: sessions, interviews, sales calls and support logs. We map the journey and mark where people slow down, stop or turn back.', d: 'A hesitation map: every point where people stall, with the evidence for each.' },
  { k: 'Frame', h: 'Frame why it happens.', p: 'Each pause has a cause: a doubt, an effort, a risk or a habit. We name it, test it against the evidence and rank the pauses by what they cost the business.', d: 'A behavioural diagnosis with prioritised hypotheses and the change each one points to.' },
  { k: 'Make', h: 'Make the change.', p: 'The same team designs and builds what the diagnosis calls for: the message, page, journey, product, campaign or process. Nothing is made that the diagnosis did not ask for.', d: 'The change itself, from copy and design to software, film and media.' },
  { k: 'Move', h: 'Move the number.', p: 'Before any work starts we agree one behaviour and its baseline. After launch we measure it, learn what moved and decide what to change next.', d: 'A measurement plan, the agreed baseline and a readout of what changed.' },
];
// three ways to work with us; the disciplines sit underneath as delivery capability
export const OFFERS = [
  { slug: 'behavioural-diagnosis', name: 'Behavioural Diagnosis', h: 'Find out why customers hesitate.', p: 'A fixed-scope study of one journey, product or process. We find where people stall and why, and hand you a prioritised plan you can act on with us or without us.', stages: 'Find and Frame', svcs: ['consulting'], href: '/services/behavioural-diagnosis/', entry: true },
  { slug: 'experience-redesign', name: 'Experience and conversion redesign', h: 'Change the moment that matters.', p: 'We redesign and build the pages, journeys, products and tools where the diagnosis found the pause, then measure what moved.', stages: 'Make and Move', svcs: ['ux-design', 'web-development', 'software-development'] },
  { slug: 'growth-execution', name: 'Growth and creative execution', h: 'Bring the right people, with the right message.', p: 'Search, content, paid media and film, shaped by what the diagnosis found people need to hear before they act.', stages: 'Make and Move', svcs: ['digital-marketing', 'paid-media', 'video-creation', 'corporate-films'] },
];
