import { Dropdown } from '../shell/Dropdown'
import { GRADES } from '../../lib/grades'
import { CloseIcon } from '../shell/icons'
import {
  describeFilter,
  isFilterActive,
  type StatsFilterControls,
} from './statsFilter'
import type { YearRange } from '../collection/collectionData'

/**
 * Cada filtro crece para repartirse la fila, con un piso que deja dos por
 * línea en el teléfono y un techo para que en el escritorio no queden
 * estirados. En cuanto hay ancho, cada uno toma el suyo: estirados a la
 * fuerza, cinco filtros se quedaban unos píxeles cortos y recortaban la
 * etiqueta con puntos suspensivos.
 */
const filterSlot = 'min-w-0 max-w-65 flex-[1_1_150px] sm:flex-[0_1_auto]'

const yearBox =
  'flex items-center gap-2 rounded-pill border border-border bg-surface px-4 text-[13px] text-muted shadow-card transition focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/15'
const yearInput =
  'w-[6ch] bg-transparent py-2.5 font-mono text-sm text-heading focus-visible:outline-none'

interface Props extends StatsFilterControls {
  continents: string[]
  countries: string[]
  materials: string[]
  cartons: string[]
  grades: string[]
  /** El rango completo de la colección, que acota los dos campos de año. */
  range: YearRange | null
  /**
   * Sin sesión no se dibujan los gráficos de material, tamaño ni
   * conservación, así que tampoco se ofrecen sus filtros: un desplegable que
   * recorta el resto de la pantalla por algo que no se muestra no se
   * entiende.
   */
  showPrivate: boolean
}

/**
 * La opción neutra va primero y es corta a propósito: en el teléfono caben
 * dos desplegables por fila, y "Todos los continentes" no entra sin
 * recortarse a puntos suspensivos.
 */
function toOptions(values: string[], all: string) {
  return [{ value: '', label: all }, ...values.map((value) => ({ value, label: value }))]
}

/**
 * La fila de filtros, arriba de todos los gráficos.
 *
 * Va una sola fila para toda la pantalla y no un control por tarjeta: si
 * cada gráfico tuviera su propio filtro los números dejarían de cuadrar
 * entre sí, y la gracia de esta pantalla es justamente que todos hablan del
 * mismo subconjunto.
 *
 * Los mismos filtros se ponen pulsando el gráfico. Esta fila existe para
 * llegar a lo que el gráfico no alcanza a mostrar —un país con dos monedas
 * en el mosaico— y para ver de un vistazo qué hay puesto.
 */
export function StatsFilterBar({
  filter,
  toggle,
  setYears,
  clear,
  continents,
  countries,
  materials,
  cartons,
  grades,
  range,
  showPrivate,
}: Props) {
  const chips = describeFilter(filter)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {continents.length > 1 && (
          <Dropdown
            variant="pill"
            className={filterSlot}
            ariaLabel="Filtrar por continente"
            placeholder="Continente"
            value={filter.continent ?? ''}
            onChange={(value) => toggle('continent', value || null)}
            options={toOptions(continents, 'Todo continente')}
          />
        )}

        <Dropdown
          variant="pill"
            className={filterSlot}
          ariaLabel="Filtrar por país"
          placeholder="País"
          value={filter.country ?? ''}
          onChange={(value) => toggle('country', value || null)}
          options={toOptions(countries, 'Todo país')}
        />

        {showPrivate && (
          <Dropdown
            variant="pill"
            className={filterSlot}
            ariaLabel="Filtrar por material"
            placeholder="Material"
            value={filter.material ?? ''}
            onChange={(value) => toggle('material', value || null)}
            options={toOptions(materials, 'Todo material')}
          />
        )}

        {showPrivate && cartons.length > 0 && (
          <Dropdown
            variant="pill"
            className={filterSlot}
            ariaLabel="Filtrar por tamaño de cartón"
            placeholder="Tamaño"
            value={filter.carton ?? ''}
            onChange={(value) => toggle('carton', value || null)}
            options={toOptions(cartons, 'Todo tamaño')}
          />
        )}

        {showPrivate && (
          <Dropdown
            variant="pill"
            className={filterSlot}
            ariaLabel="Filtrar por conservación"
            placeholder="Conservación"
            value={filter.grade ?? ''}
            onChange={(value) => toggle('grade', value || null)}
            options={[
              { value: '', label: 'Toda conservación' },
              ...GRADES.filter((grade) => grades.includes(grade.code)).map((grade) => ({
                value: grade.code,
                label: `${grade.short} — ${grade.name}`,
              })),
            ]}
          />
        )}

        {range && (
          <div className="flex gap-2">
            <label className={yearBox}>
              <span>Desde</span>
              <input
                className={yearInput}
                type="number"
                inputMode="numeric"
                min={range.from}
                max={range.to}
                placeholder={String(range.from)}
                value={filter.fromYear ?? ''}
                onChange={(event) =>
                  setYears(event.target.value ? Number(event.target.value) : null, filter.toYear)
                }
              />
            </label>
            <label className={yearBox}>
              <span>Hasta</span>
              <input
                className={yearInput}
                type="number"
                inputMode="numeric"
                min={range.from}
                max={range.to}
                placeholder={String(range.to)}
                value={filter.toYear ?? ''}
                onChange={(event) =>
                  setYears(filter.fromYear, event.target.value ? Number(event.target.value) : null)
                }
              />
            </label>
          </div>
        )}
      </div>

      {isFilterActive(filter) && (
        <div className="flex flex-wrap items-center gap-2">
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.dimension}>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-pill border border-primary-200 bg-primary-50 px-3 py-2 text-[13px] font-semibold text-primary-800 transition-colors hover:bg-primary-100 animate-pop"
                  onClick={() => clear(chip.dimension)}
                  aria-label={`Quitar el filtro ${chip.label}`}
                >
                  {chip.label}
                  <CloseIcon size={14} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-transparent text-muted hover:enabled:bg-secondary-50 hover:enabled:text-heading" onClick={() => clear()}>
            Limpiar todo
          </button>
        </div>
      )}
    </div>
  )
}
