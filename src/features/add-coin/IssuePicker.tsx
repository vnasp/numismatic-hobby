import type { NumistaIssue } from '../../../shared/numista/types'
import { issueLabel } from './typeFacts'
import { IssueHelp } from './IssueHelp'

/* La emisión elegida se marca con el turquesa del tema. */
const issueRow =
  'flex cursor-pointer items-start gap-3 rounded-control border border-border bg-surface p-3 text-sm leading-snug transition-colors hover:border-secondary-300 hover:bg-secondary-50/50 has-checked:border-primary-300 has-checked:bg-primary-50 [&>input]:mt-0.5 [&>input]:size-4.5 [&>input]:shrink-0 [&>input]:accent-primary-600'

interface Props {
  issues: NumistaIssue[]
  selectedId: number | null
  onSelect: (issueId: number | null) => void
}

export function IssuePicker({ issues, selectedId, onSelect }: Props) {
  return (
    <fieldset className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2">
        {/* Más chico que un h2: comparte renglón con "¿Cómo saberlo?" y más
            grande se partía en tres líneas dentro de una tarjeta de móvil. */}
        <legend className="font-display text-[17px] leading-snug font-bold text-heading">
          Selecciona la emisión de tu ejemplar
        </legend>
        <IssueHelp />
      </div>

      <ul className="mt-4 flex max-h-85 flex-col gap-2 overflow-y-auto overscroll-contain">
        {issues.map((issue) => (
          <li key={issue.id}>
            <label className={issueRow}>
              <input
                type="radio"
                name="issue"
                checked={selectedId === issue.id}
                onChange={() => onSelect(issue.id)}
              />
              <span>{issueLabel(issue)}</span>
            </label>
          </li>
        ))}
        <li>
          <label className={issueRow}>
            <input
              type="radio"
              name="issue"
              checked={selectedId === null}
              onChange={() => onSelect(null)}
            />
            <span>No estoy segura de la emisión</span>
          </label>
        </li>
      </ul>
    </fieldset>
  )
}
