import { NextResponse } from 'next/server';
import { getCurrentUserRow } from '@/lib/auth-server';
import { getSql } from '@/lib/db';
import { BOT_NAME, type ChatRoomId } from '@/lib/chat/bot';
import { ensureChatSchema, insertBotMessage } from '@/lib/chat/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const HEADERS = { 'Cache-Control': 'no-store' };
const err = (status: number, error: string, code: string) =>
  NextResponse.json({ ok: false, error, code }, { status, headers: HEADERS });

export async function POST(request: Request) {
  const sql = getSql();
  if (!sql) return err(503, 'Chat is temporarily unavailable.', 'not-configured');
  const me = await getCurrentUserRow();
  if (!me) return err(401, 'You are not signed in.', 'unauthorized');
  await ensureChatSchema(sql);

  const body = await request.json().catch(() => null);
  const messageId = Number(body?.messageId);
  if (!Number.isSafeInteger(messageId) || messageId <= 0) {
    return err(400, 'Invalid message.', 'invalid');
  }

  const rows = (await sql`
    SELECT id, room, kind FROM chat_messages WHERE id = ${messageId} LIMIT 1
  `) as { id: string; room: ChatRoomId; kind: string }[];
  const msg = rows[0];
  if (!msg) return err(404, 'Message not found.', 'not-found');
  if (msg.kind !== 'user') return err(400, 'Only student messages can be reported.', 'invalid');

  await sql`
    INSERT INTO chat_reports (message_id, reporter_id) VALUES (${messageId}, ${me.id})
    ON CONFLICT (message_id, reporter_id) DO NOTHING`;

  const counts = (await sql`
    SELECT COUNT(*)::int AS n FROM chat_reports WHERE message_id = ${messageId}
  `) as { n: number }[];
  const hidden = (counts[0]?.n ?? 0) >= 3;

  if (hidden) {
    await sql`
      UPDATE chat_messages SET kind = 'deleted', body = '', reason = 'Hidden after student reports'
      WHERE id = ${messageId} AND kind = 'user'`;
    await insertBotMessage(
      sql,
      msg.room,
      `A message was hidden after multiple student reports. Thank you for keeping ${BOT_NAME} rooms safe — moderators can review reports in Manage.`,
    );
  }

  return NextResponse.json({ ok: true, hidden }, { headers: HEADERS });
}
