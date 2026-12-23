import { useState } from 'react'

import { lerRota, useHash } from '../lib/rota'
import { atualizar, deixarParaDepois, useVersaoNova } from '../lib/versao'
import { Botao } from './base'

/**
 * Versão nova do app, numa etiqueta de preço amarela pendurada no canto: o símbolo do
 * MaxPrice. Só troca quando a pessoa aceita, nunca no meio da atividade.
 */
export function VersaoNova() {
  const nova = useVersaoNova()
  const { tela } = lerRota(useHash())
  const [atualizando, setAtualizando] = useState(false)
  return (
    // a região existe desde o começo: assim o leitor de tela anuncia quando o aviso chega
    <div
      role="status"
      className="versao-nova pointer-events-none fixed inset-x-3 z-20 flex justify-end sm:inset-x-6 print:hidden"
    >
      {/* a aula ocupa a tela toda, como num projetor: lá o aviso espera */}
      {nova && tela !== 'aula' && (
        <div className="etiqueta-nova pointer-events-auto w-full max-w-md">
          <div className="etiqueta-nova-corpo relative bg-lucro py-4 pr-4 pl-14 text-tinta sm:py-5 sm:pr-5 sm:pl-17">
            <span
              aria-hidden
              className="absolute -right-2 -bottom-9 text-[7.5rem] leading-none font-extrabold text-lucro-escuro/35"
            >
              R$
            </span>
            {/* o furo do cordão */}
            <span
              aria-hidden
              className="absolute top-1/2 left-5 size-5 -translate-y-1/2 rounded-full bg-marca-escura ring-4 ring-white sm:left-6"
            />
            <p className="relative text-xl leading-tight font-extrabold">
              {atualizando ? 'Trocando a etiqueta…' : 'MaxPrice de etiqueta nova!'}
            </p>
            <p className="relative mt-1 text-sm font-semibold">
              {tela === 'treino'
                ? 'Saiu uma versão nova. Ao atualizar, este caso continua do passo em que você está.'
                : 'Saiu uma versão nova. O que você salvou continua neste aparelho.'}
            </p>
            <div className="relative mt-3 flex gap-2 sm:gap-3">
              <Botao
                className="min-w-0 flex-1 max-sm:px-3"
                disabled={atualizando}
                aria-busy={atualizando}
                onClick={() => {
                  // resposta na hora: no celular, a página nova leva alguns segundos
                  setAtualizando(true)
                  atualizar()
                }}
              >
                {atualizando && (
                  <span
                    aria-hidden
                    className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
                  />
                )}
                {atualizando ? 'Atualizando' : 'Atualizar'}
              </Botao>
              {!atualizando && (
                <Botao estilo="claro" className="max-sm:px-3" onClick={deixarParaDepois}>
                  Depois
                </Botao>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
