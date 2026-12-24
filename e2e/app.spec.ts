// Os caminhos principais, num navegador de verdade, como quem está na aula usa.
import { expect, type Page, test } from '@playwright/test'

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

test('links antigos de mandar ao professor caem no início, sem erro', async ({ page }) => {
  const erros = vigiarErros(page)
  for (const rota of ['abrir', 'desafio']) {
    await page.goto('about:blank')
    await page.goto(`/#/${rota}/comercio_varejo/eyJ2IjoxLCJjIjp7fX0`)
    await expect(
      page.getByRole('heading', { level: 1, name: 'O que você vai precificar?' }),
    ).toBeVisible()
  }
  await page.goto('/#/simulacoes')
  await expect(page.getByRole('heading', { name: 'Seu primeiro preço começa aqui' })).toBeVisible()
  expect(erros).toEqual([])
})

test('conta guardada do tempo do envio continua no aparelho, sem o nome', async ({ page }) => {
  await simularCafe(page)
  const id = page.url().split('/').at(-1)!
  const mexer = (acao: 'por' | 'ler') =>
    page.evaluate(
      ([chave, oQue]) =>
        new Promise<string>((certo) => {
          indexedDB.open('maxprice').onsuccess = (e) => {
            const loja = (e.target as IDBOpenDBRequest).result
              .transaction('simulacoes', 'readwrite')
              .objectStore('simulacoes')
            loja.get(chave!).onsuccess = (g) => {
              const s = (g.target as IDBRequest).result
              if (oQue === 'por') loja.put({ ...s, autor: 'Ana', desafio: 'd1' }, chave)
              certo(JSON.stringify(s))
            }
          }
        }),
      [id, acao],
    )
  await mexer('por')
  expect(await mexer('ler')).toContain('Ana')
  await page.reload()
  await expect.poll(() => mexer('ler')).not.toContain('Ana')
  await page.goto('/#/simulacoes')
  await expect(page.getByRole('link', { name: 'Ver o preço' })).toBeVisible()
})

test('zerar o progresso do Treinar, para a próxima pessoa do evento', async ({ page }) => {
  await page.goto('/#/treino')
  await page.evaluate(() =>
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 4, total: 5 } })),
  )
  await page.reload()
  await expect(page.getByText('4 de 5 de primeira')).toBeVisible()
  await page.getByRole('button', { name: 'Zerar o progresso' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Zerar' }).click()
  await expect(page.getByText('4 de 5 de primeira')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await semRolarParaOLado(page)
})

test('turismo: um passeio do zero, com erro no caminho, até quanto precisa encher', async ({
  page,
}) => {
  const erros = vigiarErros(page)
  await page.goto('/#/nova/turismo_eventos')
  await page.getByRole('radio', { name: /Vaga ou ingresso/ }).check()
  const seguir = page.getByRole('button', { name: /Continuar|Ver o preço/ })
  await seguir.click()
  await expect(page.getByText(/pelo menos um gasto/)).toBeVisible()
  await semRolarParaOLado(page)
  const preencher = async (campos: [RegExp, string][]) => {
    for (const [nome, valor] of campos) await page.getByLabel(nome).fill(valor)
    await seguir.click()
  }
  await preencher([
    [/Participantes pagantes/, '15'],
    [/Gasto com cada participante/, '15'],
    [/Transporte do grupo/, '360'],
    [/Guia e equipe/, '240'],
  ])
  await expect(page).toHaveURL(/\/2$/)
  // trocar para diária e voltar não apaga o que foi digitado
  await page.goBack()
  await page.getByRole('radio', { name: /Diária/ }).check()
  await expect(page.getByLabel(/Hóspedes no quarto/)).toHaveValue('2')
  await page.getByRole('radio', { name: /Vaga ou ingresso/ }).check()
  await expect(page.getByLabel(/Participantes pagantes/)).toHaveValue('15')
  await seguir.click()
  await preencher([
    [/Custos fixos do mês/, '2400'],
    [/Saídas ou eventos no mês/, '8'],
  ])
  await preencher([
    [/Imposto sobre a venda/, '6'],
    [/Taxa do cartão/, '4'],
  ])
  await preencher([[/Lucro desejado/, '15']])
  await expect(page).toHaveURL(/#\/resultado\//)
  await expect(page.getByText(/R\$\s100,00/).first()).toBeVisible()
  await expect(page.getByText(/Com 12 vagas na saída, você empata/)).toBeVisible()
  await semRolarParaOLado(page)
  expect(erros).toEqual([])
})

test('turismo: o treino aponta a casa cheia e chega ao fim', async ({ page }) => {
  const erros = vigiarErros(page)
  await page.goto('/#/treino/barco')
  const resposta = page.locator('#resposta')
  const conferir = page.getByRole('button', { name: 'Conferir' })
  // 1.200 do grupo sem dividir por 20
  await resposta.fill('1242')
  await conferir.click()
  await expect(page.getByText(/grupo/i).first()).toBeVisible()
  for (const certa of ['102', '36', '0,64', '159,38', '31,88']) {
    await resposta.fill(certa)
    await conferir.click()
  }
  await expect(page.getByRole('button', { name: 'Refazer' })).toBeVisible()
  expect(erros).toEqual([])
})

test('valor colado com mais de dois centavos fica inteiro e a conta aponta o erro', async ({
  page,
}) => {
  const colar = (id: string, texto: string) =>
    page.locator(`#${id}`).evaluate((el, t) => {
      const dados = new DataTransfer()
      dados.setData('text/plain', t)
      ;(el as HTMLInputElement).select()
      const e = new ClipboardEvent('paste', { bubbles: true, cancelable: true })
      Object.defineProperty(e, 'clipboardData', { value: dados })
      el.dispatchEvent(e)
    }, texto)
  const erro = 'Use no máximo dois algarismos depois da vírgula.'
  const seguir = page.getByRole('button', { name: 'Continuar' })

  await page.goto('/#/nova/comercio_varejo')
  const preco = page.locator('#preco_unitario')
  await preco.focus()
  await colar('preco_unitario', '5,899')
  await preco.blur()
  await expect(preco).toHaveValue('5,899')
  await seguir.click()
  await expect(page.getByText(erro)).toBeVisible()
  // o erro devolve o foco ao campo, e isso também não corta o valor
  await expect(preco).toHaveValue('5,899')
  await preco.fill('5,90')
  await seguir.click()
  await expect(page).toHaveURL(/\/2$/)

  await page.goto('/#/nova/gastronomia_alimentacao')
  await page.locator('#item0_preco').focus()
  await colar('item0_preco', '1,234')
  await seguir.click()
  await expect(page.locator('#item0_preco-erro')).toHaveText(erro)

  await simularCafe(page)
  await page.locator('#teste').focus()
  await colar('teste', '26,923')
  await expect(page.getByText(/^Preço: use no máximo dois/)).toBeVisible()
})

test('limpar o aparelho apaga também o treino aberto em outras abas', async ({ page, context }) => {
  const caso = await context.newPage()
  await caso.goto('/#/treino/cafe')
  await caso.locator('#resposta').fill('14,00')
  await caso.getByRole('button', { name: 'Conferir' }).click()
  await expect(caso.getByText('Passo 2 de 5')).toBeAttached()
  // uma terceira aba com o caso pela metade, mas em outra tela
  const inicio = await context.newPage()
  await inicio.goto('/#/treino/cafe')
  await inicio.locator('#resposta').fill('14,00')
  await inicio.getByRole('button', { name: 'Conferir' }).click()
  await expect(inicio.getByText('Passo 2 de 5')).toBeAttached()
  await inicio.goto('/#/')

  await page.goto('/#/')
  await page.evaluate(() =>
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 4, total: 5 } })),
  )
  const lista = await context.newPage()
  await lista.goto('/#/treino')
  await expect(lista.getByText('4 de 5 de primeira')).toBeVisible()

  await page.goto('/#/simulacoes')
  await page.getByRole('button', { name: 'Limpar este aparelho' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Apagar tudo' }).click()
  await expect(lista.getByText('4 de 5 de primeira')).toBeHidden()
  await expect(caso.getByText('Passo 1 de 5')).toBeAttached()
  await caso.reload()
  await expect(caso.getByText('Passo 1 de 5')).toBeAttached()
  await inicio.goto('/#/treino/cafe')
  await expect(inicio.getByText('Passo 1 de 5')).toBeAttached()
})

test('valor inserido pelo teclado do celular é lido como o colado', async ({ page }) => {
  await page.goto('/#/nova/comercio_varejo')
  const preco = page.locator('#preco_unitario')
  for (const [texto, fica] of [
    ['5,899', '5,899'],
    ['1,234.56', '1.234,56'],
    ['-50', '-50'],
    ['10 20', '10; 20'],
    ['10\n20', '10; 20'],
    ['1.500', '1.500,00'],
    ['R$ 1.234,56', '1.234,56'],
    ['.5', '0,50'],
    ['12', '12,00'],
  ] as const) {
    await preco.fill('')
    await preco.focus()
    // uma inserção só, sem o evento de colar
    await page.keyboard.insertText(texto)
    await preco.blur()
    await expect(preco).toHaveValue(fica)
  }
  // mexer num valor com casas demais não corta nenhuma
  await preco.fill('')
  await preco.focus()
  await page.keyboard.insertText('5,899')
  await page.keyboard.press('Home')
  await page.keyboard.type('6')
  await expect(preco).toHaveValue('65,899')
  await page.keyboard.press('End')
  await page.keyboard.press('Backspace')
  await expect(preco).toHaveValue('65,89')

  const quantidade = page.locator('#quantidade_comprada')
  await quantidade.fill('')
  await quantidade.focus()
  await page.keyboard.insertText('10\n20')
  await expect(quantidade).toHaveValue('10; 20')
})

test('teclado que compõe o texto: valor de uma vez, ou tecla a tecla', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'a composição passo a passo só se simula no Chrome')
  await page.goto('/#/nova/comercio_varejo')
  const cdp = await page.context().newCDPSession(page)
  const compor = (text: string) =>
    cdp.send('Input.imeSetComposition', {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    })
  const preco = page.locator('#preco_unitario')
  for (const [passos, fica] of [
    [['5,899'], '5,899'],
    [['-50'], '-50'],
    [['1', '12', '12,', '12,5', '12,50'], '12,50'],
    [['4', '45'], '45,00'],
  ] as const) {
    await preco.fill('')
    await preco.focus()
    for (const p of passos) await compor(p)
    await page.keyboard.insertText(passos.at(-1)!)
    await preco.blur()
    await expect(preco).toHaveValue(fica)
  }
  const quantidade = page.locator('#quantidade_comprada')
  await quantidade.fill('')
  await quantidade.focus()
  for (const p of ['1', '1 ', '1 0', '1 00', '1 000']) await compor(p)
  await page.keyboard.insertText('1 000')
  await expect(quantidade).toHaveValue('1 000')
})
