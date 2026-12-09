import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { normalizeForSearch } from '../../../shared/numista/normalize'
import type { IssuerOption } from '../../lib/numista/proxyClient'
import { cx } from '../../lib/cx'

interface Props {
  issuers: IssuerOption[]
  value: string
  onChange: (issuerCode: string) => void
}

const ALL = { issuer_code: '', issuer_name: 'Todos los emisores' }

/**
 * Selector de país con búsqueda escrita en el propio campo.
 *
 * Antes era un botón que abría un panel con un buscador adentro: había que
 * desplegar y recién entonces escribir. Aquí el campo visible *es* el
 * buscador, así que escribir el país es un solo gesto.
 *
 * Sigue el patrón combobox de ARIA: el input anuncia `aria-expanded` y la
 * opción activa con `aria-activedescendant`, de modo que se puede recorrer la
 * lista con las flechas sin mover el foco fuera del campo.
 */
export function IssuerCombobox({ issuers, value, onChange }: Props) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const container = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const optionId = (i: number) => `${listboxId}-opt-${i}`

  const selected = issuers.find((item) => item.issuer_code === value) ?? null

  const options = useMemo(() => {
    const needle = normalizeForSearch(query)
    // Sin texto escrito se ofrece la lista entera, encabezada por la opción
    // de no filtrar por país.
    if (!needle) return [ALL, ...issuers]
    return issuers.filter((item) => normalizeForSearch(item.issuer_name).includes(needle))
  }, [query, issuers])

  // Un clic fuera cierra la lista y descarta lo tecleado a medias, para que el
  // campo no quede mostrando un texto que no corresponde a la selección.
  useEffect(() => {
    if (!isOpen) return
    function handlePointerDown(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  })

  function close() {
    setIsOpen(false)
    setQuery('')
    setActiveIndex(0)
  }

  function choose(option: { issuer_code: string }) {
    onChange(option.issuer_code)
    close()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      close()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) {
        setIsOpen(true)
        return
      }
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((i) => (i + step + options.length) % options.length)
      return
    }
    if (event.key === 'Enter' && isOpen) {
      // Evita que elegir un país envíe el formulario de búsqueda.
      event.preventDefault()
      const option = options[activeIndex]
      if (option) choose(option)
    }
  }

  return (
    <div ref={container}>
      <input
        id="issuer"
        className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
        type="text"
        role="combobox"
        autoComplete="off"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
        placeholder="Todos los emisores"
        // Mientras se escribe manda lo tecleado; en reposo, el país elegido.
        value={isOpen ? query : (selected?.issuer_name ?? '')}
        onChange={(e) => {
          setQuery(e.target.value)
          setActiveIndex(0)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
      />

      {isOpen && (
        <ul
          className={cx('absolute z-20 max-h-70 overflow-y-auto overscroll-contain rounded-control border border-border bg-surface p-1.5 shadow-dropdown animate-pop', 'inset-x-0 top-[calc(100%+6px)]')}
          role="listbox"
          aria-label="Emisores"
          id={listboxId}
        >
          {options.map((item, i) => (
            <li
              key={item.issuer_code || 'todos'}
              id={optionId(i)}
              role="option"
              aria-selected={item.issuer_code === value}
              // La opción bajo el cursor y la recorrida con las flechas se ven
              // igual: son lo mismo para quien mira.
              className={cx(
                'cursor-pointer rounded-lg px-3 py-2 text-[15px] text-body transition-colors',
                'hover:bg-secondary-50 hover:text-heading',
                i === activeIndex && 'bg-secondary-50 text-heading',
                item.issuer_code === value && 'font-semibold text-primary-700',
              )}
              // `mousedown` y no `click`: el clic llega después del blur, que
              // ya habría cerrado la lista y cancelado la selección.
              onMouseDown={(e) => {
                e.preventDefault()
                choose(item)
              }}
            >
              {item.issuer_name}
            </li>
          ))}
          {options.length === 0 && (
            <li className="p-3 text-sm text-muted">No se encontraron emisores.</li>
          )}
        </ul>
      )}
    </div>
  )
}
