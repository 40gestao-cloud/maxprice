// Preparo dos testes de tela (jsdom): banco do aparelho de mentira e o que o
// jsdom ainda não tem, como a janela modal e a rolagem.
import 'fake-indexeddb/auto'

import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

if (typeof window !== 'undefined') {
  afterEach(() => {
    cleanup()
    window.location.hash = ''
    localStorage.clear()
    sessionStorage.clear()
  })
  window.scrollTo = () => {}
  const dialogo = HTMLDialogElement.prototype
  dialogo.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  dialogo.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
