/* Workspace de Desenvolvimento de Jogadores — Formação → Desenvolvimento
 * Zero window.alert/window.confirm, zero localStorage.
 * Consome FluScoutGlossary (27-ui-glossary.js) e preserva 100% do motor DevEngine.
 */
const DEV_SUBTABS=FluScoutGlossary.DEV.subtabs.map(s=>[s.id,s.label]);

const DEV_TR_LABELS=Object.freeze({
ab:'Teto Realizável',
j:'Base Atual',
ioa:'Oportunidade',
ae:'Indicador Complementar'
});

function DevDossierModal({player,snapshots,onClose}){
const traj=useMemo(()=>{
if(!player||!snapshots?.length)return[];
return DevEngine.buildTrajectorySeries(snapshots,[player.id],'ab',['#34d399']);
},[snapshots,player?.id]);

if(!player)return null;

const dm=FluScoutGlossary.DEV.metrics;
const srcMap=FluScoutGlossary.DEV.sources;
const srcLabel=s=>s==='formula-js'?srcMap.js.label:s==='excel-cached'?srcMap.excel.label:srcMap.none.label;
const consAdj=FluScoutGlossary.DEV.formatConsAdjustment(player.fatorCons);
const hasAE=player.ae!==null&&player.ae!==undefined&&Number.isFinite(player.ae);

return html`<div class="dev-modal-bg" onClick=${onClose} role="dialog" aria-modal="true" aria-label=${`Dossiê de desenvolvimento de ${player.name}`}>
 <div class="dev-modal" onClick=${e=>e.stopPropagation()}>
  <div class="dev-modal-hd">
   <div style=${{display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
    <span class="dev-kicker">Desenvolvimento · Dossiê do Jogador</span>
    <h3 style=${{margin:0,fontSize:19,fontWeight:800,color:'#f8fafc'}}>${player.name}</h3>
    <div style=${{fontSize:12,color:'#94a3b8'}}>
     ${player.club||'Sem clube'} · ${player.pos||'—'} · ${player.age??'—'} anos · ${player.nat||'—'} · ${player.mins??'—'} min
    </div>
   </div>
   <button class="btn-ghost btn-sm" onClick=${onClose} aria-label="Fechar dossiê"><${Icon} name="close" sz=${15}/></button>
  </div>

  <div class="dev-kpi-grid">
   <div class="dev-kpi" title=${dm.j.help}><span class="dev-kpi-lbl">${dm.j.label}</span><span class="dev-kpi-val" style=${{color:'#38bdf8'}}>${devFmt(player.j,2)}</span><span class="dev-kpi-sub">${srcLabel(player.jSource)}</span></div>
   <div class="dev-kpi" title=${dm.ioa.help}><span class="dev-kpi-lbl">${dm.ioa.label}</span><span class="dev-kpi-val" style=${{color:'#fbbf24'}}>${devFmt(player.ioa,2)}</span><span class="dev-kpi-sub">${dm.ioa.fullLabel}</span></div>
   <div class="dev-kpi" title=${dm.ab.help}><span class="dev-kpi-lbl">${dm.ab.label}</span><span class="dev-kpi-val" style=${{color:'#34d399'}}>${devFmt(player.ab,2)}</span><span class="dev-kpi-sub">${srcLabel(player.abSource)}</span></div>
   <div class="dev-kpi" title=${dm.gap.help}><span class="dev-kpi-lbl">${dm.gap.label}</span><span class="dev-kpi-val">${player.gap!==null?`${player.gap>=0?'+':''}${devFmt(player.gap,2)}`:'—'}</span><span class="dev-kpi-sub">${hasAE?`${dm.ae.label}: ${devFmt(player.ae,2)}`:'Potencial restante'}</span></div>
  </div>

  <div class="dev-grid-3">
   <div class="dev-kpi" title=${`${dm.ca.help} ${dm.cp.help}`}><span class="dev-kpi-lbl">${dm.ca.label} / ${dm.cp.label}</span><span class="dev-kpi-val" style=${{fontSize:16}}>${player.ca??'—'} / ${player.cp??'—'}</span><span class="dev-kpi-sub">${player.G!=null?`${FluScoutGlossary.DEV.calcParams.G}: ${player.G}`:'Sem projeção'}</span></div>
   <div class="dev-kpi" title=${dm.cons.help}><span class="dev-kpi-lbl">${dm.cons.label}</span><span class="dev-kpi-val" style=${{fontSize:16}}>${player.cons??'—'}</span><span class="dev-kpi-sub">${consAdj?`Ajuste: ${consAdj}`:'Regularidade (0–20)'}</span></div>
   <div class="dev-kpi" title=${dm.price.help}><span class="dev-kpi-lbl">${dm.price.label}</span><span class="dev-kpi-val" style=${{fontSize:16}}>${player.priceM!==null?`${devFmt(player.priceM,2)} M`:'—'}</span><span class="dev-kpi-sub">${player.tierExcel||'Sem classificação'}</span></div>
  </div>

  ${player.missingInputs?.length>0&&html`<div class="dev-msg warn"><${Icon} name="alert" sz=${14}/><div><b>Campos ausentes:</b> ${player.missingInputs.map(FluScoutGlossary.DEV.formatMissingInput).join(', ')}. Nenhum valor foi estimado automaticamente.</div></div>`}
  ${player.abDiff!==null&&html`<div class=${'dev-msg '+(Math.abs(player.abDiff)<=0.01?'ok':'bad')}><${Icon} name=${Math.abs(player.abDiff)<=0.01?'check':'alert'} sz=${14}/><div>${Math.abs(player.abDiff)<=0.01?'O Teto Realizável recalculado confere com o valor da planilha.':`Diferença em relação ao valor salvo na planilha (${devFmt(player.abExcel,2)} → ${devFmt(player.abCalc,2)}). O painel prioriza o cálculo pelos atributos do atleta.`}</div></div>`}

  <details class="dev-details">
   <summary><span>Ver parâmetros de cálculo</span><span class="dev-pill">${srcLabel(player.abSource)}</span></summary>
   <div class="dev-grid-3" style=${{fontSize:12,color:'#cbd5e1'}}>
    <div><b>${FluScoutGlossary.DEV.calcParams.E}:</b> ${player.E??'—'}</div>
    <div><b>${FluScoutGlossary.DEV.calcParams.F}:</b> ${player.F??'—'}</div>
    <div><b>${FluScoutGlossary.DEV.calcParams.G}:</b> ${player.G??'—'}</div>
    <div><b>${FluScoutGlossary.DEV.calcParams.H}:</b> ${player.H??'—'}</div>
    <div><b>${FluScoutGlossary.DEV.calcParams.AA}:</b> ${devFmt(player.aa,2)}</div>
    <div><b>${FluScoutGlossary.DEV.calcParams.K}:</b> ${devFmt(player.K,2)}</div>
    ${hasAE&&html`<div><b>${dm.ae.fullLabel}:</b> ${devFmt(player.ae,2)}</div>`}
    ${player.abExcel!==null&&html`<div><b>Valor original da planilha:</b> ${devFmt(player.abExcel,2)}</div>`}
   </div>
  </details>

  ${snapshots?.length>0&&html`<${TrajectoryLineSVG} series=${traj} title=${`Evolução — ${player.name}`} xLabel="Temporadas salvas" height=${240}/>`}
 </div>
</div>`;
}

function DevWorkspace({d,u,hubRev=0,bumpHub,focusTarget=null,onConsumeFocus=null,onOpenSettings}){
const[subTab,setSubTab]=useState('ranking');
const[datasetsMeta,setDatasetsMeta]=useState([]);
const[activeDsId,setActiveDsId]=useState('');
const[dataset,setDataset]=useState(null);
const[activeSheet,setActiveSheet]=useState('');
const[cfg,setCfg]=useState(()=>({...DevEngine.DEFAULT_CONFIG}));
const[snapshots,setSnapshots]=useState([]);
const[loading,setLoading]=useState(true);
const[importing,setImporting]=useState(false);
const[msg,setMsg]=useState(null);
const[dossierId,setDossierId]=useState(null);

/* Filtros & ordenação */
const[search,setSearch]=useState('');
const[posFilter,setPosFilter]=useState('all');
const[hideLow,setHideLow]=useState(false);
const[sortKey,setSortKey]=useState('ab');
const[sortDir,setSortDir]=useState('desc');

/* Histórico & Evolução */
const[snapDate,setSnapDate]=useState(()=>new Date().toISOString().slice(0,10));
const[snapLabel,setSnapLabel]=useState('');
const[trajMetric,setTrajMetric]=useState('ab');
const[trajIds,setTrajIds]=useState([]);
const[delSnapArm,setDelSnapArm]=useState('');

/* Bases rename / delete inline */
const[renameDraft,setRenameDraft]=useState('');
const[delDsArm,setDelDsArm]=useState('');

/* Simulador de Potencial */
const[calcCA,setCalcCA]=useState('83');
const[calcCP,setCalcCP]=useState('164');
const[calcAge,setCalcAge]=useState('18');
const[calcCons,setCalcCons]=useState('7');
const[calcPrice,setCalcPrice]=useState('0,22');

const dm=FluScoutGlossary.DEV.metrics;

const refreshAll=async(preferredId='')=>{
setLoading(true);
try{
const metas=await DevEngine.loadDatasetsMeta();
setDatasetsMeta(metas);
const targetId=preferredId&&metas.some(m=>m.id===preferredId)?preferredId:(metas[0]?.id||'');
setActiveDsId(targetId);
if(!targetId){
setDataset(null);
setActiveSheet('');
setSnapshots([]);
}
}catch(err){
setMsg({kind:'bad',text:'Falha ao carregar planilhas salvas: '+(err?.message||err)});
}finally{setLoading(false);}
};

useEffect(()=>{refreshAll(activeDsId);},[hubRev]);

useEffect(()=>{
if(!activeDsId){setDataset(null);setSnapshots([]);return;}
let cancelled=false;
(async()=>{
try{
const[ds,savedCfg,snaps,dsRec]=await Promise.all([
DevEngine.loadDataset(activeDsId),
DevEngine.loadConfig(activeDsId),
DevEngine.listSnapshots(activeDsId),
typeof HubDB==='object'&&HubDB?HubDB.get('dev_raw_datasets',activeDsId):Promise.resolve(null)
]);
if(cancelled)return;
setDataset(ds);
const sNames=ds?.sheetNames||[];
setActiveSheet(prev=>sNames.includes(prev)?prev:(sNames[0]||''));
setCfg({...DevEngine.DEFAULT_CONFIG,...(savedCfg||{})});
setSnapshots(snaps||[]);
setRenameDraft(dsRec?.label||ds?.sourceFile||'');
}catch(err){
if(!cancelled)setMsg({kind:'bad',text:'Erro ao carregar dados de desenvolvimento: '+(err?.message||err)});
}
})();
return()=>{cancelled=true;};
},[activeDsId]);

const updateCfg=patch=>{
setCfg(prev=>{
const next={...prev,...patch};
if(activeDsId)DevEngine.saveConfig(activeDsId,next).catch(()=>{});
return next;
});
};

const handleImportFile=async e=>{
const file=e.target.files?.[0];
e.target.value='';
if(!file)return;
setImporting(true);
setMsg({kind:'info',text:`Lendo "${file.name}"…`});
try{
const parsed=await SheetJSLoader.readWorkbook(file);
const ds=DevEngine.ingestWorkbook(parsed);
if(!ds.sheetNames.length){
setMsg({kind:'bad',text:'Nenhuma aba válida com jogadores foi encontrada neste arquivo.'});
return;
}
await DevEngine.saveDatasetToHub(ds);
setMsg({kind:'ok',text:`Planilha "${ds.sourceFile}" importada (${ds.sheetNames.length} aba(s), ${ds.totalRows} jogador(es)).`});
await refreshAll(ds.id);
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao importar planilha de desenvolvimento.'});
}finally{setImporting(false);}
};

const sheetRaw=dataset?.sheets?.[activeSheet]||null;
const evalRes=useMemo(()=>{
if(!sheetRaw)return null;
return DevEngine.evaluateSheet(sheetRaw,cfg);
},[sheetRaw,cfg.minMins]);

const hasAE=useMemo(()=>{
return (evalRes?.rows||[]).some(r=>r.ae!==null&&r.ae!==undefined&&Number.isFinite(r.ae));
},[evalRes]);

/* Seleciona automaticamente até 3 atletas com dados para pré-popular seletor de evolução */
useEffect(()=>{
if(!evalRes?.rows?.length){setTrajIds([]);return;}
setTrajIds(prev=>{
const valid=prev.filter(id=>evalRes.rows.some(r=>String(r.id)===String(id)));
if(valid.length)return valid;
return evalRes.rows.slice(0,Math.min(3,evalRes.rows.length)).map(r=>String(r.id));
});
},[activeDsId,activeSheet,evalRes?.rows?.length]);

const positions=useMemo(()=>{
const s=new Set();
(evalRes?.rows||[]).forEach(r=>{if(r.pos)s.add(r.pos);});
return Array.from(s).sort();
},[evalRes]);

const toggleSort=key=>{
if(sortKey===key)setSortDir(dir=>dir==='asc'?'desc':'asc');
else{setSortKey(key);setSortDir(key==='name'||key==='club'||key==='pos'?'asc':'desc');}
};

const filteredRows=useMemo(()=>{
if(!evalRes?.rows)return[];
const q=DevEngine.normKey(search);
const list=evalRes.rows.filter(r=>{
if(hideLow&&r.lowSample)return false;
if(posFilter!=='all'&&r.pos!==posFilter)return false;
if(q){
const hay=DevEngine.normKey(`${r.name} ${r.club} ${r.pos} ${r.nat}`);
if(!hay.includes(q))return false;
}
return true;
});
const dirMul=sortDir==='asc'?1:-1;
list.sort((a,b)=>{
const va=a[sortKey],vb=b[sortKey];
if(typeof va==='string'||typeof vb==='string')return String(va||'').localeCompare(String(vb||''),'pt-BR')*dirMul;
const na=typeof va==='number'&&Number.isFinite(va)?va:null;
const nb=typeof vb==='number'&&Number.isFinite(vb)?vb:null;
if(na===null&&nb===null)return 0;
if(na===null)return 1;
if(nb===null)return -1;
return(na-nb)*dirMul;
});
return list;
},[evalRes,search,posFilter,hideLow,sortKey,sortDir]);

const trajSeries=useMemo(()=>{
if(!snapshots.length||!trajIds.length)return[];
return DevEngine.buildTrajectorySeries(snapshots,trajIds,trajMetric);
},[snapshots,trajIds,trajMetric]);

const handleSaveSnapshot=async()=>{
if(!evalRes?.rows?.length||!activeDsId)return;
try{
const date=snapDate||new Date().toISOString().slice(0,10);
const label=snapLabel.trim()||`${activeSheet||'Elenco'} · ${date}`;
await DevEngine.saveSnapshot({datasetId:activeDsId,date,label,rows:evalRes.rows});
const updated=await DevEngine.listSnapshots(activeDsId);
setSnapshots(updated);
setSnapLabel('');
setMsg({kind:'ok',text:`Registro "${label}" salvo (${updated.length} temporada(s) no histórico).`});
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao salvar registro: '+(err?.message||err)});
}
};

const handleDeleteSnapshot=async id=>{
if(delSnapArm!==id){setDelSnapArm(id);return;}
setDelSnapArm('');
try{
await DevEngine.deleteSnapshot(id);
const updated=await DevEngine.listSnapshots(activeDsId);
setSnapshots(updated);
setMsg({kind:'ok',text:'Registro removido do histórico.'});
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao remover registro: '+(err?.message||err)});
}
};

const handleRenameDs=async()=>{
if(!activeDsId)return;
try{
await DevEngine.renameDataset(activeDsId,renameDraft);
setMsg({kind:'ok',text:'Planilha renomeada com sucesso.'});
await refreshAll(activeDsId);
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao renomear planilha: '+(err?.message||err)});
}
};

const handleDeleteDs=async id=>{
if(delDsArm!==id){setDelDsArm(id);return;}
setDelDsArm('');
try{
await DevEngine.deleteDataset(id);
setMsg({kind:'ok',text:'Planilha removida com sucesso.'});
await refreshAll('');
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao excluir planilha: '+(err?.message||err)});
}
};

const toggleTrajPlayer=id=>{
const sid=String(id);
setTrajIds(prev=>{
if(prev.includes(sid))return prev.filter(x=>x!==sid);
if(prev.length>=5){
setMsg({kind:'warn',text:'Selecione no máximo 5 jogadores simultâneos no gráfico de evolução.'});
return prev;
}
return[...prev,sid];
});
};

const dossierPlayer=useMemo(()=>evalRes?.rows?.find(r=>String(r.id)===String(dossierId))||null,[evalRes,dossierId]);

/* Consome foco vindo da Busca Rápida sem loop */
useEffect(()=>{
if(!focusTarget||focusTarget.motor!=='dev'||!dataset)return;
const targetSheet=focusTarget.sheetName&&dataset.sheetNames?.includes(focusTarget.sheetName)?focusTarget.sheetName:'';
if(targetSheet&&activeSheet!==targetSheet){
setActiveSheet(targetSheet);
setSubTab('ranking');
return;
}
if(!evalRes?.rows?.length)return;
const tid=String(focusTarget.id||'');
const tName=DevEngine.normKey(focusTarget.name||'');
const hit=evalRes.rows.find(r=>tid&&String(r.id)===tid)||evalRes.rows.find(r=>tName&&DevEngine.normKey(r.name)===tName);
setSubTab('ranking');
if(hit){
setDossierId(String(hit.id));
setMsg({kind:'info',text:`Jogador selecionado: ${hit.name}.`});
}
if(typeof onConsumeFocus==='function')onConsumeFocus();
},[focusTarget,dataset,activeSheet,evalRes]);

/* Exportação .xlsx nativa */
const handleExportXlsx=()=>{
if(typeof FluScoutOfflineXlsx!=='object'||!FluScoutOfflineXlsx){
setMsg({kind:'bad',text:'Exportador .xlsx indisponível neste momento.'});
return;
}
if(!evalRes?.rows?.length){
setMsg({kind:'warn',text:'Nenhum jogador carregado para exportar.'});
return;
}
const srcLabel=s=>s==='formula-js'?FluScoutGlossary.DEV.sources.js.label:s==='excel-cached'?FluScoutGlossary.DEV.sources.excel.label:FluScoutGlossary.DEV.sources.none.label;
const sheets=[{
name:'Desenvolvimento',
headers:FluScoutGlossary.XLSX_HEADERS.dev,
numStyles:[0,0,0,3,3,3,3,3,2,2,2,2,2,2,0,0,0],
rows:filteredRows.map(r=>[
r.name,r.club||'',r.pos||'',r.age,r.mins,r.ca,r.cp,r.cons,r.priceM,
r.j,r.ioa,r.ab,r.gap,r.ae,r.tierExcel||'',srcLabel(r.abSource),
Array.isArray(r.missingInputs)&&r.missingInputs.length?r.missingInputs.map(FluScoutGlossary.DEV.formatMissingInput).join(', '):''
])
}];
const alertRows=[];
evalRes.rows.forEach(r=>{
if(r.abDiff!==null&&Math.abs(r.abDiff)>0.05)alertRows.push(['Divergência de cálculo',r.name,r.club||'',`Recalculado ${r.abCalc} vs. planilha ${r.abExcel}`]);
if(Array.isArray(r.missingInputs)&&r.missingInputs.length)alertRows.push(['Campos ausentes',r.name,r.club||'',r.missingInputs.map(FluScoutGlossary.DEV.formatMissingInput).join(', ')]);
if(r.lowSample)alertRows.push(['Poucos minutos',r.name,r.club||'',`${r.mins??0} min (< ${cfg.minMins} min)`]);
});
if(alertRows.length>0){
sheets.push({
name:'Pontos de Atenção',
headers:FluScoutGlossary.XLSX_HEADERS.devAlerts,
rows:alertRows
});
}
if(snapshots.length>0){
sheets.push({
name:'Histórico',
headers:FluScoutGlossary.XLSX_HEADERS.devHistory,
numStyles:[0,0,0,2,2,2,2],
rows:snapshots.flatMap(sn=>(Array.isArray(sn.rows)?sn.rows:[]).map(r=>[
sn.date||'',sn.label||'',r.name,r.ab,r.ioa,r.j,r.ae
]))
});
}
const res=FluScoutOfflineXlsx.exportWorkbook({
filename:`desenvolvimento-${new Date().toISOString().slice(0,10)}.xlsx`,
sheets
});
if(res.ok){
setMsg({kind:'ok',text:`Planilha exportada: ${res.filename} (${res.sheetCount} aba(s) · ${(res.byteLength/1024).toFixed(1)} KB).`});
}else{
setMsg({kind:'bad',text:'Falha ao exportar planilha: '+(res.error||'erro desconhecido')});
}
};

const calcResult=useMemo(()=>{
const ca=DevEngine.parseDevNum(calcCA);
const cp=DevEngine.parseDevNum(calcCP);
const age=DevEngine.parseDevNum(calcAge);
const cons=DevEngine.parseDevNum(calcCons);
const priceM=DevEngine.parseDevNum(calcPrice);
return DevEngine.computeAB({ca,cp,age,cons,priceM});
},[calcCA,calcCP,calcAge,calcCons,calcPrice]);

const calcConsAdj=FluScoutGlossary.DEV.formatConsAdjustment(calcResult.fatorCons);
const sortMark=k=>sortKey===k?(sortDir==='asc'?'▲':'▼'):'';

/* Estado vazio limpo */
if(!loading&&!dataset){
return html`<div class="dev-shell">
 <div class="dev-empty">
  <span class="dev-kicker">Desenvolvimento</span>
  <h3>Importe sua planilha de desenvolvimento</h3>
  <p>Importe sua planilha de evolução (<b>.xlsx</b> ou <b>.csv</b>) para calcular o <b>Teto Realizável</b>, o <b>Índice de Oportunidade</b> e acompanhar o progresso do elenco ao longo das temporadas. Nenhum dado fictício é exibido antes da importação.</p>
  <div class="dev-controls">
   <label class="btn-primary btn-sm dev-file-lbl">
    <${Icon} name="upload" sz=${14}/> ${importing?'Importando…':'Importar planilha'}
    <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt" disabled=${importing} onChange=${handleImportFile} aria-label="Importar planilha de desenvolvimento"/>
   </label>
   <button class="btn-secondary btn-sm" onClick=${onOpenSettings}><${Icon} name="sliders" sz=${13}/> Gerenciar backups</button>
  </div>
  ${msg&&html`<div class=${'dev-msg '+msg.kind}>${msg.text}</div>`}
  <div class="dev-empty-grid">
   <div class="dev-empty-box">
    <b>Teto Realizável</b>
    <span>Estima até onde cada jogador pode chegar combinando potencial máximo, regularidade e curva etária.</span>
   </div>
   <div class="dev-empty-box">
    <b>Índice de Oportunidade</b>
    <span>Mede o equilíbrio entre a entrega atual do atleta e seu custo ou risco operacional no clube.</span>
   </div>
   <div class="dev-empty-box">
    <b>Histórico por Temporada</b>
    <span>Salve registros ao fim de cada janela para comparar a evolução real do plantel ao longo do tempo.</span>
   </div>
  </div>
 </div>
</div>`;
}

if(loading&&!dataset){
return html`<div class="dev-shell"><div class="dev-panel"><div class="dev-msg info">Carregando dados de desenvolvimento…</div></div></div>`;
}

const golden=evalRes?.golden;
const srcLabel=s=>s==='formula-js'?FluScoutGlossary.DEV.sources.js.label:s==='excel-cached'?FluScoutGlossary.DEV.sources.excel.label:FluScoutGlossary.DEV.sources.none.label;
const filledColsCount=(sheetRaw?.colCoverage||[]).filter(c=>!c.allNull).length;

return html`<div class="dev-shell">
 <div class="dev-topbar">
  <div class="dev-topbar-row">
   <div class="dev-brand">
    <span class="dev-kicker">Desenvolvimento · ${dataset.sourceFile}</span>
    <h2 class="dev-title">
     ${FluScoutGlossary.DEV.title}
     <span class="dev-pill info">${evalRes?.stats?.count??0} jogador(es)</span>
     ${(evalRes?.stats?.formulaAbCount||0)>0&&html`<span class="dev-pill ok" title=${FluScoutGlossary.DEV.sources.js.help}>${evalRes.stats.formulaAbCount} recalculado(s)</span>`}
     ${(evalRes?.alerts?.length||0)>0&&html`<span class="dev-pill warn">${evalRes.alerts.length} ponto(s) de atenção</span>`}
    </h2>
   </div>
   <div class="dev-controls">
    ${datasetsMeta.length>1&&html`<select class="dev-select" value=${activeDsId} onChange=${e=>setActiveDsId(e.target.value)} aria-label="Selecionar planilha de desenvolvimento">
     ${datasetsMeta.map(m=>html`<option key=${m.id} value=${m.id}>${m.label||m.sourceFile}</option>`)}
    </select>`}
    ${evalRes?.rows?.length>0&&html`<button class="btn-secondary btn-sm" onClick=${handleExportXlsx} title="Exportar tabela de desenvolvimento e pontos de atenção em .xlsx"><${Icon} name="download" sz=${13}/> Exportar .xlsx</button>`}
    <label class="btn-secondary btn-sm dev-file-lbl">
     <${Icon} name="upload" sz=${13}/> ${importing?'Lendo…':'Importar planilha'}
     <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt" disabled=${importing} onChange=${handleImportFile} aria-label="Importar nova planilha de desenvolvimento"/>
    </label>
   </div>
  </div>

  ${dataset.sheetNames.length>1&&html`<div class="dev-strip">
   ${dataset.sheetNames.map(s=>html`<button key=${s} class=${'dev-chip-tab'+(activeSheet===s?' on':'')} onClick=${()=>setActiveSheet(s)}>${s} <span class="dev-chip-cnt">${dataset.sheets[s]?.rows?.length??0}</span></button>`)}
  </div>`}

  <div class="dev-strip" role="tablist" aria-label="Seções de Desenvolvimento">
   ${DEV_SUBTABS.map(([id,lbl])=>html`<button key=${id} role="tab" aria-selected=${subTab===id} class=${'dev-chip-tab'+(subTab===id?' on':'')} onClick=${()=>setSubTab(id)}>
    ${lbl}
    ${id==='trajetoria'&&html`<span class="dev-chip-cnt">${snapshots.length}</span>`}
    ${id==='auditoria'&&evalRes?.stats?.diffCount>0&&html`<span class="dev-chip-cnt">${evalRes.stats.diffCount}</span>`}
   </button>`)}
  </div>
 </div>

 ${msg&&html`<div class=${'dev-msg '+msg.kind}>
  <${Icon} name=${msg.kind==='ok'?'check':msg.kind==='bad'?'alert':'info'} sz=${14}/>
  <div style=${{flex:1}}>${msg.text}</div>
  <button class="btn-ghost btn-sm" onClick=${()=>setMsg(null)} aria-label="Fechar aviso">×</button>
 </div>`}

 ${subTab==='ranking'&&html`<div class="dev-panel">
  <div class="dev-kpi-grid">
   <div class="dev-kpi" title=${dm.j.help}><span class="dev-kpi-lbl">${dm.j.label}</span><span class="dev-kpi-val" style=${{color:'#38bdf8'}}>${devFmt(evalRes.stats.avgJ,2)}</span><span class="dev-kpi-sub">Média do plantel</span></div>
   <div class="dev-kpi" title=${dm.ioa.help}><span class="dev-kpi-lbl">${dm.ioa.label}</span><span class="dev-kpi-val" style=${{color:'#fbbf24'}}>${devFmt(evalRes.stats.avgIOA,2)}</span><span class="dev-kpi-sub">Retorno sobre custo</span></div>
   <div class="dev-kpi" title=${dm.ab.help}><span class="dev-kpi-lbl">${dm.ab.label}</span><span class="dev-kpi-val" style=${{color:'#34d399'}}>${devFmt(evalRes.stats.avgAB,2)}</span><span class="dev-kpi-sub">${evalRes.stats.formulaAbCount} recalculado(s)</span></div>
   <div class="dev-kpi" title=${dm.gap.help}><span class="dev-kpi-lbl">${dm.gap.label}</span><span class="dev-kpi-val">${evalRes.stats.avgGap!==null?`${evalRes.stats.avgGap>=0?'+':''}${devFmt(evalRes.stats.avgGap,2)}`:'—'}</span><span class="dev-kpi-sub">${hasAE?`${dm.ae.label}: ${devFmt(evalRes.stats.avgAE,2)}`:'Diferença média teto − base'}</span></div>
  </div>

  <div class="dev-filters">
   <input class="dev-input dev-input-search" type="search" placeholder="Buscar jogador, clube ou posição…" value=${search} onChange=${e=>setSearch(e.target.value)} aria-label="Buscar jogador em desenvolvimento"/>
   <select class="dev-select" value=${posFilter} onChange=${e=>setPosFilter(e.target.value)} aria-label="Filtrar por posição">
    <option value="all">Todas as posições</option>
    ${positions.map(p=>html`<option key=${p} value=${p}>${p}</option>`)}
   </select>
   <label class="dev-check"><input type="checkbox" checked=${hideLow} onChange=${e=>setHideLow(e.target.checked)}/>Ocultar ${'<'}${cfg.minMins} min</label>
   <span class="dev-pill info">${filteredRows.length}/${evalRes.rows.length} exibidos</span>
  </div>

  <div class="dev-tbl-wrap">
   <table class="dev-tbl">
    <thead>
     <tr>
      <th class="sortable" onClick=${()=>toggleSort('name')}>Jogador ${sortMark('name')}</th>
      <th class="sortable" onClick=${()=>toggleSort('pos')}>Posição ${sortMark('pos')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('age')}>Idade ${sortMark('age')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('mins')}>Minutos ${sortMark('mins')}</th>
      <th class="num sortable" title=${dm.j.help} onClick=${()=>toggleSort('j')}>${dm.j.label} ${sortMark('j')}</th>
      <th class="num sortable" title=${dm.ioa.help} onClick=${()=>toggleSort('ioa')}>${dm.ioa.label} ${sortMark('ioa')}</th>
      <th class="num sortable" title=${dm.ab.help} onClick=${()=>toggleSort('ab')}>${dm.ab.label} ${sortMark('ab')}</th>
      <th class="num sortable" title=${dm.gap.help} onClick=${()=>toggleSort('gap')}>${dm.gap.short} ${sortMark('gap')}</th>
      ${hasAE&&html`<th class="num sortable" title=${dm.ae.help} onClick=${()=>toggleSort('ae')}>${dm.ae.label} ${sortMark('ae')}</th>`}
      <th>Status</th>
     </tr>
    </thead>
    <tbody>
     ${filteredRows.map(r=>html`<tr key=${r.id} onClick=${()=>setDossierId(r.id)} style=${{cursor:'pointer'}}>
      <td><div class="dev-player-cell"><span class="dev-player-name">${r.name}</span><span class="dev-player-meta">${r.club||'—'}${r.ca!==null||r.cp!==null?` · Atual ${r.ca??'—'} / Pot. ${r.cp??'—'}`:''}</span></div></td>
      <td>${r.pos||'—'}</td>
      <td class="num">${r.age??'—'}</td>
      <td class="num">${r.mins??'—'}</td>
      <td class="num" style=${{color:'#7dd3fc',fontWeight:700}}>${devFmt(r.j,2)}</td>
      <td class="num" style=${{color:'#fde68a',fontWeight:700}}>${devFmt(r.ioa,2)}</td>
      <td class="num" style=${{color:'#6ee7b7',fontWeight:800}}>${devFmt(r.ab,2)}</td>
      <td class="num">${r.gap!==null?`${r.gap>=0?'+':''}${devFmt(r.gap,2)}`:'—'}</td>
      ${hasAE&&html`<td class="num">${devFmt(r.ae,2)}</td>`}
      <td>
       <span class=${'dev-pill '+(r.abSource==='formula-js'?'ok':r.abSource==='excel-cached'?'warn':'bad')} title=${r.abSource==='formula-js'?FluScoutGlossary.DEV.sources.js.help:r.abSource==='excel-cached'?FluScoutGlossary.DEV.sources.excel.help:FluScoutGlossary.DEV.sources.none.help}>
        ${srcLabel(r.abSource)}
       </span>
      </td>
     </tr>`)}
     ${!filteredRows.length&&html`<tr><td colSpan=${hasAE?10:9} style=${{textAlign:'center',padding:16,color:'#94a3b8'}}>Nenhum jogador corresponde aos filtros ativos.</td></tr>`}
    </tbody>
   </table>
  </div>
 </div>`}

 ${subTab==='trajetoria'&&html`<div class="dev-panel">
  <div class="dev-panel-hd">
   <h3 class="dev-panel-title">Histórico de Temporadas & Evolução</h3>
   <div class="dev-controls">
    <input class="dev-input" type="date" value=${snapDate} onChange=${e=>setSnapDate(e.target.value)} aria-label="Data do registro"/>
    <input class="dev-input" type="text" placeholder="Nome da janela (ex.: Janela Julho)" value=${snapLabel} onChange=${e=>setSnapLabel(e.target.value)} aria-label="Rótulo da temporada"/>
    <button class="btn-primary btn-sm" onClick=${handleSaveSnapshot}>+ Salvar Registro</button>
   </div>
  </div>

  <div class="dev-filters">
   <label class="dev-check">Métrica:
    <select class="dev-select" value=${trajMetric} onChange=${e=>setTrajMetric(e.target.value)} aria-label="Métrica da evolução">
     <option value="ab">${dm.ab.label}</option>
     <option value="j">${dm.j.label}</option>
     <option value="ioa">${dm.ioa.label}</option>
     ${hasAE&&html`<option value="ae">${dm.ae.fullLabel}</option>`}
    </select>
   </label>
   <span class="dev-pill info">${trajIds.length}/5 jogadores selecionados</span>
  </div>

  <div class="dev-pick-grid">
   ${evalRes.rows.slice(0,24).map(r=>html`<button key=${r.id} class=${'dev-pick-btn'+(trajIds.includes(String(r.id))?' on':'')} onClick=${()=>toggleTrajPlayer(r.id)}>${r.name}</button>`)}
  </div>

  <${TrajectoryLineSVG}
   series=${trajSeries}
   xLabel="Data do Registro"
   title=${`Evolução de ${DEV_TR_LABELS[trajMetric]||dm.ab.label}`}
   exportMeta=${{title:`Evolução — ${DEV_TR_LABELS[trajMetric]||dm.ab.label}`,sub:`${dataset.sourceFile} · ${snapshots.length} registro(s)`,badge:'Desenvolvimento'}}
  />

  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Temporadas salvas (${snapshots.length})</h4>
   <div class="dev-list">
    ${snapshots.map(s=>html`<div key=${s.id} class="dev-list-item">
     <div style=${{display:'flex',flexDirection:'column',gap:2}}>
      <b style=${{fontSize:12.5,color:'#f8fafc'}}>${s.label}</b>
      <span style=${{fontSize:11,color:'#94a3b8'}}>${s.date||s.meta?.date} · ${s.meta?.rowCount??0} jogador(es)</span>
     </div>
     <div class="dev-controls">
      <button class=${'btn-sm '+(delSnapArm===s.id?'btn-danger':'btn-ghost')} onClick=${()=>handleDeleteSnapshot(s.id)}>${delSnapArm===s.id?'Confirmar':'Excluir'}</button>
      ${delSnapArm===s.id&&html`<button class="btn-ghost btn-sm" onClick=${()=>setDelSnapArm('')}>Cancelar</button>`}
     </div>
    </div>`)}
    ${!snapshots.length&&html`<div class="dev-msg info">Nenhum registro salvo ainda para esta planilha. Clique em <b>+ Salvar Registro</b> acima para iniciar o histórico.</div>`}
   </div>
  </div>
 </div>`}

 ${subTab==='evolucao'&&html`<div class="dev-panel">
  <div class="dev-grid-2">
   <${DevScatterSVG} rows=${evalRes.rows} xKey="j" yKey="ab" xLabel=${dm.j.label} yLabel=${dm.ab.label} onPickPlayer=${setDossierId} selectedId=${dossierId} title="Mapa de Potencial"/>
   <${DevGapBarSVG} rows=${evalRes.rows} onPickPlayer=${setDossierId} title="Maior Margem de Evolução (Top 12)"/>
  </div>
  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Pontos de Atenção (${evalRes.alerts.length})</h4>
   <div class="dev-list">
    ${evalRes.alerts.slice(0,30).map((a,i)=>html`<div key=${i} class="dev-alert-item">
     <div><span class=${'dev-pill '+a.kind}>${a.name}</span> <span style=${{marginLeft:6,color:'#e2e8f0'}}>${a.text}</span></div>
     <button class="dev-icon-btn" onClick=${()=>setDossierId(a.playerId)}>Ver dossiê</button>
    </div>`)}
    ${!evalRes.alerts.length&&html`<div class="dev-msg ok">Nenhum ponto de atenção detectado nesta aba.</div>`}
   </div>
  </div>
 </div>`}

 ${subTab==='auditoria'&&html`<div class="dev-panel">
  <div class=${'dev-msg '+(golden.status==='pass'?'ok':golden.status==='fail'?'bad':'info')}>
   <${Icon} name=${golden.status==='pass'?'check':golden.status==='fail'?'alert':'info'} sz=${15}/>
   <div>
    <b>Teste de Precisão do Modelo:</b> ${golden.status==='pending'
      ?'Modelo calibrado com parâmetros de referência. Importe uma planilha que contenha o jogador de referência para rodar a conferência automática.'
      :golden.message}
   </div>
  </div>

  <div class="dev-grid-2">
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Simulador de Potencial</h4>
    <p style=${{margin:0,fontSize:12,color:'#94a3b8'}}>Simule como idade, consistência e valor de mercado influenciam o Teto Realizável.</p>
    <div class="dev-grid-3">
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>${dm.ca.label}
      <input class="dev-input" type="text" value=${calcCA} onChange=${e=>setCalcCA(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>${dm.cp.label}
      <input class="dev-input" type="text" value=${calcCP} onChange=${e=>setCalcCP(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>Idade
      <input class="dev-input" type="text" value=${calcAge} onChange=${e=>setCalcAge(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>${dm.cons.label} (0–20)
      <input class="dev-input" type="text" value=${calcCons} onChange=${e=>setCalcCons(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>${dm.price.label} (M)
      <input class="dev-input" type="text" value=${calcPrice} onChange=${e=>setCalcPrice(e.target.value)}/>
     </label>
    </div>
    <div class="dev-msg info">
     <div>Ajuste de Consistência: <b>${calcConsAdj??'—'}</b> · Fator de Idade: <b>${calcResult.ageMult??'—'}</b> · Teto Realizável: <b>${calcResult.ab!==null?calcResult.ab.toFixed(2):'—'}</b>${calcResult.missingInputs.length?` · Faltando: ${calcResult.missingInputs.map(FluScoutGlossary.DEV.formatMissingInput).join(', ')}`:''}</div>
    </div>
   </div>

   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Leitura da Planilha</h4>
    <p style=${{margin:0,fontSize:12,color:'#cbd5e1'}}>${sheetRaw.formulaAudit?.note}</p>
    <div class="dev-controls">
     <span class="dev-pill ok">${evalRes.stats.formulaAbCount} recalculado(s)</span>
     <span class="dev-pill info">${filledColsCount}/${sheetRaw.colCoverage.length} colunas com dados</span>
     ${evalRes.stats.diffCount>0&&html`<span class="dev-pill warn">${evalRes.stats.diffCount} divergência(s) corrigida(s)</span>`}
    </div>
   </div>
  </div>

  <details class="dev-details">
   <summary><span>Ver detalhes técnicos da planilha e fórmulas</span><span class="dev-pill info">${sheetRaw.colCoverage.length} colunas · ${sheetRaw.formulaAudit?.formulaCount??0} fórmulas</span></summary>
   <div style=${{display:'flex',flexDirection:'column',gap:12}}>
    <div class="dev-code">fatorCons = 0.97 + 0.03 * (Math.min(20, Cons) / 20)\nAB = round2(min(300, 0.85*(300/(1+exp(-((CP*fatorCons)-164)/9)))*(0.9+0.1*min(1,CA/120))*ageMult + 0.15*max(0,AA)))</div>

    <div class="dev-msg info">
     <div>Referência de validação (${golden.expected.name}): J=${golden.expected.J.toFixed(2)}, IOA=${golden.expected.IOA.toFixed(2)}, AB=${golden.expected.AB.toFixed(2)} (±${golden.expected.tolerance}). Status atual: <b>${golden.status}</b>${golden.actual?` · abExcel=${golden.actual.abExcel??'—'}`:''}.</div>
    </div>

    <div class="dev-controls">
     <span class="dev-pill info">${sheetRaw.formulaAudit?.formulaCount??0} fórmulas lidas</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasJFormula?'ok':'')}>J: ${sheetRaw.formulaAudit?.hasJFormula?'OK':'—'}</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasABFormula?'ok':'')}>AB: ${sheetRaw.formulaAudit?.hasABFormula?'OK':'—'}</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasAEFormula?'ok':'')}>AE: ${sheetRaw.formulaAudit?.hasAEFormula?'OK':'—'}</span>
    </div>
    ${sheetRaw.formulaAudit?.sampleFormulas?.length>0&&html`<div class="dev-code">${sheetRaw.formulaAudit.sampleFormulas.map(f=>`${f.addr}: =${f.formula}`).join('\n')}</div>`}

    <div class="dev-tbl-wrap">
     <table class="dev-tbl">
      <thead><tr><th>Col</th><th>Cabeçalho</th><th>Papel Detectado</th><th class="num">Preenchidas</th><th class="num">%</th></tr></thead>
      <tbody>
       ${sheetRaw.colCoverage.map(c=>html`<tr key=${c.idx}>
        <td><b>${c.letter}</b></td><td>${c.header}</td><td>${FluScoutGlossary.DEV.resolveDevColLabel(c.role,c.header)}</td><td class="num">${c.nonNull}/${c.total}</td>
        <td class="num"><span class=${'dev-pill '+(c.allNull?'bad':c.pct<50?'warn':'ok')}>${c.pct}%</span></td>
       </tr>`)}
      </tbody>
     </table>
    </div>
   </div>
  </details>
 </div>`}

 ${subTab==='bases'&&html`<div class="dev-panel">
  <div class="dev-grid-2">
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Critérios de Avaliação</h4>
    <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Minutos mínimos para referência completa
     <input class="dev-input dev-input-sm" type="number" min="0" max="3000" value=${cfg.minMins} onChange=${e=>updateCfg({minMins:Number(e.target.value)||0})}/>
    </label>
    <p style=${{margin:0,fontSize:11.5,color:'#94a3b8'}}>Preferências salvas localmente para esta planilha, sem alterar os dados do seu elenco.</p>
   </div>
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Renomear Planilha Ativa</h4>
    <div class="dev-controls">
     <input class="dev-input" style=${{flex:'1 1 180px'}} value=${renameDraft} onChange=${e=>setRenameDraft(e.target.value)} aria-label="Novo nome da planilha"/>
     <button class="btn-secondary btn-sm" onClick=${handleRenameDs}>Salvar Nome</button>
    </div>
   </div>
  </div>

  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Planilhas Salvas (${datasetsMeta.length})</h4>
   <div class="dev-list">
    ${datasetsMeta.map(m=>html`<div key=${m.id} class=${'dev-list-item'+(m.id===activeDsId?' on':'')}>
     <div style=${{display:'flex',flexDirection:'column',gap:2,minWidth:0}}>
      <b style=${{fontSize:12.5,color:'#f8fafc'}}>${m.label||m.sourceFile}</b>
      <span style=${{fontSize:11,color:'#94a3b8'}}>${m.meta?.sheetCount??0} aba(s) · ${m.meta?.totalRows??0} jogador(es) · ${SharedFinanceCodec.formatBytes(m.meta?.byteSize||0)}</span>
     </div>
     <div class="dev-controls">
      ${m.id!==activeDsId&&html`<button class="btn-secondary btn-sm" onClick=${()=>setActiveDsId(m.id)}>Ativar</button>`}
      <button class=${'btn-sm '+(delDsArm===m.id?'btn-danger':'btn-ghost')} onClick=${()=>handleDeleteDs(m.id)}>${delDsArm===m.id?'Confirmar Exclusão':'Excluir'}</button>
      ${delDsArm===m.id&&html`<button class="btn-ghost btn-sm" onClick=${()=>setDelDsArm('')}>Cancelar</button>`}
     </div>
    </div>`)}
   </div>
  </div>
 </div>`}

 <${DevDossierModal} player=${dossierPlayer} snapshots=${snapshots} onClose=${()=>setDossierId(null)}/>
</div>`;
}
