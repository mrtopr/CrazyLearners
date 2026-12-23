import { NextResponse } from 'next/server';
import { getSql } from '@/lib/db';
import { getCurrentUserRow } from '@/lib/auth-server';

async function requireAdmin(): Promise<boolean> {
  const me = await getCurrentUserRow();
  return Boolean(me && (me as { role?: string }).role === 'admin');
}

type AdminNotice = {
  id: string;
  title: string;
  tag: string;
  link: string | null;
  created_at: string;
  is_active: boolean;
};

type AdminNoticeRow = {
  id: string;
  title: string;
  tag: string;
  link: string | null;
  created_at: string;
  is_active: boolean;
};

// POST /api/admin/announcement - Admin posts a new announcement
export async function POST(request: Request) {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }
    const body = await request.json();
    const { title, tag, link, content } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const sql = getSql();
    if (!sql) {
      return NextResponse.json(
        { error: 'Database not configured. Set DATABASE_URL environment variable.' },
        { status: 500 }
      );
    }

    // Insert into Neon Postgres admin_notices table
    const result = (await sql`
      INSERT INTO admin_notices (title, tag, link, content, is_active)
      VALUES (${title.trim()}, ${tag ?? 'Announcement'}, ${link ?? null}, ${content ?? null}, true)
      RETURNING id, title, tag, link, created_at, is_active
    `) as unknown as { rows: AdminNoticeRow[] };

    const row = result.rows[0];
    const announcement: AdminNotice | null = row
      ? {
          id: row.id,
          title: row.title,
          tag: row.tag,
          link: row.link,
          created_at: row.created_at,
          is_active: row.is_active,
        }
      : null;

    return NextResponse.json({
      success: true,
      announcement,
    });
  } catch (error) {
    console.error('Error posting admin announcement:', error);
    return NextResponse.json(
      { error: 'Failed to post announcement' },
      { status: 500 }
    );
  }
}

// GET /api/admin/announcement - Get all active announcements
export async function GET() {
  try {
    if (!(await requireAdmin())) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }
    const sql = getSql();
    if (!sql) {
      return NextResponse.json(
        { announcements: [], dbConfigured: false },
        { status: 200 }
      );
    }

    const result = (await sql`
      SELECT id, title, tag, link, created_at, is_active
      FROM admin_notices
      WHERE is_active = true
      ORDER BY created_at DESC
    `) as unknown as { rows: AdminNoticeRow[] };

    const notices: AdminNotice[] = (result.rows || []).map((r) => ({
      id: r.id,
      title: r.title,
      tag: r.tag,
      link: r.link,
      created_at: r.created_at,
      is_active: r.is_active,
    }));

    return NextResponse.json({
      success: true,
      announcements: notices,
      dbConfigured: true,
    });
  } catch (error) {
    console.error('Error fetching admin announcements:', error);
    return NextResponse.json(
      { announcements: [], dbConfigured: false },
      { status: 200 }
    );
  }
}