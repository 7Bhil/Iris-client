import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { entries, entryTemplates, recurringEntries, imports } from '../fixtures/entries.js'
import {
  ok,
  list,
  paginate,
  notFound,
  conflict,
  validationError,
  readJson,
  id,
  now,
  sumStrings,
} from '../lib/response.js'

function findEntry(entryId) {
  return entries.find((e) => e.id === entryId)
}

function validateEntry(body) {
  const fields = {}
  if (!body.journal_id) fields.journal_id = ['Le journal est obligatoire.']
  if (!body.piece_number) fields.piece_number = ['Le numero de piece est obligatoire.']
  if (!body.piece_date) fields.piece_date = ['La date de piece est obligatoire.']
  if (!body.entry_date) fields.entry_date = ['La date comptable est obligatoire.']
  if (!body.label) fields.label = ['Le libelle est obligatoire.']
  if (!Array.isArray(body.lines) || body.lines.length < 2) {
    fields.lines = ['Une ecriture doit contenir au moins deux lignes.']
  } else {
    const debit = sumStrings(body.lines.map((l) => l.debit))
    const credit = sumStrings(body.lines.map((l) => l.credit))
    if (debit !== credit) fields.lines = [`Ecriture desequilibree : debit ${debit} different du credit ${credit}.`]
    if (body.lines.some((l) => !l.account_id || (!Number(l.debit) && !Number(l.credit)))) {
      fields.lines = ['Chaque ligne doit avoir un compte et un montant debit ou credit.']
    }
  }
  return fields
}

function buildEntry(companyId, body, status = 'draft') {
  const totalDebit = sumStrings((body.lines || []).map((l) => l.debit))
  const totalCredit = sumStrings((body.lines || []).map((l) => l.credit))
  return {
    id: id('ent'),
    company_id: companyId,
    establishment_id: body.establishment_id || 'est_001',
    journal_id: body.journal_id,
    journal_code: body.journal_id ? body.journal_id.replace('jrn_', '').toUpperCase() : 'OD',
    piece_number: body.piece_number,
    piece_date: body.piece_date,
    entry_date: body.entry_date,
    label: body.label,
    reference: body.reference || body.piece_number,
    status,
    total_debit: totalDebit,
    total_credit: totalCredit,
    balanced: totalDebit === totalCredit,
    authored_by: 'usr_001',
    validated_by: null,
    validated_at: null,
    reversed_entry_id: null,
    lines: (body.lines || []).map((line, index) => ({
      id: id('ln'),
      account_number: line.account_id ? line.account_id.replace('acc_', '') : '',
      account_label: line.account_label || line.account_id,
      matched_amount: '0.00',
      attachments: [],
      ...line,
      debit: line.debit || '0.00',
      credit: line.credit || '0.00',
      _index: index,
    })),
    created_at: now(),
    updated_at: now(),
  }
}

export const entriesHandlers = [
  http.get(apiPattern('/companies/:companyId/entries'), ({ params, request }) => {
    const url = new URL(request.url)
    let items = entries.filter((e) => e.company_id === params.companyId)
    const journalId = url.searchParams.get('journal_id')
    const status = url.searchParams.get('status')
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    const search = (url.searchParams.get('search') || '').toLowerCase()
    if (journalId) items = items.filter((e) => e.journal_id === journalId)
    if (status) items = items.filter((e) => e.status === status)
    if (dateFrom) items = items.filter((e) => e.entry_date >= dateFrom)
    if (dateTo) items = items.filter((e) => e.entry_date <= dateTo)
    if (search) items = items.filter((e) => e.label.toLowerCase().includes(search) || e.piece_number.toLowerCase().includes(search))
    const paged = paginate(request, items)
    return HttpResponse.json(paged)
  }),

  http.post(apiPattern('/companies/:companyId/entries'), async ({ params, request }) => {
    const body = await readJson(request)
    const fields = validateEntry(body)
    if (Object.keys(fields).length) return validationError(fields)
    const entry = buildEntry(params.companyId, body, body.submit ? 'submitted' : 'draft')
    entries.push(entry)
    return HttpResponse.json({ data: entry }, { status: 201 })
  }),

  http.post(apiPattern('/companies/:companyId/entries/import'), async ({ request }) => {
    const fileName = request.headers.get('content-type')?.includes('multipart') ? 'fichier-importe.xlsx' : 'import'
    const report = {
      id: id('imp'),
      type: 'entries',
      status: 'completed',
      total_rows: 3,
      accepted_rows: 2,
      rejected_rows: 1,
      progress: 100,
      errors: [{ row: 3, column: 'lines', message: `Ecriture desequilibree dans ${fileName}.` }],
    }
    imports.push(report)
    return HttpResponse.json({ data: report }, { status: 202 })
  }),

  http.get(apiPattern('/companies/:companyId/entries/:entryId'), ({ params }) => {
    const entry = findEntry(params.entryId)
    return entry ? ok(entry) : notFound('Ecriture introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/entries/:entryId'), async ({ params, request }) => {
    const entry = findEntry(params.entryId)
    if (!entry) return notFound('Ecriture introuvable.')
    if (entry.status !== 'draft') return conflict('Seul un brouillon peut etre modifie.')
    const body = await readJson(request)
    const fields = validateEntry(body)
    if (Object.keys(fields).length) return validationError(fields)
    Object.assign(entry, {
      ...body,
      total_debit: sumStrings(body.lines.map((l) => l.debit)),
      total_credit: sumStrings(body.lines.map((l) => l.credit)),
      balanced: true,
      updated_at: now(),
    })
    return ok(entry)
  }),

  http.post(apiPattern('/companies/:companyId/entries/:entryId/submit'), ({ params }) => {
    const entry = findEntry(params.entryId)
    if (!entry) return notFound('Ecriture introuvable.')
    if (entry.status !== 'draft' && entry.status !== 'rejected') return conflict('Cette ecriture ne peut pas etre soumise.')
    entry.status = 'submitted'
    entry.updated_at = now()
    return ok(entry)
  }),

  http.post(apiPattern('/companies/:companyId/entries/:entryId/validate'), ({ params }) => {
    const entry = findEntry(params.entryId)
    if (!entry) return notFound('Ecriture introuvable.')
    if (!entry.balanced) return validationError({ lines: ['Ecriture desequilibree.'] })
    if (entry.status === 'posted') return conflict('Ecriture deja comptabilisee.')
    entry.status = 'posted'
    entry.validated_by = 'usr_001'
    entry.validated_at = now()
    entry.updated_at = now()
    return ok(entry)
  }),

  http.post(apiPattern('/companies/:companyId/entries/:entryId/reject'), async ({ params, request }) => {
    const entry = findEntry(params.entryId)
    if (!entry) return notFound('Ecriture introuvable.')
    const body = await readJson(request)
    if (!body.reason) return validationError({ reason: ['Le motif de rejet est obligatoire.'] })
    entry.status = 'rejected'
    entry.rejection_reason = body.reason
    entry.updated_at = now()
    return ok(entry)
  }),

  http.post(apiPattern('/companies/:companyId/entries/:entryId/reverse'), async ({ params, request }) => {
    const entry = findEntry(params.entryId)
    if (!entry) return notFound('Ecriture introuvable.')
    const body = await readJson(request)
    if (!body.date || !body.reason) return validationError({ reason: ['Date et motif obligatoires.'] })
    const reversed = {
      ...entry,
      id: id('ent'),
      piece_number: `${entry.piece_number}-EXT`,
      piece_date: body.date,
      entry_date: body.date,
      label: `Extourne de ${entry.piece_number} : ${body.reason}`,
      status: 'posted',
      reversed_entry_id: entry.id,
      validated_by: 'usr_001',
      validated_at: now(),
      lines: entry.lines.map((line) => ({
        ...line,
        id: id('ln'),
        debit: line.credit,
        credit: line.debit,
      })),
      created_at: now(),
      updated_at: now(),
    }
    entries.push(reversed)
    return HttpResponse.json({ data: reversed }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/entry-templates'), ({ params }) => {
    return list(entryTemplates.filter((t) => t.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/entry-templates'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.name || !body.journal_id || !Array.isArray(body.lines) || body.lines.length < 2) {
      return validationError({ name: ['Nom, journal et au moins deux lignes obligatoires.'] })
    }
    const template = { id: id('tpl'), company_id: params.companyId, active: true, ...body }
    entryTemplates.push(template)
    return HttpResponse.json({ data: template }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/entry-templates/:templateId'), ({ params }) => {
    const item = entryTemplates.find((t) => t.id === params.templateId)
    return item ? ok(item) : notFound('Modele introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/entry-templates/:templateId'), async ({ params, request }) => {
    const item = entryTemplates.find((t) => t.id === params.templateId)
    if (!item) return notFound('Modele introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.get(apiPattern('/companies/:companyId/recurring-entries'), ({ params }) => {
    return list(recurringEntries.filter((r) => r.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/recurring-entries'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.template_id || !body.frequency || !body.next_run_date) {
      return validationError({ template_id: ['Modele, frequence et date obligatoires.'] })
    }
    if (body.end_date && body.end_date < body.next_run_date) {
      return validationError({ end_date: ['La date de fin doit etre posterieure a la prochaine execution.'] })
    }
    const item = { id: id('rec'), company_id: params.companyId, status: 'active', ...body }
    recurringEntries.push(item)
    return HttpResponse.json({ data: item }, { status: 201 })
  }),
]
