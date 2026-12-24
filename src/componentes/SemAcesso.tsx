// O navegador não deixou ler o que está guardado. Não quer dizer que foi apagado.
import { Botao, Vazio } from './base'

export const SemAcesso = () => (
  <Vazio
    icone="simulacoes"
    titulo="Não deu para abrir"
    selo="Sem acesso"
    texto="O navegador não deixou ler o que está salvo neste aparelho. Nada foi apagado pelo app: tente de novo."
  >
    <Botao estilo="claro" onClick={() => window.location.reload()}>
      Tentar de novo
    </Botao>
  </Vazio>
)
