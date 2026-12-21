import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { attachments } from '../fixtures/ged.js'
import { ok, list, notFound, validationError, noContent, id, now } from '../lib/response.js'

export const gedHandlers = [
  http.get(apiPattern('/companies/:companyId/attachments'), ({ params, request }) => {
    const url = new URL(request.url)
    const search = (url.searchParams.get('search') || '').toLowerCase()
    const type = url.searchParams.get('type')
    const partyId = url.searchParams.get('party_id')
    let items = attachments.filter((a) => a.company_id === params.companyId)
    if (search) items = items.filter((a) => a.filename.toLowerCase().includes(search) || a.reference.toLowerCase().includes(search))
    if (type) items = items.filter((a) => a.type === type)
    if (partyId) items = items.filter((a) => a.party_id === partyId)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/attachments'), async ({ params, request }) => {
    const contentType = request.headers.get('content-type') || ''
    if (!contentType.includes('multipart/form-data')) {
      return validationError({ file: ['Un fichier multipart est obligatoire.'] })
    }
    const form = await request.formData().catch(() => null)
    const file = form?.get('file')
    if (!file || typeof file === 'string') {
      return validationError({ file: ['Le fichier est obligatoire.'] })
    }
    const attachment = {
      id: id('att'),
      company_id: params.companyId,
      filename: file.name || 'document.pdf',
      mime_type: file.type || 'application/octet-stream',
      size: file.size || 0,
      reference: form.get('reference') || `REF-${Date.now()}`,
      type: form.get('type') || 'other',
      confidentiality: form.get('confidentiality') || 'normal',
      fingerprint: `sha256:mock-${Math.random().toString(36).slice(2, 10)}`,
      entry_id: form.get('entry_id') || null,
      document_id: form.get('document_id') || null,
      party_id: form.get('party_id') || null,
      uploaded_by: 'usr_001',
      created_at: now(),
    }
    attachments.push(attachment)
    return HttpResponse.json({ data: attachment }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/attachments/:attachmentId'), ({ params }) => {
    const item = attachments.find((a) => a.id === params.attachmentId)
    return item ? ok(item) : notFound('Piece introuvable.')
  }),

  http.delete(apiPattern('/companies/:companyId/attachments/:attachmentId'), ({ params }) => {
    const index = attachments.findIndex((a) => a.id === params.attachmentId)
    if (index === -1) return notFound('Piece introuvable.')
    if (attachments[index].entry_id) return validationError({ entry_id: ['Une piece rattachee a une ecriture ne peut pas etre supprimee.'] })
    attachments.splice(index, 1)
    return noContent()
  }),

  http.get(apiPattern('/companies/:companyId/attachments/:attachmentId/download'), ({ params }) => {
    const item = attachments.find((a) => a.id === params.attachmentId)
    if (!item) return notFound('Piece introuvable.')
    return new HttpResponse(`Contenu simule de ${item.filename}`, {
      status: 200,
      headers: { 'Content-Type': item.mime_type },
    })
  }),
]
