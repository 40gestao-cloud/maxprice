// Baixar e abrir a cópia de segurança: para trocar de aparelho, levar do
// laboratório para casa ou guardar antes de limpar o navegador.
import { type ChangeEvent, useRef, useState } from 'react'

import { gerarCopia, lerCopia, nomeDoArquivo, recadoDaCopia, TAMANHO_MAXIMO } from '../lib/copia'
import { listar, trazer } from '../lib/simulacoes'
import { guardarPlacar, lerProgresso } from '../lib/treino'
import { Aviso, Botao } from './base'
import { Icone } from './Icone'

type Recado = { tipo: 'ok' | 'erro'; texto: string }

export function CopiaDeSeguranca({ aoTrazer }: { aoTrazer: () => void }) {
  const entrada = useRef<HTMLInputElement>(null)
  const [recado, setRecado] = useState<Recado | null>(null)

  const baixar = async () => {
    try {
      const conteudo = gerarCopia(await listar(), lerProgresso())
      const arquivo = new Blob([conteudo], { type: 'application/json' })
      if (arquivo.size > TAMANHO_MAXIMO) {
        return setRecado({
          tipo: 'erro',
          texto: 'São simulações demais para uma cópia só. Apague as que não usa e baixe de novo.',
        })
      }
      const url = URL.createObjectURL(arquivo)
      const a = document.createElement('a')
      a.href = url
      a.download = nomeDoArquivo()
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      setRecado({ tipo: 'ok', texto: 'Cópia baixada. Guarde o arquivo onde não se perca.' })
    } catch {
      setRecado({ tipo: 'erro', texto: 'Não deu para gerar a cópia neste navegador.' })
    }
  }

  const abrir = async (e: ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0]
    // limpa já, para a mesma cópia poder ser escolhida de novo
    e.target.value = ''
    if (!arquivo) return
    if (arquivo.size > TAMANHO_MAXIMO) {
      return setRecado({ tipo: 'erro', texto: 'Esse arquivo é grande demais para ser uma cópia.' })
    }
    try {
      const lida = lerCopia(await arquivo.text())
      if (!lida) {
        return setRecado({
          tipo: 'erro',
          texto:
            'Esse arquivo não é uma cópia do MaxPrice. Escolha o que o botão Baixar cópia gerou.',
        })
      }
      const { trazidas, jaEstavam } = await trazer(lida.simulacoes)
      const placares = Object.entries(lida.treino).map(([id, placar]) => guardarPlacar(id, placar))
      const placarFalhou = placares.includes('falhou')
      setRecado({
        tipo: placarFalhou ? 'erro' : 'ok',
        texto: recadoDaCopia({
          trazidas,
          jaEstavam,
          ignoradas: lida.ignoradas,
          casos: placares.filter((x) => x === 'guardou').length,
          temPlacar: placares.length > 0,
          placarFalhou,
        }),
      })
      aoTrazer()
    } catch (erro) {
      // as simulações entram todas juntas: se uma não coube, nenhuma ficou
      const semEspaco = (erro as DOMException | null)?.name === 'QuotaExceededError'
      setRecado({
        tipo: 'erro',
        texto: semEspaco
          ? 'Faltou espaço neste aparelho, e nada da cópia foi trazido. Libere espaço e abra a cópia de novo.'
          : 'Não deu para abrir a cópia neste navegador. Nada mudou neste aparelho.',
      })
    }
  }

  return (
    <section
      aria-labelledby="titulo-copia"
      className="cartao flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-white p-4 sm:p-5"
    >
      {/* o selo na cor da marca, com relevo, como os cartões das áreas */}
      <span className="rounded-2xl bg-marca p-3 text-white shadow-[0_3px_0_var(--color-marca-escura)] max-[359px]:hidden">
        <Icone nome="baixar" className="size-7" />
      </span>
      <div className="min-w-48 flex-1">
        <h2 id="titulo-copia" className="text-lg font-extrabold">
          Cópia de segurança
        </h2>
        <p className="text-secundario">
          Para trocar de aparelho ou guardar antes de limpar. Leva as simulações e o Treinar.
        </p>
      </div>
      <div className="grid gap-3 max-sm:w-full min-[360px]:grid-cols-2">
        <Botao estilo="secundario" className="px-3 whitespace-nowrap" onClick={() => void baixar()}>
          <Icone nome="baixar" className="size-5" />
          Baixar cópia
        </Botao>
        <Botao
          estilo="secundario"
          className="px-3 whitespace-nowrap"
          onClick={() => entrada.current?.click()}
        >
          <Icone nome="abrir" className="size-5" />
          Abrir cópia
        </Botao>
        <input
          ref={entrada}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void abrir(e)}
          className="hidden"
          aria-hidden
          tabIndex={-1}
        />
      </div>
      {recado && (
        <div role="status" className="w-full">
          <Aviso tipo={recado.tipo === 'erro' ? 'erro' : 'certo'}>{recado.texto}</Aviso>
        </div>
      )}
    </section>
  )
}
