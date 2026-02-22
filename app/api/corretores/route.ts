import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../lib/guetro-api'

export async function GET() {
  const res = await guetroFetch('/api/corretores')
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function POST(request: Request) {
  const body = await request.json()
  const res = await guetroFetch('/api/corretores', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
