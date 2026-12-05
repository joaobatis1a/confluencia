import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export interface Notificacao {
  id: string
  tipo: 'resposta_oficial' | 'comentario' | 'apoio' | 'novo_relato_bairro'
  titulo: string
  texto: string | null
  link: string | null
  lida: boolean
  created_at: string
}

export const ICONE_NOTIFICACAO: Record<Notificacao['tipo'], { emoji: string; cor: string }> = {
  resposta_oficial: { emoji: '🏛', cor: 'bg-status-azul-50' },
  comentario: { emoji: '💬', cor: 'bg-amarelo-100' },
  apoio: { emoji: '♥', cor: 'bg-categoria-rosa-50' },
  novo_relato_bairro: { emoji: '📍', cor: 'bg-status-verde-50' },
}

// Notificações (tabela `notificacoes`, 0008): criadas pelo banco quando o
// órgão responde, alguém comenta/apoia seu relato ou sai relato novo num
// bairro seguido. Chegam em tempo real (Supabase Realtime).
export function useNotificacoes(limite = 30) {
  const { user } = useAuth()
  const [lista, setLista] = useState<Notificacao[]>([])
  const [disponivel, setDisponivel] = useState(false)

  const carregar = useCallback(async () => {
    if (!user) return
    const { data, error } = await supabase
      .from('notificacoes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limite)
    setDisponivel(!error)
    if (!error) setLista((data ?? []) as Notificacao[])
  }, [user, limite])

  useEffect(() => {
    if (!user) return
    let ativo = true
    queueMicrotask(() => {
      if (ativo) carregar()
    })
    const canal = supabase
      .channel(`notificacoes-${user.id}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notificacoes', filter: `user_id=eq.${user.id}` },
        (payload) => {
          if (ativo) setLista((atual) => [payload.new as Notificacao, ...atual].slice(0, limite))
        },
      )
      .subscribe()
    return () => {
      ativo = false
      supabase.removeChannel(canal)
    }
  }, [user, carregar, limite])

  async function marcarLida(id: string) {
    setLista((atual) => atual.map((n) => (n.id === id ? { ...n, lida: true } : n)))
    await supabase.from('notificacoes').update({ lida: true }).eq('id', id)
  }

  async function marcarNaoLida(id: string) {
    setLista((atual) => atual.map((n) => (n.id === id ? { ...n, lida: false } : n)))
    await supabase.from('notificacoes').update({ lida: false }).eq('id', id)
  }

  async function marcarTodas() {
    if (!user) return
    setLista((atual) => atual.map((n) => ({ ...n, lida: true })))
    await supabase.from('notificacoes').update({ lida: true }).eq('user_id', user.id).eq('lida', false)
  }

  return { lista, disponivel, naoLidas: lista.filter((n) => !n.lida).length, marcarLida, marcarNaoLida, marcarTodas, carregar }
}

