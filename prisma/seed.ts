// prisma/seed.ts
import { PrismaClient, Category } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Upsert default settings
  await prisma.settings.upsert({
    where: { userId: 'default' },
    update: {},
    create: {
      userId: 'default',
      monthlyIncome: 100000,
      essentialsPct: 0.5,
      enjoymentPct: 0.25,
      wealthPct: 0.25,
      currency: 'KES',
    },
  })

  // Seed transactions
  await prisma.transaction.createMany({
    data: [
      {
        date: new Date('2026-04-29'),
        description: 'Quiver Lounge',
        amount: 30000,
        category: Category.LIFE_ENJOYMENT,
        userId: 'default',
      },
      {
        date: new Date('2026-04-29'),
        description: 'School Fees',
        amount: 15000,
        category: Category.LIFE_ESSENTIALS,
        userId: 'default',
      },
      {
        date: new Date('2026-04-29'),
        description: 'Savings Deposit',
        amount: 5000,
        category: Category.WEALTH_BUILDING,
        userId: 'default',
      },
    ],
    skipDuplicates: true,
  })

  // Seed assets
  await prisma.asset.createMany({
    data: [
      { name: 'Cash in Bank', amount: 200000, userId: 'default' },
      { name: 'MMF / Sacco', amount: 200000, userId: 'default' },
      { name: 'Investments', amount: 500000, userId: 'default' },
      { name: 'Property Value', amount: 1000000, userId: 'default' },
    ],
    skipDuplicates: true,
  })

  // Seed liabilities
  await prisma.liability.createMany({
    data: [
      { name: 'Bank Loans', amount: 1000000, userId: 'default' },
      { name: 'M-Shwari / Fuliza', amount: 50000, userId: 'default' },
      { name: 'Credit Cards', amount: 200000, userId: 'default' },
      { name: 'Family Debt', amount: 0, userId: 'default' },
    ],
    skipDuplicates: true,
  })

  console.log('✅ Database seeded successfully')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
