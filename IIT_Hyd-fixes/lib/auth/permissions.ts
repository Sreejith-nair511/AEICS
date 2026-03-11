import { UserRole, ROLE_PERMISSIONS } from './roles'

export type Permission = keyof typeof ROLE_PERMISSIONS.admin

/**
 * Check if a user role has a specific permission
 */
export function checkPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role][permission]
}

/**
 * Check if a user role has any of the specified permissions
 */
export function checkAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some(permission => checkPermission(role, permission))
}

/**
 * Check if a user role has all of the specified permissions
 */
export function checkAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every(permission => checkPermission(role, permission))
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole): Record<Permission, boolean> {
  return ROLE_PERMISSIONS[role]
}

/**
 * Permission guard for UI components
 * Returns true if user has permission, false otherwise
 */
export function canPerformAction(
  role: UserRole | undefined,
  permission: Permission
): boolean {
  if (!role) return false
  return checkPermission(role, permission)
}

/**
 * Throw error if user doesn't have permission
 * Use in API routes and server actions
 */
export function requirePermission(role: UserRole, permission: Permission): void {
  if (!checkPermission(role, permission)) {
    throw new Error(`Forbidden: Missing permission '${permission}'`)
  }
}

/**
 * Throw error if user doesn't have any of the permissions
 */
export function requireAnyPermission(role: UserRole, permissions: Permission[]): void {
  if (!checkAnyPermission(role, permissions)) {
    throw new Error(`Forbidden: Missing one of permissions: ${permissions.join(', ')}`)
  }
}
