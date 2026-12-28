# 12 — Protocolo de Refino Flagship & Nomenclatura de Produto

> **STATUS: CONTRATO DE UX & COPY ATIVO (Rodada 7 / Etapa E5)**
>
> Este documento estabelece a **Fonte Única da Verdade** para nomenclatura, rotulagem e revelação progressiva na interface do **Planejador de Elenco FM 2024**, implementada em código por `public/js/27-ui-glossary.js` (`FluScoutGlossary`).

---

## 1. Regra de Revelação Progressiva em 3 Camadas

Para preservar rigor matemático e auditabilidade sem expor jargão técnico de engenharia ou letras cruas de planilha ao usuário final, toda tela e exportação segue obrigatoriamente 3 camadas:

1. **Camada 1 — Visível por padrão (Títulos, KPIs, Abas, Cabeçalhos, Botões, Badges):**
   - Exclusivamente **Português esportivo humano**, natural e acionável para treinadores e analistas de futebol.
   - **Proibido na Camada 1:**
     - Letras cruas de colunas de planilha (`J`, `AB`, `AE`, `AA`, `E`, `F`, `G`, `H`, `K`, `CP (col R)`, `DE`, `DF`, `DG`, `AB2`, `AA2`).
     - Nomes internos de variáveis ou propriedades JS (`fatorCons`, `ageMult`, `ageDevMult`, `abExcel`, `abDiff`, `abSource`, `tierExcel`, `missingInputs`, `contractBucket`, `metaV6`, `d.vT`, `d.vS`, `idxPosSource`).
     - Tags de engenharia ou histórico de rodadas (`FLU SCOUT 7.5.1`, `[MB TOPSIS]`, `[DEV IOA]`, `[FM v6]`, `Moneyball V4.9`, `Golden: PENDENTE FIXTURE`, `R5`, `R6`, `E3`, `E4`, `v6.0`, `v7.0`).
     - Jargão de infraestrutura ou persistência (`HubDB`, `IndexedDB`, `pe_hub_db_v1`, `pe_plans_fm24`, `dev_raw_datasets`, `mb_raw_datasets`, `hub_snapshots`, `hub_caches`, `localStorage`, `SheetJS`, `CommandPortal`, `SharedFinanceCodec`, `TrajectoryLineSVG`).
     - Siglas/termos opacos sem tradução (`Trifecta`, `Winsor ±3σ`, `Clippings`, `Bucket`, `Hyper Bar Matrix`, `GOL Fallback`, `Ranking FM v6`, `estimated-fallback`, `Baixa am.`, `Q1..Q4`).
2. **Camada 2 — Tooltip (`title`) & Texto de Apoio (1 frase clara):**
   - Explica o significado futebolístico e a interpretação prática sem equações ou nomes de arquivo/variável.
   - Exemplo: *Oportunidade* → tooltip `"Relação entre o retorno esportivo atual e o custo/risco operacional do atleta."`
3. **Camada 3 — Auditoria Técnica Colapsada (`<details>`):**
   - Fechada por padrão nas sub-abas **`Dados & Fórmulas`** (Desenvolvimento) e **`Qualidade dos Dados`** (Mercado), além de um `<details>` opcional *`"Ver parâmetros de cálculo"`* no Dossiê do jogador.
   - Somente dentro dessas dobras colapsadas permanecem visíveis as fórmulas matemáticas reais, mapeamento bruto de colunas da planilha, divergências entre recálculo e planilha e notas de auditoria.

---

## 2. Regra de Não-Colisão Entre Módulos

Quando métricas de módulos distintos aparecem lado a lado (ex.: busca rápida, comparação ou **Visão Integrada do Atleta**), é obrigatório identificar o módulo sem usar colchetes nem tags de engenharia:

| Identificador Interno | Rótulo Canônico na UI | Escopo Principal |
|---|---|---|
| `fm` | **Elenco** | Planilhas HTML do FM, Nota Média, OVR e Índices (`Liga`, `Posição`, `Geral`) |
| `mb` | **Mercado** | Análise comparativa de alvos (`Nota de Mercado`, `Achado`, `Elite`, `Custo-Benefício`) |
| `dev` | **Desenvolvimento** | Evolução, `Base Atual`, `Oportunidade`, `Teto Realizável` e histórico |

---

## 3. Tabela De → Para (Mapeamento Canônico)

### 3.1 Desenvolvimento de Jogadores (`21`, `22`, `23`, `27`)
| Termo Anterior (Legado) | Termo Canônico Flagship (UI & `.xlsx`) | Tooltip / Apoio (Camada 2) |
|---|---|---|
| `[DEV IOA] · Desenvolvimento` | **Desenvolvimento de Jogadores** | Acompanhe o potencial realizável, a oportunidade e a evolução por temporada. |
| `Índice J` / `J` | **Base Atual** | Pontuação atual de desenvolvimento com consistência, disponibilidade e idade. |
| `IOA` | **Oportunidade** / **Índice de Oportunidade** | Relação entre retorno esportivo atual e custo/risco operacional. |
| `Potencial AB` / `AB` | **Teto Realizável** | Projeção máxima alcançável considerando potencial, regularidade e idade. |
| `Gap (AB − J)` | **Margem de Evolução** / **Evolução** | Diferença entre o Teto Realizável e a Base Atual. |
| `AE` | **Complementar** / **Indicador Complementar** | Indicador complementar opcional quando presente na planilha importada. |
| `C.A.` / `C.P. (col R)` | **Nível Atual** / **Potencial** | Capacidade Atual (CA) e Potencial Máximo (CP) no FM. |
| `Consistência · 0.9805` | **Consistência** (`10` em destaque) + `Ajuste: +X,X%` | Regularidade (0–20) que ajusta levemente as projeções. |
| `E` / `F` / `G` / `H` / `K` / `AA` | **Perfil Mental** / **Disp. Física** / **CA Proj.** / **Nível Ajustado** / **Custo Ref.** / **Valor Ref.** | Parâmetros intermediários exibidos de forma humana (fórmulas em `<details>`). |
| `JS Sigmóide` / `Excel` | **Recalculado** / **Da planilha** | Indica se o modelo recalculou pelos atributos ou usou o valor da planilha. |
| `Golden Test (Sutton-Bangura)` | **Teste de Precisão do Modelo** | Validação automática da precisão matemática sobre casos de referência. |
| `Calculadora Sigmóide Manual` | **Simulador de Potencial** | Simule o impacto de idade, potencial e atributos no teto realizável. |
| `TrajectoryLineSVG` / `trajetória [DEV IOA]` | **Evolução por Temporada** | Comparação de Base Atual e Teto Realizável entre temporadas salvas. |
| `Dispersão IOA × AB` | **Mapa de Potencial** | Distribuição de Oportunidade pelo Teto Realizável. |
| `Fórmula AB & Auditoria` | **Dados & Fórmulas** | Cobertura de colunas e auditoria matemática (com detalhes em dobra fechada). |
| `Bases & Golden Test` | **Bases & Ajustes** | Gestão das planilhas importadas e precisão do modelo. |

### 3.2 Análise de Mercado (`18`, `19`, `20`, `27`)
| Termo Anterior (Legado) | Termo Canônico Flagship (UI & `.xlsx`) | Tooltip / Apoio (Camada 2) |
|---|---|---|
| `Moneyball V4.9 · [MB TOPSIS]` | **Análise de Mercado** (`Mercado · Scouting Inteligente`) | Avaliação comparativa de alvos de mercado por posição e custo-benefício. |
| `TOPSIS` / `Euclidiana` | **Equilíbrio Ideal** / **Proximidade ao Topo** | Método de comparação com o perfil ideal ou o melhor da posição. |
| `Score [MB TOPSIS]` | **Nota de Mercado** | Nota comparativa (0–100) dentro da posição selecionada. |
| `Trifecta` | **Achado** | Alto retorno, bom custo e idade competitiva com boa amostragem. |
| `Fronteira` | **Melhores da Faixa** (`Destaque`) | Melhor desempenho observado naquela faixa de custo ou idade. |
| `Q1 / Q2 / Q3 / Q4` | **Alto Retorno / Invest. Alto / Aposta Acessível / Baixo Retorno** | Quadrantes relativos às medianas de nota e custo/idade. |
| `Pilares & Pesos` | **Perfis & Pesos** | Desempenho detalhado por pilar técnico da posição. |
| `Pareto Trifecta` | **Custo-Benefício** | Relação entre Nota de Mercado e valor, salário ou idade. |
| `Shortlist (máx. 5)` | **Favoritos** | Comparação direta de até 5 alvos priorizados. |
| `Pré-Contrato` | **Contratos** | Jogadores em fim de contrato ou com janela próxima. |
| `Auditoria & Outliers` | **Qualidade dos Dados** | Cobertura de métricas, minutos e registros ajustados. |
| `Config & Bases` | **Ajustes** | Critérios de avaliação, tolerância a extremos e planilhas importadas. |
| `Bucket` / `le6m`, `m6_12`, `nodate` | **Situação** / `≤ 6 meses`, `6–12 meses`, `Sem data` | Tempo restante estimado de contrato. |
| `Winsor ±3σ` / `Clippings Winsor` | **Ajuste de Extremos** (`Ajustes Aplicados`) | Limitação automática de distorções isoladas (detalhes técnicos na dobra). |
| `DE / DF / DG` | **Auditoria de Fórmulas** *(somente dentro de `<details>`)* | Verificação interna de consistência da planilha. |
| `Baixa am.` / `cob. X%` | **Poucos min.** / `X% dos dados` | Amostragem abaixo do mínimo de minutos ou cobertura dos indicadores. |

### 3.3 Elenco, Visão Integrada & Shell Global (`08`, `09`, `12`, `13`, `16`, `24`, `25`, `27`)
| Termo Anterior (Legado) | Termo Canônico Flagship (UI & `.xlsx`) | Contexto |
|---|---|---|
| `[FM v6]` / `Ranking FM v6` | **Elenco** / **Ranking do Elenco** | Badges de módulo, `.xlsx` e títulos. |
| `CommandPortal (Ctrl+K)` | **Busca Rápida (`Ctrl+K`)** | Atalho global de busca entre atletas, ações e seções. |
| `Hyper Bar Matrix` | **Ranking do Elenco** (modo `Matriz Visual`) | Tabela comparativa por pilares e folha. |
| `GOL Fallback` / `Baixa Amostra` | **Goleiro (padrão)** / **Poucos minutos** | Status de avaliação em tabelas e exportações. |
| `estimated-fallback` / `N=1 → Liga` | **Referência estimada** / **Setor reduzido** | Badges de diagnóstico no painel inicial e ficha. |
| `(sintético)` | **(ID automático)** | Subtítulo de identificação no dossiê do atleta. |
| `Ponte de 3 Motores · Leitura Cruzada` | **Visão Integrada do Atleta** | Painel cruzado dentro da ficha do atleta e comparador. |
| `HubDB` / `IndexedDB` / `pe_hub_db_v1` / `localStorage` | **Armazenamento local** / **Backups do navegador** | Painéis de início, configurações e backups. |
| `SheetJS lazy` | **Leitor de planilhas sob demanda** | Estados vazios e mensagens de importação. |

---

## 4. Checklist Obrigatório para Rodadas Futuras

Antes de concluir qualquer alteração em UI (`08`, `09`, `12`, `13`, `16`, `19`, `20`, `22`, `23`, `25`):
1. Conferir se todos os novos rótulos passam por `FluScoutGlossary` (`public/js/27-ui-glossary.js`) em vez de strings soltas ou siglas de planilha.
2. Garantir que nenhuma letra de célula Excel, nome de store (`mb_raw_datasets`, `dev_raw_datasets`, `hub_snapshots`, `hub_caches`), nome de variável JS ou tag `[...]` apareça fora de `<details>` colapsado.
3. Garantir que títulos e cabeçalhos de arquivos `.xlsx` exportados usem `FluScoutGlossary.XLSX_HEADERS` e nomes de aba com no máximo 31 caracteres.
