// Contact-info guard — blocks phone numbers, emails, and off-platform-handle
// fishing from chat messages, status captions, and profile text.
//
// This is a client-side first line of defence (real production apps back
// this with server-side scanning too, since a determined user can always
// find a workaround) — but it catches the overwhelming majority of casual
// attempts: plain digits, spaced-out digits ("98 290 44 xxx"), spelled-out
// digits ("nine eight two..."), plain emails, and spoken-style emails
// ("me at gmail dot com"), plus "WhatsApp me @handle" style redirects.

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

const SPELLED_DIGITS = {
  zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', for: '4',
  five: '5', six: '6', seven: '7', eight: '8', ate: '8', nine: '9',
};

const PLATFORM_RE = /\b(whatsapp|whats\s*app|insta(?:gram)?|snapchat|snap|telegram|facebook|\bfb\b)\b/i;

function normalize(raw) {
  let s = raw.toLowerCase();
  // spoken-style email obfuscation: "me at gmail dot com" -> "me@gmail.com"
  s = s.replace(/\s+\(?at\)?\s+/g, '@').replace(/\s+\(?dot\)?\s+/g, '.');
  // spelled-out digits: "nine eight two" -> "982"
  s = s.replace(/\b(zero|oh|one|two|three|four|for|five|six|seven|eight|ate|nine)\b/g, (w) => SPELLED_DIGITS[w]);
  return s;
}

function extractDigitRuns(text) {
  const matches = text.match(/[+0-9][0-9\-.\s()]{5,}[0-9]/g) || [];
  return matches
    .map((m) => m.replace(/[^0-9]/g, ''))
    .filter((digits) => digits.length >= 7 && digits.length <= 15);
}

export const CONTACT_GUARD_MESSAGES = {
  phone: "For everyone's safety, phone numbers can't be sent in chat yet. Keep it here on Lik a little longer.",
  email: 'Email addresses are hidden in chat for your safety. Stay on Lik until you both feel ready to move.',
  social: "Let's keep the first conversations on Lik — social handles are blocked here for now.",
};

// Returns { blocked: boolean, reason: 'phone' | 'email' | 'social' | null }
export function checkContactInfo(raw) {
  if (!raw || !raw.trim()) return { blocked: false, reason: null };
  const norm = normalize(raw);

  if (EMAIL_RE.test(raw) || EMAIL_RE.test(norm)) {
    return { blocked: true, reason: 'email' };
  }
  if (extractDigitRuns(raw).length > 0 || extractDigitRuns(norm).length > 0) {
    return { blocked: true, reason: 'phone' };
  }
  const hasPlatform = PLATFORM_RE.test(raw);
  const hasHandle = /@\w{3,}/.test(raw);
  const hasShortDigits = /\d{3,}/.test(raw);
  if (hasPlatform && (hasHandle || hasShortDigits)) {
    return { blocked: true, reason: 'social' };
  }
  return { blocked: false, reason: null };
}

export function contactGuardMessage(reason) {
  return CONTACT_GUARD_MESSAGES[reason] || CONTACT_GUARD_MESSAGES.phone;
}
