import { cx } from '../../ui/classes'

const STEPS = ['Buscar', 'Detalles', 'Confirmar'] as const

export type StepIndex = 0 | 1 | 2

interface Props {
  current: StepIndex
}

/**
 * Indicador de avance. No es navegable a propósito: volver atrás se hace con
 * la flecha de la barra superior, que es un único camino y evita dejar el
 * flujo en un estado imposible (por ejemplo, el paso 3 sin moneda elegida).
 */
export function Stepper({ current }: Props) {
  return (
    <ol className="mb-2 flex pt-2" aria-label="Progreso">
      {STEPS.map((label, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <li
            key={label}
            className={cx(
              'relative flex flex-1 flex-col items-center gap-2',
              // La línea que une un paso con el siguiente, a la altura del círculo.
              i < STEPS.length - 1 &&
                'after:absolute after:top-3.75 after:left-[calc(50%+22px)] after:h-0.5 after:w-[calc(100%-44px)] after:rounded-pill after:transition-colors',
              i < STEPS.length - 1 && (state === 'done' ? 'after:bg-primary-500' : 'after:bg-border'),
            )}
            aria-current={i === current ? 'step' : undefined}
          >
            <span
              className={cx(
                'grid size-8 place-items-center rounded-full border-2 text-sm font-bold transition',
                state === 'current' && 'border-transparent bg-primary-600 text-white shadow-elevated ring-4 ring-primary-100',
                state === 'done' && 'border-primary-500 bg-primary-50 text-primary-700',
                state === 'todo' && 'border-border bg-surface text-muted',
              )}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span
              className={cx(
                'text-[13px]',
                state === 'current' ? 'font-semibold text-primary-700' : state === 'done' ? 'text-body' : 'text-muted',
              )}
            >
              {label}
              <span className="sr-only">
                {state === 'done'
                  ? ' (completado)'
                  : state === 'current'
                    ? ' (paso actual)'
                    : ' (pendiente)'}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
