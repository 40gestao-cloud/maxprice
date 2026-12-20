// Ingredientes da receita ou produtos do atendimento, uma linha por item.
import { enxuto, reais } from '../lib/numeros'
import { type Erros, type Item, ITEM_VAZIO } from '../simulacao/campos'
import { correcaoDoItem } from '../simulacao/interpretar'
import type { Nicho } from '../simulacao/nichos'
import { Botao } from './base'
import { Entrada } from './Campo'

const MEDIDAS = {
  kg: { rotulo: 'kg', uso: 'g' },
  l: { rotulo: 'litro', uso: 'ml' },
  un: { rotulo: 'unidade', uso: 'un' },
}
export const medidaDe = (i: Item) => MEDIDAS[i.unidade as keyof typeof MEDIDAS] ?? MEDIDAS.kg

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
          const custo = receita ? correcaoDoItem(item, i) : null
          return (
            <li key={i} className="border-2 border-linha p-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className={receita ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <Entrada {...campo('nome')} rotulo={`${nome} ${i + 1}`} texto />
                </div>
                {receita && (
                  <div>
                    <label htmlFor={`item${i}_unidade`} className="mb-1 block font-bold">
                      Preço por
                    </label>
                    <select
                      id={`item${i}_unidade`}
                      value={item.unidade}
                      onChange={(e) => mudar(i, { unidade: e.target.value })}
                      className="min-h-12 w-full border-2 border-linha bg-white px-3 text-lg"
                    >
                      {Object.entries(MEDIDAS).map(([valor, m]) => (
                        <option key={valor} value={valor}>
                          {m.rotulo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {receita ? (
                  <>
                    <Entrada {...campo('preco')} rotulo={`Preço por ${rotulo}`} antes="R$" />
                    <Entrada
                      {...campo('bruto')}
                      rotulo={uso === 'g' ? 'Peso bruto' : 'Quantidade'}
                      depois={uso}
                    />
                    <Entrada {...campo('liquido')} rotulo="Limpo" depois={uso} opcional />
                  </>
                ) : (
                  <>
                    <Entrada {...campo('preco')} rotulo="Preço" antes="R$" />
                    <Entrada {...campo('embalagem')} rotulo="Vem na embalagem" />
                    <Entrada {...campo('usada')} rotulo="Quanto usa" />
                  </>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm" aria-live="polite">
                  {custo && (
                    <>
                      Custo na receita: <strong>{reais(custo.custo)}</strong>
                      {!custo.fatorCorrecao.equals(1) && (
                        <>
                          . Fator de correção: <strong>{enxuto(custo.fatorCorrecao, 2)}</strong>
                        </>
                      )}
                    </>
                  )}
                </p>
                <Botao
                  estilo="secundario"
                  className="ml-auto"
                  aria-label={`Tirar ${item.nome.trim() || `${nome} ${i + 1}`}`}
                  onClick={() => aoMudar(itens.filter((_, k) => k !== i))}
                >
                  Tirar
                </Botao>
              </div>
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
        className="mt-3"
        data-erro={erros.itens ? '' : undefined}
        onClick={() => aoMudar([...itens, { ...ITEM_VAZIO }])}
      >
        {receita ? 'Adicionar ingrediente' : 'Adicionar produto'}
      </Botao>
    </fieldset>
  )
}
