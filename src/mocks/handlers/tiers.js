import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { parties, documents, payments, letterings, agingByParty } from '../fixtures/tiers.js'
import { entries } from '../fixtures/entries.js'
import { ok, list, paginate, notFound, validationError, readJson, id, now, sumStrings } from '../lib/response.js'

function findParty(partyId) {
  return parties.find((p) => p.id === partyId)
}

function findDocument(documentId) {
  return documents.find((d) => d.id === documentId)
}

function computeDocumentLines(lines = [], taxIds = ['tax_tva_col']) {
  const rate = taxIds.includes('tax_tva_col') ? 0.18 : 0
  return lines.map((line) => {
    const gross = Number(line.quantity || 1) * Number(line.unit_price || 0)
    const discount = gross * (Number(line.discount_rate || 0) / 100)
    const amountExcl = gross - discount
    const taxAmount = amountExcl * rate
    return {
      id: id('docln'),
      ...line,
      tax_ids: line.tax_ids ?? taxIds,
      amount_excl_tax: amountExcl.toFixed(2),
      tax_amount: taxAmount.toFixed(2),
      amount_incl_tax: (amountExcl + taxAmount).toFixed(2),
    }
  })
}

function totalsFromLines(lines) {
  const totalExcl = sumStrings(lines.map((l) => l.amount_excl_tax))
  const totalTax = sumStrings(lines.map((l) => l.tax_amount))
  const totalIncl = sumStrings(lines.map((l) => l.amount_incl_tax))
  return { total_excl_tax: totalExcl, total_tax: totalTax, total_incl_tax: totalIncl }
}

export const tiersHandlers = [
  http.get(apiPattern('/companies/:companyId/parties'), ({ params, request }) => {
    const url = new URL(request.url)
    const type = url.searchParams.get('type')
    const search = (url.searchParams.get('search') || '').toLowerCase()
    let items = parties.filter((p) => p.company_id === params.companyId)
    if (type) items = items.filter((p) => p.type === type || p.type === 'both')
    if (search) items = items.filter((p) => p.name.toLowerCase().includes(search) || (p.tax_id || '').includes(search))
    return HttpResponse.json(paginate(request, items))
  }),

  http.post(apiPattern('/companies/:companyId/parties'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.name || !body.type) {
      return validationError({ name: ['Nom et type obligatoires.'] })
    }
    const duplicate = parties.find(
      (p) => p.company_id === params.companyId && ((body.tax_id && p.tax_id === body.tax_id) || p.name.toLowerCase() === String(body.name).toLowerCase()),
    )
    if (duplicate) {
      return HttpResponse.json(
        { error: { code: 'POSSIBLE_DUPLICATE', message: 'Un tiers similaire existe deja.', details: { existing_id: duplicate.id } } },
        { status: 409 },
      )
    }
    const party = {
      id: id('party'),
      company_id: params.companyId,
      account_id: body.type === 'client' ? 'acc_4111' : 'acc_4011',
      currency: 'XOF',
      balance: '0.00',
      payment_terms_days: 30,
      credit_limit: '0.00',
      active: true,
      ...body,
    }
    parties.push(party)
    return HttpResponse.json({ data: party }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/parties/:partyId'), ({ params }) => {
    const party = findParty(params.partyId)
    return party ? ok(party) : notFound('Tiers introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/parties/:partyId'), async ({ params, request }) => {
    const party = findParty(params.partyId)
    if (!party) return notFound('Tiers introuvable.')
    Object.assign(party, await readJson(request))
    return ok(party)
  }),

  http.get(apiPattern('/companies/:companyId/parties/:partyId/aging'), ({ params }) => {
    const aging = agingByParty[params.partyId] || {
      party_id: params.partyId,
      current: '0.00',
      days_1_30: '0.00',
      days_31_60: '0.00',
      days_61_90: '0.00',
      days_over_90: '0.00',
      total: '0.00',
    }
    return ok(aging)
  }),

  http.get(apiPattern('/companies/:companyId/documents'), ({ params, request }) => {
    const url = new URL(request.url)
    const type = url.searchParams.get('type')
    const partyId = url.searchParams.get('party_id')
    const status = url.searchParams.get('status')
    let items = documents.filter((d) => d.company_id === params.companyId)
    if (type) items = items.filter((d) => d.type === type)
    if (partyId) items = items.filter((d) => d.party_id === partyId)
    if (status) items = items.filter((d) => d.status === status)
    return HttpResponse.json(paginate(request, items))
  }),

  http.post(apiPattern('/companies/:companyId/documents'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.type || !body.party_id || !body.issue_date || !Array.isArray(body.lines) || !body.lines.length) {
      return validationError({ lines: ['Type, tiers, date et au moins une ligne obligatoires.'] })
    }
    const lines = computeDocumentLines(body.lines)
    const totals = totalsFromLines(lines)
    const document = {
      id: id('doc'),
      company_id: params.companyId,
      number: body.number || `${body.type.toUpperCase()}-${Date.now()}`,
      reference: body.reference || body.number || '',
      currency: body.currency || 'XOF',
      notes: body.notes || '',
      source_document_id: body.source_document_id || null,
      status: 'draft',
      ...totals,
      amount_paid: '0.00',
      amount_due: totals.total_incl_tax,
      legal_mentions: [],
      ...body,
      lines,
      created_at: now(),
    }
    documents.push(document)
    return HttpResponse.json({ data: document }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/documents/:documentId'), ({ params }) => {
    const doc = findDocument(params.documentId)
    return doc ? ok(doc) : notFound('Document introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/documents/:documentId'), async ({ params, request }) => {
    const doc = findDocument(params.documentId)
    if (!doc) return notFound('Document introuvable.')
    const body = await readJson(request)
    if (body.lines) {
      const lines = computeDocumentLines(body.lines)
      const totals = totalsFromLines(lines)
      Object.assign(doc, body, totals, { lines })
    } else {
      Object.assign(doc, body)
    }
    return ok(doc)
  }),

  http.post(apiPattern('/companies/:companyId/documents/:documentId/transform'), async ({ params, request }) => {
    const source = findDocument(params.documentId)
    if (!source) return notFound('Document introuvable.')
    const body = await readJson(request)
    if (!body.target_type) return validationError({ target_type: ['Le type cible est obligatoire.'] })
    const created = {
      ...structuredClone(source),
      id: id('doc'),
      type: body.target_type,
      number: `${body.target_type.toUpperCase()}-${Date.now()}`,
      source_document_id: source.id,
      status: 'draft',
      amount_paid: '0.00',
      amount_due: source.total_incl_tax,
      created_at: now(),
      lines: source.lines.map((l) => ({ ...l, id: id('docln') })),
    }
    documents.push(created)
    return HttpResponse.json({ data: created }, { status: 201 })
  }),

  http.post(apiPattern('/companies/:companyId/documents/:documentId/post'), ({ params }) => {
    const doc = findDocument(params.documentId)
    if (!doc) return notFound('Document introuvable.')
    if (doc.status === 'posted') {
      return HttpResponse.json(
        { error: { code: 'ALREADY_POSTED', message: 'Ce document est deja comptabilise.' } },
        { status: 409 },
      )
    }
    doc.status = 'posted'
    const entry = {
      id: id('ent'),
      company_id: doc.company_id,
      establishment_id: 'est_001',
      journal_id: doc.type === 'invoice' ? 'jrn_ve' : 'jrn_ac',
      journal_code: doc.type === 'invoice' ? 'VE' : 'AC',
      piece_number: doc.number,
      piece_date: doc.issue_date,
      entry_date: doc.issue_date,
      label: `Comptabilisation ${doc.number}`,
      reference: doc.number,
      status: 'posted',
      total_debit: doc.total_incl_tax,
      total_credit: doc.total_incl_tax,
      balanced: true,
      authored_by: 'usr_001',
      validated_by: 'usr_001',
      validated_at: now(),
      reversed_entry_id: null,
      lines: [
        {
          id: id('ln'),
          account_id: doc.type === 'invoice' ? 'acc_4111' : 'acc_4011',
          account_number: doc.type === 'invoice' ? '411001' : '401001',
          account_label: doc.type === 'invoice' ? 'Clients - Alpha SARL' : 'Fournisseurs - Beta SARL',
          party_id: doc.party_id,
          label: doc.number,
          debit: doc.type === 'invoice' ? doc.total_incl_tax : '0.00',
          credit: doc.type === 'invoice' ? '0.00' : doc.total_incl_tax,
          currency: doc.currency,
          matched_amount: '0.00',
          attachments: [],
        },
        {
          id: id('ln'),
          account_id: doc.type === 'invoice' ? 'acc_701' : 'acc_601',
          account_number: doc.type === 'invoice' ? '701' : '601',
          account_label: doc.type === 'invoice' ? 'Ventes de marchandises' : 'Achats de marchandises',
          party_id: null,
          label: doc.number,
          debit: doc.type === 'invoice' ? '0.00' : doc.total_excl_tax,
          credit: doc.type === 'invoice' ? doc.total_excl_tax : '0.00',
          currency: doc.currency,
          matched_amount: '0.00',
          attachments: [],
        },
      ],
      created_at: now(),
      updated_at: now(),
    }
    entries.push(entry)
    return ok({ document: doc, entry })
  }),

  http.get(apiPattern('/companies/:companyId/payments'), ({ params, request }) => {
    const url = new URL(request.url)
    const partyId = url.searchParams.get('party_id')
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    let items = payments.filter((p) => p.company_id === params.companyId)
    if (partyId) items = items.filter((p) => p.party_id === partyId)
    if (dateFrom) items = items.filter((p) => p.date >= dateFrom)
    if (dateTo) items = items.filter((p) => p.date <= dateTo)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/payments'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.party_id || !body.amount || !body.date || !body.method) {
      return validationError({ amount: ['Tiers, montant, date et moyen obligatoires.'] })
    }
    const payment = {
      id: id('pay'),
      company_id: params.companyId,
      status: 'posted',
      allocations: [],
      ...body,
      created_at: now(),
    }
    payments.push(payment)
    if (body.allocations?.length) {
      for (const allocation of body.allocations) {
        const doc = findDocument(allocation.document_id)
        if (doc) {
          doc.amount_paid = (Number(doc.amount_paid) + Number(allocation.amount)).toFixed(2)
          doc.amount_due = (Number(doc.total_incl_tax) - Number(doc.amount_paid)).toFixed(2)
          doc.status = Number(doc.amount_due) <= 0 ? 'paid' : 'partially_paid'
        }
      }
    }
    return HttpResponse.json({ data: payment }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/payments/:paymentId'), ({ params }) => {
    const item = payments.find((p) => p.id === params.paymentId)
    return item ? ok(item) : notFound('Reglement introuvable.')
  }),

  http.get(apiPattern('/companies/:companyId/letterings'), ({ params, request }) => {
    const url = new URL(request.url)
    const partyId = url.searchParams.get('party_id')
    let items = letterings.filter((l) => l.company_id === params.companyId)
    if (partyId) items = items.filter((l) => l.party_id === partyId)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/letterings'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.party_id || !Array.isArray(body.entry_line_ids) || body.entry_line_ids.length < 2) {
      return validationError({ entry_line_ids: ['Au moins deux lignes sont requises.'] })
    }
    const allLines = entries.flatMap((e) => e.lines)
    const chosen = body.entry_line_ids.map((lineId) => allLines.find((l) => l.id === lineId)).filter(Boolean)
    const debit = sumStrings(chosen.map((l) => l.debit))
    const credit = sumStrings(chosen.map((l) => l.credit))
    if (debit !== credit) {
      return validationError({ entry_line_ids: [`Montants non equilibres : debit ${debit}, credit ${credit}.`] })
    }
    const lettering = {
      id: id('let'),
      company_id: params.companyId,
      party_id: body.party_id,
      entry_line_ids: body.entry_line_ids,
      amount: debit,
      created_at: now(),
      created_by: 'usr_001',
    }
    letterings.push(lettering)
    return HttpResponse.json({ data: lettering }, { status: 201 })
  }),

  http.delete(apiPattern('/companies/:companyId/letterings/:letteringId'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.reason) return validationError({ reason: ['Le motif est obligatoire.'] })
    const index = letterings.findIndex((l) => l.id === params.letteringId)
    if (index === -1) return notFound('Lettrage introuvable.')
    letterings.splice(index, 1)
    return new HttpResponse(null, { status: 204 })
  }),
]
