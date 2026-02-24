import { NextResponse } from 'next/server'
import { guetroFetch } from '../../../../lib/guetro-api'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  let pin: string | undefined
  try {
    const body = await request.json()
    pin = body?.pin
  } catch {
    return NextResponse.json({ error: 'Body inválido' }, { status: 400 })
  }

  if (!pin || pin !== process.env.DELETE_PASSWORD) {
    return NextResponse.json({ error: 'PIN inválido' }, { status: 403 })
  }

  const res = await guetroFetch(`/api/leads/${id}`, { method: 'DELETE' })
  if (res.status === 204) return new NextResponse(null, { status: 204 })

  const data = await res.json()
  return NextResponse.json(data, { status: res.status })
}
