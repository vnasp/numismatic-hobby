import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export type CoinLayout = 'grid' | 'list'

/**
 * La grilla de fichas. En lista cada ficha es una fila baja, para recorrer
 * muchas monedas de un vistazo cuando se están ordenando en cajas.
 */
export function CoinGrid({ layout = 'grid', children }: { layout?: CoinLayout; children: ReactNode }) {
  return (
    <ul
      data-view={layout}
      className={cx(
        layout === 'list'
          ? 'flex flex-col gap-3'
          : // Dos columnas en el celular más angosto; crece sola en pantallas grandes.
            'grid grid-cols-[repeat(auto-fill,minmax(148px,1fr))] gap-3 md:grid-cols-[repeat(auto-fill,minmax(196px,1fr))] md:gap-5',
      )}
    >
      {children}
    </ul>
  )
}

/**
 * Las fichas se montan de a tandas al hacer scroll (`useProgressiveList`);
 * las ya montadas se quedan en el DOM. `content-visibility` hace que el
 * navegador se salte el dibujado de las que quedaron fuera de pantalla sin
 * sacarlas del DOM. `contain-intrinsic-size: auto <alto>` reserva un alto
 * estimado mientras una ficha no se ha dibujado nunca, para que la barra de
 * scroll no salte.
 *
 * Es `flex` para que las fichas de una fila queden a la altura de la más alta.
 */
export function CoinGridItem({ layout = 'grid', children }: { layout?: CoinLayout; children: ReactNode }) {
  return (
    <li
      className={cx(
        'flex [content-visibility:auto]',
        layout === 'list'
          ? '[contain-intrinsic-size:auto_88px] md:[contain-intrinsic-size:auto_114px]'
          : '[contain-intrinsic-size:auto_290px] md:[contain-intrinsic-size:auto_340px]',
      )}
    >
      {children}
    </li>
  )
}
