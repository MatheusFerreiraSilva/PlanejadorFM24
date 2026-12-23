# 10 — Protocolo Moneyball & Desenvolvimento (FLU SCOUT `7.5.1`)

> **STATUS: ESPECIFICAÇÃO TRAVADA ANTES DA R2 (sem código implementado na E0.1)**
>
> Este documento congela as fórmulas, invariantes de domínio e restrições arquiteturais para a absorção dos motores **`[MB TOPSIS]`** e **`[DEV IOA]`** vindos do **FLU SCOUT `7.5.1`** *(nomenclatura oficial; nunca usar "Flow Scout")*.

---

## 1. Motor `[MB TOPSIS]` — Moneyball FM24 (`V4.9`)
- **Fonte original:** `Moneyball FM24 (Euros) by AllanFCL & Bracinho V4.9.xlsm` (importação via `SheetJS` `xlsx@0.18.5` **lazy**; armazenamento bruto exclusivamente em **`IndexedDB`**, nunca em `localStorage`).
- **Independência matemática (mitigação do bug histórico de `MIN()`):**
  - Embora o usuário já tenha corrigido localmente as colunas `DE`, `DF` e `DG` na planilha, o app **sempre recomputará normalizações, percentis, distância Euclidiana winsorizada e score TOPSIS (`0–100`) diretamente em JavaScript sobre os dados brutos**, sem depender de células pré-calculadas do Excel.
- **Métricas principais:**
  - **Distância Euclidiana winsorizada** por perfil posicional.
  - **TOPSIS (`0–100`)** com âncoras claras e sem colapso em amostras pequenas.
  - **Pareto Trifecta / Elite** para evidenciar jogadores que combinam eficiência, volume e custo.
- **Preservação das 9 sub-abas Moneyball/Scouting:**
  - As **9 sub-abas** previstas para o ecossistema Moneyball/Scouting devem ser preservadas sem colapsar nem unificar os pesos entre posições distintas (cada grupo posicional mantém seu próprio vetor de pesos e métricas relevantes).
  - *Estrutura de referência das 9 sub-abas:*
    1. Visão Geral / Resumo da Importação Moneyball
    2. Goleiros (perfil `GOL`)
    3. Zagueiros (perfil `ZAG`)
    4. Laterais / Alas (perfil `LAT`)
    5. Volantes (perfil `VOL`)
    6. Meias / Armadores (perfil `MEI` — pesos dedicados, nunca unificados com volantes/pontas)
    7. Pontas / Extremos (perfil `PON`)
    8. Atacantes / Centroavantes (perfil `ATA`)
    9. Trifecta / Elite & Comparador Cruzado (Pareto + leitura pela Ponte de 3 Motores)
- **Honestidade estatística (Lei #4):** colunas ausentes viram `null` / `'—'` explícito (nunca `0` inventado); `cur` dinâmico (nunca hardcoded `€` ou `R$`); números em `pt-BR`.

---

## 2. Motor `[DEV IOA]` — Desenvolvimento de Jogadores
- **Fonte original:** `Desenvolvimento de Jogadores.xlsx` (importação **lazy** via `SheetJS` + persistência bruta exclusiva em **`IndexedDB`**).
- **Métricas núcleo:** `J`, `IOA`, `AB`, `AE`, curva de projeção (usando `TrajectoryLineSVG` nas rodadas futuras) e alertas de evolução/estagnação.
- **Fórmula de `AB` — TRAVADA (inviolável):**
  - `AB` é a irmã-gêmea de `J` aplicada sobre **`C.P.` (coluna `R`)**, multiplicada pelo fator de consistência e somada ao piso de `AA`, **mantendo `J` e `IOA` intactos**:
    ```js
    const fatorCons = 0.97 + 0.03 * (Math.min(20, Cons) / 20);
    const AB = J_sobre_CP_col_R * fatorCons + 0.15 * AA;
    ```
  - *(Os nomes exatos dos campos da linha Excel devem ser validados contra o cabeçalho real durante a importação na R2/R3, preservando rigorosamente a estrutura matemática acima e sem alterar `J` ou `IOA`.)*
- **Caso de sanidade obrigatório (teste unitário bloqueante na R2/R3):**
  - **Sutton-Bangura → `J = 61,24` e `AB = 101,88`** *(tolerância de arredondamento `±0,01`)*.
  - Nenhum refactor do motor `[DEV IOA]` pode ser aprovado sem esse caso passar em teste unitário automatizado.

---

## 3. Regras de Não-Interferência com `[FM v6]`
1. **Zero mutação em `public/js/04-engine-v6.js`** e `public/js/07-engine-v66-dna.js` ao implementar Moneyball ou Desenvolvimento.
2. **Zero mistura de escalas:** `Idx Liga`/`Idx Pos`/`OVR` (`[FM v6]`), `TOPSIS` (`[MB TOPSIS]`) e `J`/`IOA`/`AB` (`[DEV IOA]`) sempre exibem **selo de origem explícito** quando mostrados lado a lado na Ponte de 3 Motores.
3. **Exportação `.xlsx` offline:** usar `FluScoutOfflineXlsx` (`5.279 B`, OOXML nativo offline) sem exigir CDN externo para gerar planilhas.
4. **Performance:** importações grandes (centenas ou milhares de linhas Excel) devem ser parseadas fora do ciclo de renderização principal, gravadas em `IndexedDB` e paginadas/filtradas sem `backdrop-filter` em linhas de tabela.
