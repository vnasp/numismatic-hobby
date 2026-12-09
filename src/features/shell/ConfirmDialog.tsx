import { useEffect, useId, useRef } from 'react'
import { cx } from '../../lib/cx'

interface Props {
  title: string
  description?: string
  confirmLabel: string
  cancelLabel?: string
  isWorking?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Diálogo de confirmación para acciones que no se pueden deshacer.
 *
 * El foco arranca en "Cancelar" y no en el botón que destruye: si alguien
 * llega con el teclado y pulsa Enter por inercia, no borra nada. Escape y el
 * clic en el fondo cancelan.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  isWorking = false,
  onConfirm,
  onCancel,
}: Props) {
  const titleId = useId()
  const descriptionId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-secondary-900/45 p-4 backdrop-blur-sm" onMouseDown={onCancel}>
      <div
        className={cx('w-full rounded-modal border border-border bg-surface shadow-modal animate-pop p-6', 'max-w-95')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        // El clic dentro no debe cerrar: el fondo es quien cancela.
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="text-xl" id={titleId}>
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-[15px] text-muted" id={descriptionId}>
            {description}
          </p>
        )}

        <div className={cx('flex items-center justify-end gap-2', 'mt-6')}>
          <button type="button" className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-transparent text-muted hover:enabled:bg-secondary-50 hover:enabled:text-heading" ref={cancelRef} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-red-600 text-white hover:enabled:bg-red-700 active:enabled:scale-[0.98]"
            onClick={onConfirm}
            disabled={isWorking}
          >
            {isWorking ? 'Eliminando…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
