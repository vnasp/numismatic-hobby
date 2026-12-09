import { useId, useMemo, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { countryTallies, groupByCountry } from './collectionData'
import { CoinGrid, CoinGridItem, type CoinLayout } from './CoinGrid'
import type { CollectionEntry } from './useCollection'
import { IssuerFlag } from './IssuerFlag'

interface Props {
  /** Las fichas a mostrar: las montadas hasta ahora. */
  entries: CollectionEntry[]
  /** La lista completa ya filtrada, para contar las monedas de cada país. */
  all: CollectionEntry[]
  /** Si el orden actual va por continente y país. */
  grouped: boolean
  layout?: CoinLayout
  renderCard: (entry: CollectionEntry) => ReactNode
}

/**
 * La grilla de la colección, cortada por país cuando el orden lo permite.
 *
 * Cada país lleva un encabezado que se queda pegado arriba mientras se
 * recorren sus monedas: en una lista de 500 es lo que dice dónde se está y
 * cuánto falta, que es lo que daría un número de página pero con sentido.
 * La cifra es la del país completo, aunque todavía no estén montadas todas
 * sus fichas.
 *
 * Con un solo país en pantalla (filtrado o no) el encabezado repetiría lo
 * que ya dice el filtro, así que la grilla va sin cortes.
 */
export function CoinSections({ entries, all, grouped, layout = 'grid', renderCard }: Props) {
  const baseId = useId()
  const totals = useMemo(
    () => new Map(countryTallies(all).map((tally) => [tally.name, tally.count])),
    [all],
  )
  const groups = useMemo(() => groupByCountry(entries), [entries])

  const grid = (items: CollectionEntry[]) => (
    <CoinGrid layout={layout}>
      {items.map((entry) => (
        <CoinGridItem key={entry.id} layout={layout}>
          {renderCard(entry)}
        </CoinGridItem>
      ))}
    </CoinGrid>
  )

  if (!grouped || totals.size < 2) return grid(entries)

  return (
    <div className="flex flex-col gap-8">
      {groups.map((group, index) => {
        const headingId = `${baseId}-${index}`
        const count = totals.get(group.country) ?? group.entries.length
        return (
          <section key={group.key} aria-labelledby={headingId}>
            <div
              className={cx(
                // A sangre en el teléfono, como el encabezado de la página;
                // el fondo translúcido deja intuir las fichas que pasan debajo.
                'sticky z-5 -mx-4 mb-3 flex items-center gap-x-3 bg-background/90 px-4 py-2.5 backdrop-blur-md md:mx-0 md:px-0',
                'top-0 md:top-[calc(3.5rem+1px)]',
              )}
            >
              <h2 id={headingId} className="flex items-center gap-2.5 text-lg md:text-xl">
                <IssuerFlag src={group.entries[0].issuerFlag} className="h-5 w-7.5" />
                {group.country}
              </h2>
              <p className="text-xs font-bold tracking-[0.09em] text-muted uppercase">
                {group.continent} · {count} {count === 1 ? 'moneda' : 'monedas'}
              </p>
            </div>
            {grid(group.entries)}
          </section>
        )
      })}
    </div>
  )
}
