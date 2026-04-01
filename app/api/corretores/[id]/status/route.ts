import { NextResponse } from 'next/server'
import { arvorFetch } from '../../../../../lib/arvor-api'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const res = await arvorFetch(`/api/corretores/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
