import { SELECTED, rampStep } from '../palette'
import { cx } from '../../../ui/classes'

export interface SizeSlice {
  /** La etiqueta del cartón: `25 mm`, o el grupo de las más grandes. */
  label: string
  /** Los milímetros de la ventana, para dibujar el disco a escala. */
  mm: number
  count: number
}

/** Píxeles por milímetro. Con 2,4 el cartón más grande queda en 95 px. */
const SCALE = 2.4

interface Props {
  slices: SizeSlice[]
  selected: string | null
  onSelect: (label: string) => void
}

/**
 * Los tamaños de cartón dibujados a escala: cada disco mide, en pantalla, lo
 * que mide la ventana en el cartón.
 *
 * Una barra por tamaño diría lo mismo, pero este dato se usa para comprar
 * cartones y para eso conviene verlo como lo que es. El disco de 15 mm al
 * lado del de 39,5 mm se compara solo, y de paso se reconoce cuál es cuál
 * sin leer la etiqueta.
 *
 * La escala de color acompaña al orden de los tamaños porque acá el orden sí
 * significa algo —es una escala, no una lista de nombres—, y por eso los
 * discos van del más chico al más grande y no por cantidad.
 */
export function CoinSizes({ slices, selected, onSelect }: Props) {
  if (slices.length === 0) return null

  return (
    <ul className="flex flex-wrap items-end gap-3">
      {slices.map((slice, index) => {
        const active = selected === slice.label
        const diameter = Math.round(slice.mm * SCALE)

        return (
          <li key={slice.label}>
            <button
              type="button"
              className={cx(
                'flex flex-col items-center gap-1 rounded-control border p-2 transition',
                active ? 'border-primary-300 bg-primary-50' : 'border-transparent hover:border-border',
                selected != null && !active && 'opacity-40',
              )}
              aria-pressed={active}
              onClick={() => onSelect(slice.label)}
            >
              {/* El disco vive en una caja de altura fija para que todas las
                  etiquetas queden alineadas aunque los discos no lo estén. */}
              <span className="flex h-26 items-end justify-center">
                <span
                  className="rounded-full shadow-[inset_0_-3px_6px_rgb(0_0_0/12%)]"
                  style={{
                    inlineSize: `${diameter}px`,
                    blockSize: `${diameter}px`,
                    background: active ? SELECTED : rampStep(index, slices.length),
                  }}
                  aria-hidden="true"
                />
              </span>
              <span className="font-mono text-sm font-semibold text-heading">{slice.count}</span>
              <span className="text-[11px] whitespace-nowrap text-muted">{slice.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
