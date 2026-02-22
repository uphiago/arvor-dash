import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../lib/guetro-api'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const res = await guetroFetch(`/api/leads?${searchParams}`)
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
