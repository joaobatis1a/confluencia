import { useEffect, type ReactNode } from 'react'
import { motion, useDragControls } from 'framer-motion'

// Folha que sobe de baixo no celular (detalhe de um relato, por exemplo):
// entra deslizando com mola, tem uma alça para arrastar para baixo e fechar,
// e trava a rolagem da página por trás enquanto está aberta.
// Use dentro de <AnimatePresence> para a saída também deslizar.
export default function FolhaCelular({ onFechar, children }: { onFechar: () => void; children: ReactNode }) {
  const arraste = useDragControls()

  useEffect(() => {
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    document.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = antes
      document.removeEventListener('keydown', esc)
    }
  }, [onFechar])

  return (
    <motion.div
      className="fixed inset-0 z-[2000] flex items-end bg-grafite-900/50 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onFechar}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92svh] w-full overflow-hidden rounded-t-[28px] bg-grafite-50 shadow-[0_-20px_50px_-20px_rgba(27,24,19,0.5)]"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 38 }}
        drag="y"
        dragListener={false}
        dragControls={arraste}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onFechar()
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          onPointerDown={(e) => arraste.start(e)}
          className="absolute inset-x-0 top-0 z-10 flex h-7 cursor-grab touch-none justify-center pt-2.5 active:cursor-grabbing"
        >
          <span aria-hidden className="h-1.5 w-11 rounded-full bg-grafite-300" />
        </div>
        <div className="max-h-[92svh] overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] [scrollbar-width:none]">{children}</div>
      </motion.div>
    </motion.div>
  )
}
