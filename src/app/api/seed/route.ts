import { NextResponse } from 'next/server'
import { seedDatabase } from '@/lib/seed'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// Wipes the database and reloads the demo content. Never available on the live site,
// and only to an admin when running locally.
export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  try {
    await seedDatabase()
    return NextResponse.json({ success: true, message: 'Database seeded successfully' })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
