import { HttpResponse } from 'msw'

export function ok(data) {
  return HttpResponse.json({ data })
}

export function created(data) {
  return HttpResponse.json({ data }, { status: 201 })
}

export function noContent() {
  return new HttpResponse(null, { status: 204 })
}

export function list(items, meta) {
  return HttpResponse.json({
    data: items,
    meta: meta || { current_page: 1, per_page: 20, total: items.length, last_page: 1 },
  })
}

export function paginate(request, items) {
  const url = new URL(request.url)
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const perPage = Math.min(100, Math.max(1, Number(url.searchParams.get('per_page')) || 20))
  const start = (page - 1) * perPage
  const data = items.slice(start, start + perPage)
  return {
    data,
    meta: {
      current_page: page,
      per_page: perPage,
      total: items.length,
      last_page: Math.max(1, Math.ceil(items.length / perPage)),
    },
  }
}

export function notFound(message = 'Ressource introuvable') {
  return HttpResponse.json(
    { error: { code: 'NOT_FOUND', message } },
    { status: 404 },
  )
}

export function unauthorized(message = 'Authentification requise') {
  return HttpResponse.json(
    { error: { code: 'UNAUTHORIZED', message } },
    { status: 401 },
  )
}

export function forbidden(message = 'Acces refuse') {
  return HttpResponse.json(
    { error: { code: 'FORBIDDEN', message } },
    { status: 403 },
  )
}

export function conflict(message = 'Conflit avec l\'etat courant', details) {
  return HttpResponse.json(
    { error: { code: 'CONFLICT', message, details } },
    { status: 409 },
  )
}

export function validationError(fields) {
  return HttpResponse.json(
    {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Les donnees fournies sont invalides.',
        details: fields,
        fields,
      },
    },
    { status: 422 },
  )
}

export function badRequest(message = 'Requete invalide') {
  return HttpResponse.json(
    { error: { code: 'BAD_REQUEST', message } },
    { status: 400 },
  )
}

export function readJson(request) {
  return request.json().catch(() => ({}))
}

export function id(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function now() {
  return new Date().toISOString()
}

export function sumStrings(values) {
  const total = values.reduce((acc, value) => acc + Number(value || 0), 0)
  return total.toFixed(2)
}
