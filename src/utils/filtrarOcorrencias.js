// Filtro da lista de ocorrências do trecho atual.
// "todas" (gravidade) e "todos" (tipo) significam "não filtrar".
// Os dois filtros se combinam: gravidade E tipo.
export function filtrarOcorrencias(ocorrencias, { gravidade = 'todas', tipo = 'todos' } = {}) {
  return ocorrencias.filter(
    (ocorrencia) =>
      (gravidade === 'todas' || ocorrencia.gravidade === gravidade) &&
      (tipo === 'todos' || ocorrencia.tipo === tipo),
  )
}

// Mais recentes primeiro. Devolve uma cópia: o array do estado não é mexido.
// dataHora está em ISO (UTC), então comparar o texto já ordena pela data.
export function ordenarMaisRecentes(ocorrencias) {
  return [...ocorrencias].sort((a, b) => {
    const dataA = String(a.dataHora)
    const dataB = String(b.dataHora)
    if (dataA === dataB) return 0
    return dataA < dataB ? 1 : -1
  })
}
