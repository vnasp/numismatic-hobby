import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../shell/PageHeader'
import { EmptyState } from '../shell/EmptyState'
import { Dropdown } from '../shell/Dropdown'
import { CoinCard } from '../collection/CoinCard'
import { CoinGrid, CoinGridItem } from '../collection/CoinGrid'
import { collectionStats } from '../collection/collectionStats'
import { ContinentFilter, SearchBox } from '../collection/CollectionFilters'
import {
  continentTallies,
  countryTallies,
  filterEntries,
  inContinent,
  sortEntries,
} from '../collection/collectionData'
import { usePublicCollection } from './usePublicCollection'
import { alert, cx, notice, page } from '../../ui/classes'

/**
 * La vitrina abierta: la colección en modo lectura, sin sesión.
 *
 * Es la misma grilla de la colección privada, sin lo que sólo tiene sentido
 * para la dueña: no hay favoritos, ni papelera, ni ficha con valoración, ni
 * botón de agregar. Los datos vienen de `coins_public_items`, que no expone
 * ubicación, notas ni precios.
 *
 * Se ordena por continente, país y catálogo, que es como se recorre una
 * colección ajena, y no por fecha de alta, que sólo le importa a quien la
 * arma.
 */
export function PublicCollectionPage() {
  const { data, isLoading, error } = usePublicCollection()
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const country = params.get('pais')
  const continent = params.get('continente')

  const entries = useMemo(() => data ?? [], [data])
  const allCountries = useMemo(() => countryTallies(entries), [entries])
  const continents = useMemo(() => continentTallies(entries), [entries])
  const countries = useMemo(
    () => countryTallies(entries.filter((entry) => inContinent(entry, continent))),
    [entries, continent],
  )
  const visible = useMemo(
    () => sortEntries(filterEntries(entries, { query, country, continent }), 'km'),
    [entries, query, country, continent],
  )

  function setParam(name: string, value: string | null) {
    if (value) {
      params.set(name, value)
    } else {
      params.delete(name)
    }
    setParams(params, { replace: true })
  }

  function handleContinentChange(value: string | null) {
    const keepsCountry = entries.some(
      (entry) => inContinent(entry, value) && entry.issuerName === country,
    )
    if (!keepsCountry) params.delete('pais')
    setParam('continente', value)
  }

  // El contenedor `.app` y el pie los pone `PublicShell`, que es de quien
  // cuelgan las dos secciones de la vitrina.
  return (
    <main className={page}>
      <PageHeader
        title="Monedas del mundo"
        stats={data ? collectionStats(entries.length, allCountries.length, continents.length) : undefined}
      />

      {data && continents.length > 1 && (
        <ContinentFilter continents={continents} selected={continent} onChange={handleContinentChange} />
      )}

      {data && entries.length > 0 && (
        <div className="mb-5 flex gap-2">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Buscar en la colección…"
            label="Buscar en la colección"
          />
          <Dropdown
            variant="pill"
            className="w-auto max-w-[42%] shrink-0"
            ariaLabel="Filtrar por país"
            value={country ?? ''}
            onChange={(value) => setParam('pais', value)}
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

      {isLoading && <p className={notice}>Cargando colección…</p>}
      {error && (
        <p className={cx(alert.error, 'mb-4')} role="alert">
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
        <CoinGrid>
          {visible.map((entry) => (
            <CoinGridItem key={entry.id}>
              {/* Sin acciones: la tarjeta queda en modo lectura. */}
              <CoinCard entry={entry} />
            </CoinGridItem>
          ))}
        </CoinGrid>
      )}
    </main>
  )
}
