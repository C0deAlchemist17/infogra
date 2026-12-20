import ServiceForm from '@/components/admin/ServiceForm'

export default function EditServicePage({ params }: { params: { id: string } }) {
  return <ServiceForm serviceId={params.id} />
}
