// app/api/liabilities/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const liabilities = await prisma.liability.findMany({
      where: { userId: 'default' },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(liabilities)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch liabilities' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, amount } = await req.json()
    if (!name || amount === undefined) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const liability = await prisma.liability.create({
      data: { name: name.trim(), amount: parseFloat(amount), userId: 'default' },
    })
    return NextResponse.json(liability, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create liability' }, { status: 500 })
  }
}
