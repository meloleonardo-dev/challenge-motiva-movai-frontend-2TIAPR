// Selo no formato de marco quilométrico. Recebe a rodovia e o km;
// "ate" é opcional, para quando o item é um trecho (km inicial ao final).
// Sprint 2: o trecho pode terminar no km 0, então "ate" é conferido contra
// null/undefined, e não como verdadeiro/falso (0 apareceria solto na tela).
export default function MarcoKm({ rodovia, km, ate }) {
  const temFim = ate !== undefined && ate !== null
  const descricao = temFim
    ? `${rodovia}, do km ${km} ao km ${ate}`
    : `${rodovia}, km ${km}`

  return (
    <div className="marco" role="img" aria-label={descricao}>
      <span className="marco-rodovia">{rodovia}</span>
      <span className="marco-km">{km}</span>
      {temFim && <span className="marco-ate">até {ate}</span>}
    </div>
  )
}
