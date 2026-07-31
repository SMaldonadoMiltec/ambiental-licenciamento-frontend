import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@stores/auth.store'
import { usePermissionStore } from '@stores/permission.store'
import { ROUTES } from '@constants/routes'
import type { ReactNode } from 'react'
import type { PermModule } from '@constants/permissions'
import type { PermissionAction } from '@services/permission.service'

interface ProtectedRouteProps {
  children: ReactNode
  module?: PermModule
  anyModule?: PermModule[]
  action?: PermissionAction
}

export function ProtectedRoute({ children, module, anyModule, action }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthStore()
  const { loaded, loading, loadPermissions, permissions } = usePermissionStore()

  useEffect(() => {
    if (isAuthenticated && !loaded && !loading) {
      loadPermissions()
    }
  }, [isAuthenticated, loaded, loading, loadPermissions])

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (loaded) {
    if (anyModule) {
      const hasAny = anyModule.some(m => m in permissions)
      if (!hasAny) return <Navigate to={ROUTES.UNAUTHORIZED} replace />
    } else if (module) {
      if (!(module in permissions)) return <Navigate to={ROUTES.UNAUTHORIZED} replace />

      if (action) {
        const actions = permissions[module]
        const hasPermission = Array.isArray(actions) && actions.includes(action)
        if (!hasPermission) return <Navigate to={ROUTES.UNAUTHORIZED} replace />
      }
    }
  }

  return <>{children}</>
}


