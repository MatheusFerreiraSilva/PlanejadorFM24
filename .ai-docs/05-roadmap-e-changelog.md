# 05 — Roadmap e Changelog (`v5 → v6+`)

## Status Atual
- **Versão em execução:** **`v7.0` Telemetry Studio + Hub Unificado (Análise de Mercado + Desenvolvimento de Jogadores + Visão Integrada + Exportação `.xlsx` Offline + Motion Flagship + Refino Flagship)** em `/index.html` + `public/styles/{obsidian-v2,hub-shell,moneyball,dev-ioa,hub-bridge}.css` + `public/js/01..27` (React `18.3.1` + `htm 3.1.1`, zero bundler).
- **Rodada concluída:** **Rodada 7 / E5 (`2026-12-27`) — Protocolo Refino Flagship + Saneamento pós-R6** *(revelação progressiva em 3 camadas via `.ai-docs/12` + `FluScoutGlossary`, fix Rules of Hooks em `DevDossierModal`, hierarquia de `z-index`, zero alteração matemática ou de chaves de persistência)*.

---

## Roadmap Completo Atualizado (`R1–R9 + R10+`)
- **R1 — Bootstrap, paridade & `.ai-docs/`** *(concluída)*
  - Fixação fiel da `v5` no workspace (single-file HTML em `/index.html`) e criação dos 5 documentos `.ai-docs/`.
- **R2 (`P1`) — Identidade sintética, parser & multi-clube** *(concluída)*
  - IDs sintéticos FNV-1a (`syn-`) combinando `Nome + Clube + Idade` (com desempate `-2`, `-3`), guarda de rostos em `Face`/`Mini`/`Campo`, propagação de `r.id`, `d.myClub`/`d.impMode`/`d.homeNat`, `HAL`/`DRES`, whitelist `ALL_DRES`, `QuotaExceededError` e blindagem de `parseMoney`/`parseRange`/`num`.
- **R3 (`P2 parte 1` + `P4`) — `SERIE_A_REF`, dispersão, `posCat` híbrido, `extract` v6, eixos compostos & fallback `GOL`** *(concluída)*
  - `SERIE_A_META`, `SERIE_A_REF` (`N = 337`, `null` onde ausente), `LEGACY_V5_ANCHORS`, `SERIE_A_EST_SD`, `computeLeagueDistribution` (`empirical-league` vs `estimated-fallback`).
  - `posCat` híbrido (`MO + PL/ATA/ST` sem `M`/volância/defesa → `ata`), `extract` v6 sem imputações fixas e Beta-Binomial `k = 5` somente com tentativas reais.
  - `scaleSubToRadar` (`k = 11.5`), `scaleSubToZ`, `combineWeightedWithRenorm`, `CON` (`0.45/0.35/0.20`), `DRI & MOB` (`0.65/0.35`), `HEX_AXES_OUT_V6`, fallback dinâmico `GOL` (`0.50/0.30/0.20`), `metaV6` e segurança `null` em `RadarHexSVG`/`DualRadarHexSVG`/`PlayerModal`/`MethodologyDrawer`.
- **R4 (`P2 parte 2` + `P3`) — Motor 3 Camadas `v6`, Performance & Protocolos `06`/`07`** *(concluída)*
  - `Idx Liga`, `Idx Pos` (com `N < 2` → `100% Idx_Liga`, piso `sd_eff >= 0.50 * sd_liga` e âncoras fixas `±2.0 * w_norm` no `TOPSIS`/`Euclidean`), `Idx Geral` (`45/25/20/10`), `Score_Nota` centrado por setor (`/ 0.65`), `Score_Min` adaptativo (`< 900'`), `minMins = mRef = 390`, `schemaVer = 6`, cortes `75/58/48`, `OVR` (`cOvr 0.25/0.55`, âncora `73`, floats sincronizados 1:1, `compOvr 86/0.85`), remoção de `extScale`, isolamento de `useMemo` via `_impRev` e criação de `.ai-docs/06-protocolo-design-v2.md` e `.ai-docs/07-protocolo-graficos-v7.md`.
- **R5 (`P5` + `P6`) — Wiring Multi-Clube, Finanças & Textos (`v6.0` Funcional)** *(concluída — TRAVA ATIVA)*
  - Wiring completo de `squadPool`/`marketPool` nos módulos (`getDet` por `id`), `ageFilter` em `OverviewBento`, `PlayerModal → Compras Planejadas`, `CompareModal` cruzado, `ParetoChart` (`Idx Liga` + overlay `+ Mercado`), correções financeiras (`$$`, `gLoan`, `d.vS`, `pctSal`, `pctCap` sem teto de texto, `computeBudgetSummary`), textos/badges/`MethodologyDrawer v6.0` com `metaV6` ao vivo.
- **R6 (`v6.5` Design Fase A — Obsidian Club OS)** *(concluída — `FASE A IMPLEMENTADA`)*
  - Lei #1 v2, motor cromático 3 camadas (`d.clubTheme` fora de `_impRev`, preset Fluminense `#870A28`/`#00613C`/`#FFFFFF`, K-Means `48×48`, controles manuais + upload local `≤ 512 KB`), 60-30-10 sobre `#08090c` com semânticas isoladas, Liquid Glass óptico desktop (`buildLiquidLensMap` → `feImage` + `feDisplacementMap` + fallback `@supports`, zero `backdrop-filter` em linhas de tabela), sidebar flutuante (`236px ↔ 72px`, atalho `[`, `autoCollapseTactics`), topbar Command Pill, dock mobile, 6 super-abas, drawers `Clube & Regras`/`Guia` e animações Silky & Unhurried.
- **R7 (`v6.5` Fase B + `v6.6` — Depth, Motion & Tactical DNA)** *(concluída)*
  - `<Icon />` unificado (zero emojis na UI), `.elev-1`/`.elev-2`, overflow `0px` em `390×844`, `useDeferredRoute` + `usePresence`, `Início` executivo (3 Hero Cards + Raio-X + Alertas acionáveis), `DepthBoard` 3 colunas + `autoFillFormDepth` + `SlotPickerModal`, `TacticalDNAPanel` (barras horizontais centradas em `73`), `CommandPalette (Ctrl+K)`, Carta FIFA tilt 3D (`rAF` CSS vars) e fix `Posição`/`Nacionalidade` em `Imp`.
- **R8 (`v7.0` Gráficos Fase A — Telemetry Studio)** *(concluída — `FASE A IMPLEMENTADA`)*
  - `deriveChartPalette()`, `<ChartTooltipPortal />` singleton (zero `setState` em `pointermove`), `safeSvgId` (`useId`), `buildPosPercentileMaps` (mid-rank `1..99`, `N < 8` honesto), `RadarHexSVG` v2 (substituindo `DualRadarHexSVG`), `PercentilePizzaSVG`, `BipolarSpectrumSVG`, `DottedArcGaugeSVG` nos 3 Hero Cards e `TacticalDNAPanel` Flagship (LEDs 14+14 + Mini-Teia + setores + conselhos acionáveis).
- **R9 (`v7.0` Gráficos Fase B — Telemetry Studio)** *(concluída — `v7.0 COMPLETO`)*
  - `hlController` global (`rAF`), `exportSvgCardToPng` (`2×` HiDPI), `ParetoChart` v2 Morphing (`Idx × Salário`, `Idx × Valor`, `Idade × Retorno`, Log, `+ Mercado`, *pin* H2H), `BeeswarmPositionSVG`, `AgingCurveSVG`, `PerformanceChartsHub`, `HyperBarMatrix` (`25/50/100`), `ContractWallSVG`, `SimDivergingBarsSVG`, `SalaryOrbStripSVG` + alerta `≤ 12m` e `MarketUpgradeStrip`.
- **R10+ (`v8+`) — Backlog Estratégico** *(futuro)*
  - Histórico multi-temporada via múltiplos JSONs, `buildXI` inteligente por `Idx`/`OVR`, `d.tac[k].i` estável por UUID, `autoFill` separando pontas (`MAD`/`MAE`), substituição de `structuredClone` global.

---

## Dívidas e Bugs da `v5` Já Diagnosticados

### Financeiro & Simulador *(corrigidos na Rodada 5)*
- ~~**`$$` na `.sim-bar`**~~ *(R5 — substituído por `fmtMoneyCompact` / alias `$$` sem cifrão duplo)*
- ~~**`gLoan` subtraído em vez de receita**~~ *(R5 — `loanFeeTotal` soma positivamente no caixa de transferências; dedup `Venda > Empréstimo`)*
- ~~**`d.vS` com duplo papel**~~ *(R5 — canônico como Teto Salarial por período; nunca somado a `caixaTransferenciasProjetado`)*
- ~~**`pctSal` sem clamp `0–100`**~~ *(R5 — `clampPct` na entrada e cálculo; `pctCap` sem teto de texto, `0–100%` apenas na barra CSS)*

### Parsers & Importação HTML *(corrigidos na Rodada 2)*
- ~~**`num()` descartando `M`/`k`**~~ *(R2)*
- ~~**`parseMoney()` confundindo `mi` com `m` e sinais negativos**~~ *(R2)*
- ~~**`'rem %'` mapeado para `'rem alvo'`**~~ *(R2)*
- ~~**`isFor` fixo em `!== 'BRA'`**~~ *(R2)*
- ~~**`baseYear` via `Math.min(...expYears)`**~~ *(R2)*
- ~~**`salMult` sobrescrito na importação**~~ *(R2)*
- ~~**`xgp` total vs. `xgp/90`**~~ *(R2)*
- ~~**`gms` caindo em `|| 1`**~~ *(R2)*

### Identidade, Posição & Motor Estatístico
- ~~**`findIdx` com `.replace(/\D/g,'')` e fallback por último sobrenome**~~ *(R2 + endurecimento de token único no Passo 0 da R3)*
- ~~**`Face` extraindo dígitos de ID sintético**~~ *(R2 — também protegido em `Mini` e `Campo`)*
- ~~**`posCat` só no primeiro trecho**~~ *(corrigido na R3 — híbrido `MO + PL/ATA/ST` → `ata`)*
- ~~**`extScale` devolvendo `73` e imputações fixas (`6.75`/`70%`/`55%`/`35%`)**~~ *(corrigido na R3 — renormalização + flags de cobertura)*
- ~~**Literal `({ax.short})` sem `$` no `PlayerModal`**~~ *(corrigido na R3 — interpolado como `(${ax.short})`)*

### Performance, Storage & Aba 2 (`Campo Tático`)
- **`structuredClone` global a cada tecla** (`App` / `u`): clona o objeto `plans` inteiro a cada keystroke. *(R10+; recálculo de `calcScores` já isolado por `_impRev` na R4)*
- ~~**`r.x` sem whitelist no `localStorage`**~~ *(corrigido na R2)*
- **`autoFill` sobrepondo `idx: 8`** (`ESC_MAP` e `Squad`). *(R10+)*
- **`d.tac[k].i` por índice posicional** (`Campo` / `TAC`). *(R10+)*

---

## Changelog
### Rodada 0 + Rodada 1 (`2026-12-22`) — Baseline `v5` travado + `.ai-docs/`
- Copiado integralmente `Planejador_de_Elenco_FM24_v5__1__ff0fe906.html` para `/index.html` como single-file HTML sem bundler.
- Atualizado `/metadata.json` e criada a pasta `/.ai-docs/` com os 5 documentos de governança.

### Rodada 2 (`2026-12-22`) — Saneamento Pós-Bootstrap + Identidade, Parser & Multi-Clube (`P1`)
- Passo 0 concluído (`public/assets/aistudio/` preservado como backup somente-leitura; `src/` inativo em runtime).
- Implementados `fnv1a`, `isSynId`, `isNgId`, `isRealFmId`, `makeSynId`, `findIdx`/`findPlayer`, guarda de rostos em `Face`/`Mini`/`Campo`, propagação de `r.id`, `d.myClub`/`d.impMode`/`d.homeNat`, `parseMoney`/`parseRange`/`num`, `HAL`/`DRES`, whitelist `ALL_DRES`, `gms > 0`, `salMult` preservado, `storageWarn` e toast diagnóstico.

### Rodada 3 (`2026-12-22`) — `SERIE_A_REF`, Estatística Base, Eixos Compostos, `posCat` Híbrido & Fallback `GOL` (`P2 parte 1` + `P4`)
- **Passo 0:** endurecido `findIdx` para rejeitar fallback por token único (`t.length < 2` → `-1` sem match exato); confirmados `src/index.css` (`23 B`) e backup somente-leitura `public/assets/aistudio/` (`176.063 B`); roadmap expandido para `R1–R9 + R10+`.
- **Fundação estatística em `/index.html`:** `SERIE_A_META`, `SERIE_A_REF` (`N = 337`, `null` onde ausente), `LEGACY_V5_ANCHORS`, `MIN_SD`, `SERIE_A_EST_SD`, `computeLeagueDistribution` (com `sigmaSource: 'empirical-league' | 'estimated-fallback'` e unwrap de `o.r.club`), `posCat` híbrido, `extract` v6 sem imputações fixas e com suavização Beta-Binomial `k = 5` somente quando tentativas existem.
- **Eixos compostos & cobertura:** `scaleSubToRadar` (`k = 11.5`), `scaleSubToZ`, `combineWeightedWithRenorm`, `CON` (`0.45/0.35/0.20`), `DRI & MOB` (`0.65/0.35`), `HEX_AXES_OUT_V6`, fallback dinâmico `GOL` (`0.50/0.30/0.20`), `metaV6` exposto por `calcScores` e segurança contra `null`/`NaN` em `RadarHexSVG`, `DualRadarHexSVG`, `PlayerModal` (interpolação `(${ax.short})` corrigida + callout de fallback GK) e `MethodologyDrawer`.
- Zero alterações em CSS/`:root`, `03-design-system-congelado.md`, fórmulas da R4 (`Idx_Geral 45/25/20/10`, `M_ref=390`, `75/58/48`, teto `OVR`) e bugs financeiros da R5.

### Rodada 4 (`2026-12-22`) — Motor em 3 Camadas `v6` (`Idx Liga`, `Idx Pos`, `Idx Geral`, `OVR 93–96`) + Protocolos `06` & `07` (`P2 parte 2` + `P3`)
- **Passo 0:** auditados os 7 invariantes da R3; removido código morto `extScale`; registrado literal de `src/index.css` (`23 B`: `"@import \"tailwindcss\";\n"`); criados `.ai-docs/06-protocolo-design-v2.md` (`Obsidian Club OS`) e `.ai-docs/07-protocolo-graficos-v7.md` (`Telemetry Studio`) como especificações congeladas.
- **Motor `v6` completo em `/index.html`:** defaults `minMins = mRef = 390` + migração única `schemaVer = 6`; isolamento total `squadPool` / `marketPool` / `leaguePool` com `byId`, `squadScores`, `marketScores`; piso `sd_eff >= 0.50 * sd_liga` em `N = 2` e âncoras fixas `±2.0 * w_norm` para `TOPSIS`/`Euclidean`; `Idx_Pos` (`club` / `league-fallback-n1` / `market-league`, sem blend 50/50); `Score_Nota` centrado por setor (`/ 0.65`) + `Score_Min` adaptativo (`< 900'`); `Idx_Geral 45/25/20/10` com renormalização; cortes `75/58/48` unificados (incluindo `OverviewBento`, `MovementSection.detectSellTag`, `Imp`); `OVR` recalibrado (`cOvr 0.25/0.55`, âncora `73`, floats sincronizados 1:1, `compOvr 86/0.85`).
- **Performance + correção visual:** `coreScoresObj` (`calcScores` pesado) isolado via `_impRev` em `App`; adicionado `useMemo` leve de rebind O(N) (`scoresObj`) via `coreScoresObj.byId.get(String(r.id))` para preservar scores em `Mercado`, filtros e modais após `structuredClone(p)` (capturado e validado via `playwright-cli`).
- **Preservação:** zero alterações em `:root`/CSS, `03-design-system-congelado.md`, bugs financeiros da R5 (`$$`, `gLoan`, `d.vS`, `pctSal`), wiring de UI da R5, textos de `MethodologyDrawer` ou R6–R9.

### Rodada 5 (`2026-12-22`) — Wiring Multi-Clube, `PlayerModal`/`CompareModal`, Bugs Financeiros, `MethodologyDrawer` & Trava `v6.0` (`P5` + `P6`)
- **Passo 0:** auditados os 8 invariantes da R4 em `/index.html`, confirmada completude de `.ai-docs/06-protocolo-design-v2.md` (`6.992 B`) e `07-protocolo-graficos-v7.md` (`5.077 B`) e `src/index.css` (`23 B`).
- **Financeiro (`P5.5` — Antes → Depois):**
  - `$$`: `($${fCompact(totEcoAnnual,cur)}/ano)` (`$€ ...`) → `fmtMoney` / `fmtMoneyCompact` (`$$ = fmtMoneyCompact`), `null`/`NaN`/`Infinity` → `'—'`, quase-zero → `€ 0`, sinal antes da moeda (`-€ 120k`).
  - `gLoan`: `-gLoan` subtraído de `bal` → `loanFeeTotal` **receita positiva** (`+`) em `caixaTransferenciasProjetado`; conflito ativo Venda + Empréstimo deduplicado com prioridade **Venda** e badge `"Conflito: em Vendas"`.
  - `d.vS`: somado em `saldoTotalDisp = (vT + vS*mult) + bal` → canônico **Teto Salarial por período**, separado de `caixaTransferenciasProjetado`; `folhaProjetada` e `saldoFolha` reconciliados via `computeBudgetSummary`.
  - `pctSal` / `pctCap`: `pctSal` e `d.pct` com `clampPct(..., 0, 100)`; `pctCap` sem teto de texto (`112,4%`, `'—'` quando `cap <= 0`) e barra CSS limitada `0–100%`.
- **Wiring & Textos (`P5.1–P5.4` + `P6`):** `getDet` por `id`; `ageFilter` conectado aos KPIs analíticos em `OverviewBento` (com estado vazio sem `NaN` e rótulo `"Elenco completo"` nos globais) + badges `metaV6`; `PlayerModal → + Compras Planejadas` (`buildBuyRowFromPlayer` sem `fee` inventado, sem duplicatas, sem bump `_impRev`); `CompareModal` cruzado (`Todos`/`Meu Elenco`/`Mercado`, `<optgroup>`, `value = id`, deltas `A − B`, guarda `GOL × Linha`, botão `+ Compras Planejadas`); `ParetoChart` (`Idx Liga` + toggle `+ Mercado` sem distorcer fronteira); `MethodologyDrawer`, `<title>`, `Imp` e `PlayerModal` atualizados para **`v6.0`** com bloco `metaV6` ao vivo.
- **Preservação:** zero alterações em `:root`/CSS, `01-filosofia-e-regras.md`, `03-design-system-congelado.md`, `06`/`07`, fórmulas R3/R4 e mecânica do `Campo Tático`.
- **TRAVA:** **`v6.0` Funcional CONCLUÍDA.**

### Rodada 6 (`2026-12-22`) — Design v2 Fase A: "Obsidian Club OS" (`v6.5`)
- **Passo 0:** auditados os 10 invariantes R5, `06`/`07`/`src/index.css` (`23 B`) e higiene `<style>`. Tamanho de `/index.html`: `248.613 B` → **`312.777 B`**.
- **Lei #1 v2 & CSS:** substituído `<style>` legado por `<style id="obsidian-v2-css">` (base `#08090c`, `.obsidian-backdrop`, `.obsidian-grain` `0.025`, `.elev-0/1/2`, `.liquid-glass` / `.liquid-glass-pill`, botões em 3 níveis, `--ease-silky`, `prefers-reduced-motion`, `.tactics-stage.is-interacting`). Zero `backdrop-filter` em `tr`/`td`/`tbody` ou palco interativo do `Campo Tático`.
- **Motor 60-30-10 (`d.clubTheme` fora de `_impRev`):** `CLUB_COLOR_PRESETS` (Fluminense `'323'` + aliases → `#870A28`/`#00613C`/`#FFFFFF`), `extractPaletteFromImage` (K-Means `k=6`, `8` iterações determinístico), `tryExtractFromCrestUrl` (imagem separada `crossOrigin='anonymous'`), `deriveClubTokens` (guardrails claro/escuro + WCAG AA `>= 4.5:1`), semânticas isoladas (`#34d399`, `#fbbf24`, `#fb7185`, `#60a5fa`, `#a78bfa`), `ClubThemeEditor`, `ClubThemePopover` (3 pickers/hex, `Inverter 1 ↔ 2`, `Sutil`/`Equilibrado`/`Intenso`, `Re-extrair`, upload `≤ 512 KB`, `autoCollapseTactics`).
- **Shell flutuante & 6 super-abas:** `os-sidebar` (`236px ↔ 72px`, atalho `[`, `autoCollapseTactics`), `os-topbar` Command Pill (Live Club Badge, `Ctrl+K` aviso R7, `Clube & Regras`, `Guia`, `Exportar`/`Importar FM`), `os-dock` mobile (`< 1024px`), `mapLegacyRoute`, `SalariosVisao`, `RankingView`, `ClubSettingsDrawer`, `pe_ui_*` em `localStorage`, `buildLiquidLensMap()` e sheen `--mx/--my` via `pointermove` + `rAF` (zero `setState`).
- **Preservação:** zero alterações em `04-motor-matematico-v6.md`, `07-protocolo-graficos-v7.md`, fórmulas `v6.0`, mecânica do `Campo Tático` e zero gráficos novos da R8–R9.
- **Correções da auditoria R6 (`vm` + Playwright):** promoção automática `fallback → preset` em `norm(d)` quando `cid`/`club`/`myClub` casa preset oficial (preservando `manual`/`auto` e sem tocar `_impRev`); largura da coluna `Salário` em `Imp` ampliada (`82px → 124px`, ações `52px`) eliminando recorte de `p/m` em `1440px`.

### Rodada 7 (`2026-12-22`) — Design v2 Fase B + Protocolo `v6.6` ("Depth, Motion & Tactical DNA")
- **Ícones SVG, tipografia & mobile:** criado sistema `<Icon name sz cls />` (`ICON_PATHS`, zero emojis na UI; `emo` migrado para `GR/DF/VL/MC/AT`), fontes `Plus Jakarta Sans` + `Space Grotesk` (`.fdisp`, `.micro-lbl`), `.elev-1`/`.elev-2`, `.seg` auto-dimensionado sem colisão, `Face` com fundo escuro suave e correções de grid/largura mínima garantindo `scrollWidth <= 390` no mobile `390×844`.
- **Coreografia 2 fases & Carta FIFA 3D:** `useDeferredRoute` (`exiting` → double-`rAF`/guard `48ms` → `entering` → `idle`), `usePresence` (`.is-closing` em `PlayerModal`, `CompareModal`, `ClubSettingsDrawer`, `MethodologyDrawer`, `ClubThemePopover`, `CommandPalette`, `SlotPickerModal`) e tilt 3D `±3°` no `PlayerModal` via `requestAnimationFrame` + variáveis CSS (`zero setState`).
- **Motores puros R7 (`v6.6`):** `rowTargetSector`, `ADJ_SECTORS`, `getPlayerSectors`, `getSectorFit`, `autoFillFormDepth` (5 passos com exclusão estrita de `fit === 0` e goleiros), `computeDepthAnalysis` (com fallback `'unweighted-no-mins'` quando minutos são `0`) e `computeTacticalDNA` (6 eixos de linha vs `73`, excluindo goleiros).
- **Sub-abas & `Ctrl+K`:** `OverviewBento` executivo (3 Hero Cards + Raio-X + Trilho de Alertas clicável), `DepthBoard` (3 colunas Obsidian sem `backdrop-filter`, foco por pulso em lacunas e alternância para `Tabela Clássica`), `TacticalDNAPanel` (barras horizontais sem gráficos R8) e `CommandPalette (Ctrl+K)`.
- **Parser `Imp` & documentação:** corrigidas regex de cabeçalho para `"Posição"` (`posicao|posicoes`) e `"Nacionalidade"` (`nacional|nacionalidade`); criado `.ai-docs/08-protocolo-depth-motion-dna-v66.md` e mantido `.ai-docs/07-protocolo-graficos-v7.md` intacto (`5.077 B`).

### Rodada 8 (`2026-12-23`) — `v7.0` Telemetry Studio (Fase A)
- **Passo 0 & saneamento:** removido artefato temporário `r7-league-fixture.html` e adicionado `.playwright-cli/` ao `/.gitignore`; confirmada integridade dos contratos `v6.0`, `06` e `08`.
- **Motor compartilhado & Tooltip:** adicionados `CHART_SEM`, `CHART_AXES_META`, `liftHexForObsidian`, `deriveChartPalette` (contraste `>= 4.5:1` sem mutar `d.clubTheme` nem `_impRev`), `safeSvgId` via `React.useId()`, `<ChartCard />`, `chartTooltip` + `<ChartTooltipPortal />` singleton via `ReactDOM.createPortal` (com `rAF` + `translate3d`, zero `setState` em `pointermove`, oculto em troca de rota/modal/scroll/Esc).
- **Motor de percentis mid-rank:** `buildPosPercentileMaps` e `buildAllPercentileMaps` (`league` / `squad`) com deduplicação por `id`, fallback transparente para `N < 8` (`"Amostra pequena"`), honestidade de `null` e flag `zeroMinsWarn` para `0'`.
- **Componentes SVG Fase A:** `RadarHexSVG` v2 (`solo` / `dual` / `teamOverlay` usando `axesDamped` float; `DualRadarHexSVG` removido), `PercentilePizzaSVG` (`320×320`, 6 pétalas), `BipolarSpectrumSVG` (`balance` `[-24,+24]`, `serieA` `[-28,+28]`, `duel`), `DottedArcGaugeSVG` (`220°`, `32` segmentos, halo `>100%`; corrigido callback `refAngle` para IIFE pura sem prefixo `html` e hooks incondicionais em `RadarHexSVG`/`PercentilePizzaSVG`).
- **Integrações:** `OverviewBento` (3 Hero Cards com `DottedArcGaugeSVG`, `d.limit === 0 → "Livre"`, `OVR Médio` reativo a `ageFilter`), `TacticalDNAPanel` Flagship (`computeSectorDNA` + 14+14 LEDs + Mini-Teia `teamOverlay` + chips de setor + `Comparar Ambos` + `buildTacticalAdvice` com salto `Mercado → Liga`), `PlayerModal` (Teia v2 + Pizza + Bipolar + abas `<720px`) e `CompareModal` (Teia Dual + Percentis A/B + Duelo Bipolar + guarda `GOL × Linha`).
- **Preservação:** zero alterações em `v6.0` (`calcScores`, `SERIE_A_REF`, `OVR`, `computeBudgetSummary`), `v6.6` (`computeDepthAnalysis`, `autoFillFormDepth`, `computeTacticalDNA`), `06-protocolo-design-v2.md`, `08-protocolo-depth-motion-dna-v66.md` e itens Fase B (`R9`).

### Rodada 9 (`2026-12-23`) — `v7.0` Telemetry Studio (Fase B — Fechamento da Era `v7.0`)
- **Infraestrutura transversal:** `hlController` (imperativo via `rAF` + `.hl-scope[data-hl-active="1"]`/`.is-hl`, limpo por `Esc` e troca de rota/modal), `resolveCssVarsString`, `exportSvgCardToPng` (`Canvas 2× HiDPI` sobre `#0e1017` com faixa do clube em `<ChartCard />`, `TacticalDNAPanel`, `PlayerModal` e `CompareModal`) e compactação cirúrgica de CSS/espaços preservando `/index.html` dentro do teto `<= 465 KB` (`464.595 B` no baseline final pré-split).
- **Gráficos & fluxos entregues:** `ParetoChart` v2 Morphing (`Idx × Salário`, `Idx × Valor` excluindo `valMid <= 0` + `"Sem valor: X"`, `Idade × Retorno`, `Linear/Log`, `+ Mercado`, 4 quadrantes, Shift+Clique *pin*), `BeeswarmPositionSVG` (7 raias, IQR `N >= 4`), `AgingCurveSVG` (6 faixas etárias reais, mediana/banda apenas em bins adjacentes `N >= 4`), `PerformanceChartsHub`, `HyperBarMatrix` (paginado `25/50/100`, sticky sem `backdrop-filter`, gap `%Folha − %Min` em `p.p.`, `'N/D'` em `gkFallback`), `ContractWallSVG` (data-base dinâmica via `resolveContractRefDate`, reconciliado com `payrollAct`/`folhaProjetada`, drill-down `"Planejar Saída"`), `SimDivergingBarsSVG` (abaixo da `.sim-bar` e compacto em `Salários → Orçamento`), `SalaryOrbStripSVG` + alerta clicável `≤ 12m` + atalho para `Curva Idade × Retorno` em `OverviewBento`, e `MarketUpgradeStrip` em `Imp`.
- **Preservação:** `0 B` de alteração no motor congelado `v6.0` (`calcScores`, `SERIE_A_REF`, `OVR`, `computeBudgetSummary`), `v6.6` (`computeDepthAnalysis`, `computeTacticalDNA`, `autoFillFormDepth`), `Campo Tático`, `.ai-docs/06-protocolo-design-v2.md` e `.ai-docs/08-protocolo-depth-motion-dna-v66.md`.

### Rodada 1 / Etapa E0.1 (`2026-12-23`) — Split Modular Estático + Governança `.ai-docs/09–11`
- **Split literal byte-exato por token âncora** (zero alteração funcional, visual, matemática ou de `localStorage`):
  - `/index.html`: `464.595 B` (`3.478` linhas) → shell leve `2.347 B` (ajustado para **`3.006 B`** pré-R2 após `crossorigin="anonymous"` e guarda `pe_boot_retry`).
  - Total extraído em `public/`: **`463.064 B`** (SHA-256 concatenado do JS **100% idêntico**: `e4bdb68a4a71aedff9e50db8a663897440fea560514f20f1cfdd21f6a6aa4a8c`).
  - Tabela de bytes: `obsidian-v2.css` (`47.341 B`) · `01-core-utils-parsers.js` (`8.785 B`) · `02-theme-nav-icons.js` (`17.877 B`) · `03-storage-norm-helpers.js` (`17.045 B`) · `04-engine-v6.js` (`39.284 B`) · `05-telemetry-charts-core.js` (`47.506 B`) · `06-finance-shared-ui.js` (`17.277 B`) · `07-engine-v66-dna.js` (`19.245 B`) · `08-views-overview-depth.js` (`65.390 B`) · `09-views-perf-modals.js` (`54.066 B`) · `10-views-market-dados.js` (`46.190 B`) · `11-views-tactics-campo.js` (`28.655 B`) · `12-views-club-salarios-rank.js` (`33.104 B`) · `13-app-bootstrap.js` (`21.299 B`).
- **Novos protocolos de governança:** `.ai-docs/09-protocolo-hub-unificado.md`, `.ai-docs/10-protocolo-moneyball-dev.md` e `.ai-docs/11-protocolo-motion-flagship.md`.
- **Derivas documentais corrigidas:** `.ai-docs/01` (notas antigas `mi` / `rem %`), `.ai-docs/02` (árvore `public/`, carga síncrona, comportamento Vite `public/→dist/`, nota `file://` e índice `01..11`), `.ai-docs/03` (fonte única `obsidian-v2.css` + link `11`), `.ai-docs/06` e `.ai-docs/08` (durações/bezier sincronizados ao CSS real).
- **Intocáveis confirmados:** `vite.config.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `src/**`, `metadata.json`, `.env.example`, `.gitignore`, backup `v5`, `.ai-docs/04-motor-matematico-v6.md` e `.ai-docs/07-protocolo-graficos-v7.md`.

### Rodada 2 / Etapa E0.2 (`2026-12-27`) — Fundação Estrutural do Hub Unificado
- **Arquivos criados:**
  - `public/styles/hub-shell.css` (`7.367 B`) — CSS `.hub-*` sobre tokens Obsidian + rolagem horizontal limpa de `.os-subtabs` no mobile.
  - `public/js/14-hub-storage-idb.js` (`12.570 B`) — `HubDB` (`pe_hub_db_v1`, `schemaVersion: 1`, 4 stores, fallback memória, cota, backup/restore `pe-hub-backup-v1` com rejeição explícita de saves `pe_plans_fm24`).
  - `public/js/15-shared-finance-codec.js` (`8.428 B`) — `SharedFinanceCodec` reutilizando `parseMoney`/`parseRange` (`01`) e `fmtMoney`/`fmtMoneyCompact` (`06`), separando período (`p/m`, `/mês`, `p/w`, `/ano`) de sufixo numérico (`40m`/`150m` = mil).
  - `public/js/16-hub-shell-views.js` (`17.065 B`) — `useHubStatus`, `HubHomeStatusCard`, `HubPlaceholderStage` (`moneyball` e `desenvolvimento` honestos, sem dados fake) e `HubSettingsSection` (confirmação em 2 cliques inline, zero `window.alert`/`window.confirm`).
- **Arquivos alterados cirurgicamente:**
  - `/index.html` (`3.006 B` → **`3.422 B`**) — link `hub-shell.css`, scripts `14..16` carregados antes de `13`, guarda `pe_boot_retry` atualizada (`navigator.onLine !== false` + checks Hub).
  - `public/js/02-theme-nav-icons.js` (`17.877 B` → **`18.140 B`**) — 2 novas sub-abas (`formacao/desenvolvimento` e `mercado/moneyball`) e aliases em `mapLegacyRoute`.
  - `public/js/12-views-club-salarios-rank.js` (`33.104 B` → **`33.177 B`**) — prop opcional `onHubChange` e `<HubSettingsSection />` no `ClubSettingsDrawer`.
  - `public/js/13-app-bootstrap.js` (`21.299 B` → **`21.904 B`**) — `hubRev`/`bumpHub`, montagem de `HubHomeStatusCard` em `Início`, `HubPlaceholderStage` em `desenvolvimento`/`moneyball` (sem montar `Imp` em `moneyball`) e prop `onHubChange`.
- **Verificações:** `node --check` **`16/16 OK`** · suíte unitária Node `vm` (`HubDB` fallback/CRUD/validação + `SharedFinanceCodec` edge cases) **`18/18 PASS`** · `0 B` diff em `obsidian-v2.css`, `01`, `03..11`, `.ai-docs/01, 03, 04, 06, 07, 08, 10, 11`.
- **Definição da Rodada 3 (`E1`):** loader *lazy* `SheetJS`, importação `.xlsx`/`.xlsm` e motor **`[MB TOPSIS]`** (Moneyball V4.9 — 9 sub-abas + gráficos SVG).

### Rodada 3 / Etapa E1 (`2026-12-27`) — Moneyball V4.9 (`[MB TOPSIS]` Completo)
- **Passo 0 — Saneamento R2:** `15-shared-finance-codec.js` (`8.428 B → 8.879 B`, fix `parseRangeDetailed('-€ 120k')`), `14-hub-storage-idb.js` (`12.570 B → 12.779 B`, limpeza de `hub_caches` órfão em `replace`), `16-hub-shell-views.js` (`17.065 B → 17.459 B`, 9 rótulos canônicos `.ai-docs/10`, badge `R3 · E1 Ativo`, card `[DEV IOA]` corrigido com `J`, `IOA`, `AB`, `AE`).
- **Arquivos criados:**
  - `public/styles/moneyball.css` (`12.637 B`) — CSS `.mb-*` Obsidian com **Zero-Blur Guard** e mobile `390×844`.
  - `public/js/17-sheetjs-lazy-loader.js` (`6.376 B`) — `SheetJSLoader` (`xlsx@0.18.5` carregado sob demanda apenas no import Excel + parser `.csv`/`.tsv` offline nativo).
  - `public/js/18-mb-engine-topsis.js` (`42.313 B`) — `MBEngine` puro em JS (descoberta dinâmica, `parseMoneyMB` corrigindo vírgula-milhares EN, winsorização `±3σ`, TOPSIS `0–100`, Euclidiana, `Armadores` separado, Pareto `Trifecta`/`Elite`, pré-contrato `≤ 6m`, auditoria `DE`/`DF`/`DG` e helpers `HubDB`).
  - `public/js/19-mb-charts-svg.js` (`16.897 B`) — `MBParetoScatterSVG`, `MBPillarBarSVG`, `MBMultiRadarSVG` (até 5 atletas), `MBContractTimelineSVG` e `MBFinanceBarSVG`.
  - `public/js/20-mb-views.js` (`55.004 B`) — `MoneyballWorkspace` com todas as 9 sub-abas canônicas, dossiê modal, estado vazio honesto e confirmação em 2 cliques inline.
- **Wiring:** `/index.html` (`3.422 B → 3.799 B`, ordem `01..12, 14..20, 13` + `pe_boot_retry`), `public/js/13-app-bootstrap.js` (`21.904 B → 21.912 B`, monta `MoneyballWorkspace` em `mercado/moneyball`).
- **Verificações:** `node --check 20/20 OK` · suíte unitária Node `vm` **`9/9 PASS`** · `0 B` diff em `obsidian-v2.css`, `01..12`, `.ai-docs/01, 03, 04, 06, 07, 08, 11`.
- **Nota de fixture:** nenhuma planilha `.xlsx`/`.xlsm` real estava presente no repositório; testes usaram fixtures sintéticas multi-aba/CSV.
- **PRÓXIMA ETAPA:** **R4 (`E2`) — `[DEV IOA]` Desenvolvimento (Golden Test `Sutton-Bangura`)**. *(Concluída abaixo.)*

### Rodada 4 / Etapa E2 (`2026-12-27`) — Saneamento R3 + Motor `[DEV IOA]` + `TrajectoryLineSVG`
- **Passo 0 — Saneamento R3:** `16-hub-shell-views.js` (`17.459 B → 17.489 B`, redação `AB` + badge `R4 · E2 Ativo`), `17-sheetjs-lazy-loader.js` (`6.376 B → 7.493 B`, bounding box real + fallback `UTF-8 → windows-1252`), `18-mb-engine-topsis.js` (`42.313 B → 44.929 B`, fix `0,125`/`0,350`, `£ 1,250.50`, `assists`/`exp`, `statsPool` elegível, *mid-rank* `scorePct`, `winsorLog.id`, omissão de `formulas`, `byteSize` UTF-8), `19-mb-charts-svg.js` (`16.897 B → 17.665 B`, radar null-safe), `20-mb-views.js` (`55.004 B → 56.261 B`, filtro winsor por `id`, rename sem stale, duplicata `d.buy`, setas `▲/▼`, delta `'—'`, aviso shortlist, moeda por linha no financeiro).
- **Arquivos criados:**
  - `public/styles/dev-ioa.css` (`11.361 B`) — CSS `.dev-*` Obsidian com **Zero-Blur Guard**, `color-scheme: dark`, polimento visual R4 e mobile `390×844`.
  - `public/js/21-dev-engine-ioa.js` (`20.988 B`) — `DevEngine` puro JS (`AB = J_sobre_CP_col_R * fatorCons + 0.15 * AA`, `null` estrito + `missingInputs`, Golden Test honesto `Sutton-Bangura`, alertas, CRUD `HubDB` em `dev_raw_datasets` e `hub_snapshots` usando `HubDB.list`).
  - `public/js/22-dev-charts-svg.js` (`14.015 B`) — `TrajectoryLineSVG` (contrato canônico, quebra em `null`, aviso de 1 snapshot), `DevGapBarSVG` e `DevScatterSVG`.
  - `public/js/23-dev-views.js` (`30.649 B`) — `DevWorkspace` (5 sub-seções, dossiê modal, empty state honesto, confirmação em 2 cliques inline).
- **Wiring:** `/index.html` (`3.799 B → 4.118 B`, `dev-ioa.css`, scripts `21..23`, `pe_boot_retry`), `public/js/13-app-bootstrap.js` (`21.912 B → 21.908 B`, monta `DevWorkspace` em `formacao/desenvolvimento`).
- **Verificações:** `node --check 23/23 OK` · Node `vm` **`12/12 PASS`** · `0 B` diff em `obsidian-v2.css`, `hub-shell.css`, `01..12`, `.ai-docs/01, 03, 04, 06, 07, 08, 11`.
- **Golden Test (`Sutton-Bangura`):** **`PENDENTE DE FIXTURE REAL`** — `Desenvolvimento de Jogadores.xlsx` não está presente no workspace; nenhum resultado foi forjado.
- **PRÓXIMA ETAPA:** **R5 (`E3`) — Ponte de 3 Motores + `CommandPortal` (`Ctrl+K`) + `WaterfallBridgeSVG` / `RingDonutSVG`**. *(Concluída abaixo.)*

### Rodada 5 / Etapa E3 (`2026-12-27`) — Saneamento R4 (`[DEV IOA]` Sigmóide Real) + Ponte de 3 Motores + `CommandPortal` + `WaterfallBridgeSVG` / `RingDonutSVG`
- **Passo 0 — Saneamento R4:** `21-dev-engine-ioa.js` (`20.988 B → 31.085 B`, equações sigmóide reais `E`, `F`, `G`, `H`, `AA`, `ageMult`, `J`, `K`, `IOA`, `AB`, `parseDevNum`, `parseEstimatedPriceMid`, `parseMinutes` anulável, `Id.` bruto → `age`, `checkGoldenTest` sem fallback `abExcel`, snapshots por `meta.date`/`payload.date` com desambiguação de data repetida), `22-dev-charts-svg.js` (`14.015 B → 14.230 B`, `clipPath` em `refLines` + `hlController`), `23-dev-views.js` (`30.649 B → 31.686 B`, calculadora sigmóide manual + nota honesta sobre `AE` ausente em `Planilha1` e bug Excel `AB2→AA2`), `dev-ioa.css` (`11.361 B → 11.359 B`, `.dev-modal-bg` `z-index: 55`), `moneyball.css` (`12.637 B → 12.635 B`, `.mb-modal-bg` `z-index: 55`).
- **Arquivos criados:**
  - `public/styles/hub-bridge.css` (`4.113 B`) — CSS `.br-*` Obsidian com **Zero-Blur Guard**, `color-scheme: dark`, `prefers-reduced-motion` e mobile `390×844`.
  - `public/js/24-hub-bridge.js` (`10.075 B`) — `HubBridge` puro e somente-leitura (`flattenMbDataset`, `flattenDevDataset`, `matchOnePool`, `buildUnifiedIndex`, `findCrossMatches`, `buildBudgetBridgeSteps`, `buildCompositionSegments`).
  - `public/js/25-hub-charts-svg.js` (`15.584 B`) — `computeWaterfallLayout`, `WaterfallBridgeSVG`, `RingDonutSVG` (**9/9 SVG** completos) e `PlayerCrossEnginePanel`.
- **Integrações cirúrgicas:** `08-views-overview-depth.js` (`65.390 B → 67.002 B`, `CommandPortal` com `[FM v6]`/`[MB TOPSIS]`/`[DEV IOA]`), `09-views-perf-modals.js` (`54.066 B → 54.342 B`, `PlayerCrossEnginePanel` no `PlayerModal`), `12-views-club-salarios-rank.js` (`33.177 B → 34.180 B`, `RingDonutSVG` em `SalariosVisao`), `16-hub-shell-views.js` (`17.489 B → 17.655 B`, badge `R5 · E3 Ativo` + botão `CommandPortal (Ctrl+K)`), `13-app-bootstrap.js` (`21.908 B → 24.301 B`, leitura lazy `HubDB`, `unifiedIndex`, `WaterfallBridgeSVG` em `salarios/orcamento`, card somente-leitura em `desempenho/comparar` preservando `10-views-market-dados.js` em **`0 B`** diff) e `index.html` (`4.118 B → 4.390 B`, `hub-bridge.css`, scripts `24..25` antes de `13`, `pe_boot_retry`).
- **Golden Test (`William Sutton-Bangura`):** **`PENDENTE DE FIXTURE REAL`** — `Desenvolvimento de Jogadores.xlsx` ausente no workspace; validação matemática executada apenas em fixture sintética via Node `vm` (`J = 61,24`, `IOA = 100,39`, `AB = 101,88` vs. bug Excel `0,03`).
- **PRÓXIMA ETAPA:** **R6 (`E4`) — Exportação `.xlsx` offline (`FluScoutOfflineXlsx`) + Motion Flagship (`.ai-docs/11`)**. *(Concluída abaixo.)*

### Rodada 6 / Etapa E4 (`2026-12-27`) — Saneamento R5 + `FluScoutOfflineXlsx` + Motion Flagship
- **Passo 0 (saneamento pós-R5):**
  - `25-hub-charts-svg.js` (`15.584 B → 16.898 B`): `useMemo` movido acima do `return null` em `PlayerCrossEnginePanel` (elimina violação Rules of Hooks / React `#310`), aviso explícito para monônimos sem ID FM, consumo de `mbFlat`/`devFlat`/`mbMetaLabel`/`devMetaLabel`, `lblShort` `15 → 18` chars em `WaterfallBridgeSVG` e `font-size` escalável (`18/15/13`) em `RingDonutSVG`.
  - `24-hub-bridge.js` (`10.075 B → 10.295 B`): suporte a `mbFlat`/`devFlat` pré-memoizados em `buildUnifiedIndex` e `findCrossMatches`, campo `sheetName` no índice unificado e rótulo curto `'Vendas (X%)'`.
  - `21-dev-engine-ioa.js` (`31.085 B → 31.838 B`): fallback standalone de `parseEstimatedPriceMid` corrigido para sufixos `m`/`k`/`M`/`mi` (`'40m € - 400m €' → 0.22` sem `SharedFinanceCodec`) e campo `tierExcel` preservando classificação textual não-numérica da col M.
  - `08-views-overview-depth.js` (`67.002 B → 67.098 B`): keys únicas para itens externos do `CommandPortal` (`sheetName`/`subMetric`/índice) + `usePresence(open, 280)`.
  - `13-app-bootstrap.js` (`24.301 B → 25.529 B`): `mbMetaLabel`/`devMetaLabel` lidos do `HubDB`, memoização única de `mbFlat`/`devFlat` e estado `focusTarget` + `consumeFocus` ligado ao `CommandPortal`.
- **E4A — Exportador `.xlsx` Offline:**
  - Criado `public/js/26-offline-xlsx-export.js` (`18.689 B`): ZIP STORE (método 0), CRC-32 IEEE 802.3 (`Uint32Array`), UTF-8, `inlineStr` XML-escaped + guard formula injection, omissão estrita de `null`/`undefined`/`NaN`/`Infinity`, `<cols>`, freeze header linha 1 e `<autoFilter>`.
  - `index.html` (`4.390 B → 4.490 B`): carrega `26-offline-xlsx-export.js` antes de `13-app-bootstrap.js` + check no `pe_boot_retry`.
  - Botões `Exportar .xlsx` com feedback inline (zero `window.alert`) em `MoneyballWorkspace` (`20-mb-views.js`: `56.261 B → 60.437 B`), `DevWorkspace` (`23-dev-views.js`: `31.686 B → 35.089 B`), `SalariosVisao` e `RankingView` (`12-views-club-salarios-rank.js`: `34.180 B → 38.504 B`).
- **E4B — Motion Flagship (`.ai-docs/11`):**
  - `public/styles/obsidian-v2.css` (`47.341 B → 47.743 B`): durações `280ms` out / `860ms` in / `480ms` modal-in / `280ms` modal-out / `300ms` hover / `420ms` sidebar / `680ms` theme, `.stagger-1..6` (`45ms` passo) e `prefers-reduced-motion` cobrindo `.stagger-1..6`.
  - `public/js/02-theme-nav-icons.js` (`18.140 B`, mesmo byte count): `usePresence` padrão `280ms` e `useDeferredRoute` sincronizado (`280ms` out / `880ms` in).
  - `public/styles/moneyball.css` (`12.635 B → 12.955 B`) e `public/styles/dev-ioa.css` (`11.359 B → 11.683 B`): animações GPU-only (`opacity`/`transform`, zero `backdrop-filter`, zero blur) em modais.
- **Intocáveis `0 B` diff confirmados:** `04-engine-v6.js` (`39.284 B`), `07-engine-v66-dna.js` (`19.245 B`), `10-views-market-dados.js` (`46.190 B`), `11-views-tactics-campo.js` (`28.655 B`), `hub-shell.css` (`7.367 B`), `hub-bridge.css` (`4.113 B`), `.ai-docs/{04,07}`, `vite.config.ts`, `package.json`, `tsconfig.json`, `src/**`.

### Rodada 7 / Etapa E5 (`2026-12-27`) — Protocolo Refino Flagship + Saneamento pós-R6
- **Passo 0 — Saneamento estrutural:**
  - `23-dev-views.js`: `useMemo` em `DevDossierModal` movido acima do `if(!player)return null;` (fim do risco de React `#310`).
  - Hierarquia `z-index` unificada: `.modal-bg` `55`, `.mb-modal-bg` (`moneyball.css`) e `.dev-modal-bg` (`dev-ioa.css`) `58`, `.color-popover` `60`, `.drawer-bg` `65`, `.cmd-modal-bg` (`obsidian-v2.css`) `80`, `.chart-tooltip` `95`.
- **Arquivos criados:**
  - `.ai-docs/12-protocolo-refino-nomenclatura.md` (`9.928 B`) — contrato de revelação progressiva em 3 camadas e tabela De → Para canônica.
  - `public/js/27-ui-glossary.js` (`10.179 B`) — `FluScoutGlossary` congelado (`MODULES`, `DEV`, `MB`, `FM`, `BRIDGE`, `XLSX_HEADERS`) e formatadores (`resolveDevColLabel`, `formatMissingInput`, `formatConsAdjustment`).
- **Refinamento Flagship & Revelação Progressiva (`<details>`):**
  - `index.html` (`4.490 B → 4.570 B`): `<title>` limpo, carga síncrona de `27-ui-glossary.js` logo após `01-core-utils-parsers.js` (`01, 27, 02..12, 14..26, 13`) e checagem de `FluScoutGlossary` em `pe_boot_retry`.
  - CSS: `obsidian-v2.css` (`47.743 B → 47.768 B`), `moneyball.css` (`12.955 B → 13.433 B`, `.mb-details`), `dev-ioa.css` (`11.683 B → 12.165 B`, `.dev-details`).
  - Desenvolvimento (`21`: `31.838 B → 31.753 B`, `22`: `14.230 B → 14.092 B`, `23`: `35.089 B → 37.834 B`): rótulos `Base Atual`, `Oportunidade`, `Teto Realizável`, `Margem de Evolução`, `Complementar`; dobra `<details class="dev-details">` na sub-aba `Dados & Fórmulas` e opcional em `DevDossierModal`; `.xlsx` com abas `<= 31` chars e cabeçalhos limpos.
  - Mercado (`18`: `44.929 B → 44.916 B`, `19`: `17.665 B → 17.685 B`, `20`: `60.437 B → 63.115 B`): `Análise de Mercado`, `Equilíbrio Ideal` / `Proximidade ao Topo`, `Achado` / `Elite` / `Melhores da Faixa`, quadrantes (`Alto Retorno` / `Investimento Alto` / `Aposta Acessível` / `Baixo Retorno`), sub-abas (`Perfis & Pesos`, `Custo-Benefício`, `Favoritos`, `Contratos`, `Qualidade dos Dados`, `Ajustes`), remoção das pills de engenharia no topo e dobra `<details class="mb-details">` em `Qualidade dos Dados` + dossiê.
  - Shell & Módulos Integrados (`02`: `18.140 B → 18.145 B`, `06`: `17.277 B → 17.279 B`, `08`: `67.098 B → 67.382 B`, `09`: `54.342 B → 54.247 B`, `12`: `38.504 B → 38.894 B`, `13`: `25.529 B → 25.431 B`, `16`: `17.655 B → 16.331 B`, `24`: `10.295 B → 10.307 B`, `25`: `17.187 B`): badges `Elenco`/`Mercado`/`Desenvolvimento`, `Busca Rápida (Ctrl+K)` em `.cmd-modal-bg`, `Ranking do Elenco`, `Setor reduzido` / `Referência estimada` / `Goleiro (padrão)`, dobra `<details class="mb-details">` no `Guia Estatístico` (`MethodologyDrawer`), `Central de Planilhas & Análises` e `.xlsx` de Ranking limpo.
- **Intocáveis `0 B` diff confirmados (15 arquivos):** `04-engine-v6.js` (`39.284 B`), `07-engine-v66-dna.js` (`19.245 B`), `10-views-market-dados.js` (`46.190 B`), `11-views-tactics-campo.js` (`28.655 B`), `14-hub-storage-idb.js` (`12.779 B`), `15-shared-finance-codec.js` (`8.879 B`), `17-sheetjs-lazy-loader.js` (`7.493 B`), `26-offline-xlsx-export.js` (`18.689 B`), `hub-shell.css` (`7.367 B`), `hub-bridge.css` (`4.113 B`), `.ai-docs/{04,07}`, `vite.config.ts`, `package.json`, `tsconfig.json`.
