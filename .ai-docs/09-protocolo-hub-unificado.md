# 09 — Protocolo Hub Unificado: Planejador FM 2024 + FLU SCOUT `7.5.1`

> **STATUS: CONTRATO ARQUITETURAL ATIVO (Rodada 7 / Etapa E5 concluída — Protocolo Refino Flagship ativo)**
>
> Este documento define o contrato arquitetural do **Hub Unificado** que integra o **Planejador de Elenco FM 2024 (`v7.0`)** e o **FLU SCOUT `7.5.1`** *(sempre usar a grafia oficial `FLU SCOUT`, nunca "Flow Scout")* dentro do design system **Obsidian Club OS**. Na interface visível e nas exportações, os termos são apresentados segundo o glossário de produto em `.ai-docs/12-protocolo-refino-nomenclatura.md` (`public/js/27-ui-glossary.js`).

---

## 1. Objetivo & Pergunta Central
> **Como integrar a inteligência de scouting (`Moneyball V4.9`) e evolução de plantel (`Desenvolvimento IOA/AB`) dentro do Obsidian Club OS sem quebrar o Planejador FM 2024, sua matemática `v6.0`, seu design ou seu `localStorage`?**

- **Runtime imutável:** `React 18.3.1` + `ReactDOM 18.3.1` + `htm 3.1.1` com **27 scripts clássicos síncronos** (`public/js/01..12, 14..27, 13`) + `public/styles/{obsidian-v2,hub-shell,moneyball,dev-ioa,hub-bridge}.css`. Zero bundler na app real, zero transpilação, zero `type="module"`, zero TSX/Tailwind/Bootstrap/Chart.js/D3/Lucide React.
- **Localização & Segurança:** `pt-BR` (vírgula decimal, ponto de milhar, `cur` dinâmico — nunca hardcoded `€` ou `R$`), zero `innerHTML` com dados do usuário (tudo via `htm`) e `safeSvgId` via `React.useId()` em `<defs>` de SVG.

---

## 2. Mapa das 6 Super-Abas & Sub-Abas Planejadas
Preserva integralmente `SUPER_TABS` e `mapLegacyRoute` (retrocompatíveis com `pe_ui_last_tab` e `pe_ui_last_subtab`), mantendo todas as telas atuais intactas e encaixando as frentes `FLU SCOUT` como novas sub-abas dedicadas nas rodadas R2–R7:

| Super-Aba | Sub-Abas Atuais (Preservadas) | Encaixe Planejado `FLU SCOUT` (R2–R7) |
|---|---|---|
| 1. `inicio` (**Início**) | `OverviewBento`, Hero Gauges, Raio-X, Alertas, `SalaryOrbStripSVG`, `SimDivergingBarsSVG` | Card compacto de status das bases `IndexedDB` + atalhos para a Ponte de 3 Motores |
| 2. `formacao` (**Formação**) | `profundidade` (`DepthBoard`, `TacticalDNAPanel`), `saidas` (`MovementSection`), `observados` (`fut` + `Dicas`) | Sub-aba **`desenvolvimento`** (`[DEV IOA]`: `J`, `IOA`, `AB`, `AE`, `TrajectoryLineSVG`, alertas de evolução) |
| 3. `salarios` (**Salários**) | `visao` (`SalariosVisao`, `ContractWallSVG`), `orcamento` (`fin` reconciliado, `SimDivergingBarsSVG`), `compras` (`buy`) | `WaterfallBridgeSVG` (ponte orçamentária) e cruzamento de projeção salarial via `SharedFinanceCodec` |
| 4. `desempenho` (**Desempenho**) | `pareto` (`PerformanceChartsHub`: Pareto/Beeswarm/Aging), `ranking` (`RankingView` + `HyperBarMatrix` + `Dados`), `comparar` (`CompareModal`) | Leitura cruzada da **Ponte de 3 Motores** no dossiê/comparador (`[FM v6]` × `[MB TOPSIS]` × `[DEV IOA]`) com selos de origem explícitos |
| 5. `mercado` (**Mercado**) | `elenco`, `liga`, `todos`, `importar` (`Imp`, `MarketUpgradeStrip`) | Sub-aba/painel **`moneyball`** com as **9 sub-abas Moneyball V4.9** (ver `.ai-docs/10-protocolo-moneyball-dev.md`) |
| 6. `campo` (**Campo Tático**) | Prancheta SVG `1050×680`, drag-and-drop, desenho, `Ctrl+Z`, PNG, `Mini` | Mantida intacta (suspensão de `backdrop-filter` em `is-interacting`) |

---

## 3. Armazenamento em 2 Camadas (Lei #1 v2)

### Camada A — `localStorage` (5 chaves `pe_*` existentes — inalteradas)
Exclusivo para planos, elenco, tática, finanças e preferências de UI leves:
1. `pe_plans_fm24` — array JSON de planos (`d[]`)
2. `pe_cur_fm24` — `id` do plano ativo
3. `pe_ui_sidebar_collapsed` — estado recolhido/expandido da sidebar
4. `pe_ui_last_tab` — última super-aba
5. `pe_ui_last_subtab` — última sub-aba

### Camada B — `IndexedDB` (`pe_hub_db_v1`, **implementado na R2 / E0.2** em `14-hub-storage-idb.js`)
Bases brutas de Excel (`Moneyball` / `Desenvolvimento`) **jamais** entram no `localStorage`. Schema versionado (`schemaVersion: 1`, `BACKUP_FORMAT: 'pe-hub-backup-v1'`) com object stores segregadas e índices dedicados:
- `mb_raw_datasets` (`by_updatedAt`, `by_saveKey`) — planilhas brutas importadas de Moneyball (`Moneyball FM24 V4.9`).
- `dev_raw_datasets` (`by_updatedAt`, `by_saveKey`) — planilhas brutas importadas de Desenvolvimento (`Desenvolvimento de Jogadores.xlsx`).
- `hub_snapshots` (`by_motor`, `by_createdAt`) — snapshots históricos/temporadas para comparação temporal real.
- `hub_caches` (`by_datasetId`, `by_updatedAt`) — caches deriváveis descartáveis.
- **API pública congelada (`HubDB`):** `DB_NAME`, `SCHEMA_VERSION`, `BACKUP_FORMAT`, `STORES`, `isSupported`, `open`, `put`, `get`, `list`, `listMeta`, `remove`, `clearStore`, `clearAll`, `estimateQuota`, `getSummary`, `exportBackup({ includeCaches })`, `validateBackup(obj)`, `importBackup(obj, { mode: 'replace' | 'merge' })`.
- **Fallback & segurança:** fallback automático em memória (`mode: 'memory'`, timeout 4s / `onblocked`), zero gravação em `localStorage`, e `validateBackup` rejeita explicitamente saves `pe_plans_fm24`, `schemaVersion > 1`, stores desconhecidas e registros sem `id`.

---

## 4. `SharedFinanceCodec` (**implementado na R2 / E0.2** em `15-shared-finance-codec.js`)
Contrato único de parse, normalização e formatação financeira compartilhado entre Planejador, Moneyball e Desenvolvimento (reutilizando `parseMoney`/`parseRange` de `01` e `fmtMoney`/`fmtMoneyCompact` de `06`):
- **API pública congelada (`SharedFinanceCodec`):** `periodFromSalMult`, `salMultFromPeriod`, `periodLabel(period, style)`, `detectCurrency`, `detectPeriod`, `stripPeriodTokens`, `parseMoneyDetailed`, `parseRangeDetailed`, `parseWage`, `toAnnual`, `fromAnnual`, `convertPeriod`, `convertCurrency(value, fromCur, toCur, rate)`, `format`, `formatCompact`, `formatBytes`.
- Moeda dinâmica `cur` (nunca hardcoded `€` ou `R$`) e formatação `pt-BR`.
- Períodos explícitos e conversíveis entre `p/s` (semanal, `×52`), `p/m` (mensal, `×12`) e `p/a` (anual, `×1`), distinguindo sufixo numérico (`40m` / `150m` = mil) de token de período (`p/m`, `/mês`), classificando `N/D`/`-`/`—`/vazios como `{ value: null, valid: false }` e preservando zero explícito.

---

## 5. `CommandPortal` (**implementado na R5 / E3** em `08-views-overview-depth.js`)
Extensão do `CommandPalette` (`Ctrl+K` / `Cmd+K`) existente para pesquisar atletas e ações nos 3 motores:
- **`[FM v6]`** (HTML do jogo — `squadPool` + `marketPool`).
- **`[MB TOPSIS]`** (base Moneyball no `IndexedDB`).
- **`[DEV IOA]`** (base Desenvolvimento no `IndexedDB`).
- Cada resultado exibe **badge explícita de origem**, idade, posição e ação direta (abrir Dossiê, Comparador 1v1 ou navegar à aba correspondente).

---

## 6. Exportação & Importação
- **PNG de cards:** `exportSvgCardToPng` (`2×` HiDPI nativo em `<canvas>`, já ativo em `public/js/05-telemetry-charts-core.js`).
- **Exportação `.xlsx` offline (ativa na R6 / E4A):** `FluScoutOfflineXlsx` (`public/js/26-offline-xlsx-export.js`, `18.689 B`, OOXML ZIP STORE + CRC-32 IEEE 802.3, zero CDN, zero SheetJS).
- **Importação `.xlsx`/`.xlsm`:** `SheetJS` (`xlsx@0.18.5`) carregado de forma estritamente **lazy** exclusivamente no clique de importar planilha — **nunca** carregado no boot.

---

## 7. Invariante de Não-Mistura (Ponte de 3 Motores)
A única ligação entre `[FM v6]`, `[MB TOPSIS]` e `[DEV IOA]` é a **Ponte de 3 Motores** (identidade via `isRealFmId(id)` ou `nz(nome) + idade` único — compatível com `makeSynId` e `isSamePlayer`):
- **O que a Ponte PODE ler:** scores, percentis, métricas brutas e flags de amostra dos 3 motores em modo **somente leitura cruzada**.
- **O que a Ponte NUNCA pode mutar automaticamente:** `d.vT`, `d.vS`, `d._impRev`, `pe_plans_fm24` e qualquer constante de `public/js/04-engine-v6.js` ou `07-engine-v66-dna.js`. Qualquer envio de alvo para `d.buy` exige **clique explícito do usuário** (sem inventar `fee`).

---

## 8. Roadmap Macro (`R1 → R7`, alinhado ao `05-roadmap-e-changelog.md`)
| Rodada | Etapa | Escopo Principal |
|---:|---|---|
| **R1** | `E0.1` | Split modular estático (`public/styles/` + `public/js/01..13`), governança `.ai-docs/09–11` e correção de derivas documentais *(concluída)* |
| **R2** | `E0.2` | Camada `IndexedDB` (`pe_hub_db_v1`), `SharedFinanceCodec` e shell de integração do Hub *(concluída)* |
| **R3** | `E1` | Loader *lazy* `SheetJS` + importação e motor `[MB TOPSIS]` (Moneyball V4.9 — 9 sub-abas + SVG) *(concluída + saneada na R4)* |
| **R4** | `E2` | Motor `[DEV IOA]` (`J`, `IOA`, `AB`, `AE`, Golden Test Sutton-Bangura `61,24 / 101,88`) + `TrajectoryLineSVG` *(implementada; Golden Test **PENDENTE DE FIXTURE REAL**)* |
| **R5** | `E3` | Ponte de 3 Motores (`HubBridge` leitura cruzada + `CommandPortal` `Ctrl+K` unificado + `WaterfallBridgeSVG`/`RingDonutSVG`) *(concluída)* |
| **R6** | `E4` | Exportação `.xlsx` offline (`FluScoutOfflineXlsx`) + Motion Flagship (`.ai-docs/11`) *(concluída)* |
| **R7** | `E5` | Protocolo Refino Flagship (`27-ui-glossary.js` + `.ai-docs/12`), revelação progressiva em 3 camadas (`<details>`), fix Rules of Hooks em `DevDossierModal`, hierarquia de `z-index` e auditoria ponta a ponta *(concluída)* |

---

## 9. Referências Cruzadas
- Leis fundamentais: `.ai-docs/01-filosofia-e-regras.md`
- Arquitetura modular & `file://`: `.ai-docs/02-arquitetura-e-fluxo.md`
- Design System Obsidian: `.ai-docs/03-design-system-congelado.md` e `.ai-docs/06-protocolo-design-v2.md`
- Motor `[FM v6]`: `.ai-docs/04-motor-matematico-v6.md`
- Gráficos `v7.0`: `.ai-docs/07-protocolo-graficos-v7.md`
- Depth / DNA `v6.6`: `.ai-docs/08-protocolo-depth-motion-dna-v66.md`
- Moneyball & Desenvolvimento (`FLU SCOUT 7.5.1`): `.ai-docs/10-protocolo-moneyball-dev.md`
- Motion Flagship: `.ai-docs/11-protocolo-motion-flagship.md`
- Nomenclatura de Produto & Revelação Progressiva (3 camadas): `.ai-docs/12-protocolo-refino-nomenclatura.md` (`FluScoutGlossary`)
