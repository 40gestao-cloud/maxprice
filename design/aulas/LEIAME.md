# Aulas em PPTX

O conteúdo fica em `src/aulas/<área>.ts`. A tela do app e o PPTX desenham a mesma lista.

Mudou o conteúdo? Na raiz do projeto:

1. `node design/aulas/gerar-pptx.mjs`
2. `python -I <skill slides-aula>/scripts/embed_fonts.py public/aulas/<arquivo>.pptx`, que embute a Montserrat
3. `npm test`, que confere os números com o motor e acusa PPTX desatualizado ou sem a fonte
4. Abra o PPTX no PowerPoint e olhe cada slide

Nova área: crie `src/aulas/<área>.ts`, inclua em `src/aulas/index.ts` e na lista `AULAS` do gerador.
As cores saem de `src/index.css`.
