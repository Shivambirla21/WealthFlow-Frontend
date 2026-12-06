import { API_BASE_URL } from '../config/env.js'

const AUTH_TOKEN_KEY = 'wealthflow:auth_token'
const API_BASE = API_BASE_URL

function getAuthToken() {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
}

function clearAuthToken() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
}

async function request(path, body, method = 'POST', token) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(
        'Unable to reach the server. Please check your connection or try again later.',
      )
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        'Unable to reach the server. Please check your connection or try again later.',
    )
  }
  return data
}

export async function signUpWithEmail(email, password, name) {
  const data = await request('/api/auth/register', { email, password, name })
  setAuthToken(data.data.token)
  return data.data.user
}

export async function signInWithEmail(email, password) {
  const data = await request('/api/auth/login', { email, password })
  setAuthToken(data.data.token)
  return data.data.user
}

export function signInWithProvider(provider) {
  // Google client id and secret stay on the server; the browser only needs
  // the API origin (empty API_BASE_URL means same origin via the dev proxy).
  const backendUrl = (API_BASE_URL || window.location.origin).replace(/\/$/, '')
  const url = new URL(`${backendUrl}/api/auth/oauth/${provider}`)
  url.searchParams.set('return_to', window.location.origin)
  window.location.href = url.toString()
}

export async function fetchCurrentUser() {
  const token = getAuthToken()
  if (!token) return null
  const data = await request('/api/users/me', null, 'GET', token)
  return data.data
}

export function getStoredToken() {
  return getAuthToken()
}

export const signOutUser = () => {
  clearAuthToken()
}
