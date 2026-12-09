import { Suspense, lazy, useMemo, useState } from 'react'
import { EmptyState } from '../shell/EmptyState'
import { cx } from '../../lib/cx'
import {
  SORT_OPTIONS,
  continentTallies,
  countryTallies,
  filterEntries,
  inContinent,
  sortEntries,
  sortGroupsByCountry,
} from './collectionData'
import { useCollection, type CollectionEntry } from './useCollection'
import { useToggleFavorite } from './useToggleFavorite'
import { useDeleteItem } from './useDeleteItem'
import { ConfirmDialog } from '../shell/ConfirmDialog'
import { CoinCard } from './CoinCard'
import { CoinSections } from './CoinSections'
import { CollectionHeader } from './CollectionHeader'
import { ContinentFilter } from './CollectionFilters'
import { CollectionToolbar } from './CollectionToolbar'
import { useCollectionParams } from './useCollectionParams'
import { useProgressiveList } from './useProgressiveList'
import { FlightLoader } from '../shell/FlightLoader'

const CoinDetail = lazy(() => import('./CoinDetail').then((m) => ({ default: m.CoinDetail })))

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function CollectionPage() {
  const { data, isLoading, error } = useCollection()
  const toggleFavorite = useToggleFavorite()
  const deleteItem = useDeleteItem()
  const [pendingDelete, setPendingDelete] = useState<CollectionEntry | null>(null)
  const [detail, setDetail] = useState<CollectionEntry | null>(null)
  const [query, setQuery] = useState('')

  const { continent, filters, sort, view, setContinent, setFilters, setSort, setView } =
    useCollectionParams({ defaultSort: 'recientes' })

  const entries = useMemo(() => data ?? [], [data])
  const continents = useMemo(() => continentTallies(entries), [entries])
  const inSelectedContinent = useMemo(
    () => entries.filter((entry) => inContinent(entry, continent)),
    [entries, continent],
  )
  const countries = useMemo(() => countryTallies(inSelectedContinent), [inSelectedContinent])
  const { country, yearFrom, yearTo, grade } = filters
  const visible = useMemo(
    () =>
      sortEntries(
        filterEntries(entries, { query, country, continent, yearFrom, yearTo, grade }),
        sort,
      ),
    [entries, query, country, continent, yearFrom, yearTo, grade, sort],
  )
  // Cambiar la vista no vuelve a la primera tanda: son las mismas monedas.
  const { visible: mounted, hasMore, sentinel } = useProgressiveList(visible, {
    resetKey: [query, country, continent, yearFrom, yearTo, grade, sort].join('|'),
  })

  function handleContinentChange(value: string | null) {
    const keepsCountry = entries.some(
      (entry) => inContinent(entry, value) && entry.issuerName === country,
    )
    setContinent(value, keepsCountry)
  }

  const isFiltered = Boolean(query || country || continent || yearFrom || yearTo || grade)

  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8">
      <CollectionHeader entries={data} owner />

      {data && continents.length > 1 && (
        <ContinentFilter continents={continents} selected={continent} onChange={handleContinentChange} />
      )}

      {data && entries.length > 0 && (
        <CollectionToolbar
          query={query}
          onQueryChange={setQuery}
          searchLabel="Buscar en mi colección"
          entries={inSelectedContinent}
          countries={countries}
          filters={filters}
          onFiltersChange={setFilters}
          sort={sort}
          sortOptions={SORT_OPTIONS}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
        />
      )}

      {isLoading && <FlightLoader>Cargando colección…</FlightLoader>}
      {[error, deleteItem.error, toggleFavorite.error].map(
        (problem, index) =>
          problem && (
            <p key={index} className={cx('rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800', 'mb-4')} role="alert">
              {(problem as Error).message}
            </p>
          ),
      )}

      {data && entries.length === 0 && (
        <EmptyState title="Tu vitrina está vacía">
          Todavía no tienes monedas registradas. Empieza agregando una por su número KM.
        </EmptyState>
      )}

      {data && entries.length > 0 && visible.length === 0 && (
        <EmptyState title="Ninguna moneda coincide">
          Prueba con otro texto o quita los filtros de continente y país.
        </EmptyState>
      )}

      {visible.length > 0 && (
        <>
          {isFiltered && (
            <p className={cx('text-xs font-bold tracking-[0.09em] text-muted uppercase', 'mb-3')}>
              {plural(visible.length, 'coincidencia', 'coincidencias')}
            </p>
          )}
          <CoinSections
            entries={mounted}
            all={visible}
            grouped={sortGroupsByCountry(sort)}
            layout={view === 'lista' ? 'list' : 'grid'}
            renderCard={(entry, inSection) => (
              <CoinCard
                entry={entry}
                layout={view === 'lista' ? 'list' : 'grid'}
                showFlag={!inSection}
                onToggleFavorite={(item) =>
                  toggleFavorite.mutate({ id: item.id, isFavorite: !item.isFavorite })
                }
                onDelete={setPendingDelete}
                onOpen={setDetail}
              />
            )}
          />
          {hasMore && <div ref={sentinel} className="h-px" aria-hidden="true" />}
        </>
      )}
      {detail && (
        <Suspense fallback={null}>
          <CoinDetail
            entry={entries.find((item) => item.id === detail.id) ?? detail}
            onClose={() => setDetail(null)}
          />
        </Suspense>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`¿Eliminar ${pendingDelete.title}?`}
          description="La moneda se quita de tu colección. Esto no se puede deshacer, pero puedes volver a agregarla."
          confirmLabel="Eliminar"
          isWorking={deleteItem.isPending}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteItem.mutate(pendingDelete.id)
            setPendingDelete(null)
          }}
        />
      )}
    </main>
  )
}
