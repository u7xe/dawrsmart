import { ReactNode, useEffect } from 'react'
import { Role, homeFor, useSession } from './session'

/** كيحمي صفحة: غير الدور المطلوب كيدخل. الباقي كيتحول. */
export default function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const user = useSession()
  const allowed = !!user && user.role === role

  useEffect(() => {
    if (!user) location.hash = '#/auth'
    else if (user.role !== role) location.hash = homeFor(user.role)
  }, [user, role])

  return allowed ? <>{children}</> : null
}
