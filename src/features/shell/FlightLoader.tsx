import { FlightPath } from './FlightPath'

/**
 * El indicador de carga de las pantallas: el avión del banner volando su
 * ruta una y otra vez, con el aviso debajo.
 *
 * `role="status"` hace que el lector de pantalla anuncie el texto; el avión
 * es decorativo. Con movimiento reducido el avión queda quieto y el texto
 * sigue diciendo que se está cargando.
 */
export function FlightLoader({ children }: { children: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <FlightPath loop className="w-32 text-secondary-500 md:w-40" />
      <p className="leading-relaxed text-muted">{children}</p>
    </div>
  )
}
