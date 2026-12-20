'use client'
import CollectionManager from '@/components/admin/CollectionManager'

const DEPTS = [
  { value: 'computers', label: 'Computers' }, { value: 'laptops', label: 'Laptops' },
  { value: 'mobile', label: 'Mobile' }, { value: 'other', label: 'Other' },
]

export default function CategoriesAdminPage() {
  return (
    <CollectionManager
      title="Category Manager"
      subtitle="Product categories with department locking"
      apiPath="/api/admin/categories"
      searchKeys={['nameEn', 'nameAr', 'slug']}
      columns={[
        { key: 'nameEn', label: 'Name', render: (r) => <span>{r.nameEn}{r.nameAr ? <span className="text-white/40 text-xs ms-2" dir="rtl">{r.nameAr}</span> : null}</span> },
        { key: 'slug', label: 'Slug', render: (r) => <span className="font-mono text-xs">{r.slug}</span> },
        { key: 'department', label: 'Department', render: (r) => <span className="text-xs px-2 py-0.5 rounded-full bg-accent-primary/15 text-accent-primary">{r.department}</span> },
        { key: 'order', label: 'Order' },
        { key: 'active', label: 'Status', render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full ${r.active !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'}`}>{r.active !== false ? 'active' : 'inactive'}</span> },
      ]}
      fields={[
        { name: 'nameEn', label: 'Name (English)', required: true },
        { name: 'nameAr', label: 'Name (Arabic)' },
        { name: 'slug', label: 'Slug', placeholder: 'auto if empty' },
        { name: 'department', label: 'Department', type: 'select', options: DEPTS, required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'image', label: 'Image URL' },
        { name: 'banner', label: 'Banner URL' },
        { name: 'order', label: 'Display order', type: 'number' },
        { name: 'active', label: 'Active', type: 'checkbox' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
        { name: 'seoTitle', label: 'SEO title' },
        { name: 'seoDescription', label: 'SEO description', type: 'textarea' },
      ]}
    />
  )
}
