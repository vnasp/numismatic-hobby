import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { useMeta, type MetaSlot } from './useMeta'
import { MetaImport } from './MetaImport'
import { cx } from '../../lib/cx'
import { FlightLoader } from '../shell/FlightLoader'

/** El rango en texto: «desde 1900», «1900–1975». */
function periodo(from: number | null, to: number | null): string {
  if (from && to) return `${from}–${to}`
  if (from) return `desde ${from}`
  if (to) return `hasta ${to}`
  return 'de cualquier año'
}

function anios(slot: MetaSlot): string | null {
  const min = Math.min(...slot.types.map((t) => t.minYear ?? Infinity))
  const max = Math.max(...slot.types.map((t) => t.maxYear ?? -Infinity))
  if (!Number.isFinite(min)) return null
  return min === max ? String(min) : `${min}–${max}`
}

/**
 * Una casilla de la meta.
 *
 * Sin foto a propósito. La grilla es para barrer setenta y siete números y
 * ver dónde están los huecos, y un disco de 56 px por casilla obliga a
 * desplazarse tres pantallas para hacerlo. Lo que sí hace falta cuando una
 * falta es poder ir a verla, y para eso está el enlace a la ficha de
 * Numista.
 *
 * La que falta no se distingue sólo por el color: lleva además el aro
 * hueco, que es el mismo hueco del cartón.
 */
function Slot({ slot }: { slot: MetaSlot }) {
  // La casilla con "3 variantes" es más alta que sus vecinas: con `flex-1`
  // dentro de un `<li>` flex, todas las de la fila se igualan a la más alta.
  const slotBox = cx(
    'flex flex-1 flex-col items-center gap-0.5 rounded-control border px-2 py-3 text-center transition duration-200',
    slot.owned ? 'border-primary-200 bg-primary-50' : 'border-border bg-surface',
  )
  const rango = anios(slot)
  const estado = slot.owned ? 'La tienes' : 'Te falta'

  const contenido = (
    <>
      <span
        className={cx(
          'mb-2 size-2.5 rounded-full border',
          slot.owned ? 'border-primary-600 bg-primary-600' : 'border-secondary-300',
        )}
        aria-hidden="true"
      />
      <span className={cx('font-mono text-[13px]', slot.owned ? 'font-semibold text-primary-700' : 'text-muted')}>{slot.reference ?? 'Sin bajar'}</span>
      {rango && <span className="text-[11px] text-muted">{rango}</span>}
      {slot.types.length > 1 && (
        <span className="text-[11px] font-medium text-body">{slot.types.length} variantes</span>
      )}
      <span className="sr-only">{estado}</span>
    </>
  )

  return (
    <li className="flex">
      {/* Sin ficha no hay enlace: la URL la da Numista en el detalle, y
          armarla concatenando el id sería inventar su forma. */}
      {slot.url ? (
        <a
          className={cx(slotBox, 'hover:border-primary-300 hover:shadow-elevated')}
          href={slot.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${slot.reference ?? 'Sin bajar'}, ${estado.toLowerCase()}. Ver en Numista`}
        >
          {contenido}
        </a>
      ) : (
        <div className={slotBox}>{contenido}</div>
      )}
    </li>
  )
}

export function MetaPage() {
  const { slug = '' } = useParams()
  const { data: meta, isLoading, error } = useMeta(slug)

  const avance = useMemo(() => {
    if (!meta) return { tengo: 0, total: 0, porcentaje: 0 }
    const tengo = meta.slots.filter((slot) => slot.owned).length
    const total = meta.slots.length
    return { tengo, total, porcentaje: total ? Math.round((tengo / total) * 100) : 0 }
  }, [meta])

  return (
    <main className="mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8 flex flex-col gap-4">
      <PageHeader
        title={meta?.name ?? 'Meta'}
        subtitle={
          meta && `Monedas de circulación con número de catálogo, ${periodo(meta.fromYear, meta.toYear)}.`
        }
        action={<AccountMenu />}
      />

      {isLoading && <FlightLoader>Cargando la meta…</FlightLoader>}
      {error && (
        <p className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800" role="alert">
          {(error as Error).message}
        </p>
      )}

      {!isLoading && !error && !meta && (
        <div className="px-4 py-12 text-center leading-relaxed text-muted">
          <p className="mb-2 font-display text-lg font-bold text-heading">Esa meta no existe</p>
          <p>
            <Link className="inline-flex items-center gap-1.5 text-left text-[15px] font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[3px] transition-colors hover:text-primary-800 hover:decoration-current" to="/paises">
              Vuelve a Países
            </Link> para ver las que hay.
          </p>
        </div>
      )}

      {meta && (
        <>
          {/* La importación va arriba mientras falte algo por traer: es lo
              que hay que hacer antes de que la grilla signifique algo. */}
          <MetaImport meta={meta} />

          {meta.slots.length > 0 && (
            <>
              <section className="rounded-card border border-border bg-surface p-4 shadow-card md:p-6">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <span className="font-display text-4xl leading-none font-extrabold tracking-tight text-primary-700">
                    {avance.tengo}
                    <span className="text-lg font-semibold tracking-normal text-muted"> de {avance.total}</span>
                  </span>
                  <span className="font-mono text-lg text-body">{avance.porcentaje} %</span>
                </div>
                {/* La barra es el mismo dato que el número, para poder
                    medirlo de un vistazo contra el largo total. */}
                <div
                  className="h-2.5 overflow-hidden rounded-pill bg-primary-100"
                  role="img"
                  aria-label={`${avance.tengo} de ${avance.total} conseguidas, un ${avance.porcentaje} por ciento`}
                >
                  <span
                    className="block h-full rounded-pill bg-linear-to-r from-primary-400 to-primary-600 transition-[inline-size] duration-700 ease-smooth"
                    style={{ inlineSize: `${avance.porcentaje}%` }}
                  />
                </div>
                <p className="mt-3 text-[13px] leading-normal text-muted">
                  Te faltan {avance.total - avance.tengo}. Cada casilla es un número de
                  catálogo, no un año: con un ejemplar de cualquier año se da por conseguida.
                </p>
              </section>

              {/* Casillas chicas y muchas por fila: la pantalla es para barrer
                  setenta y siete números y ver dónde están los huecos. */}
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
                {meta.slots.map((slot) => (
                  <Slot key={slot.reference ?? slot.types[0].numistaId} slot={slot} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </main>
  )
}
