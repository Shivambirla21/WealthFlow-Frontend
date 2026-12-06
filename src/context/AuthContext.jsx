import { useEffect, useMemo, useState } from 'react'
import {
  fetchCurrentUser,
  setAuthToken,
  signInWithEmail,
  signInWithProvider,
  signOutUser,
  signUpWithEmail,
} from '../api/auth.js'
import { isApiError } from '../api/errors.js'
import { getConnectionErrorMessage } from '../utils/networkError.js'
import { getDemoUser } from '../data/sample/demoUsers.js'
import { AuthContext } from './auth-context.js'

function captureAuthTokenFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const authToken = params.get('auth_token')
  if (!authToken) return
  setAuthToken(authToken)
  params.delete('auth_token')
  const query = params.toString()
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
  )
}

export default function AuthProvider({ children }) {
  const [ready, setReady] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    captureAuthTokenFromUrl()
    let cancelled = false

    fetchCurrentUser()
      .then((user) => {
        if (!cancelled) setCurrentUser(user)
      })
      .catch(() => {
        if (!cancelled) setCurrentUser(null)
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(() => {
    const demoName = currentUser ? getDemoUser(currentUser.id)?.name : null
    const profileName = currentUser?.name?.trim() || ''
    const displayName = demoName || profileName
    const userName = displayName || 'there'
    const userInitials = displayName
      ? displayName
          .split(' ')
          .map((word) => word[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : '?'

    const toAuthError = (error) =>
      isApiError(error) ? error : new Error(getConnectionErrorMessage(error))

    const signIn = async (email, password) => {
      try {
        const user = await signInWithEmail(email, password)
        setCurrentUser(user)
        return user
      } catch (error) {
        throw toAuthError(error)
      }
    }

    const signUp = async (email, password, name) => {
      try {
        const user = await signUpWithEmail(email, password, name)
        setCurrentUser(user)
        return user
      } catch (error) {
        throw toAuthError(error)
      }
    }

    const signOut = () => {
      signOutUser()
      setCurrentUser(null)
    }

    return {
      ready,
      currentUser,
      userName,
      userInitials,
      signIn,
      signUp,
      signInWithGoogle: () => signInWithProvider('google'),
      signOut,
    }
  }, [ready, currentUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
