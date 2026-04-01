import { NextResponse } from 'next/server'
import { arvorFetch } from '../../../lib/arvor-api'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const res = await arvorFetch(`/api/leads?${searchParams}`)
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
