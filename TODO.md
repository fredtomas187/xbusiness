# TODO — Revisão e Correção (Crítico → Pequeno)

- [x] CRÍTICO: Corrigir `src/services/api.ts` (headers/tokens/constantes) ou remover/neutralizar se não for usado.
- [x] CRÍTICO: Remover fallback perigoso de `role:'dono'`/`empresa_id:''` em `src/services/auth.service.ts`.
- [x] CRÍTICO: Garantir ordem/controle entre `carregar()` e `startSync()` em `src/app/_layout.tsx`.
- [x] MÉDIO: Remover `setTimeout(1000)` no registo; usar abordagem determinística (retry/loop até aparecer perfil com limite de tempo).
- [x] MÉDIO: Validar `error` e tratar falhas por query em `src/services/dashboard.service.ts`.
- [x] MÉDIO: Melhorar diagnóstico da sync (log seguro + backoff) sem vazar dados sensíveis.
- [ ] PEQUENO: Rever `tsconfig`/tipos (opcional) e mensagens de tradução.


