import { NextResponse } from 'next/server';

const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = String(body?.question || '').trim();
    const subject = String(body?.subject || 'Physics').trim();
    const chapter = String(body?.chapter || '').trim();

    if (!question || question.length < 4) {
      return NextResponse.json({ error: 'Please enter a valid study question.' }, { status: 400 });
    }

    const apiKey = process.env.NVIDIA_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({
        configured: false,
        answer: null,
      });
    }

    const model = process.env.NVIDIA_MODEL?.trim() || 'nvidia/nemotron-3.5-bolt-e4b';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are a concise, accurate Indian JEE/NEET Physics, Chemistry, Maths, and Biology mentor. Give a clear step-by-step conceptual explanation aligned with NCERT, using clean formulas and no filler.',
          },
          {
            role: 'user',
            content: `Subject: ${subject}${chapter ? ` | Chapter: ${chapter}` : ''}\nStudent Doubt: ${question}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 700,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!res.ok) {
      const err = await res.text().catch(() => '');
      return NextResponse.json(
        { configured: true, error: `NVIDIA NIM returned ${res.status}: ${err.slice(0, 120)}` },
        { status: 502 }
      );
    }

    const json = await res.json();
    const answer = json?.choices?.[0]?.message?.content?.trim();

    if (!answer) {
      return NextResponse.json({ configured: true, answer: null });
    }

    return NextResponse.json({
      configured: true,
      model,
      answer,
    });
  } catch (err) {
    console.error('NVIDIA doubt solver error:', err);
    return NextResponse.json({ error: 'Doubt solver request failed.' }, { status: 500 });
  }
}
