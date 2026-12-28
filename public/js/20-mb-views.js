/* Interface completa Moneyball V4.9 ([MB TOPSIS]) — 9 sub-abas canônicas (.ai-docs/10) — R3 / E1
 * Zero dados fictícios · SheetJS lazy sob demanda · zero window.alert/window.confirm · zero Chart.js.
 */
const MB_SUBTABS=Object.freeze([
{id:'ranking',num:'1',label:'Visão Geral / Ranking'},
{id:'pilares',num:'2',label:'Pilares & Pesos por Perfil / Posição'},
{id:'pareto',num:'3',label:'Fronteira de Pareto Trifecta / Elite'},
{id:'comparador',num:'4',label:'Comparador 1v1 Dossiê'},
{id:'shortlist',num:'5',label:'Shortlist de Posição (máx. 5)'},
{id:'precontrato',num:'6',label:'Pré-Contrato (< 6m vs. data do save)'},
{id:'financeiro',num:'7',label:'Projeção Financeira / Salário'},
{id:'auditoria',num:'8',label:'Auditoria de Dados / Outliers'},
{id:'config',num:'9',label:'Configurações / Pesos'}
]);

const MB_BUCKET_LABELS=Object.freeze({
expired:'Vencido',
le6m:'Pré-contrato (≤ 6m)',
m6_12:'6–12 meses',
m12_24:'12–24 meses',
gt24m:'> 24 meses',
nodate:'Sem data'
});

function mbScoreColor(sc){
if(sc===null||sc===undefined||!Number.isFinite(sc))return'#64748b';
if(sc>=75)return'#34d399';
if(sc>=58)return'#38bdf8';
if(sc>=42)return'#fbbf24';
return'#fb7185';
}

function mbFormatMoneySafe(annualVal,sourceCur,targetCur,targetPer,manualRate){
if(annualVal===null||annualVal===undefined||!Number.isFinite(annualVal))return'—';
const sc=sourceCur||targetCur||'€';
const tc=targetCur||sc;
const conv=SharedFinanceCodec.convertCurrency(annualVal,sc,tc,manualRate);
if(conv.valid){
const perVal=SharedFinanceCodec.fromAnnual(conv.value,targetPer);
return SharedFinanceCodec.formatCompact(perVal,{cur:tc,period:targetPer});
}
const origVal=SharedFinanceCodec.fromAnnual(annualVal,targetPer);
return SharedFinanceCodec.formatCompact(origVal,{cur:sc,period:targetPer})+' *';
}

function MBDossierModal({player,sheetResult,cur,targetPer,manualRate,inShortlist,shortlistFull,onToggleShortlist,onSetCompare,onAddBuy,onClose}){
if(!player||!sheetResult)return null;
const pillars=sheetResult.pillars||[];
const winsorHits=(sheetResult.winsorLog||[]).filter(w=>w.id!=null?String(w.id)===String(player.id):w.name===player.name);
const wageTxt=mbFormatMoneySafe(player.salAnnual,player.sourceCur,cur,targetPer,manualRate);
const valTxt=player.valMid!==null
?(()=>{
const c=SharedFinanceCodec.convertCurrency(player.valMid,player.valCurrency||player.sourceCur||cur,cur,manualRate);
return c.valid?SharedFinanceCodec.formatCompact(c.value,{cur}):SharedFinanceCodec.formatCompact(player.valMid,{cur:player.valCurrency||player.sourceCur||cur})+' *';
})()
:'—';

return html`<div class="mb-modal-bg" onClick=${onClose} role="dialog" aria-modal="true" aria-label=${`Dossiê de ${player.name}`}>
 <div class="mb-modal" onClick=${e=>e.stopPropagation()}>
  <div class="mb-modal-hd">
   <div style=${{display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
    <span class="mb-kicker">[MB TOPSIS] · Dossiê · ${sheetResult.sheetName}</span>
    <h3 style=${{margin:0,fontSize:19,fontWeight:800,color:'#f8fafc'}}>${player.name}</h3>
    <div style=${{fontSize:12,color:'#94a3b8'}}>
     ${player.club||'Sem clube'} · ${player.pos||'—'} · ${player.age??'—'} anos · ${player.nat||'—'} · ${player.mins} min
    </div>
   </div>
   <button class="btn-ghost btn-sm" onClick=${onClose} aria-label="Fechar dossiê"><${Icon} name="close" sz=${15}/></button>
  </div>

  <div class="mb-kpi-grid">
   <div class="mb-kpi"><span class="mb-kpi-lbl">Rank / Score</span><span class="mb-kpi-val" style=${{color:mbScoreColor(player.score)}}>#${player.rank} · ${mbFmtVal(player.score,1)}</span><span class="mb-kpi-sub">${sheetResult.method==='euclidean'?'Euclidiana':'TOPSIS'} (P${player.scorePct??'—'})</span></div>
   <div class="mb-kpi"><span class="mb-kpi-lbl">TOPSIS / Euc.</span><span class="mb-kpi-val" style=${{fontSize:15}}>${mbFmtVal(player.topsisScore,1)} / ${mbFmtVal(player.euclideanScore,1)}</span><span class="mb-kpi-sub">Cobertura: ${player.coveragePct}%</span></div>
   <div class="mb-kpi"><span class="mb-kpi-lbl">Salário Proj.</span><span class="mb-kpi-val" style=${{fontSize:15}}>${wageTxt}</span><span class="mb-kpi-sub">Expira: ${player.expIso||player.expRaw||'Sem data'}</span></div>
   <div class="mb-kpi"><span class="mb-kpi-lbl">Valor Est.</span><span class="mb-kpi-val" style=${{fontSize:15}}>${valTxt}</span><span class="mb-kpi-sub">${player.ga!==null?`G+A: ${player.ga}`:'G+A: —'}</span></div>
  </div>

  <div class="mb-grid-2">
   <${MBPillarBarSVG} pillars=${pillars} playerA=${player} title="Scores por Pilar (0–100)"/>
   <${MBMultiRadarSVG} pillars=${pillars} players=${[player]} smallSample=${sheetResult.smallSample} title="Percentis na Aba"/>
  </div>

  ${winsorHits.length>0&&html`<div class="mb-msg warn">
   <${Icon} name="alert" sz=${14}/>
   <div><b>Outliers winsorizados (±3σ):</b> ${winsorHits.map(w=>`${w.col} (${mbFmtVal(w.raw,2)} → ${mbFmtVal(w.capped,2)}, ${w.bound})`).join(' · ')}</div>
  </div>`}
  ${player.lowSample&&html`<div class="mb-msg warn"><${Icon} name="info" sz=${14}/><div>Amostra reduzida: apenas <b>${player.mins} min</b> (abaixo do mínimo configurado).</div></div>`}

  <div class="mb-controls" style=${{justifyContent:'flex-end'}}>
   <button class="btn-secondary btn-sm" onClick=${()=>{onSetCompare('A',player.id);onClose();}}>Comparar como A</button>
   <button class="btn-secondary btn-sm" onClick=${()=>{onSetCompare('B',player.id);onClose();}}>Comparar como B</button>
   <button class=${'btn-sm '+(inShortlist?'btn-ghost':'btn-secondary')} disabled=${!inShortlist&&shortlistFull} onClick=${()=>onToggleShortlist(player.id)}>
    ${inShortlist?'Remover Shortlist':shortlistFull?'Shortlist cheia (5/5)':'+ Shortlist'}
   </button>
   <button class="btn-primary btn-sm" onClick=${()=>{onAddBuy(player);onClose();}}>+ Compras Planejadas</button>
  </div>
 </div>
</div>`;
}

function MoneyballWorkspace({d,u,hubRev=0,bumpHub,focusTarget=null,onConsumeFocus=null,onOpenSettings}){
const[subTab,setSubTab]=useState('ranking');
const[datasetsMeta,setDatasetsMeta]=useState([]);
const[activeDsId,setActiveDsId]=useState('');
const[dataset,setDataset]=useState(null);
const[activeSheet,setActiveSheet]=useState('');
const[cfg,setCfg]=useState(()=>({...MBEngine.DEFAULT_CONFIG}));
const[profileOverrides,setProfileOverrides]=useState({});
const[shortlistBySheet,setShortlistBySheet]=useState({});
const[loading,setLoading]=useState(true);
const[importing,setImporting]=useState(false);
const[msg,setMsg]=useState(null);
const[dossierPlayerId,setDossierPlayerId]=useState(null);

/* Filtros e ordenação */
const[search,setSearch]=useState('');
const[onlyLowHide,setOnlyLowHide]=useState(false);
const[onlyTrifecta,setOnlyTrifecta]=useState(false);
const[onlyElite,setOnlyElite]=useState(false);
const[onlyPre,setOnlyPre]=useState(false);
const[ageMax,setAgeMax]=useState('');
const[sortKey,setSortKey]=useState('score');
const[sortDir,setSortDir]=useState('desc');
const[pageSize,setPageSize]=useState(25);
const[page,setPage]=useState(1);

/* Comparador 1v1 */
const[cmpAId,setCmpAId]=useState('');
const[cmpBId,setCmpBId]=useState('');
const[cmpQueryA,setCmpQueryA]=useState('');
const[cmpQueryB,setCmpQueryB]=useState('');

/* Pré-contrato & Financeiro */
const[bucketFilter,setBucketFilter]=useState('all');
const[finMetric,setFinMetric]=useState('salAnnual');

/* Rename / delete dataset inline confirmation */
const[renameDraft,setRenameDraft]=useState('');
const[deleteArmId,setDeleteArmId]=useState('');

const cur=d?.cur||'€';
const targetPer=SharedFinanceCodec.periodFromSalMult(d?.salMult||12);
const myClubName=d?.myClub||d?.club||'';

/* Carregar lista de bases Moneyball do HubDB */
const refreshDatasets=async(preferredId='')=>{
setLoading(true);
try{
const metas=await MBEngine.loadDatasetsMeta();
setDatasetsMeta(metas);
const targetId=preferredId&&metas.some(m=>m.id===preferredId)?preferredId:(metas[0]?.id||'');
setActiveDsId(targetId);
if(!targetId){
setDataset(null);
setActiveSheet('');
setProfileOverrides({});
setShortlistBySheet({});
}
}catch(err){
setMsg({kind:'bad',text:'Falha ao ler bases Moneyball no HubDB: '+(err?.message||err)});
}finally{setLoading(false);}
};

useEffect(()=>{refreshDatasets(activeDsId);},[hubRev]);

/* Carregar dataset ativo + configs/perfis/shortlist persistidos no HubDB */
useEffect(()=>{
if(!activeDsId){setDataset(null);return;}
let cancelled=false;
(async()=>{
try{
const[ds,ov,sl,savedCfg,dsRec]=await Promise.all([
MBEngine.loadDataset(activeDsId),
MBEngine.loadProfileOverrides(activeDsId),
MBEngine.loadShortlist(activeDsId),
MBEngine.loadConfig(activeDsId),
typeof HubDB==='object'&&HubDB?HubDB.get('mb_raw_datasets',activeDsId):Promise.resolve(null)
]);
if(cancelled)return;
setDataset(ds);
const sNames=ds?.sheetNames||[];
setActiveSheet(prev=>sNames.includes(prev)?prev:(sNames[0]||''));
setProfileOverrides(ov||{});
setShortlistBySheet(sl||{});
const baseCur=ds?.detectedCurrency||'';
setCfg({...MBEngine.DEFAULT_CONFIG,sourceCur:baseCur,sourcePeriod:ds?.detectedPeriod||'monthly',...(savedCfg||{})});
setRenameDraft(dsRec?.label||ds?.sourceFile||'');
setPage(1);
setCmpAId('');
setCmpBId('');
}catch(err){
if(!cancelled)setMsg({kind:'bad',text:'Erro ao carregar base selecionada: '+(err?.message||err)});
}
})();
return()=>{cancelled=true;};
},[activeDsId]);

/* Persistir config/perfis/shortlist no HubDB (NUNCA em localStorage) */
const updateCfg=patch=>{
setCfg(prev=>{
const next={...prev,...patch};
if(activeDsId)MBEngine.saveConfig(activeDsId,next).catch(()=>{});
return next;
});
};

const updateSheetProfile=(sheetName,pillars)=>{
setProfileOverrides(prev=>{
const next={...prev,[sheetName]:pillars};
if(activeDsId)MBEngine.saveProfileOverrides(activeDsId,next).catch(()=>{});
return next;
});
};

const resetSheetProfile=sheetName=>{
setProfileOverrides(prev=>{
const next={...prev};
delete next[sheetName];
if(activeDsId)MBEngine.saveProfileOverrides(activeDsId,next).catch(()=>{});
return next;
});
};

const currentShortlist=useMemo(()=>shortlistBySheet[activeSheet]||[],[shortlistBySheet,activeSheet]);

const toggleShortlist=id=>{
const sid=String(id);
setShortlistBySheet(prev=>{
const curList=prev[activeSheet]||[];
let nextList;
if(curList.includes(sid)){
nextList=curList.filter(x=>x!==sid);
}else{
if(curList.length>=5){
setMsg({kind:'warn',text:'Shortlist limitada a no máximo 5 atletas por posição/aba.'});
return prev;
}
nextList=[...curList,sid];
}
const next={...prev,[activeSheet]:nextList};
if(activeDsId)MBEngine.saveShortlist(activeDsId,next).catch(()=>{});
return next;
});
};

/* Importação lazy de .xlsx/.xlsm/.csv/.tsv */
const handleImportFile=async e=>{
const file=e.target.files?.[0];
e.target.value='';
if(!file)return;
setImporting(true);
setMsg({kind:'info',text:`Lendo "${file.name}"${/\.(xlsx|xlsm|xls|ods)$/i.test(file.name)?' (carregando SheetJS sob demanda…)':' (parser offline nativo)…'}`});
try{
const parsed=await SheetJSLoader.readWorkbook(file);
const ds=MBEngine.ingestWorkbook(parsed);
if(!ds.sheetNames.length){
setMsg({kind:'bad',text:'Nenhuma aba válida com jogadores ou equipes foi encontrada neste arquivo.'});
return;
}
await MBEngine.saveDatasetToHub(ds);
setMsg({kind:'ok',text:`Base "${ds.sourceFile}" importada no HubDB (${ds.sheetNames.length} aba(s), ${ds.totalRows} registros). Zero impacto em pe_plans_fm24.`});
await refreshDatasets(ds.id);
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao importar planilha Moneyball.'});
}finally{setImporting(false);}
};

/* Ação explícita e opcional para Compras Planejadas — ZERO invenção de fee */
const handleAddBuy=player=>{
if(!u||!player)return;
const conv=SharedFinanceCodec.convertCurrency(player.salAnnual,player.sourceCur||cur,cur,cfg.manualRate);
const salVal=conv.valid?Math.round(SharedFinanceCodec.fromAnnual(conv.value,targetPer)):'';
const salLabel=salVal!==''?String(salVal):'';
const alreadyInBuy=Array.isArray(d?.buy)&&d.buy.some(r=>(r.id&&String(r.id)===String(player.id))||(r.n&&nz(r.n)===nz(player.name)));
if(alreadyInBuy){
setMsg({kind:'warn',text:`"${player.name}" já está na lista de Compras Planejadas.`});
return;
}
u(x=>{
if(!Array.isArray(x.buy))x.buy=[];
const exists=x.buy.some(r=>(r.id&&String(r.id)===String(player.id))||(r.n&&nz(r.n)===nz(player.name)));
if(exists)return;
const emptyIdx=x.buy.findIndex(r=>!String(r.n||'').trim());
const entry={n:player.name,id:player.idSource==='fm'?player.id:'',s:salLabel,c:''};
if(emptyIdx>=0)x.buy[emptyIdx]=entry;
else x.buy.push(entry);
});
setMsg({kind:'ok',text:`"${player.name}" adicionado a Compras Planejadas (salário ${salLabel?SharedFinanceCodec.format(Number(salLabel),{cur,period:targetPer}):'a preencher'}, taxa de compra deixada em branco para você definir).`});
};

/* Cálculos derivados da aba ativa */
const sheetRaw=dataset?.sheets?.[activeSheet]||null;
const sheetResult=useMemo(()=>{
if(!sheetRaw)return null;
return MBEngine.computeScoresForSheet(sheetRaw,cfg,profileOverrides[activeSheet]||null);
},[sheetRaw,cfg.method,cfg.winsorEnabled,cfg.winsorZ,cfg.minMins,cfg.sourceCur,cfg.sourcePeriod,profileOverrides,activeSheet]);

const pareto=useMemo(()=>{
if(!sheetResult)return null;
return MBEngine.computeParetoAnalysis(sheetResult.rows,cfg,myClubName);
},[sheetResult,cfg.paretoX,cfg.cutMode,cfg.manualPct,cfg.elitePct,cfg.trifectaMaxAge,cfg.excludeMyClub,myClubName]);

const paretoById=useMemo(()=>{
const m=new Map();
(pareto?.points||[]).forEach(p=>m.set(String(p.id),p));
return m;
},[pareto]);

const contracts=useMemo(()=>{
if(!sheetResult)return null;
return MBEngine.classifyContracts(sheetResult.rows,cfg.saveDate);
},[sheetResult,cfg.saveDate]);

const contractById=useMemo(()=>{
const m=new Map();
(contracts?.rows||[]).forEach(r=>m.set(String(r.id),r));
return m;
},[contracts]);

const sourceCurActive=cfg.sourceCur||dataset?.detectedCurrency||cur;
const currencyMismatch=sourceCurActive&&cur&&sourceCurActive!==cur;
const hasValidFx=currencyMismatch?Number(cfg.manualRate)>0:true;

const fmtXVal=v=>{
if(cfg.paretoX==='age')return`${mbFmtVal(v,0)}a`;
const c=SharedFinanceCodec.convertCurrency(v,sourceCurActive,cur,cfg.manualRate);
const useCur=c.valid?cur:sourceCurActive;
const useVal=c.valid?c.value:v;
if(cfg.paretoX==='salAnnual')return SharedFinanceCodec.formatCompact(SharedFinanceCodec.fromAnnual(useVal,targetPer),{cur:useCur});
return SharedFinanceCodec.formatCompact(useVal,{cur:useCur});
};
const paretoXLabel=cfg.paretoX==='valMid'?'Valor Estimado':cfg.paretoX==='age'?'Idade':cfg.paretoX==='costPerGA'?'Custo Anual / G+A':`Salário (${SharedFinanceCodec.periodLabel(targetPer,'slash')})`;

/* Tabela filtrada, ordenada e paginada */
const filteredRows=useMemo(()=>{
if(!sheetResult)return[];
const q=MBEngine.normKey(search);
const maxAgeNum=ageMax!==''?Number(ageMax):null;
const list=sheetResult.rows.filter(r=>{
if(q&&!MBEngine.normKey(r.name+' '+r.club+' '+r.pos+' '+r.nat).includes(q))return false;
if(onlyLowHide&&r.lowSample)return false;
if(maxAgeNum!==null&&Number.isFinite(maxAgeNum)&&r.age!==null&&r.age>maxAgeNum)return false;
const pMeta=paretoById.get(String(r.id));
if(onlyTrifecta&&!pMeta?.isTrifecta)return false;
if(onlyElite&&!pMeta?.isElite)return false;
const cMeta=contractById.get(String(r.id));
if(onlyPre&&!(cMeta?.contractBucket==='le6m'||cMeta?.contractBucket==='expired'))return false;
return true;
});
const mul=sortDir==='asc'?1:-1;
list.sort((a,b)=>{
const valOf=x=>{
if(sortKey==='name')return x.name||'';
if(sortKey==='club')return x.club||'';
if(sortKey==='age')return x.age??-1;
if(sortKey==='mins')return x.mins??-1;
if(sortKey==='salAnnual')return x.salAnnual??-1;
if(sortKey==='valMid')return x.valMid??-1;
if(sortKey==='ga')return x.ga??-1;
if(sortKey==='topsisScore')return x.topsisScore??-1;
if(sortKey==='euclideanScore')return x.euclideanScore??-1;
return x.score??-1;
};
const va=valOf(a),vb=valOf(b);
if(typeof va==='string'||typeof vb==='string')return String(va).localeCompare(String(vb))*mul;
return(va-vb)*mul;
});
return list;
},[sheetResult,search,onlyLowHide,onlyTrifecta,onlyElite,onlyPre,ageMax,sortKey,sortDir,paretoById,contractById]);

const totalPages=Math.max(1,Math.ceil(filteredRows.length/pageSize));
const safePage=Math.min(page,totalPages);
const pagedRows=filteredRows.slice((safePage-1)*pageSize,safePage*pageSize);

const toggleSort=key=>{
if(sortKey===key)setSortDir(v=>v==='desc'?'asc':'desc');
else{setSortKey(key);setSortDir(key==='name'||key==='club'?'asc':'desc');}
};

/* Jogadores selecionados para Comparador / Shortlist / Dossiê */
const rowById=useMemo(()=>{
const m=new Map();
(sheetResult?.rows||[]).forEach(r=>m.set(String(r.id),r));
return m;
},[sheetResult]);

const cmpA=rowById.get(String(cmpAId))||sheetResult?.rows?.[0]||null;
const cmpB=rowById.get(String(cmpBId))||sheetResult?.rows?.[1]||null;
const shortlistPlayers=currentShortlist.map(id=>rowById.get(String(id))).filter(Boolean);
const dossierPlayer=dossierPlayerId?rowById.get(String(dossierPlayerId)):null;

/* Consome foco vindo do CommandPortal (Ctrl+K) sem loop */
useEffect(()=>{
if(!focusTarget||focusTarget.motor!=='mb'||!dataset)return;
const targetSheet=focusTarget.sheetName&&dataset.sheetNames?.includes(focusTarget.sheetName)?focusTarget.sheetName:'';
if(targetSheet&&activeSheet!==targetSheet){
setActiveSheet(targetSheet);
setSubTab('ranking');
return;
}
if(!sheetResult?.rows?.length)return;
const tid=String(focusTarget.id||'');
const tName=MBEngine.normKey(focusTarget.name||'');
const hit=sheetResult.rows.find(r=>tid&&String(r.id)===tid)||sheetResult.rows.find(r=>tName&&MBEngine.normKey(r.name)===tName);
setSubTab('ranking');
if(hit){
setDossierPlayerId(String(hit.id));
setMsg({kind:'info',text:`Foco via CommandPortal: ${hit.name} (${activeSheet}).`});
}
if(typeof onConsumeFocus==='function')onConsumeFocus();
},[focusTarget,dataset,activeSheet,sheetResult]);

/* Exportação OOXML .xlsx 100% offline (zero SheetJS / zero CDN) */
const handleExportXlsx=()=>{
if(typeof FluScoutOfflineXlsx!=='object'||!FluScoutOfflineXlsx){
setMsg({kind:'bad',text:'Exportador offline .xlsx indisponível neste carregamento.'});
return;
}
if(!sheetResult){
setMsg({kind:'warn',text:'Nenhuma aba Moneyball carregada para exportar.'});
return;
}
const sheets=[{
name:`Ranking ${activeSheet||'MB'}`,
headers:['#','ID','Atleta','Clube','Posição','Nac','Idade','Min','Score','TOPSIS','Euclidiana',`Salário Anual (${sourceCurActive||'origem'})`,'Valor Médio','G+A','Trifecta','Elite','Fronteira','Bucket Contrato','Cobertura %'],
numStyles:[3,0,0,0,0,0,3,3,2,2,2,3,3,2,0,0,0,0,2],
rows:filteredRows.map(r=>{
const pm=paretoById.get(String(r.id));
const cm=contractById.get(String(r.id));
return[
r.rank,r.id,r.name,r.club||'',r.pos||'',r.nat||'',r.age,r.mins,
r.score,r.topsisScore,r.euclideanScore,r.salAnnual,r.valMid,r.ga,
pm?.isTrifecta?'Sim':'Não',pm?.isElite?'Sim':'Não',pm?.isFrontier?'Sim':'Não',
cm?.contractBucket||'',r.coveragePct
];
})
}];
if(shortlistPlayers.length>0){
sheets.push({
name:'Shortlist',
headers:['ID','Atleta','Clube','Posição','Idade','Min','Score','Salário Anual','Valor Médio'],
numStyles:[0,0,0,0,3,3,2,3,3],
rows:shortlistPlayers.map(r=>[r.id,r.name,r.club||'',r.pos||'',r.age,r.mins,r.score,r.salAnnual,r.valMid])
});
}
const preRows=(contracts?.rows||[]).filter(r=>r.contractBucket==='le6m'||r.contractBucket==='expired');
if(preRows.length>0){
sheets.push({
name:'Pré-Contrato',
headers:['ID','Atleta','Clube','Posição','Idade','Expira','Bucket','Score','Salário Anual'],
numStyles:[0,0,0,0,3,0,0,2,3],
rows:preRows.map(r=>[r.id,r.name,r.club||'',r.pos||'',r.age,r.expStr||r.contractEnd||'',r.contractBucket,r.score,r.salAnnual])
});
}
sheets.push({
name:'Resumo & Auditoria',
headers:['Campo','Valor'],
rows:[
['Motor','[MB TOPSIS] · FLU SCOUT 7.5.1'],
['Base Ativa',activeMeta?.label||dataset?.sourceFile||''],
['Aba Ativa',activeSheet],
['Método',cfg.method==='euclidean'?'Euclidiana':'TOPSIS'],
['Winsorização',cfg.winsorEnabled?`Ativa (±${cfg.winsorZ}σ)`:'Desativada'],
['Moeda Origem',sourceCurActive||'—'],
['Moeda Painel',cur],
['Registros Totais (aba)',sheetResult.stats.count],
['Registros Filtrados',filteredRows.length],
['Score Médio',sheetResult.stats.meanScore],
['Score Mediana',sheetResult.stats.medianScore],
['Top Score',sheetResult.stats.topScore],
['Trifecta',pareto?.counts.trifecta??0],
['Elite',pareto?.counts.elite??0],
['Exportado em',new Date().toLocaleString('pt-BR')]
]
});
const res=FluScoutOfflineXlsx.exportWorkbook({
filename:`flu-scout-moneyball-${activeSheet||'ranking'}-${new Date().toISOString().slice(0,10)}.xlsx`,
sheets
});
if(res.ok){
setMsg({kind:'ok',text:`Exportado "${res.filename}" (${res.sheetCount} aba(s), ${res.rowCount} linha(s), ${(res.byteLength/1024).toFixed(1)} KB · offline sem SheetJS).`});
}else{
setMsg({kind:'bad',text:'Falha ao exportar .xlsx: '+(res.error||'erro desconhecido')});
}
};

const setCompareSlot=(slot,id)=>{
if(slot==='A')setCmpAId(String(id));
else setCmpBId(String(id));
setSubTab('comparador');
};

const handleRename=async()=>{
if(!activeDsId||!renameDraft.trim())return;
await MBEngine.renameDataset(activeDsId,renameDraft.trim());
setMsg({kind:'ok',text:`Base renomeada para "${renameDraft.trim()}".`});
await refreshDatasets(activeDsId);
if(bumpHub)bumpHub();
};

const handleDeleteDs=async id=>{
if(deleteArmId!==id){setDeleteArmId(id);return;}
setDeleteArmId('');
await MBEngine.deleteDataset(id);
setMsg({kind:'info',text:'Base Moneyball e caches derivados removidos do HubDB. Seu planejamento FM24 está intacto.'});
await refreshDatasets('');
if(bumpHub)bumpHub();
};

const activeMeta=datasetsMeta.find(m=>m.id===activeDsId);

/* Renderização da barra superior do Moneyball */
const renderTopbar=()=>html`<div class="mb-topbar">
 <div class="mb-topbar-row">
  <div class="mb-brand">
   <span class="mb-kicker"><${Icon} name="chart" sz=${13}/> FLU SCOUT 7.5.1 · [MB TOPSIS] · Moneyball V4.9</span>
   <h2 class="mb-title">
    <span>Scouting Multicritério & Fronteira de Pareto</span>
    <span class="mb-pill ok">${cfg.method==='euclidean'?'Euclidiana':'TOPSIS'}</span>
    ${cfg.winsorEnabled&&html`<span class="mb-pill info">Winsor ±${cfg.winsorZ}σ</span>`}
   </h2>
  </div>
  <div class="mb-controls">
   <label class="mb-file-lbl">
    <span class="btn-primary btn-sm"><${Icon} name="upload" sz=${13}/> ${importing?'Importando…':'Importar .xlsx / .xlsm / .csv'}</span>
    <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt" disabled=${importing} onChange=${handleImportFile} aria-label="Importar planilha Moneyball V4.9"/>
   </label>
   ${datasetsMeta.length>0&&html`<select class="mb-select" value=${activeDsId} onChange=${e=>setActiveDsId(e.target.value)} aria-label="Selecionar base Moneyball">
    ${datasetsMeta.map(m=>html`<option key=${m.id} value=${m.id}>${m.label||m.sourceFile} (${m.meta?.totalRows??0})</option>`)}
   </select>`}
   ${dataset&&sheetResult&&html`<button class="btn-secondary btn-sm" onClick=${handleExportXlsx} title="Exportar Ranking, Shortlist, Pré-Contrato e Resumo em .xlsx offline"><${Icon} name="download" sz=${13}/> Exportar .xlsx</button>`}
   <button class="btn-ghost btn-sm" onClick=${onOpenSettings} title="Backup e stores do Hub"><${Icon} name="sliders" sz=${13}/> HubDB</button>
  </div>
 </div>

 <div class="mb-sync-row">
  <span class="mb-pill">${myClubName?`Clube (somente leitura): ${myClubName}`:'Clube não definido'}</span>
  <span class="mb-pill">${cur} · ${SharedFinanceCodec.periodLabel(targetPer,'long')}</span>
  <span class="mb-pill">${SheetJSLoader.isLoaded()?'SheetJS carregado sob demanda':'SheetJS: não baixado (lazy)'}</span>
  ${activeMeta&&html`<span class="mb-pill">${activeMeta.meta?.sheetCount??0} ${(activeMeta.meta?.sheetCount??0)===1?'aba':'abas'} · ${activeMeta.meta?.totalRows??0} linhas</span>`}
  ${currencyMismatch&&!hasValidFx&&html`<span class="mb-pill warn">Moeda fonte (${sourceCurActive}) ≠ ${cur}: informe câmbio em Configurações</span>`}
 </div>

 ${dataset&&html`<div class="mb-strip" role="tablist" aria-label="Abas da planilha Moneyball V4.9">
  ${dataset.sheetNames.map(sName=>html`
   <button key=${sName} role="tab" aria-selected=${activeSheet===sName} class=${'mb-chip-tab'+(activeSheet===sName?' on':'')} onClick=${()=>{setActiveSheet(sName);setPage(1);setBucketFilter('all');}}>
    <span>${sName}</span>
    <span class="mb-chip-cnt">${dataset.sheets[sName]?.rows?.length??0}</span>
   </button>
  `)}
 </div>`}

 <div class="mb-strip" role="tablist" aria-label="Sub-abas Moneyball V4.9">
  ${MB_SUBTABS.map(st=>html`
   <button key=${st.id} role="tab" aria-selected=${subTab===st.id} class=${'mb-chip-tab sub'+(subTab===st.id?' on':'')} onClick=${()=>setSubTab(st.id)}>
    <span class="mb-chip-cnt">${st.num}</span>
    <span>${st.label}</span>
   </button>
  `)}
 </div>
</div>`;

/* Empty state honesto (zero dados fictícios) */
if(!loading&&!dataset){
return html`<div class="mb-shell">
 ${renderTopbar()}
 ${msg&&html`<div class=${'mb-msg '+msg.kind}><${Icon} name=${msg.kind==='ok'?'check':msg.kind==='bad'?'alert':'info'} sz=${14}/><div>${msg.text}</div></div>`}
 <section class="mb-empty" aria-label="Moneyball V4.9 sem base importada">
  <span class="mb-kicker"><${Icon} name="shield" sz=${13}/> Estado Vazio Honesto · Zero Dados Fictícios</span>
  <h3>Nenhuma base Moneyball V4.9 importada no HubDB</h3>
  <p>Importe sua planilha real <b>.xlsx</b> / <b>.xlsm</b> (as 9 abas são descobertas dinamicamente) ou um arquivo <b>.csv</b> / <b>.tsv</b> offline. Os dados brutos ficam isolados em <b>pe_hub_db_v1 → mb_raw_datasets</b>, sem gravar nada em <b>localStorage</b> e sem alterar <b>d.vT</b>, <b>d.vS</b> ou o motor <b>v6.0</b>.</p>
  <div class="mb-empty-grid">
   <div class="mb-empty-box"><b><${Icon} name="globe" sz=${13}/> SheetJS Lazy</b><span>Nenhuma biblioteca Excel é baixada no boot da página; o download só acontece quando você escolhe um arquivo .xlsx/.xlsm.</span></div>
   <div class="mb-empty-box"><b><${Icon} name="chart" sz=${13}/> Cálculo 100% em JS</b><span>TOPSIS (0–100), distância Euclidiana, winsorização ±3σ e fronteira de Pareto recalculados localmente sem confiar em células Excel.</span></div>
   <div class="mb-empty-box"><b><${Icon} name="sliders" sz=${13}/> Armadores Separados</b><span>Perfis posicionais independentes para Goleiros, Zagueiros, Laterais, Volantes, Box-To-Box, Armadores, Avançados e mais.</span></div>
  </div>
  <div class="mb-controls">
   <label class="mb-file-lbl">
    <span class="btn-primary"><${Icon} name="upload" sz=${14}/> Selecionar planilha (.xlsx / .xlsm / .csv / .tsv)</span>
    <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt" disabled=${importing} onChange=${handleImportFile}/>
   </label>
  </div>
 </section>
</div>`;
}

if(loading||!sheetResult){
return html`<div class="mb-shell">${renderTopbar()}<div class="mb-msg info">Carregando base Moneyball do IndexedDB…</div></div>`;
}

/* Sub-aba 1: Visão Geral / Ranking */
const renderRanking=()=>html`<div class="mb-panel">
 <div class="mb-kpi-grid">
  <div class="mb-kpi"><span class="mb-kpi-lbl">Registros</span><span class="mb-kpi-val">${sheetResult.stats.count}</span><span class="mb-kpi-sub">${sheetResult.stats.lowSampleCount} com amostra baixa (${'<'}${cfg.minMins} min)</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Score Médio / Mediana</span><span class="mb-kpi-val">${mbFmtVal(sheetResult.stats.meanScore,1)}</span><span class="mb-kpi-sub">Mediana: ${mbFmtVal(sheetResult.stats.medianScore,1)} · Top: ${mbFmtVal(sheetResult.stats.topScore,1)}</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Trifecta / Elite</span><span class="mb-kpi-val" style=${{color:'#34d399'}}>${pareto?.counts.trifecta??0} <span style=${{color:'#fbbf24',fontSize:14}}>/ ${pareto?.counts.elite??0}</span></span><span class="mb-kpi-sub">Fronteira: ${pareto?.counts.frontier??0} atletas</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Pré-contrato (≤ 6m)</span><span class="mb-kpi-val" style=${{color:'#fbbf24'}}>${(contracts?.buckets.le6m.length||0)+(contracts?.buckets.expired.length||0)}</span><span class="mb-kpi-sub">${cfg.saveDate?`Ref.: ${cfg.saveDate}`:'Defina data do save'}</span></div>
 </div>

 <div class="mb-filters">
  <input class="mb-input mb-input-search" type="search" placeholder="Buscar atleta, clube, posição…" value=${search} onChange=${e=>{setSearch(e.target.value);setPage(1);}} aria-label="Buscar na tabela Moneyball"/>
  <input class="mb-input mb-input-sm" type="number" min="14" max="50" placeholder="Idade máx." value=${ageMax} onChange=${e=>{setAgeMax(e.target.value);setPage(1);}} aria-label="Idade máxima"/>
  <label class="mb-check"><input type="checkbox" checked=${onlyLowHide} onChange=${e=>{setOnlyLowHide(e.target.checked);setPage(1);}}/>Ocultar ${'<'}${cfg.minMins} min</label>
  <label class="mb-check"><input type="checkbox" checked=${onlyTrifecta} onChange=${e=>{setOnlyTrifecta(e.target.checked);setPage(1);}}/>Trifecta</label>
  <label class="mb-check"><input type="checkbox" checked=${onlyElite} onChange=${e=>{setOnlyElite(e.target.checked);setPage(1);}}/>Elite</label>
  <label class="mb-check"><input type="checkbox" checked=${onlyPre} onChange=${e=>{setOnlyPre(e.target.checked);setPage(1);}}/>Pré-contrato</label>
 </div>

 <div class="mb-tbl-wrap">
  <table class="mb-tbl">
   <thead>
    <tr>
     <th class="num">#</th>
     <th class="sortable" onClick=${()=>toggleSort('name')}>Atleta ${sortKey==='name'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="sortable" onClick=${()=>toggleSort('club')}>Clube ${sortKey==='club'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="num sortable" onClick=${()=>toggleSort('age')}>Id. ${sortKey==='age'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="num sortable" onClick=${()=>toggleSort('mins')}>Min ${sortKey==='mins'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="num sortable" onClick=${()=>toggleSort('score')}>${cfg.method==='euclidean'?'Euclidiana':'TOPSIS'} ${sortKey==='score'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="num sortable" onClick=${()=>toggleSort('salAnnual')}>Salário (${SharedFinanceCodec.periodLabel(targetPer,'slash')}) ${sortKey==='salAnnual'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th class="num sortable" onClick=${()=>toggleSort('valMid')}>Valor ${sortKey==='valMid'?(sortDir==='asc'?'▲':'▼'):''}</th>
     <th>Status</th>
     <th>Ações</th>
    </tr>
   </thead>
   <tbody>
    ${pagedRows.map(r=>{
     const pMeta=paretoById.get(String(r.id));
     const cMeta=contractById.get(String(r.id));
     const inSl=currentShortlist.includes(String(r.id));
     const isPre=cMeta?.contractBucket==='le6m'||cMeta?.contractBucket==='expired';
     return html`<tr key=${r.id} class=${pMeta?.isMyClub?'is-myclub':''}>
      <td class="num">${r.rank}</td>
      <td>
       <div class="mb-player-cell">
        <span class="mb-player-name">${r.name} ${r.idSource==='fm'&&html`<span class="mb-pill" style=${{fontSize:9,padding:'1px 5px'}}>FM</span>`}</span>
        <span class="mb-player-meta">${r.pos||'—'}${r.nat?' · '+r.nat:''} · cob. ${r.coveragePct}%</span>
       </div>
      </td>
      <td>${r.club||'—'}</td>
      <td class="num">${r.age??'—'}</td>
      <td class="num">${r.mins}</td>
      <td class="num">
       <div class="mb-score">
        <span class="mb-score-bar"><span class="mb-score-fill" style=${{width:`${Math.max(0,Math.min(100,r.score??0))}%`,background:mbScoreColor(r.score)}}></span></span>
        <b style=${{color:mbScoreColor(r.score)}}>${mbFmtVal(r.score,1)}</b>
       </div>
      </td>
      <td class="num">${mbFormatMoneySafe(r.salAnnual,r.sourceCur,cur,targetPer,cfg.manualRate)}</td>
      <td class="num">${r.valMid!==null?(()=>{const c=SharedFinanceCodec.convertCurrency(r.valMid,r.valCurrency||r.sourceCur||cur,cur,cfg.manualRate);return c.valid?SharedFinanceCodec.formatCompact(c.value,{cur}):SharedFinanceCodec.formatCompact(r.valMid,{cur:r.valCurrency||r.sourceCur||cur})+' *';})():'—'}</td>
      <td>
       <div style=${{display:'flex',gap:4,flexWrap:'wrap'}}>
        ${pMeta?.isTrifecta&&html`<span class="mb-pill tri">Trifecta</span>`}
        ${pMeta?.isElite&&html`<span class="mb-pill elite">Elite</span>`}
        ${isPre&&html`<span class="mb-pill warn">Pré-cont.</span>`}
        ${r.lowSample&&html`<span class="mb-pill bad">Baixa am.</span>`}
       </div>
      </td>
      <td>
       <div class="mb-row-actions">
        <button class="mb-icon-btn" onClick=${()=>setDossierPlayerId(r.id)} aria-label=${`Dossiê de ${r.name}`}>Dossiê</button>
        <button class="mb-icon-btn" onClick=${()=>setCompareSlot(cmpAId?'B':'A',r.id)} aria-label=${`Comparar ${r.name}`}>1v1</button>
        <button class=${'mb-icon-btn'+(inSl?' on':'')} disabled=${!inSl&&currentShortlist.length>=5} onClick=${()=>toggleShortlist(r.id)} aria-label=${`${inSl?'Remover':'Adicionar'} ${r.name} na shortlist`}>${inSl?'★':'☆'}</button>
       </div>
      </td>
     </tr>`;
    })}
    ${!pagedRows.length&&html`<tr><td colSpan="10" style=${{textAlign:'center',padding:18,color:'#94a3b8'}}>Nenhum registro corresponde aos filtros atuais.</td></tr>`}
   </tbody>
  </table>
 </div>

 <div class="mb-pager">
  <span>Exibindo ${pagedRows.length} de ${filteredRows.length} registro(s) · Página ${safePage} de ${totalPages}</span>
  <div class="mb-pager-grp">
   <select class="mb-select" value=${pageSize} onChange=${e=>{setPageSize(Number(e.target.value));setPage(1);}} aria-label="Itens por página">
    <option value="25">25 / pág</option>
    <option value="50">50 / pág</option>
    <option value="100">100 / pág</option>
   </select>
   <button class="btn-ghost btn-sm" disabled=${safePage<=1} onClick=${()=>setPage(p=>Math.max(1,p-1))}>Anterior</button>
   <button class="btn-ghost btn-sm" disabled=${safePage>=totalPages} onClick=${()=>setPage(p=>Math.min(totalPages,p+1))}>Próxima</button>
  </div>
 </div>
</div>`;

/* Sub-aba 2: Pilares & Pesos por Perfil / Posição */
const renderPilares=()=>{
const pillars=sheetResult.pillars||[];
const hasOverride=!!profileOverrides[activeSheet];
const setWeight=(idx,val)=>{
const next=pillars.map((p,i)=>i===idx?{...p,weight:Math.max(0,Math.min(100,Number(val)||0))}:p);
updateSheetProfile(activeSheet,next);
};
const setDir=(idx,dir)=>{
const next=pillars.map((p,i)=>i===idx?{...p,dir}:p);
updateSheetProfile(activeSheet,next);
};
return html`<div class="mb-panel">
 <div class="mb-panel-hd">
  <div>
   <h3 class="mb-panel-title">Pilares & Pesos — ${sheetResult.profile.label}</h3>
   <div style=${{fontSize:11.5,color:'#94a3b8'}}>${sheetResult.profile.desc}</div>
  </div>
  <div class="mb-controls">
   <span class="mb-pill info">Soma configurada: ${sheetResult.totalConfigWeight}%</span>
   ${hasOverride&&html`<button class="btn-ghost btn-sm" onClick=${()=>resetSheetProfile(activeSheet)}>Restaurar perfil padrão</button>`}
  </div>
 </div>

 <div class="mb-msg info">
  <${Icon} name="shield" sz=${14}/>
  <div><b>Separação obrigatória:</b> <b>Armadores</b> possui perfil e pilares próprios, independentes de <b>Box-To-Box</b>, <b>Volantes</b> e <b>Avançados</b>. Alterações recalculam TOPSIS/Euclidiana em tempo real e ficam salvas no <b>HubDB</b>.</div>
 </div>

 <div style=${{display:'flex',flexDirection:'column',gap:8}}>
  ${pillars.map((pil,idx)=>{
   const cols=sheetResult.assignments[pil.id]||[];
   return html`<div key=${pil.id} class="mb-weight-row">
    <div style=${{display:'flex',flexDirection:'column',gap:2}}>
     <b style=${{color:'#f8fafc'}}>${pil.label}</b>
     <span style=${{fontSize:10,color:'#94a3b8'}}>${cols.length?`${cols.length} col(s): ${cols.slice(0,4).join(', ')}${cols.length>4?'…':''}`:'Nenhuma coluna correspondente nesta aba (peso renormalizado)'}</span>
    </div>
    <select class="mb-select" style=${{fontSize:11,padding:'4px 6px'}} value=${pil.dir} onChange=${e=>setDir(idx,e.target.value)} aria-label=${`Direção de ${pil.label}`}>
     <option value="benefit">↑ Maior</option>
     <option value="cost">↓ Menor</option>
    </select>
    <input type="range" min="0" max="60" step="1" value=${pil.weight} onChange=${e=>setWeight(idx,e.target.value)} aria-label=${`Peso de ${pil.label}`}/>
    <div style=${{display:'flex',alignItems:'center',gap:4,justifyContent:'flex-end'}}>
     <input class="mb-input" style=${{width:54,padding:'4px 6px',textAlign:'right'}} type="number" min="0" max="100" value=${pil.weight} onChange=${e=>setWeight(idx,e.target.value)}/>
     <span style=${{fontSize:11,color:'#94a3b8'}}>%</span>
    </div>
   </div>`;
  })}
 </div>

 <div class="mb-profile-cards">
  ${Object.entries(MBEngine.DEFAULT_PROFILES).map(([sName,prof])=>html`
   <button key=${sName} class=${'mb-profile-card'+(activeSheet===sName?' on':'')} disabled=${!dataset.sheets[sName]} onClick=${()=>{if(dataset.sheets[sName])setActiveSheet(sName);}}>
    <b style=${{fontSize:12.5}}>${prof.label}</b>
    <span>${prof.pillars.length} pilares · ${dataset.sheets[sName]?`${dataset.sheets[sName].rows.length} atletas`:'aba ausente'}</span>
   </button>
  `)}
 </div>
</div>`;
};

/* Sub-aba 3: Fronteira de Pareto Trifecta / Elite */
const renderPareto=()=>html`<div class="mb-panel">
 <div class="mb-filters">
  <select class="mb-select" value=${cfg.paretoX} onChange=${e=>updateCfg({paretoX:e.target.value})} aria-label="Eixo X do Pareto">
   <option value="salAnnual">Eixo X: Salário</option>
   <option value="valMid">Eixo X: Valor Estimado</option>
   <option value="age">Eixo X: Idade</option>
   <option value="costPerGA">Eixo X: Custo / G+A</option>
  </select>
  <select class="mb-select" value=${cfg.cutMode} onChange=${e=>updateCfg({cutMode:e.target.value})} aria-label="Regra de corte">
   <option value="median">Corte: Mediana</option>
   <option value="mean">Corte: Média</option>
   <option value="manual">Corte: Percentil manual</option>
  </select>
  ${cfg.cutMode==='manual'&&html`<input class="mb-input mb-input-sm" type="number" min="10" max="90" value=${cfg.manualPct} onChange=${e=>updateCfg({manualPct:Number(e.target.value)||50})} aria-label="Percentil manual"/>`}
  <label class="mb-check">Idade Trifecta ≤ <input class="mb-input" style=${{width:54,padding:'3px 6px'}} type="number" min="17" max="35" value=${cfg.trifectaMaxAge} onChange=${e=>updateCfg({trifectaMaxAge:Number(e.target.value)||25})}/></label>
  <label class="mb-check"><input type="checkbox" checked=${cfg.excludeMyClub} onChange=${e=>updateCfg({excludeMyClub:e.target.checked})}/>Excluir meu clube</label>
 </div>

 <${MBParetoScatterSVG} pareto=${pareto} xLabel=${paretoXLabel} cur=${cur} formatX=${fmtXVal} onPickPlayer=${p=>setDossierPlayerId(p.id)} selectedId=${dossierPlayerId} clubTheme=${d?.clubTheme}/>

 <div class="mb-tbl-wrap">
  <table class="mb-tbl">
   <thead><tr><th>#</th><th>Atleta</th><th>Clube</th><th class="num">Id.</th><th class="num">Score</th><th class="num">${paretoXLabel}</th><th>Quadrante</th><th>Selos</th></tr></thead>
   <tbody>
    ${(pareto?.frontier||[]).map((p,i)=>html`<tr key=${p.id}>
     <td>${i+1}</td>
     <td><button class="mb-icon-btn" onClick=${()=>setDossierPlayerId(p.id)}>${p.name}</button></td>
     <td>${p.club||'—'}</td>
     <td class="num">${p.age??'—'}</td>
     <td class="num"><b style=${{color:mbScoreColor(p.score)}}>${mbFmtVal(p.score,1)}</b></td>
     <td class="num">${fmtXVal(p.xVal)}</td>
     <td><span class="mb-pill info">${p.quadrant}</span></td>
     <td>${p.isTrifecta&&html`<span class="mb-pill tri">Trifecta</span>`} ${p.isElite&&html`<span class="mb-pill elite">Elite</span>`}</td>
    </tr>`)}
    ${!(pareto?.frontier?.length)&&html`<tr><td colSpan="8" style=${{textAlign:'center',padding:16,color:'#94a3b8'}}>Sem atletas elegíveis na fronteira para este eixo.</td></tr>`}
   </tbody>
  </table>
 </div>
</div>`;

/* Sub-aba 4: Comparador 1v1 Dossiê */
const renderComparador=()=>{
const qA=MBEngine.normKey(cmpQueryA);
const qB=MBEngine.normKey(cmpQueryB);
const optsA=sheetResult.rows.filter(r=>!qA||MBEngine.normKey(r.name+' '+r.club).includes(qA)).slice(0,80);
const optsB=sheetResult.rows.filter(r=>!qB||MBEngine.normKey(r.name+' '+r.club).includes(qB)).slice(0,80);
return html`<div class="mb-panel">
 <div class="mb-grid-2">
  <div class="mb-slot-hdr a">
   <span class="mb-kicker" style=${{color:'#38bdf8'}}>Atleta A</span>
   <input class="mb-input" placeholder="Filtrar A…" value=${cmpQueryA} onChange=${e=>setCmpQueryA(e.target.value)}/>
   <select class="mb-select" value=${cmpA?.id||''} onChange=${e=>setCmpAId(e.target.value)} aria-label="Selecionar Atleta A">
    ${optsA.map(r=>html`<option key=${r.id} value=${r.id}>#${r.rank} ${r.name} (${r.club||'—'}) · ${mbFmtVal(r.score,1)}</option>`)}
   </select>
   ${cmpA&&html`<div style=${{fontSize:11.5,color:'#cbd5e1'}}>${cmpA.age??'—'}a · ${cmpA.mins} min · Sal.: ${mbFormatMoneySafe(cmpA.salAnnual,cmpA.sourceCur,cur,targetPer,cfg.manualRate)}</div>`}
  </div>
  <div class="mb-slot-hdr b">
   <span class="mb-kicker" style=${{color:'#fbbf24'}}>Atleta B</span>
   <input class="mb-input" placeholder="Filtrar B…" value=${cmpQueryB} onChange=${e=>setCmpQueryB(e.target.value)}/>
   <select class="mb-select" value=${cmpB?.id||''} onChange=${e=>setCmpBId(e.target.value)} aria-label="Selecionar Atleta B">
    ${optsB.map(r=>html`<option key=${r.id} value=${r.id}>#${r.rank} ${r.name} (${r.club||'—'}) · ${mbFmtVal(r.score,1)}</option>`)}
   </select>
   ${cmpB&&html`<div style=${{fontSize:11.5,color:'#cbd5e1'}}>${cmpB.age??'—'}a · ${cmpB.mins} min · Sal.: ${mbFormatMoneySafe(cmpB.salAnnual,cmpB.sourceCur,cur,targetPer,cfg.manualRate)}</div>`}
  </div>
 </div>

 <div class="mb-grid-2">
  <${MBMultiRadarSVG} pillars=${sheetResult.pillars} players=${[cmpA,cmpB].filter(Boolean)} smallSample=${sheetResult.smallSample} title="Radar 1v1 — Percentis"/>
  <${MBPillarBarSVG} pillars=${sheetResult.pillars} playerA=${cmpA} playerB=${cmpB} mode="delta" title="Deltas por Pilar (A − B)"/>
 </div>

 ${cmpA&&cmpB&&html`<div class="mb-tbl-wrap">
  <table class="mb-tbl">
   <thead><tr><th>Pilar / Métrica</th><th class="num" style=${{color:'#38bdf8'}}>${cmpA.name}</th><th class="num" style=${{color:'#fbbf24'}}>${cmpB.name}</th><th class="num">Δ (A − B)</th></tr></thead>
   <tbody>
    <tr><td><b>Score Final (${cfg.method==='euclidean'?'Euc.':'TOPSIS'})</b></td><td class="num"><b>${mbFmtVal(cmpA.score,1)}</b></td><td class="num"><b>${mbFmtVal(cmpB.score,1)}</b></td><td class="num">${cmpA.score===null||cmpB.score===null?'—':fmtChartDelta(cmpA.score-cmpB.score,1)}</td></tr>
    ${sheetResult.pillars.map(pil=>{
     const va=cmpA.pillarScores[pil.id],vb=cmpB.pillarScores[pil.id];
     const ok=typeof va==='number'&&typeof vb==='number';
     return html`<tr key=${pil.id}><td>${pil.label}</td><td class="num">${mbFmtVal(va,1)}</td><td class="num">${mbFmtVal(vb,1)}</td><td class="num">${ok?fmtChartDelta(va-vb,1):'—'}</td></tr>`;
    })}
   </tbody>
  </table>
 </div>`}
</div>`;
};

/* Sub-aba 5: Shortlist de Posição (máx. 5) */
const renderShortlist=()=>{
let omittedCount=0;
const totalSalAnnual=shortlistPlayers.reduce((acc,p)=>{
if(p.salAnnual===null||p.salAnnual===undefined)return acc;
const c=SharedFinanceCodec.convertCurrency(p.salAnnual,p.sourceCur||cur,cur,cfg.manualRate);
if(!c.valid){omittedCount++;return acc;}
return acc+c.value;
},0);
return html`<div class="mb-panel">
 <div class="mb-panel-hd">
  <div>
   <h3 class="mb-panel-title">Shortlist de ${activeSheet} (${shortlistPlayers.length}/5)</h3>
   <div style=${{fontSize:11.5,color:'#94a3b8'}}>Persistida automaticamente no HubDB para esta base e aba. Máximo de 5 atletas sobrepostos no radar.</div>
  </div>
  <span class="mb-pill info">Folha somada: ${SharedFinanceCodec.formatCompact(SharedFinanceCodec.fromAnnual(totalSalAnnual,targetPer),{cur,period:targetPer})}${omittedCount>0?' *':''}</span>
 </div>
 ${omittedCount>0&&html`<div class="mb-msg warn"><${Icon} name="alert" sz=${14}/><div><b>${omittedCount} salário(s) omitido(s)</b> da soma por moeda incompatível sem câmbio manual em Configurações / Pesos.</div></div>`}

 ${!shortlistPlayers.length
  ?html`<div class="mb-msg info">Nenhum atleta na shortlist desta aba. Use o botão <b>☆</b> no Ranking ou dentro do Dossiê para adicionar até 5 atletas.</div>`
  :html`
   <${MBMultiRadarSVG} pillars=${sheetResult.pillars} players=${shortlistPlayers} smallSample=${sheetResult.smallSample} title="Comparativo Shortlist (até 5)"/>
   <div class="mb-tbl-wrap">
    <table class="mb-tbl">
     <thead><tr><th>Atleta</th><th>Clube</th><th class="num">Id.</th><th class="num">Min</th><th class="num">Score</th><th class="num">Salário</th><th>Ações</th></tr></thead>
     <tbody>
      ${shortlistPlayers.map(p=>html`<tr key=${p.id}>
       <td><b>${p.name}</b></td>
       <td>${p.club||'—'}</td>
       <td class="num">${p.age??'—'}</td>
       <td class="num">${p.mins}</td>
       <td class="num"><b style=${{color:mbScoreColor(p.score)}}>${mbFmtVal(p.score,1)}</b></td>
       <td class="num">${mbFormatMoneySafe(p.salAnnual,p.sourceCur,cur,targetPer,cfg.manualRate)}</td>
       <td><div class="mb-row-actions">
        <button class="mb-icon-btn" onClick=${()=>handleAddBuy(p)}>+ Compras</button>
        <button class="mb-icon-btn" onClick=${()=>toggleShortlist(p.id)}>Remover</button>
       </div></td>
      </tr>`)}
     </tbody>
    </table>
   </div>
  `}
</div>`;
};

/* Sub-aba 6: Pré-Contrato (< 6m vs. data do save) */
const renderPreContrato=()=>{
const list=bucketFilter==='all'
?[...(contracts?.buckets.expired||[]),...(contracts?.buckets.le6m||[]),...(contracts?.buckets.m6_12||[]),...(contracts?.buckets.m12_24||[]),...(contracts?.buckets.gt24m||[]),...(contracts?.buckets.nodate||[])]
:(contracts?.buckets[bucketFilter]||[]);
return html`<div class="mb-panel">
 <div class="mb-filters">
  <label class="mb-check">Data do Save: <input class="mb-input" type="date" value=${cfg.saveDate||''} onChange=${e=>updateCfg({saveDate:e.target.value})} aria-label="Data de referência do save"/></label>
  <select class="mb-select" value=${bucketFilter} onChange=${e=>setBucketFilter(e.target.value)} aria-label="Filtrar janela contratual">
   <option value="all">Todas as janelas</option>
   ${Object.entries(MB_BUCKET_LABELS).map(([k,l])=>html`<option key=${k} value=${k}>${l} (${contracts?.buckets[k]?.length??0})</option>`)}
  </select>
 </div>

 ${contracts?.missingSaveDate&&html`<div class="mb-msg warn"><${Icon} name="alert" sz=${14}/><div>Defina a <b>Data do Save</b> acima para calcular com precisão os atletas elegíveis a pré-contrato (<b>≤ 6 meses</b>) e vencidos.</div></div>`}

 <${MBContractTimelineSVG} buckets=${contracts?.buckets} activeBucket=${bucketFilter} onSelectBucket=${setBucketFilter}/>

 <div class="mb-tbl-wrap">
  <table class="mb-tbl">
   <thead><tr><th>Atleta</th><th>Clube</th><th class="num">Id.</th><th class="num">Score</th><th>Vencimento</th><th class="num">Meses</th><th>Janela</th></tr></thead>
   <tbody>
    ${list.slice(0,100).map(r=>html`<tr key=${r.id}>
     <td><button class="mb-icon-btn" onClick=${()=>setDossierPlayerId(r.id)}>${r.name}</button></td>
     <td>${r.club||'—'}</td>
     <td class="num">${r.age??'—'}</td>
     <td class="num"><b style=${{color:mbScoreColor(r.score)}}>${mbFmtVal(r.score,1)}</b></td>
     <td>${r.expIso||r.expRaw||'—'}</td>
     <td class="num">${r.monthsLeft!==null?mbFmtVal(r.monthsLeft,1):'—'}</td>
     <td><span class=${'mb-pill '+(r.contractBucket==='expired'?'bad':r.contractBucket==='le6m'?'warn':r.contractBucket==='gt24m'?'ok':'info')}>${MB_BUCKET_LABELS[r.contractBucket]||'—'}</span></td>
    </tr>`)}
   </tbody>
  </table>
 </div>
</div>`;
};

/* Sub-aba 7: Projeção Financeira / Salário */
const renderFinanceiro=()=>{
const items=sheetResult.rows
.map(r=>{
const raw=finMetric==='valMid'?r.valMid:finMetric==='costPerGA'?r.costPerGA:r.salAnnual;
if(raw===null||raw===undefined||!Number.isFinite(raw))return null;
const conv=SharedFinanceCodec.convertCurrency(raw,finMetric==='valMid'?(r.valCurrency||r.sourceCur||sourceCurActive):(r.sourceCur||sourceCurActive),cur,cfg.manualRate);
const useVal=conv.valid?conv.value:raw;
const dispVal=finMetric==='salAnnual'?SharedFinanceCodec.fromAnnual(useVal,targetPer):useVal;
return{id:r.id,name:r.name,val:dispVal,score:r.score,color:mbScoreColor(r.score),converted:conv.valid,origCur:r.sourceCur||sourceCurActive};
})
.filter(Boolean)
.sort((a,b)=>b.val-a.val);
const fmtFin=v=>SharedFinanceCodec.formatCompact(v,{cur:hasValidFx?cur:sourceCurActive,period:finMetric==='salAnnual'?targetPer:null});
const label=finMetric==='valMid'?'Valor de Mercado':finMetric==='costPerGA'?'Custo Anual / G+A':`Salário (${SharedFinanceCodec.periodLabel(targetPer,'slash')})`;
const avg=items.length?items.reduce((a,x)=>a+x.val,0)/items.length:null;
return html`<div class="mb-panel">
 <div class="mb-filters">
  <select class="mb-select" value=${finMetric} onChange=${e=>setFinMetric(e.target.value)} aria-label="Indicador financeiro">
   <option value="salAnnual">Salário (${SharedFinanceCodec.periodLabel(targetPer,'long')})</option>
   <option value="valMid">Valor de Mercado Estimado</option>
   <option value="costPerGA">Custo Anual por G+A</option>
  </select>
  <span class="mb-pill info">Média: ${avg!==null?fmtFin(avg):'—'}</span>
  <span class="mb-pill">Amostra válida: ${items.length}/${sheetResult.rows.length}</span>
 </div>

 ${currencyMismatch&&!hasValidFx&&html`<div class="mb-msg warn"><${Icon} name="alert" sz=${14}/><div>Moeda da planilha (<b>${sourceCurActive}</b>) difere da moeda do clube (<b>${cur}</b>). Valores exibidos na moeda original até você informar o câmbio manual em <b>Configurações / Pesos</b>.</div></div>`}

 <${MBFinanceBarSVG} items=${items} valueLabel=${label} formatVal=${fmtFin} title=${`Top 12 — ${label}`}/>

 <div class="mb-tbl-wrap">
  <table class="mb-tbl">
   <thead><tr><th>Atleta</th><th class="num">Score</th><th class="num">${label}</th><th class="num">Moeda</th></tr></thead>
   <tbody>
    ${items.slice(0,50).map(it=>{
     const rowFmt=SharedFinanceCodec.formatCompact(it.val,{cur:it.converted?cur:it.origCur,period:finMetric==='salAnnual'?targetPer:null});
     return html`<tr key=${it.id}>
      <td><b>${it.name}</b></td>
      <td class="num">${mbFmtVal(it.score,1)}</td>
      <td class="num">${rowFmt}${it.converted?'':' *'}</td>
      <td class="num">${it.converted?cur:`${it.origCur} *`}</td>
     </tr>`;
    })}
   </tbody>
  </table>
 </div>
</div>`;
};

/* Sub-aba 8: Auditoria de Dados / Outliers */
const renderAuditoria=()=>html`<div class="mb-panel">
 <div class="mb-kpi-grid">
  <div class="mb-kpi"><span class="mb-kpi-lbl">Colunas usadas</span><span class="mb-kpi-val">${sheetResult.usedCols.length}</span><span class="mb-kpi-sub">${sheetResult.allNullCols.length} coluna(s) 100% vazia(s)</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Linhas ignoradas</span><span class="mb-kpi-val">${sheetRaw.skipLog.length}</span><span class="mb-kpi-sub">Duplicatas/placeholders</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Clippings Winsor</span><span class="mb-kpi-val">${sheetResult.winsorLog.length}</span><span class="mb-kpi-sub">${cfg.winsorEnabled?`Limite ±${cfg.winsorZ}σ ativo`:'Desativado'}</span></div>
  <div class="mb-kpi"><span class="mb-kpi-lbl">Fórmulas Excel</span><span class="mb-kpi-val">${sheetRaw.topsisModel?.formulaCount??0}</span><span class="mb-kpi-sub">Cálculo 100% JS</span></div>
 </div>

 <div class="mb-msg info">
  <${Icon} name="info" sz=${14}/>
  <div><b>Auditoria DE / DF / DG:</b> ${sheetRaw.minColsAudit?.note} (${sheetRaw.minColsAudit?.columns?.map(c=>`${c.col}: ${c.present?(c.header||'presente'):'ausente'}`).join(' · ')})</div>
 </div>
 ${sheetResult.rows.length<11&&cfg.winsorEnabled&&html`<div class="mb-msg warn">
  <${Icon} name="alert" sz=${14}/>
  <div><b>Nota estatística (N = ${sheetResult.rows.length}):</b> em amostras com menos de 11 registros, nenhum valor isolado ultrapassa ±3σ (desigualdade de Samuelson). Em planilhas reais maiores, a winsorização ±${cfg.winsorZ}σ atua normalmente.</div>
 </div>`}

 <div class="mb-grid-2">
  <div class="mb-panel" style=${{padding:12}}>
   <h4 class="mb-panel-title">Outliers Winsorizados (${sheetResult.winsorLog.length})</h4>
   <div class="mb-tbl-wrap">
    <table class="mb-tbl" style=${{minWidth:420}}>
     <thead><tr><th>Atleta</th><th>Coluna</th><th class="num">Original</th><th class="num">Ajustado</th><th>Limite</th></tr></thead>
     <tbody>
      ${sheetResult.winsorLog.slice(0,40).map((w,i)=>html`<tr key=${i}>
       <td>${w.name}</td><td>${w.col}</td><td class="num">${mbFmtVal(w.raw,2)}</td><td class="num">${mbFmtVal(w.capped,2)}</td><td><span class="mb-pill warn">${w.bound}</span></td>
      </tr>`)}
      ${!sheetResult.winsorLog.length&&html`<tr><td colSpan="5" style=${{textAlign:'center',padding:14,color:'#94a3b8'}}>Nenhum outlier cortado nesta aba.</td></tr>`}
     </tbody>
    </table>
   </div>
  </div>
  <div class="mb-panel" style=${{padding:12}}>
   <h4 class="mb-panel-title">Linhas Descartadas na Importação (${sheetRaw.skipLog.length})</h4>
   <div class="mb-tbl-wrap">
    <table class="mb-tbl" style=${{minWidth:360}}>
     <thead><tr><th class="num">Linha</th><th>Nome</th><th>Motivo</th></tr></thead>
     <tbody>
      ${sheetRaw.skipLog.slice(0,40).map((s,i)=>html`<tr key=${i}>
       <td class="num">${s.row}</td><td>${s.name}</td><td>${s.reason}</td>
      </tr>`)}
      ${!sheetRaw.skipLog.length&&html`<tr><td colSpan="3" style=${{textAlign:'center',padding:14,color:'#94a3b8'}}>Nenhuma linha descartada.</td></tr>`}
     </tbody>
    </table>
   </div>
  </div>
 </div>

 <div class="mb-panel" style=${{padding:12}}>
  <h4 class="mb-panel-title">Cobertura por Coluna (${sheetRaw.colCoverage.length})</h4>
  <div class="mb-tbl-wrap">
   <table class="mb-tbl">
    <thead><tr><th>Col</th><th>Cabeçalho</th><th>Papel</th><th class="num">Preenchidas</th><th class="num">%</th></tr></thead>
    <tbody>
     ${sheetRaw.colCoverage.slice(0,80).map(c=>html`<tr key=${c.idx}>
      <td><b>${c.letter}</b></td><td>${c.header}</td><td>${c.role||'métrica'}</td><td class="num">${c.nonNull}/${c.total}</td>
      <td class="num"><span class=${'mb-pill '+(c.allNull?'bad':c.pct<50?'warn':'ok')}>${c.pct}%</span></td>
     </tr>`)}
    </tbody>
   </table>
  </div>
 </div>

 ${sheetRaw.topsisModel?.sampleFormulas?.length>0&&html`<div class="mb-panel" style=${{padding:12}}>
  <h4 class="mb-panel-title">Fórmulas Excel Inspecionadas (somente leitura)</h4>
  <div class="mb-code">${sheetRaw.topsisModel.sampleFormulas.map(f=>`${f.addr}: =${f.formula}`).join('\n')}</div>
 </div>`}
</div>`;

/* Sub-aba 9: Configurações / Pesos & Gestão de Bases */
const renderConfig=()=>html`<div class="mb-panel">
 <div class="mb-grid-2">
  <div class="mb-panel" style=${{padding:12}}>
   <h4 class="mb-panel-title">Motor Matemático [MB TOPSIS]</h4>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Método de ranking
    <select class="mb-select" value=${cfg.method} onChange=${e=>updateCfg({method:e.target.value})}>
     <option value="topsis">TOPSIS (0–100 · proximidade ao ideal)</option>
     <option value="euclidean">Distância Euclidiana invertida (0–100)</option>
    </select>
   </label>
   <label class="mb-check"><input type="checkbox" checked=${cfg.winsorEnabled} onChange=${e=>updateCfg({winsorEnabled:e.target.checked})}/>Ativar Winsorização simétrica</label>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Limite Winsor (σ)
    <input class="mb-input" type="number" step="0.5" min="1.5" max="5" value=${cfg.winsorZ} onChange=${e=>updateCfg({winsorZ:Number(e.target.value)||3})}/>
   </label>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Minutagem mínima (amostra confiável)
    <input class="mb-input" type="number" min="0" max="3000" value=${cfg.minMins} onChange=${e=>updateCfg({minMins:Number(e.target.value)||0})}/>
   </label>
  </div>

  <div class="mb-panel" style=${{padding:12}}>
   <h4 class="mb-panel-title">Moeda, Período & Data do Save</h4>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Moeda de origem da planilha
    <select class="mb-select" value=${cfg.sourceCur||''} onChange=${e=>updateCfg({sourceCur:e.target.value})}>
     <option value="">Auto (${dataset.detectedCurrency||cur})</option>
     <option value="€">€ (EUR)</option>
     <option value="£">£ (GBP)</option>
     <option value="R$">R$ (BRL)</option>
     <option value="US$">US$ (USD)</option>
    </select>
   </label>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Período salarial padrão (se omitido)
    <select class="mb-select" value=${cfg.sourcePeriod||'monthly'} onChange=${e=>updateCfg({sourcePeriod:e.target.value})}>
     <option value="weekly">Semanal (p/s)</option>
     <option value="monthly">Mensal (p/m)</option>
     <option value="annual">Anual (p/a)</option>
    </select>
   </label>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Taxa manual (1 ${sourceCurActive} → ${cur})
    <input class="mb-input" type="number" step="0.01" min="0" placeholder=${currencyMismatch?'Obrigatório p/ converter':'Mesma moeda'} value=${cfg.manualRate??''} onChange=${e=>updateCfg({manualRate:e.target.value===''?null:Number(e.target.value)})}/>
   </label>
   <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Data do Save (pré-contrato ≤ 6m)
    <input class="mb-input" type="date" value=${cfg.saveDate||''} onChange=${e=>updateCfg({saveDate:e.target.value})}/>
   </label>
  </div>
 </div>

 <div class="mb-panel" style=${{padding:12}}>
  <h4 class="mb-panel-title">Bases Moneyball armazenadas no HubDB (${datasetsMeta.length})</h4>
  <div class="mb-controls">
   <input class="mb-input" style=${{flex:'1 1 200px'}} value=${renameDraft} onChange=${e=>setRenameDraft(e.target.value)} placeholder="Novo rótulo da base ativa"/>
   <button class="btn-secondary btn-sm" onClick=${handleRename}>Renomear Base Ativa</button>
  </div>
  <div class="mb-ds-list">
   ${datasetsMeta.map(m=>html`<div key=${m.id} class=${'mb-ds-item'+(m.id===activeDsId?' on':'')}>
    <div style=${{display:'flex',flexDirection:'column',gap:2,minWidth:0}}>
     <b style=${{fontSize:12.5,color:'#f8fafc'}}>${m.label||m.sourceFile}</b>
     <span style=${{fontSize:11,color:'#94a3b8'}}>${m.meta?.sheetCount??0} abas · ${m.meta?.totalRows??0} linhas · ${SharedFinanceCodec.formatBytes(m.meta?.byteSize||0)}</span>
    </div>
    <div class="mb-controls">
     ${m.id!==activeDsId&&html`<button class="btn-secondary btn-sm" onClick=${()=>setActiveDsId(m.id)}>Ativar</button>`}
     <button class=${'btn-sm '+(deleteArmId===m.id?'btn-danger':'btn-ghost')} onClick=${()=>handleDeleteDs(m.id)}>
      ${deleteArmId===m.id?'Confirmar Exclusão':'Excluir'}
     </button>
     ${deleteArmId===m.id&&html`<button class="btn-ghost btn-sm" onClick=${()=>setDeleteArmId('')}>Cancelar</button>`}
    </div>
   </div>`)}
  </div>
 </div>
</div>`;

return html`<div class="mb-shell">
 ${renderTopbar()}
 ${msg&&html`<div class=${'mb-msg '+msg.kind}>
  <${Icon} name=${msg.kind==='ok'?'check':msg.kind==='bad'?'alert':'info'} sz=${14}/>
  <div style=${{flex:1}}>${msg.text}</div>
  <button class="btn-ghost btn-sm" onClick=${()=>setMsg(null)} aria-label="Fechar mensagem">×</button>
 </div>`}

 ${subTab==='ranking'&&renderRanking()}
 ${subTab==='pilares'&&renderPilares()}
 ${subTab==='pareto'&&renderPareto()}
 ${subTab==='comparador'&&renderComparador()}
 ${subTab==='shortlist'&&renderShortlist()}
 ${subTab==='precontrato'&&renderPreContrato()}
 ${subTab==='financeiro'&&renderFinanceiro()}
 ${subTab==='auditoria'&&renderAuditoria()}
 ${subTab==='config'&&renderConfig()}

 <${MBDossierModal}
  player=${dossierPlayer}
  sheetResult=${sheetResult}
  cur=${cur}
  targetPer=${targetPer}
  manualRate=${cfg.manualRate}
  inShortlist=${dossierPlayer?currentShortlist.includes(String(dossierPlayer.id)):false}
  shortlistFull=${currentShortlist.length>=5}
  onToggleShortlist=${toggleShortlist}
  onSetCompare=${setCompareSlot}
  onAddBuy=${handleAddBuy}
  onClose=${()=>setDossierPlayerId(null)}
 />
</div>`;
}
