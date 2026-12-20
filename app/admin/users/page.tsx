'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Edit, Trash2, KeyRound, ShieldCheck, X, Copy } from 'lucide-react'

interface Role { id: string; label: string }
interface User {
  id: string; fullName: string; username: string; email?: string; phone?: string
  role: string; permissions: any; status: string; createdAt: string
  lastLogin?: string; mustChangePassword?: boolean
}

const MODULE_LABELS: Record<string, string> = {
  overview: 'Overview', products: 'Products', 'product-categories': 'Categories', brands: 'Brands',
  pricing: 'Pricing', inventory: 'Inventory', 'product-imports': 'Product Imports',
  'kimo-sync': 'Kimo Sync', services: 'Services', 'service-categories': 'Service Categories',
  'service-requests': 'Service Requests', 'repair-orders': 'Repair Orders', customers: 'Customers',
  promotions: 'Promotions', 'website-content': 'Website Content', 'media-library': 'Media Library',
  navigation: 'Navigation', seo: 'SEO', reports: 'Reports', 'activity-logs': 'Activity Logs',
  users: 'User Management', 'system-settings': 'System Settings',
}
const ACTION_LABELS: Record<string, string> = {
  view: 'View', create: 'Create', edit: 'Edit', delete: 'Delete', archive: 'Archive',
  restore: 'Restore', publish: 'Publish', import: 'Import', export: 'Export',
  approve: 'Approve', manage: 'Manage',
}

const EMPTY_FORM = { fullName: '', username: '', email: '', phone: '', password: '', role: 'viewer', status: 'active' }

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [modules, setModules] = useState<string[]>([])
  const [actions, setActions] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [form, setForm] = useState<any>(EMPTY_FORM)
  const [perms, setPerms] = useState<Record<string, Record<string, boolean | undefined>>>({})
  const [permMode, setPermMode] = useState<'role' | 'custom'>('role')
  const [error, setError] = useState('')
  const [me, setMe] = useState<string>('')

  const load = useCallback(async () => {
    const [uRes, metaRes] = await Promise.all([
      fetch('/api/admin/users'),
      fetch('/api/admin/users?roles=1'),
    ])
    if (uRes.ok) { const d = await uRes.json(); setUsers(d.users || []) }
    else setError('Failed to load users — check permissions.')
    if (metaRes.ok) {
      const d = await metaRes.json()
      setRoles(d.roles || []); setModules(d.modules || []); setActions(d.actions || [])
    }
    setLoading(false)
  }, [])
  useEffect(() => { load() }, [load])

  const startEdit = (u: User | 'new') => {
    setEditing(u); setError('')
    if (u === 'new') {
      setForm(EMPTY_FORM); setPerms({}); setPermMode('role')
    } else {
      setForm({ fullName: u.fullName, username: u.username, email: u.email || '', phone: u.phone || '', password: '', role: u.role, status: u.status })
      setPerms(u.permissions || {}); setPermMode('custom')
    }
  }

  const setPerm = (m: string, a: string, v: boolean | undefined) =>
    setPerms((p) => ({ ...p, [m]: { ...p[m], [a]: v } }))

  const moduleAll = (m: string, v: boolean | undefined) => {
    setPerms((p) => {
      const next = { ...p, [m]: { ...(p[m] || {}) } }
      for (const a of actions) next[m]![a] = v
      return next
    })
  }

  const setAllModules = (v: boolean | undefined) => {
    const next: any = {}
    for (const m of modules) {
      next[m] = {}
      for (const a of actions) next[m][a] = v
    }
    setPerms(next)
  }

  const copyFrom = (u: User) => {
    setForm((f: any) => ({ ...f, role: u.role }))
    setPerms(JSON.parse(JSON.stringify(u.permissions || {})))
    setPermMode('custom')
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload: any = { ...form }
    if (!payload.password) delete payload.password
    if (permMode === 'custom') payload.permissions = perms
    else payload.permissions = {}
    const res = await fetch('/api/admin/users', {
      method: editing === 'new' ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing === 'new' ? payload : { id: (editing as User).id, ...payload }),
    })
    const d = await res.json()
    if (!res.ok) { setError(d.error || 'Save failed'); return }
    setEditing(null); load()
  }

  const act = async (id: string, method: string, qs = '') => {
    if (!confirm('Are you sure?')) return
    await fetch(`/api/admin/users?id=${id}${qs}`, { method })
    load()
  }

  const resetPassword = async (u: User) => {
    const pw = prompt(`New password for ${u.username} (min 8 chars):`)
    if (!pw) return
    await fetch('/api/admin/users', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: u.id, password: pw }),
    })
    load()
  }

  const input = 'w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30'
  const label = 'block text-xs font-medium text-white/50 mb-1'
  const STATUS_STYLE: Record<string, string> = {
    active: 'bg-emerald-500/15 text-emerald-400',
    suspended: 'bg-amber-500/15 text-amber-400',
    disabled: 'bg-red-500/15 text-red-400',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users & Permissions</h1>
          <p className="text-white/50 text-sm">{users.length} accounts · deny-by-default permission matrix</p>
        </div>
        <button onClick={() => startEdit('new')} className="inline-flex items-center gap-2 bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {error && !editing && <div className="text-red-400 text-sm">{error}</div>}

      {editing && (
        <form onSubmit={save} className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-semibold">{editing === 'new' ? 'New User' : `Edit ${form.username}`}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          {error && <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className={label}>Full name *</label><input className={input} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div><label className={label}>Username *</label><input className={input} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required disabled={editing !== 'new'} /></div>
            <div><label className={label}>Password {editing !== 'new' && '(blank = keep)'}</label><input className={input} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={editing === 'new'} minLength={editing === 'new' ? 8 : undefined} /></div>
            <div><label className={label}>Email</label><input className={input} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={label}>Phone</label><input className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={label}>Role</label>
              <select className={input} value={form.role} onChange={(e) => { setForm({ ...form, role: e.target.value }); setPermMode('role'); setPerms({}) }}>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>
            {editing !== 'new' && (
              <div><label className={label}>Status</label>
                <select className={input} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option><option value="suspended">Suspended</option><option value="disabled">Disabled</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-white/60">Permissions:</span>
            <button type="button" onClick={() => setPermMode('role')} className={`text-xs px-3 py-1 rounded-full ${permMode === 'role' ? 'bg-accent-primary/20 text-white' : 'bg-white/5 text-white/50'}`}>Role defaults</button>
            <button type="button" onClick={() => setPermMode('custom')} className={`text-xs px-3 py-1 rounded-full ${permMode === 'custom' ? 'bg-accent-primary/20 text-white' : 'bg-white/5 text-white/50'}`}>Custom matrix</button>
            {editing !== 'new' && users.length > 1 && (
              <select className="text-xs bg-white/5 border border-white/10 rounded px-2 py-1 text-white/60" value="" onChange={(e) => { const u = users.find((x) => x.id === e.target.value); if (u) copyFrom(u) }}>
                <option value="">Copy permissions from…</option>
                {users.filter((u) => u.id !== (editing as User).id).map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
              </select>
            )}
          </div>

          {permMode === 'custom' && (
            <div className="border border-white/10 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between bg-white/5 px-3 py-2">
                <span className="text-xs text-white/50">Explicit grants (✓) / denials (✗) override role defaults. Blank = inherit.</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAllModules(true)} className="text-xs text-emerald-400 hover:underline">Allow all</button>
                  <button type="button" onClick={() => setAllModules(false)} className="text-xs text-red-400 hover:underline">Deny all</button>
                  <button type="button" onClick={() => setPerms({})} className="text-xs text-white/50 hover:underline">Reset to role</button>
                </div>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="bg-white/5 text-white/50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Module</th>
                      {actions.map((a) => <th key={a} className="px-2 py-2 font-medium text-center">{ACTION_LABELS[a]}</th>)}
                      <th className="px-2 py-2 font-medium text-center">All</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {modules.map((m) => (
                      <tr key={m} className="hover:bg-white/5">
                        <td className="px-3 py-1.5 text-white/70">{MODULE_LABELS[m] || m}</td>
                        {actions.map((a) => {
                          const v = perms[m]?.[a]
                          return (
                            <td key={a} className="px-2 py-1.5 text-center">
                              <button type="button" title={v === undefined ? 'inherit role' : v ? 'granted' : 'denied'}
                                onClick={() => setPerm(m, a, v === undefined ? true : v === true ? false : undefined)}
                                className={`w-6 h-6 rounded text-xs ${v === true ? 'bg-emerald-500/20 text-emerald-400' : v === false ? 'bg-red-500/20 text-red-400 line-through' : 'bg-white/5 text-white/30'}`}>
                                {v === true ? '✓' : v === false ? '✗' : '·'}
                              </button>
                            </td>
                          )
                        })}
                        <td className="px-2 py-1.5 text-center">
                          <button type="button" onClick={() => moduleAll(m, perms[m] && Object.values(perms[m]!).every((v) => v === true) ? undefined : true)} className="text-white/30 hover:text-white text-xs">⇅</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="bg-accent-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">Save User</button>
            <button type="button" onClick={() => setEditing(null)} className="text-white/60 px-4 py-2 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-white/5 text-white/50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Last Login</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">Loading…</td></tr>
              : users.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-white/40">No users yet — your owner login still works via env credentials.</td></tr>
              : users.map((u) => (
                <tr key={u.id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="text-white font-medium flex items-center gap-2">
                      {u.fullName}
                      {u.mustChangePassword && <span className="text-[10px] bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded">pwd change req.</span>}
                    </div>
                    <div className="text-white/40 text-xs">@{u.username}{u.email ? ` · ${u.email}` : ''}</div>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-accent-primary/15 text-accent-primary">{roles.find((r) => r.id === u.role)?.label || u.role}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[u.status] || ''}`}>{u.status}</span></td>
                  <td className="px-4 py-3 text-white/40 text-xs">{u.lastLogin?.slice(0, 16).replace('T', ' ') || '—'}</td>
                  <td className="px-4 py-3 text-white/40 text-xs">{u.createdAt?.slice(0, 10)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => startEdit(u)} className="p-1.5 text-white/50 hover:text-white" title="Edit"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => resetPassword(u)} className="p-1.5 text-white/50 hover:text-amber-400" title="Reset password"><KeyRound className="w-4 h-4" /></button>
                      {u.status === 'active'
                        ? <button onClick={() => act(u.id, 'PUT')} className="p-1.5 text-white/50 hover:text-amber-400 text-xs" title="Suspend">⏸</button>
                        : <button onClick={async () => { await fetch('/api/admin/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, status: 'active' }) }); load() }} className="p-1.5 text-white/50 hover:text-emerald-400 text-xs" title="Activate">▶</button>}
                      <button onClick={() => act(u.id, 'DELETE')} className="p-1.5 text-white/50 hover:text-red-400" title="Disable"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="text-white/30 text-xs flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Permissions are enforced server-side on every admin API. The owner (env credentials) always has full access.</p>
    </div>
  )
}
