import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import {
  treasuryAccounts,
  treasuryMovements,
  reconciliations,
  treasuryForecast,
} from '../fixtures/treasury.js'
import { imports } from '../fixtures/entries.js'
import { ok, list, notFound, conflict, validationError, readJson, id, now } from '../lib/response.js'

function findAccount(accountId) {
  return treasuryAccounts.find((a) => a.id === accountId)
}

export const treasuryHandlers = [
  http.get(apiPattern('/companies/:companyId/treasury/accounts'), ({ params }) => {
    return list(treasuryAccounts.filter((a) => a.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/treasury/accounts'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.type || !body.name || !body.account_id) {
      return validationError({ name: ['Type, nom et compte comptable obligatoires.'] })
    }
    const account = {
      id: id('tr'),
      company_id: params.companyId,
      establishment_id: body.establishment_id || 'est_001',
      currency: 'XOF',
      opening_balance: '0.00',
      balance: '0.00',
      negative_balance_alert: true,
      bank_name: '',
      account_number: '',
      ...body,
    }
    treasuryAccounts.push(account)
    return HttpResponse.json({ data: account }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/treasury/accounts/:accountId'), ({ params }) => {
    const account = findAccount(params.accountId)
    return account ? ok(account) : notFound('Compte de tresorerie introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/treasury/accounts/:accountId'), async ({ params, request }) => {
    const account = findAccount(params.accountId)
    if (!account) return notFound('Compte de tresorerie introuvable.')
    Object.assign(account, await readJson(request))
    return ok(account)
  }),

  http.get(apiPattern('/companies/:companyId/treasury/accounts/:accountId/movements'), ({ params, request }) => {
    const url = new URL(request.url)
    const dateFrom = url.searchParams.get('date_from')
    const dateTo = url.searchParams.get('date_to')
    let items = treasuryMovements.filter((m) => m.company_id === params.companyId && m.treasury_account_id === params.accountId)
    if (dateFrom) items = items.filter((m) => m.date >= dateFrom)
    if (dateTo) items = items.filter((m) => m.date <= dateTo)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/treasury/accounts/:accountId/movements'), async ({ params, request }) => {
    const account = findAccount(params.accountId)
    if (!account) return notFound('Compte de tresorerie introuvable.')
    const body = await readJson(request)
    if (!body.type || !body.amount || !body.date) {
      return validationError({ amount: ['Type, montant et date obligatoires.'] })
    }
    const sign = body.type === 'receipt' ? 1 : -1
    const balance = (Number(account.balance) + sign * Number(body.amount)).toFixed(2)
    const movement = {
      id: id('mv'),
      company_id: params.companyId,
      treasury_account_id: params.accountId,
      status: 'posted',
      running_balance: balance,
      entry_id: id('ent'),
      reconciliation_status: 'unreconciled',
      ...body,
      created_at: now(),
    }
    account.balance = balance
    treasuryMovements.push(movement)
    return HttpResponse.json({ data: movement }, { status: 201 })
  }),

  http.post(apiPattern('/companies/:companyId/treasury/transfers'), async ({ params, request }) => {
    const body = await readJson(request)
    const source = findAccount(body.source_account_id)
    const destination = findAccount(body.destination_account_id)
    if (!source || !destination) return notFound('Compte source ou destination introuvable.')
    if (source.id === destination.id) return validationError({ destination_account_id: ['Les comptes doivent etre differents.'] })
    source.balance = (Number(source.balance) - Number(body.amount)).toFixed(2)
    destination.balance = (Number(destination.balance) + Number(body.amount)).toFixed(2)
    const movement = {
      id: id('mv'),
      company_id: params.companyId,
      treasury_account_id: source.id,
      type: 'transfer',
      amount: body.amount,
      date: body.date,
      label: `Virement interne vers ${destination.name}`,
      reference: body.reference || '',
      destination_account_id: destination.id,
      reconciliation_status: 'unreconciled',
      status: 'posted',
      running_balance: source.balance,
      entry_id: id('ent'),
      created_at: now(),
    }
    treasuryMovements.push(movement)
    return HttpResponse.json({ data: movement }, { status: 201 })
  }),

  http.post(apiPattern('/companies/:companyId/treasury/bank-statements/import'), async ({ request }) => {
    const contentType = request.headers.get('content-type') || ''
    if (!contentType.includes('multipart/form-data')) {
      return validationError({ file: ['Un releve bancaire multipart est obligatoire.'] })
    }
    const report = {
      id: id('imp'),
      type: 'bank_statement',
      status: 'completed',
      total_rows: 12,
      accepted_rows: 11,
      rejected_rows: 1,
      progress: 100,
      errors: [{ row: 7, column: 'amount', message: 'Montant illisible.' }],
    }
    imports.push(report)
    return HttpResponse.json({ data: report }, { status: 202 })
  }),

  http.get(apiPattern('/companies/:companyId/treasury/reconciliations'), ({ params }) => {
    return list(reconciliations.filter((r) => r.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/treasury/reconciliations'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.treasury_account_id || !body.statement_date) {
      return validationError({ treasury_account_id: ['Compte et date de releve obligatoires.'] })
    }
    const reconciliation = {
      id: id('recon'),
      company_id: params.companyId,
      matches: [],
      differences: [],
      status: 'draft',
      ...body,
      created_at: now(),
    }
    reconciliations.push(reconciliation)
    return HttpResponse.json({ data: reconciliation }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/treasury/reconciliations/:reconciliationId'), ({ params }) => {
    const item = reconciliations.find((r) => r.id === params.reconciliationId)
    return item ? ok(item) : notFound('Rapprochement introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/treasury/reconciliations/:reconciliationId'), async ({ params, request }) => {
    const item = reconciliations.find((r) => r.id === params.reconciliationId)
    if (!item) return notFound('Rapprochement introuvable.')
    if (item.status === 'validated') return conflict('Un rapprochement valide ne peut etre modifie que par procedure controlee.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.get(apiPattern('/companies/:companyId/treasury/forecast'), () => ok(treasuryForecast)),
]
