// Mock data standing in for Lik's backend. Every screen in this app reads
// from here so the whole prototype feels connected without a real API.

// ---------------------------------------------------------------------------
// Demo accounts. Two ready-made logins (one girl, one boy) so the whole app
// can be walked from either side without OTP. Welcome → "Try a demo account".
// ---------------------------------------------------------------------------
export const demoAccounts = {
  girl: {
    id: 'demo_aarti',
    name: 'Aarti',
    gender: 'female',
    age: 26,
    city: 'Jodhpur',
    area: 'Shastri Nagar',
    verified: true,
    intent: 'Marriage-minded',
    plan: 'Free plan',
    phone: '+91 90000 00001',
    bio: 'School teacher by day, kathak student by evening. Family matters to me — so does a good sense of humour.',
  },
  boy: {
    id: 'demo_arjun',
    name: 'Arjun',
    gender: 'male',
    age: 28,
    city: 'Jodhpur',
    area: 'Paota',
    verified: true,
    intent: 'Marriage-minded',
    plan: 'Free plan',
    phone: '+91 90000 00002',
    bio: 'Civil engineer at a solar firm. Weekend cricket, Sunday family lunches, always up for a road trip to Jaisalmer.',
  },
};

// The signed-in user. Mutated in place by setDemoAccount() so every screen
// that imports `me` sees the switch without a state library.
export const me = { ...demoAccounts.girl };

export function setDemoAccount(key) {
  const acc = demoAccounts[key] || demoAccounts.girl;
  Object.keys(me).forEach((k) => delete me[k]);
  Object.assign(me, acc);
}

export const intentOptions = ['Marriage-minded', 'Serious dating', 'Open to both'];

const p = (o) => ({
  verified: true,
  active: false,
  ...o,
  lifestyle: {
    smoking: 'Never', drinking: 'Never', diet: 'Vegetarian',
    marital: 'Never married', children: 'Want kids', profession: o.work, ...(o.lifestyle || {}),
  },
});

// All demo profiles — 6 boys, 6 girls, all Jodhpur.
export const allProfiles = [
  // ---- Boys ----
  p({
    id: 'vikram', gender: 'male', name: 'Vikram', age: 29, work: 'Own business · handicraft export',
    area: 'Ratanada', distance: '4 km', active: true, tags: ['Serious dating', 'Fitness', 'Travels often'],
    bio: 'Third-generation exporter. I travel for trade fairs but Jodhpur is home. Early gym, evening Rao Jodha park walks. Want a partner, not a project.',
    lifestyle: { drinking: 'Socially', diet: 'Non-vegetarian' },
    facts: { height: "5'11\"", education: 'BBA, JNVU', family: 'Business family', languages: 'Marwari, Hindi, English' },
  }),
  p({
    id: 'rohit', gender: 'male', name: 'Rohit', age: 28, work: 'Chartered Accountant',
    area: 'Sardarpura', distance: '2 km', tags: ['Marriage-minded', 'Reader', 'Chai person'],
    bio: 'Numbers at work, novels at night. Same bookshop every Saturday. Looking for someone to argue about endings with.',
    facts: { height: "5'9\"", education: 'CA, ICAI', family: 'Nuclear family · elder sister married', languages: 'Hindi, English' },
  }),
  p({
    id: 'karan', gender: 'male', name: 'Karan', age: 30, work: 'Doctor · AIIMS Jodhpur',
    area: 'Basni', distance: '7 km', active: true, tags: ['Marriage-minded', 'Trekking', 'Music'],
    bio: 'Resident doctor, long shifts, short replies — but I always call back. Guitar on off-days.',
    facts: { height: "6'0\"", education: 'MBBS, MD (pursuing)', family: 'Parents in Pali · one brother', languages: 'Hindi, Marwari, English' },
  }),
  p({
    id: 'aditya', gender: 'male', name: 'Aditya', age: 27, work: 'Software engineer · remote',
    area: 'Chopasni', distance: '11 km', tags: ['Serious dating', 'Gamer', 'Foodie'],
    bio: 'Moved back from Bengaluru to work remote and be near family. Best kachori in town is a debate I will win.',
    lifestyle: { drinking: 'Socially' },
    facts: { height: "5'10\"", education: 'B.Tech, MBM Engineering College', family: 'Nuclear family', languages: 'Hindi, English' },
  }),
  p({
    id: 'siddharth', gender: 'male', name: 'Siddharth', age: 31, work: 'Lawyer · Rajasthan High Court',
    area: 'Civil Lines', distance: '5 km', tags: ['Marriage-minded', 'Debates', 'Heritage walks'],
    bio: 'Advocate. I like old havelis, older music and honest people. Divorced, no kids — happy to talk about it.',
    lifestyle: { marital: 'Divorced', children: 'Open to kids', diet: 'Eggetarian' },
    facts: { height: "5'8\"", education: 'LLB, NLU Jodhpur', family: 'Joint family', languages: 'Hindi, Marwari, English' },
  }),
  p({
    id: 'manish', gender: 'male', name: 'Manish', age: 26, work: 'Government job · Indian Railways',
    area: 'Bhagat ki Kothi', distance: '6 km', tags: ['Marriage-minded', 'Cricket', 'Temple-goer'],
    bio: 'Simple, settled, punctual (railways habit). Want a home with lots of laughter and a balcony garden.',
    facts: { height: "5'7\"", education: 'B.Sc, Lachoo College', family: 'Joint family · two sisters', languages: 'Hindi, Marwari' },
  }),
  // ---- Girls ----
  p({
    id: 'aarushi', gender: 'female', name: 'Aarushi', age: 25, work: 'Dentist',
    area: 'Sardarpura', distance: '2 km', tags: ['Marriage-minded', 'Foodie', 'Reader'],
    bio: 'Clinic in the morning, bookshop in the evening. Looking for someone who can hold a conversation about anything.',
    lifestyle: { children: 'Open to kids' },
    facts: { height: "5'4\"", education: 'BDS, Manipal', family: 'Nuclear family · one younger brother', languages: 'Hindi, English' },
  }),
  p({
    id: 'priya', gender: 'female', name: 'Priya', age: 27, work: 'Software engineer',
    area: 'Chopasni', distance: '11 km', active: true, tags: ['Serious dating', 'Yoga', 'Travel'],
    bio: 'Divorced, no kids, upfront about it. Morning yoga, weekend drives. Looking for something serious and kind.',
    lifestyle: { marital: 'Divorced', drinking: 'Socially', diet: 'Non-vegetarian' },
    facts: { height: "5'5\"", education: 'B.Tech, IIT Jodhpur', family: 'Parents in Jodhpur', languages: 'Hindi, English' },
  }),
  p({
    id: 'nidhi', gender: 'female', name: 'Nidhi', age: 24, work: 'Fashion designer · own label',
    area: 'Paota', distance: '3 km', active: true, tags: ['Marriage-minded', 'Art', 'Block printing'],
    bio: 'Bandhej and block prints are my love language. I will absolutely judge your kurta (kindly).',
    facts: { height: "5'3\"", education: 'NIFT Jodhpur', family: 'Joint family · family textile shop', languages: 'Hindi, Marwari, English' },
  }),
  p({
    id: 'sneha', gender: 'female', name: 'Sneha', age: 26, work: 'Bank officer · SBI',
    area: 'Shastri Nagar', distance: '1 km', tags: ['Marriage-minded', 'Cooking', 'Family-first'],
    bio: 'Bank by day, best dal baati in my family by weekend. Looking for someone grounded and respectful.',
    facts: { height: "5'2\"", education: 'MBA, JNVU', family: 'Nuclear family · one brother', languages: 'Hindi, Marwari, English' },
  }),
  p({
    id: 'kavya', gender: 'female', name: 'Kavya', age: 28, work: 'Assistant professor · English',
    area: 'Ratanada', distance: '4 km', tags: ['Serious dating', 'Poetry', 'Classical music'],
    bio: 'I teach literature and still underline books. Evenings at Mehrangarh, chai at Ghanta Ghar.',
    lifestyle: { children: 'Open to kids' },
    facts: { height: "5'6\"", education: 'PhD (pursuing), JNVU', family: 'Parents are teachers too', languages: 'Hindi, English' },
  }),
  p({
    id: 'meera', gender: 'female', name: 'Meera', age: 25, work: 'Physiotherapist',
    area: 'Basni', distance: '7 km', tags: ['Marriage-minded', 'Fitness', 'Dogs'],
    bio: 'I fix backs for a living. Two indie dogs, one very loud family. Must love both.',
    lifestyle: { diet: 'Eggetarian' },
    facts: { height: "5'5\"", education: 'BPT, Jaipur', family: 'Joint family', languages: 'Hindi, Marwari, English' },
  }),
];

// Discover deck = opposite gender of whoever is signed in.
export function getDiscoverDeck() {
  return allProfiles.filter((x) => x.gender !== me.gender);
}

export function findProfile(id) {
  return allProfiles.find((x) => x.id === id) || getDiscoverDeck()[0];
}

// Kept for older imports — evaluated at load time (girl account).
export const discoverDeck = getDiscoverDeck();

export const likesYouCount = 7;
export const chatsUnreadCount = 1;

// Discover screen: the status-story ring at the top, and the filter chips
// shown under the header (both present in the artifact, both new here).
// Literal prototype values (statusRing, deckChips, likesLeft).
export const statusFriends = [
  { name: 'Aarushi', text: 'Clinic done early. Chai at Shahi?', meta: 'Shastri Nagar · 2h ago', seen: false },
  { name: 'Vikram', text: 'Fair setup day. 300 chairs, one me.', meta: 'Ratanada · 4h ago', seen: false },
  { name: 'Nidhi', text: 'Terrace, tea, 40 pages left.', meta: 'Paota · 6h ago', seen: true },
  { name: 'Karan', text: 'Osian ride at 6 am tomorrow.', meta: 'Chopasni · 9h ago', seen: true },
];
export const deckFilterChips = ['Marriage-minded', '24–32', '12 km', 'Verified only'];
export const dailyLikeQuota = 3;

export const newMatchNames = ['Aarushi', 'Vikram', 'Nidhi', 'Karan'];

// Likes you grid — the prototype's literal list: the first like is
// unlocked, the other five are blurred behind "Unlock".
export const likesGrid = [
  { label: 'Meera, 25 · Sardarpura', locked: false },
  { label: '', locked: true },
  { label: '', locked: true },
  { label: '', locked: true },
  { label: '', locked: true },
  { label: '', locked: true },
];

export const chats = [
  {
    id: 'aarushi',
    name: 'Aarushi',
    preview: '6:30, actually. Serious business.',
    time: '9:41',
    unread: true,
  },
  {
    id: 'vikram',
    name: 'Vikram',
    preview: 'Trade fair till Thursday — coffee Friday?',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 'nidhi',
    name: 'Nidhi',
    preview: 'Sent you the bookshop address 📍',
    time: 'Mon',
    unread: false,
  },
  {
    id: 'karan',
    name: 'Karan',
    preview: 'You: haan bilkul, Osian sounds good',
    time: 'Sun',
    unread: false,
  },
];

// The prototype's full Aarushi thread (after "You matched today, 9:12 am").
export const conversation = {
  aarushi: [
    { id: 1, from: 'them', text: 'Hey! Your profile said Mandore Garden — I go there every Sunday morning.' },
    { id: 2, from: 'me', text: "Then we've walked past each other. 7 am crowd?" },
    { id: 3, from: 'them', text: '6:30, actually. Serious business.' },
  ],
};

export const quickReplies = ['Chai this week?', 'Which area?', 'Send a voice note'];

export const notifications = [
  { id: 1, icon: '♥', title: 'Aarushi liked you back — you matched', time: '9:12 am', unread: true, go: { tab: 'ChatsList' } },
  { id: 2, icon: '◆', title: 'Vikram sent you an interest', time: '8:40 am', unread: true, go: { screen: 'InterestsReceived' } },
  { id: 3, icon: '⚡', title: 'Your Spotlight ended — 41 new profile views', time: 'Yesterday', unread: false, go: { screen: 'SpotlightBoost' } },
  { id: 4, icon: '✓', title: 'KYC verified. Your blue tick is live', time: 'Yesterday', unread: false, go: { tab: 'MyProfile' } },
  { id: 5, icon: '★', title: '3 people liked you this week', time: 'Mon', unread: false, go: { tab: 'LikesYou' } },
  { id: 6, icon: '✉', title: 'Nidhi replied to your status', time: 'Sun', unread: false, go: { tab: 'ChatsList' } },
];

export const interests = [
  { id: 'vikram', name: 'Vikram, 29', meta: 'Own business · Ratanada · 4 km', match: '88% on your must-haves', note: '“Family is keen to meet if we get along. No rush from my side.”' },
  { id: 'karan', name: 'Karan, 31', meta: 'Software engineer · Chopasni · 11 km', match: '74% on your must-haves', note: '“Divorced, no kids, upfront about it. Looking for something serious.”' },
  { id: 'rohit', name: 'Rohit, 28', meta: 'CA · Sardarpura · 2 km', match: '69% on your must-haves', note: '“Saw we both go to the same bookshop. Chai sometime?”' },
];

export const kundliScores = [
  { k: 'Varna', v: '1/1', pct: '100%' },
  { k: 'Bhakoot', v: '7/7', pct: '100%' },
  { k: 'Nadi', v: '6/8', pct: '75%' },
  { k: 'Graha maitri', v: '4/5', pct: '80%' },
  { k: 'Gana', v: '5/6', pct: '83%' },
  { k: 'Tara', v: '2/3', pct: '66%' },
];

export const familyRows = [
  { k: 'Name & age', v: 'Vikram, 29' },
  { k: 'Work', v: 'Handicraft export business' },
  { k: 'Education', v: 'BBA, JNVU Jodhpur' },
  { k: 'Family', v: 'Business family, Ratanada' },
  { k: 'Diet · habits', v: 'Non-veg · no smoking' },
  { k: 'Verification', v: 'KYC verified by Lik' },
];

export const adminStats = [
  { k: 'Open reports', v: '14' },
  { k: 'KYC pending', v: '38' },
  { k: 'Banned 7d', v: '6' },
];

export const moderationQueue = [
  { id: 'user_4821', user: 'user_4821 · Ratanada', sev: 'High', color: '#B4485C', reason: '3 reports: asking for money after match. Account 6 days old, unverified selfie.' },
  { id: 'user_1190', user: 'user_1190 · Paota', sev: 'Medium', color: '#B98A21', reason: 'Photo mismatch flagged by selfie check — needs manual review.' },
  { id: 'user_0773', user: 'user_0773 · Shastri Nagar', sev: 'Low', color: '#8A7F6C', reason: 'Reported for abusive language. First offence, no prior flags.' },
];

export const invites = [
  { name: 'Priya (Sardarpura)', status: 'Verified' },
  { name: 'Rahul (Ratanada)', status: 'Verified' },
  { name: 'Sneha (Paota)', status: 'Signed up' },
  { name: '+91 98290 44xxx', status: 'Invited' },
];

// Lik Gold plans — the prototype's vertical list of four, 1 month preselected.
export const goldPlans = [
  { id: '7d', label: '7-day pass', sub: 'try Gold properly', price: '₹99', perDay: '₹14/day', renew: '₹99 every 7 days' },
  { id: '1m', label: '1 month', sub: 'most popular', price: '₹399', perDay: '₹13/day', renew: '₹399 a month', highlight: true },
  { id: '3m', label: '3 months', sub: 'save 25% · ₹299/mo', price: '₹899', perDay: '₹10/day', renew: '₹899 every 3 months' },
  { id: '12m', label: '12 months', sub: 'best value · ₹208/mo', price: '₹2,499', perDay: '₹7/day', renew: '₹2,499 a year' },
];

export const goldPerks = [
  'See everyone who liked you',
  'Unlimited likes each day',
  'One Spotlight a week — top of the Jodhpur deck for 30 minutes',
  'Undo your last pass',
  "Travel mode when you're out of the city",
];

export const goldFeatures = [
  { label: 'Likes per day', free: '10', gold: '∞' },
  { label: 'See who liked you', free: '1', gold: 'All' },
  { label: 'Stand-out ★', free: '—', gold: '5/wk' },
  { label: 'Spotlight boost', free: '—', gold: '1/wk' },
  { label: 'Undo a pass', free: '—', gold: '✓' },
  { label: 'Read receipts', free: '—', gold: '✓' },
];

export const billingHistory = [
  { label: '24 Aug 2026 · Monthly', price: '₹399' },
  { label: '24 Jul 2026 · Monthly', price: '₹399' },
  { label: '17 Jul 2026 · Spotlight', price: '₹49' },
  { label: '10 Jul 2026 · 7-day pass', price: '₹99' },
];

// Saathi (prototype BOT_START / BOT_CHIPS / botSend reply), literal copy.
export const saathiStart = [
  { id: 's1', from: 'bot', text: 'Namaste Aarti — main Saathi hoon. Profile, conversations, ya kahin milne ka plan: jo poochna hai poocho, Hindi ya English.' },
  { id: 's2', from: 'bot', text: 'Aaj ke liye ek baat: aapki 3 nayi likes hain but koi reply nahi bheja. Chalo pehla message likhein?' },
];

export const saathiChips = [
  { label: 'Write my first message', reply: 'Vikram ke liye: “Aapka Mandore Garden wala jawaab dekha — Sunday 6:30 wale log serious hote hain. Main 7 baje wali hoon, thoda late.” Short, specific, aur unke prompt se juda hua. Bhej doon?' },
  { label: 'Improve my profile', reply: "Teen cheezein: (1) pehli photo mein clinic wali le lo — face clear hai, (2) bio ki last line hata do, generic lag rahi hai, (3) lifestyle mein 'Children' abhi khaali hai — serious log yahi dekhte hain." },
  { label: 'Is this person safe?', reply: 'Vikram ka ID aur selfie dono verified hain, account 4 mahine purana hai, koi report nahi. Phir bhi pehli meeting public jagah rakho — main aapki live location ek dost ko bhej sakti hoon.' },
  { label: 'Plan a first date in Jodhpur', reply: 'Shaam 6 baje, Cafe Sheesh Mahal ke aas-paas: public, shaant, 45 minute ka plan. Agar acha lage to Clock Tower tak walk. Budget ₹600 do logon ka.' },
  { label: 'They stopped replying', reply: 'Do din ho gaye — double text theek hai, par ek hi baar. Kuch aisa: “Chaliye main pehle poochti hoon — is Sunday chai?” Direct sawaal reply ki chance 3x badha deta hai.' },
];

export const saathiFallback = "Samajh gaya. Two things I'd change first — lead with the clinic photo, and cut the last line of your bio. Want me to rewrite it in your own tone?";

export const saathiVoice = {
  timer: '0:42',
  listening: 'Saathi is listening',
  muted: 'Mic muted',
  line: '“Kal shaam ke liye ek acchi jagah batao — first meeting hai.”',
  mutedLine: 'Unmute to keep talking.',
  caption: 'Saathi: For a first meeting, Cafe Sheesh Mahal at 6 — public, quiet, 10 minutes from Sardarpura. Shall I draft the message?',
};
