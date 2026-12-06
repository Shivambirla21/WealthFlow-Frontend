// Central place for environment configuration. Only VITE_-prefixed
// variables are exposed to the client by Vite.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

// 'mock' = local profile auth (Phase 1 default), 'api' = backend auth.
export const AUTH_MODE = import.meta.env.VITE_AUTH_MODE === 'api' ? 'api' : 'mock'
