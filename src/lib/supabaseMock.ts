// Banco em memória da demonstração. Imita o suficiente da API do Supabase
// (from/select/eq/in/order/insert/update/delete, auth, channel e storage)
// para o restante do código rodar igual, sem nenhum projeto no ar.
// Os dados vêm dos arquivos mock do próprio app (feed/mock.ts, projetos/mock.ts,
// contasDemo.ts). Tudo some ao recarregar a página, exceto a sessão de login.
// Para ligar o banco de verdade, ver VITE_DATA_SOURCE em src/lib/supabase.ts.

import { CONTAS_DEMO, SENHA_DEMO } from '../lib/contasDemo'
import { MOCK_POSTS } from '../features/feed/mock'
import { MOCK_PROJETOS, MOCK_RESULTADOS, MOCK_ORGAO_ID } from '../features/projetos/mock'

type Linha = Record<string, unknown>
type Resultado = { data: unknown; error: { message: string } | null }

const SESSAO_KEY = 'confluencia-demo-sessao'
const ID_CIDADA = 'demo-cidada'

const agora = () => new Date().toISOString()
const novoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Math.random().toString(36).slice(2)}`

// ── Tabelas ──────────────────────────────────────────────────────

const tabelas: Record<string, Linha[]> = {
  profiles: [
    {
      id: ID_CIDADA,
      nome: CONTAS_DEMO.cidada.nome,
      apelido: 'marina',
      bairro: 'Boa Vista',
      bio: 'Moradora do centro. Acompanho os problemas do meu bairro.',
      institucional_verificado: false,
      orgao_nome: null,
      avatar_url: null,
      capa_url: null,
      created_at: '2026-06-01T10:00:00Z',
    },
    {
      id: MOCK_ORGAO_ID,
      nome: CONTAS_DEMO.gestor.nome,
      apelido: 'mobilidade',
      bairro: null,
      bio: 'Órgão público verificado. Respondemos aos relatos e transformamos os mais votados em projetos.',
      institucional_verificado: true,
      orgao_nome: CONTAS_DEMO.gestor.nome,
      avatar_url: null,
      capa_url: null,
      created_at: '2026-01-10T10:00:00Z',
    },
    { id: 'mock-user-1', nome: 'Ana Costa', apelido: 'ana', bairro: 'Boa Vista', bio: null, institucional_verificado: false, orgao_nome: null, created_at: '2026-03-01T10:00:00Z' },
    { id: 'mock-user-2', nome: 'Pedro Lima', apelido: 'pedro', bairro: 'Boa Viagem', bio: null, institucional_verificado: false, orgao_nome: null, created_at: '2026-03-02T10:00:00Z' },
    { id: 'mock-user-3', nome: 'Carla Souza', apelido: 'carla', bairro: 'Várzea', bio: null, institucional_verificado: false, orgao_nome: null, created_at: '2026-03-03T10:00:00Z' },
  ],
  posts: MOCK_POSTS.map((p) => ({ ...p, anonimo: false })) as Linha[],
  post_apoios: [],
  comentarios: [],
  respostas_oficiais: [],
  bairros_seguidos: [],
  notificacoes: [],
  projetos: MOCK_PROJETOS.map((p) => ({ ...p })) as Linha[],
  projeto_atualizacoes: [],
  votos: [],
  votos_resultado: Object.values(MOCK_RESULTADOS).map((r) => ({ ...r })) as Linha[],
}

// Views somente leitura, calculadas a partir das tabelas.
function postsRepercussao(): Linha[] {
  const trintaDias = Date.now() - 30 * 24 * 3600 * 1000
  const posts = tabelas.posts
  return posts.map((p) => {
    const recorrencia = posts.filter(
      (o) => o.id !== p.id && o.categoria === p.categoria && o.bairro === p.bairro && Date.parse(String(o.created_at)) >= trintaDias,
    ).length
    const interacoes = tabelas.post_apoios.filter((a) => a.post_id === p.id).length
    const comentarios = tabelas.comentarios.filter((c) => c.post_id === p.id).length
    const respostas = tabelas.respostas_oficiais.filter((r) => r.post_id === p.id)
    const ultima = respostas.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0]
    const { user_id, repercussao: _legado, ...resto } = p
    void _legado
    return {
      ...resto,
      user_id: p.anonimo ? null : user_id,
      recorrencia,
      interacoes,
      repercussao: recorrencia + interacoes,
      comentarios,
      status_oficial: ultima ? ultima.status : null,
    }
  })
}

function tabelaParaLer(nome: string): Linha[] {
  if (nome === 'posts_repercussao') return postsRepercussao()
  return tabelas[nome] ?? []
}

const VIEWS_SOMENTE_LEITURA = new Set(['posts_repercussao'])

// ── Filtros e consultas ──────────────────────────────────────────

type Filtro = (linha: Linha) => boolean

class ConsultaMock implements PromiseLike<Resultado> {
  private filtros: Filtro[] = []
  private ordem: { coluna: string; ascendente: boolean } | null = null
  private limite: number | null = null
  private modo: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select'
  private payload: Linha | Linha[] | null = null
  private retornar = false
  private unico: 'single' | 'maybeSingle' | null = null
  private conflito: string | null = null
  private readonly tabela: string

  constructor(tabela: string) {
    this.tabela = tabela
  }

  select(_colunas?: string) {
    if (this.modo === 'select') return this
    this.retornar = true
    return this
  }

  eq(coluna: string, valor: unknown) {
    this.filtros.push((l) => l[coluna] === valor)
    return this
  }
  neq(coluna: string, valor: unknown) {
    this.filtros.push((l) => l[coluna] !== valor)
    return this
  }
  in(coluna: string, valores: unknown[]) {
    this.filtros.push((l) => valores.includes(l[coluna]))
    return this
  }
  is(coluna: string, valor: unknown) {
    this.filtros.push((l) => l[coluna] === valor)
    return this
  }
  gte(coluna: string, valor: string | number) {
    this.filtros.push((l) => String(l[coluna] ?? '') >= String(valor))
    return this
  }
  lte(coluna: string, valor: string | number) {
    this.filtros.push((l) => String(l[coluna] ?? '') <= String(valor))
    return this
  }
  order(coluna: string, opcoes?: { ascending?: boolean }) {
    this.ordem = { coluna, ascendente: opcoes?.ascending !== false }
    return this
  }
  limit(n: number) {
    this.limite = n
    return this
  }
  single() {
    this.unico = 'single'
    return this
  }
  maybeSingle() {
    this.unico = 'maybeSingle'
    return this
  }

  insert(dados: Linha | Linha[]) {
    this.modo = 'insert'
    this.payload = dados
    return this
  }
  upsert(dados: Linha | Linha[], opcoes?: { onConflict?: string }) {
    this.modo = 'upsert'
    this.payload = dados
    this.conflito = opcoes?.onConflict ?? null
    return this
  }
  update(dados: Linha) {
    this.modo = 'update'
    this.payload = dados
    return this
  }
  delete() {
    this.modo = 'delete'
    return this
  }

  private executar(): Resultado {
    try {
      if (VIEWS_SOMENTE_LEITURA.has(this.tabela) && this.modo !== 'select') {
        return { data: null, error: { message: 'View somente leitura.' } }
      }
      const alvo = tabelas[this.tabela]
      if (this.modo === 'select') {
        let linhas = tabelaParaLer(this.tabela).filter((l) => this.filtros.every((f) => f(l)))
        if (this.ordem) {
          const { coluna, ascendente } = this.ordem
          linhas = [...linhas].sort((a, b) => {
            const x = String(a[coluna] ?? '')
            const y = String(b[coluna] ?? '')
            return ascendente ? x.localeCompare(y) : y.localeCompare(x)
          })
        }
        if (this.limite !== null) linhas = linhas.slice(0, this.limite)
        return this.entregar(linhas)
      }

      if (!alvo) return { data: null, error: { message: `Tabela ${this.tabela} não existe na demonstração.` } }

      if (this.modo === 'insert' || this.modo === 'upsert') {
        const lista = Array.isArray(this.payload) ? this.payload : [this.payload as Linha]
        const criadas: Linha[] = []
        for (const item of lista) {
          const existente =
            this.modo === 'upsert' && this.conflito
              ? alvo.find((l) => this.conflito!.split(',').every((c) => l[c.trim()] === item[c.trim()]))
              : undefined
          if (existente) {
            Object.assign(existente, item)
            criadas.push(existente)
            continue
          }
          const linha: Linha = { id: novoId(), created_at: agora(), ...item }
          alvo.push(linha)
          criadas.push(linha)
        }
        return this.entregar(criadas)
      }

      const alvos = alvo.filter((l) => this.filtros.every((f) => f(l)))
      if (this.modo === 'update') {
        alvos.forEach((l) => Object.assign(l, this.payload))
        return this.entregar(alvos)
      }
      // delete
      tabelas[this.tabela] = alvo.filter((l) => !alvos.includes(l))
      return this.entregar(alvos)
    } catch (erro) {
      return { data: null, error: { message: erro instanceof Error ? erro.message : 'Erro na demonstração.' } }
    }
  }

  private entregar(linhas: Linha[]): Resultado {
    if (this.unico) {
      if (linhas.length === 0 && this.unico === 'maybeSingle') return { data: null, error: null }
      if (linhas.length !== 1) return { data: null, error: { message: 'Nenhuma linha encontrada.' } }
      return { data: linhas[0], error: null }
    }
    if (this.modo !== 'select' && !this.retornar) return { data: null, error: null }
    return { data: linhas, error: null }
  }

  then<T1 = Resultado, T2 = never>(
    ok?: ((valor: Resultado) => T1 | PromiseLike<T1>) | null,
    falha?: ((motivo: unknown) => T2 | PromiseLike<T2>) | null,
  ): Promise<T1 | T2> {
    return Promise.resolve(this.executar()).then(ok, falha)
  }
}

// ── Sessão e autenticação ────────────────────────────────────────

type Usuario = { id: string; email: string; user_metadata: { nome?: string }; app_metadata: Record<string, unknown>; aud: string; created_at: string }
type Sessao = { access_token: string; token_type: string; user: Usuario }

const senhas: Record<string, string> = {
  [CONTAS_DEMO.cidada.email]: SENHA_DEMO,
  [CONTAS_DEMO.gestor.email]: SENHA_DEMO,
}
const emailDaConta: Record<string, string> = {
  [ID_CIDADA]: CONTAS_DEMO.cidada.email,
  [MOCK_ORGAO_ID]: CONTAS_DEMO.gestor.email,
}

function lerSessao(): Sessao | null {
  try {
    const bruto = typeof localStorage !== 'undefined' ? localStorage.getItem(SESSAO_KEY) : null
    return bruto ? (JSON.parse(bruto) as Sessao) : null
  } catch {
    return null
  }
}

let sessaoAtual: Sessao | null = lerSessao()
const ouvintesAuth = new Set<(evento: string, sessao: Sessao | null) => void>()

function gravarSessao(nova: Sessao | null, evento: string) {
  sessaoAtual = nova
  if (typeof localStorage !== 'undefined') {
    if (nova) localStorage.setItem(SESSAO_KEY, JSON.stringify(nova))
    else localStorage.removeItem(SESSAO_KEY)
  }
  ouvintesAuth.forEach((o) => o(evento, nova))
}

function sessaoPara(usuario: Usuario): Sessao {
  return { access_token: `demo-${usuario.id}`, token_type: 'bearer', user: usuario }
}

function usuarioDoPerfil(id: string, email: string, nome?: string): Usuario {
  return { id, email, user_metadata: { nome }, app_metadata: {}, aud: 'authenticated', created_at: agora() }
}

const auth = {
  async getSession() {
    return { data: { session: sessaoAtual }, error: null }
  },
  onAuthStateChange(callback: (evento: string, sessao: Sessao | null) => void) {
    ouvintesAuth.add(callback)
    // Como o Supabase de verdade, avisa o estado atual logo ao assinar.
    setTimeout(() => callback('INITIAL_SESSION', sessaoAtual), 0)
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            ouvintesAuth.delete(callback)
          },
        },
      },
    }
  },
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const e = email.trim().toLowerCase()
    if (senhas[e] === undefined || senhas[e] !== password) {
      return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } }
    }
    const id = e === CONTAS_DEMO.gestor.email ? MOCK_ORGAO_ID : ID_CIDADA
    const sessao = sessaoPara(usuarioDoPerfil(id, e, id === MOCK_ORGAO_ID ? CONTAS_DEMO.gestor.nome : CONTAS_DEMO.cidada.nome))
    gravarSessao(sessao, 'SIGNED_IN')
    return { data: { session: sessao, user: sessao.user }, error: null }
  },
  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: { nome?: string } } }) {
    const e = email.trim().toLowerCase()
    if (senhas[e] !== undefined || emailDaConta[e] !== undefined || Object.values(emailDaConta).includes(e)) {
      return { data: { session: null, user: null }, error: { message: 'User already registered' } }
    }
    if (password.length < 6) {
      return { data: { session: null, user: null }, error: { message: 'Password should be at least 6 characters.' } }
    }
    const id = novoId()
    const nome = options?.data?.nome ?? e
    senhas[e] = password
    emailDaConta[id] = e
    tabelas.profiles.push({ id, nome, apelido: null, bairro: null, bio: null, institucional_verificado: false, orgao_nome: null, created_at: agora() })
    const sessao = sessaoPara(usuarioDoPerfil(id, e, nome))
    gravarSessao(sessao, 'SIGNED_IN')
    return { data: { session: sessao, user: sessao.user }, error: null }
  },
  async signOut() {
    gravarSessao(null, 'SIGNED_OUT')
    return { error: null }
  },
}

// ── Cliente ──────────────────────────────────────────────────────

const canalMock = {
  on() {
    return this
  },
  subscribe() {
    return this
  },
}

export const supabaseMock = {
  from(tabela: string) {
    return new ConsultaMock(tabela)
  },
  rpc(_nome: string, _args?: Linha) {
    return Promise.resolve<Resultado>({ data: null, error: { message: 'Indisponível na demonstração.' } })
  },
  auth,
  channel(_nome: string) {
    return canalMock
  },
  removeChannel(_canal: unknown) {
    return Promise.resolve('ok')
  },
  storage: {
    from(_bucket: string) {
      return {
        upload: async () => ({ data: null, error: { message: 'Envio de fotos indisponível na demonstração.' } }),
        getPublicUrl: (_caminho: string) => ({ data: { publicUrl: '' } }),
      }
    },
  },
}
