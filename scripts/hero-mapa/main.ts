// Página usada só pelo gerador (scripts/gerar-mapa-hero.mjs): desenha o Recife
// em 3D com o estilo do Confluência e calcula a homografia que leva um ponto
// do chão (lat/lng) até a posição na imagem, para a landing pôr os pinos reais
// sobre a foto sem carregar o MapLibre.
import { Map as MapaLibre, setWorkerUrl, type StyleSpecification } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { montarEstilo } from '../../src/lib/estiloMapa'

setWorkerUrl(workerUrl)

const params = new URLSearchParams(location.search)
const camera = {
  center: [Number(params.get('lng')), Number(params.get('lat'))] as [number, number],
  zoom: Number(params.get('zoom')),
  pitch: Number(params.get('pitch')),
  bearing: Number(params.get('bearing')),
}

// Mercator em pixels no zoom da câmera, relativo ao centro (bom condicionamento numérico).
function mercator(lng: number, lat: number) {
  const mundo = 512 * 2 ** camera.zoom
  const x = ((lng + 180) / 360) * mundo
  const y = ((180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))) / 360) * mundo
  return [x, y]
}

// Resolve A·h = b por mínimos quadrados (equações normais + eliminação de Gauss).
function minimosQuadrados(A: number[][], b: number[]) {
  const n = A[0].length
  const M = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => A.reduce((s, l) => s + l[i] * l[j], 0)), A.reduce((s, l, k) => s + l[i] * b[k], 0)])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = M[r][c] / M[c][c]
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  return M.map((l, i) => l[n] / l[i])
}

async function principal() {
  const base = (await (await fetch('https://tiles.openfreemap.org/styles/positron')).json()) as StyleSpecification
  const estilo = montarEstilo(base, { zoomPredios: 13 })
  for (const l of estilo.layers as { id: string; type: string; paint?: Record<string, unknown> }[]) {
    if (l.type === 'background') l.paint = { ...l.paint, 'background-color': '#f8f3e6' }
    else if (l.type === 'fill' && /(park|grass|wood|forest|cemetery|pitch)/.test(l.id)) l.paint = { ...l.paint, 'fill-color': '#cfe6b4' }
    else if (l.type === 'fill' && /landuse_residential/.test(l.id)) l.paint = { ...l.paint, 'fill-color': '#f2ead6' }
    else if (l.id === 'predios-3d') l.paint = { ...l.paint, 'fill-extrusion-color': '#efe6cf', 'fill-extrusion-opacity': 0.94 }
  }
  const map = new MapaLibre({ container: 'mapa', style: estilo, ...camera, interactive: false, attributionControl: false, fadeDuration: 0, canvasContextAttributes: { preserveDrawingBuffer: true } })
  await new Promise<void>((r) => map.once('load', () => r()))
  await new Promise<void>((r) => map.once('idle', () => r()))

  // Pontos no chão espalhados pela imagem → posição na tela (frações 0..1).
  const { clientWidth: W, clientHeight: H } = map.getContainer()
  const [cx, cy] = mercator(...camera.center)
  const pares: { u: number; v: number; X: number; Y: number }[] = []
  for (let i = 0; i <= 6; i++)
    for (let j = 0; j <= 6; j++) {
      const ll = map.unproject([(W * i) / 6, H * (0.2 + (0.8 * j) / 6)])
      const [mx, my] = mercator(ll.lng, ll.lat)
      const p = map.project(ll)
      pares.push({ u: mx - cx, v: my - cy, X: p.x / W, Y: p.y / H })
    }
  // Homografia: X = (h0 u + h1 v + h2) / (h6 u + h7 v + 1), Y = (h3 u + h4 v + h5) / (h6 u + h7 v + 1)
  const A: number[][] = []
  const b: number[] = []
  for (const { u, v, X, Y } of pares) {
    A.push([u, v, 1, 0, 0, 0, -X * u, -X * v]); b.push(X)
    A.push([0, 0, 0, u, v, 1, -Y * u, -Y * v]); b.push(Y)
  }
  const h = minimosQuadrados(A, b)
  let erro = 0
  for (const { u, v, X, Y } of pares) {
    const w = h[6] * u + h[7] * v + 1
    erro = Math.max(erro, Math.hypot(((h[0] * u + h[1] * v + h[2]) / w - X) * W, ((h[3] * u + h[4] * v + h[5]) / w - Y) * H))
  }
  ;(window as unknown as { __resultado: unknown }).__resultado = { camera, largura: W, altura: H, homografia: h, erroMaxPx: erro }
}
principal()
