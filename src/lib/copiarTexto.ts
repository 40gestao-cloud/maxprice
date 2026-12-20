/**
 * Copia para a área de transferência. Onde o jeito novo não existe ou é negado
 * (navegador embutido de alguns aplicativos), tenta o antigo. Diz se deu certo,
 * para a tela nunca fingir que copiou.
 */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto)
      return true
    }
  } catch {
    // negado: tenta o jeito antigo
  }
  const area = document.createElement('textarea')
  area.value = texto
  area.setAttribute('readonly', '')
  // o app não deixa selecionar texto; esta caixa invisível precisa deixar
  area.style.cssText =
    'position:fixed;top:0;left:0;opacity:0;user-select:text;-webkit-user-select:text'
  // com uma janela aberta, o resto da página fica bloqueado: a caixa vai dentro dela
  ;(document.querySelector('dialog[open]') ?? document.body).append(area)
  area.select()
  let copiou = false
  try {
    copiou = document.execCommand('copy')
  } catch {
    copiou = false
  }
  area.remove()
  return copiou
}
