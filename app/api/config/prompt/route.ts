import { NextResponse } from 'next/server'
import { arvorFetch } from '../../../../lib/arvor-api'

export async function GET() {
  const res = await arvorFetch('/api/config/prompt')
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}

export async function PUT(request: Request) {
  const body = await request.json()
  const res = await arvorFetch('/api/config/prompt', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
