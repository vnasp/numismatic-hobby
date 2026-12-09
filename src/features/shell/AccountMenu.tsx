import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/AuthProvider'
import { PersonIcon } from './icons'
import { cx } from '../../lib/cx'

export function AccountMenu() {
  const { signOut } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const container = useRef<HTMLDivElement>(null)

  // Un clic fuera cierra el menú. Sin esto queda abierto mientras se navega
  // la página, tapando la primera fila de la grilla.
  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (!container.current?.contains(event.target as Node)) setIsOpen(false)
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="relative shrink-0" ref={container}>
      <button
        type="button"
        className="grid size-11 place-items-center rounded-full border border-white/70 bg-surface/80 text-heading shadow-card backdrop-blur transition-colors hover:border-primary-300 hover:text-primary-700"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Tu cuenta"
        onClick={() => setIsOpen((open) => !open)}
      >
        <PersonIcon size={20} />
      </button>

      {isOpen && (
        <div className={cx('absolute z-20 max-h-70 overflow-y-auto overscroll-contain rounded-control border border-border bg-surface p-1.5 shadow-dropdown animate-pop', 'top-[calc(100%+8px)] right-0 min-w-45')} role="menu">
          <button
            type="button"
            role="menuitem"
            className={cx('cursor-pointer rounded-lg px-3 py-2 text-[15px] text-body transition-colors', 'w-full text-left whitespace-nowrap hover:bg-secondary-50 hover:text-heading')}
            onClick={() => signOut()}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
