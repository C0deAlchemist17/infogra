import { describe, it, expect } from 'vitest'
import { hasPermission, effectivePermissions, DEFAULT_ROLES, MODULES, ACTIONS, type AdminUser } from './rbac'

function user(overrides: Partial<AdminUser>): AdminUser {
  return {
    id: 'u1', fullName: 'T', username: 't', passwordHash: 'x:y',
    role: 'viewer', permissions: {}, status: 'active', createdAt: '', ...overrides,
  }
}

describe('RBAC permission resolution', () => {
  it('super-admin role bypasses everything', () => {
    const u = user({ role: 'super-admin' })
    expect(hasPermission(u, 'users', 'delete')).toBe(true)
    expect(hasPermission(u, 'system-settings', 'manage')).toBe(true)
  })

  it('deny-by-default for unassigned permissions', () => {
    const u = user({ role: 'viewer' })
    expect(hasPermission(u, 'products', 'view')).toBe(true)
    expect(hasPermission(u, 'products', 'create')).toBe(false)
    expect(hasPermission(u, 'users', 'view')).toBe(false)
    expect(hasPermission(u, 'pricing', 'edit')).toBe(false)
  })

  it('role grants apply without explicit permissions', () => {
    const pm = user({ role: 'product-manager' })
    expect(hasPermission(pm, 'products', 'edit')).toBe(true)
    expect(hasPermission(pm, 'products', 'delete')).toBe(false) // WRITE set, no delete
    expect(hasPermission(pm, 'pricing', 'edit')).toBe(false)
    expect(hasPermission(pm, 'users', 'view')).toBe(false)
  })

  it('explicit grants extend role permissions', () => {
    const u = user({
      role: 'viewer',
      permissions: { pricing: { edit: true } },
    })
    expect(hasPermission(u, 'pricing', 'edit')).toBe(true)
    expect(hasPermission(u, 'pricing', 'delete')).toBe(false)
  })

  it('explicit denials override role grants', () => {
    const u = user({
      role: 'product-manager',
      permissions: { products: { edit: false } },
    })
    expect(hasPermission(u, 'products', 'edit')).toBe(false)
    expect(hasPermission(u, 'products', 'create')).toBe(true) // still granted by role
  })

  it('technician can edit repair orders but not pricing', () => {
    const t = user({ role: 'technician' })
    expect(hasPermission(t, 'repair-orders', 'edit')).toBe(true)
    expect(hasPermission(t, 'repair-orders', 'delete')).toBe(false)
    expect(hasPermission(t, 'pricing', 'view')).toBe(false)
    expect(hasPermission(t, 'users', 'view')).toBe(false)
  })

  it('effectivePermissions reflects merged result', () => {
    const u = user({ role: 'viewer', permissions: { reports: { export: false } } })
    const eff = effectivePermissions(u)
    expect(eff.reports?.view).toBe(true)
    expect(eff.reports?.export).toBe(false)
    expect(eff.products?.create).toBe(false)
  })

  it('all default roles only reference valid modules/actions', () => {
    for (const role of Object.values(DEFAULT_ROLES)) {
      for (const m of Object.keys(role.permissions)) {
        expect(MODULES).toContain(m as any)
        for (const a of Object.keys(role.permissions[m as keyof typeof role.permissions]!)) {
          expect(ACTIONS).toContain(a as any)
        }
      }
    }
  })
})
