import type { NumistaSearchResultType } from '../../../shared/numista/types'
import { numistaTypeUrl } from '../../../shared/numista/urls'
import { EmptyState } from '../shell/EmptyState'

interface Props {
  types: NumistaSearchResultType[]
  onSelect: (type: NumistaSearchResultType) => void
  /** Dónde se buscó, para que el vacío diga en qué catálogo no hay nada. */
  searchedIn?: string
}

function yearRange(type: NumistaSearchResultType): string | null {
  if (!type.min_year) return null
  const end = type.max_year && type.max_year !== type.min_year ? `–${type.max_year}` : ''
  return `${type.min_year}${end}`
}

export function TypeResultList({ types, onSelect, searchedIn = 'ni en KM ni en Y#' }: Props) {
  if (types.length === 0) {
    return (
      <EmptyState title="Sin resultados">
        No se encontraron monedas con ese número, {searchedIn}.
      </EmptyState>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {types.map((type) => {
        // El anverso suele repetir el mismo busto en toda una serie, así que
        // no distingue una moneda de otra: se muestra el reverso y sólo se cae
        // al anverso cuando Numista no tiene foto de ese lado.
        const thumbnail = type.reverse_thumbnail ?? type.obverse_thumbnail
        const years = yearRange(type)

        return (
          <li
            className="flex items-stretch overflow-hidden rounded-control border border-border bg-surface shadow-card transition hover:border-primary-300 hover:shadow-elevated"
            key={type.id}
          >
            <button type="button" className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left transition-colors hover:bg-primary-50/60" onClick={() => onSelect(type)}>
              {thumbnail && (
                <img
                  className="size-14 shrink-0 rounded-full bg-coin-sky object-contain"
                  src={thumbnail}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                />
              )}
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-semibold text-heading">{type.title}</span>
                {type.issuer?.name && <span className="text-[13px] text-muted">{type.issuer.name}</span>}
                {years && <span className="font-mono text-[13px] text-muted">{years}</span>}
              </span>
            </button>
            {/* Va fuera del botón a propósito: anidar un enlace dentro de un
                botón es HTML inválido y rompe la navegación por teclado. */}
            <a
              className="flex shrink-0 items-center border-l border-border px-3 text-[13px] font-semibold whitespace-nowrap text-muted transition-colors hover:bg-primary-50/60 hover:text-primary-700"
              href={numistaTypeUrl(type)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ver ${type.title} en Numista`}
            >
              Numista ↗
            </a>
          </li>
        )
      })}
    </ul>
  )
}
