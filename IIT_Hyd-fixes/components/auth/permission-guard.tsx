'use client'

import { ReactNode } from 'react'
import { usePermissions } from '@/hooks/use-permissions'
import { Permission } from '@/lib/auth/permissions'

interface PermissionGuardProps {
  permission: Permission
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Component that conditionally renders children based on user permissions
 * 
 * @example
 * <PermissionGuard permission="canEditBorrowers">
 *   <Button>Edit Borrower</Button>
 * </PermissionGuard>
 */
export function PermissionGuard({ permission, children, fallback = null }: PermissionGuardProps) {
  const { hasPermission, isLoaded } = usePermissions()
  
  if (!isLoaded) {
    return null // or a loading skeleton
  }
  
  if (!hasPermission(permission)) {
    return <>{fallback}</>
  }
  
  return <>{children}</>
}

interface AnyPermissionGuardProps {
  permissions: Permission[]
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Component that renders children if user has ANY of the specified permissions
 */
export function AnyPermissionGuard({ permissions, children, fallback = null }: AnyPermissionGuardProps) {
  const { hasAnyPermission, isLoaded } = usePermissions()
  
  if (!isLoaded) {
    return null
  }
  
  if (!hasAnyPermission(permissions)) {
    return <>{fallback}</>
  }
  
  return <>{children}</>
}

interface AllPermissionsGuardProps {
  permissions: Permission[]
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Component that renders children if user has ALL of the specified permissions
 */
export function AllPermissionsGuard({ permissions, children, fallback = null }: AllPermissionsGuardProps) {
  const { hasAllPermissions, isLoaded } = usePermissions()
  
  if (!isLoaded) {
    return null
  }
  
  if (!hasAllPermissions(permissions)) {
    return <>{fallback}</>
  }
  
  return <>{children}</>
}
