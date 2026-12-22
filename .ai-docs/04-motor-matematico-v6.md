# 04 — Motor Matemático (Baseline `v5` → Proposta `v6`)

---

## A) Baseline Vigente na `v5` (EM EXECUÇÃO AGORA)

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

## C) Proposta Alvo `v6` (AINDA NÃO IMPLEMENTADA) & Pendências Matemáticas Abertas

### Status de Parser & Colunas Preparadas na Rodada 2 (Fórmulas `v6` AINDA NÃO ATIVAS)
- **Já corrigido/retido no parser (`HAL` / `DRES` / whitelist `r.x`) para a Rodada 3:**
  - `'rem %'` (e aliases de pontaria) isolado exclusivamente em `rempct` (removido de `remon`).
  - `xgp90` (estritamente `/90`) separado de `xgp` (acumulado); `getMetricPer90` aplicado em `calcScores.extract` e `Dados.gk_xgp` (sem dupla divisão por `mins/90`).
  - `gms` sem fallback `|| 1`: `csPct100` e `Dados.gk_cs` (`p90`) retornam `null` quando `gms <= 0`.
  - Novas chaves mapeadas e retidas pela whitelist: `possCon` / `possCon90`, `possPerd` / `possPerd90`, `blq` / `blq90`, `sprints` / `sprints90`.
  - Chaves `/90` paralelas retidas pela whitelist: `psc90`, `gls90raw`, `npg90raw`, `xg90raw`, `ast90raw`, `xa90raw`, `fnt90raw`, `tk90raw`, `crt90raw`, `prc90raw`, `pch90raw`, `ocg90raw`.
- **Ainda inalterado (entra nas Rodadas 3 e 4):** `SECTOR_SPEC`, `OVR_WEIGHTS`, `extScale`, `getMgmtTier` (`75/58/42`), `M_ref` (`450`), `minMins` (`270`), `posCat()`, `SERIE_A_REF`, `con90`, `Idx Liga` e `Idx Geral (45/25/20/10)`.

### Mudanças Planejadas para a `v6`
- `M_ref` default: **`390`**.
- `con90` (posse conquistada/90) substituindo `prog90` quando `!hasProg`.
- `Des + Int + Blq /90` quando a coluna `Blq` existir no HTML importado.
- Fórmula alvo de `Idx Geral`: `0.45 * IdxLiga + 0.25 * IdxPos + 0.20 * Score_Nota + 0.10 * Score_Min`.
- Novos cortes de gestão previstos: **`75 / 58 / 48`**.
- Novos eixos hexagonais de linha (`HEX_AXES_OUT`): `FIN`, `CRI`, `CON`, `DRI & MOB`, `DEF`, `INT`.
- Fallback dinâmico de `GOL` quando `!hasGkAdv`: `50% Cl Méd + 30% % Passe + 20% Retenção`.

### Pendências Matemáticas Abertas (Fechar nas Rodadas 3 e 4 — NÃO inventar agora)
1. **Dispersão real da Série A:** extrair `σ`, `P10` e `P92` reais diretamente do HTML bruto da liga, ou documentar explicitamente qualquer dispersão estimada.
2. **Padronização de sub-métricas antes da soma ponderada:**
   - Em `CON`: evitar que `% Passe` (escala `0–100`) engula o saldo de posse (`Poss Con/90 - Poss Perd/90`).
   - Em `DRI & MOB`: evitar que `Sprints/90` engula `Fintas/90`.
   - Avaliar uso de saldo líquido vs. taxa de retenção.
3. **Ausência de colunas e cobertura:** definir renormalização proporcional de sub-indicadores ausentes (eliminando fallback silencioso `73` em `extScale` e imputações fixas `70% / 55% / 35%`) + flag de cobertura por atleta.
4. **Setores pequenos (`N_setor_time < 2`):** usar `100% Idx_Liga` (sem puxar para `50` com blend 50/50) + piso mínimo de `σ` quando `N = 2` (evitar polarização `100 vs. 0` no `TOPSIS`).
5. **Curva `OVR` e arredondamento:** recalibrar a compressão acima de `85` (hoje `85 + (99 - 85) * 0.72 = 95.08`, impedindo `OVR 96`) e sincronizar o arredondamento entre os valores do radar e o cálculo final da carta.
6. **`Score_Nota`, `Score_Min` e rótulos do benchmark:** fechar curva de `Score_Nota` (`6.95 → 50` vs. `6.80 → 55`), comportamento de `Score_Min` em início de temporada (`maxMin < 900'`) e alinhar rótulos do benchmark abaixo aos cortes escolhidos.

---

## D) Tabela de Sanidade / Benchmark (Fluminense, `N = 14` em `N = 337`)

| Atleta | Setor | Minutos | Nota Média | Salário | `Idx Pos` | `Idx Ger` | `OVR` | Rótulo de Sanidade |
|---|---|---:|---:|---:|---:|---:|---:|---|
| José Manuel López | ATA | 1.562' | 7,83 | 124k € | 84 | 86 | 82 | Pilar Absoluto |
| Facundo Bernal | VOL | 1.416' | 7,39 | 30,5k € | 81 | 84 | 81 | Pilar / Líder Pareto |
| Guilherme Arana | LAT | 1.680' | 7,62 | 137k € | 78 | 82 | 80 | Pilar |
| Guga | LAT | 1.499' | 7,56 | 62k € | 74 | 79 | 78 | Pilar / Custo-Benefício |
| Martinelli | VOL | 1.750' | 7,22 | 67,5k € | 73 | 78 | 78 | Pilar |
| Tomás Conechny | PON | 1.315' | 7,36 | 53k € | 69 | 75 | 77 | *Pendente alinhar rótulo ("Titular Competitivo" vs. corte `>=75` Pilar)* |
| S. Ramos Mingo | ZAG | 1.775' | 6,97 | 54,5k € | 72 | 72 | 76 | *Pendente alinhar rótulo ("Pilar Defensivo" vs. corte `58–74`)* |
| Hércules | VOL | 1.350' | 7,12 | 59k € | 58 | 68 | 75 | Rotação de Luxo |
| Mateo Coronel | ATA | 419' | 7,39 | 65,5k € | 56 | 64 | 76 | Observação Positiva |
| Santiago Núñez | ZAG | 1.363' | 7,01 | 141k € | 55 | 62 | 74 | Alerta Salarial |
| Igor Gomes | MEI | 1.662' | 7,10 | 101k € | 54 | 60 | 74 | Candidato a Upgrade |
| Denivys | GOL | 1.620' | 6,93 | 5k € | 49 | 52 | 72 | Observação |
| Praxedes | VOL | 402' | 6,98 | 54k € | 39 | 45 | 71 | Substituir / Negociável |
| Igor Rabello | ZAG | 590' | 6,90 | 68,5k € | 36 | 43 | 70 | Substituir / Negociável |
