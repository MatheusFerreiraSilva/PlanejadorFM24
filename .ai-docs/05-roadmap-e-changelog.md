# 05 — Roadmap e Changelog (`v5 → v6+`)

## Status Atual
- **Versão em execução:** Baseline **`v5`** carregada integralmente em `/index.html` (zero alterações de lógica, fórmulas, parsers, textos funcionais ou CSS).
- **Rodada concluída:** **Rodada 0 + Rodada 1** — Bootstrap integral, travamento visual e criação da constituição `.ai-docs/`.
- **Próximo passo:** Aguardando aprovação e início da **Rodada 2**.

---

## Roadmap Aprovado `v5 → v6`
- **Rodada 1 — Bootstrap, paridade & `.ai-docs/`** *(concluída)*
  - Fixação fiel da `v5` no workspace (single-file HTML em `/index.html`) e criação dos 5 documentos `.ai-docs/`.
- **Rodada 2 (`P1`) — Identidade, Pools & Parsers**
  - IDs sintéticos FNV-1a (`syn-`) combinando `Nome + Clube + Idade` quando `IDU` estiver ausente.
  - Fix de `findIdx` e `Face` (não aplicar `.replace(/\D/g, '')` em IDs sintéticos; remover fallback ambíguo por último sobrenome quando necessário).
  - Propagação de `r.id` contra homônimos em slots, tabelas e modais.
  - Introdução de `d.myClub`, `squadPool` e `marketPool` (com migração em `norm(d)`).
  - Novas colunas em `HAL`/`DRES` e whitelist de campos em `r.x` para evitar estouro de `localStorage`.
  - Correções de parser (`rem %`, `xgp`, `gms`, `isFor`, `baseYear`, `salMult`, `mi`).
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

### Parsers & Importação HTML
- **`num()` descartando `M`/`k`** (`num`, linha ~150): regex remove letras antes de parsear, perdendo sufixos monetários.
- **`parseMoney()` confundindo `mi` com `m`** (`parseMoney`, linhas 182–189): regex `([mMkK]?)` captura apenas o `m` de `mi` e multiplica por `1e3` (mil) em vez de `1e6` (milhão).
- **`'rem %'` mapeado para `'rem alvo'`** (`HAL` e `DRES`, linhas 304 e 346): a coluna percentual de remates é aliasesada/capturada como contagem bruta de chutes no alvo (`remon`), distorcendo `fin` e `remPct`.
- **`isFor` fixo em `!== 'BRA'`** (`Imp`, linha ~1766): assume sempre liga brasileira para detectar estrangeiros pela nacionalidade.
- **`baseYear` via `Math.min(...expYears)`** (`OverviewBento`, `MovementSection`, `Imp`, `App`): um único contrato antigo vencido desloca `baseYear` para o passado.
- **`salMult` sobrescrito na importação** (`Imp`, linha ~1794): força `x.salMult = isWeekly ? 52 : 12` sem respeitar preferência explícita quando `p/s`/`p/w` não está claro ou o save usa outra periodicidade.
- **`xgp` total vs. `xgp/90`** (`HAL`/`DRES`/`calcScores`/`Dados`): mapeia `xgp` genérico para `xgp90`, podendo confundir total acumulado com taxa por 90 minutos.
- **`gms` caindo em `|| 1`** (`calcScores`, linha 496 e `Dados`, linha 1977): quando a coluna de jogos falta, divide `jsg` por `1`, distorcendo `csPct`.

### Identidade, Posição & Motor Estatístico
- **`findIdx` com `.replace(/\D/g,'')` e fallback por último sobrenome** (`findIdx`, linhas 242–254): colide IDs sintéticos não-numéricos e associa homônimos indevidamente.
- **`Face` extraindo dígitos de ID sintético** (`Face`, linha 264): `String(id||'').replace(/\D/g,'')` pode transformar um hash `syn-...` em ID real aleatório do Sortitoutsi e exibir o rosto de outro jogador.
- **`posCat` só no primeiro trecho** (`posCat`, linhas 358–371): `split(',')[0]` ignora posições secundárias/híbridas (ex.: `MO` + `PL/ATA` sem `M`).
- **`extScale` devolvendo `73`** (`extScale`, linha 454): métrica ausente recebe nota fixa neutra `73` em vez de renormalização proporcional com flag de cobertura.

### Performance, Storage & Aba 2 (`Campo Tático`)
- **`structuredClone` global a cada tecla** (`App`, linha ~2208 / `u`): clona o objeto `plans` inteiro (incluindo `d.imp` e `r.x`) a cada keystroke em qualquer input.
- **`r.x` sem whitelist no `localStorage`** (`Imp`, linha ~1782): grava todas as colunas brutas do HTML em cada jogador, arriscando estourar a cota de ~5 MB em HTMLs de liga inteira.
- **`autoFill` sobrepondo `idx: 8`** (`ESC_MAP` e `Squad`, linhas 820–847): `MOC`, `MAD`, `MOD`, `MEI`, `MAE`, `MOE` mapeiam todos para o mesmo índice `8` (colisão direta em formações com pontas + meia).
- **`d.tac[k].i` por índice posicional** (`Campo` / `TAC`): vincula bolinhas do campo ao índice numérico da linha em `d.form`, perdendo vínculo quando linhas são movidas/excluídas.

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
