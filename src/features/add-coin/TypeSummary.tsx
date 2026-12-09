import type { NumistaType } from '../../../shared/numista/types'
import { formatReference, preferredReference } from '../../../shared/numista/references'
import { typeFacts, typeYears } from './typeFacts'

interface Props {
  type: NumistaType
}

/**
 * Ficha de la moneda elegida del catálogo.
 *
 * Los datos físicos (composición, diámetro, peso) sólo existen en
 * `GET /types/{id}`, no en el listado de búsqueda, así que este resumen se
 * muestra una vez cargado el tipo. Pedirlos para cada resultado gastaría una
 * llamada de cuota por moneda listada.
 */
export function TypeSummary({ type }: Props) {
  const thumbnail = type.reverse?.thumbnail ?? type.obverse?.thumbnail
  const reference = preferredReference(type.references)
  const years = typeYears(type)
  const facts = typeFacts(type)

  return (
    <article className="flex items-start gap-4">
      {thumbnail && (
        <span className="size-19 shrink-0 overflow-hidden rounded-full bg-coin-sky shadow-[0_8px_18px_-8px_rgb(17_46_70/50%)]">
          <img className="size-full object-cover" src={thumbnail} alt="" width={72} height={72} />
        </span>
      )}
      <div className="min-w-0">
        <h3 className="mb-1 text-[19px]">{type.title}</h3>
        {type.issuer?.name && <p className="text-sm leading-normal text-muted">{type.issuer.name}</p>}
        {reference && <p className="text-sm leading-normal text-muted">{formatReference(reference)}</p>}
        {years && <p className="text-sm leading-normal text-muted">{years}</p>}

        {facts.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {facts.map((fact) => (
              <li
                key={fact}
                className="rounded-pill bg-secondary-50 px-2.5 py-0.5 text-xs whitespace-nowrap text-secondary-700 ring-1 ring-secondary-300/40 ring-inset"
              >
                {fact}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
