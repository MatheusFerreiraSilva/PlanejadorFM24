# 07 — Protocolo Gráficos v7.0: Telemetry Studio

> **STATUS: ESPECIFICAÇÃO CONGELADA — NÃO IMPLEMENTAR ANTES DAS RODADAS 8–9**
>
> Este documento registra a especificação completa dos gráficos inteligentes das **Rodadas 8–9 (`v7.0`)**. Nenhum gráfico novo deve ser implementado durante as Rodadas 4, 5, 6 ou 7. Tudo deve ser construído em **SVG puro offline** (zero biblioteca externa de gráficos).

---

## 1. Paleta Inteligente (`deriveChartPalette()`)
- **Elevação automática de luminância (HSL/OKLCH):** garante contraste mínimo **`>= 4.5:1`** sobre fundo escuro obsidian (`#08090c`).
  - Exemplos de referência (Fluminense FC):
    - `#870A28` (Vinho escuro) → `#ff4f79` (Vinho luminoso para dados).
    - `#00613C` (Verde escuro) → `#2ee59d` (Verde luminoso para dados).
- **Separação semântica fixa:** desempenho positivo (`#34d399`) vs. negativo/alerta (`#fb7185` / `#fb923c`).
- **Guardrail H2H (`CompareModal`):** quando a distância de matiz entre Jogador A e Jogador B for `< 60°`, força automaticamente um par complementar de alta distinção visual.

---

## 2. Catálogo dos 12 Gráficos Inteligentes (SVG Puro Offline)

| # | Super-Aba / Local | Nome do Gráfico | Dados Reais / Papel Analítico |
|---:|---|---|---|
| 1 | `Início` | **Dotted Concentric Arc Gauge** | 3 anéis concêntricos pontilhados: `% Teto Salarial`, `Idx Geral médio`, `Estrangeiros X/limit`. |
| 2 | `Início` | **LED Coverage Bars & Spark-Orb de Dispersão Salarial** | Ordenado do menor ao maior salário (zero eixo temporal fictício). |
| 3 | `Formação` | **Mapa de Profundidade & Sucessão (Multi-Row Strip / Beeswarm)** | Linhas por setor com eixo de **Idade** (faixa de auge `24–29` destacada), `Idx Geral` ou `OVR`; tamanho do ponto = minutos. |
| 4 | `Formação` | **Diverging Simulator Bars** | Acoplado à `.sim-bar`: impacto positivo/negativo em folha, verba e vagas estrangeiras ao marcar/desmarcar saídas e empréstimos. |
| 5 | `Salários` | **Curva Idade × Retorno vs. Salário** | Histograma luminoso + spline divergente sobre **idade real** do plantel (nunca série temporal inventada). |
| 6 | `Salários` | **Hyper Bar Matrix** | Pares LED `% Folha` vs. `% Minutos` ou `% Valor Índice`, exibindo gap exato em pontos percentuais (`p.p.`). |
| 7 | `Salários` | **Muro de Vencimentos Contratuais** | Eixo `baseYear → baseYear + 5`: folha liberada por ano + *dot-strip* de jogadores com contrato expirando. |
| 8 | `Desempenho` | **Fronteira Eficiente 2.0 (Pareto Morphing)** | Overlay de mercado (`marketPool`), 4 quadrantes rotulados, escala logarítmica opcional e *pin H2H*. |
| 9 | `Desempenho` | **Espectro Bipolar de DNA Estatístico (Trait Spine Chart)** | 6 eixos bipolares reais do FM 2024 com *glow ribbon*; suporta 2 atletas sobrepostos. |
| 10 | `Desempenho` | **Termômetro Z-Score vs. Série A** | Barras divergentes centradas em zero (`μ_Série_A`) por clube, setor ou jogador. |
| 11 | `Mercado` | **Comparador Instantâneo de Upgrade** | 4 *delta spark-bars* comparando alvo vs. melhor titular do setor: `Δ Idx Liga`, `Δ OVR`, `Δ Salário`, `Δ Idade`. |
| 12 | `PlayerModal` / `CompareModal` | **Teia Hexagonal v2 + Pizza Radial de Percentis (Coxcomb/Nightingale)** | Teia com modo `Nítida ↔ Suave` (A/B) + Pizza de 8–10 pétalas dinâmicas por setor com ranking exato no hover. |

---

## 3. Gráficos Explicitamente Descartados
- **Mapa topográfico 3D** (baixa legibilidade analítica e alto custo de renderização).
- **Flor polar enganosa** (distorção visual de área em comparações proporcionais).
- **Numerais *dot-matrix* em tabelas** (prejudicam leitura rápida e tabular).

---

## 4. Interação, Cross-Highlighting & Orçamento de GPU
- **Spotlight:** ao focar/passar mouse em um elemento, aplica `brightness(1.22)` no ativo e atenua irmãos para opacidade `0.35–0.45`.
- **Cross-highlighting:** seleção de setor/jogador/faixa em um gráfico destaca instantaneamente o par correspondente nos demais gráficos da mesma super-aba.
- **Tooltip único:** componente `<ChartTooltip>` em Liquid Glass, reaproveitado por todos os 12 gráficos.
- **Morphing:** transições suaves de **`480–720ms`** ao trocar métrica, filtro ou escala (respeitando `prefers-reduced-motion`).
- **Orçamento de GPU (obrigatório):** **PROIBIDO** aplicar `<feGaussianBlur>` individualmente em cada um dos 337 pontos. Usar gradientes radiais/lineares reutilizáveis definidos uma única vez em `<defs>`.

---

## 5. Lei de Honestidade Estatística nos Gráficos
- **Zero série temporal fictícia:** nunca inventar evolução mensal/semanal inexistente no HTML do FM; usar apenas eixos reais (**Idade**, **Ano de Contrato**, **Rank / Percentil**).
- **Selo de fonte explícito em percentis:**
  - `Percentil real · Série A (N=XX)` quando `leagueDist` tiver amostra multi-clube `n >= 15`.
  - `Vs. Elenco (N=XX)` quando a amostra for clube único ou `n < 15`.
- **Valores `null` / ausentes:** nunca plotar como `0` silencioso; exibir lacuna explícita, anel interno marcado ou mensagem `sem dado`.
