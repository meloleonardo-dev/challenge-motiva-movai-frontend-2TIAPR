import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import PainelGraficos from '../components/PainelGraficos.jsx'

export default function Dashboard() {
  // Ponto de extensão: um gráfico novo entra em PainelGraficos, com outro
  // objeto em src/data/resumoDashboard.js e uma linha no README.
  return (
    <section>
      <CabecalhoPagina titulo="Dashboard">
        Recorte simulado da Sprint 1: estes gráficos leem 31 relatos de exemplo de
        outubro e não leem os trechos e ocorrências cadastrados na tela Ocorrências.
      </CabecalhoPagina>
      <PainelGraficos />
    </section>
  )
}
