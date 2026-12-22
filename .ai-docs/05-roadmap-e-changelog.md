# 05 — Roadmap e Changelog (`v5 → v6+`)

## Status Atual
- **Versão em execução:** **`v6.0` Funcional (TRAVA COMPLETA R1–R5)** em `/index.html` (identidade, parser, multi-clube, `SERIE_A_REF`, dispersão honesta, `posCat` híbrido, `extract` v6, eixos compostos, fallback `GOL`, motor 3 camadas `Idx Liga`/`Idx Pos`/`Idx Geral`/`OVR 93–96`, cortes `75/58/48`, `schemaVer = 6`, `_impRev`, wiring multi-clube completo, `computeBudgetSummary`, `CompareModal` cruzado, `PlayerModal → d.buy`, `ParetoChart + Mercado` e `MethodologyDrawer v6.0`).
- **Rodada concluída:** **Rodada 5 (`P5` + `P6`)** — Wiring Multi-Clube, `PlayerModal`/`CompareModal`, Bugs Financeiros, `MethodologyDrawer` & **Trava `v6.0` Funcional**.
- **PRÓXIMA ETAPA:** **Rodada 6 — Design v2 Fase A (`Obsidian Club OS`)** *(ler `01-filosofia-e-regras.md` + `06-protocolo-design-v2.md` antes de editar; substituir Lei #1 `v5` pela Lei #1 `v2`)*.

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
- **R6 (`v6.5` Design Fase A — Obsidian Club OS)** *(especificação congelada em `.ai-docs/06-protocolo-design-v2.md`)*
  - Lei #1 v2 (substituirá congelamento `v5`), extração automática de cores pela ID (3 camadas: Canvas K-Means + preset Fluminense `#870A28`/`#00613C`/`#FFFFFF` + override manual), 60-30-10 dinâmico sobre obsidian, Liquid Glass óptico desktop (`feDisplacementMap` + fallback `@supports`), sidebar retrátil flutuante, dock mobile, 6 super-abas (`Início`, `Formação`, `Salários`, `Desempenho`, `Mercado`, `Campo Tático`) e animações (`220ms` out / `580ms` in).
- **R7 (`v6.5` Design Fase B — Obsidian Club OS)** *(especificação congelada em `.ai-docs/06-protocolo-design-v2.md`)*
  - Caixas saltadas (bordas diagonais, sombras 3 camadas, corner glow), novo `Início` (Hero KPIs + Raio-X da Formação + Trilho de Alertas), `Command Palette (Ctrl+K)`, Carta FIFA tilt 3D, drawers `Clube & Regras` / `Guia`.
- **R8 (`v7.0` Gráficos Fase A — Telemetry Studio)** *(especificação congelada em `.ai-docs/07-protocolo-graficos-v7.md`)*
  - `deriveChartPalette()`, `<ChartTooltip>` Liquid Glass, Teia v2 (Nítida/Suave), Pizza Radial de Percentis, Espectro Bipolar de DNA, Diverging Z-Score vs. Série A, Dotted Arc Gauge & LED Bars.
- **R9 (`v7.0` Gráficos Fase B — Telemetry Studio)** *(especificação congelada em `.ai-docs/07-protocolo-graficos-v7.md`)*
  - Pareto 2.0 (morphing + overlay mercado), Beeswarm/Strip Formação, Curva Idade × Retorno vs. Salário, Hyper Bar Matrix (Folha vs. Entrega), Muro de Vencimentos, Diverging Simulator Bars, Delta Preview no Mercado, cross-highlighting e auditoria GPU.
- **R10+ (`v8+`) — Backlog Estratégico** *(futuro)*
  - Histórico multi-temporada via múltiplos JSONs, export PNG de gráficos individuais, `buildXI` inteligente por `Idx`/`OVR`, `d.tac[k].i` estável por UUID, `autoFill` separando pontas (`MAD`/`MAE`), substituição de `structuredClone` global.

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
- **TRAVA:** **`v6.0` Funcional CONCLUÍDA.** Próxima etapa: Rodada 6 — Design v2 Fase A (`Obsidian Club OS`).
