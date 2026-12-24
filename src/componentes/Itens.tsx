// Ingredientes da receita ou produtos do atendimento, uma linha por item.
import { enxuto, reais } from '../lib/numeros'
import { type Erros, type Item, ITEM_VAZIO } from '../simulacao/campos'
import { custoDoItem } from '../simulacao/interpretar'
import type { Nicho } from '../simulacao/nichos'
import { Botao } from './base'
import { Entrada } from './Campo'
import { Icone } from './Icone'

const MEDIDAS = {
  kg: { rotulo: 'kg', uso: 'g' },
  l: { rotulo: 'litro', uso: 'ml' },
  un: { rotulo: 'unidade', uso: 'un' },
}
export const medidaDe = (i: Item) => MEDIDAS[i.unidade as keyof typeof MEDIDAS] ?? MEDIDAS.kg

/** Bem mais que uma receita usa, e pouco para a cópia de segurança levar inteira. */
const MAXIMO_DE_ITENS = 60

type Props = { nicho: Nicho; itens: Item[]; erros: Erros; aoMudar: (itens: Item[]) => void }

export function Itens({ nicho, itens, erros, aoMudar }: Props) {
  const receita = nicho === 'gastronomia_alimentacao'
  const nome = receita ? 'Ingrediente' : 'Produto'
  const mudar = (indice: number, parte: Partial<Item>) =>
    aoMudar(itens.map((i, k) => (k === indice ? { ...i, ...parte } : i)))

  return (
    <fieldset className="min-w-0 sm:col-span-2">
      <legend className="font-bold">{receita ? 'Ingredientes' : 'Produtos usados'}</legend>
      <ul className="mt-2 grid gap-3">
        {itens.map((item, i) => {
          const campo = (parte: keyof Item) => ({
            id: `item${i}_${parte}`,
            valor: item[parte],
            erro: erros[`item${i}_${parte}`],
            aoMudar: (v: string) => mudar(i, { [parte]: v }),
          })
          const { uso, rotulo } = medidaDe(item)
          const custo = custoDoItem(nicho, item, i)
          return (
            <li key={i} className="rounded-xl bg-fundo p-3 sm:p-4">
              <div className="mb-3 flex min-h-11 items-center gap-3">
                <span className="rounded-full bg-marca px-3 py-0.5 text-sm font-bold whitespace-nowrap text-white">
                  {nome} {i + 1}
                </span>
                <p className="ml-auto text-right whitespace-nowrap" aria-live="polite">
                  {custo && (
                    <>
                      <span className="text-sm max-sm:sr-only">Custa </span>
                      <strong className="text-marca">{reais(custo.custo)}</strong>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  aria-label={`Tirar ${item.nome.trim() || `${nome} ${i + 1}`}`}
                  data-dica="Tirar"
                  onClick={() => aoMudar(itens.filter((_, k) => k !== i))}
                  className="dica rounded-xl p-2.5 text-secundario hover:bg-erro-claro hover:text-erro"
                >
                  <Icone nome="lixeira" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className={receita ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <Entrada {...campo('nome')} rotulo="Nome" texto />
                </div>
                {receita && (
                  <div>
                    <label htmlFor={`item${i}_unidade`} className="mb-1 block font-bold">
                      Preço por
                    </label>
                    <div className="relative">
                      <select
                        id={`item${i}_unidade`}
                        value={item.unidade}
                        onChange={(e) => mudar(i, { unidade: e.target.value })}
                        className="min-h-12 w-full appearance-none rounded-xl border-2 border-borda bg-white px-3 text-lg"
                      >
                        {Object.entries(MEDIDAS).map(([valor, m]) => (
                          <option key={valor} value={valor}>
                            {m.rotulo}
                          </option>
                        ))}
                      </select>
                      <Icone
                        nome="abaixo"
                        className="pointer-events-none absolute top-3 right-3 size-6 text-marca"
                      />
                    </div>
                  </div>
                )}
                {receita ? (
                  <>
                    <Entrada {...campo('preco')} rotulo={`Preço por ${rotulo}`} antes="R$" reais />
                    <Entrada
                      {...campo('bruto')}
                      rotulo={uso === 'g' ? 'Peso bruto' : 'Quantidade'}
                      depois={uso}
                    />
                    <Entrada {...campo('liquido')} rotulo="Limpo" depois={uso} opcional />
                  </>
                ) : (
                  <>
                    <Entrada {...campo('preco')} rotulo="Preço" antes="R$" reais />
                    <Entrada {...campo('embalagem')} rotulo="Vem na embalagem" />
                    <Entrada {...campo('usada')} rotulo="Quanto usa" />
                  </>
                )}
              </div>
              {custo?.fator && !custo.fator.equals(1) && (
                <p className="mt-3 text-sm">
                  Perde peso na limpeza. Fator de correção:{' '}
                  <strong>{enxuto(custo.fator, 2)}</strong>
                </p>
              )}
            </li>
          )
        })}
      </ul>
      {!receita && itens.length > 0 && (
        <p className="mt-2 text-sm text-secundario">
          Use a mesma medida nos dois campos: ml, g ou unidades.
        </p>
      )}
      {erros.itens && <p className="mt-2 text-sm font-bold text-erro">{erros.itens}</p>}
      <Botao
        estilo="secundario"
        className="mt-3 disabled:opacity-50"
        data-erro={erros.itens ? '' : undefined}
        disabled={itens.length >= MAXIMO_DE_ITENS}
        onClick={() => aoMudar([...itens, { ...ITEM_VAZIO }])}
      >
        <Icone nome="mais" className="size-5" />
        {receita ? 'Adicionar ingrediente' : 'Adicionar produto'}
      </Botao>
      <p role="status" className="mt-2 text-sm text-secundario empty:hidden">
        {itens.length >= MAXIMO_DE_ITENS &&
          `Cabem até ${MAXIMO_DE_ITENS} ${receita ? 'ingredientes' : 'produtos'} em cada conta.`}
      </p>
    </fieldset>
  )
}
