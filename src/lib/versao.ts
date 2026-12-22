// Versão nova do app. O service worker baixa sozinho e fica esperando; aqui o app percebe
// e avisa. Fica fora das telas: trocar de tela, abrir direto numa aula ou um erro não desligam.
import { useSyncExternalStore } from 'react'

/** De quanto em quanto tempo, no máximo, perguntar ao servidor se saiu versão nova. */
const INTERVALO_MS = 5 * 60_000
/** De quanto em quanto tempo ver se o intervalo já passou. */
const CONFERE_MS = 60_000
/** Quanto esperar a versão nova assumir antes de recarregar mesmo assim. */
const ESPERA_TROCA_MS = 3000

let registro: ServiceWorkerRegistration | null = null
/** a última versão já avisada: quem deixou para depois só vê o aviso na seguinte */
let avisada: ServiceWorker | null = null
let nova = false
const ouvintes = new Set<() => void>()
const mudar = (valor: boolean) => {
  nova = valor
  ouvintes.forEach((f) => f())
}
const assinar = (f: () => void) => {
  ouvintes.add(f)
  return () => {
    ouvintes.delete(f)
  }
}

export const useVersaoNova = () => useSyncExternalStore(assinar, () => nova)
export const deixarParaDepois = () => mudar(false)

/**
 * Página aberta sem o service worker (primeira visita ou Ctrl+Shift+R) veio da internet e
 * pode já ser a nova. O sw.js traz a lista de arquivos: se o desta página está lá, é a mesma.
 */
async function paginaJaEhANova(): Promise<boolean> {
  const arquivo = document
    .querySelector<HTMLScriptElement>('script[type="module"][src]')
    ?.src.split('/')
    .pop()
  if (!arquivo) return false
  try {
    const r = await fetch('/sw.js', { cache: 'no-store' })
    return r.ok && (await r.text()).includes(arquivo)
  } catch {
    return false
  }
}

/** Liga a vigia: chamado uma vez, ao abrir o app. */
export async function vigiarVersao(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const abriuSemControle = !navigator.serviceWorker.controller
  let reg: ServiceWorkerRegistration | undefined
  try {
    reg = await navigator.serviceWorker.register('/sw.js')
  } catch {
    reg = undefined
  }
  // navegação privada ou bloqueio: o app funciona igual, só sem cópia no aparelho
  if (!reg) return
  vigiar(reg, abriuSemControle)
}

function vigiar(reg: ServiceWorkerRegistration, abriuSemControle: boolean) {
  registro = reg

  const conferir = async (sw: ServiceWorker) => {
    if (sw === avisada || (abriuSemControle && (await paginaJaEhANova())) || sw === avisada) return
    avisada = sw
    mudar(true)
  }
  const acompanhar = (sw: ServiceWorker | null) => {
    // sem nenhuma versão valendo ainda, esta é a primeira instalação, não uma novidade
    if (!sw || !reg.active) return
    sw.addEventListener('statechange', () => {
      // sem página sob controle, a versão nova não espera: vai direto para "activated"
      if (sw.state === 'installed' || sw.state === 'activated') void conferir(sw)
    })
  }
  acompanhar(reg.installing)
  reg.addEventListener('updatefound', () => acompanhar(reg.installing))
  if (reg.waiting) void conferir(reg.waiting)

  // O navegador só procura versão nova ao abrir; quem deixa o app aberto precisa disto.
  let ultima = Date.now()
  const procurar = () => {
    if (document.visibilityState !== 'visible' || Date.now() - ultima < INTERVALO_MS) return
    ultima = Date.now()
    // sem internet, tenta de novo no próximo minuto ou quando ela voltar
    reg.update().catch(() => {
      ultima = 0
    })
  }
  document.addEventListener('visibilitychange', procurar)
  window.addEventListener('online', procurar)
  setInterval(procurar, CONFERE_MS)
}

/**
 * Passa para a versão nova e recarrega na mesma tela. Só a aba em que a pessoa tocou
 * recarrega: as outras seguem como estão, para não perder uma conta pela metade.
 */
export function atualizar(): void {
  let feito = false
  const recarregar = () => {
    if (feito) return
    feito = true
    window.location.reload()
  }
  const esperando = registro?.waiting
  // já assumiu, por outra aba ou depois de um Ctrl+Shift+R: basta recarregar
  if (!esperando) return recarregar()
  navigator.serviceWorker.addEventListener('controllerchange', recarregar)
  setTimeout(recarregar, ESPERA_TROCA_MS)
  esperando.postMessage({ type: 'SKIP_WAITING' })
}
