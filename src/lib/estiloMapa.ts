import { useEffect, useState } from 'react'
import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'
import { aparelhoFraco } from './desempenho'

const URL_ESTILO = 'https://tiles.openfreemap.org/styles/positron'

// Camadas que não existem no Recife ou só custam: geleira, aeroporto, trilhos,
// túneis, divisas, escudos de rodovia, rótulos de país/estado e de vielas.
// Saindo ANTES do mapa montar, os workers nem processam esses dados.
const REMOVER =
  /^(landcover_ice|landcover_glacier|aeroway|railway|tunnel_|boundary|highway-shield|road_shield|airport|label_country|label_state|highway-name-path|highway-name-minor|highway_path|road_pier|road_area_pier)/

let pedido: Promise<StyleSpecification> | null = null
function baixarEstilo() {
  pedido ??= fetch(URL_ESTILO).then((r) => {
    if (!r.ok) throw new Error(`estilo do mapa: HTTP ${r.status}`)
    return r.json() as Promise<StyleSpecification>
  })
  return pedido
}

export interface OpcoesEstilo {
  /** Zoom a partir do qual os prédios sobem em 3D (padrão 14; 15 em aparelho fraco). */
  zoomPredios?: number
}

/** O estilo Positron enxuto e com a cara do Confluência (rios turquesa, prédios creme em 3D). */
export function montarEstilo(base: StyleSpecification, { zoomPredios = aparelhoFraco() ? 15 : 14 }: OpcoesEstilo = {}): StyleSpecification {
  const camadas: LayerSpecification[] = []
  for (const original of base.layers) {
    if (REMOVER.test(original.id)) continue
    const l = structuredClone(original) as LayerSpecification & { paint?: Record<string, unknown>; minzoom?: number }
    if (l.id === 'water' && l.type === 'fill') l.paint = { ...l.paint, 'fill-color': '#9fd3d6' }
    if (l.id === 'waterway' && l.type === 'line') l.paint = { ...l.paint, 'line-color': '#9fd3d6' }
    // Contorno 2D dos prédios só de perto: de longe são dezenas de milhares de polígonos.
    if (l.id === 'building') l.minzoom = Math.max(l.minzoom ?? 0, zoomPredios + 1)
    camadas.push(l)
  }
  // Prédios em 3D logo abaixo dos rótulos, para os nomes ficarem por cima.
  const primeiroRotulo = camadas.findIndex((l) => l.type === 'symbol')
  const predios: LayerSpecification = {
    id: 'predios-3d',
    type: 'fill-extrusion',
    source: 'openmaptiles',
    'source-layer': 'building',
    minzoom: zoomPredios,
    paint: {
      'fill-extrusion-color': '#ebe3cf',
      'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-opacity': 1,
      // sem o degradê vertical: as laterais não escurecem até o chão
      'fill-extrusion-vertical-gradient': false,
    },
  }
  camadas.splice(primeiroRotulo < 0 ? camadas.length : primeiroRotulo, 0, predios)
  // Luz suave e quente: as laterais dos prédios ficam creme, não marrom.
  return { ...base, layers: camadas, light: { anchor: 'viewport', color: '#fffaf0', intensity: 0.18, position: [1.15, 210, 30] } }
}

/** Estilo pronto para o <Map>: null enquanto baixa (uma vez por sessão); se falhar, a URL do estilo completo. */
export function useEstiloMapa(opcoes?: OpcoesEstilo) {
  const [estilo, setEstilo] = useState<StyleSpecification | string | null>(null)
  const zoom = opcoes?.zoomPredios
  useEffect(() => {
    let ativo = true
    baixarEstilo()
      .then((base) => {
        if (ativo) setEstilo(montarEstilo(base, { zoomPredios: zoom }))
      })
      .catch(() => {
        // Sem o JSON (rede instável), o mapa usa a URL e o estilo completo.
        if (ativo) setEstilo(URL_ESTILO)
      })
    return () => {
      ativo = false
    }
  }, [zoom])
  return estilo
}
