import type { ReactNode } from 'react'
import { cx } from '../../../lib/cx'

export interface ChartDatum {
  label: string
  count: number
  color: string
  /** El valor con el que se filtra al pulsar. Por defecto, la etiqueta. */
  value?: string
  /**
   * Un grupo que no es una categoría de verdad —el "Otros" donde se junta la
   * cola—, así que se dibuja pero no se puede filtrar por él: no hay ningún
   * valor que pedirle a los datos.
   */
  inert?: boolean
}

interface Props {
  title: string
  /** Una línea para explicar cómo se agrupó, cuando no es evidente. */
  hint?: string
  /** Los datos del gráfico, para la tabla de respaldo. */
  data: ChartDatum[]
  /** Encabezado de la primera columna de esa tabla. */
  column: string
  /**
   * Sin tabla cuando el gráfico ya trae su propia leyenda con los números,
   * como la dona: repetirlos plegados abajo no agrega nada.
   */
  table?: boolean
  children: ReactNode
}

/**
 * El marco de cada gráfico: título, la línea de contexto, el dibujo y —
 * plegada— la tabla con los mismos números.
 *
 * La tabla no es un extra: un gráfico es una forma de leer, no la única, y
 * quien navega con lector de pantalla, quien no distingue dos tonos o quien
 * simplemente quiere el número exacto tiene que poder llegar a él sin pasar
 * por el dibujo. Por eso va en todos los gráficos, salvo en los que ya
 * muestran cada número en su leyenda.
 */
export function ChartCard({ title, hint, data, column, table = true, children }: Props) {
  const total = data.reduce((sum, item) => sum + item.count, 0)

  return (
    <section className={cx('rounded-card border border-border bg-surface p-4 shadow-card md:p-6', 'animate-fade-up')}>
      <h2 className={hint ? 'mb-1' : 'mb-4'}>{title}</h2>
      {hint && <p className="mb-4 text-[13px] leading-normal text-muted">{hint}</p>}
      {children}

      {table && (
        <details className="group/table mt-5 border-t border-border pt-3">
          <summary className="text-[13px] font-semibold text-muted transition-colors hover:text-primary-700">
            Ver los números
          </summary>
          <table className="mt-3 w-full border-collapse text-[13px] [&_td]:border-b [&_td]:border-border [&_td]:px-1 [&_td]:py-2 [&_td]:font-mono [&_td]:text-muted [&_td]:tabular-nums [&_th]:border-b [&_th]:border-border [&_th]:px-1 [&_th]:py-2 [&_th]:text-left [&_tbody_th]:font-normal [&_tbody_th]:text-heading [&_thead_th]:text-[11px] [&_thead_th]:font-semibold [&_thead_th]:tracking-wider [&_thead_th]:text-muted [&_thead_th]:uppercase">
            <thead>
              <tr>
                <th scope="col">{column}</th>
                <th scope="col">Monedas</th>
                <th scope="col">Parte</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.label}>
                  <th scope="row">{item.label}</th>
                  <td>{item.count}</td>
                  <td>{total ? `${Math.round((item.count / total) * 100)} %` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  )
}

/**
 * La leyenda: un cuadrito del color, la etiqueta y el número.
 *
 * Va siempre que el gráfico use más de un tono, y lleva el valor al lado
 * porque así la identidad nunca depende sólo del color. Cada fila es además
 * el botón que aplica el filtro: es donde la mano va a buscar cuando el
 * sector de la dona es demasiado fino para acertarle.
 */
export function ChartLegend({
  data,
  selected,
  onSelect,
}: {
  data: ChartDatum[]
  selected: string | null
  onSelect: (value: string) => void
}) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {data.map((item) => {
        const value = item.value ?? item.label
        const active = selected === value
        return (
          <li key={item.label}>
            <button
              type="button"
              className={cx(
                'inline-flex items-center gap-2 rounded-pill border px-3 py-1.5 text-[13px] transition-colors disabled:cursor-default',
                active
                  ? 'border-primary-300 bg-primary-50 text-heading'
                  : 'border-border text-body enabled:hover:border-primary-300 enabled:hover:text-heading',
              )}
              aria-pressed={item.inert ? undefined : active}
              disabled={item.inert}
              onClick={() => onSelect(value)}
            >
              <span
                className="size-2.5 rounded-[3px]"
                style={{ background: item.color }}
                aria-hidden="true"
              />
              <span>{item.label}</span>
              <span className="font-mono text-muted">{item.count}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
