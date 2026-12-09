import { Suspense, lazy, useMemo, useState } from 'react'
import { EmptyState } from '../shell/EmptyState'
import { CoinCard } from '../collection/CoinCard'
import type { CollectionEntry } from '../collection/useCollection'
import { CoinSections } from '../collection/CoinSections'
import { CollectionHeader } from '../collection/CollectionHeader'
import { ContinentFilter } from '../collection/CollectionFilters'
import { CollectionToolbar } from '../collection/CollectionToolbar'
import { useCollectionParams } from '../collection/useCollectionParams'
import {
  SORT_OPTIONS,
  continentTallies,
  countryTallies,
  filterEntries,
  inContinent,
  sortEntries,
  sortGroupsByCountry,
} from '../collection/collectionData'
import { usePublicCollection } from './usePublicCollection'
import { useProgressiveList } from '../collection/useProgressiveList'
import { cx } from '../../lib/cx'
import { FlightLoader } from '../shell/FlightLoader'

const CoinDetail = lazy(() =>
  import('../collection/CoinDetail').then((m) => ({ default: m.CoinDetail })),
)

/**
 * La vitrina abierta: la colección en modo lectura, sin sesión.
 *
 * Es la misma grilla de la colección privada, sin lo que sólo tiene sentido
 * para la dueña: no hay favoritos, ni papelera, ni botón de agregar, y la
 * ficha de cada moneda se abre sólo para mirar, sin estado ni valoración.
 * Los datos vienen de `coins_public_items`, que no expone ubicación, notas
 * ni precios.
 *
 * Empieza ordenada por continente, país y catálogo, que es como se recorre
 * una colección ajena; las recientes quedan como opción, y "favoritas
 * primero" no, porque la vitrina no las expone.
 */
export function PublicCollectionPage() {
  const { data, isLoading, error } = usePublicCollection()
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState<CollectionEntry | null>(null)
  const { continent, filters, sort, view, setContinent, setFilters, setSort, setView } =
    useCollectionParams({ defaultSort: 'km' })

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
  const { visible: mounted, hasMore, sentinel } = useProgressiveList(visible, {
    resetKey: [query, country, continent, yearFrom, yearTo, grade, sort].join('|'),
  })

  function handleContinentChange(value: string | null) {
    const keepsCountry = entries.some(
      (entry) => inContinent(entry, value) && entry.issuerName === country,
    )
    setContinent(value, keepsCountry)
  }

  // El contenedor `.app` y el pie los pone `PublicShell`, que es de quien
  // cuelgan las dos secciones de la vitrina.
  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8">
      <CollectionHeader entries={data} owner={false} />

      {data && continents.length > 1 && (
        <ContinentFilter continents={continents} selected={continent} onChange={handleContinentChange} />
      )}

      {data && entries.length > 0 && (
        <CollectionToolbar
          query={query}
          onQueryChange={setQuery}
          searchLabel="Buscar en la colección"
          entries={inSelectedContinent}
          countries={countries}
          filters={filters}
          onFiltersChange={setFilters}
          sort={sort}
          sortOptions={SORT_OPTIONS.filter((option) => option.value !== 'favoritas')}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
        />
      )}

      {isLoading && <FlightLoader>Cargando colección…</FlightLoader>}
      {error && (
        <p className={cx('rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800', 'mb-4')} role="alert">
          {(error as Error).message}
        </p>
      )}

      {data && entries.length === 0 && (
        <EmptyState title="Todavía no hay monedas">
          Vuelve más adelante: la vitrina se va llenando de a poco.
        </EmptyState>
      )}

      {data && entries.length > 0 && visible.length === 0 && (
        <EmptyState title="Ninguna moneda coincide">
          Prueba con otro texto o quita los filtros.
        </EmptyState>
      )}

      {visible.length > 0 && (
        <>
          {/* Sin favoritos ni papelera; la lupa abre la ficha sólo para mirar. */}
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
                onOpen={setDetail}
              />
            )}
          />
          {hasMore && <div ref={sentinel} className="h-px" aria-hidden="true" />}
        </>
      )}

      {detail && (
        <Suspense fallback={null}>
          <CoinDetail entry={detail} readOnly onClose={() => setDetail(null)} />
        </Suspense>
      )}
    </main>
  )
}
