// Data e hora no formato brasileiro (dd/mm/aaaa hh:mm), no fuso do navegador.
// Data inválida vira um traço, para não aparecer "Invalid Date" na tela.
export function formatarData(iso) {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return '—'
  return data.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export function somar(valores) {
  let total = 0
  for (const valor of valores) {
    total += valor
  }
  return total
}
