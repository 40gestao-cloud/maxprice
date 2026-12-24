// @vitest-environment jsdom
// Os caminhos principais de quem usa o app, do jeito que a pessoa faz: tocando.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { clear, createStore, get, set } from 'idb-keyval'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { casoPorId } from '../casos/casos'
import {
  listar,
  nomeDaCopia,
  novaSimulacao,
  salvar,
  type Simulacao,
  tirarRestosDoEnvio,
} from '../lib/simulacoes'
import { gerarCopia } from '../lib/copia'
import { copiarTexto } from '../lib/copiarTexto'
import { Comparar } from './Comparar'
import { Resultado } from './Resultado'
import { Simulacoes } from './Simulacoes'
import { useState } from 'react'

import { Entrada } from '../componentes/Campo'
import { ErroNaTela } from '../componentes/ErroNaTela'
import { Simulador } from './Simulador'
import { Casos, Treino } from './Treino'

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

describe('Ponto de equilíbrio', () => {
  // Conta feita fora do motor: custo 12 + 80 ÷ 40 = 14; fixo 45.000 ÷ 180.000 = 25%;
  // divisor 1 − 0,48 = 0,52; preço 26,92; imposto 1,62; cartão 0,54;
  // margem de contribuição 10,76; 45.000 ÷ 10,76 = 4.182,2 → 4.183 vendas;
  // 45.000 × 26,92 ÷ 10,76 = R$ 112.583,64.
  it('mostra as vendas e o faturamento do mês', async () => {
    render(<Resultado sim={await guardada(cafe)} />)
    const painel = screen.getByRole('heading', { name: 'Ponto de equilíbrio' }).parentElement!
    expect(painel.textContent).toContain('4.183 vendas')
    expect(painel.textContent).toMatch(/vendas por mês, cerca de R\$\s112\.583,64 em vendas\./)
  })

  it('avisa que o faturamento não tem o imposto por fora', async () => {
    render(<Resultado sim={await guardada(cafe, { imposto_por_fora: '10' })} />)
    const painel = screen.getByRole('heading', { name: 'Ponto de equilíbrio' }).parentElement!
    expect(painel.textContent).toContain('em vendas, sem contar o imposto por fora.')
  })
})

describe('Quanto precisa encher', () => {
  const pousada = casoPorId('pousada')!
  const painel = async (campos: Partial<typeof cafe.campos>) => {
    render(<Resultado sim={await guardada(pousada, campos)} />)
    return screen.getByRole('heading', { name: 'Quanto precisa encher' }).parentElement!.textContent
  }

  // 18.000 ÷ 151,76 = 118,6 → 119 de 300 diárias = 39,7%
  it('na diária, diz a ocupação que paga as contas', async () => {
    const texto = await painel({})
    expect(texto).toContain('Com 119 diárias no mês, ou 39,7% de ocupação, você empata.')
    expect(texto).toMatch(/Só a metade90 diáriasPrejuízo de R\$\s4\.341,60/)
    expect(screen.queryByRole('heading', { name: 'Ponto de equilíbrio' })).toBeNull()
  })

  it('sem lucro, o esperado é o próprio mínimo, sem falso prejuízo de centavos', async () => {
    const texto = await painel({ lucro: '0' })
    expect(texto).toContain('Com 180 diárias no mês')
    expect(texto).toContain('Empata')
    expect(texto).not.toMatch(/-\d|NaN|Infinity/)
  })

  it('sem os gastos do mês, fica o ponto de equilíbrio pedindo o dado', async () => {
    const s = await guardada(pousada, { metodo_fixo: 'valor', fixo_por_venda: '100' })
    render(<Resultado sim={s} />)
    expect(screen.getByRole('heading', { name: 'Ponto de equilíbrio' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Quanto precisa encher' })).toBeNull()
  })
})

describe('O erro mais comum', () => {
  const doQuadro = (campos: Partial<typeof cafe.campos>) => {
    render(<Resultado sim={novaSimulacao('comercio_varejo', { ...cafe.campos, ...campos })} />)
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

describe('Limpar este aparelho', () => {
  it('aparece também para quem só treinou', async () => {
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 3, total: 5 } }))
    render(<Simulacoes />)
    fireEvent.click(await screen.findByRole('button', { name: 'Limpar este aparelho' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Apagar tudo' }))
    await waitFor(() => expect(localStorage.getItem('maxprice:treino')).toBeNull())
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Limpar este aparelho' })).toBeNull(),
    )
  })
})

describe('Navegador que recusa', () => {
  const recusar = (metodo: 'put' | 'delete' | 'clear', nome: string) =>
    vi.spyOn(IDBObjectStore.prototype, metodo).mockImplementation(() => {
      throw new DOMException('recusado', nome)
    })

  it('apagar uma ou limpar tudo: diz o que continua no aparelho, e some quando dá certo', async () => {
    // como no Chrome novo, em que rolar devolve uma promessa
    const rolar = vi.fn(() => Promise.resolve())
    Object.assign(Element.prototype, { scrollIntoView: rolar })
    await guardada(cafe)
    render(<Simulacoes />)
    const umaSo = async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Apagar Café 500 g' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Apagar' }))
    }
    const tudo = async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Limpar este aparelho' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Apagar tudo' }))
    }
    const semApagar = recusar('delete', 'UnknownError')
    await umaSo()
    expect(await screen.findByText(/não deixou apagar “Café 500 g”/)).toBeTruthy()
    semApagar.mockRestore()

    const semLimpar = recusar('clear', 'UnknownError')
    await tudo()
    expect(await screen.findByText(/não deixou apagar as simulações deste aparelho/)).toBeTruthy()
    expect(screen.queryByText(/não deixou apagar “Café 500 g”/)).toBeNull()
    expect(screen.getByText('Café 500 g')).toBeTruthy()
    semLimpar.mockRestore()

    await tudo()
    expect(await screen.findByText('Seu primeiro preço começa aqui')).toBeTruthy()
    expect(screen.queryByText(/não deixou apagar/)).toBeNull()
    expect(rolar).toHaveBeenCalledTimes(2)
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('abrir cópia: separa falta de espaço de outra recusa', async () => {
    const copia = gerarCopia([await guardada(cafe)], {})
    await clear(createStore('maxprice', 'simulacoes'))
    const { container } = render(<Simulacoes />)
    await screen.findByText('Cópia de segurança')
    const arquivo = { size: copia.length, text: async () => copia }
    for (const [nome, texto] of [
      ['QuotaExceededError', /Faltou espaço neste aparelho/],
      ['UnknownError', /Não deu para abrir a cópia neste navegador/],
    ] as const) {
      const recusa = recusar('put', nome)
      fireEvent.change(container.querySelector('input[type=file]')!, {
        target: { files: [arquivo] },
      })
      expect(await screen.findByText(texto)).toBeTruthy()
      recusa.mockRestore()
    }
    expect(await listar()).toHaveLength(0)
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
    // data que não existe no calendário: escrevê-la na tela daria erro
    await set('x', { ...cafe, id: 'x', dono: 'visitante', atualizadaEm: 9e15 }, guarda)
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

describe('O app não manda nada ao professor', () => {
  it('o preço e o Treinar não têm mais o que mandar', async () => {
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 4, total: 5 } }))
    render(<Resultado sim={await guardada(cafe)} />)
    render(<Casos />)
    expect(screen.queryByRole('button', { name: /mandar/i })).toBeNull()
    expect(document.body.textContent).not.toMatch(/professor/i)
    localStorage.clear()
  })

  it('a conta que tinha chegado por link fica como simulação comum, sem o nome de quem mandou', async () => {
    const guarda = createStore('maxprice', 'simulacoes')
    const antiga = novaSimulacao(cafe.nicho, cafe.campos)
    const resto = { autor: 'Ana', feitaEm: 5, desafio: 'd1', gabarito: true, enunciado: 'Use 20%.' }
    await set('recebida-1', { ...antiga, id: 'recebida-1', ...resto }, guarda)
    await set('y', null, guarda)
    const minha = await guardada(corte)
    localStorage.setItem('maxprice:nome', 'Rui')
    await tirarRestosDoEnvio()
    expect(await get('recebida-1', guarda)).toEqual({ ...antiga, id: 'recebida-1' })
    expect(await get(minha.id, guarda)).toEqual(minha)
    expect(localStorage.getItem('maxprice:nome')).toBeNull()
    render(<Simulacoes />)
    expect(await screen.findByText('Café 500 g')).toBeTruthy()
    // e pode ser mudada como as outras
    cleanup()
    render(<Simulador id="recebida-1" etapa={0} />)
    expect(
      ((await screen.findByLabelText(/Preço de compra/)) as HTMLInputElement).matches(':disabled'),
    ).toBe(false)
  })
})

describe('Leitura que falha', () => {
  const semLeitura = () => {
    const calar = () => {
      throw new DOMException('negado', 'UnknownError')
    }
    return [
      vi.spyOn(IDBObjectStore.prototype, 'get').mockImplementation(calar),
      vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(calar),
    ]
  }
  it('não diz que a simulação foi apagada', async () => {
    const s = await guardada(cafe)
    // a recém-criada abre da memória: criar outra tira esta de lá
    novaSimulacao(corte.nicho)
    const espioes = semLeitura()
    for (const tela of [
      <Simulador key="p" id={s.id} etapa={null} />,
      <Simulador key="d" id={s.id} etapa={1} />,
      <Comparar key="c" a={s.id} />,
    ]) {
      render(tela)
      expect(await screen.findByText('Não deu para abrir')).toBeTruthy()
      expect(screen.queryByText('Simulação não encontrada')).toBeNull()
      cleanup()
    }
    espioes.forEach((e) => e.mockRestore())
  })
})

describe('Comparar com outra aba aberta', () => {
  it('mostra o que a outra aba gravou e percebe o que ela apagou', async () => {
    const a = await guardada(cafe)
    const b = await guardada(cafe, { lucro: '20' })
    render(<Comparar a={a.id} b={b.id} />)
    expect(await screen.findByRole('row', { name: /Margem de lucro 15% 20%/ })).toBeTruthy()
    const guarda = createStore('maxprice', 'simulacoes')
    await set(b.id, { ...b, campos: { ...b.campos, lucro: '10' } }, guarda)
    fireEvent(document, new Event('visibilitychange'))
    expect(await screen.findByRole('row', { name: /Margem de lucro 15% 10%/ })).toBeTruthy()
    await clear(guarda)
    fireEvent(document, new Event('visibilitychange'))
    expect(await screen.findByText('Simulação não encontrada')).toBeTruthy()
  })
})

describe('Dois números colados', () => {
  function Quantidade() {
    const [valor, setValor] = useState('')
    return <Entrada id="q" rotulo="Quantidade" valor={valor} aoMudar={setValor} />
  }
  it('na quantidade, 10 e 20 não viram 1020', () => {
    render(<Quantidade />)
    const campo = screen.getByLabelText('Quantidade') as HTMLInputElement
    fireEvent.paste(campo, { clipboardData: { getData: () => '10\n20' } })
    expect(campo.value).toBe('10; 20')
    // um número só segue o caminho normal do navegador
    expect(fireEvent.paste(campo, { clipboardData: { getData: () => '1 500' } })).toBe(true)
  })
  it('na resposta do Treinar também', () => {
    render(<Treino id="cafe" />)
    fireEvent.change(screen.getByLabelText(/Quanto custa/), { target: { value: '14' } })
    fireEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    const campo = screen.getByLabelText(/Quanto somam/) as HTMLInputElement
    fireEvent.paste(campo, { clipboardData: { getData: () => '4\t8' } })
    expect(campo.value).toBe('4; 8')
  })
})

describe('Progresso do Treinar', () => {
  it('zera só depois de confirmar, e o foco vai para o título', async () => {
    localStorage.setItem('maxprice:treino', JSON.stringify({ cafe: { acertos: 4, total: 5 } }))
    render(<Casos />)
    fireEvent.click(screen.getByRole('button', { name: 'Zerar o progresso' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
    expect(localStorage.getItem('maxprice:treino')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Zerar o progresso' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Zerar' }))
    expect(localStorage.getItem('maxprice:treino')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Zerar o progresso' })).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }))
  })

  it('avisa quando o navegador não deixou guardar o resultado', () => {
    render(<Treino id="cafe" />)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError')
    })
    for (let passo = 0; passo < 5; passo++) {
      for (let erro = 0; erro < 2; erro++) {
        fireEvent.change(document.getElementById('resposta')!, { target: { value: '99999' } })
        fireEvent.click(screen.getByRole('button', { name: 'Conferir' }))
      }
      fireEvent.click(screen.getByRole('button', { name: 'Ver a resposta' }))
    }
    expect(screen.getByText(/não deixou guardar o resultado/)).toBeTruthy()
    setItem.mockRestore()
    sessionStorage.clear()
  })
})

describe('Preço mínimo', () => {
  it('testado, dá nem lucro nem prejuízo, mesmo com o centavo do arredondamento', async () => {
    // vários custos: em parte deles, a soma das parcelas arredondadas deixava R$ 0,01
    for (let c = 1; c <= 40; c++) {
      const campos = { ...cafe.campos, preco_unitario: `${c},37` }
      render(<Resultado sim={novaSimulacao(cafe.nicho, campos)} />)
      const minimo = screen
        .getByText(/Preço sem lucro e sem prejuízo/)
        .textContent.match(/[\d.]+,\d\d/)![0]
      fireEvent.change(screen.getByLabelText('Se eu vender por'), { target: { value: minimo } })
      expect(screen.getByText('Nem lucro nem prejuízo')).toBeTruthy()
      expect(screen.getByText('Margem de 0% sobre o preço')).toBeTruthy()
      cleanup()
    }
  })
})

describe('Virada do ano com a página aberta', () => {
  it('o aviso do MEI usa o ano do dia', async () => {
    const mei = {
      ...cafe.campos,
      regime: 'mei',
      metodo_fixo: 'mes',
      custos_fixos_mes: '900,00',
      faturamento_mes: '9.000,00',
    }
    const sim = novaSimulacao(cafe.nicho, mei as typeof cafe.campos)
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 31) })
    const { rerender } = render(<Resultado sim={sim} />)
    const antes = document.body.textContent
    vi.setSystemTime(new Date(2027, 0, 1))
    rerender(<Resultado sim={{ ...sim }} />)
    fireEvent(window, new Event('beforeprint'))
    const depois = document.body.textContent
    vi.useRealTimers()
    expect(antes).toContain('31 de dezembro de 2026')
    expect(depois).toContain('1 de janeiro de 2027')
    const aviso = (t: string) => t.match(/MEI[^.]*\./)?.[0]
    expect(aviso(antes)).toBeTruthy()
    expect(aviso(depois)).not.toBe(aviso(antes))
  })

  it('quem volta para a página já aberta vê o ano novo, sem mexer em nada', async () => {
    const s = await guardada(cafe, {
      regime: 'mei',
      metodo_fixo: 'mes',
      custos_fixos_mes: '900,00',
      faturamento_mes: '12.000,00',
    })
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 31) })
    try {
      render(<Simulador id={s.id} etapa={null} />)
      expect(await screen.findByText(/Em 2026, o MEI/)).toBeTruthy()
      vi.setSystemTime(new Date(2027, 0, 1))
      fireEvent(document, new Event('visibilitychange'))
      expect(await screen.findByText(/Em 2027, o MEI/)).toBeTruthy()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('Relógio do aparelho corrigido', () => {
  it('a mudança mais nova vale, mesmo com a data da anterior no futuro', async () => {
    const s = await guardada(cafe)
    const futuro = Date.now() + 4 * 365 * 86_400_000
    await salvar({ ...s, atualizadaEm: futuro })
    // a recém-criada abre da memória: criar outra tira esta de lá
    novaSimulacao(corte.nicho)
    render(<Simulador id={s.id} etapa={0} />)
    fireEvent.change(await screen.findByLabelText(/Nome do produto/), { target: { value: 'Novo' } })
    // a outra aba só troca o que mostra por uma gravação com data maior
    await waitFor(async () => {
      const [gravada] = await listar()
      expect(gravada!.campos.produto).toBe('Novo')
      expect(gravada!.atualizadaEm).toBeGreaterThan(futuro)
    })
  })
})
