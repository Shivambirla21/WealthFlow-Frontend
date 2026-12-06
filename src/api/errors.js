export class ApiError extends Error {
  constructor({ status = 0, code = 'unknown', message, details = null }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error) {
  return error instanceof ApiError
}

export function networkApiError() {
  return new ApiError({
    status: 0,
    code: 'network',
    message: 'Unable to reach the server. Please check your connection or try again later.',
  })
}

function codeForStatus(status) {
  if (status === 401 || status === 403) return 'unauthorized'
  if (status === 400 || status === 422) return 'validation'
  if (status >= 500) return 'server'
  return 'http'
}

const FALLBACK_MESSAGES = {
  unauthorized: 'Your session has expired. Please sign in again.',
  validation: 'Please check the information you entered and try again.',
  server: 'The server ran into a problem. Please try again later.',
  http: 'The request could not be completed. Please try again.',
}

export function httpApiError(status, data) {
  const code = codeForStatus(status)
  const serverMessage = typeof data?.message === 'string' ? data.message : null
  return new ApiError({
    status,
    code,
    message: serverMessage || FALLBACK_MESSAGES[code],
    details: data?.details ?? data?.errors ?? null,
  })
}

export function invalidResponseApiError() {
  return new ApiError({
    status: 0,
    code: 'invalid_response',
    message: 'The server returned an unexpected response. Please try again later.',
  })
}
