import { SearchIcon } from '../shell/icons'
import { cx, pill, pillOff, pillOn } from '../../ui/classes'

interface ContinentFilterProps {
  continents: { label: string; count: number }[]
  selected: string | null
  onChange: (continent: string | null) => void
}

/**
 * Continentes: fila de opciones que se desliza en horizontal si no cabe, en
 * vez de partirse en varias líneas que empujarían la grilla hacia abajo. En
 * el teléfono la fila llega hasta el borde de la pantalla, para que se note
 * que sigue.
 */
export function ContinentFilter({ continents, selected, onChange }: ContinentFilterProps) {
  const options = [{ label: 'Todos', count: null, value: null }, ...continents.map((c) => ({ ...c, value: c.label }))]

  return (
    <div
      className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pt-1 pb-2 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
      role="group"
      aria-label="Filtrar por continente"
    >
      {options.map((option) => {
        const isOn = selected === option.value
        return (
          <button
            key={option.label}
            type="button"
            className={cx(pill, isOn ? pillOn : pillOff)}
            aria-pressed={isOn}
            onClick={() => onChange(option.value === null || isOn ? null : option.value)}
          >
            {option.label}
            {option.count !== null && (
              <>
                {' '}
                <span className={cx('text-xs font-medium', isOn ? 'text-white/75' : 'text-muted')}>
                  {option.count}
                </span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
}

export function SearchBox({ value, onChange, placeholder, label }: SearchBoxProps) {
  return (
    <div className="relative min-w-0 flex-1">
      {/* El ícono no debe robarle el clic al campo que decora. */}
      <span className="pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 text-muted">
        <SearchIcon size={18} />
      </span>
      <input
        className="min-h-11 w-full rounded-pill border border-border bg-surface py-2 pr-3 pl-10.5 text-base text-heading shadow-card transition placeholder:text-placeholder hover:border-primary-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15 focus:outline-none"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
    </div>
  )
}
