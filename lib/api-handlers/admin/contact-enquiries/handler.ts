import { makeCrudHandler } from '@/lib/admin/crud'

// Contact form enquiries. Created only by the public /api/contact endpoint;
// admins can view, update status, and delete — never create manually.
const crud = makeCrudHandler({
  entity: 'contact-enquiries',
  module: 'contact-messages',
  idPrefix: 'enq',
  beforeUpdate: (_existing: any, patch: any) => {
    if (patch.status !== undefined && !['new', 'read', 'replied', 'archived'].includes(patch.status)) {
      return 'Invalid status'
    }
    return null
  },
})

export const GET = crud.GET
export const PUT = crud.PUT
export const DELETE = crud.DELETE
