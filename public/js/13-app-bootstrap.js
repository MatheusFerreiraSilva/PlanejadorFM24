function App(){
const[plans,setPlans]=useState(load),[cid,setCid]=useState(()=>loadCur(plans));const[settingsOpen,setSettingsOpen]=useState(false),[themeOpen,setThemeOpen]=useState(false),[drawerOpen,setDrawerOpen]=useState(false);const[route,setRoute]=useState(()=>{
const rawTab=uiLoad('pe_ui_last_tab','inicio');const rawSub=uiLoad('pe_ui_last_subtab','');const mapped=mapLegacyRoute(rawTab);const tabMeta=SUPER_TABS.find(t=>t.id===mapped.tab)||SUPER_TABS[0];const validSub=tabMeta.subs.some(s=>s.id===rawSub)?rawSub:(mapped.sub||(tabMeta.subs[0]?.id||''));
return{tab:tabMeta.id,sub:validSub};});const[sidebarCollapsed,setSidebarCollapsed]=useState(()=>uiLoad('pe_ui_sidebar_collapsed','0')==='1');const prevCollapsedRef=React.useRef(null);const[sel,setSel]=useState(null),[cmpOpen,setCmpOpen]=useState(false),[cmdOpen,setCmdOpen]=useState(false);
const[posFilter,setPosFilter]=useState('all'),[ageFilter,setAgeFilter]=useState(null);const[perfViz,setPerfViz]=useState('pareto');const[hubRev,setHubRev]=useState(0);const bumpHub=()=>setHubRev(v=>v+1);const[hubData,setHubData]=useState({mbDataset:null,devDataset:null,mbMetaLabel:'',devMetaLabel:''});const[focusTarget,setFocusTarget]=useState(null);const consumeFocus=React.useCallback(()=>setFocusTarget(null),[]);const[inspPlayer,setInspPlayer]=useState(null),[diagMsg,setDiagMsg]=useState(''),[storageWarn,setStorageWarn]=useState('');const{shown:viewRoute,phase:routePhase}=useDeferredRoute(route);
useEffect(()=>{try{localStorage.setItem('pe_plans_fm24',JSON.stringify(plans));localStorage.setItem('pe_cur_fm24',cid);setStorageWarn('')}catch(e){console.warn('Storage cheio',e);setStorageWarn('Armazenamento local (localStorage) cheio! Exporte seu plano em JSON ou remova planos antigos para não perder alterações.')}},[plans,cid]);
useEffect(()=>{uiSave('pe_ui_sidebar_collapsed',sidebarCollapsed?'1':'0')},[sidebarCollapsed]);useEffect(()=>{uiSave('pe_ui_last_tab',route.tab);uiSave('pe_ui_last_subtab',route.sub||'')},[route]);const d=norm(plans.find(p=>p.id===cid)||plans[0]);const u=fn=>setPlans(ps=>ps.map(p=>{if(p.id!==d.id)return p;const n=structuredClone(p);fn(n);return n}));const clubTokens=useMemo(()=>deriveClubTokens(d.clubTheme),[d.clubTheme?.c1,d.clubTheme?.c2,d.clubTheme?.c3,d.clubTheme?.intensity]);useEffect(()=>{applyClubTokens(clubTokens)},[clubTokens]);useEffect(()=>{
const imgEl=document.getElementById('lg-refract-img');if(!imgEl||imgEl.getAttribute('href'))return;if(window.innerWidth>=1024){
const url=buildLiquidLensMap();if(url)imgEl.setAttribute('href',url);}
},[]);useEffect(()=>{
if(!window.matchMedia)return;const mqDesk=window.matchMedia('(hover: hover) and (min-width: 1024px)');const mqRed=window.matchMedia('(prefers-reduced-motion: reduce)');if(!mqDesk.matches||mqRed.matches)return;let rafId=0,lastE=null;const flush=()=>{
rafId=0;const e=lastE;if(!e||!e.target?.closest)return;const el=e.target.closest('.liquid-glass,.liquid-glass-pill');if(!el)return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const mx=((e.clientX-r.left)/r.width)*100;
const my=((e.clientY-r.top)/r.height)*100;el.style.setProperty('--mx',mx.toFixed(1)+'%');el.style.setProperty('--my',my.toFixed(1)+'%');};const onMove=e=>{lastE=e;if(!rafId)rafId=requestAnimationFrame(flush)};document.addEventListener('pointermove',onMove,{passive:true});return()=>{document.removeEventListener('pointermove',onMove);if(rafId)cancelAnimationFrame(rafId)};},[]);useEffect(()=>{
const onKey=e=>{
const tag=(e.target?.tagName||'').toUpperCase();const isEdit=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||e.target?.isContentEditable;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
e.preventDefault();setCmdOpen(v=>!v);return;}
if(e.key==='Escape'){
chartTooltip.hide();hlController.clear();return;}
if(e.key==='['&&!isEdit&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
e.preventDefault();setSidebarCollapsed(v=>!v);}
};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);const goTab=(nextTab,nextSub)=>{
const meta=SUPER_TABS.find(t=>t.id===nextTab)||SUPER_TABS[0];const sub=nextSub!==undefined?nextSub:(meta.subs[0]?.id||'');if(route.tab!=='campo'&&nextTab==='campo'&&(d.clubTheme?.autoCollapseTactics!==false)){
prevCollapsedRef.current=sidebarCollapsed;setSidebarCollapsed(true);}else if(route.tab==='campo'&&nextTab!=='campo'&&prevCollapsedRef.current!==null){
setSidebarCollapsed(prevCollapsedRef.current);prevCollapsedRef.current=null;}
setRoute({tab:meta.id,sub});if(meta.id==='mercado'){
if(sub==='elenco')u(x=>{x.impFlt='act'});else if(sub==='liga')u(x=>{x.impFlt='loan'});else if(sub==='todos')u(x=>{x.impFlt='all'});}
if(meta.id==='desempenho'&&sub==='comparar'){
setCmpOpen(true);}
};
const coreScoresObj=useMemo(()=>calcScores(d.imp,d.minMins??390,d.idxMethod||'weighted',d.mRef??390,d.myClub,d.impMode,d.club),[d._impRev,d.imp?.length,d.minMins,d.idxMethod,d.mRef,d.myClub,d.impMode,d.club,d.homeNat]);const scoresObj=useMemo(()=>{
const L=d.imp||[];if(!L.length||!coreScoresObj.byId)return coreScoresObj;const probe=L.find(r=>r&&r.id&&coreScoresObj.byId.has(String(r.id)));if(!probe||coreScoresObj.details.has(probe))return coreScoresObj;const map=new Map(),posMap=new Map(),gerMap=new Map(),ovrMap=new Map(),details=new Map(),squadScores=new Map(),marketScores=new Map();for(let i=0;i<L.length;i++){
const r=L[i],det=r&&r.id?coreScoresObj.byId.get(String(r.id)):null;if(!det)continue;map.set(r,det.idxGeral);posMap.set(r,det.idxPos);gerMap.set(r,det.idxGeral);ovrMap.set(r,det.ovr);details.set(r,det);if(det.isMarket)marketScores.set(r,det);else squadScores.set(r,det);
}
return{...coreScoresObj,map,posMap,gerMap,ovrMap,details,squadScores,marketScores};},[coreScoresObj,d.imp]);const pctMaps=useMemo(()=>buildAllPercentileMaps(scoresObj),[scoresObj]);const chartPalette=useMemo(()=>deriveChartPalette(d.clubTheme),[d.clubTheme]);
useEffect(()=>{chartTooltip.hide();hlController.clear()},[route.tab,route.sub,inspPlayer,cmpOpen]);const exploreMarketSector=secPos=>{setPosFilter(secPos||'all');goTab('mercado','liga')};const cur=d.cur,mult=d.salMult||12,perShort=mult===52?'sem':'mês',fm=x=>fmtMoney(x,cur,0);
const budget=useMemo(()=>computeBudgetSummary(d,scoresObj),[d.imp,d.myClub,d.impMode,d.club,d.salBase,d.form,d.vS,d.vT,d.pct,d.sell,d.loan,d.buy,d.cur,d.salMult,d.homeNat,scoresObj]);const act=budget.act;const marketPool=useMemo(()=>getMarketPool(d.imp,d.myClub,d.impMode,d.club),[d.imp,d.myClub,d.impMode,d.club]);
useEffect(()=>{
let cancelled=false;
if(typeof HubDB!=='object'||!HubDB)return;
(async()=>{
try{
const[mbMetas,devMetas]=await Promise.all([
HubDB.listMeta('mb_raw_datasets'),
HubDB.listMeta('dev_raw_datasets')
]);
const[mbRec,devRec]=await Promise.all([
mbMetas?.[0]?.id?HubDB.get('mb_raw_datasets',mbMetas[0].id):Promise.resolve(null),
devMetas?.[0]?.id?HubDB.get('dev_raw_datasets',devMetas[0].id):Promise.resolve(null)
]);
if(!cancelled)setHubData({
mbDataset:mbRec?.payload||null,
devDataset:devRec?.payload||null,
mbMetaLabel:mbRec?.label||mbRec?.sourceFile||mbMetas?.[0]?.label||mbMetas?.[0]?.sourceFile||'',
devMetaLabel:devRec?.label||devRec?.sourceFile||devMetas?.[0]?.label||devMetas?.[0]?.sourceFile||''
});
}catch(e){}
})();
return()=>{cancelled=true;};
},[hubRev]);
const mbFlat=useMemo(()=>{
if(typeof HubBridge!=='object'||!HubBridge||!hubData.mbDataset)return[];
return HubBridge.flattenMbDataset(hubData.mbDataset);
},[hubData.mbDataset]);
const devFlat=useMemo(()=>{
if(typeof HubBridge!=='object'||!HubBridge||!hubData.devDataset)return[];
return HubBridge.flattenDevDataset(hubData.devDataset);
},[hubData.devDataset]);
const hubDataFull=useMemo(()=>({...hubData,mbFlat,devFlat}),[hubData,mbFlat,devFlat]);
const unifiedIndex=useMemo(()=>{
if(typeof HubBridge!=='object'||!HubBridge)return[];
return HubBridge.buildUnifiedIndex({fmPlayers:d.imp||[],mbDataset:hubData.mbDataset,devDataset:hubData.devDataset,mbFlat,devFlat,scoresObj});
},[d.imp,hubData.mbDataset,hubData.devDataset,mbFlat,devFlat,scoresObj]);
const budgetBridgeSteps=useMemo(()=>{
if(typeof HubBridge!=='object'||!HubBridge)return[];
return HubBridge.buildBudgetBridgeSteps(budget,{cur});
},[budget,cur]);
const impNameCounts=useMemo(()=>buildNameCounts(d.imp),[d.imp]);const fors=[...d.form,...d.fut].flatMap(r=>r.s).filter(s=>s.f&&s.n);const xiFors=d.form.map(r=>r.s[0]).filter(s=>s.f&&s.n);const alerts=[];d.form.forEach(r=>{if(!r.s[0].n.trim())alerts.push(`Titular vazio em "${r.pos}".`)});const low=d.form.filter(r=>r.s[0].n&&notaOf(d,r.s[0])!==''&&pn(notaOf(d,r.s[0]))<7).map(r=>`${r.s[0].n} (${f2(pn(notaOf(d,r.s[0])))})`);if(low.length)alerts.push('Titulares com nota abaixo de 7,00: '+low.join(', ')+'.');
if(d.limit>0&&d.limit<99&&xiFors.length>d.limit)alerts.push(`Limite de estrangeiros excedido no XI Titular: ${xiFors.length}/${d.limit}.`);else if(d.limit>0&&d.limit<99&&fors.length>d.limit)alerts.push(`Estrangeiros no planejamento: ${fors.length}/${d.limit} (${xiFors.length} no XI titular).`);
const baseYear=getBaseYear(d);const expCrit=act.filter(r=>(expYear(r.exp)&&expYear(r.exp)<=baseYear)||r.exp==='-').map(r=>`${r.n} (${r.exp||'indef.'})`);if(expCrit.length)alerts.push(`Contratos expirando (${baseYear} ou sem prazo): ${expCrit.join(', ')}.`);
const unh=act.filter(r=>/\b(RJ|Dsc)\b/i.test(r.est||'')).map(r=>`${r.n} [${r.est}]`);if(unh.length)alerts.push(`Atenção ao vestiário / tempo de jogo: ${unh.join(', ')}.`);if(budget.conflictLoanIdx.size>0)alerts.push(`Conflito Venda/Empréstimo: ${budget.conflictLoanIdx.size} atleta(s) duplicado(s) — Venda tem prioridade.`);
if(budget.caixaTransferenciasProjetado<0)alerts.push('Caixa de transferências projetado negativo: '+fm(budget.caixaTransferenciasProjetado)+'.');if(budget.saldoFolha!=null&&budget.saldoFolha<0)alerts.push(`Folha projetada acima do teto em ${fm(Math.abs(budget.saldoFolha))}/${perShort}.`);
if(budget.totEcoPeriod>0)alerts.push(`Simulação libera ${fm(budget.totEcoPeriod)}/${perShort} (${fm(budget.totEcoAnnual)}/ano) em salários + ${fm(budget.verbaVendasRetida)} (vendas ret. ${f1(budget.pctRet)}%) + ${fm(budget.loanFeeTotal)} (taxas emp.).`);
const newPlan=(src)=>{const n=src?structuredClone(src):initial();n.id=uid();if(src)n.club+=' (cópia)';else{n.club='Novo clube';n.myClub='';n.impMode='auto';n.homeNat=d.homeNat||'BRA';n.season=String(new Date().getFullYear());n.clubTheme={...DEFAULT_CLUB_THEME};n.form=d.form.map(r=>row(r.pos));n.sell=n.sell.map(()=>({n:'',id:'',s:'',v:'',sim:true,reason:''}));n.loan=n.loan.map(()=>({n:'',id:'',s:'',u:'',m:'12',sim:true,pctSal:100}));n.buy=n.buy.map(()=>({n:'',id:'',s:'',c:''}))}
setPlans(p=>[...p,n]);setCid(n.id)};const expJson=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download=`${d.club}-${d.season}.json`;a.click()};
const impJson=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const n=JSON.parse(t),k=x=>String(x.club||'').trim().toLowerCase()+'|'+String(x.season||'').trim(),ex=plans.find(x=>k(x)===k(n));n.id=ex?ex.id:uid();n._impRev=(n._impRev||0)+1;setPlans(p=>ex?p.map(x=>x.id===ex.id?n:x):[...p,n]);setCid(n.id)}catch(x){alert('Arquivo inválido')}});e.target.value=''};
const tabMeta=SUPER_TABS.find(t=>t.id===route.tab)||SUPER_TABS[0];const subMeta=tabMeta.subs.find(s=>s.id===route.sub)||null;const kid=String(d.cid??'').replace(/\D/g,'');const brandCrest=d.clubTheme?.customCrestDataUrl||d.ccust||(kid?`https://sortitoutsi.b-cdn.net/uploads/team/club_${kid}.png`:'');
const ct=d.clubTheme||DEFAULT_CLUB_THEME;const renderStage=()=>{
if(viewRoute.tab==='inicio'){
return html`<div key="stage-inicio" class="view-stage">
<div class="stagger-1"><${OverviewBento} d=${d} u=${u} scoresObj=${scoresObj} budget=${budget} ageFilter=${ageFilter} setAgeFilter=${setAgeFilter} posFilter=${posFilter} setPosFilter=${setPosFilter} onInspect=${setInspPlayer} goTab=${goTab} goPerfAging=${()=>{setPerfViz('aging');goTab('desempenho','pareto')}} alerts=${alerts}/></div><div class="stagger-2" style=${{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12}}>
${[['formacao','Formação','Profundidade, DNA tático, saídas e empréstimos'],['salarios','Salários','Folha, orçamento e compras'],['desempenho','Desempenho','Pareto, ranking e comparação'],['mercado','Mercado','Meu elenco e base da liga']].map(([id,t,desc])=>html`
<button key=${id} class="elev-0" style=${{padding:'14px 16px',textAlign:'left',display:'flex',flexDirection:'column',gap:4,borderRadius:14}} onClick=${()=>goTab(id)}><span style=${{fontSize:13,fontWeight:800,color:'var(--club-3-ink)',display:'flex',alignItems:'center',gap:7}}><${NavIcon} name=${id} sz=${15}/> ${t}</span><span style=${{fontSize:11.5,color:'var(--tx2)'}}>${desc}</span></button>
`)}
</div><div class="stagger-2"><${HubHomeStatusCard} hubRev=${hubRev} d=${d} goTab=${goTab} onOpenSettings=${()=>setSettingsOpen(true)} onOpenCmd=${()=>setCmdOpen(true)}/></div></div>`;}
if(viewRoute.tab==='formacao'){
return html`<div key=${'stage-form-'+viewRoute.sub} class="view-stage">${viewRoute.sub==='profundidade'&&html`<div class="stagger-1"><${DepthBoard} d=${d} u=${u} scoresObj=${scoresObj} chartPalette=${chartPalette} onInspect=${setInspPlayer} onExploreMarket=${exploreMarketSector}/></div>`}
${viewRoute.sub==='saidas'&&html`<div class="stagger-1"><${MovementSection} d=${d} u=${u} scoresObj=${scoresObj} budget=${budget} onInspect=${setInspPlayer}/></div>`}
${viewRoute.sub==='observados'&&html`<div class="stagger-1" style=${{display:'flex',flexDirection:'column',gap:16}}><${Squad} d=${d} u=${u} k="fut" heads=${d.fheads} rate=${false}/><${Dicas} d=${d} u=${u} alerts=${alerts}/></div>`}
${viewRoute.sub==='desenvolvimento'&&html`<div class="stagger-1"><${DevWorkspace} d=${d} u=${u} hubRev=${hubRev} bumpHub=${bumpHub} focusTarget=${focusTarget?.motor==='dev'?focusTarget:null} onConsumeFocus=${consumeFocus} onOpenSettings=${()=>setSettingsOpen(true)}/></div>`}
</div>`;}
if(viewRoute.tab==='salarios'){
return html`<div key=${'stage-sal-'+viewRoute.sub} class="view-stage">${viewRoute.sub==='visao'&&html`<div class="stagger-1"><${SalariosVisao} d=${d} u=${u} budget=${budget} onInspect=${setInspPlayer} goSub=${s=>goTab('salarios',s)}/></div>`}
${viewRoute.sub==='orcamento'&&html`<div class="stagger-1" style=${{display:'flex',flexDirection:'column',gap:16}}><${Sec} d=${d} u=${u} k="fin"><table class="fin"><tbody>
<tr><td class="l">Orçam. Transf. Atual</td><td><${Money} cls="c tnum" v=${d.vT} cur=${cur} on=${v=>u(x=>{x.vT=v})}/></td><td class="l">Teto Salarial /${perShort}</td><td><${Money} cls="c tnum" v=${d.vS} cur=${cur} on=${v=>u(x=>{x.vS=v})}/></td></tr>
<tr><td class="l">Retenção Dir. <input class="tnum" style=${{width:40,display:'inline',background:'rgba(255,255,255,0.12)',borderRadius:4}} value=${d.pct} onChange=${e=>u(x=>{x.pct=clampPct(num(e.target.value))})}/>%</td><td class="v">${fm(budget.verbaVendasRetida)}</td><td class="l">Câmbio R$ <input class="tnum" style=${{width:46,display:'inline',background:'rgba(255,255,255,0.12)',borderRadius:4}} value=${d.rate} onChange=${e=>u(x=>{x.rate=num(e.target.value)})}/></td><td class="v">R$ ${(budget.caixaTransferenciasProjetado*num(d.rate)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</td></tr>
<tr><td class="l">Gasto Compras</td><td class="v" style=${{background:'rgba(251,113,133,0.18)',color:'#fecdd3'}}>-${fm(budget.buyFeeTotal)}</td><td class="l">Taxas Empréstimos (+)</td><td class="v" style=${{background:'rgba(52,211,153,0.18)',color:'#a7f3d0'}}>+${fm(budget.loanFeeTotal)}</td></tr>
<tr><td class="l">Folha Proj. / Saldo</td><td class=${budget.saldoFolha!=null&&budget.saldoFolha<0?'red':'v'}>${fm(budget.folhaProjetada)}/${perShort} (${budget.saldoFolha!=null?fm(budget.saldoFolha):'—'})</td><td class="l">Caixa Transf. Proj.</td><td class=${budget.caixaTransferenciasProjetado<0?'red':'grn'}>${fm(budget.caixaTransferenciasProjetado)}</td></tr></tbody></table></${Sec}>${typeof WaterfallBridgeSVG==='function'&&html`<${WaterfallBridgeSVG} steps=${budgetBridgeSteps} cur=${cur} title="Ponte do Caixa de Transferências (Reconciliada)" badge=${html`<span class="br-badge fm">[FM v6]</span>`} exportMeta=${{title:'Ponte do Caixa de Transferências',sub:`Projetado: ${fm(budget.caixaTransferenciasProjetado)}`,badge:'[FM v6]'}}/>`}<${SimDivergingBarsSVG} d=${d} budget=${budget} scoresObj=${scoresObj} compact=${true}/></div>`}
${viewRoute.sub==='compras'&&html`<div class="stagger-1"><${Sec} d=${d} u=${u} k="buy" cls="cr"><${Tbl} d=${d} u=${u} k="buy" dlId="imp-names" cols=${[['n','Jogador','cr'],['s','Salário ('+cur+')','cr',1],['c','Compra ('+cur+')','cr',1]]}/></${Sec}></div>`}
</div>`;}
if(viewRoute.tab==='desempenho'){
return html`<div key=${'stage-des-'+viewRoute.sub} class="view-stage">
${viewRoute.sub==='pareto'&&html`<div class="stagger-1"><${PerformanceChartsHub} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} cur=${cur} posFilter=${posFilter} ageFilter=${ageFilter} chartPalette=${chartPalette} onInspect=${setInspPlayer} vizMode=${perfViz} setVizMode=${setPerfViz}/></div>`}
${viewRoute.sub==='ranking'&&html`<div class="stagger-1" style=${{display:'flex',flexDirection:'column',gap:16}}><${RankingView} d=${d} budget=${budget} scoresObj=${scoresObj} onInspect=${setInspPlayer}/><${Dados} d=${d} u=${u} scoresObj=${scoresObj} pctMaps=${pctMaps}/></div>`}
${viewRoute.sub==='comparar'&&html`<div class="stagger-1" style=${{display:'flex',flexDirection:'column',gap:12}}><div class="card elev-1"><div class="card-hd"><h4 class="card-title">Comparador Cruzado (Elenco × Mercado Série A)</h4><button class="btn-primary btn-sm" onClick=${()=>setCmpOpen(true)}>Abrir Comparador</button></div>
<div style=${{fontSize:12.5,color:'var(--tx2)'}}>Compare dois atletas lado a lado (radar hexagonal, eixos compostos v6.0, salário e botão direto <b>+ Compras Planejadas</b>). Disponível com ${act.length} atleta(s) do elenco e ${marketPool.length} do mercado.</div></div>
<div class="br-panel"><div class="br-hd"><h5 class="br-title">Ponte Somente-Leitura (R5 / E3)</h5><span class="br-badge fm">[FM v6]</span><span class="br-badge mb">[MB TOPSIS]</span><span class="br-badge dev">[DEV IOA]</span></div><div class="br-note">${unifiedIndex.filter(x=>x.motor==='mb').length} atleta(s) em [MB TOPSIS] e ${unifiedIndex.filter(x=>x.motor==='dev').length} em [DEV IOA] indexados para leitura cruzada no Dossiê do Atleta e no CommandPortal (Ctrl+K). O código congelado de CompareModal (10-views-market-dados.js) permanece intacto (0 B diff).</div></div></div>`}
</div>`;}
if(viewRoute.tab==='mercado'){
return html`<div key=${'stage-mer-'+viewRoute.sub} class="view-stage">
${viewRoute.sub==='moneyball'
?html`<div class="stagger-1"><${MoneyballWorkspace} d=${d} u=${u} hubRev=${hubRev} bumpHub=${bumpHub} focusTarget=${focusTarget?.motor==='mb'?focusTarget:null} onConsumeFocus=${consumeFocus} onOpenSettings=${()=>setSettingsOpen(true)}/></div>`
:html`<div class="stagger-1"><${Imp} d=${d} u=${u} scoresObj=${scoresObj} posFilter=${posFilter} setPosFilter=${setPosFilter} ageFilter=${ageFilter} setAgeFilter=${setAgeFilter} onImportDiag=${setDiagMsg} onInspect=${setInspPlayer} tableHeight=${520}/></div>`}</div>`;}
return html`<div key="stage-campo" class="view-stage"><${Campo} d=${d} u=${u}/></div>`;
};return html`<${SwCtx.Provider} value=${{sel,setSel}}><datalist id="imp-names">${(d.imp||[]).map((r,i)=>html`<option key=${r.id||i} value=${buildImpOptionLabel(r,impNameCounts)}/>`)}</datalist><div class="os-shell">
<aside class=${'os-sidebar liquid-glass lg-refractive'+(sidebarCollapsed?' collapsed':'')} aria-label="Navegação principal"><div class="os-brand"><div class="os-brand-crest">${brandCrest?html`<img src=${brandCrest} alt="" referrerPolicy="no-referrer" onError=${e=>{e.target.style.display='none'}}/>`:initials(d.myClub||d.club||'FM')}
</div><div class="os-brand-txt"><div class="os-brand-name">${d.myClub||d.club||'Novo clube'}</div><div class="os-brand-season">FM 2024 · ${d.season}</div></div></div><nav class="os-nav">${SUPER_TABS.map(t=>html`
<button key=${t.id} class=${'os-nav-btn'+(route.tab===t.id?' on':'')} title=${t.label} onClick=${()=>goTab(t.id)}><${NavIcon} name=${t.id}/><span class="nav-label">${t.label}</span></button>
`)}
</nav><div class="os-nav-foot"><button class="os-nav-btn" title="Clube & Regras" onClick=${()=>setSettingsOpen(true)}><${NavIcon} name="sliders"/><span class="nav-label">Clube & Regras</span></button><button class="os-nav-btn" title="Guia Estatístico v6.0" onClick=${()=>setDrawerOpen(true)}>
<${NavIcon} name="book"/><span class="nav-label">Guia</span></button><button class="os-nav-btn" title="Recolher ou expandir barra lateral (atalho: [)" onClick=${()=>setSidebarCollapsed(v=>!v)}><${NavIcon} name=${sidebarCollapsed?'expand':'collapse'}/><span class="nav-label">${sidebarCollapsed?'Expandir':'Recolher'}</span></button></div></aside><main class="os-content"><header class="os-topbar liquid-glass-pill lg-refractive"><div class="os-topbar-title"><h1>${tabMeta.label}</h1>${subMeta&&html`<span class="os-topbar-crumb">· ${subMeta.label}</span>`}
</div><div class="os-topbar-actions"><div class="club-badge-wrap"><button class="club-badge-btn" title="Identidade & Cores do Clube (60-30-10)" onClick=${()=>setThemeOpen(v=>!v)}><span class="club-dots"><span class="club-dot" style=${{background:ct.c1}}></span><span class="club-dot" style=${{background:ct.c2}}></span><span class="club-dot" style=${{background:ct.c3}}></span></span><span class="os-hide-sm trunc" style=${{maxWidth:135}}>${d.myClub||d.club||'Clube'}</span></button>
</div><button class="btn-ghost btn-sm os-hide-sm" title="Busca rápida (Ctrl+K)" onClick=${()=>setCmdOpen(true)}><span class="kbd-pill">Ctrl+K</span></button><button class="btn-secondary btn-sm os-hide-sm" onClick=${expJson} title="Exportar save em JSON">Exportar</button><button class="btn-primary btn-sm" onClick=${()=>goTab('mercado','importar')}>Importar FM</button><button class="btn-ghost btn-sm" title="Clube & Regras" onClick=${()=>setSettingsOpen(true)}><${NavIcon} name="sliders" sz=${16}/></button>
<button class="btn-ghost btn-sm" title="Guia v6.0" onClick=${()=>setDrawerOpen(true)}><${NavIcon} name="book" sz=${16}/></button></div></header>${tabMeta.subs.length>0&&html`<div class="os-subtabs" role="tablist" aria-label=${tabMeta.label}>${tabMeta.subs.map(s=>html`
<button key=${s.id} role="tab" aria-selected=${route.sub===s.id} class=${'os-subtab'+(route.sub===s.id?' on':'')} onClick=${()=>goTab(tabMeta.id,s.id)}>${s.label}</button>
`)}
</div>`}
${storageWarn&&html`<div class="toast-banner" style=${{background:'rgba(251,113,133,0.14)',borderColor:'rgba(251,113,133,0.5)',color:'#fecdd3'}}><span><b>Alerta de Armazenamento:</b> ${storageWarn}</span><button class="btn-ghost btn-sm" onClick=${()=>setStorageWarn('')}>×</button></div>`}
${diagMsg&&html`<div class="toast-banner"><span><b>Diagnóstico Pós-Importação:</b> ${diagMsg}</span><button class="btn-ghost btn-sm" onClick=${()=>setDiagMsg('')}>×</button></div>`}
<div class=${'route-stage'+(routePhase==='exiting'?' is-exiting':routePhase==='entering'?' is-entering':'')}>${renderStage()}
</div></main></div><nav class="os-dock liquid-glass" aria-label="Navegação móvel">${SUPER_TABS.map(t=>html`
<button key=${t.id} class=${'os-dock-btn'+(route.tab===t.id?' on':'')} onClick=${()=>goTab(t.id)}><${NavIcon} name=${t.id} sz=${18}/><span>${t.short}</span></button>
`)}
</nav>
${sel&&route.tab!=='campo'&&html`<div class="hint">${sel.imp!=null?'Colocar '+(d.imp?.[sel.imp]?.n||'')+': clique no botão de troca do espaço desejado em Formação.':'Trocar '+(d[sel.k]?.[sel.ri]?.s[sel.si]?.n||'(vazio)')+': clique no botão de troca de outro jogador.'}</div>`}
<${ClubThemePopover} open=${themeOpen} d=${d} u=${u} onClose=${()=>setThemeOpen(false)}/>
<${ClubSettingsDrawer} open=${settingsOpen} d=${d} u=${u} plans=${plans} setPlans=${setPlans} setCid=${setCid} newPlan=${newPlan} expJson=${expJson} impJson=${impJson} onHubChange=${bumpHub} onClose=${()=>setSettingsOpen(false)}/><${MethodologyDrawer} open=${drawerOpen} d=${d} u=${u} scoresObj=${scoresObj} onClose=${()=>setDrawerOpen(false)}/><${CompareModal} open=${cmpOpen} d=${d} u=${u} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} pctMaps=${pctMaps} onClose=${()=>setCmpOpen(false)}/><${PlayerModal} p=${inspPlayer} det=${inspPlayer?getDet(scoresObj,inspPlayer):null} d=${d} u=${u} pctMaps=${pctMaps} chartPalette=${chartPalette} scoresObj=${scoresObj} hubData=${hubDataFull} goTab=${goTab} onClose=${()=>setInspPlayer(null)}/>
<${CommandPalette} open=${cmdOpen} onClose=${()=>setCmdOpen(false)} d=${d} scoresObj=${scoresObj} goTab=${goTab} onInspect=${setInspPlayer} onOpenSettings=${()=>setSettingsOpen(true)} onOpenGuide=${()=>setDrawerOpen(true)} onAutoFill=${()=>u(x=>{x.form=autoFillFormDepth(x,scoresObj).form})} toggleSidebar=${()=>setSidebarCollapsed(v=>!v)} onExport=${expJson} unifiedIndex=${unifiedIndex} onSelectExternal=${it=>{if(it.motor==='mb'){setFocusTarget({motor:'mb',id:String(it.id||''),sheetName:it.sheetName||'',name:it.name||'',ts:Date.now()});goTab('mercado','moneyball');}else if(it.motor==='dev'){setFocusTarget({motor:'dev',id:String(it.id||''),sheetName:it.sheetName||'',name:it.name||'',ts:Date.now()});goTab('formacao','desenvolvimento');}else if(it.rawRef)setInspPlayer(it.rawRef);}}/><${ChartTooltipPortal}/></${SwCtx.Provider}>`;}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);