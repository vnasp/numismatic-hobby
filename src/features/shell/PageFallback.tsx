import { page } from '../../ui/classes'

export function PageFallback() {
  return (
    <main className={page} aria-busy="true">
      <div className="-mx-4 h-48 animate-pulse rounded-b-modal bg-secondary-50 md:mx-0 md:h-64" />
      <p className="sr-only" role="status">
        Cargando…
      </p>
    </main>
  )
}
