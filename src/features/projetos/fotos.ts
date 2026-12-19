import { apelidoExemplo } from './mock'
// Fotos dos locais dos projetos de exemplo — Wikimedia Commons, licenças livres,
// com crédito exibido na tela. Provisório: quando `projetos` tiver uma coluna
// de foto no banco, este mapa sai e a foto vem do próprio projeto.
export interface FotoLocal {
  url: string
  local: string
  autor: string
  licenca: string
  fonte: string
}

export const FOTOS_PROJETO: Record<'p1' | 'p2' | 'p4' | 'p5' | 'p6', FotoLocal> = {
  p1: {
    url: '/fotos/Avenida-norte-1.jpg',
    local: 'Av. Norte · Recife',
    autor: 'Abmac',
    licenca: 'Domínio público',
    fonte: 'https://commons.wikimedia.org/wiki/File:Avenida-norte-1.jpg',
  },
  p2: {
    url: '/fotos/Quartel_do_Derby-_Recife.jpg',
    local: 'Derby · Recife',
    autor: 'Rolejarg',
    licenca: 'CC BY 4.0',
    fonte: 'https://commons.wikimedia.org/wiki/File:Quartel_do_Derby,_Recife.jpg',
  },
  p5: {
    url: '/fotos/Rua_da_Aurora_-_Recife-_Pernambuco-_Brasil.jpg',
    local: 'Rua da Aurora · Boa Vista',
    autor: 'Guilherme Jófili',
    licenca: 'CC BY 2.0',
    fonte: 'https://commons.wikimedia.org/wiki/File:Rua_da_Aurora_-_Recife,_Pernambuco,_Brasil.jpg',
  },
  p6: {
    url: '/fotos/Rua_do_Bom_Jesus_-_Recife_Antigo_-_Recife-_Pernambuco-_Brasil.jpg',
    local: 'Rua do Bom Jesus · Recife Antigo',
    autor: 'A. Júnior',
    licenca: 'CC BY 2.0',
    fonte: 'https://commons.wikimedia.org/wiki/File:Rua_do_Bom_Jesus_-_Recife_Antigo_-_Recife,_Pernambuco,_Brasil.jpg',
  },
  p4: {
    url: '/fotos/Rio_Capibaribe_no_Recife_02.jpg',
    local: 'Rio Capibaribe · Recife',
    autor: 'lailtonaraujo',
    licenca: 'CC0',
    fonte: 'https://commons.wikimedia.org/wiki/File:Rio_Capibaribe_no_Recife_02.jpg',
  },
}

/** Foto de um projeto da vitrine pelo id (do banco ou do mock). */
export function fotoDoProjeto(id: string): FotoLocal | undefined {
  const apelido = apelidoExemplo(id)
  return apelido && apelido in FOTOS_PROJETO ? FOTOS_PROJETO[apelido as keyof typeof FOTOS_PROJETO] : undefined
}
