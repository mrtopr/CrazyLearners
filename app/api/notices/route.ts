import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { getSql } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Notice = {
  id: string;
  title: string;
  date: string;
  dateISO: string;
  tag: string;
  isNew: boolean;
  link: string;
};

// The NTA archive page is >3 MB, which exceeds Next's 2 MB data-cache limit
// (and logs a warning on every request). Keep a small in-memory copy of the
// parsed notices for 60s instead — shared across visitors on this instance.
let memoryCache: { at: number; notices: Notice[] } | null = null;
const MEMORY_TTL_MS = 60_000;

const PORTAL_FALLBACK = [
  { id: 'portal-jeemain', title: 'JEE Main — Official Portal (latest notices)', date: 'Official site', tag: 'JEE Main', link: 'https://jeemain.nta.ac.in' },
  { id: 'portal-neet', title: 'NEET UG — Official Portal (latest notices)', date: 'Official site', tag: 'NEET', link: 'https://neet.nta.nic.in' },
  { id: 'portal-nta', title: 'NTA Notice Board Archive — all circulars', date: 'Official site', tag: 'NTA', link: 'https://nta.ac.in/NoticeBoardArchive' },
];

function tagForTitle(title: string): string {
  const t = title.toLowerCase();
  if (t.includes('advanced') || t.includes('iit ')) return 'JEE Advanced';
  if (t.includes('cuet')) return 'CUET';
  if (t.includes('neet')) return 'NEET';
  if (t.includes('jee')) return 'JEE Main';
  if (t.includes('ugc')) return 'UGC NET';
  return 'NTA';
}

/**
 * Live NTA notice feed.
 * - Normal requests use a 60s server data cache (shared across visitors,
 *   so NTA is hit at most ~once a minute) with CDN stale-while-revalidate.
 * - `?fresh=1` (the Refresh button) bypasses every cache and pulls the
 *   NTA archive right now.
 * Clients poll this endpoint while the notices page is open, so a newly
 * published circular appears within a minute without a manual reload.
 */
export async function GET(request: Request) {
  const fresh = new URL(request.url).searchParams.get('fresh') === '1';
  const cacheHeaders = {
    'Cache-Control': fresh
      ? 'no-store'
      : 'public, s-maxage=60, stale-while-revalidate=300',
  };

  if (!fresh && memoryCache && Date.now() - memoryCache.at < MEMORY_TTL_MS) {
    return NextResponse.json(
      {
        success: true,
        data: memoryCache.notices,
        fetchedAt: new Date(memoryCache.at).toISOString(),
        source: 'cache',
        count: memoryCache.notices.length,
      },
      { headers: cacheHeaders },
    );
  }

  try {
    const response = await fetch('https://nta.ac.in/NoticeBoardArchive', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch NTA website');
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const notices: Notice[] = [];

    // NTA archive rows: [serial | title | download]. Grab the newest 20.
    $('table tbody tr').slice(0, 20).each((index, element) => {
      const cols = $(element).find('td');
      if (cols.length < 3) return;

      const titleElement = $(cols[1]).find('content').length > 0 ? $(cols[1]).find('content') : $(cols[1]);
      const title = titleElement
        .text()
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/NEW/gi, '')
        .trim();
      if (!title) return;

      let link = $(cols[2]).find('a').attr('href') || '';
      if (!link) return;
      if (!link.startsWith('http')) {
        link = 'https://nta.ac.in' + (link.startsWith('/') ? link : '/' + link);
      }

      // Date lives in the PDF filename: Notice_20261210140310.pdf
      let dateISO = '';
      const dateMatch = link.match(/Notice_(\d{4})(\d{2})(\d{2})/);
      if (dateMatch) {
        dateISO = `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`;
      }
      const parsed = dateISO ? new Date(`${dateISO}T00:00:00+05:30`) : null;
      const isNew = parsed
        ? Date.now() - parsed.getTime() <= 7 * 24 * 60 * 60 * 1000
        : false;
      const date = dateMatch ? `${dateMatch[3]}/${dateMatch[2]}/${dateMatch[1]}` : 'Check notice';

      notices.push({
        id: link, // stable across syncs — lets clients detect genuinely new arrivals
        title,
        date,
        dateISO,
        tag: tagForTitle(title),
        isNew,
        link,
      });
    });

    // Also fetch admin notices from Neon Postgres (if configured)
    const sql = getSql();
    const adminNotices: Notice[] = [];
    if (sql) {
      try {
        const { rows } = (await sql`
          SELECT id, title, tag, link, created_at FROM admin_notices WHERE is_active = true ORDER BY created_at DESC LIMIT 5
        `) as unknown as {
          rows: Array<{ id: string; title: string; tag: string; link: string | null; created_at: string }>;
        };
        for (const r of rows) {
          const dateISO = r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : '';
          adminNotices.push({
            id: `admin-${r.id}`,
            title: r.title,
            tag: r.tag || 'Announcement',
            date: dateISO ? new Date(r.created_at).toLocaleDateString('en-IN') : 'Announcement',
            dateISO,
            isNew: r.created_at ? Date.now() - new Date(r.created_at).getTime() <= 7 * 24 * 60 * 60 * 1000 : false,
            link: r.link || '',
          });
        }
      } catch (dbErr) {
        // DB not configured yet — continue without admin notices
        console.error('Admin notices DB query failed:', dbErr);
      }
    }

    // Merge NTA notices with admin notices (admin notices appear at the top)
    const allNotices = [...adminNotices, ...notices];

    if (allNotices.length === 0) {
      return NextResponse.json(
        { success: false, data: PORTAL_FALLBACK, fetchedAt: new Date().toISOString() },
        { headers: cacheHeaders },
      );
    }

    // Update memory cache with merged notices
    const cachedAt = Date.now();
    memoryCache = { at: cachedAt, notices: allNotices };

    return NextResponse.json(
      {
        success: true,
        data: allNotices,
        fetchedAt: new Date(cachedAt).toISOString(),
        source: fresh ? 'live' : 'cache',
        count: allNotices.length,
      },
      { headers: cacheHeaders },
    );
  } catch (error: unknown) {
    console.error('Error fetching NTA notices:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Notice feed unavailable',
        data: PORTAL_FALLBACK,
        fetchedAt: new Date().toISOString(),
      },
      { headers: cacheHeaders },
    );
  }
}
