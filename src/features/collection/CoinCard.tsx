import { useState } from 'react'
import { gradeName, gradeShort } from '../../lib/grades'
import { formatReference } from '../../../shared/numista/references'
import { SearchIcon, TrashIcon } from '../shell/icons'
import { cx } from '../../lib/cx'
import type { CollectionEntry } from './useCollection'
import type { CoinLayout } from './CoinGrid'
import { tintOf } from './coinTint'
import { IssuerFlag } from './IssuerFlag'

interface Props {
  entry: CollectionEntry
  onToggleFavorite?: (entry: CollectionEntry) => void
  /** Pide eliminar: la confirmación la hace quien recibe el aviso. */
  onDelete?: (entry: CollectionEntry) => void
  /** Abre la ficha con el material, el diámetro y la valoración. */
  onOpen?: (entry: CollectionEntry) => void
  /** En lista la ficha es una fila baja; en grilla, una tarjeta alta. */
  layout?: CoinLayout
  /** Sin bandera cuando la ficha ya va bajo el encabezado de su país. */
  showFlag?: boolean
}

export function CoinCard({
  entry,
  onToggleFavorite,
  onDelete,
  onOpen,
  layout = 'grid',
  showFlag = true,
}: Props) {
  // Una URL de Numista puede expirar o fallar en el momento: se oculta la
  // imagen en vez de dejar el ícono roto en la grilla de 200+ monedas.
  const [imgFailed, setImgFailed] = useState(false)
  const [backFailed, setBackFailed] = useState(false)
  // En el celular no hay puntero que pase por encima, así que la moneda se da
  // vuelta tocándola. En escritorio el hover sigue funcionando igual.
  const [flipped, setFlipped] = useState(false)

  const hasImage = Boolean(entry.thumbnail) && !imgFailed
  const hasBack = hasImage && Boolean(entry.thumbnailBack) && !backFailed

  const isList = layout === 'list'

  const coin = hasImage ? (
    <Flipper entry={entry} enabled={hasBack} onFlip={() => setFlipped((v) => !v)}>
      {/* El disco es quien recorta, no la imagen: así la máscara
          circular queda fija. El `aspect-ratio` impide que una miniatura
          vertical u horizontal salga como elipse. */}
      <span
        data-disc
        data-flipped={flipped || undefined}
        className="relative block aspect-square w-full overflow-hidden rounded-full shadow-[0_10px_22px_-10px_rgb(17_46_70/55%)] ring-1 ring-secondary-900/5"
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
  )

  const title = (
    <h3
      className={cx(
        'leading-snug font-extrabold',
        // A dos líneas como máximo: las fichas de la grilla quedan parejas.
        isList ? 'text-base md:text-lg' : 'line-clamp-2 text-base md:text-lg',
      )}
    >
      {entry.title}
    </h3>
  )

  // Emisor y año en una sola línea: son dos datos cortos que se leen juntos
  // y separarlos gastaba dos renglones de una ficha angosta.
  const origin = (entry.issuerName || entry.issueYear) && (
    <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted md:text-[15px]">
      {entry.issuerName && (
        <span className="inline-flex items-center gap-2">
          {showFlag && <IssuerFlag src={entry.issuerFlag} />}
          {entry.issuerName}
        </span>
      )}
      {entry.issuerName && entry.issueYear && (
        <span className="text-placeholder" aria-hidden="true">
          •
        </span>
      )}
      {entry.issueYear && <span>{entry.issueYear}</span>}
    </p>
  )

  const badges = (
    <>
      {entry.reference && (
        <span className="inline-flex items-center whitespace-nowrap rounded-lg bg-secondary-50 px-2.5 py-1 text-[13px] leading-snug font-semibold text-secondary-700">
          {formatReference(entry.reference)}
        </span>
      )}
      {entry.grade && (
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-primary-100 px-2.5 py-1 text-[13px] leading-snug font-bold text-primary-700">
          {gradeShort(entry.grade)}
          {/* La sigla basta en pantalla; el nombre completo queda para
              quien navega con lector de pantalla. */}
          <span className="sr-only">{gradeName(entry.grade)}</span>
        </span>
      )}
    </>
  )

  const favorite = onToggleFavorite && (
    <button
      type="button"
      className={cx(
        // 44px aunque el ícono sea de 20: es un objetivo táctil.
        'grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-favorite aria-pressed:text-favorite',
        !isList && 'absolute top-1 right-1',
      )}
      aria-pressed={entry.isFavorite}
      aria-label={
        entry.isFavorite ? `Quitar ${entry.title} de favoritas` : `Marcar ${entry.title} como favorita`
      }
      onClick={() => onToggleFavorite(entry)}
    >
      <HeartIcon filled={entry.isFavorite} />
    </button>
  )

  // Eliminar va apagado, porque es la acción que casi nunca se usa: en la
  // grilla en la esquina opuesta al favorito, en la lista junto a él.
  const remove = onDelete && (
    <button
      type="button"
      className={cx(
        'grid size-11 shrink-0 place-items-center rounded-full text-placeholder transition-colors hover:text-red-600',
        !isList && 'absolute top-1 left-1',
      )}
      aria-label={`Eliminar ${entry.title} de mi colección`}
      onClick={() => onDelete(entry)}
    >
      <TrashIcon size={18} />
    </button>
  )

  const open = (className: string) =>
    onOpen && (
      <button
        type="button"
        className={cx('grid size-11 shrink-0 place-items-center rounded-full transition-colors', className)}
        aria-label={`Ver la ficha de ${entry.title}`}
        onClick={() => onOpen(entry)}
      >
        <SearchIcon size={isList ? 20 : 18} />
      </button>
    )

  // Sin elevarse ni cambiar de sombra al pasar el puntero: la ficha entera
  // no es un enlace, y moverla lo prometía. Las acciones son los botones
  // (lupa, favorita, eliminar) y la moneda, que se da vuelta.
  const frame =
    'group relative flex flex-1 overflow-hidden rounded-card border border-border bg-surface shadow-card'

  if (isList) {
    return (
      <article className={cx(frame, 'flex-row')}>
        {/* El panel de color a todo el alto de la fila, con la moneda al
            centro. */}
        <div
          className={cx(
            'grid w-22 shrink-0 place-items-center self-stretch p-3 md:w-32 md:px-6 md:py-4',
            tintOf(entry.id),
          )}
        >
          {coin}
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 pl-4 md:gap-6 md:pr-5 md:pl-8">
          {/* En el teléfono se apilan; desde tablet, título, origen y
              distintivos van en columnas, como una tabla sin bordes. */}
          <div className="flex min-w-0 flex-1 flex-col gap-1 md:grid md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-center md:gap-6">
            {title}
            {origin || <span className="hidden md:block" />}
            <div className="flex flex-wrap items-center gap-2 pt-1 md:justify-end md:pt-0">{badges}</div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {favorite}
            {remove}
            {open('bg-secondary-50 text-heading shadow-card hover:text-primary-700')}
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className={cx(frame, 'flex-col')}>
      <div className={cx('relative grid aspect-square shrink-0 place-items-center p-5 md:p-6', tintOf(entry.id))}>
        {coin}
        {favorite}
        {remove}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 pt-3.5 md:p-5 md:pt-4">
        {title}
        {origin}

        {(entry.reference || entry.grade || onOpen) && (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
            {badges}
            {/* La lupa cierra la fila de distintivos, abajo a la derecha: es
                la puerta visible a la ficha. Va en el flujo y no encima, para
                no tapar texto en las fichas angostas del teléfono; los
                márgenes negativos le dan 44px de objetivo táctil sin
                agrandar la fila. */}
            {open('-my-2.5 -mr-2 ml-auto text-muted hover:text-primary-700')}
          </div>
        )}
      </div>
    </article>
  )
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
    // Sin la mano del puntero: en escritorio la otra cara ya aparece al pasar
    // por encima, y la ficha no debe parecer un enlace. El botón sigue para
    // el teléfono, donde se da vuelta tocándola, y para el teclado.
    <button
      type="button"
      className="block w-full cursor-default rounded-full"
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
