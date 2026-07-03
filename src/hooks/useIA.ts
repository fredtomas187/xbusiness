/**
 * useIA.ts
 * Por agora retorna array vazio — sem backend Express.
 * Será implementado quando o módulo IA for desenvolvido.
 */
export function useInsights() {
  return {
    data: { insights: [] },
    isLoading: false,
    error: null,
  };
}
