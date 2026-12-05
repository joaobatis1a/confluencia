// Detecta aparelho "batido" (celular simples, pouca memória, economia de dados)
// para os mapas abrirem em modo leve: sem prédios 3D no início, sem pulso
// animado, resolução menor e menos rótulos. Calculado uma vez.
interface NavegadorExtra extends Navigator {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

function detectar() {
  if (typeof navigator === 'undefined') return false
  const n = navigator as NavegadorExtra
  const poucosNucleos = (n.hardwareConcurrency ?? 8) <= 4
  const poucaMemoria = (n.deviceMemory ?? 8) <= 4
  const economia = Boolean(n.connection?.saveData)
  const celular = window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(max-width: 820px)').matches
  return economia || poucosNucleos || poucaMemoria || celular
}

let cache: boolean | null = null
export function aparelhoFraco() {
  if (cache === null) cache = detectar()
  return cache
}

/** Resolução de desenho: menor em aparelho fraco, no máximo 1,5 nos demais. */
export function resolucaoMapa() {
  return aparelhoFraco() ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
}

// Rótulos que só pesam: pontos de interesse, número de porta, aeroportos e trilhos.
const ROTULOS_DISPENSAVEIS = /^(poi|housenumber|aeroway|rail|airport|transit)/

/** Esconde camadas decorativas que custam colisão de rótulos a cada quadro. */
export function enxugarEstilo(map: { getStyle(): { layers: { id: string }[] }; setLayoutProperty(id: string, p: string, v: string): void }) {
  for (const l of map.getStyle().layers) {
    if (ROTULOS_DISPENSAVEIS.test(l.id)) map.setLayoutProperty(l.id, 'visibility', 'none')
  }
}
