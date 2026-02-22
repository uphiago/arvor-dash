import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../../../lib/guetro-api'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params
  const body = await request.json()
  const res = await guetroFetch(`/api/config/settings/${key}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
