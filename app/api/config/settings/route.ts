import { NextResponse } from 'next/server'
import { arvorFetch } from '../../../../lib/arvor-api'

export async function GET() {
  const res = await arvorFetch('/api/config/settings')
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
