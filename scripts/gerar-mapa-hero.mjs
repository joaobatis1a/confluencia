// Gera as imagens do mapa do topo da landing (public/hero/*.jpg) e o arquivo
// com as câmeras e homografias (src/pages/landing/vistasHero.json).
//
//   node scripts/gerar-mapa-hero.mjs
//
// A landing mostra a foto e põe os relatos reais por cima calculando a posição
// com a homografia: não precisa baixar nem rodar o MapLibre (1,1 MB e ~5 s de
// processamento num celular simples).
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from '@playwright/test'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const VISTAS = {
  largo: { tela: { width: 1600, height: 900 }, escala: 1.5, camera: { lat: -8.0605, lng: -34.8835, zoom: 14.5, pitch: 62, bearing: -22 } },
  alto: { tela: { width: 480, height: 960 }, escala: 2, camera: { lat: -8.0545, lng: -34.8850, zoom: 13.8, pitch: 55, bearing: -22 } },
}

const servidor = await createServer({ root: `${raiz}scripts/hero-mapa`, configFile: false, server: { port: 5193, strictPort: true, fs: { allow: [raiz] } }, logLevel: 'error' })
await servidor.listen()
const nav = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] })
const saida = {}
try {
  for (const [nome, v] of Object.entries(VISTAS)) {
    const pagina = await nav.newPage({ viewport: v.tela, deviceScaleFactor: v.escala })
    const q = new URLSearchParams(Object.entries(v.camera).map(([k, x]) => [k, String(x)]))
    await pagina.goto(`http://localhost:5193/?${q}`)
    await pagina.waitForFunction(() => window.__resultado, null, { timeout: 90_000 })
    await pagina.waitForTimeout(800)
    const r = await pagina.evaluate(() => window.__resultado)
    const arquivo = `/hero/recife-${nome}.jpg`
    await pagina.screenshot({ path: `${raiz}public${arquivo}`, type: 'jpeg', quality: 74 })
    saida[nome] = { imagem: arquivo, ...r }
    console.log(nome, `${r.largura}x${r.altura}`, 'erro máx. da homografia:', r.erroMaxPx.toFixed(3), 'px')
    await pagina.close()
  }
  writeFileSync(`${raiz}src/pages/landing/vistasHero.json`, JSON.stringify(saida, null, 2) + '\n')
} finally {
  await nav.close()
  await servidor.close()
}
