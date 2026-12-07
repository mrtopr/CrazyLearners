import { NextResponse } from 'next/server';

const ALLOWED_PREFIXES = [
  'https://ncert.nic.in/textbook/pdf/',
  'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/',
  'https://raw.githubusercontent.com/gadepall/ncert-textbooks/',
  'https://raw.githubusercontent.com/gadepall/ncert-exemplar/',
  'https://www.nios.ac.in/media/documents/',
  'https://jeeadv.ac.in/past_qps/',
  'https://cbseacademic.nic.in/web_material/',
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url')?.trim();

  if (!targetUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const isAllowed = ALLOWED_PREFIXES.some((prefix) => targetUrl.startsWith(prefix));
  if (!isAllowed) {
    return NextResponse.json(
      { error: 'URL host is not in the CrazyLearners verified educational allowlist.' },
      { status: 403 }
    );
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CrazyLearners-Reader/1.0)',
        Referer: 'https://ncert.nic.in/',
      },
      next: { revalidate: 86400 },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Upstream PDF returned status ${upstream.status}` },
        { status: 502 }
      );
    }

    const contentType = upstream.headers.get('content-type') || '';
    const arrayBuffer = await upstream.arrayBuffer();
    const headerBytes = new Uint8Array(arrayBuffer.slice(0, 5));
    const signature = String.fromCharCode(...headerBytes);

    if (contentType.includes('text/html') || !signature.startsWith('%PDF-')) {
      return NextResponse.json(
        {
          error:
            'Upstream URL did not return a valid PDF document. NCERT hosts individual chapter PDFs (e.g. kemh101.pdf), not merged filenames.',
        },
        { status: 502 }
      );
    }

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('PDF proxy fetch error:', err);
    return NextResponse.json(
      { error: 'Unable to fetch remote PDF right now.' },
      { status: 502 }
    );
  }
}
