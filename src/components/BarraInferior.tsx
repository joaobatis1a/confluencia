import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useEhGestor } from '../context/useEhGestor'
import { useNotificacoes } from './useNotificacoes'
import { useCelular } from './useCelular'

// Telas que já têm a própria barra de ação embaixo (formulários) ou são de tela cheia.
const SEM_BARRA = [/^\/$/, /^\/entrar/, /^\/feed\/novo/, /^\/projetos\/novo/]

const Ic = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
)

interface Aba {
  to: string
  rotulo: string
  icone: ReactNode
  ativa: (p: string) => boolean
  badge?: number
}

// Navegação do celular: abas fixas embaixo, ao alcance do polegar, no lugar da
// pílula do topo e do botão flutuante (que cobria cartões e botões).
// No meio, a ação principal de cada conta: relatar (população) ou criar
// projeto (órgão). A aba ativa ganha um fundo amarelo que desliza entre elas.
export default function BarraInferior() {
  const { user } = useAuth()
  const ehGestor = useEhGestor()
  const celular = useCelular()
  const { pathname } = useLocation()
  const visivel = celular && Boolean(user) && !SEM_BARRA.some((r) => r.test(pathname))

  // As telas descontam a altura da barra por esta variável (ex.: o mapa do Feed).
  useEffect(() => {
    document.documentElement.classList.toggle('com-barra-inferior', visivel)
    return () => document.documentElement.classList.remove('com-barra-inferior')
  }, [visivel])

  if (!visivel || !user) return null
  return <Barra ehGestor={ehGestor} pathname={pathname} perfil={`/u/${user.id}`} />
}

function Barra({ ehGestor, pathname, perfil }: { ehGestor: boolean; pathname: string; perfil: string }) {
  const { naoLidas } = useNotificacoes()

  const esquerda: Aba[] = [
    {
      to: '/feed',
      rotulo: ehGestor ? 'Relatos' : 'Feed',
      ativa: (p) => p.startsWith('/feed'),
      icone: (
        <Ic>
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </Ic>
      ),
    },
    {
      to: '/projetos',
      rotulo: 'Projetos',
      ativa: (p) => p.startsWith('/projetos'),
      icone: (
        <Ic>
          <path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" />
        </Ic>
      ),
    },
  ]
  const direita: Aba[] = [
    {
      to: '/notificacoes',
      rotulo: 'Avisos',
      ativa: (p) => p.startsWith('/notificacoes'),
      badge: naoLidas,
      icone: (
        <Ic>
          <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </Ic>
      ),
    },
    {
      to: perfil,
      rotulo: 'Perfil',
      ativa: (p) => p.startsWith('/u/') || p.startsWith('/perfil'),
      icone: (
        <Ic>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </Ic>
      ),
    },
  ]
  const acao = ehGestor ? { to: '/projetos/novo', rotulo: 'Novo projeto' } : { to: '/feed/novo', rotulo: 'Relatar' }

  return (
    <motion.nav
      aria-label="Navegação principal"
      initial={{ y: 90 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      className="fixed inset-x-0 bottom-0 z-[1000] border-t border-grafite-200/80 bg-grafite-50/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
        {esquerda.map((a) => (
          <ItemAba key={a.to} aba={a} ativa={a.ativa(pathname)} />
        ))}
        <div className="flex justify-center">
          <Link
            to={acao.to}
            aria-label={acao.rotulo}
            className="relative -mt-7 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-amarelo-500 text-grafite-900 shadow-[0_14px_28px_-10px_rgba(245,184,0,0.95),0_4px_10px_-4px_rgba(27,24,19,0.35)] ring-[5px] ring-grafite-50 transition-transform active:scale-90"
          >
            {ehGestor ? (
              <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width={28} height={28} aria-hidden>
                <path d="M12 22s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12Z" fill="#1b1813" />
                <path d="M12 6.5v7M8.5 10h7" stroke="#f5b800" strokeWidth={2.4} strokeLinecap="round" />
              </svg>
            )}
          </Link>
        </div>
        {direita.map((a) => (
          <ItemAba key={a.to} aba={a} ativa={a.ativa(pathname)} />
        ))}
      </div>
    </motion.nav>
  )
}

function ItemAba({ aba, ativa }: { aba: Aba; ativa: boolean }) {
  return (
    <Link
      to={aba.to}
      aria-current={ativa ? 'page' : undefined}
      aria-label={aba.badge ? `${aba.rotulo}: ${aba.badge} não lidas` : undefined}
      className="relative flex h-full flex-col items-center justify-center gap-0.5 active:scale-95"
    >
      <span className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${ativa ? 'text-grafite-900' : 'text-grafite-500'}`}>
        {ativa && (
          <motion.span
            layoutId="aba-ativa"
            className="absolute inset-0 rounded-full bg-amarelo-500/90"
            transition={{ type: 'spring', stiffness: 480, damping: 34 }}
          />
        )}
        <span className="relative">{aba.icone}</span>
        <AnimatePresence>
          {Boolean(aba.badge) && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute right-2 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-grafite-50 bg-status-vermelho-500 px-1 text-[9px] font-bold text-white"
            >
              {aba.badge! > 9 ? '9+' : aba.badge}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className={`text-[11px] font-semibold ${ativa ? 'text-grafite-900' : 'text-grafite-500'}`}>{aba.rotulo}</span>
    </Link>
  )
}
