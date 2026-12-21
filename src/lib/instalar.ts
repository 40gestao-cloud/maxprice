// O navegador oferece a instalação cedo, às vezes antes do React: guardamos aqui.
import { useSyncExternalStore } from 'react'

type PedidoDeInstalacao = Event & { prompt: () => Promise<unknown> }

let pedido: PedidoDeInstalacao | null = null
const ouvintes = new Set<() => void>()
const mudar = (p: PedidoDeInstalacao | null) => {
  pedido = p
  ouvintes.forEach((f) => f())
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  mudar(e as PedidoDeInstalacao)
})
window.addEventListener('appinstalled', () => mudar(null))

const assinar = (f: () => void) => {
  ouvintes.add(f)
  return () => {
    ouvintes.delete(f)
  }
}

/** O iPad se apresenta como Mac; só ele tem tela de toque. */
const ehIOS = () =>
  /iPhone|iPad/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

const instalado = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as { standalone?: boolean }).standalone === true

export function useInstalar() {
  const atual = useSyncExternalStore(assinar, () => pedido)
  return {
    podeInstalar: atual !== null,
    /** iPhone e iPad não têm o botão: a pessoa instala pelo menu do Safari */
    mostrarPassosIOS: ehIOS() && !instalado(),
    instalar: async () => {
      await atual?.prompt()
      mudar(null)
    },
  }
}
