import { useEffect, useMemo, useState } from 'react'
import type { Categoria } from '../../types/database'
import { CATEGORIA_RGB, rgb } from '../../features/feed/cores'
import VISTAS from './vistasHero.json'

export interface PontoMapa {
  id: string
  latitude: number
  longitude: number
  categoria: Categoria
}

type Vista = (typeof VISTAS)['largo']

// Chão do mapa (lat/lng) → posição na imagem (0..1). A homografia sai do
// gerador (scripts/gerar-mapa-hero.mjs), calculada com o próprio MapLibre:
// para pontos no chão ela é exata.
function projetar(v: Vista, lng: number, lat: number) {
  const mundo = 512 * 2 ** v.camera.zoom
  const merc = (lo: number, la: number) => [
    ((lo + 180) / 360) * mundo,
    ((180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (la * Math.PI) / 360))) / 360) * mundo,
  ]
  const [cx, cy] = merc(v.camera.center[0], v.camera.center[1])
  const [mx, my] = merc(lng, lat)
  const u = mx - cx
  const w = my - cy
  const h = v.homografia
  const d = h[6] * u + h[7] * w + 1
  return { x: (h[0] * u + h[1] * w + h[2]) / d, y: (h[3] * u + h[4] * w + h[5]) / d }
}

const RETRATO = '(max-aspect-ratio: 9/10)'

// O Recife em 3D, com os relatos reais pulsando nas ruas — só cenário.
//
// É uma imagem pré-renderizada (uma larga e uma em pé, para celular), não um
// mapa ao vivo: a landing não baixa nem roda o MapLibre. Os pinos ficam por
// cima, posicionados com a homografia; o movimento de câmera é CSS (compositor).
export default function MapaCidade({ pontos }: { pontos: PontoMapa[]; carregou?: boolean }) {
  const [retrato, setRetrato] = useState(() => window.matchMedia(RETRATO).matches)
  useEffect(() => {
    const mq = window.matchMedia(RETRATO)
    const mudar = () => setRetrato(mq.matches)
    mq.addEventListener('change', mudar)
    return () => mq.removeEventListener('change', mudar)
  }, [])
  const v: Vista = retrato ? VISTAS.alto : VISTAS.largo

  const pinos = useMemo(
    () =>
      pontos
        .map((p) => ({ id: p.id, cor: rgb(CATEGORIA_RGB[p.categoria]), ...projetar(v, p.longitude, p.latitude) }))
        .filter((p) => p.x > 0.02 && p.x < 0.98 && p.y > 0.04 && p.y < 0.98)
        .slice(0, 40),
    [pontos, v],
  )

  return (
    <div className="relative h-full w-full overflow-hidden [container-type:size]">
      {/* "cover" com proporção fixa: os pinos em % continuam no lugar certo em qualquer tela */}
      <div
        className="anima-continua absolute left-1/2 top-1/2 will-change-transform"
        style={{
          width: `max(100cqw, calc(100cqh * ${v.largura} / ${v.altura}))`,
          aspectRatio: `${v.largura} / ${v.altura}`,
          translate: '-50% -50%',
          animation: 'deriva-camera 38s ease-in-out infinite alternate',
        }}
      >
        <img
          src={v.imagem}
          alt="Mapa 3D do centro do Recife"
          width={v.largura}
          height={v.altura}
          decoding="async"
          fetchPriority="high"
          draggable={false}
          className="h-full w-full select-none"
        />
        {pinos.map((p) => (
          <span
            key={p.id}
            className="absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: p.cor }} />
            <span
              className="relative h-4 w-4 rounded-full border-[3px] border-white"
              style={{ background: p.cor, boxShadow: `0 0 0 4px ${p.cor}33, 0 6px 12px -2px rgba(27,24,19,.45)` }}
            />
          </span>
        ))}
      </div>
      <span className="pointer-events-auto absolute bottom-1.5 right-2 z-10 text-[10px] text-grafite-500/80">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> ·{' '}
        <a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a>
      </span>
    </div>
  )
}
