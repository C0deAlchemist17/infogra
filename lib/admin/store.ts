// Generic JSON entity store for Control Center modules.
// Each entity type is a JSON file under data/storage/collections/.
import * as fs from 'fs'
import * as path from 'path'

const COLLECTIONS_DIR = path.join(process.cwd(), 'data', 'storage', 'collections')

function fileFor(entity: string) {
  return path.join(COLLECTIONS_DIR, `${entity}.json`)
}

async function readAll<T>(entity: string): Promise<T[]> {
  const file = fileFor(entity)
  if (!fs.existsSync(file)) return []
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf-8'))
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

async function writeAll<T>(entity: string, items: T[]): Promise<void> {
  if (!fs.existsSync(COLLECTIONS_DIR)) fs.mkdirSync(COLLECTIONS_DIR, { recursive: true })
  fs.writeFileSync(fileFor(entity), JSON.stringify(items, null, 2), 'utf-8')
}

export async function listEntities<T>(entity: string): Promise<T[]> {
  return readAll<T>(entity)
}

export async function getEntity<T extends { id: string }>(entity: string, id: string): Promise<T | null> {
  const items = await readAll<T>(entity)
  return items.find((i) => i.id === id) || null
}

export async function createEntity<T extends { id: string }>(entity: string, item: T): Promise<T> {
  const items = await readAll<T>(entity)
  items.push(item)
  await writeAll(entity, items)
  return item
}

export async function updateEntity<T extends { id: string }>(entity: string, id: string, patch: Partial<T>): Promise<T | null> {
  const items = await readAll<T>(entity)
  const index = items.findIndex((i) => i.id === id)
  if (index < 0) return null
  items[index] = { ...items[index], ...patch, id }
  await writeAll(entity, items)
  return items[index]
}

export async function deleteEntity(entity: string, id: string): Promise<boolean> {
  const items = await readAll<{ id: string }>(entity)
  const next = items.filter((i) => i.id !== id)
  if (next.length === items.length) return false
  await writeAll(entity, next)
  return true
}
