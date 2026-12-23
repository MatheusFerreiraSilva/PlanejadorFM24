# 01 — Filosofia e Regras Invioláveis

## Origem do Aplicativo
O **Planejador de Elenco FM 2024** nasceu como uma adaptação de um planejador de Football Manager (base FM27) para o **FM 2024**, mantido em **HTML/JS/CSS estáticos sem bundler** (`/index.html` + `public/styles/obsidian-v2.css` + `public/js/01..13`, split modular literal executado na Rodada 1 / E0.1) que reúne quatro frentes integradas:
1. **Gestão financeira e orçamentária** (folha salarial, retenção de transferências, vendas, empréstimos, compras planejadas e câmbio).
2. **Profundidade de elenco e conformidade** (formação titular/reservas/jovens, alvos futuros, limite de estrangeiros, pirâmide etária e vencimento contratual).
3. **Prancheta tática interativa** (`Campo Tático` com múltiplas táticas, presets, desenho vetorial SVG, histórico `Ctrl+Z`, exportação PNG e gerador automático de `XI`).
4. **Scouting estatístico** (importação de tabelas HTML exportadas do FM 2024 via `Ctrl+P → Página Web HTML`, rankings totais e `/90`, comparador direto com radar hexagonal e fronteira eficiente de Pareto).

## Por Que Existem as 3 Camadas Estatísticas
Na formulação original baseada apenas em normalização linear intra-elenco, surgiu uma distorção crítica: um atleta com ~90 minutos jogados e bons eventos isolados atingia nota **100**, enquanto um goleiro titular com ~1.600 minutos colapsava em **0**.

Para eliminar essa distorção de amostra curta e separar funções analíticas diferentes, o motor da `v5` foi estruturado em **3 camadas sincronizadas**:

1. **`Idx Pos` (0–100) — Disputa Intra-Setor**
   - Compara o atleta apenas contra pares do mesmo setor (`g`, `zag`, `lat`, `vol`, `mei`, `pon`, `ata`).
   - Aplica suavização bayesiana (`C_min = mins / (mins + M_ref)`) contra amostras curtas para puxar atletas pouco utilizados em direção à linha neutra.
2. **`Idx Geral` (0–100) — Ranking Transversal de Gestão**
   - Ordena todo o elenco (do 1º ao último) combinando desempenho setorial (`Idx Pos`), nota média do motor do FM e volume real de utilização.
   - Alimenta o veredito competitivo (`Pilar`, `Titular / Rotação`, `Observação`, `Negociável`).
3. **`OVR FIFA` (45–99) + Radar Hexagonal de 6 Pilares — Régua Externa de Mercado**
   - Avalia o atleta contra âncoras externas independentes do elenco interno:
     - **Média Série A:** ~73 (polígono pontilhado de referência no radar).
     - **Destaques Série A:** 77–84.
     - **Elite Mundial:** 93–96.

## As 7 Leis Invioláveis do Projeto

### Lei 1 v2 — Obsidian Club OS (60-30-10 Dinâmico & Liquid Glass)
- *Vigente a partir da Rodada 6 (`v6.5`), ampliada na Rodada 7 (`v6.6`) e concluída no Telemetry Studio `v7.0` nas Rodadas 8–9:*
  - Base fixa obsidian (`#08090c` / `#111319` / `#161922`) com tematização automática **60-30-10** derivada do clube/escudo ativo (`d.clubTheme`) via 3 camadas: Preset Oficial offline (Fluminense `#870A28` / `#00613C` / `#FFFFFF`), extração K-Means determinística (`48×48`) e override manual.
  - Tipografia editorial **Plus Jakarta Sans** + **Space Grotesk** (`tabular-nums lining-nums`) e **zero emojis na UI** (todos os ícones via componente SVG inline único `<Icon />`).
  - Cores semânticas (`--sem-ok: #34d399`, `--sem-warn: #fbbf24`, `--sem-bad: #fb7185`, `--sem-info: #60a5fa`, `--strat: #a78bfa`) permanecem **estritamente isoladas** das cores do clube; em gráficos (`deriveChartPalette`), cores do clube são elevadas para contraste `>= 4.5:1` sobre Obsidian.
  - **Liquid Glass óptico** (`feImage` + `feDisplacementMap` com fallback `@supports`) é exclusivo de superfícies flutuantes únicas no desktop (`>= 1024px`) — **estritamente proibido** dentro de `<svg>`, linhas/células de tabelas (`tr`/`td`/`tbody`), mini-cards de profundidade (`.slot-card`), listas de 337 atletas ou no canvas/SVG do `Campo Tático`.
  - Mantém arquitetura estática offline sem bundler (`/index.html` + `public/styles/` + `public/js/01..13`, React `18.3.1` + `htm 3.1.1`), **zero** Tailwind/Bootstrap/CDN de UI externos ou bibliotecas externas de gráficos (SVG puro offline) e preserva 100% do motor matemático `v6.0` e mecânica do `Campo Tático`.

### Lei 2 — Médias da Série A Fixas no Código (`SERIE_A_REF`)
- Decisão arquitetural fechada para a `v6`: as médias empíricas da Série A (`N = 337`, corte `≥ 390'`) serão embutidas como constantes fixas no código.
- Não haverá importação de um HTML separado apenas para carregar novas médias no futuro.
- A mesma régua estatística deve valer tanto para HTML de liga inteira (ex.: 20 clubes / 337 atletas) quanto para HTML de clube único.

### Lei 3 — Simplicidade e Cirurgia
- Sem over-engineering, sem abstrações gratuitas e sem quebrar módulos estáveis — em especial a **Aba 2 (`Campo Tático`)**, o sistema de cores, a importação/exportação JSON e a persistência em `localStorage`.

### Lei 4 — Retrocompatibilidade Total
- Preservar integralmente as chaves de `localStorage`: `'pe_plans_fm24'` e `'pe_cur_fm24'`.
- Novos campos adicionados na `v6` (ex.: `d.myClub`) devem ser inicializados de forma segura em `norm(d)` sem quebrar saves ou JSONs antigos.

### Lei 5 — Integridade de IDs e Rostos
- Quando a coluna `IDU` não vier no HTML importado, IDs sintéticos (`syn-` + hash FNV-1a) devem combinar `Nome + Clube + Idade` para evitar colisão entre homônimos (ex.: dois `Danilo` em clubes distintos).
- **Nunca** aplicar `.replace(/\D/g, '')` sobre IDs sintéticos em comparações de busca ou na montagem de URLs de rosto do Sortitoutsi.

### Lei 6 — Honestidade Estatística (Zero Invenção)
- Não tratar coluna ausente no HTML como `0` (nem plotar eixos `null`/`0'` como `50` ou `73` em teias, pizzas de percentis ou espectros bipolares).
- Não dividir duas vezes por `mins / 90` colunas que já vêm expressas em `/90` no HTML do FM.
- Não inventar desvios-padrão (`σ`), percentis (`P10`, `P92`) ou referências "reais" se não forem extraídos diretamente do HTML bruto da liga; sinalizar explicitamente `Amostra pequena (N<8)` quando a amostra setorial for reduzida.

### Lei 7 — Protocolo de Implementação Completa
- Em toda rodada futura, entregar código completo e executável (zero `// ...`, truncamentos, placeholders ou stubs).
- Manter `.ai-docs/` sempre sincronizado com o estado real do código.

## Convenções do FM 2024 Ativas (`v6.0` / `v7.0`)
- **Escala monetária (`num` / `parseMoney` / `parseRange`):** `num` (`public/js/01-core-utils-parsers.js`) e `parseMoney` já tratam explicitamente `[mM][iI](?![a-zA-Z])`, `milhão`/`milhões`, `million`, `M` (`1e6`), `mil`, `m` e `k`/`K` (`1e3`).
- **Clube proprietário vs. clube atual (emprestados):** `getClubCounts`, `isMultiClubLeague`, `resolveMyClub`, `getSquadPool` e `getMarketPool` isolam o clube ativo dos demais clubes da liga/emprestados.
- **Remates no alvo e proporções:** `HAL` (`public/js/03-storage-norm-helpers.js`) já mapeia `'rem %': 'rem pct'` (isolado de `remon`), com fallbacks automáticos a partir das contagens brutas quando a coluna `%` não está presente.
- **Rostos e escudos Sortitoutsi:**
  - Rostos: `https://sortitoutsi.b-cdn.net/uploads/face/face_${id}.png` (bloqueado para newgens `ng` com prefixo `r-` e IDs sintéticos `syn-`).
  - Escudos: `https://sortitoutsi.b-cdn.net/uploads/team/club_${id}.png` ou URL personalizada em `d.ccust` (útil para times de patch).

## Leis Expandidas para o Hub Unificado (FLU SCOUT `7.5.1`)
A partir da **Rodada 1 / Etapa E0.1**, as regras de segregação `localStorage` vs. `IndexedDB`, isolamento dos 3 motores (`[FM v6]`, `[MB TOPSIS]`, `[DEV IOA]`), Ponte de 3 Motores, fórmula travada de `AB` (Sutton-Bangura) e Motion Flagship estão consolidadas nos protocolos:
- `.ai-docs/09-protocolo-hub-unificado.md` — Leis #1 v2 a #7, arquitetura modular e Ponte de 3 Motores.
- `.ai-docs/10-protocolo-moneyball-dev.md` — Moneyball V4.9 (9 sub-abas) e Desenvolvimento IOA/AB (`FLU SCOUT 7.5.1`).
- `.ai-docs/11-protocolo-motion-flagship.md` — Tokens CSS vigentes vs. metas futuras de Motion Flagship e *zero-blur guard*.

## Regra de Governança
> **Antes de editar qualquer código em rodadas futuras, ler todos os arquivos relevantes de `.ai-docs/` (`01` a `11`). Ao terminar qualquer rodada, atualizar `.ai-docs/05-roadmap-e-changelog.md`.**
