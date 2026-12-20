import { NextRequest, NextResponse } from 'next/server'
import { listEntities, getEntity, createEntity, updateEntity, deleteEntity } from './store'
import { requirePermission } from './auth-context'
import { logActivity } from './audit'
import type { Module, Action } from './rbac'

export interface CrudConfig {
  entity: string
  module: Module
  idPrefix: string
  slugify?: (s: string) => string
  beforeCreate?: (body: any) => string | null // returns error message
  beforeUpdate?: (existing: any, patch: any) => string | null
}

const defaultSlug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export function makeCrudHandler(config: CrudConfig) {
  const slugify = config.slugify || defaultSlug

  async function GET(request: NextRequest) {
    const denied = await requirePermission(request, config.module, 'view')
    if (denied) return denied
    const items = await listEntities<any>(config.entity)
    return NextResponse.json({ success: true, items })
  }

  async function POST(request: NextRequest) {
    const denied = await requirePermission(request, config.module, 'create')
    if (denied) return denied
    try {
      const body = await request.json()
      const err = config.beforeCreate?.(body)
      if (err) return NextResponse.json({ error: err }, { status: 400 })
      const now = new Date().toISOString()
      const item = {
        id: `${config.idPrefix}-${Date.now()}`,
        slug: body.slug || slugify(body.nameEn || body.name || body.labelEn || ''),
        createdAt: now,
        updatedAt: now,
        ...body,
      }
      await createEntity(config.entity, item)
      await logActivity({ actor: 'admin', action: `${config.entity}.created`, entityType: config.entity, entityId: item.id, entityLabel: item.nameEn || item.name || item.labelEn })
      return NextResponse.json({ success: true, item })
    } catch {
      return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
    }
  }

  async function PUT(request: NextRequest) {
    const denied = await requirePermission(request, config.module, 'edit')
    if (denied) return denied
    try {
      const body = await request.json()
      const { id, ...patch } = body
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
      const existing = await getEntity<any>(config.entity, id)
      if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
      const err = config.beforeUpdate?.(existing, patch)
      if (err) return NextResponse.json({ error: err }, { status: 400 })
      const updated = await updateEntity<any>(config.entity, id, { ...patch, updatedAt: new Date().toISOString() })
      await logActivity({ actor: 'admin', action: `${config.entity}.updated`, entityType: config.entity, entityId: id, entityLabel: updated?.nameEn || updated?.name })
      return NextResponse.json({ success: true, item: updated })
    } catch {
      return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
    }
  }

  async function DELETE(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const permanent = searchParams.get('permanent') === '1'
    const needed: Action = permanent ? 'delete' : 'archive'
    const denied = await requirePermission(request, config.module, needed)
    if (denied) return denied
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    const existing = await getEntity<any>(config.entity, id)
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (permanent) {
      await deleteEntity(config.entity, id)
      await logActivity({ actor: 'admin', action: `${config.entity}.deleted`, entityType: config.entity, entityId: id })
      return NextResponse.json({ success: true, deleted: true })
    }
    const updated = await updateEntity<any>(config.entity, id, { active: false, archived: true, updatedAt: new Date().toISOString() })
    await logActivity({ actor: 'admin', action: `${config.entity}.archived`, entityType: config.entity, entityId: id })
    return NextResponse.json({ success: true, item: updated })
  }

  return { GET, POST, PUT, DELETE }
}
