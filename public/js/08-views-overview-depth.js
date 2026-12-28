function OverviewBento({d,u,scoresObj,budget:budgetProp,ageFilter,setAgeFilter,posFilter,setPosFilter,onInspect,goTab,goPerfAging,alerts=[]}){
const cur=d.cur,mult=d.salMult||12,perShort=mult===52?'sem':'mês';const budget=budgetProp||computeBudgetSummary(d,scoresObj);const act=budget.act;const baseYear=getBaseYear(d);const metaV6=scoresObj?.metaV6||null;const marketPool=useMemo(()=>getMarketPool(d.imp,d.myClub,d.impMode,d.club),[d.imp,d.myClub,d.impMode,d.club]);
const resolvedClub=useMemo(()=>resolveMyClub(d.imp,d.myClub,d.club,d.impMode),[d.imp,d.myClub,d.impMode,d.club]);const multiClub=isMultiClubLeague(d.imp,d.impMode);const depthInfo=useMemo(()=>computeDepthAnalysis(d,scoresObj),[d.form,d.imp,d.homeNat,scoresObj]);const posFilteredAct=useMemo(()=>{
if(posFilter==='all')return act;return act.filter(r=>{
const cat=posCat(r.pos)?.r||ptype(r.pos);if(posFilter==='g')return cat==='g';if(posFilter==='d')return cat==='zag'||cat==='lat'||cat==='d';if(posFilter==='m')return cat==='vol'||cat==='mei'||cat==='m';if(posFilter==='a')return cat==='pon'||cat==='ata'||cat==='a';return true;});},[act,posFilter]);const filteredAct=useMemo(()=>{
if(!ageFilter)return posFilteredAct;return posFilteredAct.filter(r=>{
const a=+r.age;return a>0&&a>=ageFilter.minAge&&a<=ageFilter.maxAge;});},[posFilteredAct,ageFilter]);const salBase=budget.salBase;const filteredSalList=useMemo(()=>{
return filteredAct.map(r=>({r,n:r.n,pos:r.pos,v:parseSal(r.sal)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);},[filteredAct]);const filtTotSal=filteredSalList.reduce((a,b)=>a+b.v,0);const filtAvgSal=filteredSalList.length?filtTotSal/filteredSalList.length:0;const filtMedSal=useMemo(()=>{
if(!filteredSalList.length)return 0;const s=filteredSalList.map(x=>x.v).sort((a,b)=>a-b);const mid=Math.floor(s.length/2);return s.length%2?s[mid]:(s[mid-1]+s[mid])/2;},[filteredSalList]);const top3=(ageFilter||posFilter!=='all')?filteredSalList.slice(0,3):budget.salList.slice(0,3);const top3Denom=(ageFilter||posFilter!=='all')?filtTotSal:budget.payrollAct;const totSal=budget.payrollAct;const budgetCap=budget.payrollCap;const capPct=budget.pctCap;const analyticsSummary=useMemo(()=>{
const n=filteredAct.length;const ages=filteredAct.map(r=>+r.age).filter(a=>a>0&&Number.isFinite(a));const avgAge=ages.length?ages.reduce((a,b)=>a+b,0)/ages.length:null;let gerSum=0,gerCnt=0,ligaSum=0,ligaCnt=0,ovrSum=0,ovrCnt=0;const tiers={pilar:0,tit:0,obs:0,neg:0};const sectors={g:0,zag:0,lat:0,vol:0,mei:0,pon:0,ata:0};let n1Count=0;filteredAct.forEach(r=>{
const det=getDet(scoresObj,r);const sc=posCat(r.pos)?.r;if(sc&&sectors[sc]!==undefined)sectors[sc]++;if(!det)return;if(det.idxGeral!=null&&Number.isFinite(det.idxGeral)){
gerSum+=det.idxGeral;gerCnt++;if(det.idxGeral>=75)tiers.pilar++;else if(det.idxGeral>=58)tiers.tit++;else if(det.idxGeral>=48)tiers.obs++;else tiers.neg++;}
if(det.idxLiga!=null&&Number.isFinite(det.idxLiga)){ligaSum+=det.idxLiga;ligaCnt++}
if(det.ovr!=null&&Number.isFinite(det.ovr)){ovrSum+=det.ovr;ovrCnt++}
if(det.idxPosSource==='league-fallback-n1')n1Count++;});return{
n,avgAge,
avgGer:gerCnt?gerSum/gerCnt:null,
avgLiga:ligaCnt?ligaSum/ligaCnt:null,
avgOvr:ovrCnt?ovrSum/ovrCnt:null,
tiers,sectors,n1Count
};},[filteredAct,scoresObj]);const squadN1Count=useMemo(()=>{
let c=0;act.forEach(r=>{if(getDet(scoresObj,r)?.idxPosSource==='league-fallback-n1')c++});return c;},[act,scoresObj]);
const impForeigners=useMemo(()=>act.filter(r=>computeIsFor(r,d.homeNat)).sort((a,b)=>((getDet(scoresObj,b)?.idxGeral)??-1)-((getDet(scoresObj,a)?.idxGeral)??-1)),[act,scoresObj,d.homeNat]);const manualFors=[...d.form,...d.fut].flatMap(r=>r.s).filter(s=>s.f&&s.n);
const forCount=impForeigners.length||manualFors.length;const limit=(d.limit===0||String(d.limit).trim()==='0')?0:(num(d.limit)||9);const isUnlimited=limit===0||limit>=99;const forPct=isUnlimited?0:clampPct((forCount/Math.max(1,limit))*100);
const expSoonFors=impForeigners.filter(r=>(expYear(r.exp)&&expYear(r.exp)<=baseYear)||r.exp==='-').length;const[heroOvrScope,setHeroOvrScope]=useState('all');const[ageMode,setAgeMode]=useState('stage');const totalMins=posFilteredAct.reduce((a,r)=>a+parseMins(r.min),0)||1;const pyramidData=useMemo(()=>{
if(ageMode==='year'){
const byY={};posFilteredAct.forEach(r=>{
const a=+r.age;if(!a)return;if(!byY[a])byY[a]={k:String(a),label:`${a} anos`,minAge:a,maxAge:a,players:[],mins:0,scSum:0,scCnt:0};byY[a].players.push(r);byY[a].mins+=parseMins(r.min);const sc=getDet(scoresObj,r)?.idxGeral;if(sc!=null){byY[a].scSum+=sc;byY[a].scCnt++}
});return Object.values(byY).sort((a,b)=>b.minAge-a.minAge).map(g=>({
...g,cnt:g.players.length,minPct:Math.round((g.mins/totalMins)*100),avgSc:g.scCnt?f1(g.scSum/g.scCnt):'—'
}));}
const stages=[
{k:'33+',label:'33+ (Veteranos)',minAge:33,maxAge:99},
{k:'29-32',label:'29–32 (Experientes)',minAge:29,maxAge:32},
{k:'25-28',label:'25–28 (Auge)',minAge:25,maxAge:28},
{k:'22-24',label:'22–24 (Transição)',minAge:22,maxAge:24},
{k:'<=21',label:'≤ 21 (Base / Sub-21)',minAge:0,maxAge:21}
];return stages.map(st=>{
const pls=posFilteredAct.filter(r=>{const a=+r.age;return a>0&&a>=st.minAge&&a<=st.maxAge});const mins=pls.reduce((a,r)=>a+parseMins(r.min),0);const scs=pls.map(r=>getDet(scoresObj,r)?.idxGeral).filter(v=>v!=null);return{
...st,players:pls,cnt:pls.length,
minPct:posFilteredAct.length?Math.round((mins/totalMins)*100):0,
avgSc:scs.length?f1(scs.reduce((a,b)=>a+b,0)/scs.length):'—'
};});},[posFilteredAct,ageMode,scoresObj,totalMins]);const sendForeignerToSell=p=>u(x=>{
if(x.sell.some(r=>r.n.trim()&&samePlayerRef(r,p)))return;const empty=x.sell.findIndex(r=>!r.n.trim());const item={n:p.n,id:p.id||'',s:parseSal(p.sal)||'',v:p.valMid||'',sim:true,reason:'Vaga Estrangeiro'};if(empty>=0)x.sell[empty]=item;else x.sell.push(item);
});const filterScopeLabel=(ageFilter||posFilter!=='all')
?[posFilter!=='all'?posFilter.toUpperCase():null,ageFilter?ageFilter.label:null].filter(Boolean).join(' · ')
:'Todo Elenco';const sigmaMode=metaV6?.sigmaSourceSummary?.mode;const contractWall=useMemo(()=>buildContractBuckets(d,act,budget,'current'),[d.imp,d.form,d.salBase,d.contractRefYear,d.contractRefMonth,d.impDate,d.season,act,budget]);const exp12Count=(contractWall.buckets[0]?.count||0)+(contractWall.buckets[1]?.count||0);const actionAlerts=useMemo(()=>{
const list=[];if(!act.length){
list.push({sev:'info',title:'Importar elenco do FM 2024',desc:'Carregue o arquivo HTML (Ctrl+P) para liberar notas, Radar e Profundidade.',action:()=>goTab&&goTab('mercado','importar')});}else if(depthInfo.holeCount>0){
list.push({sev:'warn',title:`${depthInfo.holeCount} lacuna(s) na Formação`,desc:`${depthInfo.starterCount}/11 titulares preenchidos. Revise reservas e coberturas.`,action:()=>goTab&&goTab('formacao','profundidade')});}
if(exp12Count>0){
list.push({sev:'bad',title:`${exp12Count} contrato(s) vencendo em ≤ 12m`,desc:`${fmtMoneyCompact(contractWall.exp12Sal,cur)}/${perShort} em risco. Clique para abrir Muro de Vencimentos.`,action:()=>goTab&&goTab('salarios','visao')});
}
if(!isUnlimited&&forCount>limit){
list.push({sev:'bad',title:`Estrangeiros acima do limite (${forCount}/${limit})`,desc:'Avalie vendas ou empréstimos para liberar vagas.',action:()=>goTab&&goTab('formacao','saidas')});}
if(budget.saldoFolha!=null&&budget.saldoFolha<0){
list.push({sev:'bad',title:'Folha projetada acima do teto',desc:`Excesso de ${fmtMoneyCompact(Math.abs(budget.saldoFolha),cur)}/${perShort}.`,action:()=>goTab&&goTab('salarios','orcamento')});}
if(budget.caixaTransferenciasProjetado<0){
list.push({sev:'bad',title:'Caixa de transferências negativo',desc:`Déficit projetado de ${fmtMoneyCompact(budget.caixaTransferenciasProjetado,cur)}.`,action:()=>goTab&&goTab('salarios','orcamento')});}
(alerts||[]).slice(0,4).forEach(msg=>{
list.push({sev:msg.includes('negativo')||msg.includes('acima')||msg.includes('excedido')?'bad':'warn',title:msg,desc:'Ver detalhes no planejamento',action:()=>goTab&&goTab('formacao','observados')});});if(!list.length){
list.push({sev:'ok',title:'Elenco equilibrado e dentro das regras',desc:'Nenhum alerta financeiro ou tático crítico detectado.',action:()=>goTab&&goTab('desempenho','pareto')});}
return list.slice(0,7);
},[act.length,depthInfo.holeCount,depthInfo.starterCount,exp12Count,contractWall.exp12Sal,isUnlimited,forCount,limit,budget.saldoFolha,budget.caixaTransferenciasProjetado,alerts,cur,perShort]);return html`<div style=${{display:'flex',flexDirection:'column',gap:18}}>
${(d.imp||[]).length>0&&html`<div class="elev-0" style=${{display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8,padding:'9px 14px',fontSize:11.5}}><div style=${{color:'var(--tx2)'}}>${multiClub&&!resolvedClub
?html`<span class="bdg bdg-wrn">Liga/Mercado detectada (${getClubCounts(d.imp).length} clubes) — selecione <b>Meu Clube</b> na Lista Importada</span>`
:html`Clube ativo: <b style=${{color:'var(--club-3-ink)'}}>${resolvedClub||d.club||'—'}</b> · <b class="tnum">${act.length}</b> atletas | Mercado: <b class="tnum" style=${{color:'var(--sem-info)'}}>${marketPool.length}</b> atletas`}
</div><div style=${{display:'flex',flexWrap:'wrap',gap:5,alignItems:'center'}}>${metaV6?.isEarlySeason&&html`<span class="bdg bdg-wrn" title="Amostra máxima inferior a 900 minutos — Score_Min usa piso adaptativo">Início de temporada</span>`}
${sigmaMode==='estimated-fallback'&&html`<span class="bdg bdg-obs" title=${(typeof FluScoutGlossary==='object'&&FluScoutGlossary.FM?.sigmaModes?.['estimated-fallback']?.help)||'Setores com menos de 15 atletas elegíveis na liga usam dispersão estimada de referência'}>Referência estimada</span>`}
${sigmaMode==='mixed'&&html`<span class="bdg bdg-ln" title=${(typeof FluScoutGlossary==='object'&&FluScoutGlossary.FM?.sigmaModes?.mixed?.help)||'Parte dos setores usa dispersão da liga e parte usa referência estimada'}>Referência mista</span>`}
${sigmaMode==='empirical-league'&&html`<span class="bdg bdg-pilar" title=${(typeof FluScoutGlossary==='object'&&FluScoutGlossary.FM?.sigmaModes?.['empirical-league']?.help)||'Todos os setores atingiram pelo menos 15 atletas elegíveis na liga'}>Referência da liga</span>`}
${(metaV6?.gkFallbackCount||0)>0&&html`<span class="bdg bdg-ln" title="Goleiros avaliados com critério padrão por ausência de métricas avançadas">Goleiro (padrão): ${metaV6.gkFallbackCount}</span>`}
${squadN1Count>0&&html`<span class="bdg bdg-sc" title="Setor com menos de 2 atletas elegíveis no clube usa referência da liga">Setor reduzido: ${squadN1Count}</span>`}
</div></div>`}
<div class="exec-hero-grid"><div class="hero-card elev-2"><div class="card-hd"><div><div class="micro-lbl" style=${{display:'flex',alignItems:'center',gap:6}}><${Icon} name="salarios" sz=${13}/> Folha / Teto</div><div style=${{fontSize:11,color:'var(--tx2)',marginTop:2}}>Elenco completo ${salBase==='form'?'(XI Titular)':''}</div></div><div class="seg"><button class=${salBase==='imp'?'on':''} onClick=${()=>u(x=>{x.salBase='imp'})}>Elenco</button><button class=${salBase==='form'?'on':''} onClick=${()=>u(x=>{x.salBase='form'})}>XI Titular</button></div></div><div class="hero-gauge-row"><div class="hero-gauge-box"><${DottedArcGaugeSVG}
value=${capPct} min=${0} max=${100} segments=${32}
overLimit=${capPct!=null&&capPct>100} neutral=${capPct==null}
displayText=${capPct!=null?`${f1(capPct)}%`:'—'}
subLabel=${capPct!=null?'do teto':'sem teto'}
color=${capPct>100?CHART_SEM.bad:capPct>85?CHART_SEM.warn:CHART_SEM.ok}
tooltipPayload=${{
key:'hero-sal',title:'Comprometimento da Folha',badge:capPct!=null?`${f1(capPct)}%`:'Sem teto',
rows:[
{label:'Folha ativa',value:`${fmtMoneyCompact(totSal,cur)}/${perShort}`,color:capPct>100?CHART_SEM.bad:CHART_SEM.ok},
{label:'Teto salarial',value:budgetCap>0?`${fmtMoneyCompact(budgetCap,cur)}/${perShort}`:'Não definido'},
{label:'Caixa proj.',value:fmtMoneyCompact(budget.caixaTransferenciasProjetado,cur)}
]
}}/></div><div style=${{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:6}}><div class="kpi-val fdisp" style=${{fontSize:23}} title=${fmtMoney(totSal,cur)}>${fmtMoneyCompact(totSal,cur)} <span style=${{fontSize:12,fontWeight:600,color:'var(--tx2)'}}>/ ${perShort}</span></div>${capPct!=null
?html`<span class=${capPct>100?'bdg bdg-ctr':capPct>85?'bdg bdg-wrn':'bdg bdg-sc'} style=${{width:'fit-content'}}>${capPct>100?`Acima do teto (${f1(capPct)}%)`:`${f1(capPct)}% comprometido`}</span>`
:html`<span class="bdg bdg-obs" style=${{width:'fit-content'}} title="Defina o Teto Salarial em Orçamento & Caixa">Teto: —</span>`}
<div class="kpi-sub">${budget.salList.length} remunerados · Teto: <b>${budgetCap>0?fmtMoneyCompact(budgetCap,cur)+'/'+perShort:'—'}</b></div><div class="kpi-sub">Caixa proj.: <b style=${{color:budget.caixaTransferenciasProjetado<0?'var(--sem-bad)':'var(--club-3-ink)'}}>${fmtMoneyCompact(budget.caixaTransferenciasProjetado,cur)}</b></div></div></div></div>${(()=>{
const isFilt=!!(ageFilter||posFilter!=='all');const ovrVal=isFilt?analyticsSummary.avgOvr:(heroOvrScope==='xi'?(depthInfo.avgStarterOvr??analyticsSummary.avgOvr):analyticsSummary.avgOvr);const ovrCol=ovrVal==null?CHART_SEM.nd:ovrVal>=80?CHART_SEM.ok:ovrVal>=73?CHART_SEM.info:CHART_SEM.warn;
return html`<div class="hero-card elev-2"><div class="card-hd" style=${{flexWrap:'nowrap',gap:8}}><div style=${{minWidth:0,flex:1}}><div class="micro-lbl" style=${{display:'flex',alignItems:'center',gap:6}}><${Icon} name="shield" sz=${13}/> OVR Médio & XI</div>
<div class="trunc" style=${{fontSize:11,color:'var(--tx2)',marginTop:2}}>${isFilt?`Filtro: ${filterScopeLabel} (${analyticsSummary.n})`:`${depthInfo.starterCount}/11 titulares · Ref. Série A = 73`}</div></div>${!isFilt&&html`<div class="seg" style=${{padding:2}}>
<button style=${{padding:'3px 7px',fontSize:10.5}} class=${heroOvrScope==='all'?'on':''} onClick=${()=>setHeroOvrScope('all')}>Elenco</button><button style=${{padding:'3px 7px',fontSize:10.5}} class=${heroOvrScope==='xi'?'on':''} onClick=${()=>setHeroOvrScope('xi')}>XI</button></div>`}
</div><div class="hero-gauge-row"><div class="hero-gauge-box"><${DottedArcGaugeSVG}
value=${ovrVal} min=${45} max=${99} segments=${32} refValue=${73}
neutral=${ovrVal==null}
displayText=${ovrVal!=null?f1(ovrVal):'—'}
subLabel=${isFilt?'OVR filtro':(heroOvrScope==='xi'?'OVR XI':'OVR elenco')}
color=${ovrCol}
tooltipPayload=${{
key:'hero-ovr',title:'OVR Médio (Escala FIFA 45–99)',badge:isFilt?filterScopeLabel:(heroOvrScope==='xi'?'XI Titular':'Todo Elenco'),
rows:[
{label:'OVR médio exibido',value:ovrVal!=null?f1(ovrVal):'—',color:ovrCol},
{label:'Referência Série A',value:'73,0'},
{label:'Idx Geral médio XI',value:depthInfo.avgStarter!=null?f1(depthInfo.avgStarter):'—'}
]
}}/></div><div style=${{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:6}}><div style=${{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:8}}><div><div style=${{fontSize:10,color:'var(--tx2)',fontWeight:700}}>IDX GERAL XI</div><div class="kpi-val fdisp" style=${{fontSize:23}}>${depthInfo.avgStarter!=null?f1(depthInfo.avgStarter):'—'}</div></div><button class="btn-secondary btn-sm" onClick=${()=>goTab&&goTab('formacao','profundidade')}>Profundidade</button>
</div><div class="kpi-sub">${depthInfo.holeCount===0?'Todos os 11 setores com titular e reserva.':`${depthInfo.holeCount} setor(es) com lacuna.`}</div>${isFilt&&html`<span class="bdg bdg-ln" style=${{width:'fit-content'}}>${analyticsSummary.n} atleta(s) no filtro</span>`}
</div></div></div>`;})()}
<div class="hero-card elev-2"><div class="card-hd"><div><div class="micro-lbl" style=${{display:'flex',alignItems:'center',gap:6}}><${Icon} name="globe" sz=${13}/> Estrangeiros</div><div style=${{fontSize:11,color:'var(--tx2)',marginTop:2}}>Elenco · Média ${analyticsSummary.avgAge!=null?f1(analyticsSummary.avgAge)+'a':'—'}</div></div><div style=${{display:'flex',alignItems:'center',gap:4,fontSize:11}}><span>Limite:</span>
<input type="number" min="0" max="99" style=${{width:46,background:'rgba(8,9,12,0.75)',border:'1px solid var(--ln-hi)',borderRadius:6,textAlign:'center',fontWeight:700}} value=${d.limit} onChange=${e=>u(x=>{x.limit=num(e.target.value);x.limSet=1})}/></div></div><div class="hero-gauge-row"><div class="hero-gauge-box"><${DottedArcGaugeSVG}
value=${isUnlimited?null:forCount} min=${0} max=${isUnlimited?9:limit} segments=${32}
neutral=${isUnlimited} overLimit=${!isUnlimited&&forCount>limit}
displayText=${isUnlimited?'Livre':`${forCount}/${limit}`}
subLabel=${isUnlimited?'sem limite':(forCount>limit?`+${forCount-limit} acima`:`${Math.max(0,limit-forCount)} livres`)}
color=${!isUnlimited&&forCount>limit?CHART_SEM.bad:(forPct>=85?CHART_SEM.warn:CHART_SEM.info)}
tooltipPayload=${{
key:'hero-for',title:'Vagas de Estrangeiros',badge:isUnlimited?'Livre':`${forCount}/${limit}`,
rows:[
{label:'Estrangeiros ativos',value:`${forCount}`,color:CHART_SEM.info},
{label:'Limite da competição',value:isUnlimited?'Livre (sem teto)':`${limit}`},
{label:'Vencendo em '+baseYear,value:`${expSoonFors}`}
]
}}/></div><div style=${{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:6}}><div class="kpi-val fdisp" style=${{fontSize:23,color:!isUnlimited&&forCount>limit?'var(--sem-bad)':'var(--club-3-ink)'}}>${isUnlimited?`${forCount} · Livre`:`${forCount} / ${limit}`}</div>${isUnlimited
?html`<span class="bdg bdg-ln" style=${{width:'fit-content'}}>Regra livre</span>`
:html`<span class=${forCount>limit?'bdg bdg-ctr':'bdg bdg-est'} style=${{width:'fit-content'}}>${forCount>limit?`Excedido (+${forCount-limit})`:`${Math.max(0,limit-forCount)} vaga(s) livre(s)`}</span>`}
<div class="kpi-sub">${expSoonFors>0?`${expSoonFors} estrangeiro(s) vencendo em ${baseYear}.`:'Saldo folha proj.: '}${expSoonFors===0&&html`<b style=${{color:budget.saldoFolha!=null&&budget.saldoFolha<0?'var(--sem-bad)':'var(--sem-ok)'}}>${budget.saldoFolha!=null?fmtMoneyCompact(budget.saldoFolha,cur)+'/'+perShort:'—'}</b>`}</div></div></div></div></div>
${act.length>0&&html`<div class="card elev-1" style=${{padding:'12px 16px'}}><div style=${{display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:10}}><div style=${{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}><b style=${{fontSize:12.5,color:'var(--tx)'}}>Raio-X do Elenco (${filterScopeLabel}):</b>${analyticsSummary.n===0
?html`<span class="bdg bdg-wrn">0 atletas nesta faixa etária</span>`
:html`
<span class="tnum" style=${{fontSize:12}}><b>${analyticsSummary.n}</b> atleta(s)</span>
<span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>Média sal.: <b style=${{color:'var(--tx)'}}>${filteredSalList.length?fmtMoneyCompact(filtAvgSal,cur):'—'}</b> (med. ${filteredSalList.length?fmtMoneyCompact(filtMedSal,cur):'—'})</span><span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>Idx Liga: <b style=${{color:'var(--sem-info)'}}>${analyticsSummary.avgLiga!=null?f1(analyticsSummary.avgLiga):'—'}</b></span><span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>Idx Geral: <b style=${{color:'var(--sem-ok)'}}>${analyticsSummary.avgGer!=null?f1(analyticsSummary.avgGer):'—'}</b></span><span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>OVR: <b style=${{color:'var(--club-3-ink)'}}>${analyticsSummary.avgOvr!=null?f1(analyticsSummary.avgOvr):'—'}</b></span>
`}
</div>${analyticsSummary.n>0&&html`<div style=${{display:'flex',flexWrap:'wrap',gap:5,alignItems:'center'}}><span class="bdg bdg-pilar" title="Idx Geral ≥ 75">Pilar: ${analyticsSummary.tiers.pilar}</span><span class="bdg bdg-tit" title="Idx Geral 58–74">Tit/Rot: ${analyticsSummary.tiers.tit}</span><span class="bdg bdg-obs" title="Idx Geral 48–57">Obs: ${analyticsSummary.tiers.obs}</span><span class="bdg bdg-neg" title="Idx Geral < 48">Neg: ${analyticsSummary.tiers.neg}</span></div>`}
</div>${analyticsSummary.n>0&&html`<div style=${{display:'flex',flexWrap:'wrap',gap:12,fontSize:11,color:'var(--tx2)'}}>
${[['g','GOL'],['zag','ZAG'],['lat','LAT'],['vol','VOL'],['mei','MEI'],['pon','PON'],['ata','ATA']].map(([k,l])=>html`<span key=${k} class="tnum">${l}: <b style=${{color:analyticsSummary.sectors[k]>0?'var(--tx)':'var(--tx3)'}}>${analyticsSummary.sectors[k]}</b></span>`)}
</div>`}
</div>`}
<div class="exec-body-grid"><div style=${{display:'flex',flexDirection:'column',gap:16}}><div class="card elev-1"><div class="card-hd"><div><h4 class="card-title"><${Icon} name="chart" sz=${16}/> Pirâmide Etária Tática & Ciclo do Elenco</h4>
<div style=${{fontSize:11.5,color:'var(--tx2)',marginTop:2}}>Clique em qualquer faixa para destacar/filtrar KPIs analíticos</div></div><div style=${{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}>${ageFilter&&html`<button class="btn-danger btn-sm" onClick=${()=>setAgeFilter(null)}>× Limpar Faixa (${ageFilter.label})</button>`}
<button class="btn-ghost btn-sm" onClick=${()=>goPerfAging?goPerfAging():goTab&&goTab('desempenho','pareto')} title="Abrir Curva Idade × Retorno em Desempenho">Curva Idade × Retorno →</button><div class="seg"><button class=${ageMode==='stage'?'on':''} onClick=${()=>setAgeMode('stage')}>Por Faixas</button><button class=${ageMode==='year'?'on':''} onClick=${()=>setAgeMode('year')}>Ano a Ano</button></div></div></div>${!posFilteredAct.length?html`<div class="empty-state">Sem dados de idade e minutagem. Importe o HTML do elenco do FM 2024 com as colunas <b>Idade</b> e <b>Mins</b> para visualizar a distribuição do ciclo de carreira.</div>`:html`
<div class="pyr-hd"><span>Faixa Etária</span><span class="c">Qtd</span><span>Minutos (%)</span><span class="c">Idx Médio</span></div><div style=${{display:'flex',flexDirection:'column',gap:7,maxHeight:320,overflowY:'auto'}}>${pyramidData.map(g=>{
const isAct=ageFilter&&ageFilter.k===g.k;const barCol=g.k==='25-28'?'var(--sem-ok)':g.k==='22-24'?'var(--sem-info)':g.k==='<=21'?'var(--strat)':g.k==='29-32'?'var(--sem-warn)':'var(--sem-bad)';return html`<div key=${g.k} class=${'pyr-row'+(isAct?' active':'')} onClick=${()=>setAgeFilter(isAct?null:{k:g.k,label:g.label,minAge:g.minAge,maxAge:g.maxAge})}>
<div class="trunc" style=${{fontWeight:700,fontSize:12.5}}>${g.label}</div><div class="c tnum" style=${{fontWeight:800,fontSize:13}}>${g.cnt}</div><div style=${{display:'flex',alignItems:'center',gap:8,minWidth:0}}><div class="pbar" style=${{flex:1,height:10}}><div style=${{width:g.minPct+'%',background:barCol}}></div></div><span class="tnum" style=${{width:34,textAlign:'right',fontWeight:700,fontSize:11.5,flex:'none'}}>${g.minPct}%</span></div><div class="c tnum">${g.avgSc!=='—'?html`<span class="bdg bdg-sc">${g.avgSc}</span>`:'—'}</div></div>`;
})}
</div>
`}
</div><div class="card elev-1"><div class="card-hd"><h4 class="card-title"><${Icon} name="trophy" sz=${16}/> Top 3 Maiores Salários</h4><span style=${{fontSize:11,color:'var(--tx2)'}}>${filterScopeLabel}</span></div>${!top3.length?html`<div class="empty-state" style=${{padding:12}}>${act.length?'Nenhum atleta com salário neste recorte.':'Importe o HTML do FM com a coluna Salário para auditar os maiores contratos.'}</div>`:html`
<div style=${{display:'flex',flexDirection:'column',gap:8}}>${top3.map((item,idx)=>{
const share=top3Denom>0?Math.round((item.v/top3Denom)*1000)/10:0;
return html`<div key=${idx} style=${{background:'rgba(8,9,12,0.6)',border:'1px solid var(--ln)',borderRadius:10,padding:'9px 12px',cursor:'pointer'}} onClick=${()=>item.r&&onInspect(item.r)}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginBottom:5}}><span class="trunc" title=${item.n} style=${{fontWeight:700,fontSize:13}}>${idx+1}. ${item.n} <span style=${{fontSize:11,color:'var(--tx2)',fontWeight:500}}>· ${item.pos||''}</span></span>
<span class="tnum" style=${{fontWeight:800,color:'var(--club-3-ink)',flex:'none'}}>${fmtMoneyCompact(item.v,cur)} <span style=${{fontSize:11,color:'var(--tx2)'}}>(${f1(share)}%)</span></span></div><div class="pbar" style=${{height:6}}><div style=${{width:clampPct(share*2.5)+'%',background:idx===0?'var(--sem-warn)':'var(--sem-info)'}}></div></div></div>`;})}
</div>`}
</div><${SalaryOrbStripSVG} items=${filteredSalList} sectors=${analyticsSummary.sectors} cur=${cur} perShort=${perShort} scoresObj=${scoresObj} onInspect=${onInspect} goDepth=${()=>goTab&&goTab('formacao','profundidade')}/></div>
<div style=${{display:'flex',flexDirection:'column',gap:16}}><div class="card elev-1"><div class="card-hd"><h4 class="card-title"><${Icon} name="alert" sz=${16}/> Trilho de Alertas & Ações</h4><span class="bdg bdg-ln">${actionAlerts.length} item(ns)</span></div><div style=${{display:'flex',flexDirection:'column',gap:8}}>${actionAlerts.map((al,idx)=>{
const dotCol=al.sev==='bad'?'var(--sem-bad)':al.sev==='warn'?'var(--sem-warn)':al.sev==='ok'?'var(--sem-ok)':'var(--sem-info)';return html`<button key=${idx} class="alert-item" onClick=${al.action}><span class="alert-dot" style=${{background:dotCol}}></span><div style=${{minWidth:0,flex:1}}><div style=${{fontWeight:700,fontSize:12,color:'var(--tx)'}}>${al.title}</div><div style=${{fontSize:11,color:'var(--tx2)',marginTop:2}}>${al.desc}</div></div></button>`;})}
</div></div><div class="card elev-1"><div class="card-hd"><h4 class="card-title"><${Icon} name="globe" sz=${16}/> Estrangeiros Ativos</h4><span style=${{fontSize:11,color:'var(--tx2)'}}>${impForeigners.length} no elenco</span></div>
${!impForeigners.length?html`<div style=${{fontSize:12,color:'var(--tx2)',padding:'6px 0'}}>${manualFors.length?`Marcados manualmente na prancheta: ${manualFors.map(s=>s.n).join(', ')}`:'Nenhum jogador estrangeiro detectado no elenco ativo.'}</div>`:html`
<div style=${{maxHeight:215,overflow:'auto',border:'1px solid var(--ln)',borderRadius:10}}><table class="mv-tbl"><thead><tr><th>Jogador</th><th>Pos</th><th class="c">OVR</th><th class="c">Ger</th><th>Salário</th><th>Contrato</th><th></th></tr></thead><tbody>${impForeigners.map((p,i)=>{
const det=getDet(scoresObj,p),sc=det?.idxGeral??null,ey=expYear(p.exp),isWarn=(ey&&ey<=baseYear)||p.exp==='-'||(sc!=null&&sc<48);return html`<tr key=${p.id||i} style=${{background:isWarn?'rgba(251,191,36,0.08)':'transparent'}}>
<td style=${{fontWeight:700,cursor:'pointer'}} onClick=${()=>onInspect(p)} title="Abrir Carta FIFA">${p.n}</td><td style=${{fontSize:11}}>${p.pos||'—'}</td><td class="c tnum">${det&&det.ovr!=null?html`<b style=${{color:'var(--club-3-ink)'}}>${det.ovr}</b>`:'—'}</td>
<td class="c tnum">${sc!=null?html`<span class=${getMgmtTier(sc).cls}>${sc}</span>`:'—'}</td><td class="tnum" style=${{fontSize:11.5}}>${p.sal?fmtMoneyCompact(parseSal(p.sal),cur):'—'}</td><td class="tnum" style=${{fontSize:11.5}}>${ey&&ey<=baseYear?html`<span class="bdg bdg-ctr">${p.exp}</span>`:(p.exp||'—')}</td><td class="c"><button class="btn-secondary btn-sm" onClick=${()=>sendForeignerToSell(p)} title="Adicionar à lista de Vendas para liberar vaga">Vender</button></td></tr>`;})}
</tbody></table></div>
`}
</div></div></div><div style=${{marginTop:14}}><${SimDivergingBarsSVG} d=${d} budget=${budget} scoresObj=${scoresObj}/></div></div>`;}
function SimDivergingBarsSVG({d,budget,scoresObj,compact=false}){
const[includeBuys,setIncludeBuys]=useState(true);const data=useMemo(()=>computeSimDivergingData(d,budget,scoresObj,includeBuys),[d,budget,scoresObj,includeBuys]);const W=640,rowH=34,PT=14,PB=14,H=PT+data.rows.length*rowH+PB;const labelW=164,valW=112,trackX=labelW,trackW=W-labelW-valW,midX=trackX+trackW/2;const rowColor=r=>{
if(r.na||Math.abs(r.norm)<0.5)return'rgba(148,163,184,0.45)';if(r.polarity==='neutral')return CHART_SEM.info;const good=r.polarity==='lower-better'?r.delta<0:r.delta>0;return good?CHART_SEM.ok:CHART_SEM.bad;};return html`<${ChartCard} title="Barras Divergentes — Impacto Líquido da Simulação"
badge=${html`<span class="bdg bdg-ln">${includeBuys?'Saídas + Compras':'Só Saídas'}</span>`}
exportMeta=${{title:'Simulação de Impacto no Elenco',sub:includeBuys?'Saídas + Compras Planejadas':'Apenas Saídas (Vendas & Empréstimos)',badge:data.hasAnyDelta?'Simulação ativa':'Neutro'}}
actions=${html`<div class="seg" style=${{padding:2}}><button style=${{padding:'3px 7px',fontSize:10.5}} class=${includeBuys?'on':''} onClick=${()=>setIncludeBuys(true)}>Com Compras</button><button style=${{padding:'3px 7px',fontSize:10.5}} class=${!includeBuys?'on':''} onClick=${()=>setIncludeBuys(false)}>Só Saídas</button></div>`}>
${!data.hasAnyDelta?html`<div class="empty-state" style=${{padding:compact?12:16}}>Nenhuma movimentação marcada para simulação. Marque <b>Sim</b> em Vendas/Empréstimos ou adicione <b>Compras Planejadas</b> para ver o impacto divergente.</div>`:html`
<div class="chart-svg-frame" onPointerLeave=${()=>chartTooltip.hide()}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}><line x1=${midX} y1=${PT-4} x2=${midX} y2=${H-PB+4} stroke="rgba(255,255,255,0.42)" strokeDasharray="3 3"/>${data.rows.map((r,i)=>{
const cy=PT+i*rowH+rowH/2,col=rowColor(r);const frac=Math.abs(r.norm||0)/100,barW=frac*(trackW/2-8);const bx=r.norm>=0?midX:(midX-barW);const rowValCol=r.na?'var(--tx3)':(Math.abs(r.norm)<0.5?'#cbd5e1':col);return html`<g key=${r.k}
onPointerEnter=${e=>chartTooltip.show('sim-'+r.k,{title:r.l,badge:r.display,rows:[{label:'Variação projetada',value:r.display,color:col},{label:'Escopo',value:includeBuys?'Saídas + Compras':'Apenas Saídas'}]},e.clientX,e.clientY)}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}><rect x="4" y=${cy-rowH/2+2} width=${W-8} height=${rowH-4} rx="7" fill="rgba(255,255,255,0.02)"/><text x="14" y=${cy+4} fontSize="11" fontWeight="700" fill="#cbd5e1">${r.l}</text>
<rect x=${trackX} y=${cy-7} width=${trackW} height="14" rx="7" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.07)"/>${!r.na&&barW>0.5&&html`<rect x=${bx} y=${cy-5} width=${Math.max(3,barW)} height="10" rx="5" fill=${col} fillOpacity="0.88"/>`}
<circle cx=${midX} cy=${cy} r="2.2" fill="rgba(255,255,255,0.65)"/><text x=${W-12} y=${cy+4} textAnchor="end" fontSize="11" fontWeight="800" fill=${rowValCol}>${r.display}</text></g>`;})}
</svg></div>`}
</${ChartCard}>`;}
function SlotPickerModal({target,d,u,scoresObj,onClose}){
const{mounted,closing}=usePresence(!!target,300);const[q,setQ]=useState('');const[poolScope,setPoolScope]=useState('squad');const inputRef=React.useRef(null);useEffect(()=>{
if(target){setQ('');setPoolScope('squad');setTimeout(()=>inputRef.current?.focus(),40)}
},[target?.ri,target?.bucket,target?.slotIdx]);useEffect(()=>{
if(!target)return;const onKey=e=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[target,onClose]);const candidates=useMemo(()=>{
if(!target)return[];const rowPos=d.form?.[target.ri]?.pos||'';const sq=getSquadPool(d.imp,d.myClub,d.impMode,d.club);const mk=getMarketPool(d.imp,d.myClub,d.impMode,d.club);const list=poolScope==='squad'?sq:poolScope==='market'?mk:[...sq,...mk];const qn=nz(q);return list.filter(p=>{
if(!qn)return true;return nz(p.n).includes(qn)||nz(p.pos).includes(qn)||nz(p.club).includes(qn);}).map(p=>{
const fit=getSectorFit(p.pos,rowPos);const det=getDet(scoresObj,p);const sc=det?.idxGeral??det?.ovr??0;return{p,fit,det,sc,isMarket:!!det?.isMarket};}).sort((a,b)=>(b.fit-a.fit)||(b.sc-a.sc)||(parseMins(b.p.min)-parseMins(a.p.min)));
},[target,d.imp,d.myClub,d.impMode,d.club,d.form,poolScope,q,scoresObj]);if(!mounted||!target)return null;const rowObj=d.form?.[target.ri];const bucketLbl=target.bucket==='tit'?'Titular':target.bucket==='res'?'Reserva':'Jovem / Sub';const pickPlayer=p=>{
u(x=>{
const rw=x.form[target.ri];if(!rw)return;const newSlot={n:p.n,r:'',t:null,f:computeIsFor(p,x.homeNat),id:String(p.id||'')};if(target.bucket==='res'||target.bucket==='yth'){
const si=target.slotIdx;if(si>=3)newSlot.bucket=target.bucket;if(si<rw.s.length)rw.s[si]=newSlot;else rw.s.push({...newSlot,bucket:target.bucket});}else{
rw.s[0]=newSlot;}
});onClose();};const pickManual=()=>{
const name=q.trim();if(!name)return;u(x=>{
const rw=x.form[target.ri];if(!rw)return;const newSlot={n:name,r:'',t:null,f:false,id:''};if(target.bucket==='res'||target.bucket==='yth'){
const si=target.slotIdx;if(si>=3)newSlot.bucket=target.bucket;if(si<rw.s.length)rw.s[si]=newSlot;else rw.s.push({...newSlot,bucket:target.bucket});}else rw.s[0]=newSlot;});onClose();};return html`<div class=${'modal-bg'+(closing?' is-closing':'')} onClick=${onClose}>
<div class=${'modal liquid-glass lg-refractive'+(closing?' is-closing':'')} style=${{maxWidth:580}} role="dialog" aria-label="Selecionar atleta para vaga" onClick=${e=>e.stopPropagation()}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,borderBottom:'1px solid var(--ln)',paddingBottom:10,marginBottom:12}}>
<div><div style=${{fontSize:15,fontWeight:800}}>${rowObj?.pos||'Posição'} · ${bucketLbl}</div><div style=${{fontSize:11.5,color:'var(--tx2)'}}>Ordenado por encaixe tático natural e Idx Geral</div></div><button class="btn-ghost btn-sm" aria-label="Fechar" onClick=${onClose}><${Icon} name="close" sz=${15}/></button>
</div><div style=${{display:'flex',gap:8,flexWrap:'wrap',marginBottom:10,alignItems:'center'}}><input ref=${inputRef} class="sbox" style=${{flex:'1 1 200px'}} placeholder="Buscar atleta por nome, posição ou clube..." value=${q} onChange=${e=>setQ(e.target.value)}/>
<div class="seg"><button class=${poolScope==='squad'?'on':''} onClick=${()=>setPoolScope('squad')}>Meu Elenco</button><button class=${poolScope==='market'?'on':''} onClick=${()=>setPoolScope('market')}>Mercado</button><button class=${poolScope==='all'?'on':''} onClick=${()=>setPoolScope('all')}>Todos</button></div></div><div style=${{maxHeight:340,overflowY:'auto',display:'flex',flexDirection:'column',gap:6}}>${candidates.slice(0,40).map(({p,fit,det,isMarket},idx)=>html`
<button key=${p.id||idx} class="slot-card" style=${{justifyContent:'space-between',width:'100%'}} onClick=${()=>pickPlayer(p)}><div style=${{display:'flex',alignItems:'center',gap:10,minWidth:0,flex:1}}><${Face} id=${p.id} name=${p.n} ng=${p.ng} syn=${p.syn} sz=${32}/><div style=${{minWidth:0}}><div class="trunc" style=${{fontWeight:700,fontSize:13}}>${p.n} ${isMarket&&html`<span class="bdg bdg-ln">Mercado</span>`}</div>
<div style=${{fontSize:11,color:'var(--tx2)'}}>${p.pos||'—'} · ${p.age?p.age+'a':'?a'} · ${parseMins(p.min)}' ${fit===2?html`<span class="bdg bdg-tit" style=${{marginLeft:4}}>Natural</span>`:fit===1?html`<span class="bdg bdg-obs" style=${{marginLeft:4}}>Adjacente</span>`:''}</div></div></div><div class="slot-score"><div class="val" style=${{color:'var(--club-3-ink)'}}>${det?.idxGeral??'—'}</div><div class="lbl">OVR ${det?.ovr??'—'}</div></div></button>
`)}
${!candidates.length&&html`<div class="empty-state" style=${{padding:16}}>
Nenhum atleta encontrado no filtro atual.
${q.trim()&&html`<div style=${{marginTop:8}}><button class="btn-primary btn-sm" onClick=${pickManual}>Inserir manualmente "${q.trim()}"</button></div>`}
</div>`}
</div></div></div>`;}
function TacticalDNAPanel({d,scoresObj,chartPalette,onExploreMarket}){
const[scope,setScope]=useState('starters'); // 'starters' | 'all' | 'compare'
const[sector,setSector]=useState('ALL');const[hotIdx,setHotIdx]=useState(null);const dnaStarters=useMemo(()=>computeSectorDNA(d,scoresObj,'starters',sector),[d.form,d.imp,d.homeNat,scoresObj,sector]);const dnaAll=useMemo(()=>computeSectorDNA(d,scoresObj,'all',sector),[d.form,d.imp,d.homeNat,scoresObj,sector]);const primary=scope==='all'?dnaAll:dnaStarters;const alt=scope==='all'?dnaStarters:dnaAll;const adviceCards=useMemo(()=>buildTacticalAdvice(primary,alt,sector),[primary,alt,sector]);const ledColor=avg=>{
if(avg===null||!Number.isFinite(avg))return CHART_SEM.nd;if(avg>=78)return CHART_SEM.ok;if(avg>=73)return CHART_SEM.info;if(avg>=67)return CHART_SEM.warn;return CHART_SEM.bad;};const tierTag=avg=>{
if(avg===null||!Number.isFinite(avg))return{lbl:'N/D',cls:'bdg bdg-obs'};if(avg>=78)return{lbl:'Elite',cls:'bdg bdg-pilar'};if(avg>=73)return{lbl:'Forte',cls:'bdg bdg-sc'};if(avg>=67)return{lbl:'Média',cls:'bdg bdg-wrn'};
return{lbl:'Abaixo',cls:'bdg bdg-neg'};};return html`<div class="card elev-1"><div class="card-hd" style=${{flexWrap:'wrap',gap:10}}><div><h4 class="card-title"><${Icon} name="dna" sz=${16}/> DNA Tático da Formação (Régua Série A = 73)</h4><div style=${{fontSize:11.5,color:'var(--tx2)',marginTop:2}}>${primary.isGkSector?`Goleiros alocados (${primary.outfieldCount})`:`${primary.outfieldCount} atletas de linha avaliados${primary.excludedGkCount>0?` · ${primary.excludedGkCount} GOL excluído(s)`:''}`}
${primary.outfieldCount>0&&primary.outfieldCount<3&&html` · <span style=${{color:'var(--sem-warn)',fontWeight:700}}>Amostra pequena (N=${primary.outfieldCount})</span>`}
</div></div><div style=${{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>${primary.overallMean!=null&&html`<span class="bdg bdg-sc" style=${{fontSize:11.5,padding:'4px 9px',whiteSpace:'nowrap'}}>Média DNA: ${f1(primary.overallMean)} (${fmtChartDelta(primary.overallMean-73)})</span>`}
<div class="seg"><button class=${scope==='starters'?'on':''} onClick=${()=>setScope('starters')}>Titulares Alocados</button><button class=${scope==='all'?'on':''} onClick=${()=>setScope('all')}>Elenco Completo</button><button class=${scope==='compare'?'on':''} onClick=${()=>setScope('compare')}>Comparar Ambos</button></div></div></div><div class="dna-sector-rail" role="tablist" aria-label="Filtro por setor tático">${DNA_SECTORS.map(sec=>{
const cnt=dnaAll.sectorCounts?.[sec.k]||0;return html`<button key=${sec.k} role="tab" aria-selected=${sector===sec.k} class=${'dna-sec-chip'+(sector===sec.k?' on':'')} onClick=${()=>setSector(sec.k)}><span>${sec.l}</span><span style=${{opacity:.7}} class="tnum">(${cnt})</span></button>`;})}
</div>
${!primary.outfieldCount?html`<div class="empty-state" style=${{padding:14}}>Nenhum atleta com dados importados neste recorte (${sector==='ALL'?'Formação':sector.toUpperCase()}). Aloque atletas ou clique em <b>Auto-Preencher Elenco</b>.</div>`:html`
<div class="dna-flagship-grid"><div class=${'led-list'+(hotIdx!==null?' has-hot':'')} onPointerLeave=${()=>{setHotIdx(null);chartTooltip.hide()}}>${primary.axes.map((ax,idx)=>{
const has=ax.avg!=null&&Number.isFinite(ax.avg);const col=ledColor(ax.avg);const clamped=has?clamp(ax.avg,45,99):73;const litLeft=(has&&clamped<73)?Math.max(1,Math.round(((73-clamped)/28)*14)):0;const litRight=(has&&clamped>73)?Math.max(1,Math.round(((clamped-73)/26)*14)):0;const altAx=alt.axes?.[idx];const altPos=(scope==='compare'&&altAx?.avg!=null)?clamp(((clamp(altAx.avg,45,99)-45)/54)*100,2,98):null;const tier=tierTag(ax.avg);const onEnter=e=>{
setHotIdx(idx);chartTooltip.show(`dna-led-${sector}-${ax.k}`,{
title:`${ax.l} (${ax.short})`,
sub:CHART_AXES_META[ax.k]?.desc||'',
badge:tier.lbl,
rows:[
{label:scope==='all'?'Elenco Completo':'Titulares (XI)',value:has?`${f1(ax.avg)} (${fmtChartDelta(ax.delta)})`:'N/D',color:col},
{label:scope==='all'?'Titulares (XI)':'Elenco Completo',value:altAx?.avg!=null?`${f1(altAx.avg)} (${fmtChartDelta(altAx.delta)})`:'N/D',color:'#fff'},
{label:'Referência Série A',value:'73,0'},
{label:'Atletas no eixo',value:`${ax.count}`}
],
note:primary.excludedGkCount>0?`${primary.excludedGkCount} goleiro(s) isolado(s) para não distorcer pilares de linha.`:''
},e.clientX,e.clientY);};return html`<div key=${ax.k} class=${'led-row'+(hotIdx===idx?' is-hot':'')} onPointerEnter=${onEnter} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}><div style=${{fontSize:11.5,fontWeight:700}} class="trunc">${ax.l} <span style=${{color:'var(--tx3)',fontSize:10}}>(${ax.short})</span></div><div class="led-track-wrap"><div class="led-track"><div class="led-half">${Array.from({length:14},(_,li)=>{
const fromCenter=13-li;const lit=fromCenter<litLeft;return html`<span key=${li} class="led-seg" style=${{background:lit?col:'rgba(255,255,255,0.06)'}}></span>`;
})}
</div><div class="led-center-line" title="Série A (73)"></div><div class="led-half">${Array.from({length:14},(_,ri)=>{
const lit=ri<litRight;return html`<span key=${ri} class="led-seg" style=${{background:lit?col:'rgba(255,255,255,0.06)'}}></span>`;
})}
</div>${altPos!==null&&html`<div class="led-alt-marker" style=${{left:`${altPos.toFixed(1)}%`}} title=${`Elenco completo: ${f1(altAx.avg)}`}></div>`}
</div></div><div class="tnum" style=${{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:6,fontSize:11.5,fontWeight:800,color:col}}><span>${has?f1(ax.avg):'N/D'}</span><span class=${tier.cls} style=${{fontSize:9.5,padding:'1px 5px'}}>${has?fmtChartDelta(ax.delta):'N/D'}</span></div></div>`;})}
</div><${ChartCard} cls="" style=${{padding:'12px 14px'}} bodyStyle=${{alignItems:'center'}}
exportMeta=${{title:`DNA Tático · ${sector==='ALL'?'Formação':sector.toUpperCase()}`,sub:scope==='all'?'Elenco Completo':'Titulares (XI) vs. Série A',badge:`N=${primary.outfieldCount}`,legend:'Planejador FM 2024 v7.0 · Régua Série A = 73'}}>
<div style=${{display:'flex',justifyContent:'center',gap:12,fontSize:10.5,fontWeight:700,flexWrap:'wrap'}}>${scope!=='starters'&&html`<span style=${{color:chartPalette?.c1Data||CHART_SEM.seriesA}}>● Elenco (${dnaAll.overallMean!=null?f1(dnaAll.overallMean):'—'})</span>`}
${scope!=='all'&&html`<span style=${{color:CHART_SEM.seriesB}}>● Titulares (${dnaStarters.overallMean!=null?f1(dnaStarters.overallMean):'—'})</span>`}
<span style=${{color:'rgba(255,230,0,0.85)'}}>┄ Série A (73)</span></div><${RadarHexSVG}
mode="teamOverlay"
pillarsA=${dnaAll.axes} pillarsB=${dnaStarters.axes}
labelA="Elenco Completo" labelB="Titulares (XI)"
showA=${scope!=='starters'} showB=${scope!=='all'} showRef=${true}
seriesAColor=${chartPalette?.c1Data||CHART_SEM.seriesA} seriesBColor=${CHART_SEM.seriesB}
size=${236}/></${ChartCard}></div>${adviceCards.length>0&&html`<div class="advice-grid">${adviceCards.map((c,i)=>html`<div key=${i} class=${'advice-card sev-'+(c.sev||'info')}><div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}><span class="advice-tag">${c.category}</span></div><b style=${{fontSize:12,color:'#fff'}}>${c.title}</b><span style=${{color:'var(--tx2)',fontSize:11.5}}>${c.desc}</span>${c.targetMarketPos&&onExploreMarket&&html`<button class="btn-secondary btn-sm" style=${{width:'fit-content',marginTop:2}} onClick=${()=>onExploreMarket(c.targetMarketPos)}>${c.actionLabel||'Ver no Mercado'} →</button>`}
</div>`)}
</div>`}
`}
</div>`;}
function DepthBoard({d,u,scoresObj,chartPalette,onInspect,onExploreMarket}){
const[classicMode,setClassicMode]=useState(false);const[picker,setPicker]=useState(null);const[pulseRi,setPulseRi]=useState(null);const[statusMsg,setStatusMsg]=useState('');const rowRefs=React.useRef({});const analysis=useMemo(()=>computeDepthAnalysis(d,scoresObj),[d.form,d.imp,d.homeNat,scoresObj]);const runAutoFill=()=>{
const act=getSquadPool(d.imp,d.myClub,d.impMode,d.club);if(!act.length){setStatusMsg('Importe o elenco na aba Mercado para auto-preencher a Formação.');return}
const res=autoFillFormDepth(d,scoresObj);u(x=>{x.form=res.form});setStatusMsg(`Formação preenchida: ${res.stats.assigned} atleta(s) distribuídos (${res.stats.starters}/11 titulares, ${res.stats.holes} vaga(s) aberta(s)).`);
};const runAutoXI=()=>{
const act=activeImp(d.imp,d.myClub,d.impMode,d.club);const picked=act.filter(r=>r.esc&&r.esc!=='-'&&!/^S\d+$/i.test(r.esc));if(!picked.length){runAutoFill();return}
u(x=>{
while(x.form.length<11)x.form.push(row('Atacante'));const usedIdx=new Set();picked.forEach(p=>{
const m=ESC_MAP.find(e=>e.re.test(p.esc.trim()));let slotIdx=m?m.idx:-1;if(slotIdx<0||usedIdx.has(slotIdx))slotIdx=[0,1,2,3,4,5,6,7,8,9,10].find(i=>!usedIdx.has(i));if(slotIdx!=null&&slotIdx>=0){
usedIdx.add(slotIdx);if(m)x.form[slotIdx].pos=m.pos;x.form[slotIdx].s[0]={n:p.n,r:'',t:null,f:computeIsFor(p,x.homeNat),id:p.id||''};}
});});setStatusMsg('Titulares importados pela coluna Posição Escolhida (FM).');};const focusHole=ri=>{
setPulseRi(ri);const el=rowRefs.current[ri];if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>setPulseRi(curr=>curr===ri?null:curr),1600);};const clearSlot=(ri,bucket,si)=>{
u(x=>{
const rw=x.form[ri];if(!rw)return;if(bucket==='tit'||si===0){rw.s[0]=sl()}
else if(si>=3){rw.s.splice(si,1)}
else{rw.s[si]=sl()}
});};const renderSlotCard=(meta,ri,bucket,si,isStarter)=>{
if(!meta)return html`<button key=${bucket+'-'+si} class="slot-ghost" onClick=${()=>setPicker({ri,bucket,slotIdx:si})}><${Icon} name="plus" sz=${14}/> Escolher ${bucket==='tit'?'Titular':bucket==='res'?'Reserva':'Jovem/Sub'}</button>`;const{slot,p,det}=meta;const tierKey=det?.mgmt?.key||'empty';const tierCls=tierKey==='pilar'?'tier-pilar':tierKey==='tit'?'tier-tit':tierKey==='obs'?'tier-obs':tierKey==='sub'?'tier-neg':'tier-empty';const sc=det?.idxGeral??det?.ovr;
return html`<div key=${bucket+'-'+si+'-'+(slot.id||slot.n)} class=${'slot-card '+tierCls+(isStarter?' is-starter':'')} onClick=${()=>p&&onInspect(p)} title=${p?'Clique para abrir Carta FIFA':'Jogador manual'}><${Face} id=${p?.id||slot.id} name=${slot.n} ng=${p?.ng} syn=${p?.syn} sz=${isStarter?38:30}/><div style=${{flex:1,minWidth:0}}><div class="trunc" style=${{fontWeight:700,fontSize:isStarter?13:12,color:'var(--tx)'}}>${slot.n}</div><div class="trunc" style=${{fontSize:10.5,color:'var(--tx2)',marginTop:1}}>${p?`${p.pos||'—'} · ${p.age?p.age+'a':'?a'}`:'Manual'} ${slot.f&&html`<span class="bdg bdg-est" style=${{marginLeft:3}}>EST</span>`}</div></div>
<div class="slot-score"><div class="val" style=${{color:sc!=null?'var(--club-3-ink)':'var(--tx3)'}}>${sc??'—'}</div><div class="lbl">${det?.ovr!=null?`OVR ${det.ovr}`:'SEM DADOS'}</div></div><div style=${{display:'flex',flexDirection:'column',gap:2,flex:'none'}} onClick=${e=>e.stopPropagation()}>
<button class="btn-ghost btn-sm" style=${{padding:'2px 5px'}} title="Trocar atleta" onClick=${()=>setPicker({ri,bucket,slotIdx:si})}><${Icon} name="swap" sz=${12}/></button><button class="btn-ghost btn-sm" style=${{padding:'2px 5px'}} title="Limpar vaga" onClick=${()=>clearSlot(ri,bucket,si)}><${Icon} name="close" sz=${12}/></button></div></div>`;};if(classicMode){
return html`<div style=${{display:'flex',flexDirection:'column',gap:14}}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}><div class="seg"><button class=${!classicMode?'on':''} onClick=${()=>setClassicMode(false)}>Painel Tático (3 Colunas)</button><button class=${classicMode?'on':''} onClick=${()=>setClassicMode(true)}>Tabela Clássica</button></div><button class="btn-primary btn-sm" onClick=${runAutoFill}><${Icon} name="spark" sz=${14}/> Auto-Preencher Elenco</button></div><${Squad} d=${d} u=${u} k="form" heads=${d.heads} rate=${true}/></div>`;}
return html`<div style=${{display:'flex',flexDirection:'column',gap:16}}><div class="card elev-1"><div class="card-hd" style=${{flexWrap:'wrap',gap:10}}><div><h4 class="card-title"><${Icon} name="formacao" sz=${16}/> Mapa de Profundidade do Elenco (${analysis.starterCount}/11)</h4><div style=${{fontSize:11.5,color:'var(--tx2)',marginTop:2}}>3 colunas por setor · Titular, Reservas e Jovens/Substitutos · clique no card para Carta FIFA</div></div><div style=${{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
<div class="seg"><button class="on" onClick=${()=>setClassicMode(false)}>3 Colunas</button><button onClick=${()=>setClassicMode(true)}>Tabela Clássica</button></div><button class="btn-secondary btn-sm" onClick=${runAutoXI}><${Icon} name="compass" sz=${14}/> Auto-XI (FM)</button><button class="btn-primary btn-sm" onClick=${runAutoFill}><${Icon} name="spark" sz=${14}/> Auto-Preencher Elenco</button></div></div>
${statusMsg&&html`<div style=${{fontSize:11.5,padding:'7px 10px',borderRadius:8,background:'rgba(52,211,153,0.12)',border:'1px solid rgba(52,211,153,0.35)',color:'#ecfdf5',display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}><span>${statusMsg}</span><button class="btn-ghost btn-sm" onClick=${()=>setStatusMsg('')}>×</button></div>`}
${analysis.holeCount>0&&html`<div style=${{display:'flex',flexDirection:'column',gap:8}}><div style=${{fontSize:11,fontWeight:700,color:'var(--sem-warn)',display:'flex',alignItems:'center',gap:6}}><${Icon} name="alert" sz=${14}/> ${analysis.holeCount} Lacuna(s) Detectada(s) — clique para focar</div><div class="hole-strip">${analysis.holes.slice(0,3).map(h=>html`
<button key=${h.ri} class="hole-card" onClick=${()=>focusHole(h.ri)}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',width:'100%'}}><b style=${{fontSize:12.5}}>${h.row.pos}</b><span class="bdg bdg-wrn">${h.holeReason}</span></div><span style=${{fontSize:11,color:'var(--tx2)'}}>Clique para localizar e atribuir atleta</span></button>
`)}
</div></div>`}
</div><div class="depth-list">${analysis.rows.map(rw=>{
const r=rw.row,catCol=cc(d,ptype(r.pos));const resList=rw.reserves.map((m,idx)=>({m,si:idx===0?1:(r.s.findIndex(x=>x===m.slot))}));const ythList=rw.youth.map((m,idx)=>({m,si:idx===0?2:(r.s.findIndex(x=>x===m.slot))}));return html`<div key=${rw.ri} ref=${el=>{rowRefs.current[rw.ri]=el}} class=${'depth-row elev-1'+(pulseRi===rw.ri?' is-pulse':'')}>
<div class="depth-row-hd"><div class="depth-pos-badge"><span style=${{width:9,height:9,borderRadius:'50%',background:catCol,display:'inline-block'}}></span><span>${r.pos}</span>${rw.isHole&&html`<span class="bdg bdg-wrn">${rw.holeReason}</span>`}
</div><div class="depth-kpis"><span class="depth-chip">Titular: <b>${rw.starter?.det?.idxGeral??'—'}</b></span><span class="depth-chip">OVR: <b>${rw.starter?.det?.ovr??'—'}</b></span><span class="depth-chip">Reservas: <b>${rw.reserves.length}</b></span>
<span class="depth-chip">Jovens/Subs: <b>${rw.youth.length}</b></span></div></div><div class="depth-grid"><div class="depth-col"><div class="depth-col-lbl"><span>Titular</span></div><div class="depth-cards">${renderSlotCard(rw.starter,rw.ri,'tit',0,true)}</div>
</div><div class="depth-col"><div class="depth-col-lbl"><span>Reservas (${rw.reserves.length})</span><button class="btn-ghost btn-sm" style=${{padding:'1px 6px',fontSize:10}} onClick=${()=>setPicker({ri:rw.ri,bucket:'res',slotIdx:r.s[1]?.n?r.s.length:1})}>+ Adicionar</button></div><div class="depth-cards">${resList.length?resList.map(x=>renderSlotCard(x.m,rw.ri,'res',x.si,false)):renderSlotCard(null,rw.ri,'res',1,false)}
</div></div><div class="depth-col"><div class="depth-col-lbl"><span>Jovens / Subs (${rw.youth.length})</span><button class="btn-ghost btn-sm" style=${{padding:'1px 6px',fontSize:10}} onClick=${()=>setPicker({ri:rw.ri,bucket:'yth',slotIdx:r.s[2]?.n?r.s.length:2})}>+ Adicionar</button></div><div class="depth-cards">${ythList.length?ythList.map(x=>renderSlotCard(x.m,rw.ri,'yth',x.si,false)):renderSlotCard(null,rw.ri,'yth',2,false)}
</div></div></div></div>`;})}
</div><${TacticalDNAPanel} d=${d} scoresObj=${scoresObj} chartPalette=${chartPalette} onExploreMarket=${onExploreMarket}/><${SlotPickerModal} target=${picker} d=${d} u=${u} scoresObj=${scoresObj} onClose=${()=>setPicker(null)}/></div>`;}
function CommandPalette({open,onClose,d,scoresObj,goTab,onInspect,onOpenSettings,onOpenGuide,onAutoFill,toggleSidebar,onExport,unifiedIndex=null,onSelectExternal=null}){
const{mounted,closing}=usePresence(open,280);const[q,setQ]=useState('');const[activeIdx,setActiveIdx]=useState(0);const inputRef=React.useRef(null);useEffect(()=>{
if(open){setQ('');setActiveIdx(0);setTimeout(()=>inputRef.current?.focus(),30)}
},[open]);const items=useMemo(()=>{
if(!open)return[];const qn=nz(q);const out=[];const act=getSquadPool(d.imp,d.myClub,d.impMode,d.club);const mkt=getMarketPool(d.imp,d.myClub,d.impMode,d.club);const allP=[...act.map(p=>({p,isMkt:false})),...mkt.map(p=>({p,isMkt:true}))];const matchedP=allP.filter(({p})=>!qn||nz(p.n).includes(qn)||nz(p.pos).includes(qn)||nz(p.club).includes(qn))
.sort((a,b)=>((getDet(scoresObj,b.p)?.idxGeral??0)-(getDet(scoresObj,a.p)?.idxGeral??0)))
.slice(0,qn?10:6);matchedP.forEach(({p,isMkt})=>{
const det=getDet(scoresObj,p);out.push({
group:'Atletas · Elenco',
id:'p-'+(p.id||p.n),
label:p.n,
sub:`${p.pos||'—'} · ${p.club||'—'} · OVR ${det?.ovr??'—'} · Geral ${det?.idxGeral??'—'}${isMkt?' · Mercado':''}`,
motor:'fm',
motorBadge:'Elenco',
badge:isMkt?'Mercado':'Elenco',
run:()=>onInspect(p)
});});
if(Array.isArray(unifiedIndex)&&unifiedIndex.length){
const extItems=unifiedIndex.filter(it=>it&&(it.motor==='mb'||it.motor==='dev')&&(!qn||nz(it.name).includes(qn)||nz(it.pos).includes(qn)||nz(it.club).includes(qn)||nz(it.badge).includes(qn)));
extItems.filter(it=>it.motor==='mb').slice(0,qn?6:3).forEach((it,idx)=>{
const mv=typeof it.metricVal==='number'&&Number.isFinite(it.metricVal)?it.metricVal.toLocaleString('pt-BR',{maximumFractionDigits:1}):'—';
out.push({
group:'Mercado',
id:`ext-mb-${it.sheetName||it.subMetric||'s'}-${it.id}-${it.name}-${idx}`,
label:it.name,
sub:`${it.pos||'—'} · ${it.club||'—'} · ${it.metricLabel||'Nota'} ${mv}${it.subMetric?' · '+it.subMetric:''}`,
motor:'mb',
motorBadge:'Mercado',
badge:it.sheetName||'Mercado',
run:()=>onSelectExternal?onSelectExternal(it):goTab('mercado','moneyball')
});});
extItems.filter(it=>it.motor==='dev').slice(0,qn?6:3).forEach((it,idx)=>{
const mv=typeof it.metricVal==='number'&&Number.isFinite(it.metricVal)?it.metricVal.toLocaleString('pt-BR',{maximumFractionDigits:1}):'—';
out.push({
group:'Desenvolvimento',
id:`ext-dev-${it.sheetName||it.subMetric||'s'}-${it.id}-${it.name}-${idx}`,
label:it.name,
sub:`${it.pos||'—'} · ${it.club||'—'} · ${it.metricLabel||'Teto'} ${mv}${it.subMetric?' · '+it.subMetric:''}`,
motor:'dev',
motorBadge:'Desenvolvimento',
badge:'Desenv.',
run:()=>onSelectExternal?onSelectExternal(it):goTab('formacao','desenvolvimento')
});});
}
const navs=[];SUPER_TABS.forEach(t=>{
navs.push({id:'nav-'+t.id,label:t.label,sub:'Ir para seção',run:()=>goTab(t.id)});(t.subs||[]).forEach(s=>navs.push({id:'nav-'+t.id+'-'+s.id,label:`${t.label} · ${s.label}`,sub:'Sub-aba',run:()=>goTab(t.id,s.id)}));});navs.filter(n=>!qn||nz(n.label).includes(qn)).slice(0,6).forEach(n=>out.push({group:'Navegação',badge:'Ir', ...n}));const actions=[
{id:'act-autofill',label:'Auto-Preencher Elenco na Formação',sub:'Distribuir titulares, reservas e jovens',run:()=>{goTab('formacao','profundidade');onAutoFill&&onAutoFill()}},
{id:'act-settings',label:'Abrir Clube & Regras',sub:'Cores, moeda e preferências do clube',run:onOpenSettings},
{id:'act-guide',label:'Abrir Guia Estatístico',sub:'Critérios de avaliação e diagnóstico do elenco',run:onOpenGuide},
{id:'act-sidebar',label:'Recolher ou Expandir Barra Lateral',sub:'Atalho: [',run:toggleSidebar},
{id:'act-export',label:'Exportar Planejamento em JSON',sub:'Backup completo local',run:onExport}
];actions.filter(a=>!qn||nz(a.label).includes(qn)||nz(a.sub).includes(qn)).forEach(a=>out.push({group:'Ações Rápidas',badge:'Ação',...a}));return out;},[open,q,d.imp,d.myClub,d.impMode,d.club,scoresObj,unifiedIndex]);useEffect(()=>{if(activeIdx>=items.length)setActiveIdx(0)},[items.length]);if(!mounted)return null;const runItem=it=>{if(!it)return;onClose();it.run()};const onKeyDown=e=>{
if(e.key==='Escape'){e.preventDefault();onClose()}
else if(e.key==='ArrowDown'){e.preventDefault();setActiveIdx(i=>items.length?(i+1)%items.length:0)}
else if(e.key==='ArrowUp'){e.preventDefault();setActiveIdx(i=>items.length?(i-1+items.length)%items.length:0)}
else if(e.key==='Enter'){e.preventDefault();runItem(items[activeIdx])}
};return html`<div class=${'modal-bg cmd-modal-bg'+(closing?' is-closing':'')} onClick=${onClose}><div class=${'cmd-modal liquid-glass lg-refractive'+(closing?' is-closing':'')} role="dialog" aria-label="Busca rápida" onClick=${e=>e.stopPropagation()} onKeyDown=${onKeyDown}><div class="cmd-input-row"><${Icon} name="search" sz=${17}/><input ref=${inputRef} placeholder="Busca rápida: atletas, seções ou ações..." value=${q} onChange=${e=>{setQ(e.target.value);setActiveIdx(0)}}/><span class="kbd-pill">ESC</span></div><div class="cmd-results">${!items.length&&html`<div class="empty-state" style=${{padding:18}}>Nenhum resultado para "${q}".</div>`}
${items.map((it,idx)=>{
const prevG=idx>0?items[idx-1].group:null;return html`<React.Fragment key=${it.id}>${it.group!==prevG&&html`<div class="cmd-group-lbl">${it.group}</div>`}
<button class=${'cmd-item'+(idx===activeIdx?' active':'')} onMouseEnter=${()=>setActiveIdx(idx)} onClick=${()=>runItem(it)}><div style=${{minWidth:0,flex:1}}><div class="trunc" style=${{fontWeight:700,fontSize:13,color:'var(--tx)'}}>${it.label}</div><div class="trunc" style=${{fontSize:11,color:'var(--tx2)'}}>${it.sub}</div></div><span class="cmd-item-badges">${it.motorBadge&&html`<span class=${'br-badge '+(it.motor||'')}>${it.motorBadge}</span>`}<span class="bdg bdg-ln">${it.badge}</span></span></button></React.Fragment>`;})}
</div></div></div>`;}
function MovementSection({d,u,scoresObj,budget:budgetProp,onInspect}){
const budget=budgetProp||computeBudgetSummary(d,scoresObj);const cur=budget.cur,mult=budget.mult,perShort=mult===52?'sem':'mês';const act=budget.act;const baseYear=getBaseYear(d);const mRef=scoresObj?.mRef||390;const u23LowMin=useMemo(()=>{
return act.filter(r=>{
const age=+r.age,mins=parseMins(r.min);return age>0&&age<=22&&mins<600&&!d.loan.some(lr=>lr.n.trim()&&samePlayerRef(lr,r));}).slice(0,4);},[act,d.loan]);const addLoanCandidate=p=>u(x=>{
if(x.loan.some(r=>r.n.trim()&&samePlayerRef(r,p)))return;const empty=x.loan.findIndex(r=>!r.n.trim());const item={n:p.n,id:p.id||'',s:parseSal(p.sal)||'',u:0,m:'12',sim:true,pctSal:100};if(empty>=0)x.loan[empty]=item;else x.loan.push(item);
});const detectSellTag=(r,p)=>{
if(r.reason)return r.reason;if(!p)return 'Planejado';const sc=getDet(scoresObj,p)?.idxGeral??null,ey=expYear(p.exp);if((ey&&ey<=baseYear)||p.exp==='-')return 'Fim de Contrato';if(computeIsFor(p,d.homeNat)&&sc!=null&&sc<58)return 'Vaga Est. / Baixo Idx';if(sc!=null&&sc<48)return 'Baixo Rendimento';return 'Oportunidade Caixa';};return html`<div style=${{display:'flex',flexDirection:'column',gap:16}}><div class="bento-12">
<div class="card col-6" style=${{borderColor:'#c9bfa055'}}><div class="card-hd"><h4 class="card-title" style=${{color:'#e5dcc3'}}><${Icon} name="salarios" sz=${15}/> ${d.titles.sell}</h4><span style=${{fontSize:11,color:'var(--tx2)'}}>${budget.simSells.length} ativo(s) no simulador</span></div><div style=${{overflowX:'auto'}}><table class="mv-tbl"><thead><tr><th style=${{width:34}} class="c" title="Incluir na simulação">Sim</th><th>Jogador</th><th class="c">Pos / Id</th><th class="c">Idx</th><th>Salário (${cur})</th><th>Valor Venda (${cur})</th><th>Motivo / Contrato</th><th class="c">Ações</th></tr></thead><tbody>${d.sell.map((r,i)=>{
const p=findPlayer(d,r.n,r.id);const det=p?getDet(scoresObj,p):null;const sc=det?.idxGeral??null;const tag=r.n.trim()?detectSellTag(r,p):'';return html`<tr key=${i} style=${{opacity:r.n.trim()&&r.sim===false?0.5:1}}><td class="c"><input type="checkbox" checked=${r.sim!==false} onChange=${e=>u(x=>{x.sell[i].sim=e.target.checked})} style=${{width:14,height:14,cursor:'pointer'}}/></td><td style=${{minWidth:140}}><input list="imp-names" placeholder="Selecionar jogador..." value=${r.n} onChange=${e=>{
const pk=parsePickedName(e.target.value);u(x=>{
x.sell[i].n=pk.n;const idx=findIdx(x,pk.n,pk.id);if(idx>=0){const pl=x.imp[idx];x.sell[i].id=pl.id||'';if(!x.sell[i].s&&pl.sal)x.sell[i].s=parseSal(pl.sal);if(!x.sell[i].v&&pl.valMid)x.sell[i].v=pl.valMid}
else x.sell[i].id=pk.id||'';});}} style=${{fontWeight:700}}/></td><td class="c tnum" style=${{fontSize:11,whiteSpace:'nowrap'}}>${p?`${p.pos||'—'} · ${p.age||'?'}a`:'—'}</td><td class="c tnum">${sc!=null?html`<span class="bdg bdg-sc">${sc}</span>`:'—'}</td>
<td style=${{minWidth:95}}><${Money} cls="tnum" v=${r.s} cur=${cur} on=${v=>u(x=>{x.sell[i].s=v})}/></td><td style=${{minWidth:135}}><div style=${{display:'flex',alignItems:'center',gap:2}}><${Money} cls="tnum" v=${r.v} cur=${cur} on=${v=>u(x=>{x.sell[i].v=v})}/>${p&&p.valMax>0&&html`<button class="vbtn" style=${{background:'#374151',color:'#fff',borderColor:'#6b7280'}} title="Usar Valor Médio Estimado" onClick=${()=>u(x=>{x.sell[i].v=p.valMid})}>Méd</button>`}
</div></td><td>${tag&&html`<span class=${tag.includes('Contrato')||tag.includes('Est')?'bdg bdg-wrn':'bdg bdg-sc'}>${tag}</span>`}</td><${Acts} i=${i} list=${x=>x.sell} u=${u}/></tr>`;
})}
</tbody></table></div><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}><button onClick=${()=>u(x=>{x.sell.push({n:'',id:'',s:'',v:'',sim:true,reason:''})})}>+ Adicionar jogador à venda</button>
<span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>Economia: <b style=${{color:'#4ade80'}}>${fmtMoneyCompact(budget.sellSalSave,cur)}/${perShort}</b> · Ret. (${f1(budget.pctRet)}%): <b style=${{color:'#ffe600'}}>${fmtMoneyCompact(budget.verbaVendasRetida,cur)}</b></span></div></div>
<div class="card col-6" style=${{borderColor:'#60a5fa44'}}><div class="card-hd"><h4 class="card-title" style=${{color:'#93c5fd'}}><${Icon} name="refresh" sz=${15}/> ${d.titles.loan}</h4><span style=${{fontSize:11,color:'var(--tx2)'}}>Foco Sub-23 & Taxa Recebida</span></div>
${u23LowMin.length>0&&html`<div style=${{background:'#0d1520',border:'1px solid #1e3a8a',borderRadius:6,padding:'7px 10px',display:'flex',flexWrap:'wrap',gap:6,alignItems:'center',fontSize:11.5}}><span style=${{color:'#93c5fd',fontWeight:700,display:'inline-flex',alignItems:'center',gap:5}}><${Icon} name="bulb" sz=${13}/> Jovens (≤22a) com poucos minutos:</span>${u23LowMin.map((p,idx)=>html`<button key=${idx} onClick=${()=>addLoanCandidate(p)} style=${{fontSize:11,padding:'2px 7px',background:'#1e3a8a',borderColor:'#3b82f6',color:'#dbeafe'}}>+ ${p.n} (${p.age}a, ${parseMins(p.min)}')</button>`)}
</div>`}
${budget.conflictLoanIdx.size>0&&html`<div style=${{background:'#450a0a',border:'1px solid #f87171',borderRadius:6,padding:'6px 10px',fontSize:11.5,color:'#fee2e2',display:'flex',alignItems:'center',gap:6}}><${Icon} name="alert" sz=${13}/> <span><b>Conflito detectado:</b> ${budget.conflictLoanIdx.size} atleta(s) marcado(s) em Vendas e Empréstimos simultaneamente. <b>Venda</b> tem prioridade para evitar dupla contagem.</span></div>`}
<div style=${{overflowX:'auto'}}><table class="mv-tbl"><thead><tr><th style=${{width:34}} class="c" title="Incluir na simulação">Sim</th><th>Jogador</th><th class="c">Idade / Min</th><th class="c">Idx</th><th>Salário (${cur})</th><th class="c">% Pago</th><th title="Taxa única de empréstimo recebida (receita no caixa de transferências)">Taxa (+)</th><th class="c">Ações</th></tr></thead><tbody>${d.loan.map((r,i)=>{
const p=findPlayer(d,r.n,r.id);const det=p?getDet(scoresObj,p):null;const sc=det?.idxGeral??null;const mins=p?parseMins(p.min):null;const isConflict=budget.conflictLoanIdx.has(i);return html`<tr key=${i} style=${{opacity:(r.n.trim()&&r.sim===false)||isConflict?0.55:1,background:isConflict?'#3b1212':'transparent'}}>
<td class="c"><input type="checkbox" checked=${r.sim!==false} onChange=${e=>u(x=>{x.loan[i].sim=e.target.checked})} style=${{width:14,height:14,cursor:'pointer'}}/></td><td style=${{minWidth:140}}><input list="imp-names" placeholder="Selecionar jogador..." value=${r.n} onChange=${e=>{
const pk=parsePickedName(e.target.value);u(x=>{
x.loan[i].n=pk.n;const idx=findIdx(x,pk.n,pk.id);if(idx>=0){const pl=x.imp[idx];x.loan[i].id=pl.id||'';if(!x.loan[i].s&&pl.sal)x.loan[i].s=parseSal(pl.sal)}
else x.loan[i].id=pk.id||'';});}} style=${{fontWeight:700}}/>${isConflict&&html`<div style=${{marginTop:2}}><span class="bdg bdg-ctr">Conflito: em Vendas</span></div>`}
</td><td class="c tnum" style=${{fontSize:11,whiteSpace:'nowrap'}}>${p?html`${p.age||'?'}a · <span style=${{color:mins<mRef?'#fbbf24':'inherit'}}>${mins}'</span>`:'—'}</td><td class="c tnum">${sc!=null?html`<span class="bdg bdg-sc">${sc}</span>`:'—'}</td><td style=${{minWidth:95}}><${Money} cls="tnum" v=${r.s} cur=${cur} on=${v=>u(x=>{x.loan[i].s=v})}/></td>
<td class="c" style=${{width:56}}><input type="number" min="0" max="100" class="c tnum" value=${clampPct(r.pctSal??100)} onChange=${e=>u(x=>{x.loan[i].pctSal=clampPct(num(e.target.value))})}/></td><td style=${{minWidth:85}}><${Money} cls="tnum" v=${r.u} cur=${cur} on=${v=>u(x=>{x.loan[i].u=v})}/></td><${Acts} i=${i} list=${x=>x.loan} u=${u}/></tr>`;})}
</tbody></table></div><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}><button onClick=${()=>u(x=>{x.loan.push({n:'',id:'',s:'',u:'',m:'12',sim:true,pctSal:100})})}>+ Adicionar jogador ao empréstimo</button>
<span class="tnum" style=${{fontSize:12,color:'var(--tx2)'}}>Alívio salarial: <b style=${{color:'#60a5fa'}}>${fmtMoneyCompact(budget.loanSalSave,cur)}/${perShort}</b> · Taxas (+): <b style=${{color:'#4ade80'}}>+${fmtMoneyCompact(budget.loanFeeTotal,cur)}</b></span></div></div></div><div class="sim-bar liquid-glass lg-refractive"><div><div style=${{fontSize:11,textTransform:'uppercase',letterSpacing:'.4px',color:'#86efac',fontWeight:800,display:'flex',alignItems:'center',gap:5}}><${Icon} name="spark" sz=${13}/> Simulador de Impacto no Elenco & Orçamento</div>
<div style=${{fontSize:12,color:'var(--tx2)',marginTop:2}}>Folha recorrente e caixa de transferências são apurados separadamente (taxas de empréstimo entram como receita única).</div></div><div style=${{display:'flex',flexWrap:'wrap',gap:18,alignItems:'center'}}><div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>ECONOMIA SALARIAL</div>
<div class="tnum" style=${{fontSize:16.5,fontWeight:800,color:'#4ade80'}}>+${fmtMoneyCompact(budget.totEcoPeriod,cur)}/${perShort} <span style=${{fontSize:11.5,fontWeight:500}}> (${fmtMoneyCompact(budget.totEcoAnnual,cur)}/ano)</span></div>
</div><div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>TAXAS EMP. (+)</div><div class="tnum" style=${{fontSize:16.5,fontWeight:800,color:'#4ade80'}}>+${fmtMoneyCompact(budget.loanFeeTotal,cur)}</div></div><div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>CAIXA TRANSF. PROJ.</div>
<div class="tnum" style=${{fontSize:16.5,fontWeight:800,color:budget.caixaTransferenciasProjetado<0?'#f87171':'#ffe600'}} title=${`Base ${fmtMoney(budget.verbaTransfAtual,cur)} + Vendas ret. ${fmtMoney(budget.verbaVendasRetida,cur)} + Taxas Emp. ${fmtMoney(budget.loanFeeTotal,cur)} - Compras ${fmtMoney(budget.buyFeeTotal,cur)}`}>${fmtMoneyCompact(budget.caixaTransferenciasProjetado,cur)}</div>
</div><div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>VAGAS EST.</div><div class="tnum" style=${{fontSize:16.5,fontWeight:800,color:'#60a5fa'}}>+${budget.vagasEstLiberadas} vaga(s)</div></div><div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>${budget.saldoFolha!=null?'SALDO FOLHA PROJ.':'FOLHA PROJETADA'}</div>
<div class="tnum" style=${{fontSize:16.5,fontWeight:800,color:budget.saldoFolha!=null&&budget.saldoFolha<0?'#f87171':'#4ade80'}}>${budget.saldoFolha!=null?fmtMoneyCompact(budget.saldoFolha,cur):fmtMoneyCompact(budget.folhaProjetada,cur)}<span style=${{fontSize:11,fontWeight:500,color:'var(--tx2)'}}>/${perShort}</span></div></div></div></div></div>`;}
