import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { formatRelativo } from '../../lib/repercussao'
import { ICONE_NOTIFICACAO, useNotificacoes, type Notificacao } from '../../components/useNotificacoes'

const SUAVE = [0.22, 1, 0.36, 1] as const
const MOLA = { type: 'spring', stiffness: 380, damping: 34 } as const

type Filtro = 'todas' | 'nao-lidas' | Notificacao['tipo']

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'nao-lidas', rotulo: 'Não lidas' },
  { valor: 'resposta_oficial', rotulo: 'Do órgão' },
  { valor: 'comentario', rotulo: 'Comentários' },
  { valor: 'apoio', rotulo: 'Apoios' },
  { valor: 'novo_relato_bairro', rotulo: 'Meus bairros' },
]

const TIPO_ROTULO: Record<Notificacao['tipo'], string> = {
  resposta_oficial: 'Resposta do órgão',
  comentario: 'Comentário',
  apoio: 'Apoio',
  novo_relato_bairro: 'Relato no seu bairro',
}

// Agrupa por dia, do mais novo ao mais antigo.
function grupoDoDia(iso: string) {
  const dias = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000)
  if (dias <= 0) return 'Hoje'
  if (dias === 1) return 'Ontem'
  if (dias <= 7) return 'Esta semana'
  return 'Antes'
}
const ORDEM_GRUPOS = ['Hoje', 'Ontem', 'Esta semana', 'Antes']

// Tela de notificações: tudo o que aconteceu com seus relatos e bairros,
// agrupado por dia, com filtros e ações (abrir, marcar como lida ou não lida).
export default function NotificacoesPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { lista, disponivel, naoLidas, marcarLida, marcarNaoLida, marcarTodas } = useNotificacoes(100)
  const [filtro, setFiltro] = useState<Filtro>('todas')

  const visiveis = useMemo(
    () => lista.filter((n) => (filtro === 'todas' ? true : filtro === 'nao-lidas' ? !n.lida : n.tipo === filtro)),
    [lista, filtro],
  )
  const grupos = useMemo(() => {
    const mapa = new Map<string, Notificacao[]>()
    for (const n of visiveis) {
      const g = grupoDoDia(n.created_at)
      mapa.set(g, [...(mapa.get(g) ?? []), n])
    }
    return ORDEM_GRUPOS.filter((g) => mapa.has(g)).map((g) => ({ nome: g, itens: mapa.get(g)! }))
  }, [visiveis])

  if (loading) return <div className="min-h-[60vh]" />
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <h1 className="font-heading text-4xl font-extrabold text-grafite-900">Entre para ver suas notificações</h1>
        <Link to="/entrar" className="mt-6 inline-flex rounded-full bg-amarelo-500 px-6 py-3 font-bold text-grafite-900">
          Entrar
        </Link>
      </div>
    )
  }

  function abrir(n: Notificacao) {
    if (!n.lida) marcarLida(n.id)
    if (n.link) navigate(n.link)
  }

  const contar = (f: Filtro) => lista.filter((n) => (f === 'todas' ? true : f === 'nao-lidas' ? !n.lida : n.tipo === f)).length

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: SUAVE }} className="text-xs font-bold uppercase tracking-[0.2em] text-amarelo-700">
        Central de avisos
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05, ease: SUAVE }}
        className="mt-2 font-heading text-4xl font-extrabold leading-none tracking-[-0.02em] text-grafite-900 sm:text-6xl"
      >
        Notificações
      </motion.h1>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-8">
        {/* Lateral: resumo e filtros */}
        <aside className="space-y-3 lg:sticky lg:top-24 lg:space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: SUAVE }}
            className="flex items-center justify-between gap-4 overflow-hidden rounded-[28px] bg-amarelo-500 px-5 py-4 text-grafite-900 lg:block lg:p-6"
          >
            <div>
            {/* o número troca rolando, como um contador de placar */}
            <p className="relative h-12 overflow-hidden font-heading text-5xl font-extrabold leading-none tabular-nums lg:h-[3.75rem] lg:text-6xl" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={naoLidas}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.45, ease: SUAVE }}
                  className="block"
                >
                  {naoLidas}
                </motion.span>
              </AnimatePresence>
            </p>
            <p className="mt-1 text-sm font-semibold lg:text-base">{naoLidas === 1 ? 'aviso novo' : 'avisos novos'}</p>
            </div>
            <AnimatePresence mode="wait" initial={false}>
            {naoLidas > 0 ? (
              <motion.button
                key="marcar"
                type="button"
                onClick={marcarTodas}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: SUAVE }}
                whileTap={{ scale: 0.97 }}
                className="shrink-0 rounded-full bg-grafite-900 px-4 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 lg:mt-5 lg:w-full lg:px-5 lg:py-3"
              >
                Marcar todas como lidas
              </motion.button>
            ) : (
              <motion.p
                key="em-dia"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: SUAVE }}
                className="flex shrink-0 items-center gap-2 text-sm font-semibold lg:mt-5"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-grafite-900 text-[11px] text-amarelo-500" aria-hidden>
                  ✓
                </span>
                Tudo em dia
              </motion.p>
            )}
            </AnimatePresence>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: SUAVE }}
            role="radiogroup"
            aria-label="Filtrar notificações"
            className="flex flex-nowrap gap-1 overflow-x-auto rounded-full bg-white p-1.5 ring-1 ring-grafite-200 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-[28px] lg:p-2">
            {FILTROS.map((f) => {
              const ativo = filtro === f.valor
              return (
                <button
                  key={f.valor}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => setFiltro(f.valor)}
                  className={`relative flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-full px-4 py-2 text-left lg:gap-3 lg:py-2.5 text-sm font-semibold transition-colors duration-300 lg:rounded-2xl ${
                    ativo ? 'text-white' : 'text-grafite-700 hover:bg-grafite-100'
                  }`}
                >
                  {/* o fundo escuro desliza de um filtro para o outro */}
                  {ativo && <motion.span layoutId="notif-filtro" className="absolute inset-0 rounded-full bg-grafite-900 lg:rounded-2xl" transition={MOLA} />}
                  <span className="relative">{f.rotulo}</span>
                  <span className={`relative rounded-full px-2 text-xs tabular-nums transition-colors duration-300 ${ativo ? 'bg-white/20' : 'bg-grafite-100 text-grafite-500'}`}>{contar(f.valor)}</span>
                </button>
              )
            })}
          </motion.div>
        </aside>

        <div className="min-w-0">
      <AnimatePresence mode="wait" initial={false}>
      {!disponivel ? (
        <motion.p key="indisponivel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[24px] bg-grafite-100 p-6 text-sm text-grafite-700">As notificações não estão disponíveis agora. Tente de novo em instantes.</motion.p>
      ) : visiveis.length === 0 ? (
        <motion.div
          key={`vazio-${filtro}`}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: SUAVE }}
          className="rounded-[28px] border-2 border-dashed border-grafite-200 bg-white/60 px-6 py-16 text-center"
        >
          <p className="text-4xl" aria-hidden>
            🔔
          </p>
          <p className="mt-3 font-heading text-2xl font-extrabold text-grafite-900">{lista.length === 0 ? 'Nada por aqui ainda' : 'Nada neste filtro'}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-grafite-500">
            {lista.length === 0
              ? 'Você é avisado quando o órgão responder seus relatos, alguém comentar ou apoiar, e quando sair relato novo nos bairros que você segue.'
              : 'Escolha outro filtro para ver mais avisos.'}
          </p>
          {lista.length > 0 && (
            <button type="button" onClick={() => setFiltro('todas')} className="mt-5 rounded-full bg-amarelo-500 px-5 py-2 text-sm font-bold text-grafite-900">
              Ver todas
            </button>
          )}
        </motion.div>
      ) : (
        <motion.div
          key={`lista-${filtro}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: SUAVE }}
          className="space-y-9"
        >
          {grupos.map((g) => (
            <section key={g.nome} aria-label={g.nome}>
              <h2 className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-grafite-500">
                {g.nome} <span className="h-px flex-1 bg-grafite-200" />
              </h2>
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {g.itens.map((n, i) => (
                    <motion.li
                      key={n.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -24, transition: { duration: 0.25 } }}
                      transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.05, ease: SUAVE, layout: MOLA }}
                      className={`group flex items-start gap-4 rounded-[24px] p-4 ring-1 transition-[background-color,box-shadow,--tw-ring-color] duration-500 hover:shadow-[0_18px_36px_-24px_rgba(27,24,19,0.45)] ${
                        n.lida ? 'bg-white ring-grafite-200' : 'bg-amarelo-50 ring-amarelo-300'
                      }`}
                    >
                      <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-xl ${ICONE_NOTIFICACAO[n.tipo].cor}`} aria-hidden>
                        {ICONE_NOTIFICACAO[n.tipo].emoji}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold uppercase tracking-[0.08em] text-grafite-500">
                          {TIPO_ROTULO[n.tipo]}
                          <span aria-hidden>·</span>
                          <span className="font-semibold normal-case tracking-normal">{formatRelativo(n.created_at)}</span>
                          <AnimatePresence initial={false}>
                            {!n.lida && (
                              <motion.span
                                key="nova"
                                initial={{ opacity: 0, scale: 0.6 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.6 }}
                                transition={MOLA}
                                className="rounded-full bg-amarelo-500 px-2 py-0.5 text-[10px] text-grafite-900"
                              >
                                nova
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </p>
                        <p className="mt-1 text-base font-semibold leading-snug text-grafite-900">{n.titulo}</p>
                        {n.texto && <p className="mt-1 text-sm text-grafite-700">{n.texto}</p>}
                        <div className="mt-3 flex flex-wrap gap-2">
                          {n.link && (
                            <button type="button" onClick={() => abrir(n)} className="rounded-full bg-grafite-900 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-amarelo-500 hover:text-grafite-900">
                              Abrir →
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => (n.lida ? marcarNaoLida(n.id) : marcarLida(n.id))}
                            className="rounded-full px-3 py-1.5 text-xs font-bold text-grafite-700 ring-1 ring-grafite-300 transition-colors hover:bg-grafite-100"
                          >
                            {n.lida ? 'Marcar como não lida' : 'Marcar como lida'}
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}
        </motion.div>
      )}
      </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
