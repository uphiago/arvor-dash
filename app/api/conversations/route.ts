import { NextResponse } from 'next/server';

const N8N_URL = process.env.N8N_API_URL;

export async function GET(request: Request) {
    if (!N8N_URL) {
        return NextResponse.json({ error: 'N8N_API_URL not configured' }, { status: 500 });
    }

    try {
        const res = await fetch(`${N8N_URL}?action=list`, { cache: 'no-store' });
        const text = await res.text();

        if (!res.ok) {
            console.error('n8n Error Status:', res.status, text);
            throw new Error(`n8n error: ${res.status}`);
        }

        const data = JSON.parse(text);
        return NextResponse.json({ phones: data.phones || [], count: data.phones?.length || 0 });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
    }
}
