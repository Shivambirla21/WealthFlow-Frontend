import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { AUTH_MODE } from '../config/env.js'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

export default function LoginPage({ mode = 'login' }) {
  useDocumentTitle(mode === 'login' ? 'Log in' : 'Sign up')
  const isSignUp = mode === 'signup'
  const navigate = useNavigate()
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotNote, setShowForgotNote] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const switchMode = (nextMode) => {
    setError('')
    navigate(nextMode === 'signup' ? '/signup' : '/login')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Email and password are required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.')
      return
    }

    setSubmitting(true)
    try {
      if (isSignUp) {
        await signUp(trimmedEmail, password, name.trim())
      } else {
        await signIn(trimmedEmail, password)
      }
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || (isSignUp ? 'Sign-up failed' : 'Sign-in failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <header>
        <div className="w">
          <button type="button" className="logo" onClick={() => navigate('/')}>
            <Logo height={36} />
          </button>
          <button type="button" className="btn" onClick={() => navigate('/')}>
            Back to home
          </button>
        </div>
      </header>

      <main className="auth-main">
        <form className="auth-card" onSubmit={handleSubmit}>
          <span className="tag">{isSignUp ? 'Create your account' : 'Welcome back'}</span>
          <h1>{isSignUp ? 'Get started free' : 'Log in'}</h1>
          <p className="lead">
            {isSignUp
              ? 'Track spending, net worth, and goals in one calm place.'
              : 'Sign in to see your money in one clear picture.'}
          </p>

          {error ? (
            <div className="auth-error" role="alert">
              {error}
            </div>
          ) : null}

          {isSignUp ? (
            <label>
              Name
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
          ) : null}

          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          {AUTH_MODE === 'mock' && (
            <p className="auth-note">
              Local profile mode — your credentials and data stay on this device.
            </p>
          )}

          <label>
            Password
            <span className="auth-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="auth-show-pw"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          {!isSignUp && (
            <button
              type="button"
              className="auth-forgot"
              onClick={() => setShowForgotNote((v) => !v)}
            >
              Forgot password?
            </button>
          )}
          {showForgotNote && (
            <p className="auth-note" role="status">
              Password reset isn't available yet — this app uses a local profile, so there's no
              email to send a reset link to.
            </p>
          )}

          <button type="submit" className="btn p lg" disabled={submitting}>
            {submitting ? 'Please wait…' : isSignUp ? 'Create free account' : 'Log in'}
          </button>

          {AUTH_MODE === 'api' && (
            <button
              type="button"
              className="btn lg"
              disabled={submitting}
              onClick={signInWithGoogle}
            >
              Continue with Google
            </button>
          )}

          <p className="switch">
            {isSignUp ? 'Already have an account?' : 'New to WealthFlow?'}{' '}
            <button type="button" onClick={() => switchMode(isSignUp ? 'login' : 'signup')}>
              {isSignUp ? 'Log in' : 'Create free account'}
            </button>
          </p>
        </form>
      </main>
    </div>
  )
}
