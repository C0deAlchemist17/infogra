// RBAC: modules, roles, permission resolution for the Control Center.

export const MODULES = [
  'overview', 'products', 'product-categories', 'brands', 'pricing', 'inventory',
  'product-imports', 'kimo-sync', 'services', 'service-categories', 'service-requests',
  'repair-orders', 'customers', 'contact-messages', 'promotions', 'website-content', 'media-library',
  'navigation', 'seo', 'reports', 'activity-logs', 'users', 'system-settings',
] as const
export type Module = typeof MODULES[number]

export const ACTIONS = ['view', 'create', 'edit', 'delete', 'archive', 'restore', 'publish', 'import', 'export', 'approve', 'manage'] as const
export type Action = typeof ACTIONS[number]

export type PermissionMap = Partial<Record<Module, Partial<Record<Action, boolean>>>>

export interface AdminUser {
  id: string
  fullName: string
  username: string
  email?: string
  phone?: string
  passwordHash: string // scrypt: salt:hash hex — never plaintext
  mustChangePassword?: boolean
  role: string // role id, or 'super-admin'
  permissions: PermissionMap // explicit grants/denies layered over role
  status: 'active' | 'suspended' | 'disabled'
  createdAt: string
  lastLogin?: string
  lastActivity?: string
  createdBy?: string
}

export interface AdminSession {
  id: string
  userId: string // 'owner' for legacy env-credential sessions
  createdAt: string
  expiresAt: number
  revoked?: boolean
  ip?: string
}

// ---------- Default roles ----------
// permission shorthand: '*' = all actions for listed modules; 'rw' = view/create/edit;
// 'ro' = view only. Deny-by-default for anything not listed.

const ALL = Object.fromEntries(MODULES.map((m) => [m, Object.fromEntries(ACTIONS.map((a) => [a, true]))])) as PermissionMap

function perm(mods: Module[], actions: Action[]): PermissionMap {
  const map: PermissionMap = {}
  for (const m of mods) map[m] = Object.fromEntries(actions.map((a) => [a, true]))
  return map
}

const CRUD: Action[] = ['view', 'create', 'edit', 'delete', 'archive', 'restore', 'publish']
const WRITE: Action[] = ['view', 'create', 'edit', 'publish']
const READ: Action[] = ['view']

export const DEFAULT_ROLES: Record<string, { label: string; permissions: PermissionMap }> = {
  'super-admin': { label: 'Super Admin', permissions: ALL },
  administrator: {
    label: 'Administrator',
    permissions: perm(
      ['overview', 'products', 'product-categories', 'brands', 'pricing', 'inventory',
        'product-imports', 'kimo-sync', 'services', 'service-categories', 'service-requests',
        'repair-orders', 'customers', 'contact-messages', 'promotions', 'website-content', 'media-library',
        'navigation', 'seo', 'reports', 'activity-logs'],
      [...CRUD, 'import', 'export', 'approve', 'manage']
    ),
  },
  'product-manager': {
    label: 'Product Manager',
    permissions: perm(['overview', 'products', 'product-categories', 'brands'], [...WRITE, 'archive', 'restore', 'publish']),
  },
  'pricing-manager': {
    label: 'Pricing Manager',
    permissions: perm(['overview', 'products', 'pricing', 'reports'], [...WRITE, 'approve', 'export']),
  },
  'inventory-manager': {
    label: 'Inventory Manager',
    permissions: perm(['overview', 'products', 'inventory', 'reports'], [...WRITE, 'approve', 'export']),
  },
  'service-manager': {
    label: 'Service Manager',
    permissions: perm(['overview', 'services', 'service-categories', 'service-requests', 'repair-orders', 'contact-messages'], [...CRUD, 'approve']),
  },
  technician: {
    label: 'Technician',
    permissions: perm(['overview', 'service-requests', 'repair-orders'], ['view', 'edit']),
  },
  'content-manager': {
    label: 'Content Manager',
    permissions: perm(['overview', 'services', 'website-content', 'media-library', 'navigation', 'seo'], [...WRITE, 'publish']),
  },
  viewer: {
    label: 'Viewer',
    permissions: perm(['overview', 'products', 'services', 'service-requests', 'reports'], READ),
  },
}

export function listRoles() {
  return Object.entries(DEFAULT_ROLES).map(([id, r]) => ({ id, ...r }))
}

function rolePermissions(roleId: string): PermissionMap {
  return DEFAULT_ROLES[roleId]?.permissions || {}
}

// Effective permission: explicit deny > explicit grant > role grant > deny-by-default.
export function hasPermission(user: AdminUser | null, module: Module, action: Action): boolean {
  if (!user) return false
  if (user.role === 'super-admin') return true
  const explicit = user.permissions?.[module]?.[action]
  if (explicit === false) return false
  if (explicit === true) return true
  return !!rolePermissions(user.role)[module]?.[action]
}

export function effectivePermissions(user: AdminUser): PermissionMap {
  const role = rolePermissions(user.role)
  const out: PermissionMap = {}
  for (const m of MODULES) {
    out[m] = {}
    for (const a of ACTIONS) {
      const explicit = user.permissions?.[m]?.[a]
      out[m]![a] = explicit !== undefined ? explicit : !!role[m]?.[a]
    }
  }
  return out
}
