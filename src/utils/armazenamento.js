import { dadosIniciais } from '../data/dadosIniciais.js'
import { GRAVIDADES, STATUS, TIPOS } from '../data/dominio.js'

// Tudo o que a plataforma guarda fica num ÚNICO objeto, numa única chave:
// { versao, trechos, trechoAtualId, ocorrencias }
export const CHAVE_ARMAZENAMENTO = 'movai-plataforma'
export const VERSAO_DADOS = 1

// O parâmetro "armazenamento" existe para o script de conferência passar um
// objeto falso com getItem/setItem, já que o Node não tem localStorage.
// No navegador ele é o próprio localStorage.

function copiaDosDadosIniciais() {
  return {
    versao: VERSAO_DADOS,
    trechos: [...dadosIniciais.trechos],
    trechoAtualId: dadosIniciais.trechoAtualId,
    ocorrencias: [...dadosIniciais.ocorrencias],
  }
}

const ehTexto = (valor) => typeof valor === 'string'
const ehNumero = (valor) => typeof valor === 'number' && Number.isFinite(valor)

function temIdDeTexto(item) {
  return typeof item === 'object' && item !== null && ehTexto(item.id)
}

// Um campo adulterado (ex.: nome: {} digitado no DevTools) faria a tela
// quebrar ao desenhar. Por isso cada item é conferido e, se algum campo
// usado na tela vier com o tipo errado, o item é descartado.
function trechoValido(item) {
  return (
    temIdDeTexto(item) &&
    ehTexto(item.rodovia) &&
    ehTexto(item.nome) &&
    ehNumero(item.kmInicial) &&
    ehNumero(item.kmFinal)
  )
}

function ocorrenciaValida(item) {
  return (
    temIdDeTexto(item) &&
    ehTexto(item.trechoId) &&
    TIPOS.includes(item.tipo) &&
    GRAVIDADES.includes(item.gravidade) &&
    STATUS.includes(item.status) &&
    ehTexto(item.descricao) &&
    ehTexto(item.dataHora)
  )
}

// Forma do objeto salvo. Os itens de cada lista são conferidos depois.
function formaValida(dados) {
  return (
    typeof dados === 'object' &&
    dados !== null &&
    dados.versao === VERSAO_DADOS &&
    Array.isArray(dados.trechos) &&
    Array.isArray(dados.ocorrencias) &&
    (dados.trechoAtualId === null || typeof dados.trechoAtualId === 'string')
  )
}

// Lido UMA vez, ao abrir (inicializador do useState no App.jsx).
// Chave ausente: primeira abertura, devolve os dados iniciais.
// JSON quebrado, forma errada ou versão diferente: avisa no console e
// devolve os dados iniciais. Como o App grava logo depois de montar, o
// conteúdo inválido é substituído já na abertura.
export function carregarDados(armazenamento = globalThis.localStorage) {
  try {
    const texto = armazenamento.getItem(CHAVE_ARMAZENAMENTO)
    if (texto === null) {
      return copiaDosDadosIniciais()
    }

    const dados = JSON.parse(texto)
    if (!formaValida(dados)) {
      console.warn('[MOV.AI] Dados salvos com formato inesperado. Usando os dados iniciais.')
      return copiaDosDadosIniciais()
    }

    // Itens com campo faltando ou adulterado são descartados.
    const trechos = dados.trechos.filter(trechoValido)
    const ocorrencias = dados.ocorrencias.filter(ocorrenciaValida)
    const descartados =
      dados.trechos.length - trechos.length + (dados.ocorrencias.length - ocorrencias.length)
    if (descartados > 0) {
      console.warn(`[MOV.AI] ${descartados} item(ns) salvo(s) com dados inválidos foram descartados.`)
    }

    // Trecho atual que não existe mais na lista vira "nenhum selecionado".
    const trechoAtualExiste = trechos.some((trecho) => trecho.id === dados.trechoAtualId)

    return {
      versao: VERSAO_DADOS,
      trechos,
      trechoAtualId: trechoAtualExiste ? dados.trechoAtualId : null,
      ocorrencias,
    }
  } catch (erro) {
    console.warn('[MOV.AI] Não foi possível ler os dados salvos. Usando os dados iniciais.', erro)
    return copiaDosDadosIniciais()
  }
}

// Gravado a cada mudança (useEffect no App.jsx). Se o localStorage estiver
// indisponível ou cheio, a plataforma continua funcionando só em memória.
export function salvarDados(dados, armazenamento = globalThis.localStorage) {
  try {
    armazenamento.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(dados))
    return true
  } catch (erro) {
    console.warn('[MOV.AI] Não foi possível salvar os dados neste navegador.', erro)
    return false
  }
}
