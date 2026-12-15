import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { CONTAS_DEMO, SENHA_DEMO } from '../../lib/contasDemo'
import Topografia from '../../components/Topografia'

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
)

const ICO = {
  cidada: (
    <Svg>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Svg>
  ),
  orgao: (
    <Svg>
      <path d="M3 10 12 4l9 6M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 21h18" />
    </Svg>
  ),
}

const CONTAS = [
  { ...CONTAS_DEMO.cidada, icone: ICO.cidada, titulo: 'Moradora', faz: 'Relata, apoia, comenta e vota', cor: 'bg-amarelo-100 text-amarelo-900' },
  { ...CONTAS_DEMO.gestor, icone: ICO.orgao, titulo: 'Órgão público', faz: 'Responde relatos e publica projetos', cor: 'bg-status-azul-50 text-status-azul-700' },
]

// Entrar — segundo passo do fluxo (landing → entrar → app). Este é o MVP: o
// cadastro está fechado e quem quiser conhecer o sistema usa uma das contas de
// demonstração, a um clique. Lado esquerdo: escolha de conta; lado direito:
// o painel da marca com as curvas de nível se mexendo.
export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [entrando, setEntrando] = useState<string | null>(null)

  async function entrar(deEmail: string, deSenha: string) {
    setEntrando(deEmail)
    setError(null)
    const { error } = await signIn(deEmail, deSenha)
    setEntrando(null)
    if (error) {
      setError(error)
      return
    }
    navigate('/feed')
  }

  return (
    <div className="grid min-h-[100svh] bg-grafite-50 lg:h-[100svh] lg:grid-cols-[1fr_1fr] lg:overflow-hidden">
      {/* Esquerda: escolha de conta */}
      <main className="flex flex-col px-6 py-8 sm:px-12 lg:h-[100svh] lg:overflow-y-auto lg:px-16 lg:py-10">
        {/* Topo: voltar no canto esquerdo, alinhado ao título; no celular a marca fica à direita */}
        <div className="mx-auto flex min-h-10 w-full max-w-lg items-center justify-between">
          <Link to="/" className="text-sm font-bold text-grafite-700 hover:underline">
            ← Voltar para o início
          </Link>
          <Link to="/" className="flex items-center gap-2.5 font-heading text-xl font-extrabold text-grafite-900 lg:hidden">
            <img src="/logo.png" alt="" className="h-10 w-10" /> Confluência
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-8">
          <h1 className="font-heading text-[clamp(2.4rem,4.4vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-grafite-900">
            Quem você quer ser <span className="font-serif font-normal italic text-amarelo-700">hoje?</span>
          </h1>
          <p className="mt-3 text-lg text-grafite-500">Escolha uma conta para entrar.</p>

          <ul className="mt-7 space-y-3">
            {CONTAS.map((c, i) => (
              <motion.li key={c.email} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08 }}>
                <button
                  type="button"
                  onClick={() => entrar(c.email, SENHA_DEMO)}
                  aria-label={`Entrar como ${c.papel.toLowerCase()}`}
                  disabled={entrando !== null}
                  className="group flex w-full items-center gap-4 rounded-[28px] border border-grafite-200 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:border-amarelo-500 hover:shadow-[0_18px_30px_-20px_rgba(245,184,0,0.9)] disabled:opacity-60"
                >
                  <span className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl p-3.5 ${c.cor}`}>{c.icone}</span>
                  <span className="min-w-0 flex-1">
                    <b className="block font-heading text-lg text-grafite-900">{c.titulo}</b>
                    <span className="block text-grafite-500">{entrando === c.email ? 'Entrando…' : c.faz}</span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-grafite-500/80">{c.email}</span>
                  </span>
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-grafite-100 transition-all group-hover:rotate-[-45deg] group-hover:bg-amarelo-500">→</span>
                </button>
              </motion.li>
            ))}

          </ul>

          {error && <p role="alert" className="mt-4 rounded-2xl bg-status-vermelho-50 px-4 py-3 text-sm text-status-vermelho-700">{error}</p>}

        </div>

      </main>

      {/* Direita: o painel da marca, com as curvas de nível e as linhas que correm */}
      <aside className="relative hidden overflow-hidden bg-amarelo-500 lg:flex lg:h-[100svh] lg:flex-col lg:justify-between lg:p-12">
        <Topografia semente={4.4} animada className="absolute inset-0 h-full w-full text-grafite-900/15" />
        <Link to="/" className="relative flex items-center gap-2.5 font-heading text-lg font-extrabold text-grafite-900">
          <img src="/logo.png" alt="" className="h-10 w-10" /> Confluência
        </Link>
        <div className="relative">
          <h2 className="font-heading text-[clamp(3rem,5.5vw,6rem)] font-extrabold leading-[0.88] tracking-[-0.04em] text-grafite-900">
            Sua cidade
            <br />
            <span className="font-serif font-normal italic tracking-[-0.02em]">tem voz.</span>
          </h2>
          <p className="mt-6 max-w-sm text-lg text-grafite-900/80">
            Relate o que vê na rua, apoie vizinhos, vote nos projetos e acompanhe cada obra até a entrega.
          </p>
        </div>
      </aside>
    </div>
  )
}
