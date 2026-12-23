# 11 — Protocolo Motion Flagship (Vigente vs. Alvo R2+)

> **STATUS: REFERÊNCIA CANÔNICA DE MOTION (Rodada 1 / Etapa E0.1)**
>
> Este documento elimina as divergências anteriores entre `.ai-docs/03`, `.ai-docs/06` e `.ai-docs/08`, separando claramente:
> 1. Os **tokens vigentes hoje** em `public/styles/obsidian-v2.css` (imutáveis na E0.1).
> 2. A **evolução alvo Flagship** prevista para as próximas rodadas (R2+).

---

## 1. Tokens Vigentes Hoje (`public/styles/obsidian-v2.css`)
Extraídos literalmente do CSS real em execução:

| Token CSS | Valor Vigente | Modo `prefers-reduced-motion: reduce` |
|---|---|---|
| `--ease-silky` | `cubic-bezier(.16, 1, .3, 1)` | — |
| `--ease-exit` | `cubic-bezier(.4, 0, 1, 1)` | — |
| `--dur-route-out` | `280ms` | `0ms` |
| `--dur-route-in` | `680ms` | `120ms` |
| `--dur-modal-in` | `440ms` | `120ms` |
| `--dur-modal-out` | `300ms` | `0ms` |
| `--dur-hover` | `340ms` | `1ms` |
| `--dur-sidebar` | `440ms` | `1ms` |
| `--dur-theme` | `680ms` | `1ms` |

---

## 2. Evolução Alvo — Motion Flagship (R2+, NÃO aplicada na E0.1)
Quando o ciclo de **Motion Flagship** for executado em rodada dedicada futura:
- **Ritmo assimétrico:** saídas sempre mais rápidas e nítidas que entradas.
- **Faixas alvo para cenas flagship:**
  - Saída de rota/cena: **`280–320ms`** (`--ease-exit`).
  - Entrada de rota/cena flagship: **`820–960ms`** (`--ease-silky`), preservando cliques rápidos sem travar `.is-exiting`.
  - Modais/drawers: entrada fluida (`440ms–520ms`) e saída ágil (`260ms–300ms`).
- **Stagger controlado:** intervalos curtos (`45–65ms`) com teto de atraso total (`<= 390ms`) para nunca atrasar a leitura de dados.

---

## 3. Regras Invioláveis (Zero-Blur Guard & Acessibilidade)
1. **Propriedades permitidas em animação:** exclusivamente `transform`, `opacity` e `clip-path`.
2. **Zero-blur guard:** é **proibido** animar `filter: blur()` ou `backdrop-filter` em loop contínuo de scroll, hover repetitivo ou arraste.
3. **Campo Tático (`is-interacting`):** durante arraste de pinos ou desenho vetorial, transições e `backdrop-filter` / `blur` dinâmicos permanecem suspensos.
4. **Zero `setState` em `pointermove`:** interações de alta frequência (`chartTooltip`, `hlController`, sheen `--mx/--my`, `.fifa-card-3d` tilt `±3°`) operam exclusivamente via `requestAnimationFrame` + variáveis CSS / DOM imperativo.
5. **Acessibilidade obrigatória:** toda nova animação deve respeitar `@media (prefers-reduced-motion: reduce)`, garantindo zero deslocamento abrupto e encerramento instantâneo (`0ms–120ms`).
6. **Superfícies proibidas para Liquid Glass:** nunca aplicar `backdrop-filter` em `<svg>`, `tr`, `td`, `tbody`, `.slot-card`, `.hbm-tbl` ou listas densas de centenas/milhares de atletas.

---

## 4. Primitivos de Coreografia Existentes (Preservar)
- `useDeferredRoute(route)` (`public/js/02-theme-nav-icons.js`) — transição em 2 fases (`exiting` → double-`rAF`/guard → `entering` → `idle`).
- `usePresence(open, durationMs)` (`public/js/02-theme-nav-icons.js`) — saída controlada com `.is-closing` antes da desmontagem.
- `chartTooltip` & `<ChartTooltipPortal />` (`public/js/05-telemetry-charts-core.js`) — singleton portal via `rAF` + `translate3d`.
- `hlController` (`public/js/05-telemetry-charts-core.js`) — cross-highlighting imperativo via `.hl-scope[data-hl-active="1"]` e `.is-hl`.
- `.fifa-card-3d` (`public/js/09-views-perf-modals.js`) — tilt especular `±3°` via `rAF` + `(hover: hover)`.
