const env = import.meta.env || {}

export const API_PREFIX = env.VITE_MOCKS_API_PREFIX || '/api/v1'

const normalizedPrefix = API_PREFIX.replace(/^\//, '')

export function apiPattern(path) {
  return `*/${normalizedPrefix}${path}`
}

export function apiUrl(path) {
  return `${API_PREFIX}${path}`
}
