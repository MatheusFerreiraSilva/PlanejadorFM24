# 01 — Filosofia e Regras Invioláveis

## Origem do Aplicativo
O **Planejador de Elenco FM 2024** nasceu como uma adaptação de um planejador de Football Manager (base FM27) para o **FM 2024**, consolidado em um **arquivo HTML único e offline** (`index.html`) que reúne quatro frentes integradas:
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
  - Mantém single-file HTML offline (`/index.html`), **zero** Tailwind/Bootstrap/CDN de UI externos ou bibliotecas externas de gráficos (SVG puro offline) e preserva 100% do motor matemático `v6.0` e mecânica do `Campo Tático`.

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

## Convenções do FM 2024 Já Adotadas na `v5`
- **Escala monetária (`parseMoney` / `parseRange`):** sufixos `m` e `k`/`K` significam **mil** (`1e3`); sufixo `M` maiúsculo significa **milhão** (`1e6`). *(Nota: bug conhecido com `mi` registrado em `05-roadmap-e-changelog.md`.)*
- **Clube proprietário vs. clube atual (emprestados):** `getMainClub(imp)` detecta o clube mais frequente na lista importada; `activeImp(imp)` filtra o elenco ativo mantendo jogadores sem clube ou do clube principal, enquanto `Imp` oferece filtro `Elenco Ativo` / `Emprestados` / `Todos`.
- **Remates no alvo e proporções:** aliases em `HAL` e regexes em `DRES` tratam colunas em PT-PT/PT-BR/EN, com fallbacks automáticos de porcentagem a partir das contagens brutas quando a coluna `%` não está presente. *(Nota: bug conhecido com `'rem %'` mapeado para `'rem alvo'` registrado em `05-roadmap-e-changelog.md`.)*
- **Rostos e escudos Sortitoutsi:**
  - Rostos: `https://sortitoutsi.b-cdn.net/uploads/face/face_${id}.png` (bloqueado para newgens `ng` com prefixo `r-`).
  - Escudos: `https://sortitoutsi.b-cdn.net/uploads/team/club_${id}.png` ou URL personalizada em `d.ccust` (útil para times de patch).

## Regra de Governança
> **Antes de editar qualquer código em rodadas futuras, ler todos os arquivos relevantes de `.ai-docs/`. Ao terminar qualquer rodada, atualizar `.ai-docs/05-roadmap-e-changelog.md`.**
