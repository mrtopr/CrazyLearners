/**
 * Cross-device sync for flashcard SRS progress (docs/SRS_SYNC_DESIGN.md).
 *
 * Local state stays the source of truth for rendering: `cl-srs-v1` in
 * localStorage. This module only mirrors it to/from Neon (`srs_progress`
 * table) via the /api/srs routes for signed-in users. Guests never sync.
 *
 * Every export fails soft: signed-out, offline, or server errors degrade
 * to local-only behaviour (null / no-op) instead of throwing into the UI.
 */

export interface SrsProgressEntry {
  box: number; // 1..4 learning, 5 = mastered
  due: string; // yyyy-mm-dd
  updatedAt: string; // client-clock ISO timestamp, set on every mark()
  clientId: string; // per-install id, LWW tie-break
}

/** Local entries may pre-date sync, so the sync fields are optional. */
export interface LocalSrsEntry {
  box: number;
  due: string;
  updatedAt?: string;
  clientId?: string;
}

export type SrsProgressMap = Record<string, SrsProgressEntry>;
export type LocalSrsMap = Record<string, LocalSrsEntry>;

/** Entry shapes accepted by pushProgress (record, list, or [key, entry] pairs). */
export interface PushableSrsEntry extends LocalSrsEntry {
  cardKey?: string;
  card_key?: string;
  key?: string;
  due_on?: string;
  updated_at?: string;
  client_id?: string;
}

export type SrsPushEntryInput = PushableSrsEntry | [string, PushableSrsEntry];

export type PushProgressInput =
  | Record<string, PushableSrsEntry>
  | ReadonlyArray<SrsPushEntryInput>
  | ReadonlyMap<string, PushableSrsEntry>;

const CLIENT_ID_KEY = 'cl-srs-client-id';

let cachedClientId: string | null = null;

function randomId(): string {
  try {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
      return cryptoObj.randomUUID();
    }
  } catch {
    // fall through to the weaker id below
  }
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Per-install client id (LWW tie-break), generated once per browser
 * profile and kept in localStorage. Never synced. Fail-soft: when
 * storage is unavailable an in-memory id is used instead.
 */
export function getClientId(): string {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const existing = window.localStorage.getItem(CLIENT_ID_KEY);
      if (existing) {
        cachedClientId = existing;
        return existing;
      }
      if (cachedClientId) {
        try {
          window.localStorage.setItem(CLIENT_ID_KEY, cachedClientId);
        } catch {
          // storage unavailable — in-memory id still works for this session
        }
        return cachedClientId;
      }
      const id = randomId();
      cachedClientId = id;
      try {
        window.localStorage.setItem(CLIENT_ID_KEY, id);
      } catch {
        // storage unavailable — progress stays in-memory for this session
      }
      return id;
    }
  } catch {
    // fall through to in-memory fallback
  }
  if (!cachedClientId) cachedClientId = randomId();
  return cachedClientId;
}

function isValidDue(due: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(due);
}

/**
 * Validate/normalize one entry from any of the shapes we may meet:
 * local-store entries ({box, due, updatedAt?, clientId?}) and raw DB
 * rows ({box, due_on, updated_at, client_id}). Returns null for
 * malformed entries (box outside 1..5, unparseable due date).
 * A missing/unparseable timestamp is dropped, which makes the entry
 * "legacy": older than any timestamped record during a merge.
 */
function normalizeEntry(raw: unknown): LocalSrsEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const boxRaw = r.box;
  const box = typeof boxRaw === 'number' ? boxRaw : typeof boxRaw === 'string' ? Number(boxRaw) : NaN;
  if (!Number.isInteger(box) || box < 1 || box > 5) return null;

  const dueRaw = r.due ?? r.due_on;
  if (typeof dueRaw !== 'string' || !dueRaw) return null;
  const due = dueRaw.slice(0, 10);
  if (!isValidDue(due)) return null;

  const entry: LocalSrsEntry = { box, due };

  const updatedRaw = r.updatedAt ?? r.updated_at;
  if (typeof updatedRaw === 'string' && updatedRaw && !Number.isNaN(Date.parse(updatedRaw))) {
    entry.updatedAt = updatedRaw;
  }

  const clientRaw = r.clientId ?? r.client_id;
  if (typeof clientRaw === 'string' && clientRaw) {
    entry.clientId = clientRaw;
  }

  return entry;
}

function timestampOf(entry: LocalSrsEntry): number {
  if (!entry.updatedAt) return Number.NEGATIVE_INFINITY;
  const t = Date.parse(entry.updatedAt);
  return Number.isNaN(t) ? Number.NEGATIVE_INFINITY : t;
}

/**
 * Per-card last-write-wins comparison (design section 3.1):
 * greater updatedAt wins; ties go to the greater clientId, then the
 * greater box. Returns > 0 when `a` wins, < 0 when `b` wins, 0 on a
 * full tie. Entries without a timestamp (legacy local rows) are older
 * than any timestamped entry (design section 4.1).
 */
export function compareSrsEntries(a: LocalSrsEntry, b: LocalSrsEntry): number {
  const at = timestampOf(a);
  const bt = timestampOf(b);
  if (at !== bt) return at > bt ? 1 : -1;

  const ac = a.clientId ?? '';
  const bc = b.clientId ?? '';
  if (ac !== bc) return ac > bc ? 1 : -1;

  if (a.box !== b.box) return a.box > b.box ? 1 : -1;

  return 0;
}

/**
 * Merge local and remote progress per card_key: the winning record is
 * kept whole (box and due are never recombined field-by-field).
 * Cards only present on one side are kept (fill-gaps); legacy local
 * entries without a timestamp lose to any remote entry for the same
 * card. Malformed entries on either side are skipped. Pure and
 * fail-soft: null/undefined inputs merge to the other side.
 */
export function mergeProgress(
  local: LocalSrsMap | null | undefined,
  remote: SrsProgressMap | LocalSrsMap | null | undefined,
): LocalSrsMap {
  const merged: LocalSrsMap = {};
  const keys = new Set<string>([
    ...Object.keys(local ?? {}),
    ...Object.keys(remote ?? {}),
  ]);

  for (const key of keys) {
    const localEntry = local?.[key] ? normalizeEntry(local[key]) : null;
    const remoteEntry = remote?.[key] ? normalizeEntry(remote[key]) : null;

    if (localEntry && remoteEntry) {
      merged[key] = compareSrsEntries(localEntry, remoteEntry) >= 0 ? localEntry : remoteEntry;
    } else if (localEntry) {
      merged[key] = localEntry;
    } else if (remoteEntry) {
      merged[key] = remoteEntry;
    }
    // both malformed/absent: card is skipped, never blanks the deck
  }

  return merged;
}

/**
 * Pull all `srs_progress` rows for the signed-in user from /api/srs.
 * The userId argument is accepted for backward compatibility — the server
 * derives the user from the session cookie. Returns null when signed out
 * or on any error; callers simply keep their local store.
 */
export async function loadRemoteProgress(
  _userId?: string,
): Promise<SrsProgressMap | null> {
  void _userId;
  try {
    const res = await fetch('/api/srs', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    const rows: unknown = body?.entries;
    if (!Array.isArray(rows)) return null;

    const result: SrsProgressMap = {};
    for (const row of rows) {
      const entry = normalizeEntry(row);
      if (!entry || !entry.updatedAt) continue; // malformed remote row: skip it
      const r = row as Record<string, unknown>;
      const cardKey = r.card_key ?? r.cardKey ?? r.key;
      if (typeof cardKey !== 'string' || !cardKey) continue;
      result[cardKey] = {
        box: entry.box,
        due: entry.due,
        updatedAt: entry.updatedAt,
        clientId: entry.clientId ?? '',
      };
    }
    return result;
  } catch {
    return null;
  }
}

interface PushRow {
  user_id?: string;
  card_key: string;
  box: number;
  due_on: string;
  updated_at: string;
  client_id: string;
}

function toPushRows(entries: PushProgressInput): Array<[string, PushRow]> {
  const items: Array<[string, unknown]> = [];

  if (entries instanceof Map) {
    for (const [key, value] of entries.entries()) items.push([key, value]);
  } else if (Array.isArray(entries)) {
    for (const item of entries) {
      if (Array.isArray(item) && item.length >= 2 && typeof item[0] === 'string') {
        items.push([item[0], item[1]]);
      } else if (item && typeof item === 'object') {
        const r = item as PushableSrsEntry;
        const key = r.cardKey ?? r.card_key ?? r.key;
        if (typeof key === 'string' && key) items.push([key, item]);
      }
    }
  } else if (entries && typeof entries === 'object') {
    for (const [key, value] of Object.entries(entries)) items.push([key, value]);
  }

  let fallbackClientId: string | null = null;
  const rows: Array<[string, PushRow]> = [];

  for (const [cardKey, raw] of items) {
    const entry = normalizeEntry(raw);
    if (!entry || !cardKey) continue;
    if (!entry.clientId) {
      fallbackClientId ??= getClientId();
      entry.clientId = fallbackClientId;
    }
    rows.push([
      cardKey,
      {
        card_key: cardKey,
        box: entry.box,
        due_on: entry.due,
        updated_at: entry.updatedAt ?? new Date().toISOString(),
        client_id: entry.clientId,
      },
    ]);
  }

  return rows;
}

export function pushProgress(entries: PushProgressInput, userId?: string): Promise<void>;
export function pushProgress(userId: string, entries: PushProgressInput): Promise<void>;
export async function pushProgress(
  entriesOrUserId: PushProgressInput | string,
  maybeUserIdOrEntries?: string | PushProgressInput,
): Promise<void> {
  try {
    let entries: PushProgressInput;
    let userId: string | undefined;
    if (typeof entriesOrUserId === 'string') {
      userId = entriesOrUserId;
      entries = maybeUserIdOrEntries as PushProgressInput;
    } else {
      entries = entriesOrUserId;
      userId = typeof maybeUserIdOrEntries === 'string' ? maybeUserIdOrEntries : undefined;
    }
    if (!entries) return;

    const rows = toPushRows(entries).map(([, row]) => row);
    if (rows.length === 0) return;
    void userId; // server derives the user from the session cookie

    await fetch('/api/srs', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries: rows }),
    });
    // Network/401 errors leave the card dirty for the next sync attempt.
  } catch {
    // fail soft: local marks are already saved, sync retries on next mount
  }
}
