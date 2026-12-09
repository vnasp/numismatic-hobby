import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { countryTallies } from '../collection/collectionData'
import { useCollection } from '../collection/useCollection'
import { useMetas } from '../metas/useMetas'

import { EmptyState } from '../shell/EmptyState'
import { ChevronRightIcon } from '../shell/icons'
import { FlightLoader } from '../shell/FlightLoader'

export function CountriesPage() {
  const { data, isLoading, error } = useCollection()
  const { data: metas } = useMetas()
  const countries = useMemo(() => countryTallies(data ?? []), [data])

  // La barra de cada país se mide contra el país más representado, no contra
  // el total: con 20 países, medir contra el total deja todas las barras
  // indistinguibles cerca de cero.
  const max = countries[0]?.count ?? 0

  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8">
      <PageHeader
        title="Países"
        subtitle={data && `${countries.length} en tu colección`}
        action={<AccountMenu />}
      />

      {/* Las metas van antes que el recuento: son lo que se persigue, y el
          recuento es lo que ya se tiene. */}
      {metas && metas.length > 0 && (
        <ul className="mb-6 flex flex-col gap-2">
          {metas.map((meta) => (
            <li key={meta.slug}>
              <Link
                className="group flex items-center justify-between gap-3 rounded-card border border-primary-200 bg-linear-to-r from-primary-50 to-coin-ocean px-5 py-4 shadow-card transition duration-300 ease-smooth hover:border-primary-300 hover:shadow-elevated"
                to={`/metas/${meta.slug}`}
              >
                <span className="font-display text-lg font-bold text-heading">{meta.name}</span>
                <span className="flex items-center gap-1 text-xs font-bold tracking-wider whitespace-nowrap text-primary-700 uppercase">
                  Ver qué falta
                  <span className="transition-transform group-hover:translate-x-0.5">
                    <ChevronRightIcon size={16} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {isLoading && <FlightLoader>Cargando colección…</FlightLoader>}
      {error && (
        <p className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800" role="alert">
          {(error as Error).message}
        </p>
      )}

      {data && countries.length === 0 && (
        <EmptyState title="Todavía no hay países">
          Aparecerán aquí a medida que agregues monedas.
        </EmptyState>
      )}

      {countries.length > 0 && (
        <ul className="flex flex-col gap-2">
          {countries.map((country) => (
            <li key={country.name}>
              <Link
                className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-control border border-border bg-surface px-4 py-3 text-heading shadow-card transition hover:border-primary-300 hover:shadow-elevated"
                to={`/coleccion?pais=${encodeURIComponent(country.name)}`}
                aria-label={`Ver las ${country.count} monedas de ${country.name}`}
              >
                <span className="relative z-1 font-medium">{country.name}</span>
                <span className="relative z-1 font-mono text-sm text-muted">{country.count}</span>
                <span
                  className="absolute inset-y-0 left-0 bg-primary-100/70 transition-colors group-hover:bg-primary-100"
                  style={{ inlineSize: `${(country.count / max) * 100}%` }}
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
