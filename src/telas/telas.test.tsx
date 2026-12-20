// @vitest-environment jsdom
// Os caminhos principais de quem usa o app, do jeito que a pessoa faz: tocando.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { clear, createStore } from 'idb-keyval'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { casoPorId } from '../casos/casos'
import { empacotar } from '../lib/compartilhar'
import { listar, novaSimulacao, salvar, type Simulacao } from '../lib/simulacoes'
import { Comparar } from './Comparar'
import { Resultado } from './Resultado'
import { Simulacoes } from './Simulacoes'
import { Receber } from './Simulador'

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
    render(<Resultado sim={s} />)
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

describe('Link recebido', () => {
  it('guarda a simulação, com quem mandou, e abre no preço', async () => {
    const pacote = empacotar(cafe.nicho, cafe.campos, 'Bruno')
    render(<Receber nicho={cafe.nicho} pacote={pacote} />)
    await waitFor(() => expect(window.location.hash).toMatch(/^#\/resultado\/recebida-/))
    const [s] = await listar()
    expect(s).toMatchObject({ autor: 'Bruno', nicho: 'comercio_varejo' })
    expect(s!.campos).toEqual(cafe.campos)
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

  it('mostra os dois lado a lado com a frase que resume', async () => {
    const a = await guardada(cafe)
    const b = await guardada(cafe, { lucro: '20' })
    render(<Comparar a={a.id} b={b.id} />)
    expect(await screen.findByText(/No segundo cenário, o preço sobe/)).toBeTruthy()
    expect(screen.getByRole('row', { name: /Margem de lucro 15% 20%/ })).toBeTruthy()
  })
})
