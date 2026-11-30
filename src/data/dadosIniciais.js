// DADOS FICTÍCIOS de demonstração. Nada aqui é boletim oficial da Motiva.
//
// Usados só na primeira abertura, quando ainda não existe nada salvo no
// localStorage. Os cinco trechos são os da Sprint 1 (as rodovias aparecem
// na apresentação da Motiva), convertidos ao modelo da Sprint 2. As
// ocorrências foram escritas à mão e ficam em dois trechos, para mostrar
// que o histórico de um trecho não aparece no outro.
//
// Trecho:     { id, rodovia, nome, kmInicial, kmFinal, criadoEm }
// Ocorrência: { id, trechoId, tipo, descricao, gravidade, status, dataHora }

export const dadosIniciais = {
  versao: 1,
  trechoAtualId: null,
  trechos: [
    {
      id: 't-sp348-128',
      rodovia: 'SP-348',
      nome: 'Rodovia dos Bandeirantes',
      kmInicial: 128,
      kmFinal: 136,
      criadoEm: '2026-10-12T11:00:00.000Z',
    },
    {
      id: 't-sp330-095',
      rodovia: 'SP-330',
      nome: 'Rodovia Anhanguera',
      kmInicial: 95,
      kmFinal: 102,
      criadoEm: '2026-10-12T11:05:00.000Z',
    },
    {
      id: 't-br116-210',
      rodovia: 'BR-116',
      nome: 'Rodovia Presidente Dutra',
      kmInicial: 210,
      kmFinal: 218,
      criadoEm: '2026-10-12T11:10:00.000Z',
    },
    {
      id: 't-rj124-030',
      rodovia: 'RJ-124',
      nome: 'Rodovia dos Lagos',
      kmInicial: 30,
      kmFinal: 38,
      criadoEm: '2026-10-12T11:15:00.000Z',
    },
    {
      id: 't-sp348-064',
      rodovia: 'SP-348',
      nome: 'Rodovia dos Bandeirantes',
      kmInicial: 64,
      kmFinal: 70,
      criadoEm: '2026-10-12T11:20:00.000Z',
    },
  ],
  ocorrencias: [
    {
      id: 'o-exemplo-1',
      trechoId: 't-sp330-095',
      tipo: 'buraco',
      descricao: 'Buraco na faixa da direita, perto do km 97, sentido interior',
      gravidade: 'alta',
      status: 'aberta',
      dataHora: '2026-11-24T10:42:00.000Z',
    },
    {
      id: 'o-exemplo-2',
      trechoId: 't-sp330-095',
      tipo: 'vegetação',
      descricao: 'Vegetação alta no acostamento encobrindo a placa de velocidade',
      gravidade: 'média',
      status: 'em atendimento',
      dataHora: '2026-11-24T13:15:00.000Z',
    },
    {
      id: 'o-exemplo-3',
      trechoId: 't-sp330-095',
      tipo: 'sinalização',
      descricao: 'Placa de saída para Jundiaí caída no canteiro central',
      gravidade: 'alta',
      status: 'aberta',
      dataHora: '2026-11-25T08:05:00.000Z',
    },
    {
      id: 'o-exemplo-4',
      trechoId: 't-br116-210',
      tipo: 'sinalização',
      descricao: 'Faixa de pedestres apagada no acesso ao posto, km 214',
      gravidade: 'média',
      status: 'resolvida',
      dataHora: '2026-11-20T16:30:00.000Z',
    },
    {
      id: 'o-exemplo-5',
      trechoId: 't-br116-210',
      tipo: 'outro',
      descricao: 'Cerca de proteção danificada ao lado do acostamento, sentido Rio',
      gravidade: 'baixa',
      status: 'aberta',
      dataHora: '2026-11-25T14:50:00.000Z',
    },
  ],
}
