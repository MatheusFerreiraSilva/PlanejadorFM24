# 10 — Protocolo Moneyball & Desenvolvimento (FLU SCOUT `7.5.1`)

> **STATUS: IMPLEMENTADO E TRAVADO (R5/E3 matemático · R7/E5 nomenclatura Flagship via `.ai-docs/12`; Golden Test `PENDENTE DE FIXTURE REAL`)**
>
> Este documento especifica a matemática, os contratos de dados e a substituição integral de Chart.js por **SVG puro offline** para os motores **`[MB TOPSIS]`** e **`[DEV IOA]`** do **FLU SCOUT `7.5.1`** *(nomenclatura oficial; nunca usar "Flow Scout")*. Os rótulos visíveis ao usuário na UI e os cabeçalhos de `.xlsx` seguem o mapeamento canônico de `.ai-docs/12-protocolo-refino-nomenclatura.md` (`FluScoutGlossary` em `public/js/27-ui-glossary.js`), mantendo as fórmulas e chaves internas abaixo 100% preservadas.

---

## 1. Motor `[MB TOPSIS]` — Moneyball FM 2024 (`V4.9`)
- **Origem:** `Moneyball FM24 (Euros) by AllanFCL & Bracinho V4.9.xlsm`.
- **Importação & Persistência:** `SheetJS` (`xlsx@0.18.5`) carregado *lazy* apenas no clique de importar; armazenamento bruto exclusivamente em **`IndexedDB`** (`pe_hub_db_v1` → `mb_raw_datasets`).
- **Nota de auditoria (`MIN()` em `DE`, `DF`, `DG`):** o usuário já corrigiu localmente o bug de `MIN()` nas colunas `DE`, `DF` e `DG` da planilha; mesmo assim, **todo cálculo de `min`/`max`, winsorização (`+3`), distância Euclidiana e score TOPSIS (`0–100`) será integralmente recalculado em JavaScript sobre as colunas brutas**, sem depender de células pré-calculadas do Excel.
- **Identidade de atletas:** usar `isRealFmId(id)` sempre que houver ID FM; na ausência, gerar chave sintética compatível com `makeSynId(nome, clube, idade)` (`syn-`) e comparação via `isSamePlayer` (zero match por sobrenome isolado).

### As 9 Sub-Abas Moneyball Planejadas
| # | Sub-Aba | Objetivo Analítico |
|---:|---|---|
| 1 | **Visão Geral / Ranking** | Panorama da base importada, contagem por perfil, filtros rápidos e ranking geral com score TOPSIS `0–100` |
| 2 | **Pilares & Pesos por Perfil / Posição** | Exploração detalhada por perfil posicional — **preservando perfis de Armadores separados** (nunca unificar pesos entre posições distintas) |
| 3 | **Fronteira de Pareto Trifecta / Elite** | Identificação de atletas eficientes (volume × qualidade × custo/salário) destacando grupos Trifecta e Elite |
| 4 | **Comparador 1v1 Dossiê** | Duelo direto entre dois atletas da base Moneyball (ou cruzado via Ponte) com deltas explícitos `A − B` |
| 5 | **Shortlist de Posição (máx. 5)** | Comparação enxuta de até **5 alvos** da mesma posição para decisão final de contratação |
| 6 | **Pré-Contrato (`< 6m` vs. data do save)** | Monitoramento de contratos expirando em menos de 6 meses relativo à data-base real do save |
| 7 | **Projeção Financeira / Salário** | Impacto estimado de salários/encargos convertido via `SharedFinanceCodec` (`p/s`, `p/m`, `p/a`, `cur` dinâmico) |
| 8 | **Auditoria de Dados / Outliers** | Detecção de colunas ausentes (`null`), amostras curtas, winsorizações aplicadas (`+3`) e inconsistências de cabeçalho |
| 9 | **Configurações / Pesos** | Ajuste local controlado de pesos/parâmetros de visualização e persistência separada em `IndexedDB` (zero impacto em `[FM v6]`) |

---

## 2. Motor `[DEV IOA]` — Desenvolvimento de Jogadores
- **Origem:** `Desenvolvimento de Jogadores.xlsx` (importação *lazy* via `SheetJS`, armazenamento em `pe_hub_db_v1` → `dev_raw_datasets`).
- **Separação explícita de métricas:**
  - **`J`** — índice base de desenvolvimento (preservado inalterado).
  - **`IOA`** — índice de evolução/aproveitamento (preservado inalterado).
  - **`AB`** — potencial/capacidade ajustada por consistência.
  - **`AE`** — indicador complementar previsto no protocolo original; **ausente na aba `Planilha1` da planilha real**, portanto tratado como `null` / `'—'` sem interpolação.
- **Fórmulas sigmóide reais implementadas em `21-dev-engine-ioa.js` (invioláveis):**
  - Preservando **`J` e `IOA` inalterados**, `AB` é calculado sobre a projeção **`G`/`H` derivada de `C.P.`**, aplicando fator de consistência e termo de risco `I` (equivalente a `AA` no modelo JS; na planilha Excel real, `AB2` aponta por bug para `AA2` em vez de `I2`, gerando `0,03`):
    ```js
    const fatorCons = 0.97 + 0.03 * (Math.min(20, cons) / 20);
    const E = r3(clamp(0.4 + 0.6 * (0.65 * clamp(prof, 1, 20) / 20 + 0.2 * clamp(amb, 1, 15) / 15 + 0.15 * clamp(det, 1, 15) / 15), 0.25, 1));
    const F = r3(1 - Math.max(0, Math.min(20, probLes) - 5) / 15 * (age <= 19 ? 0.06 : age <= 25 ? 0.10 : age <= 30 ? 0.15 : 0.25));
    const ageDevMult = age <= 19 ? 1 : age <= 22 ? 0.93 : age <= 25 ? 0.8 : age <= 28 ? 0.6 : 0.25;
    const G = Math.round(Math.min(cp, Math.max(ca, ca + Math.max(0, cp - ca) * Math.min(0.99, (0.44 + 0.6 * E * F) * ageDevMult))));
    const H = Math.round(G * fatorCons);
    const AA = priceI !== null ? priceI : r3(clamp(Math.exp(-4.879 + 0.0735 * ca + 0.0079 * cp - 0.0988 * age), 0.25, 25));
    const ageMult = age <= 23 ? 1 : age <= 28 ? 0.9 : 0.75;
    const J = r2(Math.min(300, 0.85 * (300 / (1 + Math.exp(-(H - 164) / 9))) * (0.9 + 0.1 * Math.min(1, ca / 120)) * ageMult + 0.15 * AA));
    const K = r2(AA * (1.08 + 0.15 * (0.7 * (1 - E) + 0.2 * (1 - F) + 0.1 * (1 - Math.min(20, cons) / 20)) + (priceI === null ? 0.35 : 0)) + 0.2 + 0.002 * ca);
    const IOA = r2(J / Math.max(K, 0.1));
    const AB = r2(Math.min(300, 0.85 * (300 / (1 + Math.exp(-((cp * fatorCons) - 164) / 9))) * (0.9 + 0.1 * Math.min(1, ca / 120)) * ageMult + 0.15 * (priceI !== null ? priceI : 0)));
    ```
  - *(Nota: a especificação exata de cada constante e termo em `computeDevMetrics` de `public/js/21-dev-engine-ioa.js` é a fonte canônica de runtime, preservando `jExcel`, `ioaExcel` e `abExcel` lado a lado com o recálculo JS e seus diffs.)*
- **Tabela de Verificação Obrigatória (Golden Test — `William Sutton-Bangura`):**

| Atleta | `J` Esperado | `IOA` Esperado | `AB` Esperado | Tolerância |
|---|---:|---:|---:|---:|
| **William Sutton-Bangura** | **`61,24`** | **`100,39`** | **`101,88`** | `±0,01` |

> **Nota R6 (`2026-12-27`):** As fórmulas `[DEV IOA]` de `21-dev-engine-ioa.js` foram **auditadas externamente** sobre as **100 linhas válidas** da planilha real `Desenvolvimento de Jogadores.xlsx`, com **0 divergências** em `E / F / G / H / AA / J / K / IOA`, e `William Sutton-Bangura` reproduzindo **`J = 61,24`**, **`IOA = 100,39`** e **`AB = 101,88`** (vs. bug Excel `0,03`). Dentro do aplicativo, o selo permanece honestamente como **`PENDENTE DE FIXTURE REAL`** enquanto a planilha não estiver carregada em `IndexedDB` (`dev_raw_datasets`), e `checkGoldenTest` continua recusando fallback `abExcel`.

- **Tratamento de `null` / campos vazios (Lei #4):** colunas vazias, `"-"` ou não-numéricas retornam `null` / `'—'` explícito. **Zero fallback numérico inventado.**

---

## 3. Substituição Integral de Chart.js (9 Gráficos `FLU SCOUT` → SVG Puro Offline)
Nenhum gráfico usa Chart.js, D3 ou canvas externo. Todos os 9 gráficos originais são mapeados para primitivos SVG nativos do Planejador FM 2024:

| # | Gráfico Original (`Chart.js`) | Primitivo SVG no Hub Unificado | Status |
|---:|---|---|---|
| 1 | Radar de perfil / comparação 1v1 | `RadarHexSVG` (`solo` / `dual` / `teamOverlay`) | Existente (`05-telemetry-charts-core.js`) |
| 2 | Pizza / polar de percentis | `PercentilePizzaSVG` | Existente (`05-telemetry-charts-core.js`) |
| 3 | Barras horizontais divergentes / deltas | `BipolarSpectrumSVG` / `SimDivergingBarsSVG` | Existentes (`05` / `08`) |
| 4 | Dispersão / Fronteira Trifecta | `ParetoChart` v2 Morphing | Existente (`09-views-perf-modals.js`) |
| 5 | Distribuição por posição / cluster | `BeeswarmPositionSVG` | Existente (`09-views-perf-modals.js`) |
| 6 | Curva Idade × Retorno / Matriz de métricas | `AgingCurveSVG` / `HyperBarMatrix` | Existentes (`09` / `12`) |
| 7 | Waterfall de impacto salarial / financeiro | **`WaterfallBridgeSVG`** | **Implementado (`R5` · `25-hub-charts-svg.js`)** |
| 8 | Linha de trajetória / projeção `IOA`/`AB` | **`TrajectoryLineSVG`** | **Implementado (`R4` · `22-dev-charts-svg.js`)** |
| 9 | Donut de composição / share | **`RingDonutSVG`** | **Implementado (`R5` · `25-hub-charts-svg.js`)** |

### Contratos dos 3 Novos Primitivos SVG Planejados (R4–R5)
1. **`WaterfallBridgeSVG({ steps, cur, height, exportMeta })`**
   - *Entrada:* `steps: Array<{ key, label, delta, kind: 'base'|'inc'|'dec'|'total' }>`.
   - *Saída:* SVG acessível com barras conectadas da base ao total líquido, rótulos `pt-BR` via `SharedFinanceCodec`, tooltip via `chartTooltip` e zero valores `NaN`.
2. **`TrajectoryLineSVG({ series, xLabel, yDomain, refLines, exportMeta })`**
   - *Entrada:* `series: Array<{ id, label, color, points: Array<{ x, y, note? }> }>` (apenas pontos reais/snapshotted; pontos `null` criam quebra explícita de linha, nunca interpolam falso dado).
   - *Saída:* SVG responsivo com linhas nítidas, marcadores interativos, linhas de referência (`refLines`) e exportação PNG `2×`.
3. **`RingDonutSVG({ segments, centerValue, centerSub, size, exportMeta })`**
   - *Entrada:* `segments: Array<{ key, label, value, color }>` (valores `<= 0` excluídos; soma `0` exibe estado vazio explícito).
   - *Saída:* SVG de anel fino com legenda tabular, percentuais reais e cross-highlight via `hlController`.

### Regras Herdadas do `.ai-docs/07-protocolo-graficos-v7.md`
- **`safeSvgId`** (`React.useId()`) em todo `<defs>`.
- Envoltório **`ChartCard`** (cabeçalho + botão PNG `exportSvgCardToPng` `2×` HiDPI).
- Tooltip singleton **`chartTooltip`** e cross-highlight **`hlController`** (zero `setState` em `pointermove`).
- **Acessibilidade obrigatória:** `role="img"` e `aria-label` descritivo em todo `<svg>` de gráfico.
- **Orçamento de GPU:** zero `backdrop-filter` e zero `<feGaussianBlur>` por ponto dentro de `<svg>`, `tr`, `td` ou listas grandes.

---

## 4. Isolamento com `[FM v6]`
- Zero alteração em `public/js/04-engine-v6.js` e `07-engine-v66-dna.js`.
- Escalas distintas (`Idx Liga`/`Idx Pos`/`OVR`, `TOPSIS` e `J`/`IOA`/`AB`) sempre carregam **badge de motor** explícita quando exibidas lado a lado.
- Exportação `.xlsx` usa `FluScoutOfflineXlsx` (`public/js/26-offline-xlsx-export.js`, `18.689 B`, OOXML nativo offline — ZIP STORE + CRC-32 IEEE 802.3, zero CDN, zero SheetJS).
