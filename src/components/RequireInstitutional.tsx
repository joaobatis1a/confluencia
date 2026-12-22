import type { ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { Card } from './ui'

/**
 * Protege /projetos/novo — só quem tem profiles.institucional_verificado = true
 * pode ver. Isso é a checagem no frontend (UX: mensagem clara em vez de tela
 * vazia); a proteção que realmente importa é o RLS no banco
 * (supabase/migrations/0004_rls_policies.sql), que bloqueia a leitura/escrita
 * mesmo que alguém pule essa tela.
 */
export default function RequireInstitutional({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return <div className="max-w-md mx-auto px-4 py-16 text-sm text-grafite-500">Carregando...</div>
  }

  if (!user || !profile?.institucional_verificado) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <Card>
          <p className="text-sm text-grafite-900 font-medium mb-1">Acesso restrito</p>
          <p className="text-sm text-grafite-500">
            Esta área é só para contas de órgãos públicos verificadas. Se você representa um
            órgão do Recife, fale com a equipe do Confluência para verificar a sua conta.
          </p>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
