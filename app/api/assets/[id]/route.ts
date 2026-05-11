// app/api/assets/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { name, amount } = await req.json()
    const asset = await prisma.asset.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(amount !== undefined && { amount: parseFloat(amount) }),
      },
    })
    return NextResponse.json(asset)
  } catch {
    return NextResponse.json({ error: 'Failed to update asset' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.asset.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete asset' }, { status: 500 })
  }
}
