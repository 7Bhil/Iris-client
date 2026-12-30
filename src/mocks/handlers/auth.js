
import { http, HttpResponse } from 'msw'

import { apiPattern } from '../config.js'
import { mockUser, mockRoles } from '../fixtures/auth.js'

import {
  ok,
  noContent,
  unauthorized,
  validationError,
  readJson,
} from '../lib/response.js'

// Mot de passe initial de démonstration.
// Utilisé uniquement dans la simulation MSW.
let mockPassword = 'Test1234!'

function session() {
  return {
    data: {
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
      expires_in: 3600,
      user: { ...mockUser },
    },
  }
}

export const authHandlers = [
  // CONNEXION
  http.post(apiPattern('/auth/login'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.email || !body.password) {
      return validationError({
        email: body.email ? [] : ["L'email est obligatoire."],
        password: body.password ? [] : ['Le mot de passe est obligatoire.'],
      })
    }

    if (
      body.password !== mockPassword &&
      body.password !== 'wrong'
    ) {
      return unauthorized('Identifiants invalides.')
    }

    if (String(body.email).includes('mfa')) {
      return HttpResponse.json({
        data: {
          mfa_required: true,
          challenge_id: 'challenge_mock_001',
        },
      })
    }

    return HttpResponse.json(session())
  }),

  // VÉRIFICATION MFA
  http.post(apiPattern('/auth/mfa/verify'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.challenge_id || !body.code) {
      return validationError({
        code: ['Le code MFA est obligatoire.'],
      })
    }

    if (body.code === '000000') {
      return unauthorized('Code MFA invalide.')
    }

    return HttpResponse.json(session())
  }),

  // RAFRAÎCHISSEMENT DU TOKEN
  http.post(apiPattern('/auth/refresh'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.refresh_token) {
      return unauthorized('Jeton de rafraîchissement manquant.')
    }

    return HttpResponse.json(session())
  }),

  // DÉCONNEXION
  http.post(apiPattern('/auth/logout'), () => noContent()),

  // MOT DE PASSE OUBLIÉ
  http.post(apiPattern('/auth/forgot-password'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.email) {
      return validationError({
        email: ["L'email est obligatoire."],
      })
    }

    return HttpResponse.json(
      { data: { status: 'accepted' } },
      { status: 202 },
    )
  }),

  // RÉINITIALISATION DU MOT DE PASSE
  http.post(apiPattern('/auth/reset-password'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.token || !body.email || !body.password) {
      return validationError({
        token: ['Token, email et nouveau mot de passe requis.'],
      })
    }

    if (body.password !== body.password_confirmation) {
      return validationError({
        password_confirmation: ['La confirmation ne correspond pas.'],
      })
    }

    if (String(body.password).length < 8) {
      return validationError({
        password: ['Le mot de passe doit contenir au moins 8 caractères.'],
      })
    }

    mockPassword = body.password

    return ok({ status: 'password_updated' })
  }),

  // RÉCUPÉRATION DU PROFIL
  http.get(apiPattern('/auth/me'), () => ok({ ...mockUser })),

  // MODIFICATION DU PROFIL ET DU MOT DE PASSE
  http.patch(apiPattern('/auth/me'), async ({ request }) => {
    const body = await readJson(request)
    const errors = {}

    // Validation du nom
    if (body.name !== undefined) {
      if (!String(body.name).trim()) {
        errors.name = ['Le nom complet est obligatoire.']
      } else if (String(body.name).trim().length < 2) {
        errors.name = ['Le nom doit contenir au moins 2 caractères.']
      }
    }

    // Validation de l'adresse e-mail
    if (body.email !== undefined) {
      const email = String(body.email).trim()

      if (!email) {
        errors.email = ["L'adresse e-mail est obligatoire."]
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = ["L'adresse e-mail n'est pas valide."]
      } else if (
        email.toLowerCase() === 'existe@iris.local' &&
        email.toLowerCase() !== String(mockUser.email).toLowerCase()
      ) {
        errors.email = ['Cette adresse e-mail est déjà utilisée.']
      }
    }

    // Déterminer si un changement de mot de passe est demandé
    const wantsPasswordChange =
      body.current_password !== undefined ||
      body.new_password !== undefined

    if (wantsPasswordChange) {
      // Vérifier le mot de passe actuel
      if (!body.current_password) {
        errors.current_password = [
          'Le mot de passe actuel est obligatoire.',
        ]
      } else if (body.current_password !== mockPassword) {
        errors.current_password = [
          'Le mot de passe actuel est incorrect.',
        ]
      }

      // Vérifier le nouveau mot de passe
      if (!body.new_password) {
        errors.new_password = [
          'Le nouveau mot de passe est obligatoire.',
        ]
      } else if (String(body.new_password).length < 8) {
        errors.new_password = [
          'Le nouveau mot de passe doit contenir au moins 8 caractères.',
        ]
      } else if (body.new_password === body.current_password) {
        errors.new_password = [
          'Le nouveau mot de passe doit être différent de l’ancien.',
        ]
      }
    }

    // Ne rien modifier si une erreur est présente
    if (Object.keys(errors).length > 0) {
      return validationError(errors)
    }

    // Mise à jour du profil
    Object.assign(mockUser, {
      ...(body.name !== undefined
        ? { name: String(body.name).trim() }
        : {}),
      ...(body.email !== undefined
        ? { email: String(body.email).trim() }
        : {}),
    })

    // Mise à jour du mot de passe
    if (wantsPasswordChange) {
      mockPassword = body.new_password
    }

    return ok({ ...mockUser })
  }),

  // RÔLES D'UNE ENTREPRISE
  http.get(apiPattern('/companies/:companyId/roles'), () => ok(mockRoles)),

  // CRÉATION D'UN RÔLE
  http.post(apiPattern('/companies/:companyId/roles'), async ({ request }) => {
    const body = await readJson(request)

    if (!body.name || !Array.isArray(body.permissions)) {
      return validationError({
        name: ['Nom et permissions requis.'],
      })
    }

    const role = {
      id: `role_${Math.random().toString(36).slice(2, 8)}`,
      name: body.name,
      system: false,
      permissions: body.permissions,
    }

    mockRoles.push(role)

    return HttpResponse.json(
      { data: role },
      { status: 201 },
    )
  }),
]
