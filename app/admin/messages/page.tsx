'use client'
import CollectionManager from '@/components/admin/CollectionManager'

const EMAIL_STATUS: Record<string, string> = {
  sent: 'bg-emerald-500/15 text-emerald-400',
  pending: 'bg-amber-500/15 text-amber-400',
  not_configured: 'bg-white/10 text-white/50',
  provider_error: 'bg-red-500/15 text-red-400',
}

export default function ContactMessagesPage() {
  return (
    <CollectionManager
      title="Contact Messages"
      subtitle="Website contact form enquiries — every submission is stored here even if email delivery fails"
      apiPath="/api/admin/contact-enquiries"
      searchKeys={['name', 'email', 'subject', 'message']}
      columns={[
        { key: 'createdAt', label: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</span> },
        { key: 'name', label: 'From', render: (r) => <span>{r.name}<span className="block text-xs text-white/40">{r.email}{r.phone ? ` · ${r.phone}` : ''}</span></span> },
        { key: 'subject', label: 'Subject', render: (r) => <span className="text-sm">{r.subject}</span> },
        { key: 'message', label: 'Message', render: (r) => <span className="text-xs text-white/60 line-clamp-2 max-w-[280px] inline-block">{r.message}</span> },
        { key: 'emailStatus', label: 'Email', render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full ${EMAIL_STATUS[r.emailStatus] || 'bg-white/10 text-white/50'}`}>{r.emailStatus || 'unknown'}</span> },
        { key: 'status', label: 'Status', render: (r) => <span className="text-xs px-2 py-0.5 rounded-full bg-accent-primary/15 text-accent-primary">{r.status || 'new'}</span> },
      ]}
      fields={[
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'new', label: 'New' },
          { value: 'read', label: 'Read' },
          { value: 'replied', label: 'Replied' },
          { value: 'archived', label: 'Archived' },
        ]},
        { name: 'internalNote', label: 'Internal note' },
      ]}
    />
  )
}
