// ============================================================
// MITRA AI 2.0 — Development Seed Data
// ============================================================
// ONLY for local development. Do NOT run in production.
// Creates 3 demo accounts: user, counsellor, admin.

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding development data...')

  const saltRounds = 12

  const seeds = [
    {
      email: 'demo.user@mitra-dev.local',
      password: 'DemoUser123!',
      role: 'USER' as const,
      displayName: 'Demo User',
      companionName: 'Mitra',
    },
    {
      email: 'demo.counsellor@mitra-dev.local',
      password: 'DemoCounsellor123!',
      role: 'COUNSELLOR' as const,
      displayName: 'Dr. Demo Counsellor',
      companionName: 'Mitra',
    },
    {
      email: 'demo.admin@mitra-dev.local',
      password: 'DemoAdmin123!',
      role: 'ADMIN' as const,
      displayName: 'Demo Administrator',
      companionName: 'Mitra',
    },
  ]

  for (const seed of seeds) {
    const existing = await db.user.findUnique({ where: { email: seed.email } })
    if (existing) {
      console.log(`  ⏭  Skipping ${seed.email} (already exists)`)
      continue
    }

    const passwordHash = await bcrypt.hash(seed.password, saltRounds)

    const user = await db.user.create({
      data: {
        email: seed.email,
        passwordHash,
        role: seed.role,
        emailVerified: true,
        profile: {
          create: {
            displayName: seed.displayName,
            companionName: seed.companionName,
          },
        },
      },
    })

    console.log(`  ✅ Created ${seed.role}: ${user.email}`)
  }

  console.log('\n✨ Seed complete!')
  console.log('\nDemo credentials:')
  console.log('  User:       demo.user@mitra-dev.local        / DemoUser123!')
  console.log('  Counsellor: demo.counsellor@mitra-dev.local  / DemoCounsellor123!')
  console.log('  Admin:      demo.admin@mitra-dev.local       / DemoAdmin123!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
