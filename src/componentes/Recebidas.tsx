// Caixa do professor: as simulações que chegaram por link, com o nome de quem
// mandou. Quando o aluno refez um caso do Treinar, já vem corrigida pelo gabarito.
import { corrigir } from '../lib/correcao'
import { reais } from '../lib/numeros'
import { agruparEnvios, type Envio, momentoDe } from '../lib/recebidas'
import { enderecos } from '../lib/rota'
import type { Simulacao } from '../lib/simulacoes'
import { precoDosCampos } from '../simulacao/interpretar'
import { NICHOS } from '../simulacao/nichos'
import { Atalho, Botao } from './base'
import { Icone } from './Icone'
import { nomeDe } from './LinhaSimulacao'

type Props = {
  recebidas: Simulacao[]
  /** as do professor: onde estão os gabaritos dos desafios */
  minhas: Simulacao[]
  aoApagar: (s: Simulacao) => void
  aoApagarTodas: () => void
}

export function Recebidas({ recebidas, minhas, aoApagar, aoApagarTodas }: Props) {
  // quem mandou de novo conta uma vez só, pelo último envio
  const envios = agruparEnvios(recebidas)
  const corrigidas = envios.map((e) => corrigir(e.ultima, minhas))
  const comGabarito = corrigidas.filter(Boolean).length
  const conferem = corrigidas.filter((c) => c?.confere).length
  return (
    <section aria-labelledby="titulo-recebidas" className="cartao mt-6 rounded-2xl bg-white">
      <div className="recibo flex flex-wrap items-center gap-3 rounded-t-2xl bg-marca px-4 pt-4 pb-7 text-white sm:px-6">
        <span className="rounded-xl bg-lucro p-2 text-tinta shadow-[0_3px_0_#a88600]">
          <Icone nome="corrigir" className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="titulo-recebidas" className="text-xl font-extrabold">
            Recebidas da turma
          </h2>
          <p className="text-marca-clara">
            {envios.length} {envios.length === 1 ? 'simulação' : 'simulações'}
            {comGabarito > 0 &&
              `, ${conferem} de ${comGabarito} ${comGabarito === 1 ? 'confere' : 'conferem'} com o gabarito`}
          </p>
        </div>
      </div>
      <ul className="divide-y-2 divide-dashed divide-linha px-4 sm:px-6">
        {envios.map((e, i) => (
          <Linha key={e.ultima.id} envio={e} correcao={corrigidas[i]!} aoApagar={aoApagar} />
        ))}
      </ul>
      <div className="flex justify-end border-t-2 border-linha px-4 py-3 sm:px-6">
        <Botao estilo="perigoSuave" onClick={aoApagarTodas} className="max-sm:w-full">
          <Icone nome="lixeira" className="size-5" />
          Apagar as recebidas
        </Botao>
      </div>
    </section>
  )
}

type PropsLinha = {
  envio: Envio
  correcao: ReturnType<typeof corrigir>
  aoApagar: (s: Simulacao) => void
}

const quando = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})
/** Os links antigos não dizem quando a conta foi feita. */
const dataDe = (s: Simulacao) =>
  `${s.feitaEm ? 'Feita em' : 'Aberta aqui em'} ${quando.format(momentoDe(s))}`

function Linha({ envio: { ultima: s, anteriores }, correcao: c, aoApagar }: PropsLinha) {
  const r = precoDosCampos(s.nicho, s.campos)
  const autor = s.autor ?? 'Sem nome'
  return (
    <li data-nicho={s.nicho} className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-marca text-lg font-extrabold text-white"
        >
          {autor.charAt(0).toLocaleUpperCase('pt-BR')}
        </span>
        <div className="min-w-0">
          <p className="text-lg leading-snug font-extrabold break-words">{autor}</p>
          <p className="text-secundario">
            {nomeDe(s)} · {NICHOS[s.nicho].nome} ·{' '}
            <strong className="whitespace-nowrap text-tinta">
              {r.ok ? reais(r.valor.memoria.precoAoCliente) : 'incompleta'}
            </strong>
          </p>
          <p className="text-sm text-secundario">{dataDe(s)}</p>
          {c && (
            <div className="mt-2">
              {c.confere ? (
                <p className="inline-flex items-center gap-1.5 rounded-full bg-lucro px-3 py-1 text-sm font-extrabold text-tinta">
                  <Icone nome="certo" className="size-4" />
                  Confere com o gabarito
                </p>
              ) : (
                <div className="rounded-xl bg-erro-claro px-3 py-2 text-sm">
                  <p className="font-extrabold text-erro-escuro">
                    Diferente do gabarito:{' '}
                    <span className="whitespace-nowrap">{reais(c.gabarito)}</span>
                  </p>
                  {c.diferencas.length > 0 && (
                    <p className="mt-0.5 text-tinta">
                      Confira: {c.diferencas.slice(0, 4).join(', ')}
                      {c.diferencas.length > 4 && ` e mais ${c.diferencas.length - 4}`}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          aria-label={`Apagar a de ${autor}`}
          data-dica="Apagar"
          onClick={() => aoApagar(s)}
          className="dica flex size-11 items-center justify-center rounded-full text-erro hover:bg-erro-claro"
        >
          <Icone nome="lixeira" className="size-5" />
        </button>
        <Atalho href={r.ok ? enderecos.resultado(s.id) : enderecos.dados(s.id)}>
          {r.ok ? 'Ver a conta' : 'Ver os dados'}
        </Atalho>
      </div>
      {anteriores.length > 0 && (
        <details className="group rounded-xl bg-fundo px-3 sm:col-span-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold text-marca [&::-webkit-details-marker]:hidden">
            {anteriores.length === 1
              ? '1 envio anterior'
              : `${anteriores.length} envios anteriores`}
            <Icone nome="abaixo" className="ml-auto size-5 group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-linha pb-1">
            {anteriores.map((a) => (
              <Anterior key={a.id} simulacao={a} aoApagar={() => aoApagar(a)} />
            ))}
          </ul>
        </details>
      )}
    </li>
  )
}

/** Um envio que o aluno trocou por outro: só o preço e a data, para ver o que mudou. */
function Anterior({ simulacao: s, aoApagar }: { simulacao: Simulacao; aoApagar: () => void }) {
  const r = precoDosCampos(s.nicho, s.campos)
  return (
    <li className="flex items-center gap-1">
      <a
        href={r.ok ? enderecos.resultado(s.id) : enderecos.dados(s.id)}
        className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-3 py-1 hover:underline"
      >
        <strong>{r.ok ? reais(r.valor.memoria.precoAoCliente) : 'incompleta'}</strong>
        <span className="text-sm text-secundario">{dataDe(s)}</span>
      </a>
      <button
        type="button"
        aria-label={`Apagar o envio anterior de ${s.autor}, ${dataDe(s)}`}
        data-dica="Apagar"
        onClick={aoApagar}
        className="dica flex size-11 shrink-0 items-center justify-center rounded-full text-erro hover:bg-erro-claro"
      >
        <Icone nome="lixeira" className="size-5" />
      </button>
    </li>
  )
}
