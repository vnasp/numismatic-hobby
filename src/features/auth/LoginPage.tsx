import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { FlightPath } from '../shell/FlightPath'
import { alert, block, button, card, cx, field, form, input, label, linkButton } from '../../ui/classes'

type Mode = 'signIn' | 'signUp'

interface AuthErrorLike {
  code?: string
  status?: number
  message?: string
}

function isAuthErrorLike(error: unknown): error is AuthErrorLike {
  return typeof error === 'object' && error !== null
}

/**
 * Traduce los errores de `supabase.auth` a mensajes en español.
 *
 * Se prioriza `error.code` (los valores vienen de `@supabase/auth-js`,
 * ver `ErrorCode` en `node_modules/@supabase/auth-js/src/lib/error-codes.ts`
 * y las clases en `node_modules/@supabase/auth-js/src/lib/errors.ts`)
 * porque es estable entre versiones, a diferencia del `message` en inglés.
 */
function mapAuthError(error: unknown): string {
  const code = isAuthErrorLike(error) ? error.code : undefined

  switch (code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.'
    case 'user_already_exists':
    case 'email_exists':
      return 'Ya existe una cuenta con este correo. Inicia sesión en su lugar.'
    case 'weak_password':
      return 'La contraseña es muy corta o débil. Usa al menos 6 caracteres.'
    case 'email_not_confirmed':
      return 'Debes confirmar tu correo antes de iniciar sesión.'
    case 'email_address_invalid':
      return 'El correo electrónico no es válido.'
    case 'over_email_send_rate_limit':
      return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
    case 'signup_disabled':
      return 'El registro de cuentas está deshabilitado.'
    case 'same_password':
      return 'La nueva contraseña debe ser distinta de la actual.'
    case 'validation_failed':
      return 'Revisa los datos ingresados.'
    default:
      return 'No se pudo completar la operación. Inténtalo de nuevo.'
  }
}

export function LoginPage() {
  const { session, loading, signIn, signUp } = useAuth()
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isSignUp = mode === 'signUp'

  // Ya hay una sesión activa (login recién exitoso, o se llegó a /login estando
  // ya autenticada): no hay nada que hacer aquí. Se espera a que `loading`
  // resuelva para no redirigir antes de saber si hay sesión.
  if (!loading && session) {
    return <Navigate to="/coleccion" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setSubmitting(true)
    try {
      if (isSignUp) {
        const result = await signUp(email, password)
        if (result.needsEmailConfirmation) {
          setInfo(
            'Creamos tu cuenta. Revisa tu correo y confirma tu cuenta antes de iniciar sesión.'
          )
        }
        // Si no necesita confirmación, Supabase ya dejó la sesión activa: el
        // chequeo de `session` al inicio de este componente se encarga de
        // sacar a la usuaria de /login.
      } else {
        await signIn(email, password)
      }
    } catch (err) {
      setError(mapAuthError(err))
    } finally {
      setSubmitting(false)
    }
  }

  function toggleMode() {
    setMode((m) => (m === 'signIn' ? 'signUp' : 'signIn'))
    setError(null)
    setInfo(null)
  }

  return (
    <div className="flex w-full flex-1 flex-col">
      <main className="mx-auto flex w-full max-w-100 flex-1 flex-col justify-center gap-5 px-4 pt-8 pb-16">
        <div className="relative overflow-hidden rounded-modal bg-secondary-50 shadow-card animate-fade-up">
          <img
            className="absolute inset-0 size-full object-cover object-[78%_60%]"
            src="/banner-numavia-sm.webp"
            alt=""
            decoding="async"
          />
          <div
            className="absolute inset-0 bg-linear-to-r from-background/95 via-background/60 to-background/0"
            aria-hidden="true"
          />
          <FlightPath className="pointer-events-none absolute top-2 right-4 w-28 text-secondary-500" />
          <div className="relative px-6 pt-16 pb-7">
            <h1 className="max-w-[12ch] text-[30px]">Mi Colección de Monedas</h1>
          </div>
        </div>

        <form className={cx(form, card, 'animate-fade-up [animation-delay:80ms]')} onSubmit={handleSubmit}>
          <div className={field}>
            <label className={label} htmlFor="email">
              Correo electrónico
            </label>
            <input
              className={input}
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className={field}>
            <label className={label} htmlFor="password">
              Contraseña
            </label>
            <input
              className={input}
              id="password"
              type="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className={cx(button.primary, block)} disabled={submitting}>
            {isSignUp ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="text-center">
          <button type="button" className={linkButton} onClick={toggleMode}>
            {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Crear cuenta'}
          </button>
        </p>

        {info && (
          <p className={alert.info} role="status">
            {info}
          </p>
        )}
        {error && (
          <p className={alert.error} role="alert">
            {error}
          </p>
        )}
      </main>
    </div>
  )
}
