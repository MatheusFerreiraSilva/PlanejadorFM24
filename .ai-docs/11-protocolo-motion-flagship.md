# 11 — Protocolo Motion Flagship (Vigente R1 vs. Meta Futura)

> **STATUS: ATIVO EM PRODUÇÃO (Rodada 6 / Etapa E4B concluída)**
>
> Este documento unifica `.ai-docs/03`, `.ai-docs/06` e `.ai-docs/08`, registrando os **tokens Motion Flagship** aplicados literalmente em `public/styles/obsidian-v2.css`, `public/styles/moneyball.css`, `public/styles/dev-ioa.css` e `public/js/02-theme-nav-icons.js`.

---

## 1. Tabela de Tokens: Baseline R1 vs. Motion Flagship Ativo (R6 / E4B)
| Token / Comportamento | Baseline R1 (`obsidian-v2.css`) | Ativo na R6 / E4B (`obsidian-v2.css`) |
|---|---|---|
| Curva de entrada (`--ease-silky`) | `cubic-bezier(.16, 1, .3, 1)` | `cubic-bezier(.16, 1, .3, 1)` (preservada) |
| Curva de saída (`--ease-exit`) | `cubic-bezier(.4, 0, 1, 1)` | `cubic-bezier(.4, 0, 1, 1)` (preservada) |
| Saída de rota (`--dur-route-out`) | `280ms` | **`280ms`** (saída rápida e nítida) |
| Entrada de rota (`--dur-route-in`) | `680ms` | **`860ms`** (entrada cinematográfica assimétrica) |
| Entrada de modal (`--dur-modal-in`) | `440ms` | **`480ms`** |
| Saída de modal (`--dur-modal-out`) | `300ms` | **`280ms`** |
| Hover (`--dur-hover`) | `340ms` | **`300ms`** |
| Sidebar retrátil (`--dur-sidebar`) | `440ms` | **`420ms`** |
| Troca de tema (`--dur-theme`) | `680ms` | **`680ms`** |
| Stagger de blocos irmãos | `.stagger-1..2` (`0/80ms`) | **`.stagger-1..6`** (`45ms` passo: `0/45/90/135/180/225ms`, máx. 6 itens) |

---

## 2. Zero-Blur Guard & Propriedades Permitidas
- **Propriedades permitidas em animações:** exclusivamente **`transform`**, **`opacity`** e **`clip-path`**.
- **Proibido (Zero-Blur Guard):**
  - Nunca animar `filter: blur(...)` nem recalcular `backdrop-filter` em loops de scroll, resize ou arraste.
  - No **`Campo Tático`** sob `.is-interacting`, toda transição e `backdrop-filter` / `blur` dinâmico ficam suspensos para manter drag & drop e traço vetorial responsivos.
  - Nunca aplicar `backdrop-filter` em `<svg>`, `tr`, `td`, `tbody`, `.slot-card`, `.hbm-tbl` ou listas densas (`> 20` linhas).

---

## 3. Acessibilidade: `@media (prefers-reduced-motion: reduce)`
Quando o usuário ativa movimento reduzido, as durações colapsam para **`0ms–120ms`** preservando feedback funcional imediato (sem saltos invisíveis nem bloqueio de clique):

| Token CSS | Redução Real Vigente (`obsidian-v2.css`) |
|---|---|
| `--dur-route-out` | `0ms` |
| `--dur-route-in` | `120ms` |
| `--dur-modal-in` | `120ms` |
| `--dur-modal-out` | `0ms` |
| `--dur-hover` | `1ms` |
| `--dur-sidebar` | `1ms` |
| `--dur-theme` | `1ms` |

---

## 4. Orçamento de Frames & GPU
- **Alvo:** **`60 fps`** estáveis em desktop e mobile.
- **`will-change`:** **nunca** deixar `will-change` permanente em listas grandes (**`> 20` nós**). Aplicar apenas pontualmente durante a transição ativa e remover ao concluir.
- **Zero `setState` em `pointermove`:** `chartTooltip`, `hlController`, sheen `--mx/--my` e `.fifa-card-3d` tilt `±3°` operam exclusivamente via `requestAnimationFrame` + variáveis CSS / DOM imperativo.

---

## 5. Orquestração `useDeferredRoute` + `usePresence`
Localizados em `public/js/02-theme-nav-icons.js`:
- **Unmount seguro:** `usePresence(open, durationMs = 280)` mantém overlays/modais/drawers montados com `.is-closing` durante a animação de saída antes da desmontagem; `CommandPalette` alinhado a `280ms`; `PlayerModal` preserva o último atleta em `lastRef` e executa hooks incondicionalmente.
- **Cancelamento de timers e `rAF`:** tanto `useDeferredRoute` (`280ms` out / `880ms` in) quanto `usePresence` retornam funções de cleanup que executam `clearTimeout` e `cancelAnimationFrame` em mudanças rápidas de aba ou desmontagem, evitando estados presos em `.is-exiting` ou vazamento de memória.
- **Bloqueio de flash branco:** o fundo Obsidian (`#08090c` + `.obsidian-backdrop`) permanece sempre montado abaixo de `.route-stage`; a troca de `shown` ocorre apenas após a conclusão de `exiting`, seguida de double-`rAF` (com guarda `48ms`) antes de aplicar `entering`.
- **Modais dos módulos `FLU SCOUT`:** `.mb-modal-bg`/`.mb-modal` (`moneyball.css`) e `.dev-modal-bg`/`.dev-modal` (`dev-ioa.css`) usam animações exclusivamente em `opacity` e `transform` (zero `backdrop-filter`, zero `blur`).
