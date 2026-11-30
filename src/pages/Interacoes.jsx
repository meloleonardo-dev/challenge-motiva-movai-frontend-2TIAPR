import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import CardInteracao from '../components/CardInteracao.jsx'

export default function Interacoes({ interacoes }) {
  return (
    <section>
      <CabecalhoPagina titulo="Interações">
        Simulação da Sprint 1, mantida como referência para o agente de voz. Histórico
        do que o agente de inspeção teria falado, do mais recente para o mais antigo,
        com o comando, a data e uma resposta fixa. Os itens vêm de um array fixo e não
        leem os trechos e ocorrências cadastrados. Ninguém está ouvindo o microfone.
      </CabecalhoPagina>

      {interacoes.length === 0 ? (
        <p className="vazio">Nenhuma interação simulada.</p>
      ) : (
        <ul className="lista">
          {interacoes.map((interacao) => (
            <li key={interacao.id}>
              <CardInteracao interacao={interacao} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
