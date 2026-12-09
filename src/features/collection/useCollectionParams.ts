import { useSearchParams } from 'react-router-dom'
import {
  isCollectionSort,
  isCollectionView,
  type CollectionSort,
  type CollectionView,
} from './collectionData'

/** Los filtros que viven en el diálogo de Filtros. */
export interface AdvancedFilters {
  country: string | null
  yearFrom: number | null
  yearTo: number | null
  grade: string | null
}

export const NO_FILTERS: AdvancedFilters = { country: null, yearFrom: null, yearTo: null, grade: null }

/** Cuántos filtros del diálogo están puestos, para mostrarlo en su botón. */
export function countActive(filters: AdvancedFilters): number {
  return [filters.country, filters.yearFrom ?? filters.yearTo, filters.grade].filter(
    (value) => value != null,
  ).length
}

function readYear(value: string | null): number | null {
  if (!value) return null
  const year = Number(value)
  return Number.isInteger(year) ? year : null
}

/**
 * El estado de la colección en la URL: continente, filtros, orden y vista.
 *
 * Va en la URL y no en memoria para que un enlace muestre lo mismo a quien lo
 * abra, y para que volver atrás deje la colección como estaba. Lo que vale lo
 * mismo que el valor por defecto se borra, para que la URL limpia sea la
 * colección sin tocar.
 */
export function useCollectionParams({ defaultSort }: { defaultSort: CollectionSort }) {
  const [params, setParams] = useSearchParams()

  const sortParam = params.get('orden')
  const viewParam = params.get('vista')

  const continent = params.get('continente')
  const filters: AdvancedFilters = {
    country: params.get('pais'),
    yearFrom: readYear(params.get('desde')),
    yearTo: readYear(params.get('hasta')),
    grade: params.get('estado'),
  }
  const sort: CollectionSort = isCollectionSort(sortParam) ? sortParam : defaultSort
  const view: CollectionView = isCollectionView(viewParam) ? viewParam : 'grilla'

  function write(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setParams(next, { replace: true })
  }

  return {
    continent,
    filters,
    sort,
    view,
    /** `keepCountry` en falso suelta el país, si no pertenece al continente. */
    setContinent(value: string | null, keepCountry: boolean) {
      write({ continente: value, ...(keepCountry ? {} : { pais: null }) })
    },
    setFilters(value: AdvancedFilters) {
      // Un rango al revés se entiende igual: se da vuelta.
      let { yearFrom, yearTo } = value
      if (yearFrom != null && yearTo != null && yearFrom > yearTo) {
        ;[yearFrom, yearTo] = [yearTo, yearFrom]
      }
      write({
        pais: value.country,
        desde: yearFrom == null ? null : String(yearFrom),
        hasta: yearTo == null ? null : String(yearTo),
        estado: value.grade,
      })
    },
    setSort(value: string) {
      write({ orden: value === defaultSort ? null : value })
    },
    setView(value: CollectionView) {
      write({ vista: value === 'grilla' ? null : value })
    },
  }
}
