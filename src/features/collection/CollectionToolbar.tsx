import { useEffect, useId, useRef, useState } from 'react'
import { GRADES, gradeLabel } from '../../lib/grades'
import { Dropdown } from '../shell/Dropdown'
import { CloseIcon, GridIcon, ListIcon, SlidersIcon, SortIcon } from '../shell/icons'
import { cx } from '../../lib/cx'
import { SearchBox } from './CollectionFilters'
import {
  UNGRADED,
  yearRange,
  type CollectionView,
  type CountryTally,
} from './collectionData'
import { countActive, NO_FILTERS, type AdvancedFilters } from './useCollectionParams'
import type { CollectionEntry } from './useCollection'

interface Props {
  query: string
  onQueryChange: (value: string) => void
  searchLabel: string
  /** La colección del continente elegido: de ella salen las opciones. */
  entries: CollectionEntry[]
  countries: CountryTally[]
  filters: AdvancedFilters
  onFiltersChange: (filters: AdvancedFilters) => void
  sort: string
  sortOptions: { value: string; label: string }[]
  onSortChange: (value: string) => void
  view: CollectionView
  onViewChange: (view: CollectionView) => void
}

/**
 * La barra de la colección: buscador, Filtros, Ordenar y vista.
 *
 * El buscador va a la vista porque es lo que más se usa; país, años y
 * conservación se juntan en un diálogo para no llenar la barra de
 * desplegables. En el teléfono el buscador ocupa su propia fila y los otros
 * tres controles van debajo.
 */
export function CollectionToolbar({
  query,
  onQueryChange,
  searchLabel,
  entries,
  countries,
  filters,
  onFiltersChange,
  sort,
  sortOptions,
  onSortChange,
  view,
  onViewChange,
}: Props) {
  const [open, setOpen] = useState(false)
  const filtersButton = useRef<HTMLButtonElement>(null)
  const active = countActive(filters)
  const sortLabel = sortOptions.find((option) => option.value === sort)?.label

  function close() {
    setOpen(false)
    // El foco vuelve a quien abrió el diálogo, no al principio de la página.
    filtersButton.current?.focus()
  }

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 md:flex-nowrap md:gap-3">
      <SearchBox
        className="basis-full md:basis-auto"
        value={query}
        onChange={onQueryChange}
        placeholder="Buscar por país, moneda o año…"
        label={searchLabel}
      />

      <button
        type="button"
        ref={filtersButton}
        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border border-border bg-surface px-4 text-[15px] font-semibold text-heading shadow-card transition hover:border-primary-300"
        aria-haspopup="dialog"
        aria-label={active ? `Filtros, ${active} ${active === 1 ? 'activo' : 'activos'}` : 'Filtros'}
        onClick={() => setOpen(true)}
      >
        <SlidersIcon size={20} />
        Filtros
        {active > 0 && (
          <span
            className="grid size-5.5 place-items-center rounded-full bg-primary-600 text-xs text-white"
            aria-hidden="true"
          >
            {active}
          </span>
        )}
      </button>

      <Dropdown
        variant="toolbar"
        className="min-w-0 flex-1 md:flex-none"
        icon={<SortIcon size={20} />}
        triggerLabel="Ordenar por"
        ariaLabel={sortLabel ? `Ordenar por: ${sortLabel}` : 'Ordenar por'}
        value={sort}
        onChange={onSortChange}
        options={sortOptions}
      />

      <ViewToggle value={view} onChange={onViewChange} />

      {open && (
        <FiltersDialog
          entries={entries}
          countries={countries}
          filters={filters}
          onApply={(value) => {
            onFiltersChange(value)
            close()
          }}
          onClose={close}
        />
      )}
    </div>
  )
}

function ViewToggle({
  value,
  onChange,
}: {
  value: CollectionView
  onChange: (view: CollectionView) => void
}) {
  return (
    <div
      className="flex shrink-0 gap-1 rounded-control border border-border bg-surface p-1 shadow-card"
      role="group"
      aria-label="Forma de ver la colección"
    >
      {(
        [
          ['grilla', 'Ver en grilla', GridIcon],
          ['lista', 'Ver en lista', ListIcon],
        ] as const
      ).map(([option, text, Icon]) => (
        <button
          key={option}
          type="button"
          className={cx(
            'grid size-9 place-items-center rounded-[9px] transition-colors',
            value === option ? 'bg-primary-100 text-primary-700' : 'text-muted hover:text-heading',
          )}
          aria-pressed={value === option}
          aria-label={text}
          onClick={() => onChange(option)}
        >
          <Icon size={20} />
        </button>
      ))}
    </div>
  )
}

/**
 * País, rango de años y conservación.
 *
 * Se edita un borrador y se aplica todo junto con el botón: cambiar la
 * grilla con cada opción, debajo de un diálogo que la tapa, no se vería.
 * "Limpiar filtros" quita los tres y cierra.
 */
function FiltersDialog({
  entries,
  countries,
  filters,
  onApply,
  onClose,
}: {
  entries: CollectionEntry[]
  countries: CountryTally[]
  filters: AdvancedFilters
  onApply: (filters: AdvancedFilters) => void
  onClose: () => void
}) {
  const titleId = useId()
  const ids = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState(filters)
  const range = yearRange(entries)

  // Sólo los estados que hay en la colección, en el orden de la escala.
  const present = new Set(entries.map((entry) => entry.grade))
  const gradeOptions = [
    { value: '', label: 'Todos los estados' },
    ...GRADES.filter((grade) => present.has(grade.code)).map((grade) => ({
      value: grade.code,
      label: gradeLabel(grade.code),
    })),
    ...(present.has(null) ? [{ value: UNGRADED, label: 'Sin especificar' }] : []),
  ]

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  function year(value: string): number | null {
    const parsed = Number(value)
    return value.trim() && Number.isInteger(parsed) ? parsed : null
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-secondary-900/45 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className={cx('w-full rounded-modal border border-border bg-surface shadow-modal animate-pop p-6', 'max-h-[calc(100dvh-2rem)] max-w-105 overflow-y-auto')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="pt-1 text-2xl" id={titleId}>
            Filtros
          </h2>
          <button
            type="button"
            className={cx('grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-secondary-50 hover:text-heading', '-mt-1 -mr-2')}
            aria-label="Cerrar los filtros"
            ref={closeRef}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <form
          className="mt-5 flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            onApply(draft)
          }}
        >
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm font-semibold text-heading" id={`${ids}-pais`}>
              País
            </span>
            <Dropdown
              labelledBy={`${ids}-pais`}
              value={draft.country ?? ''}
              onChange={(value) => setDraft({ ...draft, country: value || null })}
              options={[
                { value: '', label: 'Todos los países' },
                ...countries.map((item) => ({
                  value: item.name,
                  label: item.name,
                  hint: String(item.count),
                })),
              ]}
            />
          </div>

          <div className="flex gap-3">
            <div className={cx('flex min-w-0 flex-col gap-2', 'flex-1')}>
              <label className="text-sm font-semibold text-heading" htmlFor={`${ids}-desde`}>
                Desde
              </label>
              <input
                className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
                id={`${ids}-desde`}
                type="number"
                inputMode="numeric"
                placeholder={range ? String(range.from) : undefined}
                value={draft.yearFrom ?? ''}
                onChange={(event) => setDraft({ ...draft, yearFrom: year(event.target.value) })}
              />
            </div>
            <div className={cx('flex min-w-0 flex-col gap-2', 'flex-1')}>
              <label className="text-sm font-semibold text-heading" htmlFor={`${ids}-hasta`}>
                Hasta
              </label>
              <input
                className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
                id={`${ids}-hasta`}
                type="number"
                inputMode="numeric"
                placeholder={range ? String(range.to) : undefined}
                value={draft.yearTo ?? ''}
                onChange={(event) => setDraft({ ...draft, yearTo: year(event.target.value) })}
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm font-semibold text-heading" id={`${ids}-estado`}>
              Conservación
            </span>
            <Dropdown
              labelledBy={`${ids}-estado`}
              value={draft.grade ?? ''}
              onChange={(value) => setDraft({ ...draft, grade: value || null })}
              options={gradeOptions}
            />
          </div>

          <div className="mt-1 flex flex-col items-center gap-3">
            <button type="submit" className={cx('inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]', 'w-full')}>
              Aplicar filtros
            </button>
            <button type="button" className="inline-flex items-center gap-1.5 text-left text-[15px] font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[3px] transition-colors hover:text-primary-800 hover:decoration-current" onClick={() => onApply(NO_FILTERS)}>
              Limpiar filtros
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
