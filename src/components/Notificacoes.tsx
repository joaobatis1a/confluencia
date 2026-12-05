import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useNotificacoes } from './useNotificacoes'

// Sino da barra: mostra quantas notificações não foram lidas e leva para a
// tela dedicada (/notificacoes), onde dá para ler, filtrar e marcar.
export default function Notificacoes() {
  const { disponivel, naoLidas } = useNotificacoes()
  if (!disponivel) return null

  return (
    <NavLink
      to="/notificacoes"
      aria-label={naoLidas ? `Notificações: ${naoLidas} não lidas` : 'Notificações'}
      className={({ isActive }) =>
        `relative flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
          isActive ? 'border-amarelo-500 bg-amarelo-50' : 'border-grafite-200 bg-white hover:border-grafite-300'
        }`
      }
    >
      <motion.svg
        key={naoLidas}
        viewBox="0 0 24 24"
        width={19}
        height={19}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-grafite-900"
        animate={naoLidas ? { rotate: [0, -14, 12, -8, 6, 0] } : {}}
        transition={{ duration: 0.7 }}
        aria-hidden
      >
        <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9Z" />
        <path d="M10 19a2 2 0 0 0 4 0" />
      </motion.svg>
      <AnimatePresence>
        {naoLidas > 0 && (
          <motion.span
            key="badge"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 18 }}
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-status-vermelho-500 px-1 text-[10px] font-bold text-white"
          >
            {naoLidas > 9 ? '9+' : naoLidas}
          </motion.span>
        )}
      </AnimatePresence>
    </NavLink>
  )
}
