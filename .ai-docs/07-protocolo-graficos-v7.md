# 07 — Protocolo Gráficos v7.0: Telemetry Studio

> **STATUS: v7.0 TELEMETRY STUDIO COMPLETO (Fases A [R8] + B [R9] IMPLEMENTADAS)**
>
> Este documento registra a especificação completa dos gráficos inteligentes das **Rodadas 8–9 (`v7.0`)**, construídos integralmente em **SVG puro offline** (zero biblioteca externa de gráficos). A **Rodada 8 (Fase A)** implementou o motor compartilhado, `<ChartTooltipPortal />`, paleta `deriveChartPalette`, `buildPosPercentileMaps`, `RadarHexSVG` v2, `PercentilePizzaSVG`, `BipolarSpectrumSVG`, `DottedArcGaugeSVG` e o **DNA Tático Flagship**. A **Rodada 9 (Fase B)** fechou todos os gráficos avançados, *cross-highlighting* imperativo, exportação `PNG 2× HiDPI` offline e integrações em `Início`, `Formação`, `Salários`, `Desempenho` e `Mercado`.

---

## 1. Paleta Inteligente (`deriveChartPalette()`) `[x] R8`
- **Elevação automática de luminância (`liftHexForObsidian`):** garante contraste mínimo **`>= 4.5:1`** sobre superfícies escuras obsidian (`#111319` / `#08090c`) sem mutar `d.clubTheme` nem incrementar `d._impRev`.
  - Exemplos de referência (Fluminense FC):
    - `#870A28` (Vinho escuro) → elevado automaticamente para luminância legível em dados.
    - `#00613C` (Verde escuro) → elevado automaticamente para luminância legível em dados.
- **Separação semântica fixa (`CHART_SEM`):** desempenho positivo (`#34d399`), informativo (`#60a5fa`), alerta (`#fbbf24`), crítico (`#fb7185`), N/D (`#64748b`).
- **Guardrail H2H (`CompareModal` / `teamOverlay`):** séries distintas fixas (`seriesA: #38bdf8`, `seriesB: #fbbf24`) e flag `clubPairDistinct` quando distância de matiz `< 60°` / euclidiana `< 95`.

---

## 2. Catálogo dos 12 Gráficos Inteligentes (SVG Puro Offline)

| # | Super-Aba / Local | Nome do Gráfico | Status | Dados Reais / Papel Analítico |
|---:|---|---|---|---|
| 1 | `Início` | **Dotted Concentric Arc Gauge** (`DottedArcGaugeSVG`) | `[x] R8` | 3 arcos pontilhados (220°, 32 segs): `% Teto Salarial` (halo `>100%`), `OVR Médio & XI` (tick `73`, reativo a `ageFilter`), `Estrangeiros X/limit` (`0 → Livre`). |
| 2 | `Início` | **LED Coverage Bars & Spark-Orb de Dispersão Salarial** (`SalaryOrbStripSVG`) | `[x] R9` | Ordenado do menor ao maior salário (zero eixo temporal fictício), com LEDs de cobertura setorial e alerta clicável `≤ 12m`. |
| 3 | `Desempenho` / `Formação` | **Mapa de Profundidade & Sucessão (Beeswarm por Setor)** (`BeeswarmPositionSVG`) | `[x] R9` | 7 raias por setor (`GOL..ATA`) determinísticas com IQR (`N >= 4`), escala proporcional a minutos e destaque de `0'`. |
| 4 | `Formação` / `Salários` | **Diverging Simulator Bars** (`SimDivergingBarsSVG`) | `[x] R9` | Acoplado à `.sim-bar` e `Orçamento & Caixa`: variação líquida de folha, `%` teto, caixa, vagas estrangeiras e `Idx Geral` com toggle `+ Compras`. |
| 5 | `Desempenho` | **Curva Idade × Retorno vs. Salário** (`AgingCurveSVG`) | `[x] R9` | 6 faixas etárias reais (`≤20..33+`), mediana e banda apenas entre faixas adjacentes `N >= 4` + selos `Sweet Spot` e `Risco Custo`. |
| 6 | `Desempenho` | **Hyper Bar Matrix** (`HyperBarMatrix`) | `[x] R9` | Tabela visual paginada (`25/50/100`) com 6 barras FIFA `45–99` (tick `73`, `'N/D'` em `GOL` fallback) e gap `%Folha − %Min` em `p.p.`. |
| 7 | `Salários` | **Muro de Vencimentos Contratuais** (`ContractWallSVG`) | `[x] R9` | Data-base dinâmica (`Ref.: MM/AAAA`), `Massa Salarial | Nº Atletas`, `Atual | Pós-Simulação`, total reconciliado e drill-down `"Planejar Saída"`. |
| 8 | `Desempenho` | **Fronteira Eficiente 2.0 (Pareto Morphing)** (`ParetoChart`) | `[x] R9` | Modos `Idx × Salário`, `Idx × Valor` (excluindo `valMid <= 0` + `"Sem valor: X"`), `Idade × Retorno`, `Linear/Log`, `+ Mercado`, 4 quadrantes e *pin* H2H. |
| 9 | `Desempenho` / Modais | **Espectro Bipolar de DNA Estatístico** (`BipolarSpectrumSVG`) | `[x] R8` | Eixos bipolares reais do FM 2024: `balance` (`[-24,+24]`), `serieA` (`[-28,+28]` vs. `73`) e `duel` (A × B sobreposto). |
| 10 | `Formação` (DNA Tático) | **Termômetro Z-Score / DNA Tático LED vs. Série A** (`TacticalDNAPanel`) | `[x] R8` | 2 colunas de 14+14 LEDs divergentes centrados em `73` + Mini-Teia `teamOverlay` + chips de setor + conselhos FM 24 com atalho ao Mercado. |
| 11 | `Mercado` | **Comparador Instantâneo de Upgrade** (`MarketUpgradeStrip`) | `[x] R9` | 4 *delta spark-bars* comparando alvo vs. melhor titular do setor (`Δ Idx Liga`, `Δ OVR`, `Δ Salário`, `Δ Idade`) + `+ Compras Planejadas`. |
| 12 | `PlayerModal` / `CompareModal` | **Teia Hexagonal v2 (`RadarHexSVG`) + Pizza Radial de Percentis (`PercentilePizzaSVG`)** | `[x] R8` | Teia unificada (`solo` / `dual` / `teamOverlay`, `axesDamped` floats, `[45,58,73,85,99]`) + Pizza de 6 pétalas por setor com percentil mid-rank (`1..99`) no hover. |

---

## 3. Gráficos Explicitamente Descartados
- **Mapa topográfico 3D** (baixa legibilidade analítica e alto custo de renderização).
- **Flor polar enganosa** (distorção visual de área em comparações proporcionais).
- **Numerais *dot-matrix* em tabelas** (prejudicam leitura rápida e tabular).

---

## 4. Interação, Cross-Highlighting & Orçamento de GPU
- **Spotlight `[x] R8`:** ao focar/passar mouse em um vértice/pétala/linha LED, atenua irmãos para opacidade `0.40–0.48`.
- **Cross-highlighting global & export PNG `[x] R9`:** `hlController` (controlador imperativo `rAF` via `.hl-scope[data-hl-active="1"]` e `.is-hl`, limpo por `Esc` e troca de rota/modal) destaca pares correspondentes na mesma vista; `exportSvgCardToPng` gera `PNG 2× HiDPI` offline com fundo `#0e1017` e faixa de tema do clube.
- **Tooltip único `[x] R8`:** `<ChartTooltipPortal />` singleton em Liquid Glass via `ReactDOM.createPortal`, posicionado via `chartTooltip` + `requestAnimationFrame` + `translate3d` (**zero `setState` em `pointermove`**, clamping automático de bordas e limpeza em troca de rota/modal/scroll/Esc).
- **IDs únicos em `<defs>` `[x] R8`:** `safeSvgId()` via `React.useId()` garante zero colisão de gradientes entre múltiplos SVGs simultâneos na página.
- **Morphing `[x] R8 / R9`:** transições CSS respeitam `prefers-reduced-motion`.
- **Orçamento de GPU (obrigatório) `[x] R8`:** zero `<feGaussianBlur>` por ponto e zero `backdrop-filter` dentro de `<svg>`, `tr`, `td` ou `.slot-card`.

---

## 5. Lei de Honestidade Estatística nos Gráficos `[x] R8`
- **Zero série temporal fictícia:** nunca inventar evolução mensal/semanal inexistente no HTML do FM; usar apenas eixos reais (**Idade**, **Ano de Contrato**, **Rank / Percentil**).
- **Selo de fonte explícito em percentis (`buildPosPercentileMaps`):**
  - `vs. Liga (N=XX)` ou `vs. Elenco (N=XX)` com cálculo mid-rank (`1..99`) sobre atletas com minutos (`>= thr` quando `>= 8`, senão elegíveis `> 0'`).
  - `Amostra pequena (N=XX)` quando `N < 8`.
- **Valores `null` / `0'`:** nunca plotar como `0` ou `50` ou `73` silencioso; exibir rótulo `'N/D'`, vértice tracejado/vazio, faixa interna na Pizza e badge de `0' — amostra nula` (`zeroMinsWarn`).

