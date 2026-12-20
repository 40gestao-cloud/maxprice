# MaxPrice

App educacional da família PortalMax para aprender a formar o preço de produtos e serviços.
O plano completo está em [PLANO_DE_IMPLEMENTACAO.md](PLANO_DE_IMPLEMENTACAO.md).

**Situação:** Fase 1 (motor de cálculo). As telas entram na Fase 2.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes do motor |
| `npm run test:coverage` | Testes com cobertura (mínimo de 100% no motor) |
| `npm run lint` | Lint |
| `npm run typecheck` | Checagem de tipos |
| `npm run build` | Tipos e build de produção |

O motor fica em `src/core`, sem React nem banco. Percentuais são frações (0,15 = 15%).
Os valores de `src/core/gabarito.test.ts` são calculados fora do motor.
