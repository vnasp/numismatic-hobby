import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { NumistaQuotaError } from '../../../shared/numista/errors'
import { getCachedIssuers, searchCatalogue } from '../../lib/numista/proxyClient'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { Dropdown } from '../shell/Dropdown'
import { TypeResultList } from '../add-coin/TypeResultList'
import { cx } from '../../lib/cx'

/**
 * Búsqueda del catálogo de Numista por país, denominación y año, para cuando
 * no se conoce el número KM. El flujo de agregar (el botón "+") sigue siendo
 * la entrada por KM, que es la vía rápida cuando el número ya se tiene.
 */
export function CatalogSearchPage() {
  const navigate = useNavigate()
  const issuers = useQuery({ queryKey: ['issuers', 'visible-v2'], queryFn: getCachedIssuers })

  const [issuer, setIssuer] = useState('')
  const [q, setQ] = useState('')
  const [year, setYear] = useState('')

  const search = useMutation({
    mutationFn: () => searchCatalogue({ issuer, q, year }),
  })

  // La API exige al menos uno de los tres; sin esto el error llega desde el
  // proxy en vez de evitarse aquí.
  const canSearch = Boolean(issuer || q.trim() || year.trim())

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSearch) return
    search.mutate()
  }

  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8 flex flex-col gap-4">
      <PageHeader
        title="Buscar"
        subtitle="En el catálogo de Numista, cuando no sabes el KM"
        action={<AccountMenu />}
      />

      <form className={cx('flex flex-col gap-4', 'rounded-card border border-border bg-surface p-4 shadow-card md:p-6')} onSubmit={handleSubmit}>
        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="catalog-issuer">
            País
          </label>
          <Dropdown
            id="catalog-issuer"
            value={issuer}
            onChange={setIssuer}
            options={[
              { value: '', label: 'Todos los países' },
              ...(issuers.data ?? []).map((item) => ({
                value: item.issuer_code,
                label: item.issuer_name,
              })),
            ]}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="catalog-q">
            Denominación
          </label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
            id="catalog-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Por ejemplo: 1 peso"
          />
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="catalog-year">
            Año
          </label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
            id="catalog-year"
            inputMode="numeric"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Por ejemplo: 1955"
          />
        </div>

        <button
          type="submit"
          className={cx('inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]', 'w-full')}
          disabled={!canSearch || search.isPending}
        >
          {search.isPending ? 'Buscando…' : 'Buscar'}
        </button>
        {!canSearch && (
          <p className="text-[13px] leading-normal text-muted">Completa al menos uno de los tres campos.</p>
        )}
      </form>

      {search.data && (
        <TypeResultList
          types={search.data.types}
          onSelect={(type) => navigate(`/agregar?tipo=${type.id}`)}
        />
      )}

      {search.error && (
        <p className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800" role="alert">
          {search.error instanceof NumistaQuotaError
            ? 'Se agotó la cuota mensual de la API de Numista. Las monedas ya consultadas siguen disponibles; vuelve a intentarlo el próximo mes.'
            : search.error.message}
        </p>
      )}
    </main>
  )
}
