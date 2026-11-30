import Indicador from './Indicador.jsx'
import MarcoKm from './MarcoKm.jsx'
import { analisarTrecho, LIMITE_ALERTA_GRAVES } from '../utils/analisarTrecho.js'

// Texto do tipo mais frequente (A-07 b.2):
// ['buraco'] -> "buraco"; dois empatados -> "vegetação e buraco (empate)";
// três ou mais -> "vegetação, buraco e sinalização (empate)"; nenhum -> "—".
function textoTipos(tipos) {
  if (tipos.length === 0) return '—'
  if (tipos.length === 1) return tipos[0]
  const ultimo = tipos[tipos.length - 1]
  return `${tipos.slice(0, -1).join(', ')} e ${ultimo} (empate)`
}

// Resumo do trecho atual. A conta é feita em src/utils/analisarTrecho.js;
// aqui só mostramos o resultado.
// Props: trecho (objeto), ocorrencias (SÓ as do trecho atual).
export default function PainelTrecho({ trecho, ocorrencias }) {
  const resumo = analisarTrecho(ocorrencias)

  return (
    <section className="painel-trecho" aria-labelledby="titulo-painel">
      <div className="painel-trecho-topo">
        <MarcoKm rodovia={trecho.rodovia} km={trecho.kmInicial} ate={trecho.kmFinal} />
        <div>
          <h3 id="titulo-painel">{trecho.nome}</h3>
          <p className="painel-trecho-meta">
            {trecho.rodovia}, km {trecho.kmInicial} ao {trecho.kmFinal}
          </p>
        </div>
      </div>

      <dl className="painel-indicadores">
        <Indicador rotulo="Total" valor={resumo.total} detalhe="ocorrências no trecho" />
        <Indicador
          rotulo="Gravidade alta"
          valor={resumo.altas}
          detalhe={`${resumo.altasPendentes} sem resolver`}
          destaque={resumo.alerta}
        />
        <Indicador
          rotulo="Tipo mais frequente"
          valor={textoTipos(resumo.tiposMaisFrequentes)}
          detalhe={
            resumo.maiorQuantidade > 0
              ? `${resumo.maiorQuantidade} ${resumo.maiorQuantidade === 1 ? 'ocorrência' : 'ocorrências'}`
              : 'sem ocorrências'
          }
        />
      </dl>

      {/* A região existe sempre; o texto aparece quando o alerta liga. */}
      <div role="status">
        {resumo.alerta && (
          <p className="alerta">
            Atenção: {resumo.altasPendentes} ocorrências de gravidade alta sem resolver neste
            trecho (o alerta liga a partir de {LIMITE_ALERTA_GRAVES}).
          </p>
        )}
      </div>

      {resumo.total === 0 && <p className="vazio">Nenhuma ocorrência registrada neste trecho.</p>}
    </section>
  )
}
