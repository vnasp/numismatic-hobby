import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { GridIcon, ListIcon } from '../shell/icons'
import { EmptyState } from '../shell/EmptyState'
import { alert, cx, eyebrow, notice, page } from '../../ui/classes'
import { Dropdown } from '../shell/Dropdown'
import {
  SORT_OPTIONS,
  continentTallies,
  countryTallies,
  filterEntries,
  inContinent,
  isCollectionSort,
  isCollectionView,
  sortEntries,
} from './collectionData'
import { useCollection, type CollectionEntry } from './useCollection'
import { useToggleFavorite } from './useToggleFavorite'
import { useDeleteItem } from './useDeleteItem'
import { ConfirmDialog } from '../shell/ConfirmDialog'
import { CoinDetail } from './CoinDetail'
import { CoinCard } from './CoinCard'
import { CoinGrid, CoinGridItem } from './CoinGrid'
import { collectionStats } from './collectionStats'
import { ContinentFilter, SearchBox } from './CollectionFilters'

/** "1 moneda" / "4 monedas": el contador del encabezado se lee, no se abrevia. */
function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function CollectionPage() {
  const { data, isLoading, error } = useCollection()
  const toggleFavorite = useToggleFavorite()
  const deleteItem = useDeleteItem()
  // La moneda que se está por eliminar, mientras se confirma.
  const [pendingDelete, setPendingDelete] = useState<CollectionEntry | null>(null)
  // La moneda cuya ficha se está mirando.
  const [detail, setDetail] = useState<CollectionEntry | null>(null)
  const [query, setQuery] = useState('')

  // El país filtrado vive en la URL y no en el estado del componente, para que
  // la página de Países pueda enlazar directo a "/coleccion?pais=Chile" y para
  // que el botón atrás del navegador deshaga el filtro.
  const [params, setParams] = useSearchParams()
  const country = params.get('pais')
  const continent = params.get('continente')
  const sortParam = params.get('orden')
  const sort = isCollectionSort(sortParam) ? sortParam : 'recientes'
  const viewParam = params.get('vista')
  const view = isCollectionView(viewParam) ? viewParam : 'grilla'

  const entries = useMemo(() => data ?? [], [data])
  // El conteo del encabezado es de toda la colección; el selector de país
  // sólo ofrece los del continente elegido.
  const allCountries = useMemo(() => countryTallies(entries), [entries])
  const continents = useMemo(() => continentTallies(entries), [entries])
  const countries = useMemo(
    () => countryTallies(entries.filter((entry) => inContinent(entry, continent))),
    [entries, continent],
  )
  const visible = useMemo(
    () => sortEntries(filterEntries(entries, { query, country, continent }), sort),
    [entries, query, country, continent, sort],
  )

  function handleViewChange(value: 'grilla' | 'lista') {
    if (value === 'grilla') {
      params.delete('vista')
    } else {
      params.set('vista', value)
    }
    setParams(params, { replace: true })
  }

  function handleSortChange(value: string) {
    if (value === 'recientes') {
      params.delete('orden')
    } else {
      params.set('orden', value)
    }
    setParams(params, { replace: true })
  }

  function handleCountryChange(value: string) {
    if (value) {
      params.set('pais', value)
    } else {
      params.delete('pais')
    }
    setParams(params, { replace: true })
  }

  function handleContinentChange(value: string | null) {
    if (value) {
      params.set('continente', value)
    } else {
      params.delete('continente')
    }
    // Un país de otro continente dejaría la grilla vacía sin razón visible.
    const keepsCountry = entries.some(
      (entry) => inContinent(entry, value) && entry.issuerName === country,
    )
    if (!keepsCountry) params.delete('pais')
    setParams(params, { replace: true })
  }

  const isFiltered = Boolean(query || country || continent)

  return (
    <main className={page}>
      <PageHeader
        title="Mi colección"
        stats={data ? collectionStats(entries.length, allCountries.length, continents.length) : undefined}
        action={<AccountMenu />}
      />

      {data && continents.length > 1 && (
        <ContinentFilter continents={continents} selected={continent} onChange={handleContinentChange} />
      )}

      {/* Buscador, país, orden y vista: apilados en el celular y en una sola
          fila desde tablet, donde sobra ancho. */}
      <div className="contents md:mb-5 md:flex md:items-center md:gap-3">
        {data && entries.length > 0 && (
          <div className="mb-3 flex gap-2 md:mb-0 md:min-w-0 md:flex-1">
            <SearchBox
              value={query}
              onChange={setQuery}
              placeholder="Buscar en mi colección…"
              label="Buscar en mi colección"
            />
            <Dropdown
              variant="pill"
              className="w-auto max-w-[42%] shrink-0"
              ariaLabel="Filtrar por país"
              value={country ?? ''}
              onChange={handleCountryChange}
              options={[
                { value: '', label: 'Todas' },
                ...countries.map((item) => ({
                  value: item.name,
                  label: item.name,
                  hint: String(item.count),
                })),
              ]}
            />
          </div>
        )}

        {data && entries.length > 1 && (
          <div className="mb-5 flex items-center gap-2 md:mb-0 md:shrink-0">
            <label className="text-sm font-medium whitespace-nowrap text-muted" htmlFor="orden">
              Ordenar
            </label>
            <Dropdown
              id="orden"
              variant="pill"
              className="min-w-0 flex-1 md:min-w-55 md:flex-none"
              value={sort}
              onChange={handleSortChange}
              options={SORT_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />

            <div
              className="flex shrink-0 gap-0.5 rounded-pill border border-border bg-surface p-0.5 shadow-card"
              role="group"
              aria-label="Forma de ver la colección"
            >
              {(
                [
                  ['grilla', 'Ver en grilla', GridIcon],
                  ['lista', 'Ver en lista', ListIcon],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  className={cx(
                    'grid h-9.5 w-10 place-items-center rounded-pill transition-colors',
                    view === value ? 'bg-primary-600 text-white' : 'text-muted hover:text-heading',
                  )}
                  aria-pressed={view === value}
                  aria-label={label}
                  onClick={() => handleViewChange(value)}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {isLoading && <p className={notice}>Cargando colección…</p>}
      {[error, deleteItem.error, toggleFavorite.error].map(
        (problem, index) =>
          problem && (
            <p key={index} className={cx(alert.error, 'mb-4')} role="alert">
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
            <p className={cx(eyebrow, 'mb-3')}>
              {plural(visible.length, 'coincidencia', 'coincidencias')}
            </p>
          )}
          <CoinGrid layout={view === 'lista' ? 'list' : 'grid'}>
            {visible.map((entry) => (
              <CoinGridItem key={entry.id} layout={view === 'lista' ? 'list' : 'grid'}>
                <CoinCard
                  entry={entry}
                  layout={view === 'lista' ? 'list' : 'grid'}
                  onToggleFavorite={(item) =>
                    toggleFavorite.mutate({ id: item.id, isFavorite: !item.isFavorite })
                  }
                  onDelete={setPendingDelete}
                  onOpen={setDetail}
                />
              </CoinGridItem>
            ))}
          </CoinGrid>
        </>
      )}
      {detail && (
        // La ficha se re-lee de la colección en cada render: si se guarda una
        // valoración, la que se está mirando queda al día sin cerrarla.
        <CoinDetail
          entry={entries.find((item) => item.id === detail.id) ?? detail}
          onClose={() => setDetail(null)}
        />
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
