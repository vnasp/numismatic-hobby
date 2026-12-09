import { useMemo } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { CollectionHeader } from '../collection/CollectionHeader'
import { DownloadIcon } from '../shell/icons'
import { useCollection } from '../collection/useCollection'
import { usePublicCollection } from '../public/usePublicCollection'
import { StatsView } from './StatsView'
import { downloadCsv } from './collectionCsv'
import { applyStatsFilter, isFilterActive, useStatsFilter } from './statsFilter'
import type { CollectionEntry } from '../collection/useCollection'

function ExportButton({ entries }: { entries: CollectionEntry[] }) {
  const { filter } = useStatsFilter()
  const visible = useMemo(() => applyStatsFilter(entries, filter), [entries, filter])

  if (visible.length === 0) return null

  return (
    <div>
      <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-border bg-surface text-heading hover:enabled:border-primary-300 hover:enabled:bg-primary-50" onClick={() => downloadCsv(visible)}>
        <DownloadIcon size={18} />
        {isFilterActive(filter)
          ? `Exportar estas ${visible.length} a CSV`
          : `Exportar la colección a CSV (${visible.length})`}
      </button>
      <p className="mt-1 text-[13px] text-muted">
        Una fila por moneda, con la valoración y todo lo que la vitrina no muestra.
      </p>
    </div>
  )
}

export function StatsPage() {
  const { session, loading } = useAuth()
  const privada = Boolean(session)

  const propia = useCollection({ enabled: !loading && privada })
  const publica = usePublicCollection({ enabled: !loading && !privada })
  const { data, isLoading, error } = privada ? propia : publica

  const entries = data ?? []

  return (
    <StatsView
      entries={entries}
      isLoading={loading || isLoading}
      error={error}
      showPrivate={privada}
      // El mismo encabezado que la pestaña Colección.
      header={<CollectionHeader entries={data} owner={privada} />}
      action={privada ? <ExportButton entries={entries} /> : null}
    />
  )
}

export { StatsShell } from './StatsShell'
