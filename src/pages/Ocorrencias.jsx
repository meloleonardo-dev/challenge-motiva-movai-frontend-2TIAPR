import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import FormOcorrencia from '../components/FormOcorrencia.jsx'
import FormTrecho from '../components/FormTrecho.jsx'
import ListaTrechos from '../components/ListaTrechos.jsx'

// Tela operacional da Sprint 2 (substitui a antiga Consultas).
// Coluna da esquerda: cadastro e lista de trechos.
// Coluna da direita: painel, registro e histórico do trecho atual.
// A tela não guarda estado de dados: tudo vem do App por props.
export default function Ocorrencias({
  trechos,
  trechoAtual,
  onAdicionarTrecho,
  onSelecionarTrecho,
  onRegistrarOcorrencia,
}) {
  return (
    <section>
      <CabecalhoPagina titulo="Ocorrências">
        Cadastre trechos, escolha o trecho atual e registre e acompanhe as ocorrências dele.
        Tudo fica salvo neste navegador e continua aqui depois de recarregar a página.
      </CabecalhoPagina>

      <div className="operacao">
        <div className="operacao-trechos">
          <FormTrecho onAdicionar={onAdicionarTrecho} />
          <ListaTrechos
            trechos={trechos}
            trechoAtualId={trechoAtual?.id ?? null}
            onSelecionar={onSelecionarTrecho}
          />
        </div>

        <div className="operacao-trecho">
          {trechoAtual === null && (
            <p className="vazio operacao-vazio">
              Selecione um trecho para ver e registrar ocorrências.
            </p>
          )}

          <FormOcorrencia trecho={trechoAtual} onRegistrar={onRegistrarOcorrencia} />
        </div>
      </div>
    </section>
  )
}
