// @vitest-environment jsdom
// Os caminhos principais de quem usa o app, do jeito que a pessoa faz: tocando.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { clear, createStore, set } from 'idb-keyval'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { casoPorId } from '../casos/casos'
import { empacotar, empacotarDesafio } from '../lib/compartilhar'
import { listar, nomeDaCopia, novaSimulacao, salvar, type Simulacao } from '../lib/simulacoes'
import { copiarTexto } from '../lib/copiarTexto'
import { Comparar } from './Comparar'
import { Desafio } from './Desafio'
import { Inicio } from './Inicio'
import { Resultado } from './Resultado'
import { Simulacoes } from './Simulacoes'
import { useState } from 'react'

import { Entrada } from '../componentes/Campo'
import { ErroNaTela } from '../componentes/ErroNaTela'
import { Receber, Simulador } from './Simulador'
import { Treino } from './Treino'

const cafe = casoPorId('cafe')!
const corte = casoPorId('corte')!

const guardada = async (caso: typeof cafe, mudanca: Partial<typeof cafe.campos> = {}) => {
  const s: Simulacao = novaSimulacao(caso.nicho, { ...caso.campos, ...mudanca })
  await salvar(s)
  return s
}

beforeEach(async () => {
  await clear(createStore('maxprice', 'simulacoes'))
})

describe('Minhas simulações', () => {
  it('lista, filtra por área e apaga depois de confirmar na janela do app', async () => {
    await guardada(cafe)
    await guardada(corte)
    render(<Simulacoes />)
    expect(await screen.findByText('Café 500 g')).toBeTruthy()
    expect(screen.getByText('Corte masculino')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Beleza/ }))
    expect(screen.queryByText('Café 500 g')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Todas/ }))

    fireEvent.click(screen.getByRole('button', { name: 'Apagar Café 500 g' }))
    const janela = await screen.findByRole('dialog')
    expect(within(janela).getByText('Apagar “Café 500 g”?')).toBeTruthy()
    fireEvent.click(within(janela).getByRole('button', { name: /Apagar/ }))
    await waitFor(() => expect(screen.queryByText('Café 500 g')).toBeNull())
    expect((await listar()).map((s) => s.campos.produto)).toEqual(['Corte masculino'])
  })

  it('cancelar não apaga nada', async () => {
    await guardada(cafe)
    render(<Simulacoes />)
    fireEvent.click(await screen.findByRole('button', { name: 'Apagar Café 500 g' }))
    fireEvent.click(within(await screen.findByRole('dialog')).getByText('Cancelar'))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(await listar()).toHaveLength(1)
  })
})

describe('Mandar para o professor', () => {
  it('monta a mensagem com o nome, o resumo e o link', async () => {
    const copiar = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: copiar },
      configurable: true,
    })
    const s = await guardada(cafe)
    render(<Resultado sim={s} aoMudar={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mandar para o professor' }))
    const janela = await screen.findByRole('dialog')
    fireEvent.change(within(janela).getByLabelText(/Seu nome/), { target: { value: 'Ana' } })
    fireEvent.click(within(janela).getByRole('button', { name: /Copiar/ }))
    await waitFor(() => expect(within(janela).getByText('Copiado')).toBeTruthy())
    const mensagem = (copiar.mock.calls[0] as unknown as [string])[0]
    expect(mensagem).toContain('*Café 500 g* (Comércio)')
    expect(mensagem).toContain('Feita por Ana')
    expect(mensagem).toMatch(/\/#\/abrir\/comercio_varejo\/[\w-]+$/)
    // o nome fica guardado para a próxima vez
    expect(localStorage.getItem('maxprice:nome')).toBe('Ana')
  })
})

describe('Ponto de equilíbrio', () => {
  // Conta feita fora do motor: custo 12 + 80 ÷ 40 = 14; fixo 45.000 ÷ 180.000 = 25%;
  // divisor 1 − 0,48 = 0,52; preço 26,92; imposto 1,62; cartão 0,54;
  // margem de contribuição 10,76; 45.000 ÷ 10,76 = 4.182,2 → 4.183 vendas;
  // 45.000 × 26,92 ÷ 10,76 = R$ 112.583,64.
  it('mostra as vendas e o faturamento do mês', async () => {
    render(<Resultado sim={await guardada(cafe)} aoMudar={() => {}} />)
    const painel = screen.getByRole('heading', { name: 'Ponto de equilíbrio' }).parentElement!
    expect(painel.textContent).toContain('4.183 vendas')
    expect(painel.textContent).toMatch(/vendas por mês, cerca de R\$\s112\.583,64 em vendas\./)
  })

  it('avisa que o faturamento não tem o imposto por fora', async () => {
    render(<Resultado sim={await guardada(cafe, { imposto_por_fora: '10' })} aoMudar={() => {}} />)
    const painel = screen.getByRole('heading', { name: 'Ponto de equilíbrio' }).parentElement!
    expect(painel.textContent).toContain('em vendas, sem contar o imposto por fora.')
  })
})

describe('O erro mais comum', () => {
  const doQuadro = (campos: Partial<typeof cafe.campos>) => {
    render(
      <Resultado
        sim={novaSimulacao('comercio_varejo', { ...cafe.campos, ...campos })}
        aoMudar={() => {}}
      />,
    )
    const quadro = screen.getByRole('heading', { name: 'O erro mais comum' }).parentElement!
    return quadro.textContent.replace(/\s/g, ' ')
  }
  const simples = {
    quantidade_comprada: '1',
    preco_unitario: '100,00',
    frete_pedido: '',
    metodo_fixo: 'nenhum',
    imposto: '0',
    cartao: '',
    lucro: '20',
  }

  // custo 100 + 20% = 120; sem outra despesa, sobram 20
  it.each(['', '10', '26,5'])('o imposto por fora (%s) não come o lucro', (por_fora) => {
    const texto = doQuadro({ ...simples, imposto_por_fora: por_fora })
    expect(texto).toContain('daria R$ 120,00, com lucro de R$ 20,00')
  })

  // cartão de 5% sobre 120 × 1,10 = 6,60; percentuais 20% + 5,5% = 25,5%: 125,50;
  // cartão de 5% sobre 138,05 = 6,90; 125,50 − 100 − 6,90 = 18,60
  it('o cartão segue cobrado sobre o total que o cliente paga', () => {
    const texto = doQuadro({ ...simples, cartao: '5', imposto_por_fora: '10' })
    expect(texto).toContain('daria R$ 125,50, com lucro de R$ 18,60')
  })
})

describe('Desafio no computador da escola', () => {
  const pacote = empacotarDesafio({
    codigo: 'turma-1',
    produto: 'Caneca',
    enunciado: 'Use os dados do quadro.',
    professor: 'Rui',
  })
  const tela = () => render(<Desafio nicho="comercio_varejo" pacote={pacote} />)

  it('o segundo aluno começa a dele, sem mexer na do primeiro', async () => {
    tela()
    fireEvent.click(await screen.findByRole('button', { name: 'Começar a resposta' }))
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/dados\//))
    const [primeira] = await listar()
    await salvar({ ...primeira!, campos: { ...primeira!.campos, preco_unitario: '12,00' } })
    cleanup()

    tela()
    expect(await screen.findByRole('link', { name: 'Continuar a minha resposta' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Começar outra resposta' }))
    await waitFor(async () => expect(await listar()).toHaveLength(2))
    const todas = await listar()
    const segunda = todas.find((s) => s.id !== primeira!.id)!
    expect(segunda).toMatchObject({ desafio: 'turma-1', enunciado: 'Use os dados do quadro.' })
    expect(segunda.campos).toMatchObject({ produto: 'Caneca', preco_unitario: '' })
    expect(todas.find((s) => s.id === primeira!.id)!.campos.preco_unitario).toBe('12,00')
  })
})

describe('Treino com números sorteados', () => {
  it('mostra o número do sorteio, os dados sorteados e confere a conta deles', () => {
    render(<Treino id="cafe" semente={4821} />)
    expect(screen.getByText('Números sorteados, nº 4821.')).toBeTruthy()
    // sorteio 4821: café a 10,50 e frete de 72,00 para 40 unidades → 10,50 + 1,80
    expect(document.body.textContent).toMatch(/R\$\s10,50/)
    expect(document.body.textContent).toMatch(/R\$\s72,00/)
    expect(screen.getByRole('link', { name: 'Números do caso' }).getAttribute('href')).toBe(
      '#/treino/cafe',
    )
    const outro = screen.getByRole('link', { name: 'Sortear de novo' }).getAttribute('href')!
    expect(outro).toMatch(/^#\/treino\/cafe\/\d{4}$/)
    expect(outro).not.toBe('#/treino/cafe/4821')

    fireEvent.change(screen.getByLabelText(/Quanto custa/), { target: { value: '12,30' } })
    fireEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    // passou para os percentuais
    expect(screen.getByLabelText(/Quanto somam os percentuais/)).toBeTruthy()
  })

  it('sem sorteio, oferece sortear e mantém os números da lista', () => {
    render(<Treino id="cafe" />)
    expect(screen.getByText('Números do caso.')).toBeTruthy()
    expect(document.body.textContent).toMatch(/R\$\s12,00/)
    expect(screen.getByRole('link', { name: 'Sortear outros números' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Números do caso' })).toBeNull()
  })
})

describe('Campo de valor em reais', () => {
  function ComEstado({ inicial = '' }: { inicial?: string }) {
    const [valor, setValor] = useState(inicial)
    return (
      <Entrada id="custos" rotulo="Custos fixos do mês" valor={valor} aoMudar={setValor} reais />
    )
  }
  const campo = () => screen.getByLabelText('Custos fixos do mês') as HTMLInputElement

  it('põe o ponto de milhar enquanto digita e os centavos ao sair', () => {
    render(<ComEstado />)
    fireEvent.change(campo(), { target: { value: '45000' } })
    expect(campo().value).toBe('45.000')
    fireEvent.blur(campo())
    expect(campo().value).toBe('45.000,00')
    // apagar tudo deixa vazio, sem virar zero
    fireEvent.change(campo(), { target: { value: '' } })
    fireEvent.blur(campo())
    expect(campo().value).toBe('')
  })

  it('o ponto digitado no teclado do celular vira vírgula', () => {
    render(<ComEstado inicial="12" />)
    const ev = new InputEvent('input', { inputType: 'insertText', data: '.', bubbles: true })
    // como o navegador faz: muda o valor por baixo do React e avisa com o evento
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(campo(), '12.')
    campo().setSelectionRange(3, 3)
    fireEvent(campo(), ev)
    expect(campo().value).toBe('12,')
  })

  it('o ponto vira vírgula também quando chega junto com o número (".5")', () => {
    render(<ComEstado inicial="1.234" />)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
      campo(),
      '1.234.5',
    )
    campo().setSelectionRange(7, 7)
    fireEvent(
      campo(),
      new InputEvent('input', { inputType: 'insertText', data: '.5', bubbles: true }),
    )
    expect(campo().value).toBe('1.234,5')
  })

  it('valor inteiro inserido de uma vez mantém o ponto de milhar', () => {
    render(<ComEstado />)
    for (const [inserido, esperado] of [
      ['45.000', '45.000'],
      ['12.5', '12,5'],
      ['45000.50', '45.000,50'],
    ]) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
        campo(),
        inserido,
      )
      campo().setSelectionRange(inserido!.length, inserido!.length)
      fireEvent(
        campo(),
        new InputEvent('input', { inputType: 'insertText', data: inserido, bubbles: true }),
      )
      expect(campo().value).toBe(esperado)
    }
  })

  it('colar "R$ 1.234,56" ou "45000.50" dá o mesmo valor', () => {
    render(<ComEstado />)
    fireEvent.paste(campo(), { clipboardData: { getData: () => 'R$ 1.234,56' } })
    expect(campo().value).toBe('1.234,56')
    fireEvent.change(campo(), { target: { value: '' } })
    fireEvent.paste(campo(), { clipboardData: { getData: () => '45000.50' } })
    expect(campo().value).toBe('45.000,50')
  })

  it('colar o que não é um valor não vira outro número', () => {
    render(<ComEstado />)
    for (const texto of ['-50', '1e3']) {
      fireEvent.change(campo(), { target: { value: '' } })
      fireEvent.paste(campo(), { clipboardData: { getData: () => texto } })
      fireEvent.blur(campo())
      fireEvent.focus(campo())
      expect(campo().value).toBe(texto)
    }
    // duas células da planilha: não viram 1.020
    fireEvent.change(campo(), { target: { value: '' } })
    fireEvent.paste(campo(), { clipboardData: { getData: () => '10\n20' } })
    fireEvent.blur(campo())
    expect(campo().value).toBe('10; 20')
  })

  it('valor salvo antes com ponto decimal não muda de sentido ao editar', () => {
    render(<ComEstado inicial="12.5" />)
    fireEvent.focus(campo())
    expect(campo().value).toBe('12,5')
    fireEvent.blur(campo())
    expect(campo().value).toBe('12,50')
  })
})

describe('Link recebido', () => {
  it('guarda a simulação, com quem mandou, e abre no preço', async () => {
    const pacote = empacotar(cafe.nicho, cafe.campos, 'Bruno')
    render(<Receber nicho={cafe.nicho} pacote={pacote} />)
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/resultado\/recebida-/))
    const [s] = await listar()
    expect(s).toMatchObject({ autor: 'Bruno', nicho: 'comercio_varejo' })
    expect(s!.campos).toEqual(cafe.campos)
  })

  it('avisa o professor quando o aparelho não deixou guardar', async () => {
    const pacote = empacotar(cafe.nicho, cafe.campos, 'Bruno')
    const aviso = /não deixou salvar/
    const abrirLink = async () => {
      window.location.hash = ''
      render(<Receber nicho={cafe.nicho} pacote={pacote} />)
      await waitFor(() => expect(window.location.hash).toMatch(/^#\/resultado\/recebida-/))
      cleanup()
      render(<Simulador id={window.location.hash.split('/')[2]!} etapa={null} />)
      await screen.findByText('Venda por')
    }
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    await abrirLink()
    expect(await screen.findByText(aviso)).toBeTruthy()
    put.mockRestore()
    cleanup()
    // com espaço, o mesmo link é guardado e não há o que avisar
    await abrirLink()
    expect(await listar()).toHaveLength(1)
    await new Promise((r) => setTimeout(r, 50))
    expect(screen.queryByText(aviso)).toBeNull()
  })

  it('quem manda de novo aparece uma vez, com o último envio na frente', async () => {
    const mandar = async (lucro: string, feitaEm: number) => {
      const campos = { ...cafe.campos, lucro }
      const pacote = empacotar(cafe.nicho, campos, 'Bruno', undefined, feitaEm)
      window.location.hash = ''
      render(<Receber nicho={cafe.nicho} pacote={pacote} />)
      await waitFor(() => expect(window.location.hash).toMatch(/^#\/resultado\/recebida-/))
      cleanup()
    }
    // o professor abriu primeiro o envio mais novo
    await mandar('15', new Date(2026, 10, 5, 10, 30).getTime())
    await mandar('20', new Date(2026, 10, 5, 9, 15).getTime())
    render(<Simulacoes />)
    expect(await screen.findByText(/^1 simulação/)).toBeTruthy()
    expect(screen.getByText(/1 de 1 confere/)).toBeTruthy()
    expect(screen.getByText('Feita em 05/11, 10:30')).toBeTruthy()
    const antes = screen.getByText('1 envio anterior').closest('details')!
    expect(within(antes).getByText('Feita em 05/11, 09:15')).toBeTruthy()
  })

  it('link cortado avisa, sem quebrar', async () => {
    render(<Receber nicho={cafe.nicho} pacote="eyJ2IjoxLCJj" />)
    expect(await screen.findByText('Link incompleto')).toBeTruthy()
    expect(await listar()).toHaveLength(0)
  })
})

describe('Comparar cenários', () => {
  it('cria a cópia para testar e leva aos dados dela', async () => {
    const a = await guardada(cafe)
    render(<Comparar a={a.id} />)
    fireEvent.click(await screen.findByRole('button', { name: /Criar cópia/ }))
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/dados\//))
    const copia = (await listar()).find((s) => s.id !== a.id)!
    expect(copia).toMatchObject({ base: a.id })
    expect(copia.campos.produto).toBe('Café 500 g (outro cenário)')
  })

  it('cada cópia tem um nome só dela', () => {
    const usados = ['Café']
    for (const de of ['Café', 'Café', 'Café (outro cenário 2)', ' café (Outro cenário) ']) {
      usados.push(nomeDaCopia(de, usados))
    }
    expect(usados.slice(1)).toEqual([
      'Café (outro cenário)',
      'Café (outro cenário 2)',
      'Café (outro cenário 3)',
      'café (outro cenário 4)',
    ])
    expect(nomeDaCopia('', [])).toBe('Outro cenário')
    expect(nomeDaCopia('Outro cenário', ['Outro cenário'])).toBe('Outro cenário 2')
    expect(nomeDaCopia('Pão (integral)', [])).toBe('Pão (integral) (outro cenário)')
  })

  it('mostra os dois lado a lado com a frase que resume', async () => {
    const a = await guardada(cafe)
    const b = await guardada(cafe, { lucro: '20' })
    render(<Comparar a={a.id} b={b.id} />)
    expect(await screen.findByText(/No segundo cenário, o preço sobe/)).toBeTruthy()
    expect(screen.getByRole('row', { name: /Margem de lucro 15% 20%/ })).toBeTruthy()
  })
})

describe('Copiar sem a área de transferência nova', () => {
  it('usa o jeito antigo e diz se deu certo', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    const antigo = vi.fn(() => true)
    document.execCommand = antigo
    expect(await copiarTexto('oi')).toBe(true)
    expect(antigo).toHaveBeenCalledWith('copy')
    document.execCommand = vi.fn(() => false)
    expect(await copiarTexto('oi')).toBe(false)
    // não deixa a caixa invisível para trás
    expect(document.querySelector('textarea')).toBeNull()
  })

  it('na janela, avisa quando não deu para copiar', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('negado')) },
      configurable: true,
    })
    document.execCommand = vi.fn(() => false)
    render(<Resultado sim={await guardada(cafe)} aoMudar={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Mandar para o professor' }))
    fireEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: /Copiar/ }),
    )
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.queryByText('Copiado')).toBeNull()
  })
})

describe('Início do professor', () => {
  it('o Continuar mostra só as dele, não as que os alunos mandaram', async () => {
    await guardada(cafe)
    await salvar({ ...novaSimulacao(corte.nicho, corte.campos), autor: 'Ana' })
    render(<Inicio />)
    const titulo = await screen.findByRole('heading', { name: 'Continuar' })
    const continuar = titulo.closest('section')!
    expect(within(continuar).getByText('Café 500 g')).toBeTruthy()
    // "Corte masculino" também é um caso do Treinar, mais abaixo: aqui não pode estar
    expect(within(continuar).queryByText('Corte masculino')).toBeNull()
  })
})

describe('Dúvida comum na aula', () => {
  it('o cartão abre a explicação e o foco volta a ele ao fechar', async () => {
    // o jsdom não mede a tela: o palco do slide fica no tamanho padrão
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    const { AULA_COMERCIO } = await import('../aulas/comercio')
    const { Aula } = await import('./Aula')
    const n = AULA_COMERCIO.slides.findIndex((s) => s.titulo.startsWith('Margem e markup'))
    render(<Aula aula={AULA_COMERCIO} numero={n} />)
    const markup = screen
      .getAllByRole('button')
      .find((b) => b.textContent === 'Clique aqui para entender: O que é markup?')!
    fireEvent.click(markup)
    const janela = screen.getByRole('dialog', { name: 'O que é markup?' })
    expect(janela.textContent).toContain('(preço − custo) ÷ custo')
    fireEvent.click(within(janela).getByRole('button', { name: /Entendi/ }))
    expect(screen.queryByRole('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(markup))
    vi.unstubAllGlobals()
  })
})

describe('Conta recebida sem nome', () => {
  it('vai para a caixa do professor e não vira desafio', async () => {
    render(<Receber nicho={cafe.nicho} pacote={empacotar(cafe.nicho, cafe.campos)} />)
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/resultado\/recebida-/))
    cleanup()
    const [s] = await listar()
    render(<Resultado sim={s!} aoMudar={() => {}} />)
    expect(screen.getByText('Recebida sem nome')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Mandar como desafio' })).toBeNull()
    cleanup()
    render(<Simulacoes />)
    expect(await screen.findByText('Recebidas da turma')).toBeTruthy()
    expect(screen.getByText('Sem nome')).toBeTruthy()
    expect(screen.getByText('Confere com o gabarito')).toBeTruthy()
  })
})

describe('Limpar este aparelho', () => {
  it('apaga também o nome, e aparece para quem só treinou', async () => {
    localStorage.setItem('maxprice:nome', 'Ana')
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 3, total: 5 } }))
    render(<Simulacoes />)
    fireEvent.click(await screen.findByRole('button', { name: 'Limpar este aparelho' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Apagar tudo' }))
    await waitFor(() => expect(localStorage.getItem('maxprice:nome')).toBeNull())
    expect(localStorage.getItem('maxprice:treino')).toBeNull()
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Limpar este aparelho' })).toBeNull(),
    )
  })
})

describe('Registro estragado', () => {
  it('fica de fora da lista, sem derrubar a tela', async () => {
    await guardada(cafe)
    const guarda = createStore('maxprice', 'simulacoes')
    await set(
      'z',
      { id: 'z', dono: 'visitante', nicho: 'antigo', campos: {}, atualizadaEm: 1 },
      guarda,
    )
    await set('y', null, guarda)
    render(<Simulacoes />)
    expect(await screen.findByText('Café 500 g')).toBeTruthy()
    expect(await listar()).toHaveLength(1)
  })

  it('erro inesperado mostra um aviso com saída', () => {
    const calar = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Quebra = () => {
      throw new Error('teste')
    }
    render(
      <ErroNaTela>
        <Quebra />
      </ErroNaTela>,
    )
    expect(screen.getByText('Algo deu errado nesta tela')).toBeTruthy()
    calar.mockRestore()
  })
})
