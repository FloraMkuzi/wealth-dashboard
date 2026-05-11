// app/api/assets/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const assets = await prisma.asset.findMany({
      where: { userId: 'default' },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(assets)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, amount } = await req.json()
    if (!name || amount === undefined) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    const asset = await prisma.asset.create({
      data: { name: name.trim(), amount: parseFloat(amount), userId: 'default' },
    })
    return NextResponse.json(asset, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create asset' }, { status: 500 })
  }
}
