# 07 — Protocolo Gráficos v7.0: Telemetry Studio

> **STATUS: FASE A IMPLEMENTADA (R8 — `v7.0`) — FASE B PENDENTE (R9)**
>
> Este documento registra a especificação completa dos gráficos inteligentes das **Rodadas 8–9 (`v7.0`)**, construídos integralmente em **SVG puro offline** (zero biblioteca externa de gráficos). A **Rodada 8 (Fase A)** implementou o motor compartilhado, `<ChartTooltipPortal />`, paleta `deriveChartPalette`, `buildPosPercentileMaps`, `RadarHexSVG` v2, `PercentilePizzaSVG`, `BipolarSpectrumSVG`, `DottedArcGaugeSVG` e o **DNA Tático Flagship**. Os itens marcados como `[ ] R9` permanecem reservados para a **Rodada 9 (Fase B)**.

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
| 2 | `Início` | **LED Coverage Bars & Spark-Orb de Dispersão Salarial** | `[ ] R9` | Ordenado do menor ao maior salário (zero eixo temporal fictício). |
| 3 | `Formação` | **Mapa de Profundidade & Sucessão (Multi-Row Strip / Beeswarm)** | `[ ] R9` | Linhas por setor com eixo de **Idade** (faixa de auge `24–29` destacada), `Idx Geral` ou `OVR`; tamanho do ponto = minutos. |
| 4 | `Formação` | **Diverging Simulator Bars** | `[ ] R9` | Acoplado à `.sim-bar`: impacto positivo/negativo em folha, verba e vagas estrangeiras ao marcar/desmarcar saídas e empréstimos. |
| 5 | `Salários` | **Curva Idade × Retorno vs. Salário** | `[ ] R9` | Histograma luminoso + spline divergente sobre **idade real** do plantel (nunca série temporal inventada). |
| 6 | `Salários` | **Hyper Bar Matrix** | `[ ] R9` | Pares LED `% Folha` vs. `% Minutos` ou `% Valor Índice`, exibindo gap exato em pontos percentuais (`p.p.`). |
| 7 | `Salários` | **Muro de Vencimentos Contratuais** | `[ ] R9` | Eixo `baseYear → baseYear + 5`: folha liberada por ano + *dot-strip* de jogadores com contrato expirando. |
| 8 | `Desempenho` | **Fronteira Eficiente 2.0 (Pareto Morphing)** | `[ ] R9` | Overlay de mercado (`marketPool`), 4 quadrantes rotulados, escala logarítmica opcional e *pin H2H*. |
| 9 | `Desempenho` / Modais | **Espectro Bipolar de DNA Estatístico** (`BipolarSpectrumSVG`) | `[x] R8` | Eixos bipolares reais do FM 2024: `balance` (`[-24,+24]`), `serieA` (`[-28,+28]` vs. `73`) e `duel` (A × B sobreposto). |
| 10 | `Formação` (DNA Tático) | **Termômetro Z-Score / DNA Tático LED vs. Série A** (`TacticalDNAPanel`) | `[x] R8` | 2 colunas de 14+14 LEDs divergentes centrados em `73` + Mini-Teia `teamOverlay` + chips de setor + conselhos FM 24 com atalho ao Mercado. |
| 11 | `Mercado` | **Comparador Instantâneo de Upgrade** | `[ ] R9` | 4 *delta spark-bars* comparando alvo vs. melhor titular do setor: `Δ Idx Liga`, `Δ OVR`, `Δ Salário`, `Δ Idade`. |
| 12 | `PlayerModal` / `CompareModal` | **Teia Hexagonal v2 (`RadarHexSVG`) + Pizza Radial de Percentis (`PercentilePizzaSVG`)** | `[x] R8` | Teia unificada (`solo` / `dual` / `teamOverlay`, `axesDamped` floats, `[45,58,73,85,99]`) + Pizza de 6 pétalas por setor com percentil mid-rank (`1..99`) no hover. |

---

## 3. Gráficos Explicitamente Descartados
- **Mapa topográfico 3D** (baixa legibilidade analítica e alto custo de renderização).
- **Flor polar enganosa** (distorção visual de área em comparações proporcionais).
- **Numerais *dot-matrix* em tabelas** (prejudicam leitura rápida e tabular).

---

## 4. Interação, Cross-Highlighting & Orçamento de GPU
- **Spotlight `[x] R8`:** ao focar/passar mouse em um vértice/pétala/linha LED, atenua irmãos para opacidade `0.40–0.48`.
- **Cross-highlighting global & export PNG `[ ] R9`:** seleção de setor/jogador/faixa em um gráfico destaca instantaneamente o par correspondente nos demais gráficos da mesma super-aba.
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

