import { NextResponse } from 'next/server';
import { getCurrentUserRow } from '@/lib/auth-server';
import { getSql } from '@/lib/db';
import {
  BOT_NAME, HELP_TEXT, ROLE_LABEL, ROLE_RANK, RULES_TEXT,
  findMemberName, isChatRoomId, violationReason,
  type ChatRole, type ProtectionSettings,
} from '@/lib/chat/bot';
import {
  displayNameOf, effectiveRole, ensureChatSchema, ensureRoomSeeded,
  getModeration, getProtectionSettings, insertBotMessage, listMembers,
  listRoomMessages, saveProtectionSettings, serializeMessage, setModeration,
  type ChatUserRow,
} from '@/lib/chat/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };
const err = (status: number, error: string, code: string) =>
  NextResponse.json({ ok: false, error, code }, { status, headers: HEADERS });

type Sql = ReturnType<typeof getSql>;

/** Shared auth+schema gate. Returns a 401 response or the ready context. */
async function context() {
  const sql = getSql();
  if (!sql) return { failure: err(503, 'Chat is temporarily unavailable.', 'not-configured') };
  const row = await getCurrentUserRow();
  if (!row) return { failure: err(401, 'You are not signed in.', 'unauthorized') };
  await ensureChatSchema(sql);
  const me: ChatUserRow = row;
  return { sql: sql as NonNullable<Sql>, me };
}

export async function GET(request: Request) {
  const roomParam = new URL(request.url).searchParams.get('room') ?? '';
  if (!isChatRoomId(roomParam)) return err(400, 'Unknown chat room.', 'invalid-room');
  const ctx = await context();
  if ('failure' in ctx) return ctx.failure;
  const { sql, me } = ctx;

  await ensureRoomSeeded(sql, roomParam);
  const [rows, members, settings, role, mod] = await Promise.all([
    listRoomMessages(sql, roomParam),
    listMembers(sql),
    getProtectionSettings(sql),
    effectiveRole(sql, me),
    getModeration(sql, me.id),
  ]);

  return NextResponse.json({
    ok: true,
    room: roomParam,
    messages: rows.map((r) => serializeMessage(r, me.id)),
    members,
    settings,
    me: {
      id: me.id,
      name: displayNameOf(me),
      role,
      strikes: mod.strikes,
      mutedUntil: mod.mutedUntil,
      banned: mod.banned,
    },
  }, { headers: HEADERS });
}

/* ───────────────────────── bot commands (server-side) ───────────────────────── */

async function runCommand(
  sql: NonNullable<Sql>,
  me: ChatUserRow,
  myRole: ChatRole,
  room: string,
  text: string,
  settings: ProtectionSettings,
): Promise<void> {
  const reply = (body: string) => insertBotMessage(sql, room as never, body);
  const parts = text.trim().split(/\s+/);
  const cmd = (parts[0] ?? '').toLowerCase();
  const rank = ROLE_RANK[myRole];

  if (cmd === '/help') { await reply(HELP_TEXT); return; }
  if (cmd === '/rules') { await reply(RULES_TEXT); return; }

  const deny = async (minRank: number, label: string) => {
    if (rank >= minRank) return false;
    await reply(`That command is for ${label} only.`);
    return true;
  };

  if (cmd === '/slowmode') {
    if (await deny(2, 'Admins and the Owner')) return;
    const v = parts[1]?.toLowerCase();
    const sec = v === 'off' ? 0 : Math.min(300, Math.max(0, parseInt(v ?? '', 10) || 0));
    await saveProtectionSettings(sql, { ...settings, slowModeSec: sec });
    await reply(sec > 0 ? `Slow mode ON — members can send one message every ${sec}s.` : 'Slow mode OFF.');
    return;
  }

  if (cmd === '/clear') {
    if (await deny(2, 'Admins and the Owner')) return;
    const n = Math.min(20, Math.max(1, parseInt(parts[1] ?? '5', 10) || 5));
    const rows = (await sql`
      SELECT id FROM chat_messages WHERE room = ${room} AND kind = 'user' ORDER BY id DESC LIMIT ${n}
    `) as { id: string }[];
    for (const r of rows) {
      await sql`UPDATE chat_messages SET kind = 'deleted', body = '', reason = 'Cleared by a moderator' WHERE id = ${Number(r.id)}`;
    }
    await reply(`Cleared the last ${rows.length} student message${rows.length === 1 ? '' : 's'} in this room.`);
    return;
  }

  if (cmd === '/promote' || cmd === '/demote') {
    if (await deny(3, 'the room Owner')) return;
    const roleArg = parts[parts.length - 1]?.toLowerCase();
    const nameQuery = parts.slice(1, cmd === '/promote' ? -1 : undefined).join(' ');
    if (cmd === '/promote' && roleArg !== 'moderator' && roleArg !== 'admin') {
      await reply('Usage: /promote <name> moderator|admin');
      return;
    }
    const members = await listMembers(sql);
    const targetName = findMemberName(members.map((m) => m.name), nameQuery);
    const target = members.find((m) => m.name === targetName);
    if (!target) { await reply('Member not found. Try /promote <first name> moderator.'); return; }
    if (target.id === me.id) { await reply('You cannot change your own role.'); return; }
    const promoted: ChatRole = roleArg === 'admin' ? 'admin' : 'moderator';
    const newRole: ChatRole = cmd === '/demote' ? 'member' : promoted;
    await sql`
      INSERT INTO chat_roles (user_id, role, updated_at) VALUES (${target.id}, ${newRole}, now())
      ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role, updated_at = now()`;
    await reply(cmd === '/demote'
      ? `@${target.name} is now a Member.`
      : `@${target.name} promoted to ${ROLE_LABEL[newRole]}. Welcome to the moderation team!`);
    return;
  }

  if (['/mute', '/unmute', '/warn', '/kick', '/ban', '/unban'].includes(cmd)) {
    const adminOnly = cmd === '/ban' || cmd === '/unban';
    if (await deny(adminOnly ? 2 : 1, adminOnly ? 'Admins and the Owner' : 'Moderators, Admins and the Owner')) return;

    const minutesTok = parts[parts.length - 1];
    const hasMins = cmd === '/mute' && /^\d+$/.test(minutesTok ?? '');
    const nameQuery = parts.slice(1, hasMins ? -1 : undefined).join(' ');
    const members = await listMembers(sql);
    const targetName = findMemberName(members.map((m) => m.name), nameQuery);
    const target = members.find((m) => m.name === targetName);
    if (!target) { await reply('Member not found. Use the first name from the member list, e.g. /mute Aarav 10.'); return; }
    if (target.id === me.id) { await reply('You cannot moderate yourself.'); return; }
    const targetRank = ROLE_RANK[target.role];
    if (targetRank >= rank && !(myRole === 'owner' && target.role !== 'owner')) {
      await reply(`@${target.name} outranks you — only a higher staff member can do that.`);
      return;
    }
    const mod = await getModeration(sql, target.id);
    if (cmd === '/mute') {
      const mins = hasMins ? Math.min(1440, parseInt(minutesTok, 10) || 10) : 10;
      await setModeration(sql, target.id, { mutedUntil: new Date(Date.now() + mins * 60000).toISOString() });
      await reply(`@${target.name} muted for ${mins} minute${mins === 1 ? '' : 's'}.`);
    } else if (cmd === '/unmute') {
      await setModeration(sql, target.id, { mutedUntil: null });
      await reply(`@${target.name} can chat again.`);
    } else if (cmd === '/warn') {
      const n = mod.strikes + 1;
      if (n >= 3) {
        await setModeration(sql, target.id, { strikes: 0, mutedUntil: new Date(Date.now() + 10 * 60000).toISOString() });
        await reply(`@${target.name} warned by a moderator — 3 strikes, auto-muted for 10 minutes.`);
      } else {
        await setModeration(sql, target.id, { strikes: n });
        await reply(`@${target.name} warned by a moderator. Strike ${n}/3.`);
      }
    } else if (cmd === '/kick') {
      await setModeration(sql, target.id, { mutedUntil: new Date(Date.now() + 24 * 3600 * 1000).toISOString() });
      await reply(`@${target.name} was kicked from the room (24h mute).`);
    } else if (cmd === '/ban') {
      await setModeration(sql, target.id, { banned: true });
      await reply(`@${target.name} banned. They cannot post until unbanned.`);
    } else if (cmd === '/unban') {
      await setModeration(sql, target.id, { banned: false });
      await reply(`@${target.name} unbanned.`);
    }
    return;
  }

  await reply(`Unknown command "${cmd}". Type /help for the command list.`);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const room = body?.room;
  if (!isChatRoomId(room)) return err(400, 'Unknown chat room.', 'invalid-room');
  const text = typeof body?.body === 'string' ? body.body.trim() : '';
  if (!text || text.length > 1000) return err(400, 'Message must be 1–1000 characters.', 'invalid-body');
  const anonymous = body?.anonymous === true;

  const ctx = await context();
  if ('failure' in ctx) return ctx.failure;
  const { sql, me } = ctx;

  const [settings, myRole, myMod] = await Promise.all([
    getProtectionSettings(sql),
    effectiveRole(sql, me),
    getModeration(sql, me.id),
  ]);
  const rank = ROLE_RANK[myRole];
  const displayName = displayNameOf(me);
  const mutedNow = !!myMod.mutedUntil && Date.parse(myMod.mutedUntil) > Date.now();

  if (myMod.banned) return err(403, 'You are banned from posting. Contact the Owner to appeal.', 'banned');

  /* ── commands ── */
  if (text.startsWith('/')) {
    const cmd = text.split(/\s+/)[0]?.toLowerCase();
    if (mutedNow && cmd !== '/help' && cmd !== '/rules') {
      return err(403, 'You are muted right now.', 'muted');
    }
    await runCommand(sql, me, myRole, room, text, settings);
    return NextResponse.json({ ok: true, action: 'command' }, { headers: HEADERS });
  }

  if (mutedNow) {
    const leftSec = Math.max(0, Math.ceil((Date.parse(myMod.mutedUntil as string) - Date.now()) / 1000));
    return err(403, `You are muted — ${Math.floor(leftSec / 60)}m ${leftSec % 60}s remaining.`, 'muted');
  }

  /* ── slow mode ── */
  if (settings.slowModeSec > 0 && rank < 2) {
    const rows = (await sql`
      SELECT created_at FROM chat_messages
      WHERE room = ${room} AND author_id = ${me.id} AND kind = 'user'
      ORDER BY id DESC LIMIT 1
    `) as { created_at: string }[];
    const last = rows[0] ? Date.parse(rows[0].created_at) : 0;
    const waitMs = last ? settings.slowModeSec * 1000 - (Date.now() - last) : 0;
    if (last && waitMs > 0) {
      return err(429, `Slow mode is on — please wait ${Math.ceil(waitMs / 1000)}s between messages.`, 'slow-mode');
    }
  }

  /* ── flood window + content filters ── */
  const countRows = (await sql`
    SELECT COUNT(*)::int AS n FROM chat_messages
    WHERE room = ${room} AND author_id = ${me.id}
      AND kind IN ('user', 'deleted')
      AND created_at > now() - interval '10 seconds'
  `) as { n: number }[];
  const reason = violationReason(text, settings, countRows[0]?.n ?? 0);

  if (reason) {
    await sql`
      INSERT INTO chat_messages (room, kind, author_id, author_name, body, reason, anonymous)
      VALUES (${room}, 'deleted', ${me.id}, ${displayName}, '', ${reason}, ${anonymous})`;
    let botBody = `@${displayName} — message auto-deleted by ${BOT_NAME} (${reason.toLowerCase()}).`;
    if (rank < 2) {
      const n = myMod.strikes + 1;
      if (n >= 3) {
        await setModeration(sql, me.id, { strikes: 0, mutedUntil: new Date(Date.now() + 10 * 60000).toISOString() });
        botBody += ' Strike 3/3 — auto-muted for 10 minutes.';
      } else {
        await setModeration(sql, me.id, { strikes: n });
        botBody += ` Strike ${n}/3.`;
      }
    } else {
      botBody += ' (Staff are exempt from auto-mute, but the message is still removed.)';
    }
    botBody += ' Keep this room clean and subject-related.';
    await insertBotMessage(sql, room, botBody);
    return NextResponse.json({ ok: true, action: 'deleted', reason }, { headers: HEADERS });
  }

  await sql`
    INSERT INTO chat_messages (room, kind, author_id, author_name, body, anonymous)
    VALUES (${room}, 'user', ${me.id}, ${displayName}, ${text}, ${anonymous})`;
  return NextResponse.json({ ok: true, action: 'posted' }, { headers: HEADERS });
}
