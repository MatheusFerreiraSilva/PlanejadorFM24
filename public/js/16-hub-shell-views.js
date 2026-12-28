/* Componentes de Shell do Hub Unificado (Planejador FM 2024 + FLU SCOUT 7.5.1) — R2 / E0.2 */
const HUB_STORE_META=Object.freeze([
{id:'mb_raw_datasets',short:'Moneyball',label:'Bases Moneyball V4.9',motor:'[MB TOPSIS]'},
{id:'dev_raw_datasets',short:'Desenvolvimento',label:'Bases Desenvolvimento',motor:'[DEV IOA]'},
{id:'hub_snapshots',short:'Snapshots',label:'Snapshots Históricos',motor:'Hub'},
{id:'hub_caches',short:'Cache',label:'Caches Deriváveis',motor:'Cache'}
]);

const MB_PLANNED_SUBTABS=Object.freeze([
['1','Visão Geral / Ranking','Ranking TOPSIS / Euclidiana com filtros, busca e paginação'],
['2','Pilares & Pesos por Perfil / Posição','Perfis por posição com Armadores separados e pesos editáveis'],
['3','Fronteira de Pareto Trifecta / Elite','Dispersão eficiência × custo com quadrantes e Trifecta / Elite'],
['4','Comparador 1v1 Dossiê','Duelo lado a lado com radar de percentis e deltas por pilar'],
['5','Shortlist de Posição (máx. 5)','Lista curta persistida no HubDB com radar até 5 atletas'],
['6','Pré-Contrato (< 6m vs. data do save)','Janelas de expiração calculadas contra a data do save'],
['7','Projeção Financeira / Salário','Salários anualizados e conversão segura via SharedFinanceCodec'],
['8','Auditoria de Dados / Outliers','Cobertura, linhas descartadas, winsorização +3 e auditoria DE/DF/DG'],
['9','Configurações / Pesos','Gestão de bases, método TOPSIS/Euclidiana, câmbio manual e minutagem']
]);

function useHubStatus(hubRev=0){
const[state,setState]=useState({summary:null,loading:true,error:''});
const[tick,setTick]=useState(0);
const refresh=()=>setTick(v=>v+1);
useEffect(()=>{
let cancelled=false;
if(typeof HubDB!=='object'||!HubDB){
setState({summary:null,loading:false,error:'Módulo HubDB não carregado.'});
return;
}
setState(prev=>({...prev,loading:!prev.summary,error:''}));
HubDB.getSummary().then(sum=>{
if(!cancelled)setState({summary:sum,loading:false,error:''});
}).catch(err=>{
if(!cancelled)setState({summary:null,loading:false,error:err?.message||'Falha ao consultar o banco local.'});
});
return()=>{cancelled=true};
},[hubRev,tick]);
return{...state,refresh};
}

function HubHomeStatusCard({hubRev=0,d,goTab,onOpenSettings,onOpenCmd}){
const{summary,loading,error}=useHubStatus(hubRev);
const mode=summary?.mode||'idle';
const total=summary?.totalRecords??0;
const cur=d?.cur||'€';
const per=SharedFinanceCodec.periodFromSalMult(d?.salMult||12);
const perLabel=SharedFinanceCodec.periodLabel(per,'slash');
const modeLabel=mode==='indexeddb'?'IndexedDB Ativo':mode==='memory'?'Memória (Fallback)':loading?'Verificando…':'Indisponível';
const modeCls=mode==='indexeddb'?'ok':mode==='memory'?'warn':'info';
const quota=summary?.quota;
const quotaTxt=quota?.supported&&quota.usage!=null&&quota.quota!=null
?`${SharedFinanceCodec.formatBytes(quota.usage)} / ${SharedFinanceCodec.formatBytes(quota.quota)}`
:'Estimativa indisponível neste navegador';

return html`<section class="hub-card elev-1" aria-label="Status do Hub Unificado">
 <div class="hub-hd">
  <div class="hub-title-grp">
   <h3 class="hub-title">
    <${Icon} name="globe" sz=${16}/>
    <span>Hub Unificado · FLU SCOUT 7.5.1</span>
    <span class=${'hub-badge '+modeCls}>${modeLabel}</span>
   </h3>
   <div class="hub-sub">
    Camada persistente separada (${HubDB.DB_NAME}) com codec financeiro único (${cur} · ${perLabel}). Nenhuma base Excel entra no <b>localStorage</b> e o motor <b>v6.0</b> permanece intacto.
   </div>
  </div>
  <div class="hub-badges">
   <span class="hub-badge strat">R5 · E3 Ativo</span>
   <span class="hub-badge info">${(d?.imp||[]).length} FM · ${total} Hub</span>
  </div>
 </div>

 ${error&&html`<div class="hub-msg bad"><${Icon} name="alert" sz=${14}/><div class="hub-msg-txt">${error}</div></div>`}

 <div class="hub-store-grid">
  ${HUB_STORE_META.map(st=>{
   const cnt=summary?.counts?.[st.id]??0;
   const bytes=summary?.approxJsonBytesByStore?.[st.id]??0;
   return html`<div key=${st.id} class="hub-store-tile">
    <span class="hub-store-lbl">${st.short}</span>
    <span class="hub-store-val">${loading?'—':cnt}</span>
    <span class="hub-store-meta">${SharedFinanceCodec.formatBytes(bytes)} · ${st.motor}</span>
   </div>`;
  })}
 </div>

 <div class="hub-meta-row">
  <span>${total===0?'Nenhuma base importada ainda — zero dados fictícios carregados.':'Dados locais persistidos fora de pe_plans_fm24.'}</span>
  <span class="tnum">Cota: ${quotaTxt}</span>
 </div>

 <div class="hub-actions">
  ${onOpenCmd&&html`<button class="btn-primary btn-sm" onClick=${onOpenCmd}>
   <${Icon} name="search" sz=${13}/> CommandPortal (Ctrl+K)
  </button>`}
  <button class="btn-secondary btn-sm" onClick=${()=>goTab('mercado','moneyball')}>
   <${Icon} name="chart" sz=${13}/> Moneyball V4.9
  </button>
  <button class="btn-secondary btn-sm" onClick=${()=>goTab('formacao','desenvolvimento')}>
   <${Icon} name="dna" sz=${13}/> Desenvolvimento
  </button>
  <button class="btn-ghost btn-sm" onClick=${onOpenSettings}>
   <${Icon} name="sliders" sz=${13}/> Gerenciar Bases & Backup
  </button>
 </div>
</section>`;
}

function HubPlaceholderStage({kind='moneyball',hubRev=0,d,onOpenSettings}){
const{summary,loading}=useHubStatus(hubRev);
const isMb=kind==='moneyball';
const storeId=isMb?'mb_raw_datasets':'dev_raw_datasets';
const count=summary?.counts?.[storeId]??0;
const bytes=summary?.approxJsonBytesByStore?.[storeId]??0;
const cur=d?.cur||'€';
const per=SharedFinanceCodec.periodFromSalMult(d?.salMult||12);
const perLabel=SharedFinanceCodec.periodLabel(per,'long');
const modeLabel=summary?.mode==='indexeddb'?'IndexedDB Ativo':summary?.mode==='memory'?'Memória (Fallback)':'Verificando…';

return html`<section class="hub-stage elev-1" aria-label=${isMb?'Moneyball V4.9':'Desenvolvimento IOA/AB'}>
 <div class="hub-stage-hero">
  <div style=${{display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
   <span class="hub-stage-kicker">
    <${Icon} name=${isMb?'chart':'dna'} sz=${13}/>
    <span>FLU SCOUT 7.5.1 · ${isMb?'[MB TOPSIS] · Etapa R3 (E1)':'[DEV IOA] · Etapa R4 (E2)'}</span>
   </span>
   <h2 class="hub-stage-title">${isMb?'Moneyball V4.9 — Scouting Multicritério':'Desenvolvimento de Jogadores — IOA & AB'}</h2>
   <p class="hub-stage-lead">
    ${isMb
     ?'Shell oficial preparado sobre o IndexedDB (pe_hub_db_v1) e o SharedFinanceCodec. Na Rodada 3 (E1), o SheetJS será carregado sob demanda apenas no clique de importar planilha (.xlsx/.xlsm), ativando as 9 sub-abas analíticas sem alterar o motor FM v6.0.'
     :'Shell oficial preparado sobre o IndexedDB (pe_hub_db_v1) e o SharedFinanceCodec. Na Rodada 4 (E2), esta sub-aba processará planilhas de evolução de atributos e minutagem usando exclusivamente a matemática oficial travada do FLU SCOUT 7.5.1.'}
   </p>
  </div>
  <div class="hub-badges">
   <span class=${'hub-badge '+(summary?.mode==='indexeddb'?'ok':summary?.mode==='memory'?'warn':'info')}>${modeLabel}</span>
   <span class="hub-badge club">${cur} · ${perLabel}</span>
   <span class="hub-badge info">${loading?'—':count} base${count===1?'':'s'} · ${SharedFinanceCodec.formatBytes(bytes)}</span>
  </div>
 </div>

 ${isMb?html`
  <div class="hub-info-grid">
   <div class="hub-info-box">
    <h4><${Icon} name="shield" sz=${14}/> Isolamento Total</h4>
    <p>As bases Moneyball ficam em <b>mb_raw_datasets</b>. Elas nunca mutam <b>pe_plans_fm24</b>, <b>d._impRev</b>, <b>d.vT</b>, <b>d.vS</b> nem as constantes de <b>calcScores</b> v6.0.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="globe" sz=${14}/> SheetJS Lazy (E1)</h4>
    <p>Nenhuma biblioteca Excel é baixada no boot. O parser <b>xlsx</b> será carregado exclusivamente quando você clicar para importar uma planilha.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="sliders" sz=${14}/> Codec Financeiro Único</h4>
    <p>Conversão segura entre períodos (<b>p/s</b>, <b>p/m</b>, <b>p/a</b>) e moedas dinâmicas (<b>${cur}</b>), diferenciando sufixo numérico <b>m</b> (mil) de <b>p/m</b> (mensal).</p>
   </div>
  </div>
  <div style=${{display:'flex',flexDirection:'column',gap:8}}>
   <span class="micro-lbl">Arquitetura das 9 sub-abas planejadas (R3 / E1)</span>
   <div class="hub-subtab-preview">
    ${MB_PLANNED_SUBTABS.map(([n,title,desc])=>html`
     <div key=${n} class="hub-subtab-item">
      <span class="hub-subtab-num">${n}</span>
      <div class="hub-subtab-txt"><b>${title}</b><span>${desc}</span></div>
     </div>
    `)}
   </div>
  </div>
 `:html`
  <div class="hub-info-grid">
   <div class="hub-info-box">
    <h4><${Icon} name="dna" sz=${14}/> Índice Base (J) & Evolução (IOA)</h4>
    <p>As colunas <b>J</b> (índice base de desenvolvimento) e <b>IOA</b> (índice de evolução/aproveitamento) permanecem fiéis ao modelo original do <b>FLU SCOUT 7.5.1</b>, sem pesos inventados.</p>
    <div class="hub-code">J (base) + IOA (aproveitamento) · preservados em R4 (E2)</div>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="chart" sz=${14}/> Fórmula AB Travada</h4>
    <p><b>AB</b> é a irmã-gêmea de <b>J</b> aplicada sobre <b>C.P.</b> (coluna <b>R</b>), ponderada pelo fator de consistência (<b>Cons</b>) e somada a <b>0,15 × AA</b>, sem arredondamentos prematuros.</p>
    <div class="hub-code">AB = J_sobre_CP(col R) × fatorCons + 0.15 × AA · fatorCons = 0.97 + 0.03 × (min(20, Cons) / 20)</div>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="check" sz=${14}/> Indicador AE & Golden Test</h4>
    <p>O indicador complementar <b>AE</b> acompanha projeção/monitoramento. A Rodada 4 só fecha com validação automática contra o caso-ouro real da planilha:</p>
    <div class="hub-code">Sutton-Bangura · J = 61,24 · AB = 101,88 (±0,01)</div>
   </div>
  </div>
  <div class="hub-meta-row">
   <span>Store dedicada: <b>dev_raw_datasets</b> (${loading?'—':count} dataset(s) armazenado(s), zero dados fictícios).</span>
   <span>Ponte de 3 Motores prevista para R5 (E3).</span>
  </div>
 `}

 <div class="hub-meta-row">
  <span><b>Garantias ativas (R3 / E1):</b> zero dados fake · SheetJS lazy sob demanda · zero Chart.js · backup Hub separado do save de planejamento.</span>
  <button class="btn-secondary btn-sm" onClick=${onOpenSettings}>
   <${Icon} name="sliders" sz=${13}/> Abrir Backup & Bases do Hub
  </button>
 </div>
</section>`;
}

function HubSettingsSection({d,onHubChange}){
const{summary,loading,error,refresh}=useHubStatus(0);
const[includeCaches,setIncludeCaches]=useState(false);
const[importMode,setImportMode]=useState('replace');
const[busy,setBusy]=useState(false);
const[msg,setMsg]=useState(null); // {kind:'ok'|'bad'|'info', text:''}
const[confirmArm,setConfirmArm]=useState(false);
const armTimerRef=React.useRef(null);

useEffect(()=>{
return()=>{if(armTimerRef.current)clearTimeout(armTimerRef.current);};
},[]);

const notify=()=>onHubChange&&onHubChange();
const disarm=()=>{
if(armTimerRef.current){clearTimeout(armTimerRef.current);armTimerRef.current=null;}
setConfirmArm(false);
};

const handleExport=async()=>{
setBusy(true);setMsg(null);
try{
const data=await HubDB.exportBackup({includeCaches});
const dateTag=new Date().toISOString().slice(0,10);
const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
const url=URL.createObjectURL(blob);
const a=document.createElement('a');
a.href=url;
a.download=`pe-hub-backup-v1-${dateTag}.json`;
a.click();
setTimeout(()=>URL.revokeObjectURL(url),1500);
const total=Object.values(data.stores||{}).reduce((acc,arr)=>acc+(Array.isArray(arr)?arr.length:0),0);
setMsg({kind:'ok',text:`Backup do Hub exportado (${total} registro(s), caches: ${includeCaches?'incluídos':'omitidos'}).`});
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao exportar backup do Hub.'});
}finally{setBusy(false);}
};

const handleImport=async e=>{
const file=e.target.files?.[0];
e.target.value='';
if(!file)return;
setBusy(true);setMsg(null);
try{
const rawText=await file.text();
let parsed;
try{parsed=JSON.parse(rawText);}catch(parseErr){
setMsg({kind:'bad',text:'Arquivo JSON inválido ou corrompido. Nenhuma base foi alterada.'});
return;
}
const res=await HubDB.importBackup(parsed,{mode:importMode});
if(!res.ok){
setMsg({kind:'bad',text:res.error||'Backup rejeitado pela validação.'});
return;
}
const warnTxt=res.warnings?.length?` Aviso: ${res.warnings.join(' ')}`:'';
setMsg({kind:'ok',text:`Backup restaurado (${res.mode==='replace'?'substituição':'mesclagem'}): ${res.totalImported} registro(s) importado(s).${warnTxt}`});
refresh();notify();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Erro inesperado ao importar backup do Hub.'});
}finally{setBusy(false);}
};

const handleClearCache=async()=>{
setBusy(true);setMsg(null);
try{
await HubDB.clearStore('hub_caches');
setMsg({kind:'ok',text:'Store hub_caches limpa com sucesso. As bases brutas e o planejamento FM24 não foram afetados.'});
refresh();notify();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao limpar o cache.'});
}finally{setBusy(false);}
};

const handleArmOrClearAll=async()=>{
if(!confirmArm){
setConfirmArm(true);
if(armTimerRef.current)clearTimeout(armTimerRef.current);
armTimerRef.current=setTimeout(()=>setConfirmArm(false),5000);
return;
}
disarm();
setBusy(true);setMsg(null);
try{
await HubDB.clearAll();
setMsg({kind:'info',text:'Todas as 4 stores do Hub (pe_hub_db_v1) foram limpas. Seu save pe_plans_fm24 permanece intacto.'});
refresh();notify();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao limpar as bases do Hub.'});
}finally{setBusy(false);}
};

const mode=summary?.mode||'idle';
const modeLabel=mode==='indexeddb'?'IndexedDB · pe_hub_db_v1':mode==='memory'?'Memória (Fallback)':loading?'Verificando…':'Indisponível';
const modeCls=mode==='indexeddb'?'ok':mode==='memory'?'warn':'info';
const quota=summary?.quota;
const quotaPct=quota?.supported&&quota.usage!=null&&quota.quota>0?Math.min(100,(quota.usage/quota.quota)*100):null;
const cur=d?.cur||'€';
const per=SharedFinanceCodec.periodFromSalMult(d?.salMult||12);

return html`<div class="cfg-sec hub-settings-sec">
 <h4>
  <span>Bases do Hub & Backup (${HubDB.DB_NAME})</span>
  <span class=${'hub-badge '+modeCls}>${modeLabel}</span>
 </h4>

 <div style=${{fontSize:11,color:'var(--tx2)',lineHeight:1.42}}>
  Armazenamento isolado de <b>pe_plans_fm24</b> para bases FLU SCOUT 7.5.1 (Moneyball & Desenvolvimento). Codec ativo: <b>${cur}</b> · <b>${SharedFinanceCodec.periodLabel(per,'long')}</b>.
 </div>

 ${summary?.lastError&&html`<div class="hub-msg info"><${Icon} name="info" sz=${14}/><div class="hub-msg-txt">${summary.lastError}</div></div>`}
 ${error&&html`<div class="hub-msg bad"><${Icon} name="alert" sz=${14}/><div class="hub-msg-txt">${error}</div></div>`}
 ${msg&&html`<div class=${'hub-msg '+msg.kind}><${Icon} name=${msg.kind==='ok'?'check':msg.kind==='bad'?'alert':'info'} sz=${14}/><div class="hub-msg-txt">${msg.text}</div></div>`}

 <div class="hub-store-grid">
  ${HUB_STORE_META.map(st=>{
   const cnt=summary?.counts?.[st.id]??0;
   const bytes=summary?.approxJsonBytesByStore?.[st.id]??0;
   return html`<div key=${st.id} class="hub-store-tile">
    <span class="hub-store-lbl">${st.short}</span>
    <span class="hub-store-val">${loading?'—':cnt}</span>
    <span class="hub-store-meta">${SharedFinanceCodec.formatBytes(bytes)}</span>
   </div>`;
  })}
 </div>

 <div class="hub-quota-wrap">
  <div style=${{display:'flex',justifyContent:'space-between',gap:8,fontSize:11,color:'var(--tx2)'}}>
   <span>Cota do navegador</span>
   <span class="tnum">
    ${quota?.supported&&quota.usage!=null&&quota.quota!=null
     ?`${SharedFinanceCodec.formatBytes(quota.usage)} / ${SharedFinanceCodec.formatBytes(quota.quota)}`
     :'Não reportada neste ambiente'}
   </span>
  </div>
  ${quotaPct!=null&&html`<div class="hub-quota-bar"><div class="hub-quota-fill" style=${{width:quotaPct.toFixed(2)+'%'}}></div></div>`}
 </div>

 <div class="hub-actions">
  <label class="hub-check">
   <input type="checkbox" checked=${includeCaches} onChange=${e=>setIncludeCaches(e.target.checked)}/>
   <span>Incluir caches na exportação</span>
  </label>
  <select value=${importMode} onChange=${e=>setImportMode(e.target.value)} aria-label="Modo de importação do backup do Hub" style=${{fontSize:11,padding:'4px 7px'}}>
   <option value="replace">Importar: Substituir</option>
   <option value="merge">Importar: Mesclar</option>
  </select>
 </div>

 <div class="hub-actions">
  <button class="btn-secondary btn-sm" disabled=${busy} onClick=${handleExport}>
   <${Icon} name="download" sz=${13}/> Exportar Backup Hub (JSON)
  </button>
  <label class="hub-file-lbl">
   <span class="btn-secondary btn-sm"><${Icon} name="upload" sz=${13}/> Importar Backup Hub (JSON)</span>
   <input type="file" accept=".json" disabled=${busy} onChange=${handleImport}/>
  </label>
  <button class="btn-ghost btn-sm" disabled=${busy} onClick=${handleClearCache}>
   <${Icon} name="broom" sz=${13}/> Limpar Cache
  </button>
  ${!confirmArm&&html`<button class="btn-danger btn-sm" disabled=${busy} onClick=${handleArmOrClearAll}>
   <${Icon} name="trash" sz=${13}/> Limpar Bases do Hub
  </button>`}
 </div>

 ${confirmArm&&html`<div class="hub-confirm-box">
  <span>Confirmar limpeza das 4 stores do Hub? (<b>pe_plans_fm24</b> fica intacto)</span>
  <div style=${{display:'flex',gap:6}}>
   <button class="btn-danger btn-sm" disabled=${busy} onClick=${handleArmOrClearAll}>Confirmar Limpeza</button>
   <button class="btn-ghost btn-sm" onClick=${disarm}>Cancelar</button>
  </div>
 </div>`}
</div>`;
}
