import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { fillMetaDetails, importMetaList } from '../../lib/numista/proxyClient'
import type { Meta } from './useMeta'
import { cx } from '../../lib/cx'

/** Cada tipo son dos llamadas a Numista; 10 por vuelta va holgado. */
const BATCH = 10

interface Estado {
  corriendo: boolean
  mensaje: string | null
  error: string | null
}

/**
 * El panel de importación, que sólo aparece mientras falte traer algo.
 *
 * La importación es manual y no automática porque gasta cuota mensual de
 * la API, que es finita y se paga: dispararla sola cada vez que alguien
 * entra a la pantalla sería la forma más rápida de quemarla.
 *
 * Va en dos fases porque la API obliga: el listado dice qué tipos existen
 * pero no su número de catálogo, así que el número exige una llamada por
 * tipo. El detalle se pide de a lotes, y cada lote que llega queda
 * guardado: si la cuota se acaba a la mitad, lo bajado no se pierde y la
 * próxima corrida sigue donde iba.
 */
export function MetaImport({ meta }: { meta: Meta }) {
  const queryClient = useQueryClient()
  const [estado, setEstado] = useState<Estado>({
    corriendo: false,
    mensaje: null,
    error: null,
  })

  const faltaListar = !meta.listed
  const faltaDetalle = meta.pendingDetail > 0

  if (!faltaListar && !faltaDetalle && !estado.mensaje) return null

  async function refrescar() {
    await queryClient.invalidateQueries({ queryKey: ['meta', meta.slug] })
  }

  async function traerListado() {
    setEstado({ corriendo: true, mensaje: 'Pidiendo el listado a Numista…', error: null })
    try {
      const result = await importMetaList(meta.slug)
      await refrescar()
      setEstado({
        corriendo: false,
        mensaje: `Listado completo: ${result.imported} tipos en ${result.pages} ${
          result.pages === 1 ? 'llamada' : 'llamadas'
        }.`,
        error: null,
      })
    } catch (err) {
      setEstado({ corriendo: false, mensaje: null, error: (err as Error).message })
    }
  }

  async function traerDetalle() {
    setEstado({ corriendo: true, mensaje: 'Bajando los números de catálogo…', error: null })
    let bajados = 0

    try {
      // Se repite mientras queden pendientes. Se corta si una vuelta no
      // trae nada: significa que lo que falta no se puede bajar, y seguir
      // sería un bucle infinito contra la cuota.
      for (;;) {
        const result = await fillMetaDetails(meta.slug, BATCH)
        bajados += result.fetched

        if (result.quotaReached) {
          await refrescar()
          setEstado({
            corriendo: false,
            mensaje: null,
            error: `Se acabó la cuota mensual de Numista. Alcanzaron a bajarse ${bajados} y quedan ${result.remaining}. Lo bajado está guardado: cuando la cuota se renueve, vuelve acá y sigue donde quedó.`,
          })
          return
        }

        setEstado({
          corriendo: true,
          mensaje: `Bajando los números de catálogo… ${bajados} listos, faltan ${result.remaining}.`,
          error: null,
        })

        if (result.remaining <= 0 || result.fetched === 0) {
          await refrescar()
          setEstado({
            corriendo: false,
            mensaje:
              result.fetched === 0 && result.remaining > 0
                ? `Se bajaron ${bajados}. Quedaron ${result.remaining} que Numista no entrega.`
                : `Listo: ${bajados} números de catálogo.`,
            error: null,
          })
          return
        }
      }
    } catch (err) {
      await refrescar()
      setEstado({ corriendo: false, mensaje: null, error: (err as Error).message })
    }
  }

  return (
    <section className={cx('rounded-card border border-border bg-surface p-4 shadow-card md:p-6', 'border-primary-200')}>
      <h2 className="mb-2">Traer el catálogo</h2>

      {faltaListar ? (
        <p className="mb-4 leading-relaxed text-muted">
          Todavía no se ha consultado a Numista qué monedas componen esta meta. Son
          dos llamadas.
        </p>
      ) : (
        faltaDetalle && (
          <p className="mb-4 leading-relaxed text-muted">
            Falta el número de catálogo de {meta.pendingDetail}{' '}
            {meta.pendingDetail === 1 ? 'tipo' : 'tipos'}. El listado de Numista no lo
            trae, así que hay que pedir cada uno por separado. Es una llamada
            por tipo.
          </p>
        )
      )}

      <div>
        {faltaListar ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]"
            disabled={estado.corriendo}
            onClick={traerListado}
          >
            {estado.corriendo ? 'Trayendo…' : 'Traer el listado'}
          </button>
        ) : (
          faltaDetalle && (
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]"
              disabled={estado.corriendo}
              onClick={traerDetalle}
            >
              {estado.corriendo ? 'Bajando…' : `Bajar ${meta.pendingDetail} números`}
            </button>
          )
        )}
      </div>

      {estado.mensaje && (
        <p className="mt-3 text-[13px] text-muted" role="status">
          {estado.mensaje}
        </p>
      )}
      {estado.error && (
        <p className={cx('rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800', 'mt-3')} role="alert">
          {estado.error}
        </p>
      )}
    </section>
  )
}
