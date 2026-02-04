import { NextResponse } from 'next/server';

const N8N_URL = process.env.N8N_API_URL;
const DELETE_PASS = process.env.DELETE_PASSWORD;

export async function GET(
    request: Request,
    { params }: { params: Promise<{ phone: string }> }
) {
    const { phone } = await params;
    if (!N8N_URL) return NextResponse.json({ error: 'Config Error' }, { status: 500 });

    try {
        const res = await fetch(`${N8N_URL}?action=history&phone=${phone}`, { cache: 'no-store' });
        const text = await res.text();

        if (!res.ok) {
            throw new Error(`n8n error: ${res.status}`);
        }

        const data = JSON.parse(text);
        return NextResponse.json({ messages: data.messages || [] });
    } catch (error) {
        return NextResponse.json({ error: 'Fetch Error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ phone: string }> }
) {
    const { phone } = await params;
    if (!N8N_URL) return NextResponse.json({ error: 'Config Error' }, { status: 500 });

    const password = request.headers.get('x-delete-password');
    if (password !== DELETE_PASS) {
        return NextResponse.json({ error: 'Senha incorreta' }, { status: 401 });
    }

    try {
        await fetch(`${N8N_URL}?action=delete&phone=${phone}`, { cache: 'no-store' });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Delete Error' }, { status: 500 });
    }
}
