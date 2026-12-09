
export function PageFallback() {
  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8" aria-busy="true">
      <div className="-mx-4 h-48 animate-pulse rounded-b-modal bg-secondary-50 md:mx-0 md:h-64" />
      <p className="sr-only" role="status">
        Cargando…
      </p>
    </main>
  )
}
