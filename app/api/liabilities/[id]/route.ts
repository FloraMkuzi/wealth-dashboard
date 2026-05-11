// app/api/liabilities/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { name, amount } = await req.json()
    const liability = await prisma.liability.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(amount !== undefined && { amount: parseFloat(amount) }),
      },
    })
    return NextResponse.json(liability)
  } catch {
    return NextResponse.json({ error: 'Failed to update liability' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.liability.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete liability' }, { status: 500 })
  }
}
