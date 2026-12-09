import { useEffect, useId, useRef } from 'react'
import { button, cx, dialog, dialogActions, dialogBackdrop } from '../../ui/classes'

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
    <div className={dialogBackdrop} onMouseDown={onCancel}>
      <div
        className={cx(dialog, 'max-w-95')}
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

        <div className={cx(dialogActions, 'mt-6')}>
          <button type="button" className={button.ghost} ref={cancelRef} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={button.danger}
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
