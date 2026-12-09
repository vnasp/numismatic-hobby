import { useMemo } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { DownloadIcon } from '../shell/icons'
import { useCollection } from '../collection/useCollection'
import { usePublicCollection } from '../public/usePublicCollection'
import { StatsView } from './StatsView'
import { downloadCsv } from './collectionCsv'
import { applyStatsFilter, isFilterActive, useStatsFilter } from './statsFilter'
import type { CollectionEntry } from '../collection/useCollection'
import { button } from '../../ui/classes'

function ExportButton({ entries }: { entries: CollectionEntry[] }) {
  const { filter } = useStatsFilter()
  const visible = useMemo(() => applyStatsFilter(entries, filter), [entries, filter])

  if (visible.length === 0) return null

  return (
    <div>
      <button type="button" className={button.secondary} onClick={() => downloadCsv(visible)}>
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
      header={
        privada ? (
          <PageHeader title="Estadísticas" action={<AccountMenu />} />
        ) : (
          <PageHeader
            title="La colección en números"
            subtitle="Cruza continente, país y década."
          />
        )
      }
      action={privada ? <ExportButton entries={entries} /> : null}
    />
  )
}

export { StatsShell } from './StatsShell'
