import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { imports, exportsList, entries } from '../fixtures/entries.js'
import { ok, list, notFound, validationError, readJson, id, now } from '../lib/response.js'

export const importsHandlers = [
  http.get(apiPattern('/companies/:companyId/imports'), () => list(imports)),

  http.post(apiPattern('/companies/:companyId/imports'), async ({ request }) => {
    const contentType = request.headers.get('content-type') || ''
    if (!contentType.includes('multipart/form-data')) {
      return validationError({ file: ['Un fichier multipart est obligatoire.'] })
    }
    const form = await request.formData().catch(() => null)
    const type = form?.get('type') || 'entries'
    if (!form?.get('file')) {
      return validationError({ file: ['Le fichier est obligatoire.'] })
    }
    const report = {
      id: id('imp'),
      type,
      status: 'completed',
      total_rows: 10,
      accepted_rows: 9,
      rejected_rows: 1,
      progress: 100,
      errors: [{ row: 6, column: 'value', message: 'Valeur numerique invalide.' }],
    }
    imports.push(report)
    return HttpResponse.json({ data: report }, { status: 202 })
  }),

  http.get(apiPattern('/companies/:companyId/imports/:importId'), ({ params }) => {
    const item = imports.find((i) => i.id === params.importId)
    return item ? ok(item) : notFound('Import introuvable.')
  }),

  http.post(apiPattern('/companies/:companyId/exports'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.type || !body.format) {
      return validationError({ type: ['Type et format d\'export obligatoires.'] })
    }
    const exportJob = {
      id: id('exp'),
      company_id: params.companyId,
      type: body.type,
      format: body.format,
      status: 'completed',
      download_url: `/api/v1/companies/${params.companyId}/exports/${Date.now()}/download`,
      created_at: now(),
    }
    exportsList.push(exportJob)
    return HttpResponse.json({ data: exportJob }, { status: 202 })
  }),

  http.get(apiPattern('/sync/pull'), () => {
    return ok({
      server_time: now(),
      changes: entries.map((entry) => ({
        entity: 'entries',
        action: 'upsert',
        payload: entry,
      })),
    })
  }),

  http.post(apiPattern('/sync/push'), async ({ request }) => {
    const body = await readJson(request)
    const operations = Array.isArray(body.operations) ? body.operations : []
    return ok({
      results: operations.map((op) => ({
        operation_id: op.operation_id,
        status: 'applied',
        server_id: id('srv'),
      })),
    })
  }),
]
