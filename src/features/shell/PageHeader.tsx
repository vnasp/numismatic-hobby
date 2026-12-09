import type { ReactNode } from 'react'
import { FlightPath } from './FlightPath'

export interface HeaderStat {
  icon: ReactNode
  value: number | string
  /** La unidad ya en singular o plural: "monedas", "país". */
  label: string
}

interface Props {
  title: string
  subtitle?: ReactNode
  /** Las cifras de la fila de abajo: monedas, países, continentes. */
  stats?: HeaderStat[]
  action?: ReactNode
}

/**
 * El encabezado de cada sección, sobre la ilustración de Numavia.
 *
 * El texto va a la izquierda, donde la ilustración es cielo claro, y un velo
 * del color de fondo que se desvanece hacia la derecha asegura el contraste
 * del título sin tapar el pueblo y las flores del otro extremo. Por encima,
 * entre el título y el sol, el avión traza su ruta.
 *
 * Arriba queda pegado al borde (la ventana en el teléfono, la barra superior
 * en el escritorio), así que sólo se redondean las esquinas de abajo. En el
 * teléfono va a sangre; desde tablet se alinea con la grilla.
 */
export function PageHeader({ title, subtitle, stats, action }: Props) {
  return (
    <header className="relative -mx-4 mb-6 overflow-hidden rounded-b-modal bg-secondary-50 md:mx-0 md:shadow-card">
      <img
        className="absolute inset-0 size-full object-cover object-[78%_60%] md:object-[70%_60%]"
        src="/banner-numavia.webp"
        srcSet="/banner-numavia-sm.webp 900w, /banner-numavia.webp 1800w"
        sizes="(min-width: 1240px) 1240px, 100vw"
        alt=""
        decoding="async"
      />
      <div
        className="absolute inset-0 bg-linear-to-r from-background/95 via-background/70 to-background/0 md:via-background/35 md:to-60%"
        aria-hidden="true"
      />

      <FlightPath className="pointer-events-none absolute top-1 right-[4%] w-32 text-secondary-500 sm:right-[30%] md:top-2 md:right-auto md:left-[41%] md:w-48 lg:w-52" />

      <div className="relative flex min-h-48 items-start justify-between gap-4 px-4 pt-12 pb-7 md:min-h-64 md:px-10 md:pt-16 md:pb-10">
        <div className="min-w-0 animate-fade-up">
          <h1 className="max-w-[16ch] md:text-5xl md:tracking-[-0.035em] lg:text-[56px]">{title}</h1>
          {subtitle && (
            <p className="mt-2 max-w-[44ch] text-[15px] leading-snug font-medium text-body md:text-base">
              {subtitle}
            </p>
          )}

          {stats && stats.length > 0 && (
            <ul
              className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 md:mt-7 md:gap-x-0"
              aria-label="Resumen"
            >
              {stats.map((stat) => (
                <li
                  key={stat.label}
                  className="flex items-center gap-2 border-secondary-300/70 md:border-l md:px-7 md:first:border-l-0 md:first:pl-0"
                >
                  <span className="text-primary-600" aria-hidden="true">
                    {stat.icon}
                  </span>
                  <span className="text-[15px] text-heading md:text-lg">
                    <strong className="font-display font-extrabold">{stat.value}</strong>{' '}
                    {stat.label}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {action}
      </div>
    </header>
  )
}
