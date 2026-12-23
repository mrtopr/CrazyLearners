import { neon } from '@neondatabase/serverless';

export type Sql = ReturnType<typeof neon>;

let cachedSql: Sql | null | undefined;

/**
 * Shared Neon client. The Vercel↔Neon integration may expose the connection
 * under plain names (DATABASE_URL, POSTGRES_URL…) or project-prefixed ones
 * (CRAZY_LEARNERS_DATABASE_URL…). Accept exact names first, then any env var
 * whose name ends in DATABASE_URL / POSTGRES_URL.
 */
export function getSql(): Sql | null {
  if (cachedSql !== undefined) return cachedSql;
  const exact = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.NEON_DATABASE_URL,
    process.env.DATABASE_URL_UNPOOLED,
  ];
  let url = exact.find((v) => v?.trim())?.trim() || '';
  if (!url) {
    const prefixedDb = Object.entries(process.env).find(
      ([k, v]) => /(^|_)DATABASE_URL$/.test(k) && v?.trim(),
    );
    const prefixedPg = Object.entries(process.env).find(
      ([k, v]) => /(^|_)POSTGRES_URL$/.test(k) && v?.trim(),
    );
    url = (prefixedDb?.[1] || prefixedPg?.[1] || '').trim();
  }
  if (!url) {
    cachedSql = null;
    return null;
  }
  try {
    cachedSql = neon(url);
  } catch {
    cachedSql = null;
  }
  return cachedSql;
}

export function isDatabaseConfigured(): boolean {
  return getSql() !== null;
}
