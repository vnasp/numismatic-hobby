/**
 * Recetas de clases de Tailwind para las piezas que se repiten en toda la app.
 *
 * Los valores salen del `@theme` de `src/index.css`. Van como cadenas y no
 * como componentes porque la misma receta se aplica a elementos distintos
 * (un botón y un enlace con aspecto de botón, un `<input>` y un disparador de
 * menú), y así cada pantalla sigue escribiendo su propio HTML.
 *
 * Las clases tienen que aparecer escritas enteras en el código fuente: Tailwind
 * las encuentra leyendo los archivos, no ejecutándolos. Por eso no se arman
 * concatenando pedazos como `bg-${color}`.
 */

/**
 * Une clases descartando las condiciones falsas.
 *
 * No resuelve conflictos: si dos clases tocan la misma propiedad (`mt-2` y
 * `mt-6`) gana la que Tailwind escriba después, no la última de la lista. Por
 * eso las recetas de abajo no traen márgenes ni anchos máximos cuando cada uso
 * los elige por su cuenta.
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

// --- Estructura de página ---------------------------------------------------

/**
 * El cuerpo de cada pantalla. El ancho lo impone este contenedor y no el
 * armazón, para que las barras fijas (pestañas, barra del flujo) puedan
 * cruzar la ventana completa.
 */
export const page = 'mx-auto w-full max-w-content flex-1 px-4 pb-16 md:px-8'

/** La misma página, con sus bloques apilados a distancia pareja. */
export const pageStack = cx(page, 'flex flex-col gap-4')

/**
 * Armazón de las secciones con barra de pestañas. En el teléfono deja aire
 * abajo para que la barra fija (y el botón de agregar que sobresale de ella)
 * no tape la última fila, respetando la barra de gestos del iPhone. Desde
 * tablet la barra sube y ese aire sobra.
 */
export const tabbedShell =
  'flex w-full flex-1 flex-col pb-[calc(72px+env(safe-area-inset-bottom))] md:pb-0'

/** Título de sección con una acción o un contador a la derecha. */
export const sectionHead = 'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2'

// --- Botones ----------------------------------------------------------------

/* 44px de alto mínimo: la app se usa con el pulgar. */
const buttonBase =
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50'

export const button = {
  /* Acción principal de la pantalla. Sólo una por vista. El 600 y no el 500:
     el texto blanco sobre el turquesa medio no llega al contraste AA. */
  primary: cx(
    buttonBase,
    'border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]',
  ),
  secondary: cx(
    buttonBase,
    'border-border bg-surface text-heading hover:enabled:border-primary-300 hover:enabled:bg-primary-50',
  ),
  /* Acción secundaria: sin caja hasta que se la toca. */
  ghost: cx(
    buttonBase,
    'border-transparent bg-transparent text-muted hover:enabled:bg-secondary-50 hover:enabled:text-heading',
  ),
  danger: cx(
    buttonBase,
    'border-transparent bg-red-600 text-white hover:enabled:bg-red-700 active:enabled:scale-[0.98]',
  ),
} as const

export const block = 'w-full'

/** Enlace textual (cambiar de modo, volver atrás, abrir Numista). */
export const linkButton =
  'inline-flex items-center gap-1.5 text-left text-[15px] font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[3px] transition-colors hover:text-primary-800 hover:decoration-current'

/** Botón redondo de sólo ícono, con el mismo objetivo táctil de 44px. */
export const iconButton =
  'grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-secondary-50 hover:text-heading'

// --- Formularios ------------------------------------------------------------

export const form = 'flex flex-col gap-4'
export const field = 'flex min-w-0 flex-col gap-2'
export const label = 'text-sm font-semibold text-heading'
export const hint = 'text-[13px] leading-normal text-muted'

/* 16px de cuerpo: evita que iOS haga zoom al enfocar el campo. */
const fieldBox =
  'w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15'

export const input = cx(fieldBox, 'min-h-11')
export const textarea = cx(fieldBox, 'min-h-24 resize-y')

// --- Superficies ------------------------------------------------------------

export const card = 'rounded-card border border-border bg-surface p-4 shadow-card md:p-6'

/** Lista flotante de un menú o desplegable. */
export const popover =
  'absolute z-20 max-h-70 overflow-y-auto overscroll-contain rounded-control border border-border bg-surface p-1.5 shadow-dropdown animate-pop'

export const option = 'cursor-pointer rounded-lg px-3 py-2 text-[15px] text-body transition-colors'
export const optionActive = 'bg-secondary-50 text-heading'

// --- Diálogos ---------------------------------------------------------------

export const dialogBackdrop =
  'fixed inset-0 z-30 grid place-items-center bg-secondary-900/45 p-4 backdrop-blur-sm'

/** Sin ancho máximo: cada diálogo pone el suyo. */
export const dialog =
  'w-full rounded-modal border border-border bg-surface p-6 shadow-modal animate-pop'

/** Sin margen: cada diálogo decide la distancia al contenido. */
export const dialogActions = 'flex items-center justify-end gap-2'

// --- Mensajes ---------------------------------------------------------------

export const alert = {
  error:
    'rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800',
  info:
    'rounded-control border border-primary-200 bg-primary-50 px-4 py-3 text-[15px] leading-normal text-primary-800',
} as const

/** Estado vacío o de carga: centrado, sin peso visual. */
export const notice = 'px-4 py-12 text-center leading-relaxed text-muted'
export const noticeTitle = 'mb-2 font-display text-lg font-bold text-heading'

// --- Distintivos ------------------------------------------------------------

export const badge =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-pill bg-primary-50 px-2 py-0.5 text-[11px] leading-snug font-bold tracking-wider text-primary-700 uppercase ring-1 ring-primary-200 ring-inset'

/* El KM es un identificador de catálogo: se lee mejor en monoespaciada. */
export const badgeKm =
  'inline-flex items-center whitespace-nowrap rounded-pill bg-secondary-50 px-2 py-0.5 font-mono text-[11px] leading-snug text-secondary-700 ring-1 ring-secondary-300/40 ring-inset'

/** Etiqueta pequeña sobre un titular o junto a un contador. */
export const eyebrow = 'text-xs font-bold tracking-[0.09em] text-muted uppercase'

// --- Píldoras de filtro -----------------------------------------------------

/** Opción conmutables en píldora (continentes, vista grilla/lista). */
export const pill =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border px-4 text-sm leading-none font-semibold transition duration-200 ease-smooth'
export const pillOff = 'border-border bg-surface text-body hover:border-primary-300 hover:text-heading'
export const pillOn = 'border-transparent bg-primary-600 text-white shadow-card'
