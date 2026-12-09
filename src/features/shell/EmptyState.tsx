import type { ReactNode } from 'react'

/**
 * Estado vacío: el avión de Numavia con su ruta, un título y una línea.
 *
 * El SVG se anima solo (y se queda quieto con «reducir movimiento»), así que
 * va como imagen y no suma JavaScript.
 */
export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="px-4 py-12 text-center leading-relaxed text-muted">
      <img className="mx-auto mb-4 w-44 opacity-90" src="/avion-numavia.svg" alt="" width={230} height={116} />
      <p className="mb-2 font-display text-lg font-bold text-heading">{title}</p>
      <p className="mx-auto max-w-[42ch]">{children}</p>
    </div>
  )
}
