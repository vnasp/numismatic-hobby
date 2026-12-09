import { useId, useState } from 'react'
import { InfoIcon } from '../shell/icons'
import { cx } from '../../lib/cx'

/**
 * Ayuda para identificar la emisión. Va plegada porque sólo hace falta la
 * primera vez: quien ya sabe leer el año y la ceca no necesita el texto
 * ocupando media pantalla en cada moneda que agrega.
 */
export function IssueHelp() {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()

  return (
    <>
      <button
        type="button"
        className={cx('inline-flex items-center gap-1.5 text-left text-[15px] font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[3px] transition-colors hover:text-primary-800 hover:decoration-current', "shrink-0 text-sm")}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        ¿Cómo saberlo?
        <InfoIcon size={16} />
      </button>

      {isOpen && (
        <div
          className="mt-3 flex flex-col gap-2 rounded-control border border-primary-200 bg-primary-50 p-3 text-sm leading-relaxed text-body animate-fade-up [&_code]:rounded-md [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-px [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-heading [&_strong]:text-heading"
          id={panelId}
        >
          <p>
            El <strong>año</strong> está acuñado en la propia moneda, casi siempre
            bajo el motivo del reverso.
          </p>
          <p>
            La <strong>ceca</strong> es una o dos letras pequeñas junto al año o al
            borde: <code>So</code> es Santiago de Chile.
          </p>
          <p>
            Si tu moneda no coincide con ninguna de las opciones, o la letra no se
            alcanza a leer, elige <strong>No estoy segura de la emisión</strong>. Se
            puede corregir después.
          </p>
        </div>
      )}
    </>
  )
}
