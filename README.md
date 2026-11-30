# MOV.AI | Challenge Motiva, Sprint 2

Plataforma web do grupo **MOV.AI** (turma 2TIAPR, FIAP) para o desafio da **Motiva**, feita em React + Vite. Na Sprint 1 a plataforma só consultava dados fixos. Na Sprint 2 ela passou a ser usada de verdade: o agente cadastra trechos, registra ocorrências, acompanha cada trecho e atualiza o status. Os dados ficam no navegador (`localStorage`).

## O que a plataforma faz

O usuário é o **Agente de Inspeção de Tráfego** da Motiva. Na tela **Ocorrências** ele:

1. **cadastra trechos** (rodovia, nome da rodovia, km inicial e km final), cada um com um id único;
2. **escolhe o trecho atual** na lista (o trecho recém-cadastrado já vira o atual);
3. **registra ocorrências** no trecho atual: tipo (vegetação, buraco, sinalização, outro), descrição e gravidade (baixa, média, alta). Cada ocorrência é gravada com o `trechoId`, a data e a hora;
4. **consulta e filtra** as ocorrências do trecho por gravidade e por tipo (os dois filtros se combinam). O componente `Selo` mostra a gravidade com uma cor para cada valor;
5. vê o **painel do trecho**: total, quantas são de gravidade alta, tipo mais frequente e um alerta quando há muitas ocorrências graves sem resolver;
6. **atualiza o status** de cada ocorrência (aberta, em atendimento, resolvida).

O histórico de um trecho **nunca** mostra ocorrências de outro. Quando não há dados, a tela mostra uma mensagem de estado vazio (nenhum trecho cadastrado, nenhum trecho selecionado, trecho sem ocorrências, filtro sem resultado).

Telas:

| Tela | O que mostra |
|---|---|
| Início | Problema, usuário e ciclo da ocorrência (Sprint 1). Os indicadores e a tabela de trechos agora são **calculados do estado**: trechos cadastrados, ocorrências registradas, sem resolver e altas sem resolver |
| Ocorrências | Tela operacional da Sprint 2. Substitui a antiga Consultas |
| Interações | Histórico simulado de comandos de voz da Sprint 1, identificado na tela como simulação |
| Dashboard | Gráficos do recorte simulado da Sprint 1, identificados na tela como dados fixos que não leem os cadastros |

## Prints das telas

Dados de demonstração **fictícios**: o trecho SP-280 (Rodovia Castello Branco, km 50 ao 58) e as ocorrências foram digitados durante o teste.

**Início com indicadores calculados do estado**

![Início](docs/prints/01_inicio_indicadores.png)

**Trecho recém-cadastrado (vira o atual) e estado vazio**

![Trecho novo vazio](docs/prints/02_ocorrencias_trecho_novo_vazio.png)

**Painel do trecho com alerta (3 altas sem resolver)**

![Painel com alerta](docs/prints/03_ocorrencias_painel_alerta.png)

**Filtro por gravidade "alta" (3 de 4)**

![Filtro](docs/prints/04_filtro_gravidade_alta.png)

**Status atualizados: "em atendimento" e "resolvida"**

![Status](docs/prints/05_status_atualizado.png)

**Celular (360 px): uma coluna e navegação embaixo**

![Celular](docs/prints/06_celular_360.png)

## Como o estado e o `localStorage` estão organizados

### Estado no `App.jsx`

O `src/App.jsx` concentra o estado de dados:

| Estado | Conteúdo |
|---|---|
| `trechos` | `{ id, rodovia, nome, kmInicial, kmFinal, criadoEm }[]` |
| `trechoAtualId` | id do trecho selecionado, ou `null` |
| `ocorrencias` | `{ id, trechoId, tipo, descricao, gravidade, status, dataHora }[]`, de todos os trechos |

A tela atual (`pagina`) também é um `useState`, mas é só navegação e não é salva.

O App calcula, a cada render:

```js
const trechoAtual = trechos.find((trecho) => trecho.id === trechoAtualId) ?? null
const ocorrenciasDoTrecho = ocorrencias.filter((o) => o.trechoId === trechoAtualId)
```

Só `ocorrenciasDoTrecho` chega ao painel e à lista do trecho. É isso que garante o **isolamento**. O Início recebe todas as ocorrências porque é um resumo geral da operação.

As funções que mudam o estado ficam no App e descem por props: `adicionarTrecho`, `selecionarTrecho`, `registrarOcorrencia` (carimba `trechoId`, status `aberta` e `dataHora` em ISO) e `atualizarStatus`. Todas criam arrays novos (`[...lista, novo]`, `map`), sem alterar os antigos.

### Um único objeto no `localStorage`

- **Chave única:** `movai-plataforma`.
- **Valor:** um único objeto, `{ "versao": 1, "trechos": [...], "trechoAtualId": "...", "ocorrencias": [...] }`.
- **Leitura ao abrir:** `useState(carregarDados)` lê uma única vez, na primeira renderização. Não usamos `useEffect` para ler, porque ele roda depois da primeira tela e, nesse meio-tempo, as listas vazias poderiam sobrescrever o que estava salvo.
- **Gravação a cada mudança:** um `useEffect` com `[trechos, trechoAtualId, ocorrencias]` chama `salvarDados`. Por isso **o F5 não apaga nada**: trechos, ocorrências, status e trecho atual continuam.
- **Primeira abertura:** sem nada salvo, a plataforma carrega `src/data/dadosIniciais.js`: os 5 trechos da Sprint 1 e 5 ocorrências **fictícias** em dois trechos. As rodovias aparecem na apresentação da Motiva, mas nada ali é dado oficial.
- **Dado corrompido:** se o JSON estiver quebrado, a versão for diferente de 1 ou a forma estiver errada (ex.: `{"trechos":5}`), a plataforma mostra um aviso no console e volta aos dados iniciais. Como o App grava logo depois de abrir, **o conteúdo inválido é substituído já na abertura**.
- **Item adulterado:** trechos ou ocorrências com campo do tipo errado (ex.: `nome: {}`, km em texto, tipo fora da lista do enunciado) são descartados na leitura, para a tela nunca ficar branca. Um `trechoAtualId` que não existe mais vira `null`.
- Em `npm run dev` os avisos aparecem duas vezes por causa do `StrictMode` do React. Na versão de produção, uma.
- Se o `localStorage` estiver cheio ou bloqueado, a plataforma continua funcionando em memória.
- Navegação e filtros não são salvos: são estado de tela. Depois do F5 a plataforma volta ao Início, com todos os dados.

### Regra do alerta do painel

A conta fica em `src/utils/analisarTrecho.js` (no espírito do `analisarPerfil`):

- **Total:** quantidade de ocorrências do trecho.
- **Gravidade alta:** quantas têm gravidade `alta`, em qualquer status. O painel mostra também quantas seguem sem resolver.
- **Tipo mais frequente:** em caso de empate, mostra todos, na ordem da lista de tipos (ex.: "vegetação e buraco (empate)").
- **Alerta:** liga quando há **3 ou mais ocorrências de gravidade alta que não estão "resolvida"** (`LIMITE_ALERTA_GRAVES = 3`). "Em atendimento" **conta como pendente**, porque o problema ainda está na via. Quando o agente resolve as ocorrências, o alerta some, e o total de altas continua o mesmo.

## Como rodar

Requisitos: Node.js 20.19+ ou 22.12+ (exigência do Vite 8) e npm.

```bash
npm install
npm run dev
```

Abra a URL que o terminal mostrar (padrão `http://localhost:5173/`).

| Comando | O que faz |
|---|---|
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de produção |
| `npm run lint` | Oxlint |
| `node scripts/conferir-utils.mjs` | Confere as funções de `src/utils/` (painel, filtro, leitura e gravação do `localStorage`, id) com o `node:assert` do próprio Node, sem biblioteca nova |

Para recomeçar do zero: DevTools → Application → Local Storage → apagar `movai-plataforma` → F5.

## Estrutura

```
src/
  components/   peças reutilizáveis (recebem dados por props)
  pages/        Início, Ocorrências, Interações, Dashboard
  data/         domínio (tipos, gravidades, status), dados iniciais fictícios e dados da Sprint 1
  utils/        funções sem JSX: analisarTrecho, filtrarOcorrencias, armazenamento, gerarId, formatar
  App.jsx       estado, persistência e funções que mudam o estado
scripts/
  conferir-utils.mjs   conferência das funções de src/utils/ no Node
docs/prints/    prints das telas
```

### Componentes da Sprint 2

| Componente | Props | O que faz |
|---|---|---|
| `FormTrecho` | `onAdicionar({ rodovia, nome, kmInicial, kmFinal })` | Formulário controlado (`value` + `onChange`). Valida campos vazios, km ≥ 0 e km final ≥ km inicial |
| `ListaTrechos` | `trechos`, `trechoAtualId`, `onSelecionar(id)` | Lista com o marco quilométrico; marca o trecho atual |
| `FormOcorrencia` | `trecho` (ou `null`), `onRegistrar({ tipo, descricao, gravidade })` | Tipo, gravidade e descrição obrigatórios; fica desabilitado sem trecho |
| `ListaOcorrencias` | `ocorrencias` (só do trecho atual), `onAtualizarStatus(id, status)` | Filtro por gravidade e por tipo, mais recentes primeiro, status editável |
| `PainelTrecho` | `trecho`, `ocorrencias` (só do trecho atual) | Total, altas, tipo mais frequente e alerta, usando `analisarTrecho` |
| `Selo` | `gravidade` | Etiqueta com uma cor por gravidade: baixa neutra, média amarela, alta vermelha. O texto sempre aparece |

Componentes da Sprint 1 reaproveitados: `Layout`, `Header`, `Nav`, `CabecalhoPagina`, `Indicador` (no painel e no Início), `MarcoKm` (lista de trechos e painel), `TabelaTrechos` (agora calculada do estado), `CardInteracao` e os gráficos do Dashboard. `CardTrecho`, a tela Consultas e `src/data/trechos.js` saíram: a tela Ocorrências substituiu a Consultas.

Todas as listas usam `map` com `key` estável (o `id` do item), nunca o índice. A `ListaOcorrencias` recebe `key` com o id do trecho atual, para o filtro voltar a "todas" ao trocar de trecho.

### Valores de domínio

Ficam em `src/data/dominio.js`, escritos como no enunciado: tipos `vegetação`, `buraco`, `sinalização`, `outro`; gravidades `baixa`, `média`, `alta`; status `aberta`, `em atendimento`, `resolvida`. Formulários, filtros e o `Selo` leem só dali.

## Identidade visual

É a mesma da Sprint 1: navegação lateral em asfalto (barra inferior no celular), paleta asfalto/concreto/amarelo de sinalização/verde de placa em `src/index.css`, tipografia Barlow e Barlow Condensed e o `MarcoKm`. A Sprint 2 não criou cores novas. O `Selo` e o alerta usam as variáveis que já existiam.

## Integrantes

| Integrante | RM |
|---|---|
| Leonardo Melo | 567097 |
| Luna Oliveira | 564215 |
| Mario Antônio Oliveira (Scrum Master) | 567713 |
| Vinicius Augusto Silva | 566830 |

## Divisão de tarefas da Sprint 2

Seguimos a divisão sugerida pelo enunciado. Cada integrante fez o próprio commit, em ordem, para o histórico mostrar a contribuição de cada um.

- **Mario Antônio Oliveira (estado e persistência):** estado no `App.jsx`, leitura e gravação no `localStorage`, dados iniciais, geração de id e ligação do Início e da tela Ocorrências ao estado (navegação e nota da lateral).
- **Leonardo Melo (formulários e telas):** `FormTrecho`, `ListaTrechos`, `FormOcorrencia`, os valores de domínio, a tela Ocorrências e a adaptação das Interações e do Dashboard.
- **Vinicius Augusto Silva (lista, filtros e painel):** `analisarTrecho` e `filtrarOcorrencias` em `src/utils/`, o script de conferência, `Selo`, `ListaOcorrencias`, `PainelTrecho` e o uso desses cálculos no Início.
- **Luna Oliveira (organização, README e Git):** README, prints e arquivo de entrega.

## Sprint 1 (histórico)

A Sprint 1 entregou a base: as telas Início, Consultas, Interações e Dashboard com dados fixos, navegação com `useState` no `App.jsx`, os componentes reutilizáveis e a identidade visual. O problema escolhido é registrar a ocorrência sem tirar a atenção da via; a proposta do grupo é um agente de voz que transforma o relato falado em registro estruturado. Ele continua fora desta entrega, que trata só da plataforma web.

## Tecnologias

React 19, Vite 8, JavaScript (JSX), CSS, Chart.js e react-chartjs-2 (Dashboard da Sprint 1), Oxlint. Sem back-end, sem React Router e sem bibliotecas novas na Sprint 2.
