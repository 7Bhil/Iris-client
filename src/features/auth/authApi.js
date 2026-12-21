const API_PREFIX = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '')

export class AuthApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', fields = {}, retryAfterSeconds = null } = {}) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.retryAfterSeconds = retryAfterSeconds
  }
}

function parseRetryAfter(response, errorPayload) {
  const headerVal = response?.headers?.get?.('Retry-After')
  if (headerVal) {
    const asInt = Number(headerVal)
    if (Number.isFinite(asInt) && asInt > 0) return Math.ceil(asInt)
    const asDate = Date.parse(headerVal)
    if (Number.isFinite(asDate)) {
      const diff = Math.ceil((asDate - Date.now()) / 1000)
      if (diff > 0) return diff
    }
  }
  const bodyRetry =
    errorPayload?.retry_after ??
    errorPayload?.details?.retry_after ??
    errorPayload?.details?.retry_after_seconds
  const numericBodyRetry = Number(bodyRetry)
  if (Number.isFinite(numericBodyRetry) && numericBodyRetry > 0) {
    return Math.ceil(numericBodyRetry)
  }
  return null
}

function normalizeFields(rawFields) {
  if (!rawFields || typeof rawFields !== 'object') return {}
  const normalized = {}
  for (const [key, value] of Object.entries(rawFields)) {
    if (Array.isArray(value)) {
      const first = value.find((item) => typeof item === 'string' && item.trim().length > 0)
      if (first) normalized[key] = first
    } else if (typeof value === 'string' && value.trim().length > 0) {
      normalized[key] = value.trim()
    }
  }
  return normalized
}

async function authRequest(path, { method = 'POST', body, accessToken = null, signal } = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  let response
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch {
    throw new AuthApiError('NETWORK_ERROR', { status: 0, code: 'NETWORK_ERROR' })
  }

  if (response.status === 204) {
    return { status: 204, data: null }
  }

  const json = await response.json().catch(() => ({}))

  if (!response.ok) {
    const errObj = json?.error || {}
    const code = String(
      errObj.code ||
        (response.status === 429
          ? 'TOO_MANY_REQUESTS'
          : response.status === 423
          ? 'ACCOUNT_LOCKED'
          : response.status === 401
          ? 'UNAUTHORIZED'
          : response.status === 422
          ? 'VALIDATION_ERROR'
          : 'HTTP_ERROR')
    )
    const retryAfterSeconds = parseRetryAfter(response, errObj)
    const fields = normalizeFields(errObj.fields || errObj.details)
    const message = errObj.message || json?.message || code

    throw new AuthApiError(message, {
      status: response.status,
      code,
      fields,
      retryAfterSeconds,
    })
  }

  return {
    status: response.status,
    data: json?.data ?? json,
  }
}

export async function loginWithPassword({ email, password, deviceName = 'Iris Web' }, { signal } = {}) {
  const res = await authRequest('/auth/login', {
    method: 'POST',
    body: {
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
      device_name: deviceName,
    },
    signal,
  })
  return res.data
}

export async function verifyMfaChallenge({ challengeId, code }, { signal } = {}) {
  const res = await authRequest('/auth/mfa/verify', {
    method: 'POST',
    body: {
      challenge_id: String(challengeId || '').trim(),
      code: String(code || '').replace(/\D/g, ''),
    },
    signal,
  })
  return res.data
}

export async function requestPasswordReset({ email }, { signal } = {}) {
  const res = await authRequest('/auth/forgot-password', {
    method: 'POST',
    body: {
      email: String(email || '').trim().toLowerCase(),
    },
    signal,
  })
  return res.data
}

export async function submitPasswordReset({ token, email, password, passwordConfirmation }, { signal } = {}) {
  const res = await authRequest('/auth/reset-password', {
    method: 'POST',
    body: {
      token: String(token || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      password: String(password || ''),
      password_confirmation: String(passwordConfirmation || ''),
    },
    signal,
  })
  return res.data
}

export async function logoutAuthSession(accessToken) {
  await authRequest('/auth/logout', {
    method: 'POST',
    accessToken,
  }).catch(() => {})
}
