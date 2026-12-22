import { useAuth } from './AuthContext'

/** Conta de órgão público verificado (a conta de gestor da demonstração é uma delas). */
export function useEhGestor() {
  const { profile } = useAuth()
  return Boolean(profile?.institucional_verificado)
}
