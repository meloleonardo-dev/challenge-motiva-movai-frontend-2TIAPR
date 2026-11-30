import { useState } from 'react'
import Selo from './Selo.jsx'
import { GRAVIDADES, STATUS, TIPOS } from '../data/dominio.js'
import { filtrarOcorrencias, ordenarMaisRecentes } from '../utils/filtrarOcorrencias.js'
import { formatarData } from '../utils/formatar.js'

// O status só escolhe a cor da etiqueta. Amarelo fica de fora para não
// confundir com a gravidade "média".
const classePorStatus = {
  aberta: 'status-aberta',
  'em atendimento': 'status-atendimento',
  resolvida: 'status-resolvida',
}

// Histórico do trecho atual, com filtro por gravidade e por tipo.
// Props: ocorrencias (SÓ as do trecho atual), onAtualizarStatus(id, status).
// O filtro é estado de interface: fica aqui e não vai para o localStorage.
// O pai passa key={trechoAtualId}, então o filtro volta a "todas" ao
// trocar de trecho.
export default function ListaOcorrencias({ ocorrencias, onAtualizarStatus }) {
  const [filtroGravidade, setFiltroGravidade] = useState('todas')
  const [filtroTipo, setFiltroTipo] = useState('todos')

  const visiveis = ordenarMaisRecentes(
    filtrarOcorrencias(ocorrencias, { gravidade: filtroGravidade, tipo: filtroTipo }),
  )

  return (
    <section className="ocorrencias" aria-labelledby="titulo-ocorrencias">
      <div className="ocorrencias-topo">
        <h3 id="titulo-ocorrencias">
          Ocorrências do trecho
          {ocorrencias.length > 0 && (
            <span className="ocorrencias-contagem">
              {' '}
              ({visiveis.length} de {ocorrencias.length})
            </span>
          )}
        </h3>

        {ocorrencias.length > 0 && (
          <div className="filtros">
            <div className="form-campo">
              <label htmlFor="filtro-gravidade">Gravidade</label>
              <select
                id="filtro-gravidade"
                value={filtroGravidade}
                onChange={(evento) => setFiltroGravidade(evento.target.value)}
              >
                <option value="todas">todas</option>
                {GRAVIDADES.map((gravidade) => (
                  <option key={gravidade} value={gravidade}>
                    {gravidade}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-campo">
              <label htmlFor="filtro-tipo">Tipo</label>
              <select
                id="filtro-tipo"
                value={filtroTipo}
                onChange={(evento) => setFiltroTipo(evento.target.value)}
              >
                <option value="todos">todos</option>
                {TIPOS.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {ocorrencias.length === 0 ? (
        <p className="vazio">Nenhuma ocorrência registrada neste trecho.</p>
      ) : visiveis.length === 0 ? (
        <p className="vazio">Nenhuma ocorrência com esse filtro.</p>
      ) : (
        <ul className="lista">
          {visiveis.map((ocorrencia) => (
            <li key={ocorrencia.id}>
              <article className="cartao cartao-ocorrencia">
                <p className="ocorrencia-topo">
                  <Selo gravidade={ocorrencia.gravidade} />
                  <strong className="ocorrencia-tipo">{ocorrencia.tipo}</strong>
                  <time dateTime={ocorrencia.dataHora}>{formatarData(ocorrencia.dataHora)}</time>
                </p>
                <p className="ocorrencia-descricao">{ocorrencia.descricao}</p>
                <div className="ocorrencia-status">
                  <label htmlFor={`status-${ocorrencia.id}`}>Status</label>
                  <select
                    id={`status-${ocorrencia.id}`}
                    value={ocorrencia.status}
                    onChange={(evento) => onAtualizarStatus(ocorrencia.id, evento.target.value)}
                  >
                    {STATUS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <span className={`status ${classePorStatus[ocorrencia.status] ?? ''}`}>
                    {ocorrencia.status}
                  </span>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
