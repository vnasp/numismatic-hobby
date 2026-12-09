import { useState } from 'react'
import { gradeName, gradeShort } from '../../lib/grades'
import { formatReference } from '../../../shared/numista/references'
import { TrashIcon } from '../shell/icons'
import { badge, badgeKm, cx } from '../../ui/classes'
import type { CollectionEntry } from './useCollection'
import type { CoinLayout } from './CoinGrid'

interface Props {
  entry: CollectionEntry
  onToggleFavorite?: (entry: CollectionEntry) => void
  /** Pide eliminar: la confirmación la hace quien recibe el aviso. */
  onDelete?: (entry: CollectionEntry) => void
  /** Abre la ficha con el material, el diámetro y la valoración. */
  onOpen?: (entry: CollectionEntry) => void
  /** En lista la ficha es una fila baja; en grilla, una tarjeta alta. */
  layout?: CoinLayout
}

export function CoinCard({ entry, onToggleFavorite, onDelete, onOpen, layout = 'grid' }: Props) {
  // Una URL de Numista puede expirar o fallar en el momento: se oculta la
  // imagen en vez de dejar el ícono roto en la grilla de 200+ monedas.
  const [imgFailed, setImgFailed] = useState(false)
  const [backFailed, setBackFailed] = useState(false)
  // En el celular no hay puntero que pase por encima, así que la moneda se da
  // vuelta tocándola. En escritorio el hover sigue funcionando igual.
  const [flipped, setFlipped] = useState(false)

  const hasImage = Boolean(entry.thumbnail) && !imgFailed
  const hasBack = hasImage && Boolean(entry.thumbnailBack) && !backFailed
  // Emisor y año en una sola línea: son dos datos cortos que se leen juntos
  // y separarlos gastaba dos renglones de una ficha muy angosta.
  const origin = [entry.issuerName, entry.issueYear].filter(Boolean).join(' · ')

  const isList = layout === 'list'

  return (
    <article
      className={cx(
        'group relative flex flex-1 overflow-hidden rounded-card border border-border bg-surface shadow-card transition duration-300 ease-smooth hover:border-primary-200 hover:shadow-elevated',
        isList ? 'flex-row items-center' : 'flex-col hover:-translate-y-1',
      )}
    >
      <div
        className={cx(
          'grid aspect-square shrink-0 place-items-center',
          tintOf(entry.id),
          isList ? 'm-2 w-19 rounded-control p-1.5' : 'relative p-5 md:p-6',
        )}
      >
        {hasImage ? (
          <Flipper entry={entry} enabled={hasBack} onFlip={() => setFlipped((v) => !v)}>
            {/* El disco es quien recorta, no la imagen: así la máscara
                circular queda fija. El `aspect-ratio` impide que una miniatura
                vertical u horizontal salga como elipse. */}
            <span
              data-disc
              data-flipped={flipped || undefined}
              className="relative block aspect-square w-full overflow-hidden rounded-full shadow-[0_10px_22px_-10px_rgb(17_46_70/55%)] ring-1 ring-secondary-900/5 transition-transform duration-500 ease-spring group-hover:scale-[1.04]"
            >
              <img
                className="size-full object-cover"
                src={entry.thumbnail!}
                alt=""
                width={120}
                height={120}
                loading="lazy"
                onError={() => setImgFailed(true)}
              />
              {/* La otra cara se apila encima y aparece al pasar el puntero,
                  al enfocar la ficha con el teclado o al tocar la moneda.
                  Es decorativa: el dato que identifica la moneda ya
                  está en el título. */}
              {hasBack && (
                <img
                  data-face="back"
                  className={cx(
                    'absolute inset-0 size-full object-cover transition-opacity duration-300',
                    flipped
                      ? 'opacity-100'
                      : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100',
                  )}
                  src={entry.thumbnailBack!}
                  alt=""
                  width={120}
                  height={120}
                  loading="lazy"
                  onError={() => setBackFailed(true)}
                />
              )}
            </span>
          </Flipper>
        ) : (
          // Sin foto se conserva el hueco circular para que la grilla no se
          // desarme: todas las fichas mantienen la misma altura.
          <span
            className="aspect-square w-full rounded-full border-2 border-dashed border-secondary-300/70"
            aria-hidden="true"
          />
        )}

        {onToggleFavorite && (
          <button
            type="button"
            className={cx(
              // 44px aunque el ícono sea de 20: es un objetivo táctil.
              'absolute grid size-11 place-items-center rounded-full text-muted transition-colors hover:text-favorite aria-pressed:text-favorite',
              isList ? 'top-1/2 right-1 -translate-y-1/2' : 'top-1 right-1',
            )}
            aria-pressed={entry.isFavorite}
            aria-label={
              entry.isFavorite
                ? `Quitar ${entry.title} de favoritas`
                : `Marcar ${entry.title} como favorita`
            }
            onClick={() => onToggleFavorite(entry)}
          >
            <HeartIcon filled={entry.isFavorite} />
          </button>
        )}

        {/* Eliminar: en la esquina opuesta al favorito y apagado, porque es
            la acción que casi nunca se usa. En la lista va junto al corazón,
            al extremo derecho, para no tapar una moneda que ya es chica. */}
        {onDelete && (
          <button
            type="button"
            className={cx(
              'absolute grid size-11 place-items-center rounded-full text-placeholder transition-colors hover:text-red-600',
              isList ? 'top-1/2 right-12 -translate-y-1/2' : 'top-1 left-1',
            )}
            aria-label={`Eliminar ${entry.title} de mi colección`}
            onClick={() => onDelete(entry)}
          >
            <TrashIcon size={18} />
          </button>
        )}
      </div>

      <div className={cx('flex min-w-0 flex-1 flex-col gap-1', isList ? 'py-2 pr-24 pl-2' : 'p-3.5 pt-3')}>
        <h3
          className={cx(
            'leading-snug',
            // A dos líneas como máximo: las fichas de la grilla quedan parejas.
            isList ? 'text-base' : 'line-clamp-2 text-[15px]',
          )}
        >
          {onOpen ? (
            // La ficha se abre desde el título: el clic sobre la moneda ya
            // está tomado para darla vuelta.
            <button
              type="button"
              className="text-left transition-colors hover:text-primary-700"
              onClick={() => onOpen(entry)}
            >
              {entry.title}
            </button>
          ) : (
            entry.title
          )}
        </h3>
        {origin && <p className="text-[13px] text-muted">{origin}</p>}

        {(entry.reference || entry.grade) && (
          <p className={cx('flex flex-wrap gap-1.5', isList ? 'pt-1' : 'mt-auto pt-2.5')}>
            {entry.reference && <span className={badgeKm}>{formatReference(entry.reference)}</span>}
            {entry.grade && (
              <span className={badge}>
                {gradeShort(entry.grade)}
                {/* La sigla basta en pantalla; el nombre completo queda para
                    quien navega con lector de pantalla. */}
                <span className="sr-only">{gradeName(entry.grade)}</span>
              </span>
            )}
          </p>
        )}
      </div>
    </article>
  )
}

/**
 * Los fondos pastel del tema, uno por moneda. Sale del id y no de la
 * posición en la grilla, para que cada moneda conserve su color al filtrar
 * u ordenar.
 */
const TINTS = [
  'bg-coin-sky',
  'bg-coin-sand',
  'bg-coin-mint',
  'bg-coin-lavender',
  'bg-coin-peach',
  'bg-coin-ocean',
] as const

function tintOf(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return TINTS[Math.abs(hash) % TINTS.length]
}

/**
 * Envuelve la moneda en un botón cuando hay una segunda cara que mostrar, y
 * la deja tal cual cuando Numista sólo tiene una foto: un botón que no hace
 * nada confunde, sobre todo con lector de pantalla.
 */
function Flipper({
  entry,
  enabled,
  onFlip,
  children,
}: {
  entry: CollectionEntry
  enabled: boolean
  onFlip: () => void
  children: React.ReactNode
}) {
  if (!enabled) return <>{children}</>

  return (
    <button
      type="button"
      className="block w-full rounded-full"
      aria-label={`Ver la otra cara de ${entry.title}`}
      onClick={onFlip}
    >
      {children}
    </button>
  )
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M12 20.3 3.9 12.2a5.1 5.1 0 0 1 7.2-7.2l.9.9.9-.9a5.1 5.1 0 0 1 7.2 7.2z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}
