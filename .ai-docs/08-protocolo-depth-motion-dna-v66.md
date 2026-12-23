# 08 — Protocolo `v6.6`: Depth, Motion & Tactical DNA (Rodada 7)

> **STATUS: IMPLEMENTADO E AUDITADO (Rodada 7 — `v6.5` Fase B + `v6.6`)**
>
> Este documento consolida a entrega da **Rodada 7 (`v6.5` Fase B + `v6.6`)**, preservando integralmente o motor matemático `v6.0` (`.ai-docs/04-motor-matematico-v6.md`) e preparando a base estrutural antes dos gráficos de telemetria avançados de R8–R9 (`.ai-docs/07-protocolo-graficos-v7.md`).

---

## 1. Sistema Unificado de Ícones SVG & Tipografia
- **Zero emojis na UI:** substituídos todos os emojis funcionais (`🏠`, `💸`, `🔄`, `💡`, `⚠️`, `⚡`, `📐`, `📡`, `ℹ️`, `💰`, `📥`, `🔍`, `➕`, `⚖️`, `📷`, `✏️`, `➖`, `➡️`, `⭕`, `⬜`, `🧹`, `↩️`, `🧽`, `🔁`) por `<Icon name sz cls />` alimentado por `ICON_PATHS` (`strokeWidth=1.8`, `viewBox="0 0 24 24"`, `aria-hidden="true"`).
- **Retornos de setor (`emo`):** alterados para códigos táticos limpos de 2 letras (`GR`, `DF`, `VL`, `MC`, `AT`) sem emojis.
- **Tipografia & Hierarquia:** `Plus Jakarta Sans` (`--font-sans`) para interface e `Space Grotesk` (`--font-display`, classes `.fdisp`, `.kpi-val`, `.card-title`, `.slot-score .val`) para números-chave e títulos de destaque, combinada a `.micro-lbl` e `.tnum` (`tabular-nums lining-nums`).
- **`Face` com fundo escuro suave:** `<img>` de rostos recebe `borderRadius` proporcional (`Math.max(6, Math.round(sz * 0.18))`) e `background: rgba(255,255,255,0.03)` para evitar quadros brancos/quadrados abruptos.

---

## 2. Elevação Visual (`.elev-1` / `.elev-2`) & Higiene Mobile
- **Bordas diagonais & 3 camadas de sombra:** `.elev-1` e `.elev-2` combinam borda diagonal luminosa (`top-left` suave → `--club-2`), `corner glows` internos e 3 camadas de sombra sem `backdrop-filter` em células repetidas.
- **`.seg` auto-dimensionado:** `display: inline-flex; width: auto; max-width: 100%; flex: none` e `white-space: nowrap` nos botões, evitando quebra em duas linhas ou colisão com badges adjacentes (ex.: `TacticalDNAPanel`).
- **Overflow `0px` em `390×844`:** `.pyr-hd`, `@media (max-width: 560px)` para `.pyr-row,.pyr-hd` e `min-width: 0` nos filhos diretos de `.bento-12`, `.exec-body-grid` e `.exec-hero-grid`.

---

## 3. Coreografia 2 Fases (`useDeferredRoute` & `usePresence`)
> *Sincronizado na Rodada 1 / E0.1: tokens CSS vigentes em `public/styles/obsidian-v2.css` são `--ease-silky: cubic-bezier(.16, 1, .3, 1)`, `--ease-exit: cubic-bezier(.4, 0, 1, 1)`, `--dur-route-out: 280ms`, `--dur-route-in: 680ms`, `--dur-modal-in: 440ms`, `--dur-modal-out: 300ms`, `--dur-hover: 340ms`, `--dur-sidebar: 440ms` e `--dur-theme: 680ms`. Metas futuras (R2+) vivem em `.ai-docs/11-protocolo-motion-flagship.md`.*
- **`useDeferredRoute(route)` (`public/js/02-theme-nav-icons.js`):**
  - Fase `exiting` (timer JS `220ms`; token CSS `--dur-route-out: 280ms`) antes de trocar `shown` para a nova rota, seguida de double-`rAF` + guarda de fallback `48ms` (`startEnter`) para ativar `entering` (timer JS `700ms` até `idle`; token CSS `--dur-route-in: 680ms`).
  - Cliques rápidos/mesma rota limpam timers e evitam travamento em `.is-exiting`.
- **`usePresence(open, durationMs = 300)`:**
  - Mantém modais (`PlayerModal`, `CompareModal`, `CommandPalette`, `SlotPickerModal`), drawers (`ClubSettingsDrawer`, `MethodologyDrawer`) e `ClubThemePopover` montados com classe `.is-closing` (`durationMs` default `300ms`, alinhado a `--dur-modal-out: 300ms`; entrada CSS `--dur-modal-in: 440ms`) antes de desmontar.
  - `PlayerModal` preserva o último atleta em `lastRef` durante o fade-out e executa todos os hooks incondicionalmente antes de `if (!mounted || !curP) return null`.
- **Carta FIFA 3D Tilt (`±3°`):** `.fifa-card-wrap` + `.fifa-card.fifa-card-3d` atualizam `--rx`, `--ry`, `--gx`, `--gy`, `--go` via `requestAnimationFrame` (**zero `setState` em `pointermove`**), respeitando `prefers-reduced-motion: reduce` e `(hover: hover)`.


---

## 4. Motores Desacoplados de Profundidade & DNA Tático
- **`rowTargetSector(rowPos)`:** converte rótulos humanos de linha (`Goleiro`, `Zagueiro`, `Lateral`, `Volante`, `Meia central`, `Meia armador`, `Ponta`, `Atacante`) para o setor canônico `v6.0` sem alterar `posCat()`.
- **`getSectorFit(player, rowPos)`:** retorna afinidade `3` (setor primário idêntico), `2` (setor secundário elegível em `pos`), `1` (setor adjacente de linha via `ADJ_SECTORS`, sempre `0` para `g` vs linha) ou `0` (incompatível).
- **`autoFillFormDepth(d, scoresObj)`:**
  - Passo 0: aloca titulares pela coluna `esc` do FM via `ESC_MAP`.
  - Passo 1A: completa titulares restantes priorizando afinidade natural (`fit >= 2`, ordenado por `idxGeral`).
  - Passo 1B: preenche titulares ainda abertos apenas com linha adjacente (`fit >= 1`, nunca `g` fora do gol nem `fit === 0`).
  - Passos 2A / 2B: preenche reservas (`s[1]`) com elegíveis restantes.
  - Passo 3: aloca jovens/base restantes (`s[2]`).
  - Passo 4: distribui excedente sem duplicatas nos buckets `yth` (`s.length >= 3`).
- **`computeDepthAnalysis(d, scoresObj)`:** calcula preenchimento do XI (`starterCount`), lacunas (`holes` / `holeCount`), média simples `avgStarter` / `avgStarterOvr` e média ponderada por minutos `weightedLayerStats` com fallback seguro `'unweighted-no-mins'` quando todos os titulares possuem `0'` (sem `NaN`).
- **`computeTacticalDNA(d, scoresObj, scope)`:** agrega os 6 eixos hexagonais de linha (`HEX_AXES_OUT_V6`) no escopo `'starters'` (XI) ou `'all'` (Elenco ativo), **excluindo goleiros** (`excludedGkCount`) para preservar comparabilidade contra a âncora Série A (`73`), e gera recomendações (`advice`).

---

## 5. Novos Módulos de Interface (`Início`, `Profundidade`, `Ctrl+K`) & Fix `Imp`
- **Novo `Início` Executivo (`OverviewBento`):** 3 Hero Cards `.hero-card.elev-2` (`Saúde Financeira`, `Força do XI & Profundidade`, `Estrangeiros & Ciclo`), painel `Raio-X do Elenco`, `Pirâmide Etária` interativa, `Top 3 Salários`, `Trilho de Alertas & Ações` clicável com navegação direta via `goTab` e `Estrangeiros Ativos`.
- **`DepthBoard` + `SlotPickerModal` + `TacticalDNAPanel`:** substitui a sub-aba `Formação → Profundidade` com 3 colunas em cards Obsidian sólidos (`#141720`/`#161b26`, **zero `backdrop-filter`**), chips de lacuna com scroll+pulso (`is-pulse`), alternância para `Tabela Clássica` (`Squad`), seletor modal por setor e barras horizontais de DNA centradas em `73` (zero gráficos R8).
- **`CommandPalette` (`Ctrl+K` / `Cmd+K`):** busca rápida em `squadPool` + `marketPool` (abre `PlayerModal`), todas as sub-abas das 6 super-abas e ações rápidas (`Auto-Preencher Elenco`, `Clube & Regras`, `Guia v6.0`, `Recolher/Expandir barra lateral`, `Exportar JSON`).
- **Fix do parser `Imp` (cabeçalhos em português):** regex expandidas para capturar `"Posição"` (`pi`: `posicao|posicoes`) e `"Nacionalidade"` (`ti`: `nacional|nacionalidade`) nos exports HTML em PT-PT/PT-BR do FM 2024.
