import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../../lib/guetro-api'

export async function GET() {
  const res = await guetroFetch('/api/config/settings')
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
