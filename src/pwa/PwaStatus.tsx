import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRegisterSW } from 'virtual:pwa-register/react'

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const ligar = () => setOnline(true)
    const desligar = () => setOnline(false)
    window.addEventListener('online', ligar)
    window.addEventListener('offline', desligar)
    return () => {
      window.removeEventListener('online', ligar)
      window.removeEventListener('offline', desligar)
    }
  }, [])
  return online
}

// Tudo do PWA que aparece na tela: aviso de nova versão, "pronto para usar
// offline" e faixa de sem conexão. Instalar fica no menu da conta, sem card.
export default function PwaStatus() {
  const online = useOnline()
  const [avisoOffline, setAvisoOffline] = useState(true)
  const {
    needRefresh: [novaVersao, setNovaVersao],
    offlineReady: [prontoOffline, setProntoOffline],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      // Procura versão nova a cada hora com o app aberto.
      if (registro) setInterval(() => registro.update().catch(() => {}), 60 * 60 * 1000)
    },
  })

  // "Pronto para offline" some sozinho.
  useEffect(() => {
    if (!prontoOffline) return
    const t = setTimeout(() => setProntoOffline(false), 5000)
    return () => clearTimeout(t)
  }, [prontoOffline, setProntoOffline])

  useEffect(() => {
    if (online) return
    // reabre o aviso a cada vez que a conexão cai
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAvisoOffline(true)
  }, [online])

  return (
    <>
      <AnimatePresence>
        {!online && avisoOffline && (
          <motion.div
            role="status"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            className="fixed inset-x-0 top-0 z-[3000] flex items-center justify-center gap-3 bg-grafite-900 px-4 py-2 text-sm font-semibold text-white"
          >
            <span className="h-2 w-2 rounded-full bg-status-vermelho-500" aria-hidden />
            Sem conexão. Você vê o que já abriu; relatos e votos precisam de internet.
            <button type="button" onClick={() => setAvisoOffline(false)} className="rounded-full px-2 text-white/70 hover:text-white" aria-label="Fechar aviso">
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ bottom: 'calc(var(--barra-inferior) + 1rem)' }}
        className="pointer-events-none fixed inset-x-0 z-[3000] flex flex-col items-center gap-3 px-4">
        <AnimatePresence>
          {novaVersao && (
            <motion.div
              key="versao"
              role="alert"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="pointer-events-auto flex max-w-md items-center gap-4 rounded-full bg-grafite-900 py-2.5 pl-5 pr-2.5 text-sm text-white shadow-[0_20px_40px_-16px_rgba(27,24,19,0.7)]"
            >
              <span>
                <b>Nova versão disponível.</b> Atualize para ver as novidades.
              </span>
              <button type="button" onClick={() => updateServiceWorker(true)} className="rounded-full bg-amarelo-500 px-4 py-2 font-bold text-grafite-900">
                Atualizar
              </button>
              <button type="button" onClick={() => setNovaVersao(false)} className="px-1 text-white/70 hover:text-white" aria-label="Agora não">
                ×
              </button>
            </motion.div>
          )}
          {prontoOffline && (
            <motion.p
              key="offline"
              role="status"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              className="pointer-events-auto rounded-full bg-status-verde-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
            >
              Pronto: o Confluência já abre sem internet.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
