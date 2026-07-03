import { ReactNode } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { Modulo, Acao, Role } from '@/types';

interface Props {
  children: ReactNode;
  modulo?: Modulo;
  acao?: Acao;
  roles?: Role[];
  fallback?: ReactNode;
  silencioso?: boolean;
}

/**
 * Wrapper declarativo de permissões.
 *
 * Exemplo:
 *   <PermissaoGuard modulo="rh" acao="ler">
 *     <BotaoRH />
 *   </PermissaoGuard>
 *
 *   <PermissaoGuard roles={['dono']} silencioso>
 *     <OpcaoAdmin />
 *   </PermissaoGuard>
 */
export function PermissaoGuard({ children, modulo, acao, roles, fallback, silencioso = false }: Props) {
  const { pode, temRole } = useAuthStore();

  let temAcesso = true;

  if (roles?.length) {
    temAcesso = temRole(...roles);
  }

  if (temAcesso && modulo && acao) {
    temAcesso = pode(modulo, acao);
  }

  if (temAcesso) return <>{children}</>;
  if (silencioso) return null;
  if (fallback) return <>{fallback}</>;
  return null;
}
