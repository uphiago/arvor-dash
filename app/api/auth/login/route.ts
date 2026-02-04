import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
    const { username, password } = await request.json();

    if (
        username === process.env.AUTH_USER &&
        password === process.env.AUTH_PASS
    ) {
        // Set cookie valid for 1 day
        (await cookies()).set('auth_token', 'valid', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24,
            path: '/',
        });
        return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Auth Failed' }, { status: 401 });
}
