import type { NumistaIssue, NumistaType } from '../../../shared/numista/types'
import { gradeLabel } from '../../lib/grades'
import { TypeSummary } from './TypeSummary'
import { issueLabel } from './typeFacts'
import type { ItemFormValues } from './ItemForm'
import { cx } from '../../lib/cx'

interface Props {
  type: NumistaType
  issue: NumistaIssue | null
  values: ItemFormValues
  isSaving: boolean
  onSave: () => void
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-border pb-3 last:border-b-0 last:pb-0">
      <dt className="text-[13px] font-semibold tracking-wider text-muted uppercase">{label}</dt>
      {/* El valor se alinea a la derecha salvo que sea largo, donde envuelve. */}
      <dd className="min-w-0 flex-1 text-right font-medium text-heading">{value}</dd>
    </div>
  )
}

/**
 * Última revisión antes de escribir en la colección. Sólo se listan los datos
 * que la usuaria completó: repetir "sin especificar" cuatro veces convierte el
 * resumen en ruido y esconde lo que sí llenó.
 */
export function ConfirmStep({ type, issue, values, isSaving, onSave }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2">
        <h2>Confirma lo que vas a guardar</h2>
      </div>

      <div className="rounded-card border border-border bg-surface p-4 shadow-card md:p-6">
        <TypeSummary type={type} />
      </div>

      <div className="rounded-card border border-border bg-surface p-4 shadow-card md:p-6">
        <dl className="flex flex-col gap-3">
          <Row
            label="Emisión"
            value={issue ? issueLabel(issue) : 'Sin determinar'}
          />
          {values.grade && <Row label="Conservación" value={gradeLabel(values.grade)} />}
          {values.conditionNotes && (
            <Row label="Observaciones" value={values.conditionNotes} />
          )}
          {values.location && <Row label="Ubicación" value={values.location} />}
          {values.notes && <Row label="Notas" value={values.notes} />}
        </dl>
      </div>

      <button
        type="button"
        className={cx('inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]', 'w-full')}
        onClick={onSave}
        disabled={isSaving}
      >
        {isSaving ? 'Guardando…' : 'Guardar moneda'}
      </button>
    </>
  )
}
