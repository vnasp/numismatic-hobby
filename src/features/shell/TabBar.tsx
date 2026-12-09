import type { ComponentType } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { cx } from '../../ui/classes'
import { CoinsIcon, GlobeIcon, SearchIcon, ChartIcon, PlusIcon } from './icons'

export interface Tab {
  to: string
  label: string
  Icon: ComponentType<{ size?: number }>
}

/** Las cuatro secciones de la app con sesión. */
const PRIVATE_TABS: Tab[] = [
  { to: '/coleccion', label: 'Colección', Icon: CoinsIcon },
  { to: '/paises', label: 'Países', Icon: GlobeIcon },
  { to: '/buscar', label: 'Buscar', Icon: SearchIcon },
  { to: '/stats', label: 'Estadísticas', Icon: ChartIcon },
]

interface Props {
  tabs?: Tab[]
  /** El botón de agregar, que sólo tiene sentido con sesión. */
  add?: boolean
}

/**
 * La navegación entre secciones.
 *
 * En el teléfono es una barra de pestañas fija al pie, al alcance del pulgar,
 * con el ícono sobre la etiqueta y el botón de agregar saliendo hacia arriba
 * al medio. Desde tablet sube y se vuelve la barra superior: ícono y texto
 * en una línea, alineados a la derecha, y agregar como botón al final.
 *
 * Es un solo `<nav>` que cambia de lugar con CSS (`order-first` dentro del
 * armazón, que es una columna flex) y no dos menús que se muestran y ocultan:
 * así los lectores de pantalla y los tests encuentran cada enlace una vez.
 *
 * La usan las dos mitades de la app: las cuatro secciones con sesión y las
 * dos de la vitrina abierta, sin agregar. Es la misma barra a propósito
 * porque es el mismo producto visto con y sin llave. La pestaña activa la
 * anuncia `aria-current="page"`, que pone `NavLink`.
 */
export function TabBar({ tabs = PRIVATE_TABS, add = true }: Props) {
  const renderTab = (tab: Tab) => (
    <li key={tab.to} className="flex-1 md:flex-none">
      <NavLink
        to={tab.to}
        end
        className={({ isActive }) =>
          cx(
            'relative flex flex-col items-center gap-1 px-1 pt-2.5 pb-3 transition-colors',
            'md:flex-row md:gap-2 md:rounded-pill md:px-3.5 md:py-2',
            isActive
              ? 'text-primary-700 before:absolute before:top-0 before:h-0.75 before:w-7 before:rounded-b-pill before:bg-primary-500 md:bg-primary-50 md:before:hidden'
              : 'text-muted hover:text-heading md:hover:bg-secondary-50',
          )
        }
      >
        <tab.Icon size={22} />
        <span className="text-[11px] font-semibold tracking-wide md:text-sm md:tracking-normal">
          {tab.label}
        </span>
      </NavLink>
    </li>
  )

  // En el teléfono el botón de agregar va al medio, entre la segunda y la
  // tercera pestaña; en la barra superior pasa al final.
  const middle = add ? Math.ceil(tabs.length / 2) : tabs.length

  return (
    <nav
      className={cx(
        'fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgb(17_46_70/6%)] backdrop-blur-xl',
        'md:sticky md:top-0 md:bottom-auto md:order-first md:border-t-0 md:border-b md:pb-0 md:shadow-none',
      )}
      aria-label="Secciones"
    >
      <ul
        className={cx(
          'mx-auto flex md:max-w-content md:items-center md:justify-end md:gap-1 md:px-8 md:py-2',
          // Con dos pestañas la barra completa las dejaría a media pantalla de
          // distancia: en el teléfono se acota el ancho para que sigan siendo
          // un par.
          tabs.length < 3 ? 'max-w-105' : 'max-w-content',
        )}
      >
        {tabs.slice(0, middle).map(renderTab)}

        {add && (
          /* En el teléfono se sale hacia arriba de la barra: por eso vive
             dentro de la lista (para ocupar su lugar en el reparto) pero se
             posiciona aparte. */
          <li className="relative flex-1 md:order-last md:ml-2 md:flex-none">
            <Link
              to="/agregar"
              className={cx(
                'absolute top-0 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary-600 text-white shadow-elevated ring-4 ring-background transition duration-200 ease-spring hover:-translate-y-[calc(50%+3px)] hover:bg-primary-700',
                'md:static md:flex md:h-10 md:w-auto md:translate-x-0 md:translate-y-0 md:gap-1.5 md:rounded-pill md:px-4 md:text-sm md:font-semibold md:shadow-card md:ring-0 md:hover:translate-y-0',
              )}
              aria-label="Agregar moneda"
            >
              <PlusIcon size={20} />
              <span className="hidden md:inline">Agregar</span>
            </Link>
          </li>
        )}

        {tabs.slice(middle).map(renderTab)}
      </ul>
    </nav>
  )
}
