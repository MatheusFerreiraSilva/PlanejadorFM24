# 09 — Protocolo Hub Unificado: Planejador FM 2024 + FLU SCOUT `7.5.1`

> **STATUS: GOVERNANÇA ATIVA (Rodada 1 / Etapa E0.1 — Split Modular Estático)**
>
> Este documento estabelece a arquitetura, o isolamento de dados e as regras de convivência entre o **Planejador de Elenco FM 2024 (`v7.0`)** e o futuro módulo **FLU SCOUT `7.5.1`** *(sempre usar a grafia oficial `FLU SCOUT`, nunca "Flow Scout")*.

---

## 1. Stack & Arquitetura Imutáveis
- **Runtime obrigatório:** `React 18.3.1` + `ReactDOM 18.3.1` + `htm 3.1.1` (scripts clássicos síncronos carregados antes de `public/js/01..13`).
- **Proibições absolutas:** zero bundler na app real, zero transpilação, zero `<script type="module">`, zero `async`/`defer` nos scripts locais, zero Tailwind/Bootstrap/Chart.js/D3/Lucide React.
- **Módulos estáticos em `public/`:**
  - `public/styles/obsidian-v2.css` (CSS único do design system **Obsidian Club OS**).
  - `public/js/01-core-utils-parsers.js` … `public/js/13-app-bootstrap.js` (ordem estrita de execução no escopo global).
  - `src/` e `vite.config.ts` são scaffold do workspace AI Studio e **não** fazem parte do runtime da aplicação.
- **Gráficos & Ícones:** 100% SVG puro offline (`ICON_PATHS` + `Icon`/`NavIcon` e os primitivos SVG nativos).
  - **Ativos (`v7.0`):** `ChartCard`, `RadarHexSVG`, `PercentilePizzaSVG`, `BipolarSpectrumSVG`, `DottedArcGaugeSVG`, `BeeswarmPositionSVG`, `AgingCurveSVG`, `ContractWallSVG`, `SimDivergingBarsSVG`, `HyperBarMatrix` e `SalaryOrbStripSVG`.
  - **Previstos (R2+):** `WaterfallBridgeSVG`, `TrajectoryLineSVG` e `RingDonutSVG`.
- **Exportação & Importação:**
  - PNG: `exportSvgCardToPng` (`2×` HiDPI nativo em `<canvas>`).
  - Futura exportação `.xlsx`: `FluScoutOfflineXlsx` (`5.279 B`, OOXML nativo offline).
  - Futura importação `.xlsx`/`.xlsm`: `SheetJS` (`xlsx@0.18.5`) carregado de forma estritamente **lazy** (somente no clique de importar planilha, nunca no boot).
- **Localização & Segurança:** `pt-BR` (vírgula decimal, ponto de milhar, `cur` dinâmico — nunca hardcoded `€` ou `R$`), zero `innerHTML` com dados do usuário (tudo via `htm`), e `safeSvgId` via `React.useId()` em `<defs>` de SVG.

---

## 2. Leis de Produto & Motor (Lei #1 v2 – Lei #7)
1. **Lei #1 v2 — Escopo de Dados & Persistência:**
   - As 5 chaves `localStorage` existentes (`pe_plans_fm24`, `pe_cur_fm24`, `pe_ui_sidebar_collapsed`, `pe_ui_last_tab`, `pe_ui_last_subtab`) permanecem **exclusivamente** para planos, elenco, tática, finanças e preferências de UI já existentes.
   - **Bases brutas de Excel (Moneyball / Desenvolvimento) jamais entram no `localStorage`.** A partir da R2, viverão exclusivamente em **`IndexedDB`** com chave dedicada e schema versionado.
2. **Lei #2 — Três Motores Isolados + Ponte Explícita:**
   - **`[FM v6]`:** estatísticas HTML do jogo (`calcScores` + `OVR 45–99` + `v6.6 Depth/DNA`) — **nunca** misturado nem alterado pelas abas FLU SCOUT.
   - **`[MB TOPSIS]`:** Moneyball Excel (distância Euclidiana winsorizada + TOPSIS `0–100` + Pareto Trifecta/Elite).
   - **`[DEV IOA]`:** Desenvolvimento Excel (`J`, `IOA`, `AB`, `AE`, curva de projeção e alertas).
   - **Ponte de 3 Motores:** único ponto de contato entre os três motores, operando em modo **somente leitura cruzada** por ID FM ou nome normalizado + idade. **Nunca** sobrescreve `d.vT`, `d.vS` ou `d._impRev` sem ação explícita do usuário.
3. **Lei #3 — Determinismo:** `d._impRev` só incrementa quando `d.imp` muda de fato; `d.clubTheme` e preferências de UI jamais alteram cálculos esportivos ou financeiros.
4. **Lei #4 — Zero Fake Data:** nenhum fallback silencioso inventa números onde não há coluna ou métrica válida (`'—'` ou `null` explícito + renomeação transparente de denominador quando aplicável).
5. **Lei #5 — Regra do Campo Tático:** durante interação/arraste no Campo (`is-interacting`), `backdrop-filter` / `blur` dinâmico deve ser suspenso; `Ctrl+Z` (undo), drag & drop e exportação PNG permanecem intactos.
6. **Lei #6 — Design Obsidian Club OS:** paleta derivada exclusivamente de `--club-1`, `--club-2`, `--club-3` + superfície Obsidian (`obsidian-backdrop`, `obsidian-grain`), sem cores hardcoded fora dos tokens semânticos (`CHART_SEM` / `--sem-*`).
7. **Lei #7 — Motion Flagship & Acessibilidade:** toda animação respeita `@media (prefers-reduced-motion: reduce)`, usa exclusivamente `transform` / `opacity` / `clip-path` (zero `filter: blur()` em loop contínuo — *zero-blur guard*), e mantém saídas mais rápidas que entradas (ver `.ai-docs/11-protocolo-motion-flagship.md`).

---

## 3. Regras de Ouro para a Ponte de 3 Motores (R2+)
- **Identidade de cruzamento:** priorizar sempre `isRealFmId(id)`; quando ausente, casar `nz(nome) + idade` com confirmação de unicidade (nunca casar token único de sobrenome).
- **Isolamento de estado:** dados de `[MB TOPSIS]` e `[DEV IOA]` vivem em stores `IndexedDB` separados e em estados React independentes do array `plans` (`d`), evitando poluir `structuredClone` ou inflar exportações JSON de planos.
- **Imutabilidade financeira:** sugestões vindas de Moneyball/Desenvolvimento podem abrir `PlayerModal` ou propor adição a `d.buy` apenas mediante **clique explícito do usuário**, sem inventar preço (`c: ''`) e sem incrementar `d._impRev`.
- **Degradação elegante:** se o usuário não importar planilhas Excel, 100% do Planejador FM 2024 (`[FM v6]`) continua funcionando normalmente com zero requisições de rede extras no boot.

---

## 4. Referências Cruzadas
- Motor `[FM v6]`: `.ai-docs/04-motor-matematico-v6.md`
- Design Obsidian Club OS: `.ai-docs/03-design-system-congelado.md` e `.ai-docs/06-protocolo-design-v2.md`
- Gráficos `v7.0`: `.ai-docs/07-protocolo-graficos-v7.md`
- Depth / DNA `v6.6`: `.ai-docs/08-protocolo-depth-motion-dna-v66.md`
- Moneyball & Desenvolvimento (`FLU SCOUT 7.5.1`): `.ai-docs/10-protocolo-moneyball-dev.md`
- Motion Flagship: `.ai-docs/11-protocolo-motion-flagship.md`
