import type { MouseEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

// Card que inclina em 3D seguindo o mouse, com um brilho onde está o cursor.
// O mesmo efeito dos cards da página pública de Projetos.
export default function Inclinavel({ children, className = '', graus = 6 }: { children: ReactNode; className?: string; graus?: number }) {
  const reduzir = useReducedMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(my, [0, 1], [graus, -graus]), { stiffness: 260, damping: 22 })
  const rotateY = useSpring(useTransform(mx, [0, 1], [-graus, graus]), { stiffness: 260, damping: 22 })
  const brilho = useTransform(
    [mx, my],
    ([x, y]: number[]) => `radial-gradient(320px circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.22), transparent 60%)`,
  )

  function mover(e: MouseEvent<HTMLDivElement>) {
    const caixa = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - caixa.left) / caixa.width)
    my.set((e.clientY - caixa.top) / caixa.height)
  }

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        onMouseMove={reduzir ? undefined : mover}
        onMouseLeave={() => {
          mx.set(0.5)
          my.set(0.5)
        }}
        style={reduzir ? undefined : { rotateX, rotateY }}
        className={`relative h-full ${className}`}
      >
        {children}
        {!reduzir && <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]" style={{ background: brilho }} />}
      </motion.div>
    </div>
  )
}
