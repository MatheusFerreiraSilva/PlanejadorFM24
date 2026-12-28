/* Workspace [DEV IOA] — Desenvolvimento de Jogadores (FLU SCOUT 7.5.1) — R4 / E2
 * Montado em Formação → Desenvolvimento. Zero window.alert/window.confirm, zero localStorage.
 */
const DEV_SUBTABS=Object.freeze([
['ranking','Visão Geral & Ranking'],
['trajetoria','Trajetória & Snapshots'],
['evolucao','Evolução J × AB & Potencial'],
['auditoria','Auditoria & Golden Test'],
['bases','Bases & Configurações']
]);

function DevDossierModal({player,snapshots,onClose}){
if(!player)return null;
const traj=useMemo(()=>{
if(!snapshots?.length)return[];
return DevEngine.buildTrajectorySeries(snapshots,[player.id],'ab',['#34d399']);
},[snapshots,player.id]);

return html`<div class="dev-modal-bg" onClick=${onClose} role="dialog" aria-modal="true" aria-label=${`Dossiê de desenvolvimento de ${player.name}`}>
 <div class="dev-modal" onClick=${e=>e.stopPropagation()}>
  <div class="dev-modal-hd">
   <div style=${{display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
    <span class="dev-kicker">[DEV IOA] · Dossiê · FLU SCOUT 7.5.1</span>
    <h3 style=${{margin:0,fontSize:19,fontWeight:800,color:'#f8fafc'}}>${player.name}</h3>
    <div style=${{fontSize:12,color:'#94a3b8'}}>
     ${player.club||'Sem clube'} · ${player.pos||'—'} · ${player.age??'—'} anos · ${player.nat||'—'} · ${player.mins??'—'} min
    </div>
   </div>
   <button class="btn-ghost btn-sm" onClick=${onClose} aria-label="Fechar dossiê"><${Icon} name="close" sz=${15}/></button>
  </div>

  <div class="dev-kpi-grid">
   <div class="dev-kpi"><span class="dev-kpi-lbl">Projeção Venda (J)</span><span class="dev-kpi-val" style=${{color:'#38bdf8'}}>${devFmt(player.j,2)}</span><span class="dev-kpi-sub">${player.jSource==='formula-js'?'Sigmoide JS':player.jSource==='excel-cached'?'Célula Excel':'Ausente'}</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">IOA (J / max(K,0,1))</span><span class="dev-kpi-val" style=${{color:'#fbbf24'}}>${devFmt(player.ioa,2)}</span><span class="dev-kpi-sub">${player.K!==null?`K = ${devFmt(player.K,2)}`:'Oportunidade'}</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Valor Favorável (AB)</span><span class="dev-kpi-val" style=${{color:'#34d399'}}>${devFmt(player.ab,2)}</span><span class="dev-kpi-sub">${player.abSource==='formula-js'?'Sigmoide JS (C.P.)':player.abSource==='excel-cached'?'Célula Excel':'Ausente (null)'}</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Indicador (AE)</span><span class="dev-kpi-val">${devFmt(player.ae,2)}</span><span class="dev-kpi-sub">Ausente em Planilha1</span></div>
  </div>

  <div class="dev-grid-3">
   <div class="dev-kpi"><span class="dev-kpi-lbl">C.A. / C.P. (col R)</span><span class="dev-kpi-val" style=${{fontSize:16}}>${player.ca??'—'} / ${player.cp??'—'}</span><span class="dev-kpi-sub">G=${player.G??'—'} · H=${player.H??'—'}</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Cons / fatorCons</span><span class="dev-kpi-val" style=${{fontSize:16}}>${player.cons??'—'} / ${player.fatorCons!==null?player.fatorCons.toFixed(4):'—'}</span><span class="dev-kpi-sub">E=${player.E??'—'} · F=${player.F??'—'}</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">AA / Gap (AB − J)</span><span class="dev-kpi-val" style=${{fontSize:16}}>${devFmt(player.aa,2)} / ${player.gap!==null?`${player.gap>=0?'+':''}${devFmt(player.gap,2)}`:'—'}</span><span class="dev-kpi-sub">Preço M: ${player.priceM!==null?devFmt(player.priceM,2):'—'}</span></div>
  </div>

  ${player.missingInputs?.length>0&&html`<div class="dev-msg warn"><${Icon} name="alert" sz=${14}/><div><b>Insumos ausentes (mantidos null):</b> ${player.missingInputs.join(', ')}. Nenhum valor padrão foi inventado.</div></div>`}
  ${player.abDiff!==null&&html`<div class=${'dev-msg '+(Math.abs(player.abDiff)<=0.01?'ok':'bad')}><${Icon} name=${Math.abs(player.abDiff)<=0.01?'check':'alert'} sz=${14}/><div>Auditoria AB (JS vs Excel): <b>${player.abCalc?.toFixed(2)}</b> vs <b>${player.abExcel?.toFixed(2)}</b> (Δ ${player.abDiff>=0?'+':''}${player.abDiff.toFixed(2)}). ${player.abExcel===0.03?'Na planilha original, AB2 usa AA2 no lugar de R2 (C.P.).':''}</div></div>`}

  ${snapshots?.length>0&&html`<${TrajectoryLineSVG} series=${traj} title=${`Trajetória AB — ${player.name}`} xLabel="Snapshots salvos" height=${240}/>`}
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

/* Trajetória & Snapshots */
const[snapDate,setSnapDate]=useState(()=>new Date().toISOString().slice(0,10));
const[snapLabel,setSnapLabel]=useState('');
const[trajMetric,setTrajMetric]=useState('ab');
const[trajIds,setTrajIds]=useState([]);
const[delSnapArm,setDelSnapArm]=useState('');

/* Bases rename / delete inline */
const[renameDraft,setRenameDraft]=useState('');
const[delDsArm,setDelDsArm]=useState('');

/* Simulador manual das fórmulas sigmoides reais [DEV IOA] */
const[calcCA,setCalcCA]=useState('83');
const[calcCP,setCalcCP]=useState('164');
const[calcAge,setCalcAge]=useState('18');
const[calcCons,setCalcCons]=useState('7');
const[calcPrice,setCalcPrice]=useState('0,22');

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
setMsg({kind:'bad',text:'Falha ao ler bases [DEV IOA] no HubDB: '+(err?.message||err)});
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
if(!cancelled)setMsg({kind:'bad',text:'Erro ao carregar base de desenvolvimento: '+(err?.message||err)});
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
setMsg({kind:'info',text:`Lendo "${file.name}"${/\.(xlsx|xlsm|xls|ods)$/i.test(file.name)?' (carregando SheetJS sob demanda…)':' (parser offline nativo)…'}`});
try{
const parsed=await SheetJSLoader.readWorkbook(file);
const ds=DevEngine.ingestWorkbook(parsed);
if(!ds.sheetNames.length){
setMsg({kind:'bad',text:'Nenhuma aba válida com atletas foi encontrada neste arquivo.'});
return;
}
await DevEngine.saveDatasetToHub(ds);
setMsg({kind:'ok',text:`Base "${ds.sourceFile}" importada em dev_raw_datasets (${ds.sheetNames.length} aba(s), ${ds.totalRows} atleta(s)). Zero impacto em pe_plans_fm24.`});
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

/* Seleciona automaticamente até 3 atletas com dados para pré-popular seletor de trajetória */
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
setMsg({kind:'ok',text:`Snapshot "${label}" salvo em hub_snapshots (${updated.length} total nesta base).`});
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao salvar snapshot: '+(err?.message||err)});
}
};

const handleDeleteSnapshot=async id=>{
if(delSnapArm!==id){setDelSnapArm(id);return;}
setDelSnapArm('');
try{
await DevEngine.deleteSnapshot(id);
const updated=await DevEngine.listSnapshots(activeDsId);
setSnapshots(updated);
setMsg({kind:'ok',text:'Snapshot removido do HubDB.'});
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao remover snapshot: '+(err?.message||err)});
}
};

const handleRenameDs=async()=>{
if(!activeDsId)return;
try{
await DevEngine.renameDataset(activeDsId,renameDraft);
setMsg({kind:'ok',text:'Base renomeada no HubDB.'});
await refreshAll(activeDsId);
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao renomear base: '+(err?.message||err)});
}
};

const handleDeleteDs=async id=>{
if(delDsArm!==id){setDelDsArm(id);return;}
setDelDsArm('');
try{
await DevEngine.deleteDataset(id);
setMsg({kind:'ok',text:'Base e caches associados removidos do HubDB.'});
await refreshAll('');
if(bumpHub)bumpHub();
}catch(err){
setMsg({kind:'bad',text:'Erro ao excluir base: '+(err?.message||err)});
}
};

const toggleTrajPlayer=id=>{
const sid=String(id);
setTrajIds(prev=>{
if(prev.includes(sid))return prev.filter(x=>x!==sid);
if(prev.length>=5){
setMsg({kind:'warn',text:'Selecione no máximo 5 atletas simultâneos no gráfico de trajetória.'});
return prev;
}
return[...prev,sid];
});
};

const dossierPlayer=useMemo(()=>evalRes?.rows?.find(r=>String(r.id)===String(dossierId))||null,[evalRes,dossierId]);

/* Consome foco vindo do CommandPortal (Ctrl+K) sem loop */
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
setMsg({kind:'info',text:`Foco via CommandPortal: ${hit.name}.`});
}
if(typeof onConsumeFocus==='function')onConsumeFocus();
},[focusTarget,dataset,activeSheet,evalRes]);

/* Exportação OOXML .xlsx 100% offline (zero SheetJS / zero CDN) */
const handleExportXlsx=()=>{
if(typeof FluScoutOfflineXlsx!=='object'||!FluScoutOfflineXlsx){
setMsg({kind:'bad',text:'Exportador offline .xlsx indisponível neste carregamento.'});
return;
}
if(!evalRes?.rows?.length){
setMsg({kind:'warn',text:'Nenhum atleta carregado em [DEV IOA] para exportar.'});
return;
}
const sheets=[{
name:'Ranking DEV IOA',
headers:['ID','Atleta','Clube','Posição','Idade','Min','CA','CP','J','IOA','AB JS','abExcel','abDiff','Origem AB','E','F','G','H','K','AA','fatorCons','ageMult','AE','Rating Num','tierExcel','missingInputs'],
numStyles:[0,0,0,0,3,3,3,3,2,2,2,2,2,0,2,2,2,2,2,2,2,2,2,2,0,0],
rows:filteredRows.map(r=>[
r.id,r.name,r.club||'',r.pos||'',r.age,r.mins,r.ca,r.cp,
r.j,r.ioa,r.abCalc,r.abExcel,r.abDiff,r.abSource||'',
r.E,r.F,r.G,r.H,r.K,r.aa,r.fatorCons,r.ageMult,r.ae,
r.rating,r.tierExcel||'',
Array.isArray(r.missingInputs)&&r.missingInputs.length?r.missingInputs.join(', '):''
])
}];
const alertRows=[];
evalRes.rows.forEach(r=>{
if(r.abDiff!==null&&Math.abs(r.abDiff)>0.05)alertRows.push([r.id,r.name,'Divergência AB vs Excel',`JS ${r.abCalc} vs Excel ${r.abExcel} (Δ ${r.abDiff})`]);
if(Array.isArray(r.missingInputs)&&r.missingInputs.length)alertRows.push([r.id,r.name,'Inputs Ausentes',r.missingInputs.join(', ')]);
if(r.lowSample)alertRows.push([r.id,r.name,'Amostra Baixa',`${r.mins??0} min (< ${cfg.minMins})`]);
});
if(alertRows.length>0){
sheets.push({
name:'Alertas & Auditoria',
headers:['ID','Atleta','Tipo','Detalhe'],
rows:alertRows
});
}
if(snapshots.length>0){
sheets.push({
name:'Snapshots',
headers:['Data','Rótulo','ID Atleta','Atleta','AB','IOA','J','AE'],
numStyles:[0,0,0,0,2,2,2,2],
rows:snapshots.flatMap(sn=>(Array.isArray(sn.rows)?sn.rows:[]).map(r=>[
sn.date||'',sn.label||'',r.id,r.name,r.ab,r.ioa,r.j,r.ae
]))
});
}
const res=FluScoutOfflineXlsx.exportWorkbook({
filename:`flu-scout-dev-ioa-${new Date().toISOString().slice(0,10)}.xlsx`,
sheets
});
if(res.ok){
setMsg({kind:'ok',text:`Exportado "${res.filename}" (${res.sheetCount} aba(s), ${res.rowCount} linha(s), ${(res.byteLength/1024).toFixed(1)} KB · offline sem SheetJS).`});
}else{
setMsg({kind:'bad',text:'Falha ao exportar .xlsx: '+(res.error||'erro desconhecido')});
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

const sortMark=k=>sortKey===k?(sortDir==='asc'?'▲':'▼'):'';

/* Estado vazio honesto */
if(!loading&&!dataset){
return html`<div class="dev-shell">
 <div class="dev-empty">
  <span class="dev-kicker"><span class="dev-pill eng">[DEV IOA]</span> FLU SCOUT 7.5.1 · Desenvolvimento de Jogadores</span>
  <h3>Importe sua planilha de Desenvolvimento (zero dados fictícios)</h3>
  <p>Nenhuma base está armazenada em <b>dev_raw_datasets</b>. Importe o arquivo real <b>Desenvolvimento de Jogadores.xlsx</b> (ou CSV/TSV equivalente) para calcular <b>J</b>, <b>IOA</b>, <b>AB</b> (fórmula travada sobre C.P. col R), <b>AE</b> e salvar snapshots datados com <b>TrajectoryLineSVG</b>. O motor <b>SheetJS</b> é carregado sob demanda apenas ao importar Excel.</p>
  <div class="dev-controls">
   <label class="btn-primary btn-sm dev-file-lbl">
    <${Icon} name="upload" sz=${14}/> ${importing?'Importando…':'Importar .xlsx / .csv'}
    <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt" disabled=${importing} onChange=${handleImportFile} aria-label="Importar planilha de desenvolvimento"/>
   </label>
   <button class="btn-secondary btn-sm" onClick=${onOpenSettings}><${Icon} name="sliders" sz=${13}/> Abrir Backup & Bases do Hub</button>
  </div>
  ${msg&&html`<div class=${'dev-msg '+msg.kind}>${msg.text}</div>`}
  <div class="dev-empty-grid">
   <div class="dev-empty-box">
    <b>Fórmula Sigmoide AB (JS)</b>
    <span>Recalculada em JS puro sobre <b>C.P. × fatorCons</b> (corrigindo o bug <b>AB2→AA2</b> do Excel) com <b>fatorCons = 0,97 + 0,03 × (min(20, Cons) / 20)</b> e piso <b>+0,15 × I</b>.</span>
   </div>
   <div class="dev-empty-box">
    <b>Golden Test: Sutton-Bangura</b>
    <span><span class="dev-pill warn">PENDENTE DE FIXTURE REAL</span><br/>A planilha real ainda não está no workspace. Ao importá-la, validamos em JS: <b>J = 61,24</b>, <b>IOA = 100,39</b> e <b>AB = 101,88</b> (±0,01).</span>
   </div>
   <div class="dev-empty-box">
    <b>Persistência Isolada</b>
    <span>Dados salvos exclusivamente em <b>IndexedDB (pe_hub_db_v1)</b> — stores <b>dev_raw_datasets</b> e <b>hub_snapshots</b>. Zero toque em <b>pe_plans_fm24</b>.</span>
   </div>
  </div>
 </div>
</div>`;
}

if(loading&&!dataset){
return html`<div class="dev-shell"><div class="dev-panel"><div class="dev-msg info">Carregando bases [DEV IOA] do HubDB…</div></div></div>`;
}

const golden=evalRes?.golden;

return html`<div class="dev-shell">
 <div class="dev-topbar">
  <div class="dev-topbar-row">
   <div class="dev-brand">
    <span class="dev-kicker"><span class="dev-pill eng">[DEV IOA]</span> FLU SCOUT 7.5.1 · ${dataset.sourceFile}</span>
    <h2 class="dev-title">
     Desenvolvimento de Jogadores
     <span class="dev-pill info">${evalRes?.stats?.count??0} atleta(s)</span>
     <span class=${'dev-pill '+(golden?.status==='pass'?'ok':golden?.status==='fail'?'bad':'warn')}>
      Golden: ${golden?.status==='pass'?'PASS':golden?.status==='fail'?'DIVERGÊNCIA':golden?.status==='incomplete'?'INCOMPLETO':'PENDENTE FIXTURE'}
     </span>
    </h2>
   </div>
   <div class="dev-controls">
    ${datasetsMeta.length>1&&html`<select class="dev-select" value=${activeDsId} onChange=${e=>setActiveDsId(e.target.value)} aria-label="Selecionar base de desenvolvimento">
     ${datasetsMeta.map(m=>html`<option key=${m.id} value=${m.id}>${m.label||m.sourceFile}</option>`)}
    </select>`}
    ${evalRes?.rows?.length>0&&html`<button class="btn-secondary btn-sm" onClick=${handleExportXlsx} title="Exportar Ranking [DEV IOA], Alertas e Snapshots em .xlsx offline"><${Icon} name="download" sz=${13}/> Exportar .xlsx</button>`}
    <label class="btn-secondary btn-sm dev-file-lbl">
     <${Icon} name="upload" sz=${13}/> ${importing?'Lendo…':'Importar Base'}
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
   <div class="dev-kpi"><span class="dev-kpi-lbl">Média J (Base)</span><span class="dev-kpi-val" style=${{color:'#38bdf8'}}>${devFmt(evalRes.stats.avgJ,2)}</span><span class="dev-kpi-sub">Preservado intacto</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Média IOA</span><span class="dev-kpi-val" style=${{color:'#fbbf24'}}>${devFmt(evalRes.stats.avgIOA,2)}</span><span class="dev-kpi-sub">Evolução / aproveit.</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Média AB</span><span class="dev-kpi-val" style=${{color:'#34d399'}}>${devFmt(evalRes.stats.avgAB,2)}</span><span class="dev-kpi-sub">${evalRes.stats.formulaAbCount} via fórmula JS</span></div>
   <div class="dev-kpi"><span class="dev-kpi-lbl">Gap Médio (AB − J)</span><span class="dev-kpi-val">${evalRes.stats.avgGap!==null?`${evalRes.stats.avgGap>=0?'+':''}${devFmt(evalRes.stats.avgGap,2)}`:'—'}</span><span class="dev-kpi-sub">AE médio: ${devFmt(evalRes.stats.avgAE,2)}</span></div>
  </div>

  <div class="dev-filters">
   <input class="dev-input dev-input-search" type="search" placeholder="Buscar atleta, clube ou posição…" value=${search} onChange=${e=>setSearch(e.target.value)} aria-label="Buscar atleta em desenvolvimento"/>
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
      <th class="sortable" onClick=${()=>toggleSort('name')}>Atleta ${sortMark('name')}</th>
      <th class="sortable" onClick=${()=>toggleSort('pos')}>Pos ${sortMark('pos')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('age')}>Id. ${sortMark('age')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('mins')}>Min ${sortMark('mins')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('j')}>J ${sortMark('j')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('ioa')}>IOA ${sortMark('ioa')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('ab')}>AB ${sortMark('ab')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('gap')}>AB−J ${sortMark('gap')}</th>
      <th class="num sortable" onClick=${()=>toggleSort('ae')}>AE ${sortMark('ae')}</th>
      <th>Status</th>
     </tr>
    </thead>
    <tbody>
     ${filteredRows.map(r=>html`<tr key=${r.id} onClick=${()=>setDossierId(r.id)} style=${{cursor:'pointer'}}>
      <td><div class="dev-player-cell"><span class="dev-player-name">${r.name}</span><span class="dev-player-meta">${r.club||'—'}${r.ca!==null||r.cp!==null?` · CA ${r.ca??'—'}/CP ${r.cp??'—'}`:''}</span></div></td>
      <td>${r.pos||'—'}</td>
      <td class="num">${r.age??'—'}</td>
      <td class="num">${r.mins??'—'}</td>
      <td class="num" style=${{color:'#7dd3fc',fontWeight:700}}>${devFmt(r.j,2)}</td>
      <td class="num" style=${{color:'#fde68a',fontWeight:700}}>${devFmt(r.ioa,2)}</td>
      <td class="num" style=${{color:'#6ee7b7',fontWeight:800}}>${devFmt(r.ab,2)}</td>
      <td class="num">${r.gap!==null?`${r.gap>=0?'+':''}${devFmt(r.gap,2)}`:'—'}</td>
      <td class="num">${devFmt(r.ae,2)}</td>
      <td>
       <span class=${'dev-pill '+(r.abSource==='formula-js'?'ok':r.abSource==='excel-cached'?'warn':'bad')}>
        ${r.abSource==='formula-js'?'JS':r.abSource==='excel-cached'?'Excel':'null'}
       </span>
      </td>
     </tr>`)}
     ${!filteredRows.length&&html`<tr><td colSpan="10" style=${{textAlign:'center',padding:16,color:'#94a3b8'}}>Nenhum atleta corresponde aos filtros ativos.</td></tr>`}
    </tbody>
   </table>
  </div>
 </div>`}

 ${subTab==='trajetoria'&&html`<div class="dev-panel">
  <div class="dev-panel-hd">
   <h3 class="dev-panel-title">Snapshots Datados & Trajetória (hub_snapshots)</h3>
   <div class="dev-controls">
    <input class="dev-input" type="date" value=${snapDate} onChange=${e=>setSnapDate(e.target.value)} aria-label="Data do snapshot"/>
    <input class="dev-input" type="text" placeholder="Rótulo opcional (ex.: Janela Jul)" value=${snapLabel} onChange=${e=>setSnapLabel(e.target.value)} aria-label="Rótulo do snapshot"/>
    <button class="btn-primary btn-sm" onClick=${handleSaveSnapshot}>+ Salvar Snapshot</button>
   </div>
  </div>

  <div class="dev-filters">
   <label class="dev-check">Métrica:
    <select class="dev-select" value=${trajMetric} onChange=${e=>setTrajMetric(e.target.value)} aria-label="Métrica da trajetória">
     <option value="ab">AB (Potencial ajustado)</option>
     <option value="j">J (Índice base)</option>
     <option value="ioa">IOA (Evolução / aprov.)</option>
     <option value="ae">AE (Complementar)</option>
    </select>
   </label>
   <span class="dev-pill info">${trajIds.length}/5 atletas selecionados</span>
  </div>

  <div class="dev-pick-grid">
   ${evalRes.rows.slice(0,24).map(r=>html`<button key=${r.id} class=${'dev-pick-btn'+(trajIds.includes(String(r.id))?' on':'')} onClick=${()=>toggleTrajPlayer(r.id)}>${r.name}</button>`)}
  </div>

  <${TrajectoryLineSVG}
   series=${trajSeries}
   xLabel="Data do Snapshot"
   title=${`TrajectoryLineSVG — Evolução de ${trajMetric.toUpperCase()}`}
   exportMeta=${{title:`Trajetória ${trajMetric.toUpperCase()}`,sub:`${dataset.sourceFile} · ${snapshots.length} snapshot(s)`,badge:'[DEV IOA]'}}
  />

  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Snapshots salvos (${snapshots.length})</h4>
   <div class="dev-list">
    ${snapshots.map(s=>html`<div key=${s.id} class="dev-list-item">
     <div style=${{display:'flex',flexDirection:'column',gap:2}}>
      <b style=${{fontSize:12.5,color:'#f8fafc'}}>${s.label}</b>
      <span style=${{fontSize:11,color:'#94a3b8'}}>${s.date||s.meta?.date} · ${s.meta?.rowCount??0} atleta(s) · ${SharedFinanceCodec.formatBytes(s.meta?.byteSize||0)}</span>
     </div>
     <div class="dev-controls">
      <button class=${'btn-sm '+(delSnapArm===s.id?'btn-danger':'btn-ghost')} onClick=${()=>handleDeleteSnapshot(s.id)}>${delSnapArm===s.id?'Confirmar':'Excluir'}</button>
      ${delSnapArm===s.id&&html`<button class="btn-ghost btn-sm" onClick=${()=>setDelSnapArm('')}>Cancelar</button>`}
     </div>
    </div>`)}
    ${!snapshots.length&&html`<div class="dev-msg info">Nenhum snapshot salvo ainda para esta base. Clique em <b>+ Salvar Snapshot</b> acima para iniciar o histórico real.</div>`}
   </div>
  </div>
 </div>`}

 ${subTab==='evolucao'&&html`<div class="dev-panel">
  <div class="dev-grid-2">
   <${DevScatterSVG} rows=${evalRes.rows} xKey="j" yKey="ab" xLabel="Índice J (Base)" yLabel="AB (Ajustado sobre C.P.)" onPickPlayer=${setDossierId} selectedId=${dossierId} title="Dispersão J × AB"/>
   <${DevGapBarSVG} rows=${evalRes.rows} onPickPlayer=${setDossierId} title="Gap de Evolução (AB − J)"/>
  </div>
  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Alertas Acionáveis (${evalRes.alerts.length})</h4>
   <div class="dev-list">
    ${evalRes.alerts.slice(0,30).map((a,i)=>html`<div key=${i} class="dev-alert-item">
     <div><span class=${'dev-pill '+a.kind}>${a.name}</span> <span style=${{marginLeft:6,color:'#e2e8f0'}}>${a.text}</span></div>
     <button class="dev-icon-btn" onClick=${()=>setDossierId(a.playerId)}>Ver dossiê</button>
    </div>`)}
    ${!evalRes.alerts.length&&html`<div class="dev-msg ok">Nenhum alerta acionável detectado nesta aba.</div>`}
   </div>
  </div>
 </div>`}

 ${subTab==='auditoria'&&html`<div class="dev-panel">
  <div class=${'dev-msg '+(golden.status==='pass'?'ok':golden.status==='fail'?'bad':'warn')}>
   <${Icon} name=${golden.status==='pass'?'check':'alert'} sz=${15}/>
   <div>
    <b>Golden Test (Sutton-Bangura · J = 61,24 · IOA = 100,39 · AB = 101,88 ±0,01):</b> ${golden.message}
   </div>
  </div>

  <div class="dev-grid-2">
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Fórmula Sigmoide AB & Conferência Manual</h4>
    <div class="dev-code">fatorCons = 0.97 + 0.03 * (Math.min(20, Cons) / 20)\nAB = round2(min(300, 0.85*(300/(1+exp(-((CP*fatorCons)-164)/9)))*(0.9+0.1*min(1,CA/120))*ageMult + 0.15*max(0,I)))</div>
    <div class="dev-grid-3">
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>CA
      <input class="dev-input" type="text" value=${calcCA} onChange=${e=>setCalcCA(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>CP (col R)
      <input class="dev-input" type="text" value=${calcCP} onChange=${e=>setCalcCP(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>Idade
      <input class="dev-input" type="text" value=${calcAge} onChange=${e=>setCalcAge(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>Cons (0–20)
      <input class="dev-input" type="text" value=${calcCons} onChange=${e=>setCalcCons(e.target.value)}/>
     </label>
     <label style=${{fontSize:11,color:'#94a3b8',display:'flex',flexDirection:'column',gap:3}}>Preço (M) / I
      <input class="dev-input" type="text" value=${calcPrice} onChange=${e=>setCalcPrice(e.target.value)}/>
     </label>
    </div>
    <div class="dev-msg info">
     <div>fatorCons: <b>${calcResult.fatorCons!==null?calcResult.fatorCons.toFixed(6):'null'}</b> · ageMult: <b>${calcResult.ageMult??'—'}</b> · AB: <b>${calcResult.ab!==null?calcResult.ab.toFixed(2):'null'}</b>${calcResult.missingInputs.length?` · Faltando: ${calcResult.missingInputs.join(', ')}`:''}</div>
    </div>
   </div>

   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Auditoria de Fórmulas Excel</h4>
    <p style=${{margin:0,fontSize:12,color:'#cbd5e1'}}>${sheetRaw.formulaAudit?.note}</p>
    <div class="dev-controls">
     <span class="dev-pill info">${sheetRaw.formulaAudit?.formulaCount??0} fórmulas lidas</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasJFormula?'ok':'')}>J: ${sheetRaw.formulaAudit?.hasJFormula?'OK':'—'}</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasABFormula?'ok':'')}>AB: ${sheetRaw.formulaAudit?.hasABFormula?'OK':'—'}</span>
     <span class=${'dev-pill '+(sheetRaw.formulaAudit?.hasAEFormula?'ok':'')}>AE: ${sheetRaw.formulaAudit?.hasAEFormula?'OK':'—'}</span>
    </div>
    ${sheetRaw.formulaAudit?.sampleFormulas?.length>0&&html`<div class="dev-code">${sheetRaw.formulaAudit.sampleFormulas.map(f=>`${f.addr}: =${f.formula}`).join('\n')}</div>`}
   </div>
  </div>

  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Cobertura de Colunas (${sheetRaw.colCoverage.length})</h4>
   <div class="dev-tbl-wrap">
    <table class="dev-tbl">
     <thead><tr><th>Col</th><th>Cabeçalho</th><th>Papel Detectado</th><th class="num">Preenchidas</th><th class="num">%</th></tr></thead>
     <tbody>
      ${sheetRaw.colCoverage.map(c=>html`<tr key=${c.idx}>
       <td><b>${c.letter}</b></td><td>${c.header}</td><td>${c.role||'—'}</td><td class="num">${c.nonNull}/${c.total}</td>
       <td class="num"><span class=${'dev-pill '+(c.allNull?'bad':c.pct<50?'warn':'ok')}>${c.pct}%</span></td>
      </tr>`)}
     </tbody>
    </table>
   </div>
  </div>
 </div>`}

 ${subTab==='bases'&&html`<div class="dev-panel">
  <div class="dev-grid-2">
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Parâmetros [DEV IOA]</h4>
    <label style=${{fontSize:12,display:'flex',flexDirection:'column',gap:4}}>Minutagem mínima (amostra confiável)
     <input class="dev-input dev-input-sm" type="number" min="0" max="3000" value=${cfg.minMins} onChange=${e=>updateCfg({minMins:Number(e.target.value)||0})}/>
    </label>
    <p style=${{margin:0,fontSize:11.5,color:'#94a3b8'}}>Configurações persistidas em <b>hub_caches</b> (IndexedDB). Zero escrita em <b>localStorage</b>.</p>
   </div>
   <div class="dev-panel" style=${{padding:12}}>
    <h4 class="dev-panel-title">Renomear Base Ativa</h4>
    <div class="dev-controls">
     <input class="dev-input" style=${{flex:'1 1 180px'}} value=${renameDraft} onChange=${e=>setRenameDraft(e.target.value)} aria-label="Novo nome da base"/>
     <button class="btn-secondary btn-sm" onClick=${handleRenameDs}>Salvar Nome</button>
    </div>
   </div>
  </div>

  <div class="dev-panel" style=${{padding:12}}>
   <h4 class="dev-panel-title">Bases armazenadas em dev_raw_datasets (${datasetsMeta.length})</h4>
   <div class="dev-list">
    ${datasetsMeta.map(m=>html`<div key=${m.id} class=${'dev-list-item'+(m.id===activeDsId?' on':'')}>
     <div style=${{display:'flex',flexDirection:'column',gap:2,minWidth:0}}>
      <b style=${{fontSize:12.5,color:'#f8fafc'}}>${m.label||m.sourceFile}</b>
      <span style=${{fontSize:11,color:'#94a3b8'}}>${m.meta?.sheetCount??0} aba(s) · ${m.meta?.totalRows??0} atleta(s) · ${SharedFinanceCodec.formatBytes(m.meta?.byteSize||0)}</span>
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
