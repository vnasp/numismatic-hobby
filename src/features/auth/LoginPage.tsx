import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthProvider'
import { FlightPath } from '../shell/FlightPath'
import { cx } from '../../lib/cx'

interface AuthErrorLike {
  code?: string
  status?: number
  message?: string
}

function isAuthErrorLike(error: unknown): error is AuthErrorLike {
  return typeof error === 'object' && error !== null
}

function mapAuthError(error: unknown): string {
  const code = isAuthErrorLike(error) ? error.code : undefined

  switch (code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.'
    case 'email_not_confirmed':
      return 'Debes confirmar tu correo antes de iniciar sesión.'
    case 'email_address_invalid':
      return 'El correo electrónico no es válido.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
    case 'validation_failed':
      return 'Revisa los datos ingresados.'
    default:
      return 'No se pudo completar la operación. Inténtalo de nuevo.'
  }
}

export function LoginPage() {
  // Solo inicio de sesión: la colección es de una sola dueña y no se abren
  // cuentas nuevas desde la app.
  const { session, loading, signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && session) {
    return <Navigate to="/coleccion" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(mapAuthError(err))
    } finally {
      setSubmitting(false)
    }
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

        <form className={cx('flex flex-col gap-4', 'rounded-card border border-border bg-surface p-4 shadow-card md:p-6', 'animate-fade-up [animation-delay:80ms]')} onSubmit={handleSubmit}>
          <div className="flex min-w-0 flex-col gap-2">
            <label className="text-sm font-semibold text-heading" htmlFor="email">
              Correo electrónico
            </label>
            <input
              className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <label className="text-sm font-semibold text-heading" htmlFor="password">
              Contraseña
            </label>
            <input
              className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className={cx('inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]', 'w-full')} disabled={submitting}>
            Iniciar sesión
          </button>
        </form>

        {error && (
          <p className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800" role="alert">
            {error}
          </p>
        )}
      </main>
    </div>
  )
}
