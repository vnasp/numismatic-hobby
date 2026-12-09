import type { HeaderStat } from '../shell/PageHeader'
import { CoinsIcon, GlobeIcon, PinIcon } from '../shell/icons'

function plural(count: number, one: string, many: string) {
  return count === 1 ? one : many
}

/** Las tres cifras del encabezado de la colección, privada o pública. */
export function collectionStats(coins: number, countries: number, continents: number): HeaderStat[] {
  return [
    { icon: <CoinsIcon size={22} />, value: coins, label: plural(coins, 'moneda', 'monedas') },
    { icon: <GlobeIcon size={22} />, value: countries, label: plural(countries, 'país', 'países') },
    {
      icon: <PinIcon size={22} />,
      value: continents,
      label: plural(continents, 'continente', 'continentes'),
    },
  ]
}
