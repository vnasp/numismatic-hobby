/**
 * Une clases descartando las condiciones falsas.
 *
 * No resuelve conflictos: si dos clases tocan la misma propiedad (`p-0` y
 * `p-6`) gana la que Tailwind escriba después, no la última de la lista.
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
