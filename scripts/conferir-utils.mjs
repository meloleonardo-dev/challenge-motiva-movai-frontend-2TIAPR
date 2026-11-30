// Conferência das funções puras de src/utils/ no Node, sem biblioteca nova.
// Usa só o node:assert/strict, que já vem com o Node.
// Como rodar (na raiz do projeto): node scripts/conferir-utils.mjs
// Se alguma conferência falhar, o script para com erro e mostra qual foi.

import assert from 'node:assert/strict'
import { analisarTrecho, LIMITE_ALERTA_GRAVES } from '../src/utils/analisarTrecho.js'
import { filtrarOcorrencias, ordenarMaisRecentes } from '../src/utils/filtrarOcorrencias.js'
import { CHAVE_ARMAZENAMENTO, carregarDados, salvarDados } from '../src/utils/armazenamento.js'
import { gerarId, gerarIdSimples } from '../src/utils/gerarId.js'
import { dadosIniciais } from '../src/data/dadosIniciais.js'

let conferidos = 0

function conferir(nome, teste) {
  teste()
  conferidos += 1
  console.log(`ok  ${nome}`)
}

// Ocorrência de teste: só os campos que as funções usam.
function oc(id, tipo, gravidade, status = 'aberta', dataHora = '2026-11-26T10:00:00.000Z') {
  return { id, trechoId: 't-teste', tipo, descricao: 'teste', gravidade, status, dataHora }
}

// localStorage falso: guarda texto num objeto, como o do navegador.
function armazenamentoFalso(inicial = {}) {
  const dados = { ...inicial }
  return {
    getItem: (chave) => (chave in dados ? dados[chave] : null),
    setItem: (chave, valor) => {
      dados[chave] = String(valor)
    },
    dados,
  }
}

// Os avisos de dado inválido são esperados aqui; contamos em vez de imprimir.
let avisos = 0
const avisoOriginal = console.warn
console.warn = () => {
  avisos += 1
}

function contarAvisos(teste) {
  const antes = avisos
  teste()
  return avisos - antes
}

// ---------- analisarTrecho ----------

conferir('analisarTrecho: lista vazia', () => {
  assert.deepEqual(analisarTrecho([]), {
    total: 0,
    pendentes: 0,
    altas: 0,
    altasPendentes: 0,
    tiposMaisFrequentes: [],
    maiorQuantidade: 0,
    alerta: false,
  })
})

conferir('analisarTrecho: 1 alta', () => {
  const r = analisarTrecho([oc('1', 'buraco', 'alta')])
  assert.equal(r.total, 1)
  assert.equal(r.altas, 1)
  assert.equal(r.altasPendentes, 1)
  assert.deepEqual(r.tiposMaisFrequentes, ['buraco'])
  assert.equal(r.alerta, false)
})

conferir('analisarTrecho: 3 altas abertas + 1 baixa dispara o alerta', () => {
  const r = analisarTrecho([
    oc('1', 'buraco', 'alta'),
    oc('2', 'buraco', 'alta'),
    oc('3', 'sinalização', 'alta'),
    oc('4', 'vegetação', 'baixa'),
  ])
  assert.equal(LIMITE_ALERTA_GRAVES, 3)
  assert.equal(r.total, 4)
  assert.equal(r.altas, 3)
  assert.equal(r.altasPendentes, 3)
  assert.equal(r.pendentes, 4)
  assert.deepEqual(r.tiposMaisFrequentes, ['buraco'])
  assert.equal(r.maiorQuantidade, 2)
  assert.equal(r.alerta, true)
})

conferir('analisarTrecho: "em atendimento" conta como pendente, "resolvida" não', () => {
  const r = analisarTrecho([
    oc('1', 'buraco', 'alta', 'em atendimento'),
    oc('2', 'buraco', 'alta', 'resolvida'),
    oc('3', 'sinalização', 'alta'),
    oc('4', 'vegetação', 'baixa'),
  ])
  assert.equal(r.altas, 3)
  assert.equal(r.altasPendentes, 2)
  assert.equal(r.pendentes, 3)
  assert.equal(r.alerta, false)
})

conferir('analisarTrecho: empate devolve todos, na ordem de TIPOS', () => {
  const r = analisarTrecho([
    oc('1', 'outro', 'baixa'),
    oc('2', 'buraco', 'média'),
    oc('3', 'vegetação', 'baixa'),
    oc('4', 'buraco', 'baixa'),
    oc('5', 'vegetação', 'média'),
  ])
  assert.deepEqual(r.tiposMaisFrequentes, ['vegetação', 'buraco'])
  assert.equal(r.maiorQuantidade, 2)
})

// ---------- filtrarOcorrencias ----------

const lista = [
  oc('a', 'buraco', 'alta', 'aberta', '2026-11-26T10:00:00.000Z'),
  oc('b', 'vegetação', 'baixa', 'aberta', '2026-11-26T12:00:00.000Z'),
  oc('c', 'buraco', 'média', 'aberta', '2026-11-25T09:00:00.000Z'),
  oc('d', 'sinalização', 'alta', 'aberta', '2026-11-26T11:00:00.000Z'),
]
const ids = (itens) => itens.map((item) => item.id)

conferir('filtrarOcorrencias: por gravidade', () => {
  assert.deepEqual(ids(filtrarOcorrencias(lista, { gravidade: 'alta', tipo: 'todos' })), ['a', 'd'])
})

conferir('filtrarOcorrencias: por tipo', () => {
  assert.deepEqual(ids(filtrarOcorrencias(lista, { gravidade: 'todas', tipo: 'buraco' })), ['a', 'c'])
})

conferir('filtrarOcorrencias: gravidade e tipo combinados', () => {
  assert.deepEqual(ids(filtrarOcorrencias(lista, { gravidade: 'alta', tipo: 'buraco' })), ['a'])
  assert.deepEqual(ids(filtrarOcorrencias(lista, { gravidade: 'baixa', tipo: 'buraco' })), [])
})

conferir('filtrarOcorrencias: "todas"/"todos" não filtram', () => {
  assert.deepEqual(ids(filtrarOcorrencias(lista, { gravidade: 'todas', tipo: 'todos' })), ['a', 'b', 'c', 'd'])
  assert.deepEqual(ids(filtrarOcorrencias(lista)), ['a', 'b', 'c', 'd'])
})

conferir('ordenarMaisRecentes: mais recente primeiro, sem mexer no original', () => {
  assert.deepEqual(ids(ordenarMaisRecentes(lista)), ['b', 'd', 'a', 'c'])
  assert.deepEqual(ids(lista), ['a', 'b', 'c', 'd'])
})

// ---------- carregarDados / salvarDados ----------

const iniciais = {
  versao: 1,
  trechos: dadosIniciais.trechos,
  trechoAtualId: null,
  ocorrencias: dadosIniciais.ocorrencias,
}

conferir('carregarDados: chave ausente devolve os dados iniciais, sem aviso', () => {
  let r
  const n = contarAvisos(() => {
    r = carregarDados(armazenamentoFalso())
  })
  assert.deepEqual(r, iniciais)
  assert.equal(n, 0)
})

conferir('carregarDados: JSON quebrado devolve os dados iniciais, com aviso', () => {
  let r
  const n = contarAvisos(() => {
    r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: '{quebrado' }))
  })
  assert.deepEqual(r, iniciais)
  assert.equal(n, 1)
})

conferir('carregarDados: versao 2 vale como dado inválido', () => {
  const texto = JSON.stringify({ versao: 2, trechos: [], trechoAtualId: null, ocorrencias: [] })
  let r
  const n = contarAvisos(() => {
    r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: texto }))
  })
  assert.deepEqual(r, iniciais)
  assert.equal(n, 1)
})

conferir('carregarDados: {"trechos":5} vale como dado inválido', () => {
  let r
  const n = contarAvisos(() => {
    r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: '{"trechos":5}' }))
  })
  assert.deepEqual(r, iniciais)
  assert.equal(n, 1)
})

// Trecho de teste completo (todos os campos que a tela usa).
function tr(id, extra = {}) {
  return { id, rodovia: 'SP-330', nome: 'Rodovia Anhanguera', kmInicial: 140, kmFinal: 148, ...extra }
}

conferir('carregarDados: descarta itens sem id de texto', () => {
  const texto = JSON.stringify({
    versao: 1,
    trechos: [tr('t-1'), { ...tr('x'), id: undefined }, tr(7), null],
    trechoAtualId: 't-1',
    ocorrencias: [oc('o-1', 'buraco', 'alta'), { ...oc('x', 'buraco', 'alta'), id: 9 }],
  })
  let r
  const n = contarAvisos(() => {
    r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: texto }))
  })
  assert.deepEqual(ids(r.trechos), ['t-1'])
  assert.deepEqual(ids(r.ocorrencias), ['o-1'])
  assert.equal(r.trechoAtualId, 't-1')
  assert.equal(n, 1)
})

conferir('carregarDados: descarta trechos com campo adulterado (nome: {}, km em texto)', () => {
  const texto = JSON.stringify({
    versao: 1,
    trechos: [
      tr('t-ok'),
      tr('t-nome', { nome: {} }),
      tr('t-rodovia', { rodovia: 330 }),
      tr('t-km', { kmInicial: '140' }),
      tr('t-km2', { kmFinal: null }),
      { id: 't-incompleto' },
    ],
    trechoAtualId: 't-nome',
    ocorrencias: [],
  })
  const r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: texto }))
  assert.deepEqual(ids(r.trechos), ['t-ok'])
  assert.equal(r.trechoAtualId, null) // o atual era um dos descartados
})

conferir('carregarDados: descarta ocorrências com campo adulterado ou fora do domínio', () => {
  const texto = JSON.stringify({
    versao: 1,
    trechos: [tr('t-1')],
    trechoAtualId: 't-1',
    ocorrencias: [
      oc('o-ok', 'sinalização', 'média', 'em atendimento'),
      oc('o-tipo', 'acidente', 'alta'),
      oc('o-grav', 'buraco', 'media'),
      oc('o-status', 'buraco', 'alta', 'fechada'),
      { ...oc('o-desc', 'buraco', 'alta'), descricao: { texto: 'x' } },
      { ...oc('o-data', 'buraco', 'alta'), dataHora: 123 },
      { ...oc('o-trecho', 'buraco', 'alta'), trechoId: null },
    ],
  })
  const r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: texto }))
  assert.deepEqual(ids(r.ocorrencias), ['o-ok'])
})

conferir('carregarDados: trechoAtualId órfão vira null', () => {
  const texto = JSON.stringify({
    versao: 1,
    trechos: [tr('t-1')],
    trechoAtualId: 't-que-nao-existe',
    ocorrencias: [],
  })
  const r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: texto }))
  assert.equal(r.trechoAtualId, null)
})

conferir('carregarDados: os dados iniciais passam pela própria conferência', () => {
  const r = carregarDados(armazenamentoFalso({ [CHAVE_ARMAZENAMENTO]: JSON.stringify(iniciais) }))
  assert.deepEqual(r, iniciais)
})

conferir('carregarDados: armazenamento ausente devolve os dados iniciais', () => {
  let r
  const n = contarAvisos(() => {
    r = carregarDados(undefined)
  })
  assert.deepEqual(r, iniciais)
  assert.equal(n, 1)
})

conferir('salvarDados + carregarDados: um único objeto numa única chave, ida e volta', () => {
  const falso = armazenamentoFalso()
  const dados = {
    versao: 1,
    trechos: [{ id: 't-1', rodovia: 'SP-330', nome: 'Rodovia Anhanguera', kmInicial: 140, kmFinal: 148 }],
    trechoAtualId: 't-1',
    ocorrencias: [oc('o-1', 'buraco', 'alta')],
  }
  assert.equal(salvarDados(dados, falso), true)
  assert.deepEqual(Object.keys(falso.dados), [CHAVE_ARMAZENAMENTO])
  assert.deepEqual(carregarDados(falso), dados)
})

conferir('salvarDados: armazenamento cheio ou ausente não quebra', () => {
  const cheio = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }
  assert.equal(salvarDados(iniciais, cheio), false)
  assert.equal(salvarDados(iniciais, undefined), false)
})

// ---------- gerarId ----------

conferir('gerarId: caminho com crypto.randomUUID, prefixo e ids distintos', () => {
  assert.equal(typeof globalThis.crypto?.randomUUID, 'function')
  const gerados = new Set(Array.from({ length: 500 }, () => gerarId('t')))
  assert.equal(gerados.size, 500)
  for (const id of gerados) assert.match(id, /^t-[0-9a-f-]{36}$/)
})

conferir('gerarIdSimples: caminho sem crypto, prefixo e ids distintos', () => {
  const gerados = new Set(Array.from({ length: 500 }, () => gerarIdSimples('o')))
  assert.equal(gerados.size, 500)
  for (const id of gerados) assert.match(id, /^o-[0-9a-z]+-[0-9a-z]+$/)
})

conferir('gerarId: sem crypto.randomUUID (celular pelo IP da rede), cai no caminho simples', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'crypto')
  Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true })
  try {
    assert.match(gerarId('t'), /^t-[0-9a-z]+-[0-9a-z]+$/)
  } finally {
    Object.defineProperty(globalThis, 'crypto', original)
  }
  assert.equal(typeof globalThis.crypto?.randomUUID, 'function')
})

console.warn = avisoOriginal
console.log(`\n${conferidos} conferências passaram.`)
