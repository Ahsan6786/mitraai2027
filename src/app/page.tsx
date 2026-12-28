import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Root page — open the app directly without authentication
export default async function HomePage() {
  redirect('/dashboard')
}
