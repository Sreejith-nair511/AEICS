'use client'

import { useUser } from '@clerk/nextjs'
import { UserRole } from '@/lib/auth/roles'
import { Permission, checkPermission } from '@/lib/auth/permissions'

/**
 * Hook to check user permissions in client components
 */
export function usePermissions() {
  const { user, isLoaded } = useUser()
  
  const metadata = user?.publicMetadata as any
  const role = metadata?.role as UserRole | undefined
  
  /**
   * Check if user has a specific permission
   */
  const hasPermission = (permission: Permission): boolean => {
    if (!isLoaded || !role) return false
    return checkPermission(role, permission)
  }
  
  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = (permissions: Permission[]): boolean => {
    if (!isLoaded || !role) return false
    return permissions.some(permission => checkPermission(role, permission))
  }
  
  /**
   * Check if user has all of the specified permissions
   */
  const hasAllPermissions = (permissions: Permission[]): boolean => {
    if (!isLoaded || !role) return false
    return permissions.every(permission => checkPermission(role, permission))
  }
  
  return {
    role,
    isLoaded,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    // Convenience flags for common permissions
    canViewAll: hasPermission('canViewAll'),
    canEditBorrowers: hasPermission('canEditBorrowers'),
    canRunUnderwriting: hasPermission('canRunUnderwriting'),
    canApproveLoans: hasPermission('canApproveLoans'),
    canRunStressTests: hasPermission('canRunStressTests'),
    canGenerateCAM: hasPermission('canGenerateCAM'),
    canChangeModelParams: hasPermission('canChangeModelParams'),
    canManageUsers: hasPermission('canManageUsers'),
  }
}
