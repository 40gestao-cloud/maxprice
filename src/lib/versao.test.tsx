// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// Service worker de mentira: o jsdom não tem um.
class Alvo extends EventTarget {
  state = 'installing'
  postMessage = vi.fn()
  passar(state: string) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}
class Registro extends EventTarget {
  active: Alvo | null = new Alvo()
  waiting: Alvo | null = null
  installing: Alvo | null = null
  update = vi.fn(() => Promise.resolve())
  chegar(sw = new Alvo()) {
    this.installing = sw
    this.dispatchEvent(new Event('updatefound'))
    this.installing = null
    this.waiting = sw
    sw.passar('installed')
    return sw
  }
}
let reg: Registro

async function abrir({ controlada = true, hash = '' } = {}) {
  vi.resetModules()
  window.location.hash = hash
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: Object.assign(new EventTarget(), {
      controller: controlada ? {} : null,
      register: () => Promise.resolve(reg),
    }),
  })
  const { vigiarVersao } = await import('./versao')
  const { VersaoNova } = await import('../componentes/VersaoNova')
  render(<VersaoNova />)
  await act(() => vigiarVersao())
}
const aviso = () => screen.queryByRole('button', { name: 'Atualizar' })

beforeEach(() => {
  reg = new Registro()
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'serviceWorker')
})

test('avisa quando a versão nova termina de baixar', async () => {
  await abrir()
  expect(aviso()).toBeNull()
  await act(async () => void reg.chegar())
  expect(aviso()).not.toBeNull()
})

test('avisa se ela já estava esperando ao abrir', async () => {
  reg.waiting = new Alvo()
  await abrir()
  expect(aviso()).not.toBeNull()
})

test('a primeira instalação não é novidade', async () => {
  reg.active = null
  await abrir({ controlada: false })
  await act(async () => void reg.chegar())
  expect(aviso()).toBeNull()
})

test('"Depois" cala esta versão, mas não a seguinte', async () => {
  await abrir()
  let sw!: Alvo
  await act(async () => void (sw = reg.chegar()))
  fireEvent.click(screen.getByRole('button', { name: 'Depois' }))
  await act(async () => sw.passar('activated'))
  expect(aviso()).toBeNull()
  await act(async () => void reg.chegar())
  expect(aviso()).not.toBeNull()
})

test('com o app aberto, procura a cada 5 minutos e insiste se faltar internet', async () => {
  await abrir()
  await act(() => vi.advanceTimersByTimeAsync(4 * 60_000))
  expect(reg.update).not.toHaveBeenCalled()
  reg.update.mockRejectedValueOnce(new Error('sem internet'))
  await act(() => vi.advanceTimersByTimeAsync(60_000))
  expect(reg.update).toHaveBeenCalledTimes(1)
  await act(() => vi.advanceTimersByTimeAsync(60_000))
  expect(reg.update).toHaveBeenCalledTimes(2)
  await act(() => vi.advanceTimersByTimeAsync(4 * 60_000))
  expect(reg.update).toHaveBeenCalledTimes(2)
})

test('página que já veio nova da internet não recebe aviso falso', async () => {
  const script = document.createElement('script')
  script.type = 'module'
  script.setAttribute('src', '/assets/index-NOVO.js')
  // sem carregar nada: o jsdom não executa scripts de fora
  document.head.append(script)
  const sw = (lista: string) =>
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(lista, { status: 200 })))
  sw('assets/index-NOVO.js')
  await abrir({ controlada: false })
  await act(async () => void reg.chegar())
  expect(aviso()).toBeNull()
  sw('assets/index-OUTRO.js')
  await act(async () => void reg.chegar())
  await act(() => vi.advanceTimersByTimeAsync(10))
  expect(aviso()).not.toBeNull()
  script.remove()
})

test('na aula o aviso espera; no treino diz que o caso continua de onde está', async () => {
  reg.waiting = new Alvo()
  await abrir({ hash: '#/aula/comercio_varejo' })
  expect(aviso()).toBeNull()
  await act(async () => {
    window.location.hash = '#/treino/qualquer'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(aviso()).not.toBeNull()
  expect(screen.getByText(/continua do passo em que você está/)).toBeDefined()
})

test('Atualizar pede a troca uma vez e trava o botão', async () => {
  const sw = (reg.waiting = new Alvo())
  await abrir()
  fireEvent.click(aviso()!)
  expect(sw.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
  expect(screen.getByRole('button', { name: 'Atualizando' })).toHaveProperty('disabled', true)
  expect(screen.queryByRole('button', { name: 'Depois' })).toBeNull()
})

test('navegador que bloqueia o service worker não quebra o app', async () => {
  reg = undefined as unknown as Registro
  await abrir()
  expect(aviso()).toBeNull()
})
