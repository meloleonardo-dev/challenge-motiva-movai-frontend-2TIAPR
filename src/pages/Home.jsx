import Indicador from '../components/Indicador.jsx'
import TabelaTrechos from '../components/TabelaTrechos.jsx'
import { cicloOcorrencia, plataforma } from '../data/plataforma.js'

// Sprint 2: o Início é um resumo GERAL da operação, então recebe todos os
// trechos e todas as ocorrências. O isolamento por trecho vale para a tela
// Ocorrências (painel e histórico do trecho atual).
export default function Home({ trechos, ocorrencias, onNavegar }) {
  const pendentes = ocorrencias.filter((o) => o.status !== 'resolvida')
  const geral = {
    total: ocorrencias.length,
    pendentes: pendentes.length,
    altasPendentes: pendentes.filter((o) => o.gravidade === 'alta').length,
  }

  // Os números saem do estado, não ficam escritos soltos na tela.
  const indicadores = [
    { id: 'trechos', rotulo: 'Trechos cadastrados', valor: trechos.length, detalhe: 'na tela de Ocorrências' },
    { id: 'ocorrencias', rotulo: 'Ocorrências registradas', valor: geral.total, detalhe: 'somando todos os trechos' },
    { id: 'pendentes', rotulo: 'Sem resolver', valor: geral.pendentes, detalhe: 'abertas ou em atendimento' },
    { id: 'altas', rotulo: 'Altas sem resolver', valor: geral.altasPendentes, detalhe: 'gravidade alta, ainda pendentes', destaque: true },
  ]

  return (
    <section className="painel">
      <div className="abertura">
        <div className="problema">
          <h2>{plataforma.problemaTitulo}</h2>
          <p className="lead">{plataforma.problemaTexto}</p>
          <p className="proposta">{plataforma.proposta}</p>

          <div className="usuario">
            <h3>Quem usa a plataforma</h3>
            <p>
              <strong>{plataforma.usuario}.</strong> {plataforma.usuarioTexto}
            </p>
          </div>

          <p className="acoes">
            <button type="button" className="botao" onClick={() => onNavegar('ocorrencias')}>
              Registrar ocorrências
            </button>
            <button
              type="button"
              className="botao botao-secundario"
              onClick={() => onNavegar('interacoes')}
            >
              Ver interações
            </button>
          </p>
        </div>

        <div className="ciclo">
          <h3>Por onde o grupo começa</h3>
          <p className="ciclo-intro">O ciclo de uma ocorrência em campo, com confirmação em cada passo.</p>
          <ol className="ciclo-passos">
            {cicloOcorrencia.map((passo) => (
              <li key={passo.id}>
                <strong>{passo.titulo}</strong>
                <span>{passo.texto}</span>
                <small>{passo.historias}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <dl className="indicadores">
        {indicadores.map((item) => (
          <Indicador
            key={item.id}
            rotulo={item.rotulo}
            valor={item.valor}
            detalhe={item.detalhe}
            destaque={item.destaque}
          />
        ))}
      </dl>

      <TabelaTrechos trechos={trechos} ocorrencias={ocorrencias} />
    </section>
  )
}
