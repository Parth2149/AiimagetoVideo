import { NextRequest, NextResponse } from 'next/server';
import { checkPassword, createSessionToken, getExpectedPassword, COOKIE_NAME } from '@/lib/auth';
import { allow, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    if (!getExpectedPassword()) {
      return NextResponse.json({ error: 'Admin is off. Set ADMIN_PASSWORD on the server to use it.' }, { status: 503 });
    }
    if (!allow(`login:${clientIp(request)}`, 8, 15 * 60_000)) {
      return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
    }
    const { password } = await request.json();

    if (!checkPassword(password)) {
      return NextResponse.json({ error: 'Incorrect administrator password.' }, { status: 401 });
    }

    const token = createSessionToken();
    const response = NextResponse.json({ success: true, message: 'Authenticated successfully' });

    // Set HTTP-only cookie for secure session
    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: 'Login request failed.' }, { status: 500 });
  }
}

