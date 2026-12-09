import { cx } from '../../../lib/cx'
import type { ChartDatum } from './ChartCard'

const SIZE = 200
const CENTER = SIZE / 2
/** El borde exterior deja aire para que el sector crezca al pasar encima. */
const OUTER = 94
/** Anillo grueso: los sectores se leen como bloques de color, no como hilos. */
const INNER = 60
/**
 * Separación entre sectores, en píxeles. Es un ancho constante de borde a
 * borde, no un ángulo: con un ángulo la ranura se abriría hacia afuera.
 */
const GAP = 3
/** Esquinas apenas redondeadas: suavizan sin volver cada sector una píldora. */
const CORNER = 4
/**
 * Ángulo mínimo de un sector, para que un continente con dos monedas no
 * desaparezca entre las ranuras. El resto se reparte en proporción.
 */
const MIN_ANGLE = 2 * Math.asin((GAP / 2 + CORNER + 1) / (INNER + CORNER)) + 0.02

interface Props {
  data: ChartDatum[]
  selected: string | null
  onSelect: (value: string) => void
  /** Qué va en el hueco del centro: el total y su unidad. */
  total: number
  totalLabel: string
}

/**
 * Anillo de partes de un todo, con su leyenda al lado.
 *
 * Sirve acá porque los continentes son pocos (cinco y medio) y la pregunta
 * es de reparto, no de comparación fina: se lee "casi la mitad es América"
 * de una ojeada. Una dona no sirve para distinguir 18% de 21%, y por eso la
 * leyenda lleva el número y la parte de cada sector: es a la vez la tabla de
 * los datos y el botón que filtra, sin repetir ninguna de las dos cosas.
 *
 * El hueco del centro no es decoración: es donde va el total, que es el dato
 * que la dona no puede mostrar.
 */
export function DonutChart({ data, selected, onSelect, total, totalLabel }: Props) {
  const sum = data.reduce((acc, item) => acc + item.count, 0)
  if (sum === 0) return null

  const angles = sectorAngles(data.map((item) => item.count / sum))
  // Los ángulos de inicio se calculan antes de dibujar y no acumulando dentro
  // del map: un acumulador vivo durante el render es justo lo que se rompe
  // cuando React vuelve a ejecutar la función.
  const starts = angles.reduce<number[]>((acc, _angle, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + angles[index - 1])
    return acc
  }, [])

  return (
    <div className="@container">
      <div className="flex flex-col items-center gap-6 @md:flex-row @md:gap-8">
        <svg
          className="h-auto w-full max-w-56 shrink-0"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Reparto por ${totalLabel.toLowerCase()}: ${data
            .map((item) => `${item.label}, ${item.count}`)
            .join('; ')}`}
        >
          {data.map((item, index) => {
            const value = item.value ?? item.label
            const dimmed = selected != null && selected !== value
            const start = starts[index]
            const end = data.length === 1 ? start + 2 * Math.PI : start + angles[index]

            return (
              <path
                key={item.label}
                className={cx(
                  'origin-center transition-[opacity,scale] duration-200 ease-smooth',
                  item.inert ? 'cursor-default' : 'cursor-pointer hover:scale-[1.04]',
                  dimmed && 'opacity-30',
                )}
                d={data.length === 1 ? ring() : sector(start, end)}
                fill={item.color}
                fillRule="evenodd"
                onClick={item.inert ? undefined : () => onSelect(value)}
              >
                <title>{`${item.label}: ${item.count}`}</title>
              </path>
            )
          })}

          <text
            className="fill-heading font-display text-[40px] font-extrabold tracking-tight"
            x={CENTER}
            y={CENTER + 4}
            textAnchor="middle"
          >
            {total}
          </text>
          <text
            className="fill-muted text-[10px] font-semibold tracking-[0.08em] uppercase"
            x={CENTER}
            y={CENTER + 22}
            textAnchor="middle"
          >
            {totalLabel}
          </text>
        </svg>

        <DonutLegend data={data} sum={sum} selected={selected} onSelect={onSelect} />
      </div>
    </div>
  )
}

/**
 * La leyenda: color, nombre, monedas y parte del total en filas alineadas.
 *
 * Cada fila es el botón que aplica el filtro: es donde la mano va a buscar
 * cuando el sector es demasiado fino para acertarle, y donde llega el
 * teclado, que no entra al dibujo.
 */
function DonutLegend({
  data,
  sum,
  selected,
  onSelect,
}: {
  data: ChartDatum[]
  sum: number
  selected: string | null
  onSelect: (value: string) => void
}) {
  return (
    <ul className="flex w-full min-w-0 flex-col gap-0.5">
      {data.map((item) => {
        const value = item.value ?? item.label
        const active = selected === value
        return (
          <li key={item.label}>
            <button
              type="button"
              className={cx(
                'grid w-full grid-cols-[auto_minmax(0,1fr)_auto_3.25rem] items-center gap-x-3 rounded-control px-3 py-2 text-left text-[15px] transition-colors disabled:cursor-default',
                active ? 'bg-primary-50 text-heading' : 'text-body enabled:hover:bg-secondary-50',
              )}
              aria-pressed={item.inert ? undefined : active}
              disabled={item.inert}
              onClick={() => onSelect(value)}
            >
              <span
                className="size-3 rounded-full"
                style={{ background: item.color }}
                aria-hidden="true"
              />
              <span className="truncate font-semibold text-heading">{item.label}</span>
              <span className="font-mono text-[13px] text-muted tabular-nums">{item.count}</span>
              <span className="text-right font-mono text-[13px] text-muted tabular-nums">
                {Math.round((item.count / sum) * 100)} %
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * El ángulo de cada sector: su parte del círculo, pero nunca menos que
 * MIN_ANGLE. Lo que se les da a los chicos se les descuenta a los demás en
 * proporción, así que la vuelta sigue cerrando.
 */
function sectorAngles(shares: number[]): number[] {
  const full = 2 * Math.PI
  const raw = shares.map((share) => share * full)
  const small = raw.map((angle) => angle < MIN_ANGLE)
  const reserved = small.filter(Boolean).length * MIN_ANGLE
  const rest = raw.reduce((acc, angle, index) => (small[index] ? acc : acc + angle), 0)
  if (rest === 0 || reserved >= full) return raw
  const scale = (full - reserved) / rest
  return raw.map((angle, index) => (small[index] ? MIN_ANGLE : angle * scale))
}

/** Un punto a `r` del centro y `angle` radianes desde las 12, en sentido horario. */
function polar(r: number, angle: number): [number, number] {
  return [CENTER + r * Math.sin(angle), CENTER - r * Math.cos(angle)]
}

/**
 * Un punto a `along` del centro sobre el radio de `angle`, corrido `across`
 * hacia el sentido horario. Así se trazan los bordes rectos del sector, que
 * van paralelos al radio a media ranura de distancia.
 */
function offset(angle: number, along: number, across: number): [number, number] {
  return [
    CENTER + along * Math.sin(angle) + across * Math.cos(angle),
    CENTER - along * Math.cos(angle) + across * Math.sin(angle),
  ]
}

const fmt = ([x, y]: [number, number]) => `${x.toFixed(2)} ${y.toFixed(2)}`

/**
 * Un sector del anillo entre `start` y `end`, con la ranura a cada lado y
 * las cuatro esquinas redondeadas.
 *
 * Cada esquina es un arco de radio CORNER tangente al borde recto y a la
 * circunferencia: por fuera, metido dentro del anillo exterior; por dentro,
 * apoyado sobre el anillo interior.
 */
function sector(start: number, end: number): string {
  const half = GAP / 2
  const span = end - start
  // En un sector muy fino las esquinas no caben: se achican hasta que sí.
  let corner = CORNER
  while (corner > 0 && span - 2 * Math.asin((half + corner) / (INNER + corner)) < 0.005) {
    corner -= 0.5
  }
  const reach = half + corner
  const outerShift = Math.asin(reach / (OUTER - corner))
  const innerShift = Math.asin(reach / (INNER + corner))
  const outerAlong = Math.sqrt((OUTER - corner) ** 2 - reach ** 2)
  const innerAlong = Math.sqrt((INNER + corner) ** 2 - reach ** 2)
  const outerLarge = span - 2 * outerShift > Math.PI ? 1 : 0
  const innerLarge = span - 2 * innerShift > Math.PI ? 1 : 0
  const c = corner.toFixed(2)

  return [
    `M ${fmt(polar(OUTER, start + outerShift))}`,
    `A ${OUTER} ${OUTER} 0 ${outerLarge} 1 ${fmt(polar(OUTER, end - outerShift))}`,
    `A ${c} ${c} 0 0 1 ${fmt(offset(end, outerAlong, -half))}`,
    `L ${fmt(offset(end, innerAlong, -half))}`,
    `A ${c} ${c} 0 0 1 ${fmt(polar(INNER, end - innerShift))}`,
    `A ${INNER} ${INNER} 0 ${innerLarge} 0 ${fmt(polar(INNER, start + innerShift))}`,
    `A ${c} ${c} 0 0 1 ${fmt(offset(start, innerAlong, half))}`,
    `L ${fmt(offset(start, outerAlong, half))}`,
    `A ${c} ${c} 0 0 1 ${fmt(polar(OUTER, start + outerShift))}`,
    'Z',
  ].join(' ')
}

/** El anillo entero, para cuando hay una sola categoría y no hay ranuras. */
function ring(): string {
  const circle = (r: number) =>
    `M ${CENTER - r} ${CENTER} A ${r} ${r} 0 1 1 ${CENTER + r} ${CENTER} A ${r} ${r} 0 1 1 ${CENTER - r} ${CENTER} Z`
  return `${circle(OUTER)} ${circle(INNER)}`
}
