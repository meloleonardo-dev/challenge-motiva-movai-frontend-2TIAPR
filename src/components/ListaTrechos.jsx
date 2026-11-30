import MarcoKm from './MarcoKm.jsx'

// Lista de trechos cadastrados. Clicar num trecho o torna o trecho atual.
// Props: trechos (array), trechoAtualId (string ou null), onSelecionar(id).
export default function ListaTrechos({ trechos, trechoAtualId, onSelecionar }) {
  return (
    <section className="trechos" aria-labelledby="titulo-trechos">
      <h3 id="titulo-trechos">Trechos</h3>

      {trechos.length === 0 ? (
        <p className="vazio">Nenhum trecho cadastrado. Use o formulário para começar.</p>
      ) : (
        <ul className="lista lista-trechos">
          {trechos.map((trecho) => {
            const atual = trecho.id === trechoAtualId
            return (
              <li key={trecho.id}>
                <button
                  type="button"
                  className={atual ? 'trecho-item atual' : 'trecho-item'}
                  aria-pressed={atual}
                  onClick={() => onSelecionar(trecho.id)}
                >
                  <MarcoKm rodovia={trecho.rodovia} km={trecho.kmInicial} ate={trecho.kmFinal} />
                  <span className="trecho-texto">
                    <strong>{trecho.nome}</strong>
                    <span>
                      {trecho.rodovia}, km {trecho.kmInicial} ao {trecho.kmFinal}
                    </span>
                    {atual && <span className="trecho-atual-rotulo">Trecho atual</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
