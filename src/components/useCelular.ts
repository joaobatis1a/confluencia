import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 639px)'

function assinar(avisar: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener('change', avisar)
  return () => mql.removeEventListener('change', avisar)
}

/** true abaixo do breakpoint `sm` do Tailwind (640px): é quando a navegação vai para a barra de baixo. */
export function useCelular(): boolean {
  return useSyncExternalStore(assinar, () => window.matchMedia(QUERY).matches)
}
