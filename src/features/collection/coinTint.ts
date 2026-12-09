/**
 * Los fondos pastel del tema, uno por moneda. Sale del id y no de la
 * posición en la grilla, para que cada moneda conserve su color al filtrar
 * u ordenar.
 */
const TINTS = [
  'bg-coin-sky',
  'bg-coin-sand',
  'bg-coin-mint',
  'bg-coin-lavender',
  'bg-coin-peach',
  'bg-coin-ocean',
] as const

export function tintOf(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return TINTS[Math.abs(hash) % TINTS.length]
}
