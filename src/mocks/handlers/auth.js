import { http, HttpResponse } from 'msw'
import { apiPattern } from '../config.js'
import { mockUser, mockRoles } from '../fixtures/auth.js'
import { ok, noContent, unauthorized, validationError, readJson } from '../lib/response.js'

function session() {
  return {
    data: {
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      expires_in: 3600,
      user: mockUser,
    },
  }
}

export const authHandlers = [
  http.post(apiPattern('/auth/login'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.email || !body.password) {
      return validationError({
        email: body.email ? [] : ['L\'email est obligatoire.'],
        password: body.password ? [] : ['Le mot de passe est obligatoire.'],
      })
    }
    if (String(body.email).includes('locked')) {
      return HttpResponse.json(
        {
          error: {
            code: 'ACCOUNT_LOCKED',
            message: 'Compte temporairement verrouille suite a trop de tentatives.',
            retry_after: 60,
          },
        },
        {
          status: 429,
          headers: { 'Retry-After': '60' },
        },
      )
    }
    if (body.password === 'wrong') {
      return unauthorized('Identifiants invalides.')
    }
    if (String(body.email).includes('mfa')) {
      return HttpResponse.json({ data: { mfa_required: true, challenge_id: 'challenge_mock_001' } })
    }
    return HttpResponse.json(session())
  }),

  http.post(apiPattern('/auth/mfa/verify'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.challenge_id || !body.code) {
      return validationError({ code: ['Le code MFA est obligatoire.'] })
    }
    if (body.code === '999999') {
      return HttpResponse.json(
        {
          error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Trop de tentatives MFA echouees.',
            retry_after: 30,
          },
        },
        {
          status: 429,
          headers: { 'Retry-After': '30' },
        },
      )
    }
    if (body.code === '000000') {
      return unauthorized('Code MFA invalide.')
    }
    return HttpResponse.json(session())
  }),

  http.post(apiPattern('/auth/refresh'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.refresh_token) {
      return unauthorized('Jeton de rafraichissement manquant.')
    }
    return HttpResponse.json(session())
  }),

  http.post(apiPattern('/auth/logout'), () => noContent()),

  http.post(apiPattern('/auth/forgot-password'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.email) {
      return validationError({ email: ['L\'email est obligatoire.'] })
    }
    return HttpResponse.json({ data: { status: 'accepted' } }, { status: 202 })
  }),

  http.post(apiPattern('/auth/reset-password'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.token || !body.email || !body.password) {
      return validationError({ token: ['Token et nouveau mot de passe requis.'] })
    }
    if (body.password !== body.password_confirmation) {
      return validationError({ password_confirmation: ['La confirmation ne correspond pas.'] })
    }
    return ok({ status: 'password_updated' })
  }),

  http.get(apiPattern('/auth/me'), () => ok(mockUser)),

  http.patch(apiPattern('/auth/me'), async ({ request }) => {
    const body = await readJson(request)
    if (body.password && body.password !== body.password_confirmation) {
      return validationError({ password_confirmation: ['La confirmation ne correspond pas.'] })
    }
    Object.assign(mockUser, {
      name: body.name ?? mockUser.name,
      locale: body.locale ?? mockUser.locale,
      theme: body.theme ?? mockUser.theme,
    })
    return ok(mockUser)
  }),

  http.get(apiPattern('/companies/:companyId/roles'), () => ok(mockRoles)),
  http.post(apiPattern('/companies/:companyId/roles'), async ({ request }) => {
    const body = await readJson(request)
    if (!body.name || !Array.isArray(body.permissions)) {
      return validationError({ name: ['Nom et permissions requis.'] })
    }
    const role = {
      id: `role_${Math.random().toString(36).slice(2, 8)}`,
      name: body.name,
      system: false,
      permissions: body.permissions,
    }
    mockRoles.push(role)
    return HttpResponse.json({ data: role }, { status: 201 })
  }),
]
