import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Topografia from '../components/Topografia'

// Endereço que não existe: antes a tela ficava em branco.
export default function PaginaNaoEncontrada() {
  return (
    <main className="relative flex min-h-[calc(100svh-57px-var(--barra-inferior))] items-center justify-center overflow-hidden px-6 py-16">
      <Topografia semente={2.7} animada className="pointer-events-none absolute inset-0 h-full w-full text-grafite-900/[0.07]" />
      <div className="relative text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="font-heading text-[clamp(5rem,22vw,11rem)] font-extrabold leading-none tracking-[-0.05em] text-grafite-900"
        >
          4<span className="text-amarelo-500">0</span>4
        </motion.p>
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }} className="mt-2 font-heading text-2xl font-extrabold text-grafite-900 sm:text-3xl">
          Essa rua não está no mapa
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mx-auto mt-2 max-w-sm text-grafite-700">
          O endereço que você abriu não existe ou mudou de lugar.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }} className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/feed" className="rounded-full bg-amarelo-500 px-6 py-3 text-sm font-bold text-grafite-900 shadow-[0_10px_22px_-12px_rgba(245,184,0,0.9)] transition-transform hover:-translate-y-0.5">
            Ir para o mapa
          </Link>
          <Link to="/" className="rounded-full bg-white px-6 py-3 text-sm font-bold text-grafite-900 ring-1 ring-grafite-300 transition-colors hover:bg-grafite-100">
            Página inicial
          </Link>
        </motion.div>
      </div>
    </main>
  )
}
