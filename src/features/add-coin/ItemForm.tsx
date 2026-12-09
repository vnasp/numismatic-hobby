import { useState, type FormEvent } from 'react'
import { GRADES, gradeLabel, type GradeCode } from '../../lib/grades'
import { Dropdown } from '../shell/Dropdown'
import { cx } from '../../lib/cx'

export interface ItemFormValues {
  grade: GradeCode | null
  conditionNotes: string
  location: string
  notes: string
}

interface Props {
  onSubmit: (values: ItemFormValues) => void
  isSaving: boolean
  /**
   * Valores con los que arrancar. Hacen falta al volver desde el paso de
   * confirmación: sin ellos, el formulario se remonta vacío y se pierde todo
   * lo que la usuaria ya había escrito.
   */
  initialValues?: ItemFormValues
  submitLabel?: string
  pendingLabel?: string
}

export function ItemForm({
  onSubmit,
  isSaving,
  initialValues,
  submitLabel = 'Guardar moneda',
  pendingLabel = 'Guardando…',
}: Props) {
  const [grade, setGrade] = useState<GradeCode | ''>(initialValues?.grade ?? '')
  const [conditionNotes, setConditionNotes] = useState(initialValues?.conditionNotes ?? '')
  const [location, setLocation] = useState(initialValues?.location ?? '')
  const [notes, setNotes] = useState(initialValues?.notes ?? '')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit({
      grade: grade === '' ? null : grade,
      conditionNotes,
      location,
      notes,
    })
  }

  return (
    <form className={cx('flex flex-col gap-4', 'rounded-card border border-border bg-surface p-4 shadow-card md:p-6')} onSubmit={handleSubmit}>
      <div className="flex min-w-0 flex-col gap-2">
        <label className="text-sm font-semibold text-heading" htmlFor="grade">
          Estado de conservación
        </label>
        <Dropdown
          id="grade"
          value={grade}
          onChange={(value) => setGrade(value as GradeCode | '')}
          options={[
            { value: '', label: 'Sin especificar' },
            ...GRADES.map((g) => ({ value: g.code, label: gradeLabel(g.code) })),
          ]}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label className="text-sm font-semibold text-heading" htmlFor="conditionNotes">
          Observaciones sobre la conservación
        </label>
        <input
          className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
          id="conditionNotes"
          value={conditionNotes}
          onChange={(e) => setConditionNotes(e.target.value)}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label className="text-sm font-semibold text-heading" htmlFor="location">
          Ubicación física
        </label>
        <input
          className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Álbum, cajón, cápsula…"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <label className="text-sm font-semibold text-heading" htmlFor="notes">
          Notas
        </label>
        <textarea
          className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-24 resize-y"
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button type="submit" className={cx('inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]', 'w-full')} disabled={isSaving}>
        {isSaving ? pendingLabel : submitLabel}
      </button>
    </form>
  )
}
