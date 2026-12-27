import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Videos are made in the visitor's browser, so the site is healthy whenever it can answer. */
export async function GET() {
  return NextResponse.json({
    status: 'online',
    rendering: 'in-browser',
    aiCopy: Boolean(process.env.GEMINI_API_KEY?.trim()),
    timestamp: Date.now(),
  });
}
