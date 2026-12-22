# 05 — Roadmap e Changelog (`v5 → v6+`)

## Status Atual
- **Versão em execução:** Baseline **`v5` + Rodada 2 (`P1`) + Rodada 3 (`P2 parte 1` + `P4`)** em `/index.html` (fundação de identidade, parser, multi-clube, `SERIE_A_REF`, dispersão honesta, `posCat` híbrido, `extract` v6, eixos compostos padronizados e fallback `GOL`; fórmulas da R4, financeiro da R5 e CSS 100% intocados).
- **Rodada concluída:** **Rodada 3 (`P2 parte 1` + `P4`)** — `SERIE_A_REF`, Estatística Base, Eixos Compostos, `posCat` Híbrido & Fallback `GOL`.
- **Próximo passo:** Aguardando aprovação e início da **Rodada 4**.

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
- **R4 (`P2 parte 2` + `P3`) — Motor 3 Camadas `v6` & Performance** *(pendente)*
  - `Idx Liga`, `Idx Pos` (com `N < 2` → `100% Idx_Liga` e piso `σ` em `N = 2`), `Idx Geral` (`45/25/20/10`), `Score_Nota`/`Score_Min`, `M_ref = 390`, cortes `75/58/48`, recalibração do teto `OVR` (`93–96` atingível) e isolamento de `useMemo`.
- **R5 (`P5` + `P6`) — Wiring Multi-Clube, Finanças & Textos** *(pendente)*
  - Wiring completo de `squadPool`/`marketPool` nos módulos, `ageFilter` em `OverviewBento`, `PlayerModal → Compras Planejadas`, `CompareModal` cruzado, correções financeiras (`$$`, `gLoan`, `d.vS`, `pctSal`), textos/badges/`MethodologyDrawer`.
- **R6 (`v6.5` Design Fase A — Obsidian Club OS)** *(pendente)*
  - Lei #1 v2 (substituirá congelamento `v5`), extração automática de cores pela ID (3 camadas: Canvas K-Means + preset Fluminense `#870A28`/`#00613C`/`#FFFFFF` + override manual), 60-30-10 dinâmico sobre obsidian, Liquid Glass óptico desktop (`feDisplacementMap` + fallback `@supports`), sidebar retrátil flutuante, dock mobile, 6 super-abas (`Início`, `Formação`, `Salários`, `Desempenho`, `Mercado`, `Campo Tático`) e animações (`220ms` out / `580ms` in).
- **R7 (`v6.5` Design Fase B — Obsidian Club OS)** *(pendente)*
  - Caixas saltadas (bordas diagonais, sombras 3 camadas, corner glow), novo `Início` (Hero KPIs + Raio-X da Formação + Trilho de Alertas), `Command Palette (Ctrl+K)`, Carta FIFA tilt 3D, drawers `Clube & Regras` / `Guia`.
- **R8 (`v7.0` Gráficos Fase A — Telemetry Studio)** *(pendente)*
  - `deriveChartPalette()`, `<ChartTooltip>` Liquid Glass, Teia v2 (Nítida/Suave), Pizza Radial de Percentis, Espectro Bipolar de DNA, Diverging Z-Score vs. Série A, Dotted Arc Gauge & LED Bars.
- **R9 (`v7.0` Gráficos Fase B — Telemetry Studio)** *(pendente)*
  - Pareto 2.0 (morphing + overlay mercado), Beeswarm/Strip Formação, Curva Idade × Retorno vs. Salário, Hyper Bar Matrix (Folha vs. Entrega), Muro de Vencimentos, Diverging Simulator Bars, Delta Preview no Mercado, cross-highlighting e auditoria GPU.
- **R10+ (`v8+`) — Backlog Estratégico** *(futuro)*
  - Histórico multi-temporada via múltiplos JSONs, export PNG de gráficos individuais, `buildXI` inteligente por `Idx`/`OVR`, `d.tac[k].i` estável por UUID, `autoFill` separando pontas (`MAD`/`MAE`), substituição de `structuredClone` global.

---

## Dívidas e Bugs da `v5` Já Diagnosticados

### Financeiro & Simulador *(PENDENTES — Rodada 5)*
- **`$$` na `.sim-bar`** (`MovementSection`): literal `($${fCompact(totEcoAnnual,cur)}/ano)` imprime cifrão duplo (`$$`) na interface.
- **`gLoan` subtraído em vez de receita** (`MovementSection` e `App`): `taxaEmpGasto` / `gLoan` é tratado como saída negativa no balanço (`bal = verbaGerada - gBuy - gLoan`), quando taxa de empréstimo recebido deveria somar como receita.
- **`d.vS` com duplo papel** (`OverviewBento` e `App`): usado tanto como **teto salarial** quanto como **verba livre** somada em `saldoTotalDisp = (vT + vS*mult) + bal`.
- **`pctSal` sem clamp `0–100`** (`MovementSection` e `App`): input aceita qualquer valor numérico sem limitar `pctSal` via `clamp(..., 0, 100)` no cálculo de `ecoLoan`.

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
- **`structuredClone` global a cada tecla** (`App` / `u`): clona o objeto `plans` inteiro a cada keystroke. *(R4 / R10+)*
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

