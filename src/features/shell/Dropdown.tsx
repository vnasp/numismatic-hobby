import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cx } from '../../lib/cx'
import { ChevronDownIcon } from './icons'

export interface DropdownOption {
  value: string
  label: string
  /** Texto secundario al costado, como el recuento de un país. */
  hint?: string
}

interface Props {
  options: DropdownOption[]
  value: string
  onChange: (value: string) => void
  /** Se usa cuando no hay un <label> asociado por id. */
  ariaLabel?: string
  /** Id del <label> que lo describe, para el patrón con etiqueta visible. */
  labelledBy?: string
  id?: string
  className?: string
  /**
   * `field` va dentro de un formulario, con el mismo aspecto que un campo de
   * texto; `pill` va en las barras de filtros y de orden, en píldora;
   * `toolbar` es un control de la barra de la colección, junto a Filtros.
   */
  variant?: 'field' | 'pill' | 'toolbar'
  /** Ícono delante del texto del disparador. */
  icon?: ReactNode
  /**
   * Texto fijo del disparador en vez de la opción elegida ("Ordenar por").
   * La elegida se sigue marcando en la lista; quien lo use debe nombrarla en
   * `ariaLabel` para que el lector de pantalla la anuncie.
   */
  triggerLabel?: string
  /** Qué mostrar si el valor no corresponde a ninguna opción. */
  placeholder?: string
}

/**
 * Menú desplegable propio, en reemplazo de `<select>`.
 *
 * El `<select>` nativo abre la rueda del sistema en móvil y no admite estilos
 * en su lista, así que las opciones se veían fuera del diseño. Este componente
 * sigue el patrón ARIA de listbox: el disparador anuncia estado y opción
 * elegida, y la lista se recorre con las flechas sin sacar el foco del botón.
 *
 * Teclado: ↑/↓ mueven, Home/Fin van a los extremos, Enter y Espacio eligen,
 * Escape cierra, Tab cierra y sigue de largo.
 */
export function Dropdown({
  options,
  value,
  onChange,
  ariaLabel,
  labelledBy,
  id,
  className,
  variant = 'field',
  placeholder = 'Selecciona',
  icon,
  triggerLabel,
}: Props) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listId = `${triggerId}-lista`

  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex === -1 ? null : options[selectedIndex]

  useEffect(() => {
    if (!open) return

    function handleOutside(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  function openList() {
    // Se abre sobre la opción vigente: es de donde se parte para moverse.
    setActive(selectedIndex === -1 ? 0 : selectedIndex)
    setOpen(true)
  }

  function choose(index: number) {
    const option = options[index]
    if (option) onChange(option.value)
    setOpen(false)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'Tab') {
      setOpen(false)
      return
    }

    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openList()
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((current) => Math.min(current + 1, options.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((current) => Math.max(current - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(active)
        break
    }
  }

  return (
    <div className={cx('relative', className)} ref={root}>
      <button
        type="button"
        id={triggerId}
        className={cx(
          'flex min-h-11 w-full items-center justify-between gap-2 border bg-surface px-3 py-2 text-left text-base leading-snug text-heading transition hover:border-primary-300 aria-expanded:border-primary-500 aria-expanded:ring-4 aria-expanded:ring-primary-500/15 focus-visible:outline-none focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-500/15',
          variant === 'pill' && 'rounded-pill border-border pl-4 text-[15px] font-medium shadow-card',
          variant === 'field' && 'rounded-control border-border',
          variant === 'toolbar' &&
            'rounded-control border-border px-4 text-[15px] font-semibold shadow-card',
        )}
        role="combobox"
        aria-controls={listId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ? `${labelledBy} ${triggerId}` : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0 text-heading">{icon}</span>}
          <span className="min-w-0 truncate">{triggerLabel ?? selected?.label ?? placeholder}</span>
        </span>
        <span
          className={cx('shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')}
        >
          <ChevronDownIcon size={16} />
        </span>
      </button>

      {open && (
        <ul
          className={cx(
            'absolute z-20 max-h-70 overflow-y-auto overscroll-contain rounded-control border border-border bg-surface p-1.5 shadow-dropdown animate-pop',
            // Se ancla al borde derecho y crece hacia la izquierda: el
            // disparador puede ser angosto (el filtro de país lo es) y los
            // nombres largos no deben cortarse ni salirse de la pantalla.
            'top-[calc(100%+6px)] right-0 w-max min-w-full max-w-[min(340px,78vw)] origin-top-right',
          )}
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option.value === value}
              data-active={index === active || undefined}
              className={cx(
                'cursor-pointer rounded-lg px-3 py-2 text-[15px] text-body transition-colors',
                'flex items-center justify-between gap-3',
                index === active && 'bg-secondary-50 text-heading',
                option.value === value && 'font-semibold text-primary-700',
              )}
              // mousedown y no click: el blur del botón cerraría la lista antes
              // de que el clic llegara a la opción.
              onMouseDown={(event) => {
                event.preventDefault()
                choose(index)
              }}
              onMouseEnter={() => setActive(index)}
            >
              <span>{option.label}</span>
              {option.hint && (
                <span className="font-mono text-[13px] font-normal text-muted">{option.hint}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
