/**
 * CrazyGuard — pure bot logic shared by the chat API routes.
 * No server-only imports here, so the discussion page can reuse the types/text.
 */

export const BOT_NAME = 'CrazyGuard';

export const CHAT_ROOMS = ['physics', 'chemistry', 'maths', 'biology', 'general'] as const;
export type ChatRoomId = (typeof CHAT_ROOMS)[number];

export type ChatRole = 'owner' | 'admin' | 'moderator' | 'member';

export const ROLE_RANK: Record<ChatRole, number> = { member: 0, moderator: 1, admin: 2, owner: 3 };
export const ROLE_LABEL: Record<ChatRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  moderator: 'Moderator',
  member: 'Member',
};

export interface ProtectionSettings {
  profanity: boolean;
  links: boolean;
  phones: boolean;
  flood: boolean;
  slowModeSec: number;
}

export const DEFAULT_PROTECTION: ProtectionSettings = {
  profanity: true,
  links: true,
  phones: true,
  flood: true,
  slowModeSec: 0,
};

export const RULES_TEXT = `Room rules (please keep it clean & study-only):
1. Subject-related text only — Hinglish is welcome.
2. No spam, links, phone numbers, or vulgar language — the bot auto-deletes these.
3. Explain, don't just drop final answers. Hint first.
4. No rank/score shaming. Doubts are welcome here, however basic.
Type /help to see bot commands.`;

export const HELP_TEXT = `Commands you can use:
• /help — this list
• /rules — room rules
Staff commands (Moderator+):
• /mute <name> [minutes]   • /unmute <name>
• /warn <name>             • /kick <name> (24h mute)
• /clear <n> — delete last n student messages
Admin+ commands:
• /ban <name>  • /unban <name>  • /slowmode <seconds|off>
Owner only:
• /promote <name> moderator|admin
• /demote <name>`;

/* ── content filters (server-enforced) ── */

const PROFANITY = [
  'fuck', 'shit', 'bitch', 'asshole', 'bastard',
  'randi', 'chutiya', 'madarchod', 'bhosdike', 'gandu', 'harami',
];
const LINK_RE = /(https?:\/\/|www\.|\bt\.me\/|telegram\.me\/|\.com\b|\.in\b|\.io\b)/i;
const PHONE_RE = /(\+?91[\s-]?)?\b[6-9]\d{9}\b/;

export function profanityHit(text: string): boolean {
  const t = text.toLowerCase();
  return PROFANITY.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(t));
}

export function capsFlood(text: string): boolean {
  const letters = text.replace(/[^A-Za-z]/g, '');
  if (letters.length < 20) return false;
  const upper = letters.replace(/[^A-Z]/g, '').length;
  return upper / letters.length > 0.7;
}

export function repeatFlood(text: string): boolean {
  return /(.)\1{7,}/.test(text) || /(ha|ho|ok|please|buy|join)\s*(\1\s*){4,}/i.test(`${text} `);
}

/**
 * Returns a human-readable removal reason, or null when the text may post.
 * `recentCount` = this user's messages (incl. deleted attempts) in the room
 * during the last 10 seconds.
 */
export function violationReason(
  text: string,
  settings: ProtectionSettings,
  recentCount: number,
): string | null {
  if (settings.profanity && profanityHit(text)) return 'Vulgar language';
  if (settings.links && LINK_RE.test(text)) return 'External link blocked';
  if (settings.phones && PHONE_RE.test(text)) return 'Phone number blocked';
  if (settings.flood && recentCount > 3) return 'Flood control (too many messages)';
  if (settings.flood && repeatFlood(text)) return 'Spam / repeated text';
  if (settings.flood && capsFlood(text)) return 'SHOUTING (caps flood)';
  return null;
}

/** Match a typed name fragment ("Aarav", "aarav s", "Meera") to a full name. */
export function findMemberName(candidates: string[], query: string): string | null {
  const q = query.trim().toLowerCase().replace(/\.$/, '');
  if (!q) return null;
  return (
    candidates.find((n) => n.toLowerCase() === q) ??
    candidates.find((n) => n.toLowerCase().startsWith(q)) ??
    candidates.find((n) => n.toLowerCase().includes(q)) ??
    null
  );
}

/** Stable anonymous display name per account (identity stays server-side). */
export function anonIdFor(userId: string): string {
  let h = 0;
  for (let i = 0; i < userId.length; i++) h = (h * 31 + userId.charCodeAt(i)) >>> 0;
  return `Student #${1000 + (h % 9000)}`;
}

export function isChatRoomId(v: unknown): v is ChatRoomId {
  return typeof v === 'string' && (CHAT_ROOMS as readonly string[]).includes(v);
}
