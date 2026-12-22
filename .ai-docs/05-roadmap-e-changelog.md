# 05 — Roadmap e Changelog (`v5 → v6+`)

## Status Atual
- **Versão em execução:** Baseline **`v5` + Rodada 2 (`P1`)** em `/index.html` (identidade sintética, parser blindado, modo multi-clube; fórmulas `v5`, financeiro e CSS 100% intocados).
- **Rodada concluída:** **Rodada 2 (`P1`)** — Identidade Sintética, Parser Blindado & Modo Multi-Clube.
- **Próximo passo:** Aguardando aprovação e início da **Rodada 3**.

---

## Roadmap Aprovado `v5 → v6`
- **Rodada 1 — Bootstrap, paridade & `.ai-docs/`** *(concluída)*
  - Fixação fiel da `v5` no workspace (single-file HTML em `/index.html`) e criação dos 5 documentos `.ai-docs/`.
- **Rodada 2 (`P1`) — Identidade, Pools & Parsers** *(concluída)*
  - IDs sintéticos FNV-1a (`syn-`) combinando `Nome + Clube + Idade` (com desempate `-2`, `-3`) quando `IDU` estiver ausente.
  - Fix de `findIdx`, `findPlayer`, `Face`, `Mini`, `Campo` e `PlayerModal` (sem `.replace(/\D/g, '')` em `syn-`, sem colisão `r-123` × `123`, sem fallback por último sobrenome).
  - Propagação de `r.id` contra homônimos em `sell`, `loan`, `buy`, `datalist#imp-names` e desambiguação em `CompareModal`.
  - Introdução de `d.myClub`, `d.impMode`, `d.homeNat`, `isMultiClubLeague`, `resolveMyClub`, `getSquadPool`, `getMarketPool` e seletor `Meu Clube` / `Modo` em `Imp`.
  - Novas colunas em `HAL`/`DRES`, whitelist `ALL_DRES` em `r.x`, deduplicação segura e alerta visível de `QuotaExceededError`.
  - Correções de parser (`rem %`, `xgp` vs `xgp90`, `gms`, `isFor` dinâmico, `baseYear` via `d.season`, `salMult` preservado, `mi`/`M`/`m` em `parseMoney`/`num`, `parseRange` com `–`/`—`).
- **Rodada 3 (`P2 parte 1` + `P4`) — Referência da Série A & Qualidade dos Pilares**
  - Inclusão de `SERIE_A_REF` como constantes fixas.
  - `posCat` híbrido (`MO + PL/ATA` sem `M` → `ata`).
  - Padronização sub-métrica de `CON` e `DRI & MOB`.
  - Renormalização proporcional + indicador de cobertura de métricas ausentes.
  - Fallback dinâmico de `GOL` quando `!hasGkAdv`.
- **Rodada 4 (`P2 parte 2` + `P3`) — Motor 3 Camadas `v6` & Performance**
  - `Idx Liga`, `Idx Pos` (com `N < 2` e piso `σ`), `Idx Geral` (`45/25/20/10`), cortes `75/58/48`, `M_ref = 390`.
  - Recalibração da curva `OVR` para alcançar faixa `93–96` e alinhamento de arredondamento radar/carta.
  - Isolamento do `useMemo` de `calcScores` para evitar recálculo desnecessário.
- **Rodada 5 (`P5` + `P6`) — Integração UI, Finanças & Textos**
  - Wiring de `squadPool` / `marketPool` nos módulos existentes.
  - `ageFilter` em `OverviewBento`.
  - Envio direto `PlayerModal` → `Compras Planejadas`.
  - `CompareModal` cruzado (clube × mercado).
  - Correções financeiras (`$$`, `gLoan`, ambiguidade de `d.vS`, clamp de `pctSal`).
  - Atualização de textos, badges e `MethodologyDrawer` para refletir a `v6`.
- **Rodada 6 — Auditoria E2E & Regressão**
  - Teste ponta a ponta, regressão completa da Aba 2 (`Campo Tático`) e checklist final `v6`.

---

## Dívidas e Bugs da `v5` Já Diagnosticados (PENDENTES — NÃO corrigidos na Rodada 1)

### Financeiro & Simulador
- **`$$` na `.sim-bar`** (`MovementSection`): literal `($${fCompact(totEcoAnnual,cur)}/ano)` imprime cifrão duplo (`$$`) na interface.
- **`gLoan` subtraído em vez de receita** (`MovementSection` e `App`): `taxaEmpGasto` / `gLoan` é tratado como saída negativa no balanço (`bal = verbaGerada - gBuy - gLoan`), quando taxa de empréstimo recebido deveria somar como receita.
- **`d.vS` com duplo papel** (`OverviewBento` e `App`): usado tanto como **teto salarial** (para calcular `capPct = totSal / d.vS`) quanto como **verba livre** somada ao orçamento de transferências em `saldoTotalDisp = (vT + vS*mult) + bal`.
- **`pctSal` sem clamp `0–100`** (`MovementSection` e `App`): input aceita qualquer valor numérico sem limitar `pctSal` via `clamp(..., 0, 100)` no cálculo de `ecoLoan`.

### Parsers & Importação HTML *(corrigidos na Rodada 2)*
- ~~**`num()` descartando `M`/`k`**~~ *(corrigido na Rodada 2 — delega strings com sufixo monetário para `parseMoney`)*
- ~~**`parseMoney()` confundindo `mi` com `m`**~~ *(corrigido na Rodada 2 — regex case-sensitive longo antes de curto + separador `–`/`—`)*
- ~~**`'rem %'` mapeado para `'rem alvo'`**~~ *(corrigido na Rodada 2 — isolado em `DRES.rempct`)*
- ~~**`isFor` fixo em `!== 'BRA'`**~~ *(corrigido na Rodada 2 — `computeIsFor(r, d.homeNat)` editável em `Regras do Save`)*
- ~~**`baseYear` via `Math.min(...expYears)`**~~ *(corrigido na Rodada 2 — `getBaseYear(d)` ancorado em `d.season`)*
- ~~**`salMult` sobrescrito na importação**~~ *(corrigido na Rodada 2 — preservado quando não há token explícito único `p/s`/`p/m`)*
- ~~**`xgp` total vs. `xgp/90`**~~ *(corrigido na Rodada 2 — chaves separadas + `getMetricPer90`)*
- ~~**`gms` caindo em `|| 1`**~~ *(corrigido na Rodada 2 — retorna `null` quando `gms <= 0`)*

### Identidade, Posição & Motor Estatístico
- ~~**`findIdx` com `.replace(/\D/g,'')` e fallback por último sobrenome**~~ *(corrigido na Rodada 2)*
- ~~**`Face` extraindo dígitos de ID sintético**~~ *(corrigido na Rodada 2 — também protegido em `Mini` e `Campo`)*
- **`posCat` só no primeiro trecho** (`posCat`, linhas ~390): `split(',')[0]` ignora posições secundárias/híbridas (ex.: `MO` + `PL/ATA` sem `M`). *(Rodada 3)*
- **`extScale` devolvendo `73`** (`extScale`, linha ~490): métrica ausente recebe nota fixa neutra `73` em vez de renormalização proporcional com flag de cobertura. *(Rodada 3)*

### Performance, Storage & Aba 2 (`Campo Tático`)
- **`structuredClone` global a cada tecla** (`App` / `u`): clona o objeto `plans` inteiro a cada keystroke em qualquer input. *(Rodada 4 / `v7+`)*
- ~~**`r.x` sem whitelist no `localStorage`**~~ *(corrigido na Rodada 2 — whitelist `ALL_DRES` + deduplicação segura + alerta `QuotaExceededError`)*
- **`autoFill` sobrepondo `idx: 8`** (`ESC_MAP` e `Squad`): `MOC`, `MAD`, `MOD`, `MEI`, `MAE`, `MOE` mapeiam todos para o mesmo índice `8`. *(`v7+`)*
- **`d.tac[k].i` por índice posicional** (`Campo` / `TAC`): vincula bolinhas do campo ao índice numérico da linha em `d.form`. *(`v7+`)*

---

## Estacionado para `v7+`
- `buildXI` selecionando titulares por `Idx` / `OVR`.
- `d.tac` referenciando slot estável (UUID) em vez de índice numérico de `d.form`.
- `autoFill` separando pontas (`MAD`/`MAE`) e meia central/armador (`MOC`).
- Índice de custo-benefício salarial por setor.
- Histórico multi-temporada via múltiplos JSONs comparativos.
- Filtros avançados de scouting/mercado.
- Substituição de `structuredClone` global por atualização estrutural imutável leve.

---

## Changelog
### Rodada 0 + Rodada 1 (`2026-12-22`) — Baseline `v5` travado + `.ai-docs/`
- Copiado integralmente `Planejador_de_Elenco_FM24_v5__1__ff0fe906.html` para `/index.html` como single-file HTML sem bundler (zero mudanças em CSS, fórmulas, parsers, textos ou fluxos).
- Atualizado `/metadata.json` com nome e descrição do aplicativo (mantendo permissões e capacidades).
- Criada a pasta `/.ai-docs/` com os 5 arquivos de governança (`01-filosofia-e-regras.md` a `05-roadmap-e-changelog.md`).

### Rodada 2 (`2026-12-22`) — Saneamento Pós-Bootstrap + Identidade, Parser & Multi-Clube (`P1`)
- Passo 0 concluído: confirmado SHA-256 idêntico em `public/assets/aistudio/` (mantido como backup somente-leitura) e inatividade total do scaffold `src/` (Tailwind inativo em runtime).
- Implementados `fnv1a`, `isSynId`, `isNgId`, `isRealFmId`, `makeSynId` (com desempate `-2`, `-3`), `findIdx`/`findPlayer` sem colisões, guarda de rostos em `Face`/`Mini`/`Campo`, propagação de `r.id` em `sell`/`loan`/`buy` e desambiguação em `datalist#imp-names`/`CompareModal`.
- Implementados `d.myClub`, `d.impMode`, `d.homeNat`, `isMultiClubLeague`, `resolveMyClub`, `getSquadPool`, `getMarketPool`, `computeIsFor`, `getBaseYear` e controles mínimos em `Imp` e `Regras do Save`.
- Blindados `parseMoney`, `parseRange`, `num`, `HAL`/`DRES` (`rem %`, `xgp`/`xgp90`, `possCon`, `possPerd`, `blq`, `sprints` e chaves `/90`), whitelist `ALL_DRES` em `r.x`, deduplicação segura, `gms > 0`, preservação de `salMult`, alerta `QuotaExceededError` e toast diagnóstico completo.
- Zero alterações em CSS/`:root`, fórmulas `Idx Pos`/`Idx Geral`/`OVR`, bugs financeiros (`$$`, `gLoan`, `d.vS`, `pctSal`) e `03-design-system-congelado.md`.
