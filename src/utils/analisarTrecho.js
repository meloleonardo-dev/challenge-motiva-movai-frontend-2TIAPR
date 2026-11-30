import { TIPOS } from '../data/dominio.js'

// Quantas ocorrências de gravidade alta, ainda não resolvidas, disparam o
// alerta do painel. O enunciado não fixa o número; a regra está no README.
export const LIMITE_ALERTA_GRAVES = 3

// Resumo do trecho, no espírito do analisarPerfil do CardioIA.
// Função pura: recebe só as ocorrências do trecho atual e devolve números.
// Nada de JSX aqui; quem desenha é o PainelTrecho.
export function analisarTrecho(ocorrencias) {
  const total = ocorrencias.length
  // "Pendente" é tudo o que não foi resolvido: aberta OU em atendimento.
  const pendentes = ocorrencias.filter((o) => o.status !== 'resolvida').length
  const altas = ocorrencias.filter((o) => o.gravidade === 'alta').length
  const altasPendentes = ocorrencias.filter(
    (o) => o.gravidade === 'alta' && o.status !== 'resolvida',
  ).length

  // Conta quantas vezes cada tipo aparece.
  const contagem = {}
  for (const ocorrencia of ocorrencias) {
    contagem[ocorrencia.tipo] = (contagem[ocorrencia.tipo] ?? 0) + 1
  }

  // Tipo mais frequente. Em caso de empate, devolve todos os empatados,
  // na ordem da lista TIPOS (vegetação, buraco, sinalização, outro).
  let maiorQuantidade = 0
  for (const tipo of TIPOS) {
    maiorQuantidade = Math.max(maiorQuantidade, contagem[tipo] ?? 0)
  }
  const tiposMaisFrequentes =
    maiorQuantidade === 0 ? [] : TIPOS.filter((tipo) => contagem[tipo] === maiorQuantidade)

  return {
    total,
    pendentes,
    altas,
    altasPendentes,
    tiposMaisFrequentes,
    maiorQuantidade,
    alerta: altasPendentes >= LIMITE_ALERTA_GRAVES,
  }
}
