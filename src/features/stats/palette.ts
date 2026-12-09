/**
 * Los colores de los gráficos, sobre las tarjetas blancas del tema claro.
 *
 * La app tiene un acento (el turquesa del tema) y eso alcanza mientras el
 * color no tenga que decir nada: en un gráfico de magnitud el largo o el
 * área ya lleva el dato, y pintar cada barra de un tono distinto sólo repite
 * lo que se ve. Por eso casi todo acá es turquesa.
 *
 * Donde el color sí trabaja es cuando distingue identidades que no tienen
 * orden —los continentes, las familias de material—, y ahí hace falta una
 * paleta de verdad: tonos que se diferencien también para quien no distingue
 * el rojo del verde.
 *
 * Los valores no están elegidos a ojo: pasaron el validador de paletas de la
 * guía de visualización (banda de luminosidad, piso de croma, separación
 * bajo protanopia, deuteranopia y tritanopia, y contraste contra #ffffff),
 * repitiendo el primero al final para comprobar el par que cierra el anillo
 * de la dona (oro junto a turquesa):
 *
 *   validate_palette.js \
 *     "#009b91,#f47230,#257de0,#ee7fac,#6a4ce2,#f2a600,#009b91" \
 *     --mode light --surface "#ffffff"
 *
 * Tres tonos (naranja, rosa, oro) quedan bajo 3:1 contra el blanco: por eso
 * cada gráfico lleva la leyenda con el número y la tabla "Ver los números".
 *
 * El *orden* es parte del resultado y no es decorativo: lo que se comprobó es
 * que cada par vecino se distingue. Reordenarlos invalida la comprobación
 * (con el rosa junto al turquesa, por ejemplo, falla para la protanopia).
 */

/** Paleta de identidad, en el orden en que debe asignarse. */
export const SERIES = [
  '#009b91', // turquesa
  '#f47230', // naranja
  '#257de0', // azul
  '#ee7fac', // rosa
  '#6a4ce2', // violeta
  '#f2a600', // oro
] as const

/**
 * El color de "Otros" y de lo que no se pudo clasificar: gris neutro, nunca
 * un tono de la paleta. Un grupo que es un cajón de sastre no es una
 * identidad más.
 */
export const SERIES_OTHER = '#9aa8b3'

/** Cuántas identidades se pintan antes de plegar el resto en "Otros". */
export const SERIES_LIMIT = SERIES.length

/**
 * Rampa ordinal de turquesa, de la más clara a la más oscura, para las
 * escalas que sí tienen orden: la conservación (de G a UNC) y los tamaños de
 * cartón. Ahí el color acompaña al orden en vez de inventar identidades.
 *
 * Validada con `--ordinal`: un solo tono, luminosidad monótona, saltos de al
 * menos 0,06 y el extremo claro todavía por sobre 2:1 contra el blanco.
 */
export const RAMP = [
  '#6fbcb5',
  '#43a69e',
  '#1a918a',
  '#007c75',
  '#00675f',
  '#005350',
  '#0b3f3c',
] as const

/** El relleno de lo que está elegido: el azul océano más hondo del tema. */
export const SELECTED = '#112e46'

/**
 * Un escalón de la rampa para el elemento `index` de `total`.
 *
 * Con menos elementos que escalones se reparte a lo largo de toda la rampa
 * en vez de usar los primeros: lo que importa es que se lea la progresión.
 */
export function rampStep(index: number, total: number): string {
  if (total <= 1) return RAMP[RAMP.length - 2]
  const position = (index / (total - 1)) * (RAMP.length - 1)
  return RAMP[Math.round(position)]
}

/** El tono de identidad del elemento `index`, o el gris si se pasó del tope. */
export function seriesColor(index: number): string {
  return SERIES[index] ?? SERIES_OTHER
}

/** Luminancia relativa de un `#rrggbb`, según la fórmula de la WCAG. */
function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

/** Contraste WCAG entre dos luminancias relativas. */
function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const INK_DARK = '#112e46'
const INK_LIGHT = '#ffffff'

/**
 * La tinta de un texto que va *dentro* de un relleno de color.
 *
 * Es la única vez que un texto no usa los tonos de texto del sistema: sobre
 * el turquesa claro del primer escalón de la rampa la tinta blanca no se lee,
 * y sobre el más oscuro tampoco la azul. Se elige la que más contraste da
 * contra el relleno, calculado y no a ojo.
 */
export function inkOn(fill: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(fill)) return INK_DARK
  const lum = luminance(fill)
  return contrast(lum, luminance(INK_DARK)) >= contrast(lum, 1) ? INK_DARK : INK_LIGHT
}
