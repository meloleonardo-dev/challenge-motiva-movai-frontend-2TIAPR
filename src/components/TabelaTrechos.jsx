import { analisarTrecho } from '../utils/analisarTrecho.js'

// Leitura rápida de todos os trechos, calculada do estado.
// Cada linha usa a mesma conta do painel (analisarTrecho), só com as
// ocorrências daquele trecho.
// Props: trechos (array), ocorrencias (array de todos os trechos).
export default function TabelaTrechos({ trechos, ocorrencias }) {
  return (
    <section className="leitura" aria-labelledby="titulo-leitura">
      <h3 id="titulo-leitura">Leitura rápida dos trechos</h3>
      {trechos.length === 0 ? (
        <p className="vazio">Nenhum trecho cadastrado.</p>
      ) : (
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Rodovia</th>
                <th scope="col">Trecho</th>
                <th scope="col">Ocorrências</th>
                <th scope="col">Sem resolver</th>
                <th scope="col">Altas sem resolver</th>
              </tr>
            </thead>
            <tbody>
              {trechos.map((trecho) => {
                const resumo = analisarTrecho(
                  ocorrencias.filter((ocorrencia) => ocorrencia.trechoId === trecho.id),
                )
                return (
                  <tr key={trecho.id}>
                    <td>
                      <strong>{trecho.rodovia}</strong>
                      <span className="tabela-nome">{trecho.nome}</span>
                    </td>
                    <td className="tabela-km">
                      km {trecho.kmInicial} ao {trecho.kmFinal}
                    </td>
                    <td>{resumo.total}</td>
                    <td>{resumo.pendentes}</td>
                    <td className={resumo.alerta ? 'celula-atencao' : undefined}>
                      {resumo.altasPendentes}
                      {resumo.alerta && ' (alerta)'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
