'use client'
import CollectionManager from '@/components/admin/CollectionManager'

const DEPTS = [
  { value: 'computers', label: 'Computers' }, { value: 'laptops', label: 'Laptops' },
  { value: 'mobile', label: 'Mobile' }, { value: 'other', label: 'Other' },
]
const TYPES = [
  { value: 'text', label: 'Text' }, { value: 'number', label: 'Number' }, { value: 'boolean', label: 'Boolean' },
  { value: 'single-select', label: 'Single select' }, { value: 'multi-select', label: 'Multi select' }, { value: 'range', label: 'Range' },
]

export default function FiltersAdminPage() {
  return (
    <CollectionManager
      title="Filter & Attributes Manager"
      subtitle="Department-isolated storefront filters — Computers/Laptops/Mobile never leak"
      apiPath="/api/admin/filters"
      searchKeys={['key', 'labelEn', 'labelAr']}
      columns={[
        { key: 'key', label: 'Key', render: (r) => <span className="font-mono text-xs">{r.key}</span> },
        { key: 'labelEn', label: 'Label', render: (r) => <span>{r.labelEn}{r.labelAr ? <span className="text-white/40 text-xs ms-2" dir="rtl">{r.labelAr}</span> : null}</span> },
        { key: 'type', label: 'Type', render: (r) => <span className="text-xs px-2 py-0.5 rounded-full bg-white/10">{r.type}</span> },
        { key: 'departments', label: 'Departments', render: (r) => <span className="text-xs">{(r.departments || []).length ? r.departments.join(', ') : 'all'}</span> },
        { key: 'visible', label: 'Visible', render: (r) => <span className={`text-xs px-2 py-0.5 rounded-full ${r.visible !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/10 text-white/40'}`}>{r.visible !== false ? 'yes' : 'no'}</span> },
      ]}
      fields={[
        { name: 'key', label: 'Spec key (matches product.specifications)', required: true, placeholder: 'RAM' },
        { name: 'labelEn', label: 'Label (English)', required: true },
        { name: 'labelAr', label: 'Label (Arabic)' },
        { name: 'type', label: 'Filter type', type: 'select', options: TYPES, required: true },
        { name: 'departments', label: 'Departments (comma-separated, empty = all)', type: 'multiselect' },
        { name: 'categories', label: 'Restrict to categories (comma-separated slugs)', type: 'multiselect' },
        { name: 'values', label: 'Allowed values (comma-separated)', type: 'multiselect' },
        { name: 'unit', label: 'Unit (e.g. GB)' },
        { name: 'displayOrder', label: 'Display order', type: 'number' },
        { name: 'visible', label: 'Visible to customers', type: 'checkbox' },
        { name: 'searchable', label: 'Searchable', type: 'checkbox' },
        { name: 'showOnCards', label: 'Show on product cards', type: 'checkbox' },
        { name: 'showOnDetail', label: 'Show on product page', type: 'checkbox' },
      ]}
    />
  )
}
