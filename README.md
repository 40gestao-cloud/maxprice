# MaxPrice

App educacional da família PortalMax para aprender a formar o preço de produtos e serviços.
Serve para duas ocasiões: aula, com o orientador, e o Senac na Comunidade, evento do Senac.
Tudo fica no aparelho de quem usa: o app não envia exercício nem resultado para ninguém.
O plano completo está em [PLANO_DE_IMPLEMENTACAO.md](PLANO_DE_IMPLEMENTACAO.md).

**Situação:** Fase 3 (simulador dos quatro nichos e treino guiado, instalável e offline), publicada em https://maxpriceoficial.vercel.app.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes do motor |
| `npm run test:coverage` | Testes com cobertura (mínimo de 100% no motor) |
| `npm run lint` | Lint |
| `npm run typecheck` | Checagem de tipos |
| `npm run build` | Tipos e build de produção |

- `src/core`: motor de cálculo
- `src/simulacao`: campos do formulário e ligação com o motor
- `src/casos`: casos prontos e diagnóstico dos erros do treino
- `src/aulas`: conteúdo das aulas, usado na tela e no PPTX
- `src/telas` e `src/componentes`: interface
- `src/lib`: rotas, simulações salvas, números em português, instalação e aviso de versão nova
- `design/logo`: logo oficial e gerador dos ícones
- `design/aulas`: gerador do PPTX das aulas (ver `LEIAME.md`)

O motor fica em `src/core`, sem React nem banco. Percentuais são frações (0,15 = 15%).
Os valores de `src/core/gabarito.test.ts` são calculados fora do motor.
