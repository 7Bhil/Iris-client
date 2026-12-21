import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import {
  companies,
  establishments,
  exercises,
  accounts,
  journals,
  fiscalProfile,
  taxes,
  companyUsers,
} from '../fixtures/referentiel.js'
import {
  ok,
  noContent,
  list,
  paginate,
  notFound,
  conflict,
  validationError,
  readJson,
  id,
} from '../lib/response.js'

function findIn(items, value, key = 'id') {
  return items.find((item) => item[key] === value)
}

export const referentielHandlers = [
  http.get(apiPattern('/health'), () => HttpResponse.json({ status: 'ok', version: '1.0.0' })),

  http.get(apiPattern('/companies'), ({ request }) => {
    const url = new URL(request.url)
    const search = (url.searchParams.get('search') || '').toLowerCase()
    const filtered = search ? companies.filter((c) => c.name.toLowerCase().includes(search)) : companies
    return HttpResponse.json(paginate(request, filtered))
  }),

  http.post(apiPattern('/companies'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.name || !body.country || !body.accounting_system || !body.functional_currency) {
      return validationError({
        name: body.name ? [] : ['Le nom est obligatoire.'],
        country: body.country ? [] : ['Le pays est obligatoire.'],
        accounting_system: body.accounting_system ? [] : ['Le systeme comptable SN ou SMT est obligatoire.'],
        functional_currency: body.functional_currency ? [] : ['La devise de tenue est obligatoire.'],
      })
    }
    const company = {
      id: id('cmp'),
      status: 'active',
      accounting_framework_version: 'SYSCOHADA revise 2017',
      allowed_currencies: [body.functional_currency],
      rounding_mode: 'half_up',
      fiscal_year_start_month: 1,
      ...body,
    }
    companies.push(company)
    if (body.establishment) {
      establishments.push({ ...body.establishment, id: body.establishment.id || id('est'), company_id: company.id })
    }
    if (body.exercise) {
      exercises.push({ ...body.exercise, id: body.exercise.id || id('ex'), company_id: company.id, status: 'open', periods: body.exercise.periods || [] })
    }
    return HttpResponse.json({ data: company }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId'), ({ params }) => {
    const company = findIn(companies, params.companyId)
    return company ? ok(company) : notFound('Entreprise introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId'), async ({ params, request }) => {
    const company = findIn(companies, params.companyId)
    if (!company) return notFound('Entreprise introuvable.')
    const body = await readJson(request)
    Object.assign(company, body)
    return ok(company)
  }),

  http.get(apiPattern('/companies/:companyId/establishments'), ({ params }) => {
    return list(establishments.filter((e) => e.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/establishments'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.name || !body.code) {
      return validationError({ name: ['Nom et code obligatoires.'] })
    }
    const establishment = {
      id: id('est'),
      company_id: params.companyId,
      is_head_office: false,
      active: true,
      ...body,
    }
    establishments.push(establishment)
    return HttpResponse.json({ data: establishment }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/establishments/:establishmentId'), ({ params }) => {
    const item = findIn(establishments, params.establishmentId)
    return item ? ok(item) : notFound('Etablissement introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/establishments/:establishmentId'), async ({ params, request }) => {
    const item = findIn(establishments, params.establishmentId)
    if (!item) return notFound('Etablissement introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.get(apiPattern('/companies/:companyId/exercises'), ({ params }) => {
    return list(exercises.filter((e) => e.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/exercises'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.label || !body.starts_on || !body.ends_on) {
      return validationError({ label: ['Libelle et dates obligatoires.'] })
    }
    if (body.starts_on >= body.ends_on) {
      return validationError({ ends_on: ['La date de fin doit etre posterieure au debut.'] })
    }
    const exercise = {
      id: id('ex'),
      company_id: params.companyId,
      status: 'open',
      periods: [],
      ...body,
    }
    exercises.push(exercise)
    return HttpResponse.json({ data: exercise }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/exercises/:exerciseId'), ({ params }) => {
    const item = findIn(exercises, params.exerciseId)
    return item ? ok(item) : notFound('Exercice introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/exercises/:exerciseId'), async ({ params, request }) => {
    const item = findIn(exercises, params.exerciseId)
    if (!item) return notFound('Exercice introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.get(apiPattern('/companies/:companyId/accounts'), ({ params, request }) => {
    const url = new URL(request.url)
    const search = (url.searchParams.get('search') || '').toLowerCase()
    const accountClass = url.searchParams.get('account_class')
    const active = url.searchParams.get('active')
    const parentId = url.searchParams.get('parent_id')
    let items = accounts.filter((a) => a.company_id === params.companyId)
    if (search) items = items.filter((a) => a.number.toLowerCase().includes(search) || a.label.toLowerCase().includes(search))
    if (accountClass) items = items.filter((a) => a.account_class === accountClass)
    if (active !== null) items = items.filter((a) => String(a.active) === active)
    if (parentId) items = items.filter((a) => a.parent_id === parentId)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/accounts'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.number || !body.label) {
      return validationError({ number: ['Numero et libelle obligatoires.'] })
    }
    if (accounts.some((a) => a.company_id === params.companyId && a.number === body.number)) {
      return conflict('Ce numero de compte existe deja.')
    }
    const account = {
      id: id('acc'),
      company_id: params.companyId,
      active: true,
      direct_movement_allowed: true,
      requires_lettering: false,
      requires_reconciliation: false,
      currency: 'XOF',
      ...body,
    }
    accounts.push(account)
    return HttpResponse.json({ data: account }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/accounts/:accountId'), ({ params }) => {
    const item = findIn(accounts, params.accountId)
    return item ? ok(item) : notFound('Compte introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/accounts/:accountId'), async ({ params, request }) => {
    const item = findIn(accounts, params.accountId)
    if (!item) return notFound('Compte introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.delete(apiPattern('/companies/:companyId/accounts/:accountId'), ({ params }) => {
    const index = accounts.findIndex((a) => a.id === params.accountId)
    if (index === -1) return notFound('Compte introuvable.')
    if (accounts[index].used_in_entries) return conflict('Un compte utilise ne peut pas etre supprime.')
    accounts.splice(index, 1)
    return noContent()
  }),

  http.get(apiPattern('/companies/:companyId/journals'), ({ params }) => {
    return list(journals.filter((j) => j.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/journals'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.code || !body.label || !body.type) {
      return validationError({ code: ['Code, libelle et type obligatoires.'] })
    }
    if (journals.some((j) => j.company_id === params.companyId && j.code === body.code)) {
      return conflict('Ce code journal existe deja.')
    }
    const journal = {
      id: id('jrn'),
      company_id: params.companyId,
      next_sequence: 1,
      sequence_format: `${body.code}-{YYYY}-{0000}`,
      allowed_account_ids: [],
      active: true,
      ...body,
    }
    journals.push(journal)
    return HttpResponse.json({ data: journal }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/journals/:journalId'), ({ params }) => {
    const item = findIn(journals, params.journalId)
    return item ? ok(item) : notFound('Journal introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/journals/:journalId'), async ({ params, request }) => {
    const item = findIn(journals, params.journalId)
    if (!item) return notFound('Journal introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.delete(apiPattern('/companies/:companyId/journals/:journalId'), ({ params }) => {
    const item = findIn(journals, params.journalId)
    if (!item) return notFound('Journal introuvable.')
    if (item.has_entries) return conflict('Un journal utilise ne peut pas etre supprime.')
    item.active = false
    return noContent()
  }),

  http.get(apiPattern('/companies/:companyId/fiscal-profile'), () => ok(fiscalProfile)),

  http.patch(apiPattern('/companies/:companyId/fiscal-profile'), async ({ request }) => {
    Object.assign(fiscalProfile, await readJson(request))
    return ok(fiscalProfile)
  }),

  http.get(apiPattern('/companies/:companyId/taxes'), ({ params }) => {
    return list(taxes.filter((t) => t.company_id === params.companyId))
  }),

  http.post(apiPattern('/companies/:companyId/taxes'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.name || !body.rate || !body.effective_from) {
      return validationError({ name: ['Nom, taux et date d\'effet obligatoires.'] })
    }
    const tax = {
      id: id('tax'),
      company_id: params.companyId,
      active: true,
      ...body,
    }
    taxes.push(tax)
    return HttpResponse.json({ data: tax }, { status: 201 })
  }),

  http.get(apiPattern('/companies/:companyId/taxes/:taxId'), ({ params }) => {
    const item = findIn(taxes, params.taxId)
    return item ? ok(item) : notFound('Taxe introuvable.')
  }),

  http.patch(apiPattern('/companies/:companyId/taxes/:taxId'), async ({ params, request }) => {
    const item = findIn(taxes, params.taxId)
    if (!item) return notFound('Taxe introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),

  http.get(apiPattern('/companies/:companyId/users'), ({ params, request }) => {
    const url = new URL(request.url)
    const role = url.searchParams.get('role')
    const status = url.searchParams.get('status')
    let items = companyUsers.filter((u) => u.scope.company_id === params.companyId || params.companyId === 'cmp_001')
    if (role) items = items.filter((u) => u.role === role)
    if (status) items = items.filter((u) => u.status === status)
    return list(items)
  }),

  http.post(apiPattern('/companies/:companyId/users'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!body.email || !body.role || !body.scope) {
      return validationError({ email: ['Email, role et perimetre obligatoires.'] })
    }
    const user = {
      id: id('usr'),
      name: body.name || body.email,
      email: body.email,
      locale: 'fr',
      theme: 'light',
      mfa_enabled: false,
      role: body.role,
      status: 'invited',
      last_login_at: null,
      scope: { company_id: params.companyId, ...body.scope },
    }
    companyUsers.push(user)
    return HttpResponse.json({ data: user }, { status: 201 })
  }),

  http.patch(apiPattern('/companies/:companyId/users/:userId'), async ({ params, request }) => {
    const item = findIn(companyUsers, params.userId)
    if (!item) return notFound('Utilisateur introuvable.')
    Object.assign(item, await readJson(request))
    return ok(item)
  }),
]
