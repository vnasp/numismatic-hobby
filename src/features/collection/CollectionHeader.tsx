import { useMemo } from 'react'
import { AccountMenu } from '../shell/AccountMenu'
import { PageHeader } from '../shell/PageHeader'
import { continentTallies, countryTallies } from './collectionData'
import { collectionStats } from './collectionStats'
import type { CollectionEntry } from './useCollection'

/**
 * El encabezado de la colección, el mismo en Colección y en Estadísticas: al
 * cambiar de pestaña se cambia lo de abajo, no el título ni las cifras.
 *
 * Con sesión es "Mi colección" con el menú de la cuenta; sin ella, la
 * vitrina. Las cifras aparecen cuando llegan las monedas.
 */
export function CollectionHeader({
  entries,
  owner,
}: {
  entries: CollectionEntry[] | undefined
  owner: boolean
}) {
  const stats = useMemo(
    () =>
      entries &&
      collectionStats(
        entries.length,
        countryTallies(entries).length,
        continentTallies(entries).length,
      ),
    [entries],
  )

  return owner ? (
    <PageHeader title="Mi colección" stats={stats} action={<AccountMenu />} />
  ) : (
    <PageHeader title="Monedas del mundo" subtitle="Colección personal de monedas" stats={stats} />
  )
}
