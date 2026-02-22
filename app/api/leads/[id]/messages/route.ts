import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../../../lib/guetro-api'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const res = await guetroFetch(`/api/leads/${id}/messages`)
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
