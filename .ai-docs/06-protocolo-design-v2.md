# 06 — Protocolo Design v2: Obsidian Club OS (Dinâmico & Liquid Glass)

> **STATUS: FASE A (R6) E FASE B (R7) IMPLEMENTADAS (`v6.6`)**
>
> A **Fase A** (Lei #1 v2, motor 60-30-10 dinâmico de 3 camadas, Liquid Glass óptico desktop, shell flutuante retrátil, dock mobile, 6 super-abas e drawers `Clube & Regras`/`Guia`) foi implementada na **Rodada 6 (`v6.5`)**. A **Fase B** e o protocolo **`v6.6` ("Depth, Motion & Tactical DNA")** (novo `Início` com 3 Hero KPIs + Pirâmide Etária + Trilho de Alertas, `Command Palette Ctrl+K` completa, `DepthBoard` com DNA Tático da Formação e `Auto-Preencher`, `Presence` + `routePhase`, Carta FIFA tilt 3D em CSS vars e zero emojis na UI — detalhados em `.ai-docs/08-protocolo-depth-motion-dna-v66.md`) foram implementados na **Rodada 7 (`v6.6`)**.

---

## 1. Identidade e Lei #1 v2
- **Nome oficial:** **Obsidian Club OS (Dinâmico & Liquid Glass)**.
- **Lei #1 v2 (vigente SOMENTE a partir da Rodada 6):** substitui o congelamento visual da `v5`, estabelecendo um sistema escuro obsidian com tematização automática **60-30-10** derivada do escudo/clube ativo e superfícies **Liquid Glass** exclusivas para chrome flutuante no desktop.
- **Imutabilidade estrutural:** manter single-file HTML offline (zero Tailwind/Bootstrap/framework CSS externo) e preservar 100% da integridade funcional da Aba `Campo Tático`, `localStorage`, Exportar/Importar JSON e motor matemático `v6`.

---

## 2. Motor Automático de Cores pela ID do Clube (3 Camadas)
1. **Camada 1 — Extração via Canvas + K-Means (`48×48`):**
   - Ao carregar escudo (upload local ou `crossOrigin="anonymous"` com fallback seguro), reduz para `48×48`, ignora pixels transparentes/quase-pretos/quase-brancos neutros (exceto branco institucional quando relevante) e executa quantização/K-Means com **distância mínima de matiz** para separar primária, secundária e terciária reais.
2. **Camada 2 — Presets Instantâneos Offline Embutidos:**
   - Dicionário offline por `Club ID` / nome normalizado com carga imediata antes mesmo do fetch de imagem.
   - **Preset oficial de referência já especificado — Fluminense FC:**
     - **Primária (60%):** `#870A28` (Vinho / Grená)
     - **Secundária (30%):** `#00613C` (Verde)
     - **Terciária (10%):** `#FFFFFF` (Branco)
3. **Camada 3 — Override Manual:**
   - **3 color pickers** (`--club-1`, `--club-2`, `--club-3`).
   - Botão **`Inverter 1 ↔ 2`**.
   - Seletor de intensidade: **`Sutil` / `Equilibrado` / `Intenso`**.
   - Botão **`Re-extrair do Escudo`**.

---

## 3. Regra 60-30-10 Calibrada sobre Obsidian
- **Canvas base:** `#08090c` com gradiente radial sutil apontando para `--club-1` (`14–20%` de opacidade conforme intensidade) + **grain SVG anti-banding** (`opacity: 0.025`).
- **Primária (`--club-1`, 60%):** atmosfera de fundo, glow focal do hero, acento estrutural do cabeçalho/sidebar ativa e rim dominante.
- **Secundária (`--club-2`, 30%):** estrutura de cards, indicadores secundários, borda diagonal luminosa e canto oposto de iluminação (`radial-gradient`).
- **Terciária (`--club-3`, 10%):** micro-destaques, textos/badges de alto contraste com **guardrail WCAG AA `>= 4.5:1`**.
- **Status semânticos ISOLADOS (nunca misturados com cores do clube):**
  - `--sem-ok: #34d399`
  - `--sem-warn: #fbbf24`
  - `--sem-bad: #fb7185`
  - `--sem-info: #60a5fa`
  - `--strat: #a78bfa` (estratégia / newgen / camadas especiais)
  - *Motivo:* evitar confusão visual quando o clube usa vinho/vermelho (`#870A28`) ou verde (`#00613C`).

---

## 4. Caixas Bem Saltadas & 3 Níveis de Elevação
- **Borda diagonal luminosa (`1px`):** gradiente do canto `top-left` (branco suave `rgba(255,255,255,0.16)`) até `bottom-right` (`--club-2` translúcido).
- **Corner glows opostos internos:** `radial-gradient` discreto em dois cantos opostos para dar profundidade sem poluir leitura.
- **Sombra em 3 camadas:**
  1. `inset` topo branco suave (`rgba(255,255,255,0.16)`).
  2. `inset` base escura (`rgba(0,0,0,0.50)`).
  3. Drop shadow dupla externa + glow primário controlado (`--club-1`).
- **3 níveis de elevação:**
  - *Nível 1 (Base Cards):* painéis analíticos e blocos de lista.
  - *Nível 2 (Focus Cards):* Hero KPIs, Carta FIFA, painéis de simulação ativa.
  - *Nível 3 (Floating Chrome):* sidebar, topbar pill, dock, modais, drawers, tooltips e toasts.

---

## 5. Liquid Glass Verídico no Desktop
- **Receita óptica:**
  - Base translúcida em camada dupla.
  - `backdrop-filter: blur(26px) saturate(195%) brightness(1.09)`.
  - Filtro SVG `<filter>` (`feDisplacementMap` + `feGaussianBlur` + `feSpecularLighting`) com fallback limpo via `@supports`.
  - **Rim light Fresnel** e reflexo vivo seguindo cursor (`--mx` / `--my`).
- **Onde é PERMITIDO (superfícies únicas flutuantes):**
  - Sidebar retrátil flutuante (`236px ↔ 72px`).
  - Topbar pill.
  - `.sim-bar`.
  - `.seg`.
  - Dock do `Campo Tático`.
  - Modais (`PlayerModal`, `CompareModal`), drawers (`Clube & Regras`, `Guia`) e toasts.
  - Bottom dock mobile (`<1024px`).
- **Onde é ESTRITAMENTE PROIBIDO:**
  - **NUNCA** aplicar Liquid Glass / `backdrop-filter` / `feDisplacementMap` em linhas repetidas de tabela (ex.: `337` atletas no `Mercado`).
  - **Zero blur/transição durante arraste** de pinos ou traços vetoriais no `Campo Tático`.

---

## 6. Arquitetura de Navegação — 6 Super-Abas (Nomes Humanos)
1. **`Início`** — 3 Hero KPIs Obsidian + Raio-X da Formação + Trilho Direito de Alertas.
2. **`Formação`** — `Profundidade` · `Saídas & Empréstimos` · `Observados`.
3. **`Salários`** — `Visão da Folha` · `Orçamento & Caixa` · `Plano de Compras`.
4. **`Desempenho`** — `Custo-Benefício` · `Ranking` · `Comparar`.
5. **`Mercado`** — `Meu Elenco` · `Mercado da Liga / Emprestados` · `Importar FM`.
6. **`Campo Tático`** — modo foco com recolhimento automático opcional da sidebar.

- **Drawers laterais:** `Clube & Regras` (parâmetros do save, `homeNat`, `M_ref`, cores 60-30-10) e `Guia` (metodologia `v6` explicada em linguagem clara).

---

## 7. Upgrades Flagship
- **`Command Palette (Ctrl+K)`:** busca instantânea de atletas (`squadPool` + `marketPool`), navegação entre super-abas e ações rápidas.
- **Atalho `[`:** recolhe/expande a sidebar flutuante (`236px ↔ 72px`).
- **Carta FIFA Tilt 3D (`±3°`):** inclinação sutil baseada na posição do ponteiro com brilho especular discreto.
- **Badge vivo do clube:** exibe escudo + 3 pontos `60/30/10` (`--club-1`, `--club-2`, `--club-3`).
- **Botões em 3 níveis:** primário (acento/clube), secundário (elevado), ghost/micro.
- **Estados vazios guiados:** orientam exatamente qual ação tomar (importar HTML FM, selecionar `Meu Clube`, adicionar alvo).

---

## 8. Coreografia de Animações ("Silky & Unhurried")
> *Sincronizado na Rodada 1 / E0.1 com os valores reais vigentes em `public/styles/obsidian-v2.css` (metas futuras de Motion Flagship isoladas em `.ai-docs/11-protocolo-motion-flagship.md`).*
- **Curvas padrão:** `--ease-silky: cubic-bezier(.16, 1, .3, 1)` · `--ease-exit: cubic-bezier(.4, 0, 1, 1)`.
- **Troca de aba (CSS):** `--dur-route-out: 280ms` + `--dur-route-in: 680ms` com `translateY(14px → 0)`.
- **Hover / Sidebar / Tema:** `--dur-hover: 340ms` · `--dur-sidebar: 440ms` · `--dur-theme: 680ms`.
- **Modais e drawers:** `--dur-modal-in: 440ms` / `--dur-modal-out: 300ms`.
- **Acessibilidade obrigatória:** respeitar `@media (prefers-reduced-motion: reduce)` (`route-out: 0ms`, `route-in: 120ms`, `modal-in: 120ms`, `modal-out: 0ms`, `hover/sidebar/theme: 1ms`).

