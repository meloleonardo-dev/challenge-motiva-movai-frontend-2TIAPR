import { useEffect, useState } from 'react'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Ocorrencias from './pages/Ocorrencias.jsx'
import Interacoes from './pages/Interacoes.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { interacoes as interacoesFixas } from './data/interacoes.js'
import { plataforma } from './data/plataforma.js'
import { carregarDados, salvarDados, VERSAO_DADOS } from './utils/armazenamento.js'
import { gerarId } from './utils/gerarId.js'
import './App.css'

export default function App() {
  // Navegação: estado de interface, não vai para o localStorage.
  const [pagina, setPagina] = useState('inicio')

  // Sprint 2: o App concentra o estado de dados.
  // carregarDados roda uma única vez, ao abrir (inicializador do useState),
  // e não num useEffect: assim nunca existe um render com listas vazias
  // que sobrescreveria o que estava salvo.
  const [inicial] = useState(carregarDados)
  const [trechos, setTrechos] = useState(inicial.trechos)
  const [trechoAtualId, setTrechoAtualId] = useState(inicial.trechoAtualId)
  const [ocorrencias, setOcorrencias] = useState(inicial.ocorrencias)

  // Um único objeto no localStorage, gravado a cada mudança.
  useEffect(() => {
    salvarDados({ versao: VERSAO_DADOS, trechos, trechoAtualId, ocorrencias })
  }, [trechos, trechoAtualId, ocorrencias])

  // Derivados: calculados a cada render, sem estado próprio.
  const trechoAtual = trechos.find((trecho) => trecho.id === trechoAtualId) ?? null
  // Isolamento: os componentes do trecho só recebem as ocorrências dele.
  const ocorrenciasDoTrecho = ocorrencias.filter(
    (ocorrencia) => ocorrencia.trechoId === trechoAtualId,
  )

  function adicionarTrecho({ rodovia, nome, kmInicial, kmFinal }) {
    const novo = {
      id: gerarId('t'),
      rodovia,
      nome,
      kmInicial,
      kmFinal,
      criadoEm: new Date().toISOString(),
    }
    setTrechos((lista) => [...lista, novo])
    // A-07 (b.1): o trecho recém-cadastrado vira o trecho atual.
    setTrechoAtualId(novo.id)
  }

  function selecionarTrecho(id) {
    setTrechoAtualId(id)
  }

  function registrarOcorrencia({ tipo, descricao, gravidade }) {
    if (trechoAtualId === null) return

    const nova = {
      id: gerarId('o'),
      trechoId: trechoAtualId, // carimbo do trecho, como o pacienteId da aula
      tipo,
      descricao,
      gravidade,
      status: 'aberta', // toda ocorrência nasce aberta
      dataHora: new Date().toISOString(),
    }
    setOcorrencias((lista) => [...lista, nova])
  }

  function atualizarStatus(id, status) {
    setOcorrencias((lista) =>
      lista.map((ocorrencia) => (ocorrencia.id === id ? { ...ocorrencia, status } : ocorrencia)),
    )
  }

  // Interações continua sendo a simulação fixa da Sprint 1 (A-07 a).
  const interacoes = interacoesFixas

  useEffect(() => {
    const titulos = {
      inicio: plataforma.marca,
      ocorrencias: `Ocorrências | ${plataforma.marca}`,
      interacoes: `Interações | ${plataforma.marca}`,
      dashboard: `Dashboard | ${plataforma.marca}`,
    }
    document.title = titulos[pagina] ?? plataforma.marca
  }, [pagina])

  return (
    <Layout paginaAtual={pagina} onNavegar={setPagina}>
      {pagina === 'inicio' && (
        <Home trechos={trechos} ocorrencias={ocorrencias} onNavegar={setPagina} />
      )}
      {pagina === 'ocorrencias' && (
        <Ocorrencias
          trechos={trechos}
          trechoAtual={trechoAtual}
          ocorrenciasDoTrecho={ocorrenciasDoTrecho}
          onAdicionarTrecho={adicionarTrecho}
          onSelecionarTrecho={selecionarTrecho}
          onRegistrarOcorrencia={registrarOcorrencia}
          onAtualizarStatus={atualizarStatus}
        />
      )}
      {pagina === 'interacoes' && <Interacoes interacoes={interacoes} />}
      {pagina === 'dashboard' && <Dashboard />}
    </Layout>
  )
}
