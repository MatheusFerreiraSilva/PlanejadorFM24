# 02 — Arquitetura e Fluxo de Dados

## Formato do Projeto Neste Workspace (Atualizado na Rodada 7 / E5)
- **Modo adotado:** **HTML/CSS/JS estáticos modulares sem bundler** (`/index.html` + `public/styles/{obsidian-v2,hub-shell,moneyball,dev-ioa,hub-bridge}.css` + `public/js/01..27`), evoluído sobre o split literal byte-exato (`463.064 B` extraídos na R1) do monolito `v7.0` (`464.595 B`, `3.478` linhas).
- **Runtime no navegador:** React `18.3.1`, ReactDOM `18.3.1` e `htm` `3.1.1` carregados via jsDelivr (`https://cdn.jsdelivr.net/...`, `crossorigin="anonymous"`), executando `html = htm.bind(React.createElement)` sem transpilação, seguido por **27 scripts clássicos síncronos** (sem `type="module"`, sem `async`/`defer`), na ordem `01..12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 13` (`14..27` carregam **antes** de `13-app-bootstrap.js` para garantir zero TDZ no `App` e disponibilidade imediata do `FluScoutGlossary`).
- **Execução local / AI Studio:** o servidor Vite (`npm run dev` / `npm run build` / `npm run preview`) usa `publicDir: 'public'` e `base: '/'` padrão, copiando `public/styles/` e `public/js/` para `dist/styles/` e `dist/js/` automaticamente sem tocar em `vite.config.ts`. Mesmo que o Vite 8 emita aviso informativo sobre scripts clássicos sem `type="module"`, o `dist/index.html` preserva literalmente todas as 27 tags `<script src="./js/...">` e as 5 `<link href="./styles/...">`.
- **Observação sobre `file://`:** abrir `/index.html` direto da raiz do repositório por `file://` **não resolve `./js/`** porque os arquivos ficam em `public/js/`; para abrir offline sem servidor, usa-se **`dist/index.html`** (pós-build) ou um servidor estático local (`vite preview` / `npx serve dist`).


### Árvore Real de Arquivos Gerada
```text
/
├── index.html                                                  # 4.570 B — Shell HTML leve + SVG defs + 3 CDNs (CORS) + 5 CSS + 27 scripts + pe_boot_retry
├── metadata.json                                               # Metadados do applet no AI Studio
├── package.json                                                # Template Vite/React (scripts dev/build/lint)
├── tsconfig.json                                               # Config TypeScript (lint via tsc --noEmit)
├── vite.config.ts                                              # Servidor dev porta 3000 e build (não editar)
├── src/                                                        # Stubs originais do template (NÃO usados pelo index.html)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── public/
│   ├── styles/
│   │   ├── obsidian-v2.css                                     # 47.768 B — CSS Obsidian Club OS v2 (+Motion Flagship E4B + .cmd-modal-bg z-index 80)
│   │   ├── hub-shell.css                                       #  7.367 B — CSS do Shell do Hub Unificado (.hub-*, intocado 0 B)
│   │   ├── moneyball.css                                       # 13.433 B — CSS Moneyball (.mb-*, Zero-Blur Guard, z-index 58 + .mb-details)
│   │   ├── dev-ioa.css                                         # 12.165 B — CSS Desenvolvimento (.dev-*, Zero-Blur Guard, z-index 58 + .dev-details)
│   │   └── hub-bridge.css                                      #  4.113 B — CSS Ponte de 3 Motores & Gráficos E3 (.br-*, Zero-Blur Guard, intocado 0 B)
│   ├── js/
│   │   ├── 01-core-utils-parsers.js                            #  8.785 B — htm, formatadores, parsers, pools, identidade
│   │   ├── 02-theme-nav-icons.js                               # 18.145 B — tema 60-30-10, Liquid Glass, rotas (+Motion Flagship timers 280/880ms)
│   │   ├── 03-storage-norm-helpers.js                          # 17.045 B — norm, findIdx/Player, Face, localStorage, HAL/DRES, posCat
│   │   ├── 04-engine-v6.js                                     # 39.284 B — SERIE_A_REF, distribuição, setores, OVR, calcScores v6 (intocado 0 B)
│   │   ├── 05-telemetry-charts-core.js                         # 47.506 B — CHART_SEM, tooltip, hlController, PNG, percentis, SVGs A
│   │   ├── 06-finance-shared-ui.js                             # 17.279 B — Money/Sec/Tbl/Escudo, fmtMoney, computeBudgetSummary
│   │   ├── 07-engine-v66-dna.js                                # 19.245 B — depth, autoFillFormDepth, computeTacticalDNA, advice (intocado 0 B)
│   │   ├── 08-views-overview-depth.js                          # 67.382 B — OverviewBento, SimDivergingBars, DepthBoard, Busca Rápida (Ctrl+K)
│   │   ├── 09-views-perf-modals.js                             # 54.247 B — Pareto, Beeswarm, Aging, Hub, Guia Estatístico (<details>), PlayerModal
│   │   ├── 10-views-market-dados.js                            # 46.190 B — MarketUpgradeStrip, Imp, CompareModal, Dados (intocado 0 B)
│   │   ├── 11-views-tactics-campo.js                           # 28.655 B — FORMS, PRE, Campo Tático, Dicas (intocado 0 B)
│   │   ├── 12-views-club-salarios-rank.js                      # 38.894 B — ClubTheme*, ClubSettingsDrawer, Salarios/Rank (+Exportar .xlsx Flagship)
│   │   ├── 14-hub-storage-idb.js                               # 12.779 B — HubDB (IndexedDB pe_hub_db_v1, intocado 0 B em R7)
│   │   ├── 15-shared-finance-codec.js                          #  8.879 B — SharedFinanceCodec (intocado 0 B em R7)
│   │   ├── 16-hub-shell-views.js                               # 16.331 B — HubHomeStatusCard, HubPlaceholderStage, HubSettingsSection (copy Flagship)
│   │   ├── 17-sheetjs-lazy-loader.js                           #  7.493 B — SheetJSLoader lazy (intocado 0 B em R7)
│   │   ├── 18-mb-engine-topsis.js                              # 44.916 B — MBEngine puro
│   │   ├── 19-mb-charts-svg.js                                 # 17.685 B — Primitivos SVG offline Mercado
│   │   ├── 20-mb-views.js                                      # 63.115 B — MoneyballWorkspace (9 sub-abas Flagship + Exportar .xlsx limpo)
│   │   ├── 21-dev-engine-ioa.js                                # 31.753 B — DevEngine sigmóide real
│   │   ├── 22-dev-charts-svg.js                                # 14.092 B — TrajectoryLineSVG + DevGapBar + DevScatter
│   │   ├── 23-dev-views.js                                     # 37.834 B — DevWorkspace (5 seções Flagship, fix Hooks #310 + Exportar .xlsx)
│   │   ├── 24-hub-bridge.js                                    # 10.307 B — HubBridge puro somente-leitura
│   │   ├── 25-hub-charts-svg.js                                # 17.187 B — WaterfallBridgeSVG + RingDonutSVG + PlayerCrossEnginePanel
│   │   ├── 26-offline-xlsx-export.js                           # 18.689 B — FluScoutOfflineXlsx (intocado 0 B em R7)
│   │   ├── 27-ui-glossary.js                                   # 10.179 B — FluScoutGlossary (fonte única pt-BR e cabeçalhos .xlsx)
│   │   └── 13-app-bootstrap.js                                 # 25.431 B — App + lazy HubDB + mbFlat/devFlat memo + focusTarget (após 14..27)
│   └── assets/aistudio/
│       └── Planejador_de_Elenco_FM24_v5__1__ff0fe906.html      # Backup congelado SOMENTE-LEITURA do anexo v5 (nunca editar)
└── .ai-docs/                                                   # Fonte Única da Verdade (governança v5 → v7.0 → FLU SCOUT → R7)
    ├── 01-filosofia-e-regras.md
    ├── 02-arquitetura-e-fluxo.md
    ├── 03-design-system-congelado.md                           # Design System Obsidian Club OS v2
    ├── 04-motor-matematico-v6.md                               # Motor matemático v6 (intocado 0 B)
    ├── 05-roadmap-e-changelog.md                               # Histórico e métricas por rodada
    ├── 06-protocolo-design-v2.md                               # Obsidian Club OS
    ├── 07-protocolo-graficos-v7.md                             # Telemetry Studio v7.0 (intocado 0 B)
    ├── 08-protocolo-depth-motion-dna-v66.md                    # Depth, Motion & Tactical DNA v6.6
    ├── 09-protocolo-hub-unificado.md                           # Hub Unificado FM24 + FLU SCOUT 7.5.1 (Leis #1 v2–#7)
    ├── 10-protocolo-moneyball-dev.md                           # Moneyball V4.9 (9 sub-abas) + DEV IOA/AB travado
    ├── 11-protocolo-motion-flagship.md                         # Tokens Motion Flagship
    └── 12-protocolo-refino-nomenclatura.md                     # Protocolo Refino Flagship & Revelação Progressiva (3 camadas)
```

### Resultado do Passo 0 (Auditoria Pós-Rodada 0/1)
- **Ponto de entrada real:** `/index.html` (single-file HTML clássico carregando React `18.3.1`, ReactDOM `18.3.1` e `htm` `3.1.1` via jsDelivr, sem `<script type="module">` e sem bundler).
- **Duplicata em `public/assets/aistudio/`:** `Planejador_de_Elenco_FM24_v5__1__ff0fe906.html` (176.063 bytes) possui SHA-256 idêntico ao `v5` original (`ff0fe9069fd09712d6ac25f925c269fc32dfee4306e97b8870e5f1a95d4870b5`). Mantido intocado como **backup congelado somente-leitura** do anexo da plataforma; **apenas `/index.html`** é editado e executado.
- **Scaffold residual (`src/`, `package.json`, `vite.config.ts`, `.env.example`):**
  - `src/index.css` (**23 bytes**, literal: `"@import \"tailwindcss\";\n"`), `src/App.tsx` (116 bytes) retorna `<div></div>` e `src/main.tsx` (159 bytes) monta `App`. **Nenhum deles é importado por `/index.html`**, portanto **Tailwind/PostCSS estão 100% inativos em runtime**.
  - `package.json` e `vite.config.ts` são o boilerplate padrão do workspace AI Studio (mantidos para que `npm run dev`, `npm run build` e `npm run lint` continuem operando).
  - `.env.example` é apenas boilerplate de variáveis (`GEMINI_API_KEY`, `APP_URL`), sem uso pelo aplicativo offline.

## Mapa das 2 Abas
Definido por `TN = ['Planejamento & Analytics', 'Campo Tático']`:
- **Aba 0 — `Planejamento & Analytics`:** envolvida em `<SwCtx.Provider value={{sel, setSel}}>`, composta por:
  - Barra de diagnóstico pós-importação (`.toast-banner`, quando `diagMsg` está preenchido).
  - `OverviewBento` (KPIs financeiros, Top 3 salários, Pirâmide Etária interativa, Estrangeiros Ativos).
  - `MovementSection` (Vendas/Dispensas + Empréstimos + sugestões Sub-23 + barra `.sim-bar`).
  - Grade `.grid-main`:
    - Coluna esquerda: `Squad` (`k="form"`, `rate=true`), `ParetoChart`, `Squad` (`k="fut"`, `rate=false`), `Dicas`.
    - Coluna direita: `Imp`, `Dados` (com `CompareModal`), `Sec` (`k="buy"` com `Tbl`), `Sec` (`k="fin"`), `Escudo`.
- **Aba 1 — `Campo Tático`:** renderiza `<Campo d={d} u={u}/>`, contendo:
  - Prancheta SVG `1050×680` com temas (`PITCH`), listras/circular, modo de bolinha (`Plantel detalhado`, `Escudo`, `Padrão`), drag-and-drop e desenho vetorial.
  - Gestão de táticas (`+ Nova`, `Duplicar`, `Excluir`, presets `PRE`, `📷 Baixar PNG`).
  - Editor de `Bolinhas` (`d.tac`), barra de `Desenho` (`pen`, `line`, `arrow`, `oval`, `rect`, `erase`, `Ctrl+Z`, `Limpar`) e `<Mini d={d} u={u}/>` (`buildXI`).
- **Overlays globais (ambas as abas):**
  - Cabeçalho `.top` (seletor de plano, `Novo`, `Duplicar`, `Excluir`, `Exportar`, `Importar JSON`, nome do clube, temporada, `⚙️ Regras do Save`, `ℹ️ Como o Índice Funciona`, `🎨 Cores`).
  - Painel `rulesOpen` (`.pnl`) e painel de cores `pn_` (`.pnl`).
  - `<datalist id="imp-names">`.
  - `.hint` flutuante durante troca/inserção de jogador na Aba 0.
  - `MethodologyDrawer` (`drawerOpen`), `PlayerModal` (`inspPlayer`) e barra fixa `.tabs`.

## Inventário Completo de Funções e Módulos Reais da `v5` (`index.html`)

### Utilitários, Formatação e Parsers
| Símbolo | Linha aprox. | Responsabilidade |
|---|---|---|
| `pn`, `num`, `isNum` | 149–151 | Conversão numérica tolerante a vírgula/ponto/moeda |
| `uid` | 152 | ID aleatório curto para planos e categorias de cor |
| `f2`, `f1`, `fCompact` | 153–161 | Formatação `pt-BR` e compacta (`k` / `M`) |
| `ptype`, `CATS`, `CCAT`, `TN` | 162–165 | Classificação macro de posição, cores base e nomes das abas |
| `PITCH`, `SwCtx`, `TP`, `TAC`, `emo` | 167–179 | Temas do campo, contexto de troca, posições padrão dos 11 pinos e emojis |
| `nz` | 181 | Normalização de texto (sem acentos, minúsculo, mantendo `%`) |
| `parseMoney`, `parseRange`, `parseSal` | 182–197 | Parse de valores e faixas monetárias (`m`/`k` = mil, `M` = milhão) |
| `parseGames`, `parseMins`, `expYear` | 198–204 | Parse de jogos `tit(sub)`, minutos e ano de término contratual |
| `getMainClub`, `activeImp` | 206–214 | Detecção do clube majoritário e filtro de elenco ativo |

### Persistência, Normalização e Busca de Atletas
| Símbolo | Linha aprox. | Responsabilidade |
|---|---|---|
| `norm(d)` | 216–239 | Migrações de saves antigos e preenchimento de defaults |
| `cc(d, t)` | 241 | Resolução de cor da categoria tática |
| `findIdx(d, name, customId)` | 242–254 | Busca por ID ou heurística de nome/sobrenome em `d.imp` |
| `findPlayer(d, name, customId)` | 255–258 | Retorna objeto de `d.imp` ou stub mínimo quando há `customId` |
| `face`, `initials`, `Face` | 259–271 | Rosto Sortitoutsi com fallback para iniciais (newgens em roxo) |
| `notaOf`, `avg`, `starsOf`, `SP`, `nc`, `Nota` | 273–282 | Leitura da nota média, cálculo da média do XI e renderização das estrelas |
| `sl`, `row`, `initial` | 284–296 | Fábricas de slots, linhas e plano padrão |
| `load`, `loadCur` | 297–298 | Leitura de `localStorage` (`pe_plans_fm24` e `pe_cur_fm24`) |

### Motor Estatístico e Gráficos SVG
| Símbolo | Linha aprox. | Responsabilidade |
|---|---|---|
| `HAL`, `DRES`, `DG`, `dnum`, `clamp` | 301–356 | Mapeamento de colunas HTML do FM e utilitários matemáticos |
| `posCat(p)` | 358–371 | Classificação em 7 setores (`g`, `zag`, `lat`, `vol`, `mei`, `pon`, `ata`) e lado (`s`) |
| `SECTOR_SPEC` | 374–423 | Pilares e pesos intra-setoriais para `Idx Pos` |
| `HEX_AXES_OUT`, `HEX_AXES_GK`, `OVR_WEIGHTS` | 426–450 | Eixos hexagonais e pesos do `OVR FIFA` |
| `OVR_ANCHOR`, `getMgmtTier`, `getOvrClass` | 825–845 | Âncora `OVR` (`73`), selos unificados `75/58/48` (+ `null → Sem Dados`) e classes visuais `null`-safe *(código morto `extScale` removido na R4)* |
| `calcScores(imp, minThr, method, mRef, myClub, impMode, clubTitle)` | 847–1382 | Motor `v6` em 3 camadas isoladas (`map`, `posMap`, `gerMap`, `ovrMap`, `details`, `byId`, `squadScores`, `marketScores`, `thr`, `mRef`, `metaV6`) |
| `RadarHexSVG`, `DualRadarHexSVG` | 709–777 | Radars hexagonais nativos SVG (individual e comparativo duplo) |

### Componentes de UI (Abas 1 e 2)
| Símbolo | Linha aprox. | Responsabilidade |
|---|---|---|
| `Money`, `Sec`, `Acts`, `Slot`, `ESC_MAP`, `Squad`, `Tbl`, `Escudo` | 780–909 | Componentes estruturais, drag-and-drop `imp:`, Auto-XI e escudo |
| `OverviewBento` | 912–1139 | Cards KPI de folha, média/mediana, estrangeiros, pirâmide etária e Top 3 salários |
| `MovementSection` | 1142–1329 | Vendas/dispensas, empréstimos com sugestões Sub-23 e `.sim-bar` |
| `ParetoChart` | 1332–1444 | Gráfico SVG de fronteira eficiente (`Idx Geral`/`Idx Pos`/`OVR` × `Salário`/`Idade`) |
| `MethodologyDrawer` | 1447–1543 | Drawer explicativo do motor v5 com controles de método/`M_ref` e auditoria ao vivo |
| `PlayerModal` | 1546–1672 | Carta FIFA modal, radar hexagonal, barras 0–99, diagnósticos e ações para venda/empréstimo |
| `Imp` | 1675–1872 | Importação HTML (`DOMParser`), filtros, ordenação e lista sticky com badges |
| `disDef`, `disAtk`, `CompareModal`, `Dados` | 1875–2008 | Estatísticas paginadas (`Totais` vs `Por 90 min`) e modal comparador H2H |
| `FORMS`, `buildXI`, `shortN`, `pitchTh`, `Mini` | 2011–2083 | Escalação automática (`XI: Mais Minutos`, `Melhor XI (Nota)`, `XI Mais Caro`) |
| `PRE`, `rk`, `dseg`, `hit`, `rs`, `Campo` | 2085–2191 | Prancheta tática interativa, geometria de desenho/borracha, `Ctrl+Z` e exportação PNG (`fetch`/CORS) |
| `Dicas`, `App` | 2193–2360 | Alertas automáticos, anotações e orquestrador raiz com `localStorage` e JSON import/export |

## Schema de `d` (`initial()` + defaults em `norm(d)`)
### Chaves de `localStorage`
- `'pe_plans_fm24'`: array JSON de planos (`d[]`).
- `'pe_cur_fm24'`: string com o `id` do plano ativo.

### Campos de `initial()`
```js
{
  id: uid(),
  club: 'Novo clube',
  season: String(new Date().getFullYear()),
  cur: '€',
  salMult: 12,          // 12 (mensal) ou 52 (semanal)
  rate: 6,              // câmbio R$
  limit: 9,             // limite estrangeiros (99 = ilimitado)
  limSet: 1,
  schemaVer: 6,         // migração única em norm(d) para saves v5 (<6)
  _impRev: 0,           // revisão de d.imp para isolar useMemo de calcScores
  minMins: 390,         // corte mínimo de minutos (unificado na R4)
  mRef: 390,            // referência bayesiana M_ref (unificada na R4)
  idxMethod: 'weighted',// 'weighted' | 'topsis' | 'euclidean'
  pct: 35,              // % retenção diretoria em vendas
  vT: 0,                // orçamento / caixa de transferências atual (cur)
  vS: 0,                // orçamento / teto salarial por período (cur por mês/sem — NUNCA somado ao caixa de transferências)
  cid: '',              // Club ID Sortitoutsi
  ccust: '',            // URL customizada de escudo
  tips: [],             // anotações manuais
  cats: CATS(),         // [{k:'g',n:'Goleiro',c:'#f4b183'}, ...]
  colors: { p: '#d0d0d0', bg: '#0b0f0b', hd: '#1b2a1b' },
  titles: { form, sell, loan, fut, buy, fin, fo, /* + campo, bolas, desenho, taticas, imp, notas, dicas, escudo */ },
  heads: ['Titular','Reservas','Jovens e/ou Substitutos'],
  fheads: ['Observar','Contratados Reservas','Contratados Substitutos'],
  form: [/* 11 linhas row(pos) com s:[0,1,2] de {n,r,t,f,id} */],
  sell: [/* 6 linhas {n,s,v,sim:true,reason:''} */],
  loan: [/* 6 linhas {n,s,u,m:'12',sim:true,pctSal:100} */],
  fut: [/* 11 linhas row(pos) */],
  buy: [/* 4 linhas {n,s,c} */]
}
```
### Defaults Garantidos por `norm(d)` (atualizado na Rodada 4)
- `salMult = 12` (quando falsy), `limit = 9`, `minMins = 390`, `mRef = 390`, `idxMethod = 'weighted'`, **`schemaVer = 6`**, **`_impRev = 0`**.
- **Migração única retrocompatível (`!d.schemaVer || d.schemaVer < 6`):** atualiza apenas os antigos defaults `mRef === 450 → 390` e `minMins === 270 → 390`, preservando valores customizados pelo usuário (ex.: `600`).
- **`myClub = ''`**, **`impMode = 'auto'`** (`'auto' | 'league' | 'squad'`), **`homeNat = 'BRA'`** (códigos 3 letras separados por vírgula; vazio confia apenas em `Est`/`Fgn`).
- `bm3 = 1`, `ballMode = 'crest' | 'det'`, `tips = []`, `draw = []`, `tac = TAC(d)`, `tacv = 3`, `tacs = [{name:'Tática 1', tac, draw}]`, `tacI = 0`.
- `titles.campo`, `titles.bolas`, `titles.desenho`, `titles.taticas`, `titles.imp`, `titles.notas`, `titles.dicas`.
- `sell` normalizado com `{sim:true, reason:'', id:'', ...r}`; `loan` normalizado com `{sim:true, pctSal:100, id:'', ...r}`; `buy` normalizado com `{id:'', ...r}`.
- Cada registro de `d.imp[i]` inclui `syn` (`true` quando ID sintético `syn-...`), `ng` (`true` quando `r-...`) e `isForTag` (`true` quando `Inf`/`Estado` contém `Est`/`Fgn`).
- Campos opcionais criados em tempo de uso: `imp`, `impSort`, `impFlt`, `salBase`, `nh`, `avgL`, `pitch`, `pcol`, `pstyle`, `miniPitch`, `titles.escudo`.

### Helpers Adicionados na Rodada 2 (`P1`)
- **Identidade sintética:** `fnv1a(str)`, `isSynId(id)`, `isNgId(id)`, `isRealFmId(id)`, `makeSynId(name, club, age)` (com sufixo de desempate `-2`, `-3` na importação), `buildNameCounts`, `buildImpOptionLabel`, `parsePickedName`, `samePlayerRef`.
- **Detecção multi-clube & pools:** `getClubCounts(imp)`, `isMultiClubLeague(imp, impMode)` (`distinct >= 4 && maxShare < 0.50` em `'auto'`), `resolveMyClub(imp, myClub, clubTitle, impMode)`, `getSquadPool(...)`, `getMarketPool(...)`, `activeImp(...)` (wrapper de `getSquadPool`).
- **Parser & regras dinâmicas:** `computeIsFor(r, homeNat)`, `getBaseYear(d)` (`expYear(d.season) || ano atual`), `isAllowedStatKey(k)` (whitelist `ALL_DRES` em `r.x` sem sobrescrever valores válidos), `getMetricPer90(r, totalRes, per90Res, mins)`.
- **Persistência resiliente:** `storageWarn` exibe `.toast-banner` visível em caso de `QuotaExceededError`.

### Helpers & Estruturas Adicionadas na Rodada 3 (`P2 parte 1` + `P4`)
- **Passo 0 R2 hardening:** `findIdx` deixou de aceitar fallback por token único (ex.: `'Silva'` sem `ID` retorna `-1`, evitando casamento indevido com `'Lucas Silva'`). Confirmados `src/index.css` (`23 B`: `@import "tailwindcss";`, inativo em runtime) e `public/assets/aistudio/Planejador_de_Elenco_FM24_v5__1__ff0fe906.html` (`176.063 B`, backup somente-leitura).
- **Referência & distribuição:** `SERIE_A_META`, `SERIE_A_REF` (`N = 337`, `null` onde ausente), `LEGACY_V5_ANCHORS`, `MIN_SD`, `SERIE_A_EST_SD`, `getApproxPossRetRef`, `getLegacyAnchor`, `linearPercentile`, `computeLeagueDistribution(leaguePool, minMins, impMode, isLeagueOverride)` (suporta `o.r.club` unwrap; retorna `sigmaSource: 'empirical-league' | 'estimated-fallback'`).
- **Escalas padronizadas & renormalização:** `scaleSubToRadar(val, mu, sd, k=11.5)`, `scaleSubToZ(val, mu, sd, cap=2.0)`, `combineWeightedWithRenorm(items)`.
- **Setores & pilares dinâmicos:** `posCat(p)` híbrido (`MO + PL/ATA/ST` sem `M`/volância/defesa → `ata`, removendo parênteses ao checar `D`), `SECTOR_SPEC_GK_FALLBACK`, `getSectorSpec(sec, datasetFlags)`, `HEX_AXES_OUT_V6` (`CON`, `MOB`).
- **Diagnóstico exposto por `calcScores`:** `metaV6 = { datasetFlags, leagueDist, sectorCounts, sigmaSourceSummary, gkFallbackCount, avgCoverage }`.
- **Segurança visual contra `null`:** `RadarHexSVG`, `DualRadarHexSVG`, `PlayerModal` e `MethodologyDrawer` tratam eixos/valores `null` sem `NaN` (desenhando no anel central `25` com rótulo `'—'`).

### Atualizações da Rodada 4 (`P2 parte 2` + `P3`)
- **Remoção de código morto:** `extScale` removido (`0` chamadores).
- **Retorno estendido de `calcScores`:** `{ map, posMap, gerMap, ovrMap, details, byId, squadScores, marketScores, thr, mRef, metaV6 }`, onde `byId` é indexado por `String(r.id)` e os demais `Map`s por referência `r`.
- **`metaV6` expandido:** `{ datasetFlags, leagueDist, sectorCounts, sectorCountsClub, sectorCountsLeague, sigmaSourceSummary, gkFallbackCount, avgCoverage, isEarlySeason, minBenchSquad, minBenchLeague, mRef, minMins, idxMethod, ovrAnchor }`.
- **Isolamento de `useMemo` em `App`:** `coreScoresObj` (`calcScores` pesado) depende de `[d._impRev, d.imp?.length, d.minMins, d.idxMethod, d.mRef, d.myClub, d.impMode, d.club, d.homeNat]` (não mais da referência bruta `d.imp`). Quando `u()` executa `structuredClone(p)` e recria as referências dos objetos em `d.imp`, um `useMemo` leve O(N) (`scoresObj`) rebinda `map`/`posMap`/`gerMap`/`ovrMap`/`details`/`squadScores`/`marketScores` via `coreScoresObj.byId.get(String(r.id))` sem recalcular a estatística. `_impRev` é incrementado em importação HTML, `+ linha`, `Limpar`, exclusão de linha (`×`) e importação JSON.
- **Cortes unificados:** `getMgmtTier(ger)` usa `75 / 58 / 48` (e `null → Sem Dados`); thresholds hardcoded antigos `<42`/`<45` em `OverviewBento`, `MovementSection.detectSellTag` e `Imp` (`posCls`) foram alinhados para `<48`.

### Atualizações da Rodada 5 (`P5` + `P6` — Trava `v6.0` Funcional)
- **Formatação monetária resiliente:** `fmtMoney(val, cur, dec)`, `fmtMoneyCompact(val, cur)` e alias `$$ = fmtMoneyCompact` (retornam `'—'` para `null`/`undefined`/`NaN`/`Infinity`, `-€ 120k` com sinal antes da moeda, `€ 0` para quase-zero `<0.005`).
- **Centralização financeira (`computeBudgetSummary(d, scoresObj)`):** fonte única de verdade compartilhada por `OverviewBento`, `MovementSection`, tabela `fin` e `App`/`alerts`:
  - `d.vS` canônico = teto salarial por período (nunca somado a `caixaTransferenciasProjetado`).
  - `gLoan` (`loanFeeTotal`) = **receita única** no caixa de transferências (`+loanFeeTotal`).
  - Deduplicação de conflito `Venda` vs `Empréstimo`: quando o mesmo atleta está ativo em ambas as listas, **`Venda` tem prioridade** (`conflictLoanIdx` / badge `"Conflito: em Vendas"`).
  - `pctSal` e `d.pct` limitados via `clampPct(..., 0, 100)` na entrada e no cálculo.
  - `pctCap = payrollCap > 0 ? (payrollAct / payrollCap) * 100 : null` (texto real **sem teto**, ex.: `112,4%`, `'—'` quando `cap <= 0`, barra CSS limitada em `0–100%`).
- **Lookup estrito por ID:** `getDet(scoresObj, r)` prioriza `scoresObj.byId.get(String(r.id))` com fallback para `scoresObj.details.get(r)`.
- **Compras Planejadas (`d.buy`):** `isInBuy`, `buildBuyRowFromPlayer` e `addPlayerToBuy` acionados via `PlayerModal` e `CompareModal` sem inventar `fee` (`c: ''`), sem duplicatas por `id` e **sem incrementar `d._impRev`**.
- **Wiring multi-clube:** `OverviewBento` conecta `ageFilter` aos KPIs analíticos (com estado vazio sem `NaN`), rotula KPIs globais como `"Elenco completo"` e exibe badges `metaV6`. `ParetoChart` ganhou eixo `Idx Liga` e toggle `+ Mercado` (fronteira verde restrita ao `Meu Elenco`). `CompareModal` unifica `Meu Elenco` + `Mercado` com `<optgroup>`, `value = String(p.id)`, deltas `A − B` e guarda `GOL × Linha`. `MethodologyDrawer`, `<title>`, `Imp` e `PlayerModal` atualizados para **`v6.0`** com bloco `metaV6` ao vivo.

## Contrato de Pools (`v6.0` Travado)
1. **`squadPool`** *(ativo e isolado em toda a UI desde R5)* — atletas do clube do usuário (`d.myClub`), usado em KPIs financeiros, pirâmide etária, estrangeiros, alertas, `buildXI`/`Mini`, `Auto-XI`, `clubStats`, `squadScores` e fronteira `ParetoChart`.
2. **`marketPool`** *(ativo e conectado em `Imp`, `ParetoChart` overlay, `PlayerModal → d.buy` e `CompareModal` cruzado na R5)* — atletas de outros clubes avaliados em `marketScores` / `byId` usando `idxPosSource: 'market-league'` (**nunca** contaminam `mu_club` / `sd_eff_club`).
3. **`leaguePool`** *(ativo desde R3)* — constantes empíricas fixas `SERIE_A_REF` (`μ`) + `computeLeagueDistribution` (`σ`/percentis reais quando multi-clube `N_setor >= 15`, ou `SERIE_A_EST_SD` rotulado `'estimated-fallback'`).
4. **Propagação de `r.id`** *(concluída na R2 e reforçada via `getDet` na R5)* — `sell`, `loan`, `buy`, `form`, `fut`, `findIdx`, `findPlayer`, `datalist#imp-names`, `OverviewBento`, `MovementSection`, `ParetoChart`, `Imp`, `PlayerModal`, `CompareModal`, `Face`, `Mini` e `Campo` propagam e respeitam `r.id`.

## Atualizações da Rodada 6 (`v6.5` — Design v2 Fase A: Obsidian Club OS)
- **Persistência de tema fora de `d._impRev`:** `d.clubTheme = { c1, c2, c3, intensity, origin, customCrestDataUrl, autoCollapseTactics }` inicializado em `initial()` e normalizado em `norm(d)` sem incrementar `d._impRev` (zero recálculo de `calcScores`).
- **Chaves globais de UI em `localStorage`:** `'pe_ui_sidebar_collapsed'`, `'pe_ui_last_tab'` e `'pe_ui_last_subtab'`.
- **Motor cromático 3 camadas (`#08090c` obsidian + 60-30-10):**
  - `CLUB_COLOR_PRESETS` / `CLUB_ALIAS_PRESETS` / `findClubPreset`: preset oficial Fluminense FC (`'323'` + aliases → `#870A28` / `#00613C` / `#FFFFFF`).
  - `extractPaletteFromPixels` / `extractPaletteFromImage` / `tryExtractFromCrestUrl`: K-Means determinístico (`k = 6`, `8` iterações, zero `Math.random()`) em canvas `48×48`, atenuando branco puro (`0.15`), filtrando alfa/quase-preto, e usando `new Image()` separado com `crossOrigin='anonymous'` (nunca força `crossOrigin` no `<img>` exibido).
  - `deriveClubTokens` / `applyClubTokens`: guardrails para `c1` muito claro (`L > 0.68`) e quase-preto (`L < 0.06`), contraste WCAG AA `>= 4.5:1` (`--club-3-ink`, `--on-club-1/2`) e isolamento absoluto dos tokens semânticos (`--sem-ok`, `--sem-warn`, `--sem-bad`, `--sem-info`, `--strat`).
- **Liquid Glass óptico desktop (`>= 1024px`):** `buildLiquidLensMap()` gera PNG Data URL `128×128` de bisel radial suave (zero `feTurbulence` de distorção) para `<filter id="lg-refract">`, com fallback `@supports` e sheen `--mx/--my` via `pointermove` delegado + `requestAnimationFrame` (**zero `setState` em `mousemove`**). Mobile (`< 1024px`) desativa `feDisplacementMap`.
- **Shell flutuante & 6 Super-Abas (`SUPER_TABS` + `mapLegacyRoute`):**
  1. `inicio` (`Início`): `OverviewBento` `v6.0` + atalhos de navegação.
  2. `formacao` (`Formação`): `profundidade` (`Squad` `form`) · `saidas` (`MovementSection` + `.sim-bar`) · `observados` (`Squad` `fut` + `Dicas`).
  3. `salarios` (`Salários`): `visao` (`SalariosVisao`) · `orcamento` (`fin` reconciliado) · `compras` (`buy`).
  4. `desempenho` (`Desempenho`): `pareto` (`ParetoChart` + `+ Mercado`) · `ranking` (`RankingView` + `Dados`) · `comparar` (`CompareModal`).
  5. `mercado` (`Mercado`): `elenco` · `liga` · `todos` · `importar` (`Imp`).
  6. `campo` (`Campo Tático`): palco `.tactics-stage` (`is-interacting` bloqueia transições durante arraste/traço) + dock externo `.tactics-dock.liquid-glass` + `autoCollapseTactics` opcional restaurando o estado anterior ao sair.
- **Componentes adicionados:** `NavIcon`, `ClubThemeEditor`, `ClubThemePopover`, `ClubSettingsDrawer` (`Clube & Regras`), `SalariosVisao`, `RankingView`.

## Atualizações da Rodada 7 (`v6.5` Design v2 Fase B + `v6.6` — Depth, Motion & Tactical DNA)
- **Sistema SVG unificado & tipografia:** `<Icon name sz cls />` (`ICON_PATHS`, zero emojis na UI), códigos de setor `emo` (`GR/DF/VL/MC/AT`), fontes `Plus Jakarta Sans` + `Space Grotesk` (`.fdisp`, `.micro-lbl`), `.elev-1`/`.elev-2` com borda diagonal + sombra em 3 camadas e `Face` com fundo escuro suave arredondado.
- **Coreografia 2 fases & 3D tilt:** `useDeferredRoute(route)` (`exiting` `220ms` → double-`rAF`/guard `48ms` → `entering` `700ms` → `idle`), `usePresence(open, durationMs)` (`.is-closing` em modais, drawers e popover), e `.fifa-card-3d` com tilt `±3°` via `rAF` (`--rx/--ry/--gx/--gy/--go`, zero `setState`).
- **Motores puros R7 (`v6.6`):** `rowTargetSector`, `ADJ_SECTORS`, `getPlayerSectors`, `getSectorFit`, `autoFillFormDepth` (passos `0 → 1A → 1B → 2A/2B → 3 → 4`), `computeDepthAnalysis` (incluindo `weightedLayerStats` com fallback `'unweighted-no-mins'`) e `computeTacticalDNA` (6 eixos `HEX_AXES_OUT_V6` centrados em `73`, excluindo goleiros com `excludedGkCount`).
- **Módulos de UI:** `OverviewBento` executivo (3 `.hero-card.elev-2` + `Raio-X` + `Trilho de Alertas & Ações`), `DepthBoard` (3 colunas Obsidian sem `backdrop-filter` + `SlotPickerModal` + alternância `Tabela Clássica`), `TacticalDNAPanel` (barras horizontais centradas em `73`, zero gráficos R8) e `CommandPalette` (`Ctrl+K`).
- **Correção no parser `Imp`:** regex de cabeçalho ampliadas para aceitar `"Posição"` (`posicao|posicoes`) e `"Nacionalidade"` (`nacional|nacionalidade`).
- **Documentação:** criado `/.ai-docs/08-protocolo-depth-motion-dna-v66.md`; mantido `.ai-docs/07-protocolo-graficos-v7.md` intocado (`5.077 B`).

## Atualizações da Rodada 8 (`v7.0` — Telemetry Studio Fase A)
- **Motor de paleta & helpers geométricos:** `CHART_SEM`, `CHART_AXES_META`, `liftHexForObsidian` (contraste `>= 4.5:1` sobre `#111319`), `deriveChartPalette(d.clubTheme)` (sem mutar `d.clubTheme` nem `_impRev`), `safeSvgId` (`React.useId()`), `scaleLinear`, `polarToCart`, `describeArc`, `describeDonutWedge`, `fmtChartDelta`.
- **Tooltip singleton & wrapper:** `chartTooltip` (controlador imperativo via `requestAnimationFrame` + `translate3d`, zero `setState` em `pointermove`), `<ChartTooltipPortal />` (singleton via `ReactDOM.createPortal` no `App`, ocultado automaticamente em mudança de rota/modal/scroll/Esc) e `<ChartCard />`.
- **Motor de percentis posicionais:** `normCdfApprox`, `midRankPct`, `getDetUniqueKey`, `buildPosPercentileMaps`, `buildAllPercentileMaps` (cacheado em `App` via `useMemo` sobre `[scoresObj]`).
- **Componentes SVG compartilhados (Fase A):**
  1. `RadarHexSVG` v2 (unificou e removeu `DualRadarHexSVG`; suporta modos `'solo'`, `'dual'` e `'teamOverlay'` usando `axesDamped` float e anéis `[45, 58, 73, 85, 99]`).
  2. `PercentilePizzaSVG` (Coxcomb/Nightingale `320×320` de 6 pétalas com toggle `vs. Liga` / `vs. Elenco`, selo `N < 8` e faixa `0' — amostra nula`).
  3. `BipolarSpectrumSVG` (modos `'balance'` `[-24,+24]`, `'serieA'` `[-28,+28]` vs `73`, e `'duel'` H2H).
  4. `DottedArcGaugeSVG` (arco `220°`, `32` segmentos, tick opcional de referência e halo externo tracejado para `>100%`).
- **DNA Tático Flagship & integrações:** `DNA_SECTORS`, `computeSectorDNA`, `sectorToMarketPos`, `buildTacticalAdvice`, `TacticalDNAPanel` (2 colunas: 14+14 LEDs divergentes em torno de `73` + Mini-Teia `teamOverlay` + chips de setor + `Comparar Ambos` + conselhos com `exploreMarketSector` para `Mercado → Liga`), `OverviewBento` (3 Hero Cards com `DottedArcGaugeSVG` + tratamento explícito de `d.limit === 0` como `"Livre"`), `PlayerModal` (Teia v2 + Pizza + Bipolar + abas `<720px`) e `CompareModal` (Teia Dual + Percentis A/B + Duelo Bipolar + toggles de série + guarda `GOL × Linha`).

## Atualizações da Rodada 9 (`v7.0` — Telemetry Studio Fase B Completo)
- **Cross-highlighting global & Exportação PNG:** `hlController` (controlador imperativo via `rAF` + `.hl-scope[data-hl-active="1"]` / `.is-hl`, zero `setState` em `hover`/`pin`, limpo por `Esc` e troca de rota/modal), `resolveCssVarsString` e `exportSvgCardToPng` (renderização `Canvas 2× HiDPI` sobre `#0e1017` com tarja `--club-1`/`--club-2` e cabeçalho do clube; habilitado em `<ChartCard exportMeta />`, `TacticalDNAPanel`, `PlayerModal` e `CompareModal`).
- **Motores puros R9 (sem `Math.random()` e sem ano fixo `2026`):** `computeParetoFrontier`, `computeDeterministicBeeswarm`, `AGING_BINS` / `computeAgingBins` (`N >= 4` em faixas adjacentes para mediana/banda), `parseContractExpDate`, `resolveContractRefDate` (`contractRefYear/Month` → `impDate` → `d.season` → `expYear` → relógio local), `buildContractBuckets` (`exp_0_6`, `exp_6_12`, `exp_1_2`, `exp_2_3`, `exp_3_4`, `exp_4p`, `exp_nodate` reconciliado centavo a centavo com `payrollAct`/`folhaProjetada`) e `computeSimDivergingData`.
- **Gráficos & fluxos R9 (`v7.0` completo):**
  1. `ParetoChart` v2 Morphing (`Idx × Salário`, `Idx × Valor` com exclusão `valMid <= 0` + badge `"Sem valor: X"`, `Idade × Retorno`, escala `Linear/Log`, `+ Mercado`, 4 quadrantes rotulados, morphing via `transform` CSS + *pin* H2H via Shift+Clique).
  2. `BeeswarmPositionSVG` (7 raias por setor com IQR `N >= 4`, `0'` translúcido e área proporcional a `mins`).
  3. `AgingCurveSVG` (6 faixas etárias reais `≤20..33+`, mediana e banda em bins adjacentes `N >= 4`, destaques `Sweet Spot` e `Risco Custo`).
  4. `PerformanceChartsHub` (`Pareto | Beeswarm | Idade` sob `Desempenho → Pareto`).
  5. `HyperBarMatrix` (paginado `25/50/100` sob `RankingView`, cabeçalho sticky sem `backdrop-filter`, 6 barras FIFA `45–99` com tick `73` e `'N/D'` em `gkFallback`, gap `%Folha − %Min` em `p.p.`).
  6. `ContractWallSVG` (Muro de Vencimentos em `Salários → Visão Geral`, seletor `Ano-base`, alternância `Massa Salarial | Nº Atletas` e `Atual | Pós-Simulação`, drill-down `.cwall-drill` com ação `"Planejar Saída"`).
  7. `SimDivergingBarsSVG` (acoplado à `.sim-bar` em `Formação → Saídas` e compacto em `Salários → Orçamento`).
  8. `SalaryOrbStripSVG` (em `OverviewBento`, orbs ordenados por salário + LEDs de cobertura setorial + alerta clicável `≤ 12m` + atalho para `Curva Idade × Retorno`).
  9. `MarketUpgradeStrip` (em `Imp`, comparativo instantâneo `Alvo Mercado × Titular` em 4 barras divergentes `Δ Idx Liga`, `Δ OVR`, `Δ Salário`, `Δ Idade` + `+ Compras Planejadas`).

## Atualizações da Rodada 1 / Etapa E0.1 (`2026-12-23`) — Split Modular Estático
- **Monolito desmontado por token âncora exato:** `/index.html` (`464.595 B` → `3.006 B` pós-fix `crossorigin`/`pe_boot_retry`, originalmente `2.347 B` antes do fix).
- Total extraído em `public/`: **`463.064 B`** (SHA-256 concatenado do JS 100% idêntico ao bloco inline original).
- **Chaves `localStorage` reais verificadas (5 chaves `pe_*`):** `pe_plans_fm24`, `pe_cur_fm24`, `pe_ui_sidebar_collapsed`, `pe_ui_last_tab`, `pe_ui_last_subtab`.
- **Governança expandida:** adicionados `.ai-docs/09-protocolo-hub-unificado.md`, `10-protocolo-moneyball-dev.md` e `11-protocolo-motion-flagship.md` para orientar a absorção do **FLU SCOUT `7.5.1`** a partir da R2.

## Atualizações da Rodada 2 / Etapa E0.2 (`2026-12-27`) — Fundação Estrutural do Hub Unificado
- **Ordem estrita de carregamento (`01..12, 14, 15, 16, 13`):** `14-hub-storage-idb.js`, `15-shared-finance-codec.js` e `16-hub-shell-views.js` são carregados **antes** de `13-app-bootstrap.js` (scripts clássicos síncronos, sem `type="module"`), garantindo disponibilidade imediata de `HubDB`, `SharedFinanceCodec` e dos componentes de shell sem TDZ.
- **Armazenamento `IndexedDB` (`pe_hub_db_v1`, `schemaVersion: 1`):** 4 object stores segregadas (`mb_raw_datasets` `[by_updatedAt, by_saveKey]`, `dev_raw_datasets` `[by_updatedAt, by_saveKey]`, `hub_snapshots` `[by_motor, by_createdAt]`, `hub_caches` `[by_datasetId, by_updatedAt]`), fallback automático em memória (`mode: 'memory'`, timeout 4s / `onblocked`), zero gravação em `localStorage` e backup JSON isolado (`format: 'pe-hub-backup-v1'`, rejeitando explicitamente arquivos `pe_plans_fm24`).
- **Codec financeiro único (`SharedFinanceCodec`):** reutiliza `parseMoney`/`parseRange` (`01`) e `fmtMoney`/`fmtMoneyCompact` (`06`), distingue sufixo de escala (`40m` / `150m` = mil) de token de período (`p/m`, `/mês`, `p/w`, `/ano`), trata `NA`/vazios como `{ value: null, valid: false }` e preserva zero explícito.
- **Novas sub-abas em `SUPER_TABS` & `mapLegacyRoute`:**
  - `formacao` → **`desenvolvimento`** (aliases: `'desenvolvimento'`, `'dev'`, `'ioa'`).
  - `mercado` → **`moneyball`** (aliases: `'moneyball'`, `'mb'`, `'flu-scout'`), impedindo montagem do `<Imp />` nessa sub-aba.
- **Shell UI (`public/styles/hub-shell.css` + `16-hub-shell-views.js`):** `HubHomeStatusCard` em `Início`, `HubPlaceholderStage` em `Desenvolvimento` e `Moneyball V4.9` (sem dados fictícios, sem `SheetJS` no boot) e `HubSettingsSection` dentro de `ClubSettingsDrawer` com confirmação em 2 cliques inline (zero `window.confirm`/`window.alert`).
- **Guarda de boot (`index.html`):** `pe_boot_retry` atualizada para validar `navigator.onLine !== false`, `HubDB`, `SharedFinanceCodec` e `HubHomeStatusCard`.

## Atualizações da Rodada 3 / Etapa E1 (`2026-12-27`) — Moneyball V4.9 (`[MB TOPSIS]`)
- **Passo 0 (saneamento da auditoria R2):**
  - `15-shared-finance-codec.js`: `parseRangeDetailed` agora detecta separador real de faixa antes de delegar a `parseRange`, preservando o sinal negativo de valores únicos (ex.: `'-€ 120k'`).
  - `14-hub-storage-idb.js`: `importBackup` em modo `replace` limpa `hub_caches` órfão quando `mb_raw_datasets` ou `dev_raw_datasets` é restaurado sem caches.
  - `16-hub-shell-views.js`: `MB_PLANNED_SUBTABS` alinhado literalmente às 9 sub-abas de `.ai-docs/10`, badge `R3 · E1 Ativo` e card `[DEV IOA]` corrigido (`J`, `IOA`, `AB = (J / C.P.) × fatorCons + 0.15 × AA`, `AE` e Golden Test `Sutton-Bangura · 61,24 / 101,88`).
- **Ordem estrita de carregamento:** `01..12, 14, 15, 16, 17, 18, 19, 20, 13` (scripts clássicos síncronos, zero `type="module"`).
- **Novos módulos R3 (`moneyball.css`, `17..20`):** `SheetJSLoader` (download *lazy* sob demanda + parser CSV/TSV nativo offline), `MBEngine` (100% JS puro: descoberta dinâmica de 9 abas, `parseMoneyMB` corrigindo vírgula-milhares EN, winsorização `±3σ`, TOPSIS `0–100`, Euclidiana, renormalização de colunas `null`, `Armadores` separado, Pareto `Trifecta`/`Elite`, pré-contrato `≤ 6m`, auditoria `DE`/`DF`/`DG` e persistência em `HubDB`), primitivos SVG offline (`19`) e `MoneyballWorkspace` com as 9 sub-abas canônicas (`20`).
- **Isolamento garantido:** zero gravação em `localStorage`, zero download de `xlsx.full.min.js` no boot, zero mutação em `d.vT`/`d.vS`/`d._impRev` e `+ Compras Planejadas` explícito sem inventar taxa de compra.

## Atualizações da Rodada 4 / Etapa E2 (`2026-12-27`) — Saneamento R3 + Motor `[DEV IOA]` + `TrajectoryLineSVG`
- **Passo 0 (saneamento da auditoria R3):** corrigida redação/fórmula `AB` em `16`; bounding box real e fallback `UTF-8 → windows-1252` em `17`; `preprocessEnThousands` seguro para `0,125`/`0,350`, `parseMoneyMB` preservando decimais EN (`£ 1,250.50`), `ROLE_PATTERNS.assists`/`exp`, `statsPool` elegível (`!lowSample`), `scorePct` mid-rank, `winsorLog` com `id`, omissão de `formulas` bruta e `meta.byteSize` UTF-8 em `18`; radar null-safe em `19`; filtro winsor por `id`, feedback de duplicata em `handleAddBuy`, `setRenameDraft` sem stale, setas `▲/▼` em todas as colunas ordenáveis, delta nulo `'—'` no comparador, aviso de salários omitidos na shortlist e moeda por linha no financeiro em `20`.
- **Ordem estrita de carregamento:** `01..12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 13` (scripts clássicos síncronos, zero `type="module"`).
- **Novos módulos E2 (`dev-ioa.css`, `21..23`):** `DevEngine` (fórmula `AB` travada sobre `C.P.` col `R`, propagação estrita de `null` com `missingInputs`, Golden Test honesto `Sutton-Bangura`, alertas acionáveis, `dev_raw_datasets` + `hub_snapshots` via `HubDB.list`/`put`/`remove`), `TrajectoryLineSVG` (contrato canônico com quebra de linha em `null` e aviso para 1 snapshot) + `DevGapBarSVG` + `DevScatterSVG`, e `DevWorkspace` (5 seções + dossiê + empty state honesto + confirmação 2 cliques inline) montado em `formacao/desenvolvimento`.

## Atualizações da Rodada 5 / Etapa E3 (`2026-12-27`) — Saneamento R4 (`[DEV IOA]` Sigmóide Real) + Ponte de 3 Motores + `CommandPortal` + `WaterfallBridgeSVG` / `RingDonutSVG`
- **Passo 0 (saneamento da auditoria R4):** motor sigmóide real em `21-dev-engine-ioa.js` (`fatorCons`, `E`, `F`, `G`, `H`, `AA`, `ageMult`, `J`, `K`, `IOA`, `AB`), preservação de `jExcel`/`ioaExcel`/`abExcel` vs JS + diffs, `parseDevNum` seguro para decimais EN e milhares `pt-BR`, `parseEstimatedPriceMid`, `parseMinutes` retornando `null` quando ausente (`minsAvailable`), mapeamento de `Id.` bruto → `age`, `checkGoldenTest` recusando fallback `abExcel`, desambiguação de snapshots na mesma data em `buildTrajectorySeries` (`meta.date`/`payload.date`); `clipPath` + `hlController` em `22-dev-charts-svg.js`; calculadora sigmóide manual + nota honesta sobre `AE` ausente em `Planilha1` e bug Excel `AB2→AA2` em `23-dev-views.js`; `z-index` de `.dev-modal-bg` e `.mb-modal-bg` reduzido `1200 → 55` (abaixo de `.drawer-bg` `65` e `.chart-tooltip` `95`).
- **Ordem estrita de carregamento:** `01..12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 13` (scripts clássicos síncronos, zero `type="module"`).
- **Novos módulos E3 (`hub-bridge.css`, `24..25`):** `HubBridge` puro e somente-leitura (matching Prioridade 1 `isRealFmId` e Prioridade 2 `nz(nome)` completo `>= 2` tokens + `|ageDiff|<=1`, sem match por sobrenome isolado, sinalizando `ambiguous: true` em empates; `buildBudgetBridgeSteps` e `buildCompositionSegments`), `WaterfallBridgeSVG`, `RingDonutSVG` e `PlayerCrossEnginePanel` (fechando **9/9** gráficos SVG de `.ai-docs/10`).
- **Integrações cirúrgicas:** `CommandPalette` estendido em `CommandPortal` (`08-views-overview-depth.js`) com badges `[FM v6]`, `[MB TOPSIS]`, `[DEV IOA]`; `PlayerCrossEnginePanel` no `PlayerModal` (`09-views-perf-modals.js`); `RingDonutSVG` em `SalariosVisao` (`12-views-club-salarios-rank.js`); `HubHomeStatusCard` `R5 · E3 Ativo` + atalho `CommandPortal (Ctrl+K)` (`16-hub-shell-views.js`); carga *lazy* do `HubDB`, `unifiedIndex`, `WaterfallBridgeSVG` em `salarios/orcamento` e card somente-leitura de cruzamento em `desempenho/comparar` (`13-app-bootstrap.js`, preservando `10-views-market-dados.js` em **`0 B`** diff).

## Atualizações da Rodada 6 / Etapa E4 (`2026-12-27`) — Saneamento R5 + `FluScoutOfflineXlsx` + Motion Flagship
- **Passo 0 (6 correções cirúrgicas pós-R5):** `useMemo` movido acima de `return null` em `PlayerCrossEnginePanel` (`25-hub-charts-svg.js`, elimina risco de React Error `#310`), aviso explícito para monônimos sem ID FM, `lblShort` `15 → 18` chars em `WaterfallBridgeSVG`, escala dinâmica de `font-size` (`18/15/13`) em `RingDonutSVG`; memoização única de `mbFlat`/`devFlat` em `App` (`13-app-bootstrap.js`) reaproveitada por `buildUnifiedIndex` e `findCrossMatches` (`24-hub-bridge.js`) + rótulos `mbMetaLabel`/`devMetaLabel`; keys únicas em `CommandPalette` (`08-views-overview-depth.js`) + `focusTarget`/`onConsumeFocus` abrindo aba/dossiê em `MoneyballWorkspace` (`20`) e `DevWorkspace` (`23`); `parseEstimatedPriceMid` corrigido para sufixos `m`/`k`/`M`/`mi` sem `SharedFinanceCodec` (`'40m € - 400m €' → 0.22`) + preservação de `tierExcel` (`21-dev-engine-ioa.js`); rótulo curto `'Vendas (X%)'` (`24-hub-bridge.js`).
- **Ordem estrita de carregamento:** `01..12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 13` (scripts clássicos síncronos, zero `type="module"`).
- **E4A — Exportação OOXML `.xlsx` offline (`26-offline-xlsx-export.js`):** ZIP STORE (método 0), CRC-32 IEEE 802.3 (`Uint32Array`), UTF-8, `inlineStr` escapado + remoção de caracteres de controle XML 1.0 + guard contra formula injection (`sanitizeFormulas = true`), omissão estrita de `null`/`undefined`/`NaN`/`Infinity`, `<cols>`, freeze header linha 1 e `<autoFilter>`. Botões `Exportar .xlsx` em `MoneyballWorkspace` (`20`), `DevWorkspace` (`23`), `SalariosVisao` (`12`) e `RankingView` (`12`).
- **E4B — Motion Flagship (`.ai-docs/11`):** tokens atualizados em `obsidian-v2.css` (`--dur-route-out: 280ms`, `--dur-route-in: 860ms`, `--dur-modal-in: 480ms`, `--dur-modal-out: 280ms`, `--dur-hover: 300ms`, `--dur-sidebar: 420ms`, `--dur-theme: 680ms`), `.stagger-1..6` (`45ms` por passo, máx. 6 itens), `prefers-reduced-motion` estendido para `.stagger-1..6`, `usePresence` padrão `280ms` e `useDeferredRoute` sincronizado (`280ms` out / `880ms` in) em `02-theme-nav-icons.js`, e animações GPU-only (`opacity`/`transform`, zero blur) em `.mb-modal-bg`/`.mb-modal` e `.dev-modal-bg`/`.dev-modal`.

## Atualizações da Rodada 7 / Etapa E5 (`2026-12-27`) — Protocolo Refino Flagship + Saneamento pós-R6
- **Passo 0 — Correções estruturais:**
  - `DevDossierModal` (`23-dev-views.js`): `useMemo` movido para antes do retorno condicional (`if(!player)return null;`), eliminando violação de Rules of Hooks (React `#310`).
  - Hierarquia `z-index` unificada: base `0/1`, header/sidebar/dock `19/20/35`, `.hint` `42`, `.modal-bg` `55`, `.mb-modal-bg` e `.dev-modal-bg` `58`, `.color-popover` `60`, `.drawer-bg` `65`, `.cmd-modal-bg` (`Ctrl+K`) `80`, `.chart-tooltip` `95`.
- **Ordem estrita de carregamento (`01, 27, 02..12, 14..26, 13`):** `27-ui-glossary.js` (`FluScoutGlossary`) carregado logo após `01-core-utils-parsers.js` para estar disponível no escopo global de todos os módulos (`02..26` e `13`) e validado na guarda `pe_boot_retry`.
- **Revelação progressiva em 3 camadas (`.ai-docs/12`):** Camada 1 exclusivamente em Português esportivo humano, Camada 2 em tooltips/subtítulos claros e Camada 3 colapsada em `<details class="mb-details">` / `<details class="dev-details">` (fórmulas matemáticas, colunas da planilha, ajustes winsorizados e diagnóstico técnico). Exportações `.xlsx` padronizadas via `FluScoutGlossary.XLSX_HEADERS` e abas `<= 31` chars.
