import { NextRequest, NextResponse } from 'next/server'
import { requirePermission } from '@/lib/admin/auth-context'
import { listEntities } from '@/lib/admin/store'
import type { ActivityEntry } from '@/lib/admin/types'

export async function GET(request: NextRequest) {
  const denied = await requirePermission(request, 'activity-logs', 'view')
  if (denied) return denied
  const { searchParams } = new URL(request.url)
  const entityType = searchParams.get('entityType')
  const action = searchParams.get('action')
  const search = (searchParams.get('search') || '').toLowerCase()
  const limit = Math.min(parseInt(searchParams.get('limit') || '200'), 1000)
  let entries = await listEntities<ActivityEntry>('activity-log')
  if (entityType) entries = entries.filter((e) => e.entityType === entityType)
  if (action) entries = entries.filter((e) => e.action === action)
  if (search) entries = entries.filter((e) =>
    [e.actor, e.action, e.entityType, e.entityLabel, e.note]
      .some((v) => v?.toLowerCase().includes(search)))
  entries.sort((a, b) => b.at.localeCompare(a.at))
  return NextResponse.json({ success: true, entries: entries.slice(0, limit) })
}
