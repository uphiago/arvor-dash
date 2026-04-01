import { NextResponse } from 'next/server'
import { arvorFetch } from '../../../../../lib/arvor-api'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await arvorFetch(`/api/leads/${id}/messages`)
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
