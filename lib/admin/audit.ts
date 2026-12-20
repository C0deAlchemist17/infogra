import { createEntity } from './store'
import type { ActivityEntry } from './types'

export async function logActivity(entry: Omit<ActivityEntry, 'id' | 'at'>) {
  try {
    await createEntity<ActivityEntry>('activity-log', {
      ...entry,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(),
    })
  } catch (e) {
    console.error('Failed to write activity log', e)
  }
}
