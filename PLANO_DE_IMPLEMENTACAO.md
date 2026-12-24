# MaxPrice: Plano de Implementação

Versão 2, de 20/12/2026. Substitui o `MaxPrice.md` original.

O MaxPrice é um app educacional e gratuito da família PortalMax. O docente usa com a turma para ensinar a formar o preço de produtos e serviços, nos nichos trabalhados pelo Senac.

**O que o aluno deve sair sabendo:**
1. Separar custo, despesa, custo fixo e custo variável.
2. Calcular o preço pelo markup divisor e explicar cada parcela.
3. Diferenciar margem de markup.
4. Dizer se um preço de mercado dá lucro ou prejuízo.
5. Calcular margem de contribuição e ponto de equilíbrio.

---

## 1. Decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Finalidade | Só aula, conduzida pelo orientador, e Senac na Comunidade (evento do Senac). O aluno não manda exercício nem placar para ninguém | Decisão de 23/12/2026. Cancela o que este plano previa de turmas, atividades enviadas e correção |
| Nome | **MaxPrice** em todo lugar | Igual ao repositório e ao banco |
| Frontend | React + Vite + TypeScript + Tailwind 4 | Padrão dos apps irmãos; o cálculo roda no navegador |
| PWA | `vite-plugin-pwa`, com atualização em modo `prompt` | Igual ao DigitaMax: versão nova nunca recarrega no meio da atividade |
| Cálculo | `decimal.js`, em pasta sem React nem banco | Evita erro de ponto flutuante |
| Banco | Supabase com migrações SQL e RLS, sem ORM | Padrão dos apps irmãos |
| Login | Ticket do portal (`entrar-pelo-portal`) | Login único já usado no ecossistema |
| Sem login | Simulador e treino completos, offline | A aula não para se a internet cair |
| Testes | Vitest no motor; PGlite nas regras do banco | O DigitaMax já testa o banco assim |
| Publicação | Vercel, só a `main` | Evita prévias que gastam a cota |

**Chaves de nicho, que nunca mudam:** `comercio_varejo`, `gastronomia_alimentacao`, `beleza_estetica`, `gestao_servicos`, `turismo_eventos`.

---

## 2. Motor de cálculo

### 2.1. Vocabulário

Os termos são os mesmos do curso "Como Definir Preço de Venda", do PortalMax.

| Termo | Significado |
|---|---|
| Custo direto | O que é gasto para entregar uma unidade: mercadoria, insumo, embalagem, mão de obra |
| Despesas variáveis | Percentuais que só existem quando há venda: imposto, comissão, cartão |
| Custo fixo | O que se paga com ou sem venda: aluguel, energia, DAS do MEI |
| Percentuais sobre o preço | Despesas variáveis + custo fixo rateado + lucro. **Não chamar a soma de "percentuais variáveis"** |

### 2.2. Fórmulas

Percentuais são frações (0,15 = 15%).

```text
markup divisor        = 1 − (despesas variáveis + custo fixo % + lucro)
preço                 = (custo direto + taxas fixas em R$) ÷ markup divisor
markup multiplicador  = 1 ÷ markup divisor
margem de contribuição = preço − custos variáveis − despesas variáveis
ponto de equilíbrio (R$)       = custos fixos do mês ÷ margem de contribuição %
ponto de equilíbrio (unidades) = custos fixos do mês ÷ margem de contribuição em R$, arredondado para cima
```

**Fator de correção (gastronomia):**

```text
FC = peso bruto ÷ peso líquido
custo do insumo = preço por kg × peso líquido × FC
```

**Imposto "por fora":** é somado ao preço, e não embutido nele. Sendo `t` o imposto por fora e `c` a taxa do cartão, que é cobrada sobre o total pago:

```text
preço sem imposto  = (custo direto + taxas fixas) ÷ (1 − demais percentuais − c × (1 + t))
preço ao cliente   = preço sem imposto × (1 + t)
```

### 2.3. Regras

**R1. Custo fixo entra uma vez só.** O aluno escolhe o método de rateio:

| Método | Onde o custo fixo entra | Percentual de custo fixo |
|---|---|---|
| Por faturamento | No divisor | Informado |
| Por hora | No custo direto, como hora da estrutura | Zero, com aviso explicando o motivo |

O percentual só é zerado quando a hora da estrutura foi informada. Se a hora tiver só mão de obra, o app pergunta onde está o custo fixo.

**R2. Limites do divisor:**

| Divisor | Comportamento |
|---|---|
| Maior que 0,20 | Calcula |
| De 0,20 até acima de 0 | Calcula e alerta: o preço passa de 5 vezes o custo |
| 0 ou menos | Bloqueia e explica por que não existe preço possível |

O corte de 0,20 é uma escolha didática e pode ser ajustado.

**R3. Arredondamento.** O cálculo usa a precisão completa. O preço final é arredondado para centavos (`ROUND_HALF_UP`). Cada parcela é arredondada, e **o lucro é o que sobra**, para a memória de cálculo sempre fechar. A margem exibida é a do preço já arredondado.

**R4. Entradas inválidas.** Custo negativo, percentual fora de 0 a 100%, peso líquido zero ou maior que o bruto: o app recusa e diz o que corrigir. Campo vazio não vira zero em silêncio.

**R5. Mão de obra e ponto de equilíbrio.** Salário mensal é custo fixo. Pagamento por serviço, como a comissão do profissional, é variável. O aluno marca qual é o caso, porque isso muda a margem de contribuição.

**R5a. Gasto do grupo.** Transporte, equipe e espaço são divididos pelos pagantes esperados e ficam fora da margem de contribuição: uma pessoa a mais não aumenta esse gasto. Na hospedagem, o custo fixo do mês é dividido pelas diárias vendidas (quartos × dias × ocupação), e não pelas possíveis.

**R6. Desconto não baixa o custo fixo.** O percentual de custo fixo só vale para o preço calculado. Ao testar outro preço, e no preço mínimo, o custo fixo fica parado em reais, supondo a mesma quantidade vendida.

**R7. Hora de trabalho.** Salário com encargos ÷ horas **vendidas**, e não horas pagas. O salário informado entra inteiro no ponto de equilíbrio.

**R8. Salão-parceiro.** A parte do profissional-parceiro (Lei 13.352/2016) não é receita do salão: o imposto cai só sobre o que resta.

### 2.4. Dois caminhos

- **Do custo ao preço:** "quanto devo cobrar?"
- **Do preço ao lucro:** "o mercado paga R$ 50; quanto sobra?". Também serve para testar desconto e preço psicológico, como R$ 49,90.

### 2.5. Impostos

| Regime | Como entra |
|---|---|
| MEI | DAS mensal é **custo fixo em R$**; o percentual sobre a venda é zero. Avisa quando o faturamento passa do teto do ano |
| Simples Nacional | O app acha o anexo e a faixa pela receita. Alíquota **efetiva** = (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12 |
| Didático | Percentual dado pelo docente, para turmas que ainda não viram tributos |

- RBT12 é a receita bruta dos últimos 12 meses.
- Em parte dos serviços, o Fator R (folha ÷ receita) define se vale o Anexo III ou o V.
- As tabelas ficam em `src/core/impostos`, cada uma com **vigência, fonte e data de conferência**. Valor novo entra como nova vigência, sem apagar a anterior. Cada atividade guarda a vigência usada.

**Conferir em fonte oficial antes de cadastrar:**
- [ ] DAS do MEI de 2027: depende do decreto do salário mínimo.
- [ ] Alíquota da CBS em 2027: as fontes consultadas não trazem um valor oficial.
- [ ] Efeito da reforma nas tabelas do Simples em 2027: as fontes consultadas divergem.

Enquanto não houver valor oficial, o motor aceita imposto por fora, mas o app não traz alíquota pronta.

---

## 3. Nichos

| Nicho | O que tem de próprio | Cenários da casa |
|---|---|---|
| Comércio | Compra, frete, perdas, taxa de marketplace | SuperMax, MaxLook, TechMax |
| Gastronomia | Ficha técnica, fator de correção, rendimento, embalagem, aplicativo de entrega | MaxChef |
| Beleza | Tempo de cadeira, produto por aplicação, comissão do profissional | MaxStudio |
| Gestão e serviços | Hora técnica, horas produtivas, deslocamento, proposta por projeto. Inclui TI, segurança do trabalho, design e manutenção | Max Group |
| Turismo e eventos | Diária com ocupação, vaga com gasto do grupo, quanto precisa encher, site de reservas | MaxTour |

Cada nicho só transforma seus campos em custo direto, taxas e percentuais. A fórmula do preço existe em **um lugar só**.

**Horas produtivas** = pessoas × horas por dia × dias no mês × aproveitamento. Dividir pelo total de horas, sem o aproveitamento, é um erro comum e vira caso de aula.

---

## 4. Gabarito dos testes

Os valores abaixo foram calculados fora do motor. Os lucros seguem a R3: preço menos as parcelas já arredondadas. São os primeiros testes a escrever.

| # | Caso | Entrada | Resultado esperado |
|---|---|---|---|
| G1 | Comércio | Custo 60; imposto 6%, cartão 3%, fixo 20%, lucro 20% | Divisor 0,51; preço **R$ 117,65** |
| G2 | Memória do G1 | Preço 117,65 | Imposto 7,06; cartão 3,53; fixo 23,53; lucro 23,53; margem 20% |
| G3 | Erro clássico no G1 | 60 + 49% | R$ 89,40, com **prejuízo de R$ 2,17** (custo fixo de R$ 23,53, pela R6) |
| G4 | Serviço por hora | Material 15; 2 h a 30 (mão de obra) e 20 (estrutura); imposto 6%, cartão 3%, lucro 20% | Custo 115; preço **R$ 161,97** |
| G5 | G4 sem a estrutura | Mesmos dados, estrutura esquecida | R$ 105,63, com **prejuízo de R$ 18,88** |
| G6 | Beleza | Produto 12; 45 min a 28/h e 16/h; imposto 6%, comissão 15%, cartão 3%, lucro 20% | Custo 45; preço **R$ 80,36** |
| G7 | Fator de correção | R$ 6/kg; bruto 1.250 g; líquido 1.000 g | FC 1,25; custo R$ 7,50. Somar 20% daria R$ 7,20, errado |
| G8 | Entrega por aplicativo | Custo 3,28; taxa fixa 1; percentuais somam 57,2% | Divisor 0,428; preço **R$ 10,00** |
| G9 | Do preço ao lucro | Preço 50; custo 30; percentuais sem lucro 29% | Lucro R$ 5,50; margem 11% |
| G10 | Desconto de 10% no G1 | Preço 105,89 | Lucro cai de 23,53 para R$ 12,83 (R6) |
| G11 | Ponto de equilíbrio do G1 | Fixos do mês 6.000; margem de contribuição 47,06 | R$ 15.000 ou 128 unidades |
| G12 | Imposto por fora | Custo 60; por fora 10%; cartão 3%, fixo 20%, lucro 20% | Sem imposto R$ 105,82; ao cliente **R$ 116,40** |
| G13 | Simples, alíquota efetiva | RBT12 500.000; nominal 9,5%; deduzir 13.860 | 6,728% |
| G14 | Margem × markup | Custo 100 + 30% | Preço 130; margem 23,08%, e não 30% |
| G15 | Divisor perigoso | Custo 10; percentuais 99,5% | R$ 2.000, com alerta |
| G16 | Divisor impossível | Percentuais 100% ou mais | Sem preço, com explicação |
| G17 | Preço mínimo do G1 | (60 + 23,53) ÷ 0,91 | R$ 91,79 |
| G18 | Diária | 3 hóspedes a 14,50; quarto 22; fixo 11.250 ÷ (15 × 30 × 40%); imposto 6%, cartão 3%, lucro 22% | Fixo 62,50; preço **R$ 185,51** |
| G19 | Vaga em passeio | 16 pagantes; transporte 720, equipe 280, cada um 18; fixo 2.000 ÷ 10 saídas; imposto 6%, comissão 10%, lucro 18% | Preço **R$ 140,91**; empata com 12 pessoas |

O G8 repete um teste do MaxChef, então os dois apps precisam dar o mesmo resultado. Cobertura de 100% é meta, mas o que prova a fórmula é este gabarito.

---

## 5. Experiência de aula

### 5.1. Modos do aluno

1. **Simulador:** livre, sem login, offline.
2. **Treino guiado:** o aluno responde cada etapa antes de ver o resultado. Se errar, o app aponta a causa provável:
   - somou o percentual sobre o custo (G3);
   - esqueceu a estrutura (G5);
   - confundiu margem com markup (G14);
   - somou a perda em vez de usar o fator de correção (G7).
3. **Atividade da turma:** caso enviado pelo docente, com login e nota.

### 5.2. O que o docente faz

- Cria turmas e acompanha quem entregou.
- Escolhe um caso pronto ou cria o seu.
- Define o que o aluno recebe pronto e o que precisa calcular.
- Abre a **tela de telão**, que compara os preços da turma sem mostrar nomes.
- Vê os erros mais comuns, para saber o que retomar.

### 5.3. Telas

| Tela | Quem usa | Fase |
|---|---|---|
| Início, com a escolha do nicho | Todos | 2 |
| Formação do preço, em etapas | Todos | 2 |
| Resultado e memória de cálculo | Todos | 2 |
| Testar um preço (desconto, mercado) | Todos | 2 |
| Minhas simulações | Todos | 2 |
| Treino guiado | Todos | 3 |
| Área do nicho: Aprender, Treinar e Simular | Todos | 3 |
| Aula em slides, com PPTX para baixar | Todos | 3 |
| Turmas e atividades | Docente | 4 |
| Minhas atividades | Aluno | 4 |
| Telão | Docente | 4 |

**Logo e cores:** M com etiqueta de preço, azul-petróleo `#014a5b`, branco e amarelo `#ffcc00`. O amarelo marca sempre o lucro. Cantos arredondados e relevo com base sólida. Navegação no topo no computador e embaixo no celular. Cada nicho tem sua cor, no mesmo peso: petróleo no comércio, vinho `#6b1f35` na gastronomia, ameixa `#4d2f63` na beleza, musgo `#46501f` nos serviços e barro `#6e3912` em turismo e eventos. Arquivos em `design/logo`.

**Visual:** cores cheias, sem desfoque, telas limpas, conferidas no computador e no celular. Contraste legível, uso por teclado e nenhuma informação dada só pela cor.

---

## 6. Offline e computador compartilhado

- O app, os casos prontos e as tabelas fiscais ficam salvos no aparelho.
- As simulações ficam no IndexedDB, separadas por pessoa. Sem login, ficam em "visitante".
- Ao sair, o app oferece **limpar os dados deste computador**.
- Atividade respondida sem internet fica na fila e é enviada depois. Cada envio tem um identificador único, para não duplicar.
- O primeiro login precisa de internet. Simulador e treino, não.

---

## 7. Login e banco

### 7.1. Login

1. O portal abre o MaxPrice com um ticket de uso único em `#portal_token`.
2. A função `entrar-pelo-portal` confere o ticket no portal e cria ou encontra a conta.
3. O cargo vem sempre do portal: `aluno`, `professor` ou `admin`. Sem cargo, entra como `aluno`.

A turma inteira sai pela mesma rede, então os limites de login por IP do Supabase precisam ser ajustados antes da primeira aula.

### 7.2. Tabelas (fase 4)

| Tabela | Guarda |
|---|---|
| `perfis` | Pessoa, nome e cargo |
| `turmas` | Nome, docente responsável, situação |
| `turma_alunos` | Quem está em qual turma |
| `casos` | Nicho, enunciado, dados, autor, se está na biblioteca |
| `atividades` | Caso, turma, prazo, campos a responder, vigência fiscal |
| `respostas` | Respostas do aluno, nota, erros encontrados, identificador do envio |
| `simulacoes` | Simulações salvas na nuvem (opcional) |

### 7.3. Segurança

- RLS em todas as tabelas, criada na mesma migração da tabela.
- O aluno vê só as próprias respostas. O docente vê só as suas turmas.
- **A nota é calculada no servidor**, por uma função que usa o mesmo motor do app. O navegador nunca envia a nota.
- O gabarito da atividade só é liberado depois da entrega.
- O `vercel.json` traz os mesmos cabeçalhos de segurança do DigitaMax.

---

## 8. Estrutura de pastas

```text
maxprice/
├── design/aulas/              # gerador do PPTX das aulas
├── public/
│   ├── aulas/                 # PPTX prontos para baixar
│   └── icones/
├── src/
│   ├── core/                  # motor puro: sem React, sem banco
│   │   ├── decimal.ts
│   │   ├── tipos.ts
│   │   ├── preco.ts           # markup divisor, caminho inverso, validações
│   │   ├── memoria.ts         # parcelas que fecham nos centavos
│   │   ├── equilibrio.ts
│   │   ├── diagnostico.ts     # causa provável do erro do aluno
│   │   ├── impostos/          # regras e tabelas por vigência
│   │   └── nichos/            # comercio, gastronomia, beleza, servicos, turismoEventos
│   ├── aulas/                 # conteúdo das aulas, conferido pelo motor
│   ├── casos/                 # casos prontos, disponíveis offline
│   ├── componentes/
│   ├── telas/
│   └── lib/                   # Supabase, IndexedDB, login do portal, PWA
├── supabase/
│   ├── functions/             # entrar-pelo-portal, corrigir-atividade
│   ├── migrations/
│   └── testes/
├── .github/workflows/conferir.yml
├── vercel.json
└── vite.config.ts
```

Os testes ficam ao lado de cada arquivo do motor (`preco.test.ts`).

---

## 9. Fases

### Fase 1: Motor
- [x] Projeto Vite, TypeScript, Tailwind e Vitest
- [x] Conferência automática no GitHub: lint, tipos, testes e build
- [x] Preço, caminho inverso, memória, equilíbrio e validações
- [x] Nicho comércio

**Pronto quando:** G1 a G3 e G8 a G16 passam.

### Fase 2: Simulador de comércio
- [x] Telas da fase 2 no computador e no celular
- [x] PWA instalável, testado com a internet desligada
- [x] Simulações salvas no aparelho e limpeza ao sair
- [x] Publicação na Vercel: https://maxpriceoficial.vercel.app

**Pronto quando:** um aluno forma um preço do zero, offline, e explica cada parcela pela memória de cálculo.

### Fase 3: Demais nichos e treino
- [x] Gastronomia, beleza e serviços
- [x] Treino guiado com diagnóstico do erro
- [x] Pelo menos três casos prontos por nicho
- [x] Aula em slides do comércio, na tela e em PPTX
- [x] Aulas da gastronomia, beleza e serviços
- [x] Casos de TI, segurança do trabalho, design e manutenção em serviços
- [x] Casos dos cursos do Senac: pedicure, sobrancelhas, maquiagem, penteado, massagem, depilação, podologia, cuidador de idosos, costura e elétrica
- [x] Área Turismo e Eventos, com aula e três casos
- [ ] Turismo e Eventos testado com uma turma

**Pronto quando:** G4 a G7 passam e o treino aponta corretamente os quatro erros da seção 5.1.

### Fase 4: Sala de aula
- [ ] Banco, RLS e testes de acesso
- [ ] Login pelo portal e cadastro do app em `src/apps.js` do PortalMax
- [ ] Turmas, atividades, correção no servidor e telão
- [ ] MaxPrice incluído no `supabase-keepalive`

**Pronto quando:** uma turma entrega uma atividade completa e nenhum aluno consegue ler dados de outro.

### Fase 5: Extras
- [ ] PDF da ficha de preço
- [ ] Disputa ao vivo com PIN
- [ ] Troca de dados com MaxChef e MaxStudio
- [ ] Link para o curso de preço do PortalMax

As fases 1 a 3 não usam o Supabase. O ideal é testar com uma turma ao fim da fase 2 e ajustar antes de seguir.

---

## 10. Pendências

| Pendência | Quem | Necessária na |
|---|---|---|
| Validar os casos, as aulas e o vocabulário com um docente de cada nicho | Docentes | Fase 3 |
| Valores fiscais de 2027 em fonte oficial | Gestão, com contador | Fase 3 |
| Nota: por etapa certa ou só pelo preço final | Docentes | Fase 4 |

---

## 11. Regras do projeto

- Tudo em português do Brasil.
- Commits com autor `40gestao-cloud`, sem `Co-Authored-By`: a Vercel bloqueia a publicação.
- Cálculo mudou, teste muda junto, com valor esperado feito fora do motor.
- Toda tela é conferida no computador e no celular.
- Em produção, aplicar só a migração nova, nunca todas de uma vez.
