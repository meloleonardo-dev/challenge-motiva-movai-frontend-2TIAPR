// Id único para trechos ("t-...") e ocorrências ("o-...").
//
// crypto.randomUUID() só existe em contexto seguro: funciona em localhost,
// mas não quando o Vite é aberto pelo IP da rede no celular
// (http://192.168...). Nesse caso usamos o caminho simples abaixo.

// Caminho simples: tempo atual em base 36 + um trecho aleatório.
// Exportado para o script de conferência testar os dois caminhos.
export function gerarIdSimples(prefixo) {
  const tempo = Date.now().toString(36)
  const aleatorio = Math.random().toString(36).slice(2, 8)
  return `${prefixo}-${tempo}-${aleatorio}`
}

export function gerarId(prefixo) {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `${prefixo}-${globalThis.crypto.randomUUID()}`
  }
  return gerarIdSimples(prefixo)
}
