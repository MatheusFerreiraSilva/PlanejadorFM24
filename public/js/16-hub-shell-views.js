/* Componentes de Shell da Central de Planilhas & Análises (R7 / E5) */
const HUB_STORE_META=Object.freeze([
{id:'mb_raw_datasets',short:'Mercado',label:'Planilhas de Mercado',motor:'Mercado'},
{id:'dev_raw_datasets',short:'Desenvolvimento',label:'Planilhas de Desenvolvimento',motor:'Desenvolvimento'},
{id:'hub_snapshots',short:'Histórico',label:'Registros Históricos',motor:'Histórico'},
{id:'hub_caches',short:'Temporários',label:'Dados Temporários',motor:'Cache'}
]);

const MB_PLANNED_SUBTABS=Object.freeze([
['1','Ranking','Ranking comparativo com filtros, busca e paginação'],
['2','Perfis & Pesos','Perfis por posição com Armadores separados e pesos editáveis'],
['3','Custo-Benefício','Dispersão nota × custo com destaques de Achado e Elite'],
['4','Comparar','Duelo lado a lado com radar comparativo e diferenças por pilar'],
['5','Favoritos (máx. 5)','Lista salva localmente com radar de até 5 alvos'],
['6','Contratos','Janelas de término contratual em relação à data do save'],
['7','Financeiro','Salários anualizados na moeda e período escolhidos'],
['8','Qualidade dos Dados','Cobertura de colunas, amostras e ajustes de extremos'],
['9','Ajustes','Critérios de cálculo, câmbio manual e minutagem mínima']
]);

function useHubStatus(hubRev=0){
const[state,setState]=useState({summary:null,loading:true,error:''});
const[tick,setTick]=useState(0);
const refresh=()=>setTick(v=>v+1);
useEffect(()=>{
let cancelled=false;
if(typeof HubDB!=='object'||!HubDB){
setState({summary:null,loading:false,error:'Módulo de armazenamento local não carregado.'});
return;
}
setState(prev=>({...prev,loading:!prev.summary,error:''}));
HubDB.getSummary().then(sum=>{
if(!cancelled)setState({summary:sum,loading:false,error:''});
}).catch(err=>{
if(!cancelled)setState({summary:null,loading:false,error:err?.message||'Falha ao consultar o armazenamento local.'});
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
const modeLabel=mode==='indexeddb'?'Banco Local Ativo':mode==='memory'?'Modo Temporário':loading?'Verificando…':'Indisponível';
const modeCls=mode==='indexeddb'?'ok':mode==='memory'?'warn':'info';
const quota=summary?.quota;
const quotaTxt=quota?.supported&&quota.usage!=null&&quota.quota!=null
?`${SharedFinanceCodec.formatBytes(quota.usage)} / ${SharedFinanceCodec.formatBytes(quota.quota)}`
:'Estimativa indisponível neste navegador';

return html`<section class="hub-card elev-1" aria-label="Central de Planilhas e Análises">
 <div class="hub-hd">
  <div class="hub-title-grp">
   <h3 class="hub-title">
    <${Icon} name="globe" sz=${16}/>
    <span>Central de Planilhas & Análises</span>
    <span class=${'hub-badge '+modeCls}>${modeLabel}</span>
   </h3>
   <div class="hub-sub">
    Planilhas de mercado e evolução são salvas separadamente do save do seu clube (${cur} · ${perLabel}), sem alterar elencos ou finanças configuradas.
   </div>
  </div>
  <div class="hub-badges">
   <span class="hub-badge info">${(d?.imp||[]).length} Elenco · ${total} Bases</span>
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
  <span>${total===0?'Nenhuma planilha importada ainda.':'Planilhas salvas separadamente do save do clube.'}</span>
  <span class="tnum">Espaço utilizado: ${quotaTxt}</span>
 </div>

 <div class="hub-actions">
  ${onOpenCmd&&html`<button class="btn-primary btn-sm" onClick=${onOpenCmd}>
   <${Icon} name="search" sz=${13}/> Busca Rápida (Ctrl+K)
  </button>`}
  <button class="btn-secondary btn-sm" onClick=${()=>goTab('mercado','moneyball')}>
   <${Icon} name="chart" sz=${13}/> Mercado
  </button>
  <button class="btn-secondary btn-sm" onClick=${()=>goTab('formacao','desenvolvimento')}>
   <${Icon} name="dna" sz=${13}/> Desenvolvimento
  </button>
  <button class="btn-ghost btn-sm" onClick=${onOpenSettings}>
   <${Icon} name="sliders" sz=${13}/> Gerenciar Planilhas & Backup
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
const modeLabel=summary?.mode==='indexeddb'?'Banco Local Ativo':summary?.mode==='memory'?'Modo Temporário':'Verificando…';

return html`<section class="hub-stage elev-1" aria-label=${isMb?'Análise de Mercado':'Desenvolvimento de Jogadores'}>
 <div class="hub-stage-hero">
  <div style=${{display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
   <span class="hub-stage-kicker">
    <${Icon} name=${isMb?'chart':'dna'} sz=${13}/>
    <span>${isMb?'Mercado · Scouting Inteligente':'Desenvolvimento de Jogadores'}</span>
   </span>
   <h2 class="hub-stage-title">${isMb?'Análise de Mercado — Scouting Multicritério':'Desenvolvimento de Jogadores — Evolução & Potencial'}</h2>
   <p class="hub-stage-lead">
    ${isMb
     ?'Importe sua planilha de scouting para ativar as 9 visões comparativas, ranking por posição e custo-benefício sem alterar o save do clube.'
     :'Importe sua planilha de acompanhamento para visualizar Base Atual, Oportunidade, Teto Realizável e a evolução dos atletas entre temporadas.'}
   </p>
  </div>
  <div class="hub-badges">
   <span class=${'hub-badge '+(summary?.mode==='indexeddb'?'ok':summary?.mode==='memory'?'warn':'info')}>${modeLabel}</span>
   <span class="hub-badge club">${cur} · ${perLabel}</span>
   <span class="hub-badge info">${loading?'—':count} planilha${count===1?'':'s'} · ${SharedFinanceCodec.formatBytes(bytes)}</span>
  </div>
 </div>

 ${isMb?html`
  <div class="hub-info-grid">
   <div class="hub-info-box">
    <h4><${Icon} name="shield" sz=${14}/> Isolamento Total</h4>
    <p>As planilhas de Mercado ficam salvas em área própria no navegador e nunca alteram o orçamento nem o elenco do clube.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="globe" sz=${14}/> Leitura sob Demanda</h4>
    <p>O leitor de planilhas só é carregado quando você escolhe um arquivo Excel ou CSV para importar.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="sliders" sz=${14}/> Moeda & Período Unificados</h4>
    <p>Conversão consistente entre salários semanais, mensais e anuais na moeda configurada para o clube (<b>${cur}</b>).</p>
   </div>
  </div>
  <div style=${{display:'flex',flexDirection:'column',gap:8}}>
   <span class="micro-lbl">Visões disponíveis na Análise de Mercado</span>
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
    <h4><${Icon} name="dna" sz=${14}/> Base Atual & Oportunidade</h4>
    <p>Acompanhe a pontuação atual de desenvolvimento combinada à relação entre retorno esportivo e risco operacional.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="chart" sz=${14}/> Teto Realizável</h4>
    <p>Projeção máxima alcançável considerando potencial, consistência e curva etária de cada atleta.</p>
   </div>
   <div class="hub-info-box">
    <h4><${Icon} name="check" sz=${14}/> Evolução por Temporada</h4>
    <p>Salve registros de cada temporada para comparar ganhos reais de Base Atual, Oportunidade e Teto Realizável.</p>
   </div>
  </div>
  <div class="hub-meta-row">
   <span>Planilhas armazenadas localmente: ${loading?'—':count} arquivo(s).</span>
  </div>
 `}

 <div class="hub-meta-row">
  <span>Seus dados externos ficam isolados do save principal de planejamento do clube.</span>
  <button class="btn-secondary btn-sm" onClick=${onOpenSettings}>
   <${Icon} name="sliders" sz=${13}/> Abrir Planilhas & Backups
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
setMsg({kind:'ok',text:`Backup das planilhas exportado (${total} registro(s), dados temporários: ${includeCaches?'incluídos':'omitidos'}).`});
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao exportar backup das planilhas.'});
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
setMsg({kind:'bad',text:'Arquivo JSON inválido ou corrompido. Nenhuma planilha foi alterada.'});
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
setMsg({kind:'bad',text:err?.message||'Erro inesperado ao importar backup.'});
}finally{setBusy(false);}
};

const handleClearCache=async()=>{
setBusy(true);setMsg(null);
try{
await HubDB.clearStore('hub_caches');
setMsg({kind:'ok',text:'Dados temporários limpos com sucesso. Suas planilhas importadas e o save do clube não foram afetados.'});
refresh();notify();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao limpar dados temporários.'});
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
setMsg({kind:'info',text:'Todas as planilhas importadas e históricos foram removidos. O save do seu clube permanece intacto.'});
refresh();notify();
}catch(err){
setMsg({kind:'bad',text:err?.message||'Falha ao limpar as planilhas salvas.'});
}finally{setBusy(false);}
};

const mode=summary?.mode||'idle';
const modeLabel=mode==='indexeddb'?'Banco Local Ativo':mode==='memory'?'Modo Temporário':loading?'Verificando…':'Indisponível';
const modeCls=mode==='indexeddb'?'ok':mode==='memory'?'warn':'info';
const quota=summary?.quota;
const quotaPct=quota?.supported&&quota.usage!=null&&quota.quota>0?Math.min(100,(quota.usage/quota.quota)*100):null;
const cur=d?.cur||'€';
const per=SharedFinanceCodec.periodFromSalMult(d?.salMult||12);

return html`<div class="cfg-sec hub-settings-sec">
 <h4>
  <span>Planilhas Salvas & Backups</span>
  <span class=${'hub-badge '+modeCls}>${modeLabel}</span>
 </h4>

 <div style=${{fontSize:11,color:'var(--tx2)',lineHeight:1.42}}>
  Armazenamento separado do save do clube para planilhas de Mercado e Desenvolvimento. Moeda e período ativos: <b>${cur}</b> · <b>${SharedFinanceCodec.periodLabel(per,'long')}</b>.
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
   <span>Espaço do navegador</span>
   <span class="tnum">
    ${quota?.supported&&quota.usage!=null&&quota.quota!=null
     ?`${SharedFinanceCodec.formatBytes(quota.usage)} / ${SharedFinanceCodec.formatBytes(quota.quota)}`
     :'Não reportado neste ambiente'}
   </span>
  </div>
  ${quotaPct!=null&&html`<div class="hub-quota-bar"><div class="hub-quota-fill" style=${{width:quotaPct.toFixed(2)+'%'}}></div></div>`}
 </div>

 <div class="hub-actions">
  <label class="hub-check">
   <input type="checkbox" checked=${includeCaches} onChange=${e=>setIncludeCaches(e.target.checked)}/>
   <span>Incluir dados temporários no backup</span>
  </label>
  <select value=${importMode} onChange=${e=>setImportMode(e.target.value)} aria-label="Modo de importação do backup das planilhas" style=${{fontSize:11,padding:'4px 7px'}}>
   <option value="replace">Importar: Substituir</option>
   <option value="merge">Importar: Mesclar</option>
  </select>
 </div>

 <div class="hub-actions">
  <button class="btn-secondary btn-sm" disabled=${busy} onClick=${handleExport}>
   <${Icon} name="download" sz=${13}/> Exportar Backup (JSON)
  </button>
  <label class="hub-file-lbl">
   <span class="btn-secondary btn-sm"><${Icon} name="upload" sz=${13}/> Importar Backup (JSON)</span>
   <input type="file" accept=".json" disabled=${busy} onChange=${handleImport}/>
  </label>
  <button class="btn-ghost btn-sm" disabled=${busy} onClick=${handleClearCache}>
   <${Icon} name="broom" sz=${13}/> Limpar Temporários
  </button>
  ${!confirmArm&&html`<button class="btn-danger btn-sm" disabled=${busy} onClick=${handleArmOrClearAll}>
   <${Icon} name="trash" sz=${13}/> Limpar Planilhas
  </button>`}
 </div>

 ${confirmArm&&html`<div class="hub-confirm-box">
  <span>Confirmar remoção de todas as planilhas e históricos? (O save do clube fica intacto)</span>
  <div style=${{display:'flex',gap:6}}>
   <button class="btn-danger btn-sm" disabled=${busy} onClick=${handleArmOrClearAll}>Confirmar Limpeza</button>
   <button class="btn-ghost btn-sm" onClick=${disarm}>Cancelar</button>
  </div>
 </div>`}
</div>`;
}
