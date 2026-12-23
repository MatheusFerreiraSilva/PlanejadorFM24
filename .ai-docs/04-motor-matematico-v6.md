# 04 — Motor Matemático (`v5` Histórico → `v6` ATIVO NA RODADA 4)

---

## A) Baseline Histórico `v5` (SUBSTITUÍDO NAS RODADAS 3–4 — mantido apenas como referência)

### 1. `SECTOR_SPEC` (Pilares e Pesos Intra-Setor para `Idx Pos`)
Extraído literalmente de `index.html`:

| Setor | Rótulo | Pilares (`k`: `l`, peso `w`) |
|---|---|---|
| `g` | `Goleiros (GR)` | `xgp`: Gols Evitados /90 (xGP) (`0.40`) · `df`: % Defesas (`0.30`) · `csPct`: Taxa Clean Sheets (`0.20`) · `med`: Nota Média (`0.10`) |
| `zag` | `Zagueiros (ZAG)` | `airPct`: Eficiência Aérea (%) (`0.30`) · `def90`: Ações Defensivas /90 (`0.25`) · `tkPct`: Eficiência Desarme (%) (`0.20`) · `prog90`: Passes Progressivos /90 (`0.15`) · `med`: Nota Média (`0.10`) |
| `lat` | `Laterais & Alas (LAT)` | `cre90`: Criação /90 (PD + OCG) (`0.25`) · `prog90`: Passes Progressivos /90 (`0.25`) · `def90`: Ações Defensivas /90 (`0.25`) · `prc90`: Pressões Concluídas /90 (`0.15`) · `med`: Nota Média (`0.10`) |
| `vol` | `Volantes (VOL)` | `def90`: Ações Defensivas /90 (`0.30`) · `prog90`: Passes Progressivos /90 (`0.25`) · `prPct`: Eficiência Pressão (%) (`0.20`) · `cre90`: Criação /90 (PD + OCG) (`0.15`) · `med`: Nota Média (`0.10`) |
| `mei` | `Meias Centrais & Armadores (MEI)` | `cre90`: Criação /90 (PD + OCG) (`0.30`) · `prog90`: Passes Progressivos /90 (`0.25`) · `def90`: Ações Defensivas /90 (`0.15`) · `prc90`: Pressões Concluídas /90 (`0.15`) · `med`: Nota Média (`0.15`) |
| `pon` | `Pontas & Extremos (PON)` | `fnt90`: Dribles (Fintas) /90 (`0.25`) · `cre90`: Criação /90 (PD + OCG) (`0.25`) · `xgxa90`: xG + xA /90 (`0.20`) · `npgA90`: npG + Assistências /90 (`0.15`) · `med`: Nota Média (`0.15`) |
| `ata` | `Centroavantes (ATA)` | `npgA90`: npG + Assistências /90 (`0.35`) · `xgxa90`: xG + xA /90 (`0.25`) · `finEff90`: Eficiência Finaliz. (G - xG) /90 (`0.15`) · `fnt90`: Dribles (Fintas) /90 (`0.10`) · `med`: Nota Média (`0.15`) |

### 2. `OVR_WEIGHTS` e Eixos Hexagonais (`v5`)
- `HEX_AXES_OUT`: `FIN` (Finalização), `CRI` (Criação), `PAS` (Passe & Prog.), `DRI` (Drible & 1v1), `DEF` (Defesa & Aéreo), `INT` (Intensidade & Nota).
- `HEX_AXES_GK`: `REF` (% Defesas), `XGP` (Gols Evitados/90), `SEG` (% Clean Sheets), `JOG` (% Passe), `AER` (% Domínio Aéreo), `CON` (Regularidade).

```js
const OVR_WEIGHTS={
 ata:{FIN:0.34,CRI:0.14,PAS:0.10,DRI:0.16,DEF:0.06,INT:0.20},
 pon:{FIN:0.22,CRI:0.24,PAS:0.14,DRI:0.22,DEF:0.04,INT:0.14},
 mei:{FIN:0.14,CRI:0.28,PAS:0.24,DRI:0.14,DEF:0.06,INT:0.14},
 vol:{FIN:0.06,CRI:0.12,PAS:0.26,DRI:0.08,DEF:0.30,INT:0.18},
 lat:{FIN:0.06,CRI:0.20,PAS:0.22,DRI:0.12,DEF:0.24,INT:0.16},
 zag:{FIN:0.04,CRI:0.04,PAS:0.20,DRI:0.04,DEF:0.48,INT:0.20},
 g:{REF:0.28,XGP:0.28,SEG:0.16,JOG:0.08,AER:0.06,CON:0.14}
};
```

### 3. Fórmulas Literais Vigentes (`v5`)
- **Elegibilidade base do setor:**
  - `effThr = maxMin > 0 ? Math.min(minThr, Math.max(60, Math.round(maxMin * 0.25))) : minThr` (default `minThr = 270`, `mRef = 450`).
  - `refPool = subRef.length >= 2 ? subRef : subAll`.
- **Z-score intra-setor limitado:**
  - `if (st.n < 2 || st.sd < 1e-6) return 50;`
  - `z = clamp((raw - st.mu) / st.sd, -2.0, 2.0)`
  - `zBase = clamp(50 + 22 * z, 0, 100)`
- **Agregação (`idxRaw`):** suporta `weighted` (soma ponderada de `zBase`), `topsis` (proximidade relativa `cStar * 100`) e `euclidean` (`(1 - dist / maxDist) * 100`).
- **Camada 1 — `Idx Pos`:**
  ```js
  cMin = mins / (mins + M_ref)
  idxPos = Math.round(clamp(48 + cMin * (idxRaw - 48), 0, 100))
  ```
- **Camada 2 — `Idx Geral`:**
  ```js
  scNota = hasMed ? clamp(55 + ((med - 6.80) / 0.60) * 35, 0, 100) : 50
  scMin = clamp((mins / Math.max(maxMin, 900)) * 100, 0, 100)
  idxGeral = Math.round(clamp(0.45 * idxPos + 0.30 * scNota + 0.25 * scMin, 0, 100))
  ```
- **Cortes `getMgmtTier` (`v5`):**
  - `ger >= 75`: `Pilar` (`bdg bdg-pilar`)
  - `ger >= 58`: `Titular / Rotação` (`bdg bdg-tit`)
  - `ger >= 42`: `Observação` (`bdg bdg-obs`)
  - `ger < 42`: `Negociável` (`bdg bdg-neg`)
- **Camada 3 — `OVR FIFA`:**
  ```js
  extScale(val, floorRef, avgRef, eliteRef):
    if val is null/undefined/NaN => return 73
    if val <= avgRef => clamp(52 + Math.max(-0.35, (val - floorRef) / (avgRef - floorRef)) * 21, 45, 73)
    else => clamp(73 + Math.min(1.18, (val - avgRef) / (eliteRef - avgRef)) * 22, 73, 99)

  cOvr = (mins + 0.35 * M_ref) / (mins + M_ref)
  rawOvr = sum(p.raw * OVR_WEIGHTS[c][p.k])
  compOvr = rawOvr > 85 ? 85 + (rawOvr - 85) * 0.72 : rawOvr
  ovr = Math.round(clamp(67 + cOvr * (compOvr - 67), 45, 99))
  ```
  - Cada pilar exibido no radar usa `damp(raw) = Math.round(clamp(67 + cOvr * (raw - 67), 45, 99))`.
  - Na `v5`, `rawOvr` usa os `p.raw` **arredondados** (`Math.round(rawP[ax.k])`), enquanto o radar exibe `damp(rawP[ax.k])`.

### 4. Âncoras `extScale` Vigentes (`v5`)
- **Goleiro (`g`):** `REF (df)`: `58 / 72 / 84` · `XGP`: `-0.25 / 0.05 / 0.42` · `SEG (csPct100)`: `15 / 34 / 55` · `JOG (pasPct100)`: `60 / 78 / 92` · `AER (airPct100)`: `50 / 75 / 95` · `CON (med)`: `6.45 / 6.82 / 7.35`.
- **Linha (`outfield`):**
  - `FIN = 0.45*finGoal + 0.35*finXg + 0.20*finRem` (`remPct100`: `24/40/58`).
  - `CRI = 0.50*criVol + 0.35*criXa + 0.15*criCrz` (`crzPct100`: `14/26/42`).
  - `PAS = hasProg ? 0.55*pasProg + 0.45*pasAcc : pasAcc` (`pasPct100`: `70/82/93`).
  - `DRI = hasFnt ? driFnt : round(0.6*pasProg + 0.4*73)`.
  - `DEF`: zagueiro `0.40*defAct + 0.25*defTk + 0.35*defAir`; demais `0.50*defAct + 0.30*defTk + 0.20*defAir` (`tkPct100`: `55/74/90`, `airPct100`: `38/58/78`).
  - `INT = 0.45*intPrc + 0.55*intMed` (`prc90`: `4.0/11.0/20.0`, `med`: `6.45/6.85/7.55`).
- **Imputações silenciosas existentes na `v5` (a revisar na `v6`):** `df: 70`, `airPct: 55`, `tkPct: 70`, `prPct: 35`, `extScale(null) => 73`, `med fallback: 6.75`.

---

## B) Constantes Empíricas Fixas da Série A (`SERIE_A_REF`) — Para Entrar na `v6`

Amostra de referência: **`N = 337`**, corte **`≥ 392'`**, mediana **`1.126'`**.
*(Porcentagens sempre em escala `0–100`, ex.: `76.3`, nunca misturar com `0.763`.)*

| Setor | N | npG+Ast/90 | xG+xA/90 | PassD+OCG/90 | Passes C/90 | % Passe | Poss Con/90 | Poss Perd/90 | Fintas/90 | Sprints/90 | Des+Int+Blq/90 | % Desarme | % Aéreo | Press Conc/90 | Nota Média |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `g` (GOL) | 23 | 0.00 | 0.00 | 0.06 | 19.73 | 76.3 | 4.81 | 6.00 | 0.00 | 0.08 | 0.15 | null | null | 0.00 | 7.00 |
| `zag` (ZAG) | 70 | 0.08 | 0.11 | 0.49 | 37.72 | 90.8 | 13.04 | 5.17 | 0.29 | 6.40 | 4.19 | 75.9 | 70.0 | 1.47 | 6.91 |
| `lat` (LAT) | 62 | 0.17 | 0.22 | 1.59 | 45.53 | 88.0 | 12.20 | 11.30 | 1.52 | 14.61 | 5.94 | 79.7 | 54.1 | 2.71 | 6.93 |
| `vol` (VOL) | 66 | 0.25 | 0.29 | 1.54 | 47.44 | 89.3 | 10.24 | 7.98 | 0.76 | 10.22 | 4.17 | 75.3 | 44.7 | 2.86 | 6.93 |
| `mei` (MEI) | 32 | 0.41 | 0.40 | 1.94 | 33.49 | 86.6 | 7.75 | 11.88 | 1.56 | 10.62 | 3.50 | 75.9 | 28.1 | 2.72 | 6.94 |
| `pon` (PON) | 39 | 0.46 | 0.43 | 1.95 | 30.85 | 85.2 | 6.02 | 14.47 | 3.16 | 12.26 | 4.31 | 79.4 | 26.6 | 3.10 | 7.06 |
| `ata` (ATA) | 45 | 0.53 | 0.50 | 1.22 | 23.23 | 86.2 | 4.18 | 12.60 | 1.72 | 8.64 | 3.15 | 76.9 | 27.9 | 2.23 | 6.99 |

---

## C) Status do Motor `v6` (Rodadas 2, 3 e 4 — ATIVO EM `/index.html`)

### Status de Parser & Colunas Preparadas na Rodada 2 (`P1`)
- `'rem %'` (e aliases de pontaria) isolado exclusivamente em `rempct` (removido de `remon`).
- `xgp90` (estritamente `/90`) separado de `xgp` (acumulado); `getMetricPer90` aplicado sem dupla divisão por `mins/90`.
- `gms` sem fallback `|| 1`: `csPct100` e `Dados.gk_cs` retornam `null` quando `gms <= 0`.
- Novas chaves mapeadas e retidas pela whitelist: `possCon` / `possCon90`, `possPerd` / `possPerd90`, `blq` / `blq90`, `sprints` / `sprints90`, além de `psc90` e demais `/90` paralelas.

### ATIVOS DESDE A RODADA 3 (`P2 parte 1` + `P4`)
1. **`SERIE_A_META` & `SERIE_A_REF`:** médias empíricas fixas no código (`N = 337`, corte `≥ 392'`, mediana `1.126'`, escala `0–100`); métricas ausentes em `overall serie a.html` (`remPct`, `xa90`, `crzPct`, `prog90`, `dfPct`, `xgp90`, `csPct`) ficam explicitamente `null`.
2. **`LEGACY_V5_ANCHORS` (`source: 'v5-anchor'`):** isoladas exclusivamente para métricas ausentes quando exportadas por HTMLs futuros.
3. **`SERIE_A_EST_SD` (`source: 'estimated-fallback'`) & `MIN_SD`:** dispersões heurísticas por setor usadas apenas quando não há pool multi-clube `N_setor >= 15` — nunca rotuladas como empíricas.
4. **`computeLeagueDistribution(leaguePool, minMins, impMode, isLeagueOverride)`:**
   - Multi-clube com `N_setor >= 15`: calcula `sdReal` (amostral `N-1`, com piso `MIN_SD`), `muLive`, `p10`, `p50`, `p85`, `p92` (interpolação linear) e marca `sigmaSource: 'empirical-league'`. Centro `μ` permanece fixo em `SERIE_A_REF` (quando não-`null`, Lei #2).
   - Clube único ou `N_setor < 15`: usa `SERIE_A_EST_SD`, `percentiles: null`, `sigmaSource: 'estimated-fallback'`. Para `possRetPct`, deriva aproximação `getApproxPossRetRef(sec)` (`muSource: 'approx-ratio-of-means'`).
5. **`posCat(posStr)` híbrido:** remove parênteses antes de testar tokens de defesa (`D`) para não confundir `(D)` (lado direito); regra híbrida classifica `MO + PL/ATA/ST` sem `M` puro, sem volância e sem defesa como `'ata'` (ex.: `'MO (DE), PL (C)' → 'ata'`, enquanto `'M/MO (D), PL (C)' → 'pon'`).
6. **`extract` v6 (honestidade estatística):**
   - Removidas imputações fixas (`med = 6.75`, `tkPct = 70%`, `airPct = 55%`, `prPct = 35%`, `df = 70%`). Ausentes viram `null`.
   - `possRetPct` (`100 * possCon / (possCon + possPerd)`) e `possNet90` (`possCon90 - possPerd90`). Sem `0/0 = NaN`.
   - `def90` inclui `Blq/90` quando presente (`hasBlq`).
   - Suavização Beta-Binomial **leve** (`k = 5`, puxando para `SERIE_A_REF[cat]`) em `tkPct` e `airPct` **somente** quando numerador + tentativas (`> 0`) existem; coluna `%` direta não é suavizada; ausência vira `null`.
   - `datasetFlags`: `{ hasProg, hasBlq, hasGkAdv, hasPoss, hasSprints, gkAdvPresent }`.
7. **Padronização sub-métrica, renormalização & cobertura:**
   - `scaleSubToRadar(val, mu, sd, k = 11.5)`: `z = clamp((val - mu) / sd, -2.6, +2.6)` → `clamp(73 + z * 11.5, 45, 99)` (`μ = 73.0`, `+1σ = 84.5`, `+2σ = 96.0`, `P10 ≈ 58.0`; `null` se ausente — zero `73` fantasma!).
   - `scaleSubToZ(val, mu, sd, cap = 2.0)`: retorna `null` se ausente.
   - `combineWeightedWithRenorm(items)`: renormaliza apenas sobre itens finitos, devolvendo `{ score, cov: { usedW, totalW, ratio, missing, status } }`.
8. **Eixos compostos padronizados (`HEX_AXES_OUT_V6` + `con90`):**
   - **`CON`** (`con90` no `Idx Pos` substituindo `prog90` quando `!hasProg`, e eixo `CON` no radar): `0.45 * psc90 + 0.35 * passPct + 0.20 * possRetPct`.
   - **`FIN`**: `0.45 * npga90 + 0.35 * xgxa90 + 0.20 * remPct`.
   - **`CRI`**: `0.55 * cre90 + 0.30 * xa90 + 0.15 * crzPct`.
   - **`DRI` (`MOB`)**: `0.65 * fnt90 + 0.35 * sprints90`.
   - **`DEF`**: `0.45 * def90 + 0.30 * tkPct + 0.25 * airPct`.
   - **`INT`**: `0.45 * prc90 + 0.55 * med` (flag `'int-med-only'` sem `prc90`).
9. **Fallback dinâmico `GOL` (`!hasGkAdv`):** `SECTOR_SPEC_GK_FALLBACK` (`0.50 * med + 0.30 * passPct + 0.20 * possRetPct`), `gkFallback: true`, `gkNote` explícito; eixos `REF`/`XGP`/`SEG` ficam `null` sem quebrar `RadarHexSVG`, `DualRadarHexSVG` ou `OVR`. Quando `hasGkAdv === true`, mantém `SECTOR_SPEC.g` da `v5` (`xgp90 0.40`, `dfPct 0.30`, `csPct 0.20`, `med 0.10`) com renormalização.

### ATIVOS NA RODADA 4 (`P2 parte 2` + `P3`)
1. **Defaults unificados + migração `schemaVer = 6`:** `minMins = 390`, `mRef = 390`, `_impRev = 0`. Em `norm(d)`, quando `!d.schemaVer || d.schemaVer < 6`, migra apenas `mRef === 450 → 390` e `minMins === 270 → 390`, preservando valores customizados (ex.: `600`).
2. **Isolamento de 3 pools em `calcScores`:** `squadPool` (`isMarket: false`), `marketPool` (`isMarket: true`, **nunca** contamina `mu_club` / `sd_eff_club`) e `leaguePool` (`SERIE_A_REF` + `leagueDist`). Retorno inclui `byId`, `squadScores`, `marketScores` e `metaV6` expandido.
3. **Piso anti-explosão para `N = 2`:** `std` amostral (`n - 1`) com `sd_eff = Math.max(sd_club, 0.50 * sd_liga)`.
4. **Âncoras ideais fixas no espaço Z (`±2.0 * w_norm`):** `topsis` e `euclidean` usam `vPlus = 2.0 * wn` e `vMinus = -2.0 * wn` (sem colapsar para `100 vs. 0` quando `N = 2`).
5. **Camada 1 — `Idx_Liga` & `Idx_Pos` (sem blend 50/50):**
   ```js
   cMin = mins > 0 ? mins / (mins + M_REF) : 0
   idxLiga = idxLigaRaw !== null ? Math.round(clamp(48 + cMin * (idxLigaRaw - 48), 0, 100)) : null
   idxTime = (!isMarket && hasClubRef && idxTimeRaw !== null) ? clamp(48 + cMin * (idxTimeRaw - 48), 0, 100) : null
   ```
   - `isMarket` → `idxPos = idxLiga` (`idxPosSource: 'market-league'`).
   - `squadPool` com `subClubRef >= 2` → `idxPos = Math.round(idxTime)` (`'club'`).
   - `squadPool` com `subClubRef < 2` → `idxPos = idxLiga` (`'league-fallback-n1'`).
   - `0` pilares válidos → `null` (`'no-data'`).
6. **Camada 2 — `Score_Nota`, `Score_Min` adaptativo & `Idx_Geral`:**
   ```js
   muNota = SERIE_A_REF[sec]?.med ?? 6.95
   scoreNotaRaw = hasMed ? clamp(50 + ((med - muNota) / 0.65) * 45, 0, 100) : null
   isEarlySeason = rawMaxMinSquad > 0 ? rawMaxMinSquad < 900 : rawMaxMinLeague < 900
   minBench = rawMaxMin >= 900 ? rawMaxMin : Math.max(rawMaxMin, 270)
   scoreMinRaw = minBench > 0 ? clamp((mins / minBench) * 100, 0, 100) : 0
   // combineWeightedWithRenorm (null se idxLiga, idxPos e scoreNotaRaw forem todos null)
   Idx_Geral = 0.45 * Idx_Liga + 0.25 * Idx_Pos + 0.20 * Score_Nota + 0.10 * Score_Min
   ```
7. **Cortes `getMgmtTier(ger)` unificados (`75 / 58 / 48`):**
   - `ger === null` → `Sem Dados`
   - `ger >= 75` → `Pilar` (`bdg bdg-pilar`)
   - `ger >= 58` → `Titular / Competitivo` (`bdg bdg-tit`)
   - `ger >= 48` → `Observação` (`bdg bdg-obs`)
   - `ger < 48` → `Substituir` (`bdg bdg-neg`)
   - Thresholds `<42`/`<45` antigos em `OverviewBento`, `MovementSection.detectSellTag` e `Imp` (`posCls`) alinhados para `<48`.
8. **Camada 3 — `OVR FIFA` recalibrado & sincronizado 1:1:**
   ```js
   OVR_ANCHOR = 73
   cOvr = clamp((mins + 0.25 * M_REF) / (mins + 0.55 * M_REF), 0.45, 1.0)
   dampFloat(raw) = clamp(73 + cOvr * (raw - 73), 45, 99)
   // floats não-arredondados entram diretamente em combineWeightedWithRenorm(OVR_WEIGHTS[sec])
   compOvr(x) = x > 86 ? 86 + (x - 86) * 0.85 : x
   ovr = Math.round(clamp(compOvr(ovrRaw), 45, 99))
   ```
   - Fallback `GOL` (`!hasGkAdv`) renormaliza apenas sobre eixos não-`null` em float (`gkFallback: true`).
   - Código morto `extScale` removido.
9. **Performance (`_impRev`):** `useMemo` de `calcScores` em `App` depende de `[d._impRev, d.imp?.length, d.minMins, d.idxMethod, d.mRef, d.myClub, d.impMode, d.club, d.homeNat]`, eliminando recálculos em digitação fora de `d.imp`.
10. **Auditoria de Trava `v6.0` (Rodada 5):** todas as fórmulas acima permanecem **100% intactas**; apenas os textos de `MethodologyDrawer`, `PlayerModal`, `Imp`, `<title>` e default de `computeLeagueDistribution(..., minMins=390)` foram sincronizados com a `v6.0` funcional.

---

## D) Tabela de Sanidade / Benchmark (Fluminense, `N = 14` em `N = 337`)

| Atleta | Setor | Minutos | Nota Média | Salário | `Idx Pos` | `Idx Ger` | `OVR` | Rótulo de Sanidade |
|---|---|---:|---:|---:|---:|---:|---:|---|
| José Manuel López | ATA | 1.562' | 7,83 | 124k € | 84 | 86 | 82 | Pilar Absoluto |
| Facundo Bernal | VOL | 1.416' | 7,39 | 30,5k € | 81 | 84 | 81 | Pilar / Líder Pareto |
| Guilherme Arana | LAT | 1.680' | 7,62 | 137k € | 78 | 82 | 80 | Pilar |
| Guga | LAT | 1.499' | 7,56 | 62k € | 74 | 79 | 78 | Pilar / Custo-Benefício |
| Martinelli | VOL | 1.750' | 7,22 | 67,5k € | 73 | 78 | 78 | Pilar |
| Tomás Conechny | PON | 1.315' | 7,36 | 53k € | 69 | 75 | 77 | **Pilar** (alinhado ao corte `>= 75`) |
| S. Ramos Mingo | ZAG | 1.775' | 6,97 | 54,5k € | 72 | 72 | 76 | **Titular / Competitivo** (alinhado ao corte `58–74`) |
| Hércules | VOL | 1.350' | 7,12 | 59k € | 58 | 68 | 75 | Rotação de Luxo |
| Mateo Coronel | ATA | 419' | 7,39 | 65,5k € | 56 | 64 | 76 | Observação Positiva |
| Santiago Núñez | ZAG | 1.363' | 7,01 | 141k € | 55 | 62 | 74 | Alerta Salarial |
| Igor Gomes | MEI | 1.662' | 7,10 | 101k € | 54 | 60 | 74 | Candidato a Upgrade |
| Denivys | GOL | 1.620' | 6,93 | 5k € | 49 | 52 | 72 | Observação |
| Praxedes | VOL | 402' | 6,98 | 54k € | 39 | 45 | 71 | Substituir / Negociável |
| Igor Rabello | ZAG | 590' | 6,90 | 68,5k € | 36 | 43 | 70 | Substituir / Negociável |

---

## E) Camada Analítica `v6.6` — Profundidade & DNA Tático *(sobre `v6.0` congelado)*
*Nota: nenhuma fórmula, peso ou constante `v6.0` acima (`calcScores`, `SERIE_A_REF`, `OVR`, `computeBudgetSummary`) foi alterada.*

- **Agregação por camada em Profundidade (`weightedLayerStats` / `computeDepthAnalysis`):**
  - Para cada camada (`Titular`, `Reservas`, `Jovens`), os atletas válidos na métrica escolhida (`idxGeral`, `idxLiga` ou `ovr`) são ponderados pelos respectivos minutos jogados (`mins`).
  - Se todos os atletas válidos da camada somam `0'` minutos, utiliza-se média aritmética simples (`mode: 'unweighted-no-mins'`, badge `"Sem minutos"`).
  - `gapTR = starter.value − reserve.value` (quando ambos presentes).
- **DNA Tático (`computeTacticalDNA`):**
  - Consome diretamente `det.axesDamped` em ponto flutuante (não os inteiros `hexPillars`), ponderado por minutos (ou média simples se `0'`), centrado sobre a referência da Série A (`73`).
  - **Exclusão honesta `GOL` (`gkFallback`):** goleiros sinalizados com `det.gkFallback` não contribuem para o eixo **`DEF`** (`air/tk/def` ausentes no HTML sem métricas avançadas de goleiro), evitando zeros ou notas `73` artificiais.

---

## F) Telemetry Studio `v7.0` — Percentis Mid-Rank, Domínios Bipolares & DNA por Setor *(Rodada 8 Fase A)*
*Nota: nenhuma fórmula ou peso do motor congelado `v6.0` ou `computeDepthAnalysis`/`computeTacticalDNA` (`v6.6`) foi alterado.*

- **Percentis posicionais mid-rank (`buildPosPercentileMaps` / `buildAllPercentileMaps`):**
  - Agrupa atletas deduplicados por `getDetUniqueKey(r, det)` (priorizando `r.id` normalizado) dentro de cada um dos 7 setores (`g`, `zag`, `lat`, `vol`, `mei`, `pon`, `ata`), com dois escopos: `'league'` (`squadScores + marketScores`) e `'squad'` (`squadScores`).
  - Considera pares com `mins >= thr` quando o grupo elegível tem `>= 8` atletas; caso contrário usa todos do setor com `mins > 0`.
  - Fórmula **mid-rank**: `pct = Math.round(clamp(((less + 0.5 * eq) / N) * 100, 1, 99))` (empates idênticos recebem exatamente o mesmo percentil; ordem monotônica garantida).
  - **Honestidade estatística (`N < 8`, `null` e `0'`):**
    - `N < 8` marca `smallSample: true` e exibe badge `"Amostra pequena (N=X)"`.
    - Com apenas `1` par no escopo `'league'`, usa aproximação `normCdfApprox((rawVal - 73) / 11.5)` marcada como `'serie-a-ref-fallback'`.
    - Eixos `null`/`NaN` (ex.: `REF`/`XGP`/`SEG` sem métricas avançadas de GOL) permanecem `pct: null` (`source: 'missing'`), nunca `50`, `0` ou `73`.
    - Atletas com `0'` minutos recebem `zeroMinsWarn: true` e banner explícito na `PercentilePizzaSVG`.
- **Domínios bipolares (`BipolarSpectrumSVG`):**
  - Modo `balance` (equilíbrio interno entre pares opostos `CRI↔FIN`, `CON↔DRI`, `DEF↔INT` ou pares `GOL`): domínio fixo `[-24, +24]` centrado em `0`.
  - Modo `serieA`: domínio `[-28, +28]` em torno da âncora `73` (`clamp(v, 45, 99) - 73`).
  - Modo `duel`: plota `A` e `B` simultaneamente na escala `[45..99]` centrada em `73` com conector e delta `A − B`.
- **DNA Tático por Setor & Conselhos Acionáveis (`computeSectorDNA` / `buildTacticalAdvice`):**
  - Segmenta `computeTacticalDNA` por setor (`ALL`, `ata`, `pon`, `mei`, `vol`, `lat`, `zag`, `g`); apenas no setor `'g'` utiliza eixos `HEX_AXES_GK`.
  - `buildTacticalAdvice` identifica automaticamente gargalos críticos (`avg < 68`) e pontos fortes (`avg >= 78`), mapeando cada déficit ao filtro correspondente em `Mercado → Liga` (`sectorToMarketPos`).

---

## G) Telemetry Studio `v7.0` Fase B — Reconciliação, Curvas & Fronteiras *(Rodada 9)*
*Nota: motor `v6.0` (`calcScores`, `SERIE_A_REF`, `OVR`, `computeBudgetSummary`) e `v6.6` (`computeDepthAnalysis`, `computeTacticalDNA`) permanecem 100% congelados.*

- **Fronteira de Pareto (`computeParetoFrontier`) & Beeswarm determinístico (`computeDeterministicBeeswarm`):** zero `Math.random()`; modo `Idx × Valor` exclui explicitamente `!(valMid > 0)` (exibindo contagem `"Sem valor: X"`); Beeswarm desenha IQR somente em setores com `N >= 4`.
- **Curva Idade × Retorno (`computeAgingBins`):** agrupa o elenco em 6 faixas (`<=20`, `21–23`, `24–26`, `27–29`, `30–32`, `33+`) e traça mediana/banda apenas entre faixas adjacentes com `N >= 4` (nunca ligando lacunas ou inventando série temporal).
- **Muro de Vencimentos (`resolveContractRefDate` / `buildContractBuckets`):** resolve data-base dinâmica (`contractRefYear/Month` → `impDate` → `d.season` → `expYear`), separa `"Sem data"` (`exp_nodate`) de `"≤ 6m"` / `"6–12m"`, aplica deduplicação Venda > Empréstimo no modo `Pós-Simulação` e reconcilia a soma dos buckets com `payrollAct` / `folhaProjetada`.
- **Simulador Divergente (`computeSimDivergingData`):** normaliza variação de folha, % do teto (`cap <= 0 → '—'` sem `Infinity%`), caixa de transferências, vagas estrangeiras, `Idx Geral` médio e contagem ativa respeitando polaridade por métrica.


