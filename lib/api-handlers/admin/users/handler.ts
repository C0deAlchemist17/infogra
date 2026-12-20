import { NextRequest, NextResponse } from 'next/server'
import { listEntities, getEntity, createEntity, updateEntity, deleteEntity } from '@/lib/admin/store'
import { requirePermission, getAuthContext, hashPassword, revokeAllUserSessions } from '@/lib/admin/auth-context'
import { logActivity } from '@/lib/admin/audit'
import { MODULES, ACTIONS, DEFAULT_ROLES, listRoles, type AdminUser, type PermissionMap, type Module, type Action } from '@/lib/admin/rbac'

function publicUser(u: AdminUser) {
  const { passwordHash, ...rest } = u
  return rest
}

function sanitizePermissions(input: any): PermissionMap {
  const out: PermissionMap = {}
  if (!input || typeof input !== 'object') return out
  for (const m of MODULES) {
    const mods = input[m]
    if (!mods || typeof mods !== 'object') continue
    out[m] = {}
    for (const a of ACTIONS) {
      if (typeof mods[a] === 'boolean') out[m]![a] = mods[a]
    }
  }
  return out
}

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'users', 'view')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  if (searchParams.get('roles') === '1') {
    return NextResponse.json({ success: true, roles: listRoles(), modules: MODULES, actions: ACTIONS })
  }
  const users = await listEntities<AdminUser>('users')
  return NextResponse.json({ success: true, users: users.map(publicUser) })
}

export async function POST(request: NextRequest) {
  const denied = await requirePermission(request, 'users', 'create')
  if (denied) return denied
  const ctx = await getAuthContext(request)
  const actor = ctx?.kind === 'owner' ? 'owner' : ctx?.kind === 'user' ? ctx.user.username : 'unknown'

  try {
    const body = await request.json()
    const { fullName, username, email, phone, password, role, permissions, status } = body
    if (!fullName?.trim() || !username?.trim() || !password || !role) {
      return NextResponse.json({ error: 'fullName, username, password and role are required' }, { status: 400 })
    }
    if (role !== 'super-admin' && !DEFAULT_ROLES[role]) {
      return NextResponse.json({ error: 'Unknown role' }, { status: 400 })
    }
    if (role === 'super-admin') {
      return NextResponse.json({ error: 'Cannot create additional Super Admin accounts' }, { status: 400 })
    }
    const existing = await listEntities<AdminUser>('users')
    if (existing.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 })
    }
    const user: AdminUser = {
      id: `usr-${Date.now()}`,
      fullName: fullName.trim(),
      username: username.trim(),
      email: email || undefined,
      phone: phone || undefined,
      passwordHash: hashPassword(password),
      mustChangePassword: true,
      role,
      permissions: sanitizePermissions(permissions),
      status: status === 'disabled' ? 'disabled' : status === 'suspended' ? 'suspended' : 'active',
      createdAt: new Date().toISOString(),
      createdBy: actor,
    }
    await createEntity('users', user)
    await logActivity({ actor, action: 'user.created', entityType: 'user', entityId: user.id, entityLabel: user.username, newValue: `role:${role}` })
    return NextResponse.json({ success: true, user: publicUser(user) })
  } catch {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requirePermission(request, 'users', 'edit')
  if (denied) return denied
  const ctx = await getAuthContext(request)
  const actor = ctx?.kind === 'owner' ? 'owner' : ctx?.kind === 'user' ? ctx.user.username : 'unknown'

  try {
    const body = await request.json()
    const { id, ...patch } = body
    if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    const existing = await getEntity<AdminUser>('users', id)
    if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // Self-protection: cannot edit own role/permissions/status
    const isSelf = ctx?.kind === 'user' && ctx.user.id === id
    if (isSelf && (patch.role !== undefined || patch.permissions !== undefined || patch.status !== undefined)) {
      return NextResponse.json({ error: 'You cannot change your own role, permissions or status' }, { status: 403 })
    }

    const updates: Record<string, any> = {}
    if (patch.fullName !== undefined) updates.fullName = String(patch.fullName).trim()
    if (patch.email !== undefined) updates.email = patch.email || undefined
    if (patch.phone !== undefined) updates.phone = patch.phone || undefined
    if (patch.role !== undefined) {
      if (patch.role === 'super-admin') return NextResponse.json({ error: 'Cannot assign Super Admin role' }, { status: 400 })
      if (!DEFAULT_ROLES[patch.role]) return NextResponse.json({ error: 'Unknown role' }, { status: 400 })
      updates.role = patch.role
    }
    if (patch.permissions !== undefined) updates.permissions = sanitizePermissions(patch.permissions)
    if (patch.status !== undefined) {
      if (!['active', 'suspended', 'disabled'].includes(patch.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
      }
      updates.status = patch.status
      if (patch.status !== 'active') {
        await revokeAllUserSessions(id, actor)
        await logActivity({ actor, action: `user.${patch.status}`, entityType: 'user', entityId: id, entityLabel: existing.username })
      } else {
        await logActivity({ actor, action: 'user.activated', entityType: 'user', entityId: id, entityLabel: existing.username })
      }
    }
    if (patch.password) {
      if (String(patch.password).length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
      updates.passwordHash = hashPassword(String(patch.password))
      updates.mustChangePassword = true
      await revokeAllUserSessions(id, actor)
      await logActivity({ actor, action: 'user.password-reset', entityType: 'user', entityId: id, entityLabel: existing.username })
    }
    if (patch.clearMustChangePassword) updates.mustChangePassword = false

    const updated = await updateEntity<AdminUser>('users', id, updates as Partial<AdminUser>)
    if (patch.role !== undefined || patch.permissions !== undefined) {
      await revokeAllUserSessions(id, actor)
      await logActivity({
        actor, action: patch.role !== undefined ? 'user.role-changed' : 'user.permissions-changed',
        entityType: 'user', entityId: id, entityLabel: existing.username,
        previousValue: patch.role !== undefined ? existing.role : undefined,
        newValue: patch.role !== undefined ? patch.role : 'permissions updated',
      })
    }
    return NextResponse.json({ success: true, user: publicUser(updated!) })
  } catch {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requirePermission(request, 'users', 'delete')
  if (denied) return denied
  const ctx = await getAuthContext(request)
  const actor = ctx?.kind === 'owner' ? 'owner' : ctx?.kind === 'user' ? ctx.user.username : 'unknown'
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 })
  const existing = await getEntity<AdminUser>('users', id)
  if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 })
  if (ctx?.kind === 'user' && ctx.user.id === id) {
    return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 403 })
  }
  if (existing.role === 'super-admin') {
    return NextResponse.json({ error: 'Super Admin accounts cannot be deleted' }, { status: 403 })
  }
  const permanent = searchParams.get('permanent') === '1'
  if (permanent) {
    await revokeAllUserSessions(id, actor)
    await deleteEntity('users', id)
    await logActivity({ actor, action: 'user.deleted', entityType: 'user', entityId: id, entityLabel: existing.username })
    return NextResponse.json({ success: true, deleted: true })
  }
  await updateEntity<AdminUser>('users', id, { status: 'disabled' })
  await revokeAllUserSessions(id, actor)
  await logActivity({ actor, action: 'user.disabled', entityType: 'user', entityId: id, entityLabel: existing.username })
  return NextResponse.json({ success: true, disabled: true })
}
