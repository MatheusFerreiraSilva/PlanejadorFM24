# 10 — Protocolo Moneyball & Desenvolvimento (FLU SCOUT `7.5.1`)

> **STATUS: ESPECIFICAÇÃO TRAVADA (Rodada 1 / E0.1 — sem código novo implementado nesta rodada)**
>
> Este documento especifica a matemática, os contratos de dados e a substituição integral de Chart.js por **SVG puro offline** para os motores **`[MB TOPSIS]`** e **`[DEV IOA]`** do **FLU SCOUT `7.5.1`** *(nomenclatura oficial; nunca usar "Flow Scout")*.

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
  - **`AE`** — indicador complementar de projeção/monitoramento.
- **Fórmula travada de `AB` (inviolável):**
  - `AB` é a irmã-gêmea de `J` aplicada sobre **`C.P.` (coluna `R`)**, multiplicada pelo fator de consistência e com piso `+ 0.15 * AA`, preservando **`J` e `IOA` inalterados**:
    ```js
    const fatorCons = 0.97 + 0.03 * (Math.min(20, Cons) / 20);
    const AB = J_sobre_CP_col_R * fatorCons + 0.15 * AA;
    ```
- **Tabela de Verificação Obrigatória (Golden Test — bloqueante na R4):**

| Atleta | `J` Esperado | `AB` Esperado | Tolerância |
|---|---:|---:|---:|
| **Sutton-Bangura** | **`61,24`** | **`101,88`** | `±0,01` |

> **Nota R4 (`2026-12-27`):** `Desenvolvimento de Jogadores.xlsx` não está presente neste repositório/workspace. O Golden Test permanece com status honesto **`PENDENTE DE FIXTURE REAL`** em `DevEngine.checkGoldenTest` e na aba **Auditoria & Golden Test** até importação da planilha real.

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
| 7 | Waterfall de impacto salarial / financeiro | **`WaterfallBridgeSVG`** *(novo)* | Planejado (`R5`) |
| 8 | Linha de trajetória / projeção `IOA`/`AB` | **`TrajectoryLineSVG`** *(novo)* | **Implementado (`R4` · `22-dev-charts-svg.js`)** |
| 9 | Donut de composição / share | **`RingDonutSVG`** *(novo)* | Planejado (`R5`) |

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
- Exportação `.xlsx` usa `FluScoutOfflineXlsx` (`5.279 B`, OOXML nativo offline).
