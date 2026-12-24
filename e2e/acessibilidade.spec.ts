// Cada tela passa pelo verificador de acessibilidade (axe): contraste, rótulos,
// títulos, nomes dos botões e das regiões. Uma regra quebrada derruba o teste.
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

async function conferir(page: Page, onde: string) {
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  // mede depois das animações de entrada: no meio delas a janela ainda está transparente
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'))
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze()
  const resumo = violations.map(
    (v) =>
      `${onde}: ${v.id} (${v.impact}) ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`,
  )
  expect(resumo, resumo.join('\n')).toEqual([])
}

const SIMPLES = [
  ['início', '/#/'],
  ['área', '/#/area/beleza_estetica'],
  ['treinar', '/#/treino'],
  ['caso do treinar', '/#/treino/cafe'],
  ['caso do treinar com números sorteados', '/#/treino/cafe/4821'],
  ['minhas simulações vazia', '/#/simulacoes'],
  ['dados', '/#/nova/gastronomia_alimentacao'],
  ['área do turismo', '/#/area/turismo_eventos'],
  ['caso do turismo', '/#/treino/pousada'],
  ['aula do turismo: desenhos', '/#/aula/turismo_eventos/4'],
  ['aula do turismo: conta', '/#/aula/turismo_eventos/28'],
  ['resultado do turismo: quanto precisa encher', '/#/nova/turismo_eventos/pousada'],
] as const

for (const [onde, endereco] of SIMPLES) {
  test(`acessível: ${onde}`, async ({ page }) => {
    await page.goto(endereco)
    await conferir(page, onde)
  })
}

test('acessível: resultado, janelas, lista, comparar e aula', async ({ page }) => {
  await page.goto('/#/nova/comercio_varejo/cafe')
  await expect(page).toHaveURL(/#\/resultado\//)
  await conferir(page, 'resultado')

  await page.getByRole('link', { name: 'Comparar cenários' }).click()
  await conferir(page, 'comparar: escolher')

  await page.goto('/#/simulacoes')
  await conferir(page, 'minhas simulações')
  await page.getByRole('button', { name: 'Apagar Café 500 g' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await conferir(page, 'janela de apagar')
  await page.keyboard.press('Escape')

  await page.goto('/#/aula/comercio_varejo/1')
  await conferir(page, 'aula')
  // os desenhos novos da aula: lojas, etiqueta do resultado, dúvida no conceito e classificar
  for (const [nome, slide] of [
    ['aula: três lojas', 4],
    ['aula: etiqueta do resultado', 6],
    ['aula: dúvida no conceito', 11],
    ['aula: classificar', 16],
  ] as const) {
    await page.goto(`/#/aula/comercio_varejo/${slide}`)
    await expect(page.getByText(`${slide} de 30`, { exact: true })).toBeVisible()
    await conferir(page, nome)
  }
  await page.getByRole('button', { name: /^Internet/ }).click()
  await expect(page.getByRole('button', { name: /^Internet\s*Custo fixo/ })).toBeVisible()
  await conferir(page, 'aula: classificar com resposta')

  // o cartão com "Clique aqui" e a explicação que ele abre
  await page.goto('/#/aula/comercio_varejo/23')
  await expect(page.getByText('23 de 30', { exact: true })).toBeVisible()
  await conferir(page, 'aula: cartões com Clique aqui')
  await page.getByRole('button', { name: /O que é markup\?/ }).click()
  await expect(page.getByRole('dialog', { name: 'O que é markup?' })).toBeVisible()
  await conferir(page, 'aula: dúvida comum')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText('23 de 30', { exact: true })).toBeVisible()
})
