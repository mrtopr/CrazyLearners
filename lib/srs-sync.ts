import { createClient } from './supabase/client';

/**
 * Cross-device sync for flashcard SRS progress (docs/SRS_SYNC_DESIGN.md).
 *
 * Local state stays the source of truth for rendering: `cl-srs-v1` in
 * localStorage. This module only mirrors it to/from the `srs_progress`
 * table for signed-in users. Guests never call Supabase from here.
 *
 * Every export fails soft: signed-out, offline, missing env vars, a
 * missing table, or malformed rows degrade to local-only behaviour
 * (null / no-op) instead of throwing into the UI.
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

const TABLE = 'srs_progress';
const CLIENT_ID_KEY = 'cl-srs-client-id';
const PAGE_SIZE = 1000;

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

function tryCreateClient(): any {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return null;
    }
    return createClient();
  } catch {
    return null;
  }
}

/**
 * Resolve the signed-in user id.
 * Returns the id when signed in, null when definitely signed out, and
 * undefined when auth state cannot be determined (e.g. a client without
 * getSession) — callers then proceed and let RLS be the boundary.
 */
async function resolveUserId(supabase: any, userId?: string): Promise<string | null | undefined> {
  if (userId) return userId;
  try {
    const auth = supabase?.auth;
    if (!auth || typeof auth.getSession !== 'function') return undefined;
    const res = await auth.getSession();
    const uid = res?.data?.session?.user?.id ?? res?.data?.user?.id ?? null;
    if (typeof uid === 'string' && uid) return uid;
    if (res && typeof res === 'object' && 'data' in res) return null; // signed out
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Pull all `srs_progress` rows for the signed-in user, paginated.
 * Returns null when signed out, when Supabase is unconfigured, or on
 * any error — callers simply keep their local store. Malformed rows
 * are skipped individually.
 */
export async function loadRemoteProgress(
  userId?: string,
): Promise<SrsProgressMap | null> {
  try {
    const supabase = tryCreateClient();
    if (!supabase) return null;

    const uid = await resolveUserId(supabase, userId);
    if (uid === null) return null; // signed out: guests never sync

    const result: SrsProgressMap = {};

    for (let from = 0; ; from += PAGE_SIZE) {
      let query = supabase.from(TABLE).select('user_id, card_key, box, due_on, updated_at, client_id');
      if (uid && query && typeof query.eq === 'function') {
        query = query.eq('user_id', uid);
      }
      if (query && typeof query.range === 'function') {
        query = query.range(from, from + PAGE_SIZE - 1);
      }

      const res = await query;
      if (!res || res.error) return null;

      const rows: unknown = res.data;
      if (!Array.isArray(rows)) return null;

      for (const row of rows) {
        const entry = normalizeEntry(row);
        if (!entry || !entry.updatedAt) continue; // malformed remote row: skip it
        const r = row as Record<string, unknown>;
        const cardKey = r.card_key ?? r.cardKey ?? r.key;
        if (typeof cardKey !== 'string' || !cardKey) continue;
        if (uid && typeof r.user_id === 'string' && r.user_id && r.user_id !== uid) continue;
        result[cardKey] = {
          box: entry.box,
          due: entry.due,
          updatedAt: entry.updatedAt,
          clientId: entry.clientId ?? '',
        };
      }

      if (rows.length < PAGE_SIZE) break;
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

    const supabase = tryCreateClient();
    if (!supabase) return;

    const uid = await resolveUserId(supabase, userId);
    if (uid === null) return; // signed out: stops pushing immediately

    const payload: PushRow[] = uid ? rows.map((row) => ({ ...row, user_id: uid })) : rows;

    const res = await supabase
      .from(TABLE)
      .upsert(payload, { onConflict: 'user_id,card_key' });
    void res; // errors (offline, RLS, missing table) leave the card dirty for the next sync
  } catch {
    // fail soft: local marks are already saved, sync retries on next mount
  }
}
