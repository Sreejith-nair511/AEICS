export type UserRole = 'admin' | 'underwriter' | 'analyst' | 'viewer'

export const ROLE_PERMISSIONS = {
  admin: {
    canViewAll: true,
    canEditBorrowers: true,
    canRunUnderwriting: true,
    canApproveLoans: true,
    canRunStressTests: true,
    canGenerateCAM: true,
    canChangeModelParams: true,
    canManageUsers: true,
  },
  underwriter: {
    canViewAll: true,
    canEditBorrowers: true,
    canRunUnderwriting: true,
    canApproveLoans: true,
    canRunStressTests: true,
    canGenerateCAM: true,
    canChangeModelParams: false,
    canManageUsers: false,
  },
  analyst: {
    canViewAll: true,
    canEditBorrowers: false,
    canRunUnderwriting: true,
    canApproveLoans: false,
    canRunStressTests: true,
    canGenerateCAM: false,
    canChangeModelParams: false,
    canManageUsers: false,
  },
  viewer: {
    canViewAll: true,
    canEditBorrowers: false,
    canRunUnderwriting: false,
    canApproveLoans: false,
    canRunStressTests: false,
    canGenerateCAM: false,
    canChangeModelParams: false,
    canManageUsers: false,
  },
}

export function hasPermission(role: UserRole, permission: keyof typeof ROLE_PERMISSIONS.admin): boolean {
  return ROLE_PERMISSIONS[role][permission]
}

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    admin: 'Administrator',
    underwriter: 'Underwriter',
    analyst: 'Risk Analyst',
    viewer: 'Viewer',
  }
  return labels[role]
}

export function getRoleColor(role: UserRole): string {
  const colors: Record<UserRole, string> = {
    admin: '#ef4444',
    underwriter: '#f59e0b',
    analyst: '#3b82f6',
    viewer: '#6b7280',
  }
  return colors[role]
}
