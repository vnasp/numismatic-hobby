import { useAuth } from '../auth/AuthProvider'
import { AppShell } from '../shell/AppShell'
import { PublicShell } from '../public/PublicShell'

export function StatsShell() {
  const { session } = useAuth()
  return session ? <AppShell /> : <PublicShell />
}
