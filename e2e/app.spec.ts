// Os caminhos principais, num navegador de verdade, como o aluno e o professor usam.
import { type BrowserContext, expect, type Page, test } from '@playwright/test'

/** Erros no console fazem o teste falhar: nada pode quebrar em silêncio. */
function vigiarErros(page: Page) {
  const erros: string[] = []
  page.on('pageerror', (e) => erros.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text())
  })
  return erros
}

/** A página não pode rolar para o lado, no celular nem no computador. */
async function semRolarParaOLado(page: Page) {
  const larguras = await page.evaluate(() => ({
    pagina: document.documentElement.scrollWidth,
    tela: window.innerWidth,
  }))
  expect(larguras.pagina).toBeLessThanOrEqual(larguras.tela)
}

/** Abre um caso pronto no simulador: já cai no resultado. */
async function simularCafe(page: Page) {
  await page.goto('/#/nova/comercio_varejo/cafe')
  await expect(page).toHaveURL(/#\/resultado\//)
  await expect(page.getByRole('heading', { level: 1, name: 'Café 500 g' })).toBeVisible()
}

/** O texto que o app mandaria: pega no lugar da área de transferência. */
async function mensagemCopiada(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { copiado?: string }
    navigator.clipboard.writeText = async (t: string) => {
      w.copiado = t
    }
  })
  const janela = page.getByRole('dialog')
  await janela.getByRole('button', { name: /Copiar/ }).click()
  await expect(janela.getByText('Copiado')).toBeVisible()
  return page.evaluate(() => (window as unknown as { copiado: string }).copiado)
}

test('as telas principais abrem sem erro e sem rolar para o lado', async ({ page }) => {
  const erros = vigiarErros(page)
  for (const endereco of ['/#/', '/#/treino', '/#/simulacoes', '/#/area/gastronomia_alimentacao']) {
    await page.goto(endereco)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await semRolarParaOLado(page)
  }
  await simularCafe(page)
  await expect(page.getByText(/R\$\s26,92/).first()).toBeVisible()
  await semRolarParaOLado(page)
  expect(erros).toEqual([])
})

test('o aluno manda, o professor abre a mesma conta e vê a correção', async ({ page, browser }) => {
  await simularCafe(page)
  await page.getByRole('button', { name: 'Mandar para o professor' }).click()
  await page.getByLabel(/Seu nome/).fill('Ana')
  const mensagem = await mensagemCopiada(page)
  expect(mensagem).toContain('Feita por Ana')
  const link = new URL(mensagem.split('\n').at(-1)!)

  // o professor, em outro aparelho: sem nada salvo
  const professor: BrowserContext = await browser.newContext()
  const outra = await professor.newPage()
  const erros = vigiarErros(outra)
  await outra.goto(`/${link.hash}`)
  await expect(outra.getByText('Recebida de Ana')).toBeVisible()
  await expect(outra.getByText(/R\$\s26,92/).first()).toBeVisible()

  await outra.goto('/#/simulacoes')
  const caixa = outra.getByRole('region', { name: 'Recebidas da turma' })
  await expect(caixa.getByText('Ana', { exact: true })).toBeVisible()
  await expect(caixa.getByText('Confere com o gabarito', { exact: true })).toBeVisible()
  expect(erros).toEqual([])
  await professor.close()
})

test('a janela de apagar fecha pelo Esc e abre de novo', async ({ page }) => {
  await simularCafe(page)
  await page.goto('/#/simulacoes')
  const apagar = page.getByRole('button', { name: 'Apagar Café 500 g' })
  await apagar.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  // o bug antigo: depois do Esc, não abria mais
  await apagar.click()
  const janela = page.getByRole('dialog')
  await expect(janela).toBeVisible()
  await janela.getByRole('button', { name: /^Apagar$/ }).click()
  await expect(page.getByRole('heading', { name: 'Seu primeiro preço começa aqui' })).toBeVisible()
})

test('comparar dois cenários', async ({ page }) => {
  await simularCafe(page)
  await page.getByRole('link', { name: 'Comparar cenários' }).click()
  await page.getByRole('button', { name: /Criar cópia/ }).click()
  await expect(page).toHaveURL(/#\/dados\//)
  const copia = page.url().split('/')[5]!
  await page.goto(`/#/dados/${copia}/4`)
  await page.getByLabel('Lucro desejado sobre o preço').fill('20')
  await page.goto(`/#/resultado/${copia}`)
  await page.getByRole('link', { name: 'Comparar com a original' }).click()
  await expect(page.getByText(/No segundo cenário, o preço sobe/)).toBeVisible()
  await semRolarParaOLado(page)
})

test('cópia de segurança leva as simulações para outro aparelho', async ({ page, browser }) => {
  await simularCafe(page)
  await page.goto('/#/simulacoes')
  const baixando = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar cópia' }).click()
  const arquivo = await baixando
  expect(arquivo.suggestedFilename()).toMatch(/^maxprice-copia-\d{4}-\d{2}-\d{2}\.json$/)
  const caminho = await arquivo.path()

  const outro = await browser.newContext()
  const nova = await outro.newPage()
  await nova.goto('/#/simulacoes')
  await expect(nova.getByRole('heading', { name: 'Seu primeiro preço começa aqui' })).toBeVisible()
  await nova.locator('input[type=file]').setInputFiles(caminho)
  await expect(nova.getByText('1 simulação trazida.')).toBeVisible()
  await expect(nova.getByText('Café 500 g')).toBeVisible()
  // a mesma cópia de novo não duplica
  await nova.locator('input[type=file]').setInputFiles(caminho)
  await expect(nova.getByText('0 simulações trazidas, 1 já estava aqui.')).toBeVisible()
  await outro.close()
})

test('arquivo que não é cópia do app é recusado', async ({ page }) => {
  await page.goto('/#/simulacoes')
  await page.locator('input[type=file]').setInputFiles({
    name: 'qualquer.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"nada": true}'),
  })
  await expect(page.getByText(/não é uma cópia do MaxPrice/)).toBeVisible()
})

test('o placar do Treinar vai para o professor', async ({ page }) => {
  await page.goto('/#/treino')
  await page.evaluate(() =>
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 4, total: 5 } })),
  )
  await page.reload()
  await page.getByRole('button', { name: 'Mandar o placar' }).click()
  const mensagem = await mensagemCopiada(page)
  expect(mensagem).toContain('1 de 12 casos feitos, 4 de 5 respostas certas de primeira')
  expect(mensagem).toContain('Café 500 g: 4 de 5 certas')
})

test('treino com números sorteados: outro número, a mesma conta ao recarregar', async ({
  page,
}) => {
  const erros = vigiarErros(page)
  await page.goto('/#/treino/cafe')
  const ficha = page
    .getByRole('heading', { name: 'Pedido de compra' })
    .locator('xpath=ancestor::section[1]')
  const original = (await ficha.textContent())!
  await page.getByRole('link', { name: 'Sortear outros números' }).click()
  await expect(page).toHaveURL(/#\/treino\/cafe\/\d{4}$/)
  await expect(page.getByText(/Números sorteados, nº \d{4}\./)).toBeVisible()
  const sorteada = (await ficha.textContent())!
  expect(sorteada).not.toBe(original)

  // recarregar no meio não troca os números
  await page.reload()
  await expect(ficha).toHaveText(sorteada)

  // voltar do navegador leva aos números do caso
  await page.goBack()
  await expect(page).toHaveURL(/#\/treino\/cafe$/)
  await expect(ficha).toHaveText(original)
  expect(erros).toEqual([])
})

test('desafio do professor: a turma responde e a correção usa o gabarito dele', async ({
  page,
  browser,
}) => {
  const erros = vigiarErros(page)
  // o professor monta a conta dele: o mesmo café, mas com 20% de lucro
  await simularCafe(page)
  const gabarito = page.url().split('/').at(-1)!
  await page.goto(`/#/dados/${gabarito}/4`)
  await page.getByLabel('Lucro desejado sobre o preço').fill('20')
  await page.goto(`/#/resultado/${gabarito}`)
  await page.getByRole('button', { name: 'Mandar como desafio' }).click()
  await page.getByLabel(/Seu nome/).fill('Prof. Rui')
  await page.getByLabel(/Enunciado/).fill('Café a R$ 12, frete de R$ 80 e 20% de lucro.')
  const mensagem = await mensagemCopiada(page)
  expect(mensagem).toContain('*Desafio de preço*')
  expect(mensagem).toContain('De Prof. Rui')
  // o link não leva os dados do professor
  expect(mensagem).not.toContain('45.000')
  const link = new URL(mensagem.split('\n').at(-1)!)
  expect(link.hash).toMatch(/^#\/desafio\/comercio_varejo\//)
  await page.keyboard.press('Escape')
  await expect(page.getByText(/é o gabarito de um desafio/)).toBeVisible()

  // o aluno, em outro aparelho
  const aluno = await browser.newContext()
  const tela = await aluno.newPage()
  const errosAluno = vigiarErros(tela)
  await tela.goto(`/${link.hash}`)
  await expect(tela.getByRole('heading', { level: 1, name: 'Café 500 g' })).toBeVisible()
  await expect(tela.getByText('Desafio de Prof. Rui', { exact: false })).toBeVisible()
  await expect(tela.getByText('Café a R$ 12, frete de R$ 80 e 20% de lucro.')).toBeVisible()
  await semRolarParaOLado(tela)
  await tela.getByRole('button', { name: 'Começar a resposta' }).click()
  await expect(tela).toHaveURL(/#\/dados\//)
  // o enunciado segue à vista enquanto ele preenche
  await expect(tela.getByText('Café a R$ 12, frete de R$ 80 e 20% de lucro.')).toBeVisible()
  const resposta = tela.url().split('/')[5]!
  const preencher = async (etapa: number, dados: [string, string][]) => {
    await tela.goto(`/#/dados/${resposta}/${etapa}`)
    for (const [rotulo, valor] of dados) {
      await tela.getByRole('textbox', { name: new RegExp(`^${rotulo}`) }).fill(valor)
    }
  }
  await preencher(1, [
    ['Quantidade comprada', '40'],
    ['Preço de compra de cada um', '12,00'],
    ['Frete do pedido inteiro', '80,00'],
  ])
  await preencher(2, [
    ['Custos fixos do mês', '45.000,00'],
    ['Faturamento do mês', '180.000,00'],
  ])
  await preencher(3, [
    ['Imposto sobre a venda', '6'],
    ['Taxa do cartão', '2'],
  ])
  await preencher(4, [['Lucro desejado sobre o preço', '20']])
  await tela.goto(`/#/resultado/${resposta}`)
  await tela.getByRole('button', { name: 'Mandar para o professor' }).click()
  await tela.getByLabel(/Seu nome/).fill('Bia')
  const respostaDaBia = new URL((await mensagemCopiada(tela)).split('\n').at(-1)!)
  // voltar ao link do desafio não cria outra resposta
  await tela.goto(`/${link.hash}`)
  await expect(tela.getByRole('link', { name: /Continuar a minha resposta/ })).toBeVisible()
  expect(errosAluno).toEqual([])
  await aluno.close()

  // de volta ao professor: corrigida pela conta dele, não pela do Treinar
  await page.goto(`/${respostaDaBia.hash}`)
  await expect(page.getByText('Recebida de Bia')).toBeVisible()
  await page.goto('/#/simulacoes')
  const caixa = page.getByRole('region', { name: 'Recebidas da turma' })
  await expect(caixa.getByText('Bia', { exact: true })).toBeVisible()
  await expect(caixa.getByText('Confere com o gabarito', { exact: true })).toBeVisible()
  expect(erros).toEqual([])
})

test('valor teclado com ponto de milhar não vira centavos', async ({ page }) => {
  await page.goto('/#/nova/comercio_varejo')
  const campo = page.getByLabel(/Preço de compra/)
  for (const [teclas, fica] of [
    ['1.500', '1.500,00'],
    ['45.000,50', '45.000,50'],
    ['1.500.000', '1.500.000,00'],
    ['12.50', '12,50'],
    ['0.50', '0,50'],
    ['1500', '1.500,00'],
    // passou de nove algarismos: o resto não entra
    ['12345678901', '123.456.789,00'],
  ] as const) {
    await campo.fill('')
    await campo.pressSequentially(teclas)
    await campo.blur()
    await expect(campo).toHaveValue(fica)
  }
})

test('a conta recebida não muda: só numa cópia', async ({ page, browser }) => {
  await simularCafe(page)
  // pelo teclado: no Safari, o clique não dá foco ao botão
  await page.getByRole('button', { name: 'Mandar para o professor' }).press('Enter')
  const link = new URL((await mensagemCopiada(page)).split('\n').at(-1)!)
  // ao fechar a janela, o foco volta ao botão que abriu
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Mandar para o professor' })).toBeFocused()

  const professor = await browser.newContext()
  const outra = await professor.newPage()
  await outra.goto(`/${link.hash}`)
  await outra.getByRole('link', { name: 'Ver os dados' }).click()
  await expect(outra.getByLabel(/Preço de compra/)).toBeDisabled()
  await semRolarParaOLado(outra)
  await outra.getByRole('button', { name: 'Criar cópia para mudar' }).click()
  await expect(outra.getByLabel(/Preço de compra/)).toBeEnabled()
  await outra.goto('/#/simulacoes')
  await expect(outra.getByRole('region', { name: 'Recebidas da turma' })).toBeVisible()

  // a recebida apagada não deixa a cópia sem ter com o que comparar
  await outra.getByRole('button', { name: 'Apagar as recebidas' }).click()
  await expect(outra.getByText(/^A simulação que chegou da turma será apagada/)).toBeVisible()
  await outra.getByRole('dialog').getByRole('button', { name: 'Apagar' }).click()
  await outra.getByRole('link', { name: 'Ver o preço' }).click()
  await outra.getByRole('link', { name: 'Comparar com a original' }).click()
  await expect(outra.getByText(/A simulação original foi apagada/)).toBeVisible()
  await professor.close()
})

test('aula no celular deitado dá para ler', async ({ page }) => {
  await page.setViewportSize({ width: 812, height: 375 })
  await page.goto('/#/aula/comercio_varejo/5')
  const texto = page.getByText('O pacote e o frete do fornecedor até o mercado.')
  await expect(texto).toBeVisible()
  // altura de uma linha de verdade, já com qualquer redução aplicada
  expect((await texto.boundingBox())!.height).toBeGreaterThan(18)
  await semRolarParaOLado(page)
})

test('duas abas na mesma simulação não apagam o que a outra mudou', async ({ page, context }) => {
  await simularCafe(page)
  const id = page.url().split('/').at(-1)!
  await page.goto(`/#/dados/${id}/1`)
  const outra = await context.newPage()
  await outra.goto(`/#/dados/${id}/1`)
  const preco = 'Preço de compra de cada um'
  await page.getByLabel(preco).fill('77,00')
  // a outra aba acompanha, e mudar o nome nela não volta o preço
  await expect(outra.getByLabel(preco)).toHaveValue('77,00')
  await outra.getByLabel(/Nome do produto/).fill('Café especial')
  await expect(page.getByLabel(/Nome do produto/)).toHaveValue('Café especial')
  await page.reload()
  await expect(page.getByLabel(preco)).toHaveValue('77,00')
  // apagada na outra: esta avisa, em vez de gravar de novo
  await outra.goto('/#/simulacoes')
  await outra.getByRole('button', { name: 'Apagar Café especial' }).click()
  await outra.getByRole('dialog').getByRole('button', { name: 'Apagar' }).click()
  await expect(page.getByText('Simulação não encontrada')).toBeVisible()
})

test('recarregar no meio do treino continua do mesmo passo', async ({ page }) => {
  await page.goto('/#/treino/cafe')
  await page.locator('#resposta').fill('14,00')
  await page.getByRole('button', { name: 'Conferir' }).click()
  await expect(page.getByText('Passo 2 de 5')).toBeAttached()
  await page.reload()
  await expect(page.getByText('Passo 2 de 5')).toBeAttached()
  await expect(page.getByText('De primeira')).toBeVisible()
  await page.getByRole('button', { name: 'Começar de novo' }).click()
  await expect(page.getByText('Passo 1 de 5')).toBeAttached()
  await page.reload()
  await expect(page.getByText('Passo 1 de 5')).toBeAttached()
})
