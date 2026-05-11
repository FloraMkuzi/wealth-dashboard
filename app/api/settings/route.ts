// app/api/settings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({ where: { userId: 'default' } })
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          userId: 'default',
          monthlyIncome: 100000,
          essentialsPct: 0.5,
          enjoymentPct: 0.25,
          wealthPct: 0.25,
          currency: 'KES',
        },
      })
    }
    return NextResponse.json(settings)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { monthlyIncome, essentialsPct, enjoymentPct, wealthPct, currency } = await req.json()

    const total = (essentialsPct || 0) + (enjoymentPct || 0) + (wealthPct || 0)
    if (Math.abs(total - 1) > 0.001 && essentialsPct !== undefined) {
      return NextResponse.json({ error: 'Percentages must sum to 100%' }, { status: 400 })
    }

    const settings = await prisma.settings.upsert({
      where: { userId: 'default' },
      update: {
        ...(monthlyIncome !== undefined && { monthlyIncome: parseFloat(monthlyIncome) }),
        ...(essentialsPct !== undefined && { essentialsPct: parseFloat(essentialsPct) }),
        ...(enjoymentPct !== undefined && { enjoymentPct: parseFloat(enjoymentPct) }),
        ...(wealthPct !== undefined && { wealthPct: parseFloat(wealthPct) }),
        ...(currency && { currency }),
      },
      create: {
        userId: 'default',
        monthlyIncome: parseFloat(monthlyIncome) || 100000,
        essentialsPct: parseFloat(essentialsPct) || 0.5,
        enjoymentPct: parseFloat(enjoymentPct) || 0.25,
        wealthPct: parseFloat(wealthPct) || 0.25,
        currency: currency || 'KES',
      },
    })
    return NextResponse.json(settings)
  } catch {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
