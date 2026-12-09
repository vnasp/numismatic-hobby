import { useState } from 'react'
import { cx } from '../../lib/cx'

/**
 * La bandera del emisor, la imagen que da Numista para cada uno.
 *
 * Es decorativa: el nombre del país va siempre al lado, así que no lleva
 * texto alternativo. Si no hay bandera guardada o la imagen falla, no ocupa
 * lugar, en vez de dejar un ícono roto junto al nombre.
 */
export function IssuerFlag({ src, className }: { src: string | null; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null

  return (
    <img
      className={cx(
        'h-4 w-6 shrink-0 rounded-[3px] object-cover ring-1 ring-secondary-900/10',
        className,
      )}
      src={src}
      alt=""
      width={24}
      height={16}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
