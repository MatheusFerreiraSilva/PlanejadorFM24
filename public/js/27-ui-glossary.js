/* Glossário Único da UI & Exportações Flagship (R7 / E5)
 * Fonte única de verdade em pt-BR humano sem alterar propriedades internas de dados ou cálculos.
 */
const FluScoutGlossary = Object.freeze({
  MODULES: Object.freeze({
    fm: Object.freeze({ id: 'fm', label: 'Elenco', longLabel: 'Elenco & Planejamento', badge: 'Elenco' }),
    mb: Object.freeze({ id: 'mb', label: 'Mercado', longLabel: 'Análise de Mercado', badge: 'Mercado' }),
    dev: Object.freeze({ id: 'dev', label: 'Desenvolvimento', longLabel: 'Desenvolvimento de Jogadores', badge: 'Desenvolvimento' })
  }),
  DEV: Object.freeze({
    title: 'Desenvolvimento de Jogadores',
    kickerPrefix: 'Desenvolvimento',
    metrics: Object.freeze({
      ca: Object.freeze({ label: 'Nível Atual', short: 'Atual', help: 'Capacidade atual do jogador no FM (CA).' }),
      cp: Object.freeze({ label: 'Potencial', short: 'Pot.', help: 'Potencial máximo de evolução do jogador no FM (CP).' }),
      j: Object.freeze({ label: 'Base Atual', short: 'Base', help: 'Pontuação atual de desenvolvimento com consistência, disponibilidade física e idade.' }),
      ioa: Object.freeze({ label: 'Oportunidade', short: 'Oportun.', fullLabel: 'Índice de Oportunidade', help: 'Relação entre o retorno esportivo atual e o custo ou risco operacional.' }),
      ab: Object.freeze({ label: 'Teto Realizável', short: 'Teto', help: 'Projeção máxima alcançável considerando potencial, regularidade e idade.' }),
      ae: Object.freeze({ label: 'Complementar', short: 'Compl.', fullLabel: 'Indicador Complementar', help: 'Indicador complementar opcional quando presente na planilha.' }),
      gap: Object.freeze({ label: 'Margem de Evolução', short: 'Evolução', help: 'Diferença entre o Teto Realizável e a Base Atual.' }),
      cons: Object.freeze({ label: 'Consistência', short: 'Cons.', help: 'Regularidade (0–20) que ajusta levemente as projeções do jogador.' }),
      price: Object.freeze({ label: 'Valor de Mercado', short: 'Valor', help: 'Valor estimado ou informado para o atleta.' })
    }),
    calcParams: Object.freeze({
      E: 'Perfil Mental',
      F: 'Disponibilidade Física',
      G: 'CA Projetado',
      H: 'Nível Ajustado',
      AA: 'Valor de Referência',
      K: 'Custo de Referência',
      fatorCons: 'Ajuste de Consistência',
      ageMult: 'Fator de Idade',
      ageDevMult: 'Taxa de Evolução Etária'
    }),
    sources: Object.freeze({
      js: Object.freeze({ label: 'Recalculado', short: 'Recalculado', help: 'Valor recalculado pelo modelo a partir dos atributos completos do jogador.' }),
      excel: Object.freeze({ label: 'Da planilha', short: 'Da planilha', help: 'Valor mantido da planilha por ausência de todos os atributos para recálculo.' }),
      none: Object.freeze({ label: 'Incompleto', short: 'Incompleto', help: 'Sem dados suficientes para cálculo completo.' })
    }),
    subtabs: Object.freeze([
      Object.freeze({ id: 'ranking', label: 'Ranking' }),
      Object.freeze({ id: 'evolucao', label: 'Evolução no Tempo' }),
      Object.freeze({ id: 'dispersao', label: 'Mapa de Potencial' }),
      Object.freeze({ id: 'formula', label: 'Dados & Fórmulas' }),
      Object.freeze({ id: 'bases', label: 'Bases & Ajustes' })
    ]),
    colRoleLabels: Object.freeze({
      id: 'ID FM',
      name: 'Nome',
      pos: 'Posição',
      age: 'Idade',
      club: 'Clube',
      nat: 'Nacionalidade',
      mins: 'Minutos',
      ca: 'Nível Atual',
      cp: 'Potencial',
      price: 'Valor de Mercado',
      amb: 'Ambição',
      cons: 'Consistência',
      prof: 'Profissionalismo',
      det: 'Determinação',
      probLes: 'Propensão a Lesões',
      j: 'Base Atual',
      ioa: 'Oportunidade',
      ab: 'Teto Realizável',
      ae: 'Indicador Complementar',
      tier: 'Classificação'
    }),
    missingInputLabels: Object.freeze({
      CA: 'Nível Atual',
      CP: 'Potencial',
      Idade: 'Idade',
      Amb: 'Ambição',
      Cons: 'Consistência',
      Prof: 'Profissionalismo',
      Det: 'Determinação',
      'Prob Les': 'Propensão a Lesões',
      J: 'Base Atual',
      IOA: 'Oportunidade',
      J_sobre_CP: 'Base sobre Potencial',
      AA: 'Valor de Referência'
    }),
    resolveDevColLabel(role, header) {
      if (role && FluScoutGlossary.DEV.colRoleLabels[role]) return FluScoutGlossary.DEV.colRoleLabels[role];
      return header ? String(header) : 'Coluna não mapeada';
    },
    formatMissingInput(token) {
      const k = String(token || '').trim();
      return FluScoutGlossary.DEV.missingInputLabels[k] || k || 'Campo ausente';
    },
    formatConsAdjustment(fatorCons) {
      if (typeof fatorCons !== 'number' || !Number.isFinite(fatorCons)) return null;
      const pct = (fatorCons - 1) * 100;
      const sign = pct >= 0 ? '+' : '';
      return `${sign}${pct.toFixed(1).replace('.', ',')}%`;
    }
  }),
  MB: Object.freeze({
    title: 'Análise de Mercado',
    kicker: 'Mercado · Scouting Inteligente',
    methods: Object.freeze({
      topsis: Object.freeze({
        label: 'Equilíbrio Ideal',
        longLabel: 'Equilíbrio em relação ao ideal',
        help: 'Compara cada jogador com o melhor e o pior perfil da posição para equilibrar pontos fortes e fracos.'
      }),
      euclidean: Object.freeze({
        label: 'Proximidade ao Topo',
        longLabel: 'Proximidade ao topo da posição',
        help: 'Mede a distância direta até o melhor desempenho observado na posição.'
      })
    }),
    badges: Object.freeze({
      trifecta: Object.freeze({ label: 'Achado', help: 'Alto retorno, bom custo e idade competitiva com boa amostragem.' }),
      elite: Object.freeze({ label: 'Elite', help: 'Entre os melhores da posição em nota geral de mercado.' }),
      frontier: Object.freeze({ label: 'Melhores da Faixa', short: 'Destaque', help: 'Melhor desempenho observado nesta faixa de custo ou idade.' }),
      lowSample: Object.freeze({ label: 'Poucos min.', long: 'Poucos minutos', help: 'Atleta abaixo do mínimo de minutos configurados para comparação estatística.' }),
      inClub: Object.freeze({ label: 'No Elenco', help: 'Atleta também encontrado no seu elenco atual.' }),
      plannedBuy: Object.freeze({ label: 'Planejado', help: 'Alvo já adicionado em Compras Planejadas.' })
    }),
    quadrants: Object.freeze({
      Q1: Object.freeze({ label: 'Alto Retorno', help: 'Acima da mediana de nota e abaixo da mediana de custo ou idade.' }),
      Q2: Object.freeze({ label: 'Investimento Alto', help: 'Acima da mediana de nota e acima da mediana de custo ou idade.' }),
      Q3: Object.freeze({ label: 'Aposta Acessível', help: 'Abaixo da mediana de nota, com menor custo ou menor idade.' }),
      Q4: Object.freeze({ label: 'Baixo Retorno', help: 'Abaixo da mediana de nota e acima da mediana de custo ou idade.' })
    }),
    buckets: Object.freeze({
      expired: 'Vencido',
      le6m: '≤ 6 meses',
      m6_12: '6–12 meses',
      m12_24: '12–24 meses',
      gt24m: '> 24 meses',
      nodate: 'Sem data'
    }),
    subtabs: Object.freeze([
      Object.freeze({ id: 'ranking', label: 'Ranking' }),
      Object.freeze({ id: 'pilares', label: 'Perfis & Pesos' }),
      Object.freeze({ id: 'pareto', label: 'Custo-Benefício' }),
      Object.freeze({ id: 'comparador', label: 'Comparar' }),
      Object.freeze({ id: 'shortlist', label: 'Favoritos' }),
      Object.freeze({ id: 'precontrato', label: 'Contratos' }),
      Object.freeze({ id: 'financeiro', label: 'Financeiro' }),
      Object.freeze({ id: 'auditoria', label: 'Qualidade dos Dados' }),
      Object.freeze({ id: 'config', label: 'Ajustes' })
    ])
  }),
  FM: Object.freeze({
    title: 'Ranking do Elenco',
    flags: Object.freeze({
      gkFallback: 'Goleiro (padrão)',
      lowSample: 'Poucos minutos',
      ok: 'OK'
    }),
    sigmaModes: Object.freeze({
      'empirical-league': Object.freeze({ label: 'Referência da liga', help: 'Todos os setores atingiram pelo menos 15 atletas elegíveis na liga.' }),
      'estimated-fallback': Object.freeze({ label: 'Referência estimada', help: 'Setores com menos de 15 atletas elegíveis na liga usam dispersão estimada de referência.' }),
      mixed: Object.freeze({ label: 'Referência mista', help: 'Parte dos setores usa dispersão da liga e parte usa referência estimada.' })
    })
  }),
  BRIDGE: Object.freeze({
    panelTitle: 'Visão Integrada do Atleta',
    panelSub: 'Resumo em cada módulo (escalas independentes)',
    matchMethods: Object.freeze({
      'id-fm': 'Vínculo por ID FM',
      'nome+idade': 'Vínculo por nome e idade'
    })
  }),
  XLSX_HEADERS: Object.freeze({
    dev: Object.freeze([
      'Nome', 'Clube', 'Posição', 'Idade', 'Minutos',
      'Nível Atual', 'Potencial', 'Consistência', 'Valor de Mercado',
      'Base Atual', 'Oportunidade', 'Teto Realizável', 'Evolução',
      'Indicador Complementar', 'Classificação', 'Origem do Cálculo', 'Campos Ausentes'
    ]),
    devAlerts: Object.freeze(['Tipo', 'Jogador', 'Clube', 'Mensagem']),
    devHistory: Object.freeze(['Data', 'Temporada', 'Jogador', 'Teto Realizável', 'Oportunidade', 'Base Atual', 'Indicador Complementar']),
    mbRanking: Object.freeze([
      '#', 'Nome', 'Clube', 'Posição', 'Idade', 'Minutos',
      'Nota de Mercado', 'Percentil', 'Amostra', 'Classificação',
      'Valor de Mercado', 'Salário', 'Contrato', 'Situação Contratual'
    ]),
    mbFavorites: Object.freeze([
      'Nome', 'Clube', 'Posição', 'Idade', 'Minutos',
      'Nota de Mercado', 'Percentil', 'Valor de Mercado', 'Salário', 'Contrato', 'Situação Contratual'
    ]),
    mbContracts: Object.freeze([
      'Nome', 'Clube', 'Posição', 'Idade', 'Minutos',
      'Nota de Mercado', 'Contrato', 'Meses Restantes', 'Situação Contratual', 'Valor de Mercado', 'Salário'
    ]),
    mbSummary: Object.freeze(['Indicador', 'Valor']),
    fmRanking: Object.freeze([
      '#', 'ID', 'Atleta', 'Clube', 'Posição', 'Idade', 'Minutos', 'Nota Média',
      'Índice Liga', 'Índice Posição', 'Índice Geral', 'OVR',
      'Origem', 'Status da Avaliação'
    ])
  })
});
