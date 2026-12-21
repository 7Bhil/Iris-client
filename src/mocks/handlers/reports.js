import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { entries } from '../fixtures/entries.js'
import { accounts, exercises } from '../fixtures/referentiel.js'
import {
  trialBalance,
  auxiliaryBalance,
  generalLedger,
  financialStatements,
  executiveDashboard,
  accountingDashboard,
  closingChecklist,
  inventoryEntries,
} from '../fixtures/reports.js'
import { ok, list, notFound, validationError, readJson, id, now, sumStrings } from '../lib/response.js'

function findExercise(exerciseId) {
  return exercises.find((e) => e.id === exerciseId)
}

export const reportsHandlers = [
  http.get(apiPattern('/companies/:companyId/reports/general-ledger'), ({ request }) => {
    const url = new URL(request.url)
    const accountId = url.searchParams.get('account_id')
    if (!accountId) {
      return validationError({ account_id: ['Le compte est obligatoire.'] })
    }
    const account = accounts.find((a) => a.id === accountId) || generalLedger.account
    const lines = generalLedger.lines.filter((_, index) => accountId === 'acc_4111' ? true : index === 0)
    return ok({ ...generalLedger, account, lines })
  }),

  http.get(apiPattern('/companies/:companyId/reports/trial-balance'), () => ok(trialBalance)),

  http.get(apiPattern('/companies/:companyId/reports/auxiliary-balance'), () => ok(auxiliaryBalance)),

  http.get(apiPattern('/companies/:companyId/reports/financial-statements'), ({ request }) => {
    const url = new URL(request.url)
    const exerciseId = url.searchParams.get('exercise_id')
    if (!exerciseId) return validationError({ exercise_id: ['L\'exercice est obligatoire.'] })
    return ok({
      ...financialStatements,
      exercise_id: exerciseId,
      system: url.searchParams.get('system') || 'SN',
    })
  }),

  http.get(apiPattern('/companies/:companyId/reports/journal'), ({ params, request }) => {
    const url = new URL(request.url)
    const journalId = url.searchParams.get('journal_id')
    const filtered = entries.filter((e) => e.company_id === params.companyId && (!journalId || e.journal_id === journalId))
    return HttpResponse.json({
      data: filtered,
      meta: { current_page: 1, per_page: 20, total: filtered.length, last_page: 1 },
    })
  }),

  http.get(apiPattern('/companies/:companyId/dashboard/executive'), () => ok(executiveDashboard)),

  http.get(apiPattern('/companies/:companyId/dashboard/accounting'), () => ok(accountingDashboard)),

  http.get(apiPattern('/companies/:companyId/exercises/:exerciseId/closing-checklist'), ({ params }) => {
    return ok({ ...closingChecklist, exercise_id: params.exerciseId })
  }),

  http.post(apiPattern('/companies/:companyId/exercises/:exerciseId/close'), ({ params }) => {
    const exercise = findExercise(params.exerciseId)
    if (!exercise) return notFound('Exercice introuvable.')
    const blocking = closingChecklist.controls.filter((c) => c.blocking && c.status !== 'ok')
    if (blocking.length) {
      return HttpResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'La cloture est bloquee par des controles en echec.',
            details: blocking,
            fields: { controls: blocking.map((c) => c.label) },
          },
        },
        { status: 422 },
      )
    }
    exercise.status = 'closed'
    return ok(exercise)
  }),

  http.post(apiPattern('/companies/:companyId/exercises/:exerciseId/reopen'), async ({ params, request }) => {
    const exercise = findExercise(params.exerciseId)
    if (!exercise) return notFound('Exercice introuvable.')
    const body = await readJson(request)
    if (!body.reason || !body.authorization) {
      return validationError({ reason: ['Motif et autorisation obligatoires.'] })
    }
    exercise.status = 'open'
    return ok(exercise)
  }),

  http.get(apiPattern('/companies/:companyId/inventory-entries'), () => list(inventoryEntries)),

  http.post(apiPattern('/companies/:companyId/inventory-entries'), async ({ params, request }) => {
    const body = await readJson(request)
    if (!Array.isArray(body.lines) || body.lines.length < 2) {
      return validationError({ lines: ['Une ecriture d\'inventaire doit contenir au moins deux lignes.'] })
    }
    const totalDebit = sumStrings(body.lines.map((l) => l.debit))
    const totalCredit = sumStrings(body.lines.map((l) => l.credit))
    if (totalDebit !== totalCredit) {
      return validationError({ lines: ['Ecriture desequilibree.'] })
    }
    const entry = {
      id: id('inv'),
      company_id: params.companyId,
      status: 'draft',
      total_debit: totalDebit,
      total_credit: totalCredit,
      balanced: true,
      lines: body.lines,
      ...body,
      created_at: now(),
      updated_at: now(),
    }
    inventoryEntries.push(entry)
    return HttpResponse.json({ data: entry }, { status: 201 })
  }),
]
