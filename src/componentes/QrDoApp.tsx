// Botão de QR code no topo: abre o código grande, para a turma ler da tela ou do
// projetor e instalar o MaxPrice no celular. O desenho é um arquivo pronto
// (public/qr-maxprice.svg, feito por design/qr/gerar-qr.mjs).
import { useEffect, useRef, useState } from 'react'

import { Icone } from './Icone'

export const ENDERECO_DO_APP = 'maxpriceoficial.vercel.app'

export function QrDoApp() {
  const [aberto, setAberto] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        aria-label="QR code para abrir no celular"
        aria-haspopup="dialog"
        data-dica="QR code para abrir no celular"
        // amarelo com relevo: a única peça do topo que abre algo, não muda de tela
        className="dica dica-fim relevo flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl bg-lucro px-2.5 font-extrabold text-tinta [--relevo:#a88600] lg:px-4"
      >
        <Icone nome="qr" className="size-6" />
        <span className="hidden lg:inline">No celular</span>
      </button>
      {aberto && <JanelaQr aoFechar={() => setAberto(false)} />}
    </>
  )
}

function JanelaQr({ aoFechar }: { aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copiado, setCopiado] = useState(false)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    // a página de trás não rola com o código aberto
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = antes
    }
  }, [])

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`https://${ENDERECO_DO_APP}`)
      setCopiado(true)
    } catch {
      // sem permissão para a área de transferência: o endereço segue à vista
    }
  }

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        // Esc: quem fecha é o React, igual ao botão
        e.preventDefault()
        aoFechar()
      }}
      // clique no fundo escuro fecha
      onClick={(e) => e.target === e.currentTarget && aoFechar()}
      aria-labelledby="qr-titulo"
      className="surgir m-auto max-h-[calc(100dvh-1.5rem)] w-fit max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-3xl bg-transparent p-0 text-tinta backdrop:bg-tinta/80"
    >
      {/* o código manda na tela: cresce com a altura da janela, para ser lido de longe no projetor */}
      <div className="grid w-[min(calc(100vw_-_1.5rem),58dvh,34rem)] overflow-hidden rounded-3xl shadow-[0_6px_0_var(--color-marca-escura)] md:w-auto md:grid-cols-[min(78dvh,52vw,40rem)_minmax(0,24rem)]">
        <div className="flex items-center justify-center bg-lucro">
          <img
            src="/qr-maxprice.svg"
            alt={`QR code que abre ${ENDERECO_DO_APP}`}
            className="block aspect-square w-full"
          />
        </div>
        <div className="relative flex flex-col justify-center gap-5 bg-marca p-5 text-white sm:p-8">
          <button
            type="button"
            onClick={aoFechar}
            aria-label="Fechar"
            className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-xl bg-marca-escura hover:bg-white hover:text-marca"
          >
            <Icone nome="fechar" className="size-5" />
          </button>
          <p className="hidden items-center gap-2 text-3xl font-extrabold tracking-tight md:flex">
            <img
              src="/simbolo-2x.png"
              srcSet="/simbolo-2x.png 1x, /simbolo-3x.png 2x"
              alt=""
              width="84"
              height="48"
              className="h-12 w-auto"
            />
            <span>
              Max<span className="text-lucro">Price</span>
            </span>
          </p>
          <div className="pr-12 md:pr-0">
            <h2 id="qr-titulo" className="text-2xl leading-tight font-extrabold sm:text-3xl">
              Aponte a câmera do celular
            </h2>
            <p className="mt-2">Abre o MaxPrice. Funciona sem internet depois de instalado.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl bg-lucro px-3 py-2 font-extrabold break-all text-tinta">
              {ENDERECO_DO_APP}
            </span>
            <button
              type="button"
              onClick={() => void copiar()}
              className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-marca-suave px-3 font-bold hover:bg-marca-escura"
            >
              {copiado && <Icone nome="certo" className="size-5" />}
              {copiado ? 'Link copiado' : 'Copiar link'}
            </button>
          </div>
          <dl className="grid gap-3 border-t-2 border-dashed border-marca-media pt-5 text-sm">
            <div className="rounded-xl bg-marca-escura p-3">
              <dt className="font-extrabold">Android</dt>
              <dd className="mt-1">
                No Chrome, abra o menu de três pontos e toque em “Instalar app” ou “Adicionar à tela
                inicial”.
              </dd>
            </div>
            <div className="rounded-xl bg-marca-escura p-3">
              <dt className="font-extrabold">iPhone</dt>
              <dd className="mt-1">
                No Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </dialog>
  )
}
