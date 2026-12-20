'use client'
import CollectionManager from '@/components/admin/CollectionManager'

const DEPTS = [
  { value: 'computers', label: 'Computers' }, { value: 'laptops', label: 'Laptops' },
  { value: 'mobile', label: 'Mobile' }, { value: 'other', label: 'Other' },
]

export default function BrandsAdminPage() {
  return (
    <CollectionManager
      title="Brand Manager"
      subtitle="Brands with department associations"
      apiPath="/api/admin/brands"
      searchKeys={['name', 'nameAr', 'slug']}
      columns={[
        { key: 'name', label: 'Brand', render: (r) => <span>{r.name}{r.nameAr ? <span className="text-white/40 text-xs ms-2" dir="rtl">{r.nameAr}</span> : null}</span> },
        { key: 'slug', label: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
        { key: 'departments', label: 'Departments', render: (r) => <span className="text-xs">{(r.departments || []).join(', ') || '—'}</span> },
        { key: 'featured', label: 'Featured', render: (r) => r.featured ? <span className="text-amber-400">★</span> : '—' },
        { key: 'visible', label: 'Visible', render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full ${r.visible !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'}`}>{r.visible !== false ? 'yes' : 'no'}</span> },
      ]}
      fields={[
        { name: 'name', label: 'Name (English)', required: true },
        { name: 'nameAr', label: 'Name (Arabic)' },
        { name: 'slug', label: 'Slug', placeholder: 'auto if empty' },
        { name: 'logo', label: 'Logo URL' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'departments', label: 'Departments (comma-separated)', type: 'multiselect', placeholder: 'computers,laptops,mobile' },
        { name: 'order', label: 'Display order', type: 'number' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
        { name: 'visible', label: 'Visible', type: 'checkbox' },
        { name: 'seoTitle', label: 'SEO title' },
        { name: 'seoDescription', label: 'SEO description', type: 'textarea' },
      ]}
    />
  )
}
