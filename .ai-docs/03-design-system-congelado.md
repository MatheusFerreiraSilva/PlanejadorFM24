# 03 — Design System `v2 — Obsidian Club OS` *(histórico `v5` preservado abaixo)*

> **STATUS ATUAL (Rodada 9 — `v7.0` Telemetry Studio COMPLETO):** O design system ativo é o **`v2 — Obsidian Club OS`** com **Depth, Motion, Tactical DNA (`v6.6`)** e **Telemetry Studio (`v7.0` Fases A + B completas)** (ver `.ai-docs/06-protocolo-design-v2.md`, `.ai-docs/07-protocolo-graficos-v7.md`, `.ai-docs/08-protocolo-depth-motion-dna-v66.md` e `Lei #1 v2`). O arquivo mantém este nome por estabilidade de referência histórica.

## Tokens Ativos `v2 — Obsidian Club OS` (`public/styles/obsidian-v2.css`)
```css
:root{
  --bg-0:#08090c;--surf-1:#111319;--surf-2:#161922;--surf-3:#1d212c;
  --tx:#f1f5f9;--tx2:#9aa4b2;--tx3:#6b7485;
  --ln:rgba(255,255,255,0.085);--ln-hi:rgba(255,255,255,0.16);
  --font-sans:'Plus Jakarta Sans',system-ui,-apple-system,Segoe UI,Arial,sans-serif;
  --font-display:'Space Grotesk','Plus Jakarta Sans',system-ui,sans-serif;
  /* Dinâmicos 30-10 via deriveClubTokens(d.clubTheme) */
  --club-1:#3b4254;--club-2:#64748b;--club-3:#ffffff;
  /* Semânticos ISOLADOS (nunca derivados do clube) */
  --sem-ok:#34d399;--sem-warn:#fbbf24;--sem-bad:#fb7185;--sem-info:#60a5fa;--strat:#a78bfa;
  --ease-silky:cubic-bezier(.16,1,.3,1);--ease-exit:cubic-bezier(.4,0,1,1);
  --dur-route-out:280ms;--dur-route-in:680ms;--dur-modal-in:440ms;--dur-modal-out:300ms;
  --dur-hover:340ms;--dur-sidebar:440ms;--dur-theme:680ms;
}
```
> *Metas futuras de evolução (Motion Flagship R2+) e tabela `prefers-reduced-motion` estão isoladas em `.ai-docs/11-protocolo-motion-flagship.md`.*

- **Classes `v2` / `v6.6` / `v7.0`:** `.obsidian-backdrop`, `.obsidian-grain` (`opacity: 0.025`), `.elev-0`, `.elev-1`, `.elev-2`, `.liquid-glass`, `.liquid-glass-pill`, `.lg-refractive`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.os-shell`, `.os-sidebar`, `.os-topbar`, `.os-subtabs`, `.os-dock`, `.club-badge-btn`, `.color-popover`, `.tactics-stage`, `.tactics-dock`, `.route-stage` (`is-exiting` / `is-entering`), `.is-closing`, `.fifa-card-wrap`, `.fifa-card-3d`, `.exec-hero-grid`, `.exec-body-grid`, `.hero-card`, `.alert-item`, `.depth-list`, `.depth-row`, `.depth-grid`, `.slot-card`, `.slot-ghost`, `.hole-strip`, `.hole-card`, `.cmd-modal`, `.cmd-results`, `.cmd-item`, `.kpi-grid`, `.kpi-tile`, `.cfg-sec`, `.rank-tbl`, `.chart-tooltip`, `.chart-tt-*`, `.chart-card*`, `.chart-export-btn`, `.chart-svg-frame`, `.hl-scope`, `.pareto-dot`, `.hbm-wrap`, `.hbm-tbl`, `.hbm-bar-box`, `.hbm-bar-fill`, `.hbm-tick73`, `.cwall-drill`, `.mkt-upg-bar`, `.mkt-upg-cell`, `.hero-gauge-row`, `.hero-gauge-box`, `.modal-charts-grid`, `.modal-chart-tabs`, `.modal-chart-pane`, `.bipolar-*`, `.dna-flagship-grid`, `.dna-sector-rail`, `.dna-sec-chip`, `.led-*`, `.advice-*`.
- **Proibições absolutas:** zero `backdrop-filter` / `filter: url(#lg-refract)` em `<svg>`, `tr`, `td`, `tbody`, `.slot-card`, `.hbm-tbl`, listas de 337 atletas ou palco interativo do `Campo Tático` (`.chart-tooltip` em portal usa `backdrop-filter` apenas no flutuante único); zero `feTurbulence` em refração de vidro; zero `setState` em `mousemove`/`pointermove`; zero emojis na UI.

---

## Histórico — Bloco `:root` Literal da `v5` (substituído na R6)
```css
:root{
  --bg:#0b0f0b;--pn:#151a15;--pn2:#101510;--tx:#f2f2f2;--tx2:#b9c4b9;--ln:#2c332c;--p:#d0d0d0;--hd:#1b2a1b;
  --accent:#ffe600;--ok:#4ade80;--warn:#fbbf24;--bad:#f87171;--info:#60a5fa;
  box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)
}
```

## Tipografia e Layout
- **Fonte global:** `12.5px/1.35 system-ui,-apple-system,Segoe UI,Arial,sans-serif` (em `body`, `padding-bottom:46px` para compensar `.tabs` fixa).
- **Números tabulares:** classe `.tnum` (`font-variant-numeric: tabular-nums`), aplicada em valores financeiros, minutos, índices e salários.
- **Monoespaçada de fórmulas:** `.formula-box` usa `ui-monospace,SFMono-Regular,Menlo,monospace` (`12px`).
- **Grid Bento:** `.wrap` (`max-width:1920px; padding:16px; gap:20px`), `.bento-12` (`grid-template-columns:repeat(12,minmax(0,1fr)); gap:20px`).
- **Grid Principal:** `.grid-main` (`grid-template-columns:minmax(0,2.4fr) minmax(380px,1fr); gap:20px`).
- **Breakpoint único:** `@media(max-width:1280px)` colapsa `.col-7`, `.col-6`, `.col-5`, `.col-4` para `grid-column:span 12` e `.grid-main` para `1fr`.

## Inventário Completo de Classes Protegidas

### Estrutura Geral e Cabeçalho
| Classe | Papel |
|---|---|
| `.top` | Barra superior fixa de ações, plano, clube e temporada |
| `.club` | Input principal do nome do clube (`22px`, peso `800`) |
| `.season` | Input da temporada (`18px`, largura `62px`) |
| `.top-actions` | Agrupamento à direita (`Regras do Save`, `Como o Índice Funciona`, `Cores`) |
| `.wrap` | Contêiner central (`max-width:1920px`) |
| `.bento-12` | Grid de 12 colunas dos blocos de visão geral e movimentação |
| `.col-12`, `.col-7`, `.col-6`, `.col-5`, `.col-4` | Spans responsivos do grid Bento |
| `.card`, `.card-hd`, `.card-title` | Cartão padrão (`--pn`), cabeçalho com borda inferior e título |
| `.kpi-val`, `.kpi-sub` | Valor de destaque (`26px`, `--accent`) e legenda secundária (`--tx2`) |
| `.pbar` | Barra de progresso (`8px`, fundo `#0b0f0b`, filho `>div` animado) |
| `.grid-main` | Workspace principal (elenco/Pareto à esquerda, scouting/dados/finanças à direita) |

### Tabelas de Elenco, Finanças e Ações
| Classe | Papel |
|---|---|
| `.sec` | Seção com cabeçalho `h3` editável (`--hd`) e corpo rolável `.b` |
| `.pos` | Célula de posição (`110px`) colorida por categoria |
| `.sl` | Slot de jogador no elenco (`min-width:205px`, drop zone `imp:`) |
| `.cl` | Botão compacto de limpar jogador no slot |
| `.sh` | Cabeçalho de tabela ordenável (`.imp`) |
| `.dot` | Botão circular para ciclar a cor do jogador no slot |
| `.fk` | Checkbox de estrangeiro no slot |
| `.act` | Coluna de ações (`↑`, `↓`, `×`/`🧽`) |
| `.tn`, `.cr` | Fundos de tabela areia (`#c9bfa0`) e creme (`#fff2cc`) para compras/vendas |
| `.fin` | Tabela de resumo financeiro (`.l` rótulo verde `#9bc78a`, `.v` valor) |
| `.red`, `.grn` | Destaques de saldo negativo (`#991b1b`/`#b91c1c`) e positivo (`#166534`) |
| `.add`, `.pad` | Margem padrão de botões `+ linha` e padding interno `8px` |
| `.sw` | Botão de troca (`🔁`) entre slots (`.sw.on` ativo em laranja `#f59e0b`) |
| `.hint` | Banner fixo inferior orientando troca/inserção de jogador |

### Escudo, Controles, Táticas e Abas
| Classe | Papel |
|---|---|
| `.crest`, `.cid`, `.cbox`, `.cmsg` | Painel de escudo com input de Club ID, caixa radial e mensagem de fallback |
| `.tools`, `.tb` | Barra de ferramentas de desenho/táticas (`.tb.on` em `#f59e0b`) |
| `.fc` | Coluna estreita de rosto (`34px`) |
| `.imp` | Célula clara (`#dce0e6`, texto `#000`) da lista importada |
| `.seg` | Controle segmentado (`button.on` azul `#1d6fe0`) |
| `.kitbar` | Barra de opções do `Campo Tático` e do `Mini` |
| `.bl` | Linha de edição de bolinha no painel `Bolinhas` |
| `.tabs`, `.tab` | Barra fixa de abas no rodapé (`.tab.on` fundo `#fff`, texto `#000`) |
| `.pnl` | Painel retrátil (`Regras do Save` e `Cores`) |
| `.nt` | Nota compacta/legenda (`.cp` aplica densidade reduzida ao lado do campo) |
| `.cp` | Contêiner compacto dos painéis `Bolinhas` e `Desenho` |
| `.pk`, `.pkd` | Seletor circular de tema de gramado (`.pkd.on` com anel duplo) |

### Badges, Carta FIFA e Status
| Classe | Cores | Papel |
|---|---|---|
| `.bdg` | Base (`10.5px`, peso `700`) | Badge inline genérica |
| `.bdg-est` | `#1e3a8a` / `#dbeafe` | Estrangeiro |
| `.bdg-les` | `#7f1d1d` / `#fee2e2` | Lesionado |
| `.bdg-ctr` | `#991b1b` / `#fef2f2` | Contrato crítico / vencendo |
| `.bdg-wrn` | `#78350f` / `#fef3c7` | Alerta (ex.: contrato no próximo ano) |
| `.bdg-ng` | `#4c1d95` / `#ede9fe` | Newgen |
| `.bdg-ln` | `#115e59` / `#ccfbf1` | Emprestado |
| `.bdg-sc`, `.bdg-sc-hi`, `.bdg-sc-lo` | Verde / Verde intenso / Cinza | Score / `Idx Pos` |
| `.bdg-lowmin` | `#451a03` / `#fde68a` | Amostra curta (`mins < M_ref`) |
| `.bdg-pilar` | Gradiente `#065f46→#15803d` / `#fef08a` | Tier `Pilar` |
| `.bdg-tit` | `#14532d` / `#bbf7d0` | Tier `Titular / Rotação` |
| `.bdg-obs` | `#78350f` / `#fde68a` | Tier `Observação` |
| `.bdg-neg` | `#7f1d1d` / `#fecaca` | Tier `Negociável` |
| `.fifa-card` | Gradiente escuro + borda `#eab30888` | Cabeçalho da carta modal do atleta |
| `.fifa-ovr` | Gradiente dourado padrão | Emblema de OVR |
| `.fifa-ovr-elite` | Gradiente `#38bdf8→#1d4ed8` | `OVR >= 88` |
| `.fifa-ovr-gold` | Gradiente `#fde047→#ca8a04` | `OVR 75–87` |
| `.fifa-ovr-silv` | Gradiente `#e2e8f0→#94a3b8` | `OVR 65–74` |
| `.fifa-ovr-brz` | Gradiente `#fdba74→#b45309` | `OVR < 65` |
| `.vbtn` | Botão micro (`9px`) | Atalhos `Mín` / `Méd` / `Máx` |

### Modais, Drawer, Filtros e Estados
| Classe | Papel |
|---|---|
| `.modal-bg`, `.modal` | Backdrop e janela modal (`PlayerModal`, `CompareModal`) |
| `.drawer-bg`, `.drawer` | Slide-over direito (`MethodologyDrawer`, `min(540px,95vw)`) |
| `.formula-box` | Caixa de fórmula com borda esquerda `--accent` |
| `.sbox` | Input de busca textual na lista `Imp` |
| `.pfilt` | Botões de filtro rápido por posição (`Todos/GOL/DEF/MEI/ATA`) |
| `.sticky-col` | Coluna fixa à esquerda na tabela `Imp` (fundo `#dce0e6`, header `#1c2a3a`) |
| `.pyr-row` | Linha clicável da pirâmide etária (`.pyr-row.active` em verde `#16301b`) |
| `.mv-tbl` | Tabelas compactas de vendas, empréstimos e detalhes |
| `.sim-bar` | Barra de impacto financeiro do simulador |
| `.empty-state` | Caixa tracejada de estado vazio |
| `.toast-banner` | Faixa verde de diagnóstico pós-importação |
| `.trunc` | Truncamento com reticências em linha única |

## Observações de Preservação
- Nunca adicionar reset CSS externo (`normalize`, Tailwind Preflight, etc.) que interfira em `input`, `button`, `table`, `th`, `td` ou `.pkd`.
- Nenhuma classe acima foi alterada ou removida na Rodada 1.
