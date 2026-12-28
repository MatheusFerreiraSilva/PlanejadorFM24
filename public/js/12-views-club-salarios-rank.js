/* --- RODADA 6: CLUB IDENTITY EDITOR, POPOVER, SETTINGS DRAWER & SUB-VIEWS --- */
function ClubThemeEditor({d,u,compact=false}){
 const ct=d.clubTheme||DEFAULT_CLUB_THEME;
 const[hexDraft,setHexDraft]=useState({c1:ct.c1,c2:ct.c2,c3:ct.c3});
 const[msg,setMsg]=useState('');
 useEffect(()=>{setHexDraft({c1:ct.c1,c2:ct.c2,c3:ct.c3})},[ct.c1,ct.c2,ct.c3]);

 const setColor=(key,val)=>{
  setHexDraft(p=>({...p,[key]:val}));
  if(isValidHex(val)){
   u(x=>{
    x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),[key]:val.toUpperCase(),origin:'manual'};
   });
  }
 };
 const swapColors=()=>u(x=>{
  const cur=x.clubTheme||DEFAULT_CLUB_THEME;
  x.clubTheme={...DEFAULT_CLUB_THEME,...cur,c1:cur.c2,c2:cur.c1,origin:'manual'};
 });
 const setIntensity=v=>u(x=>{
  x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),intensity:v};
 });
 const reExtract=async()=>{
  setMsg('Analisando escudo...');
  const preset=findClubPreset(d.cid,d.club,d.myClub);
  const customData=d.clubTheme?.customCrestDataUrl||'';
  if(customData){
   const pal=await tryExtractFromCrestUrl(customData);
   if(pal){
    u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),...pal,origin:'auto'}});
    setMsg('Paleta extraída do escudo local (K-Means).');return;
   }
  }
  if(preset){
   u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),c1:preset.c1,c2:preset.c2,c3:preset.c3,origin:'preset'}});
   setMsg(`Preset Oficial aplicado: ${preset.label}.`);return;
  }
  const kid=String(d.cid??'').replace(/\D/g,'');
  const url=d.ccust||(kid?`https://sortitoutsi.b-cdn.net/uploads/team/club_${kid}.png`:'');
  if(!url){setMsg('Informe um Club ID, URL ou envie um escudo PNG local.');return}
  const pal=await tryExtractFromCrestUrl(url);
  if(pal){
   u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),...pal,origin:'auto'}});
   setMsg('Paleta extraída do escudo remoto (K-Means).');
  }else{
   setMsg('Servidor bloqueou leitura da imagem (CORS). Envie um arquivo local (PNG ≤ 512 KB) ou ajuste as cores manualmente.');
  }
 };
 const onUpload=e=>{
  const f=e.target.files?.[0];e.target.value='';
  if(!f)return;
  if(f.size>512*1024){
   setMsg(`Arquivo muito grande (${Math.round(f.size/1024)} KB). Limite máximo: 512 KB.`);return;
  }
  const rd=new FileReader();
  rd.onload=()=>{
   const dataUrl=String(rd.result||'');
   u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),customCrestDataUrl:dataUrl}});
   tryExtractFromCrestUrl(dataUrl).then(pal=>{
    if(pal){
     u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),customCrestDataUrl:dataUrl,...pal,origin:'auto'}});
     setMsg('Escudo local salvo & paleta extraída automaticamente.');
    }else{
     setMsg('Escudo local salvo. Ajuste as cores se desejar.');
    }
   });
  };
  rd.onerror=()=>setMsg('Não foi possível ler o arquivo selecionado.');
  rd.readAsDataURL(f);
 };
 const clearLocalCrest=()=>u(x=>{
  x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),customCrestDataUrl:''};
 });
 const originCls=ct.origin==='preset'?'preset':ct.origin==='auto'?'auto':ct.origin==='manual'?'manual':'';
 const toks=deriveClubTokens(ct);

 return html`<div style=${{display:'flex',flexDirection:'column',gap:compact?10:12}}>
  <div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>
   <span class=${'origin-tag '+originCls}>${clubThemeOriginLabel(ct.origin)}</span>
   <span style=${{fontSize:10.5,color:'var(--tx2)'}} class="tnum">AA: ${toks._meta.contrast3}:1 · ${toks._meta.contrastOn1}:1</span>
  </div>

  ${[['c1','Cor 1 · Principal (30%)'],['c2','Cor 2 · Secundária'],['c3','Cor 3 · Destaque (10%)']].map(([k,lbl])=>html`
   <div key=${k} class="color-row">
    <input type="color" aria-label=${lbl} value=${isValidHex(hexDraft[k])?hexDraft[k]:ct[k]} onChange=${e=>setColor(k,e.target.value)}/>
    <span style=${{fontSize:12,fontWeight:600,color:'var(--tx)'}}>${lbl}</span>
    <input class="color-hex" aria-label=${lbl+' Hex'} value=${hexDraft[k]} maxLength=${7} onChange=${e=>setColor(k,e.target.value)}/>
   </div>
  `)}

  <div style=${{display:'flex',gap:6,flexWrap:'wrap'}}>
   <button class="btn-secondary btn-sm" onClick=${swapColors}>⇄ Inverter 1 ↔ 2</button>
   <button class="btn-secondary btn-sm" onClick=${reExtract}>↻ Re-extrair do Escudo</button>
  </div>

  <div style=${{display:'flex',flexDirection:'column',gap:5}}>
   <span style=${{fontSize:11,fontWeight:600,color:'var(--tx2)'}}>Intensidade do Atmosférico 60-30-10</span>
   <div class="seg">
    ${[['subtle','Sutil'],['balanced','Equilibrado'],['intense','Intenso']].map(([k,l])=>html`
     <button key=${k} class=${ct.intensity===k?'on':''} onClick=${()=>setIntensity(k)}>${l}</button>
    `)}
   </div>
  </div>

  <div style=${{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
   <label style=${{cursor:'pointer',display:'inline-flex'}}>
    <span class="btn-secondary btn-sm">Enviar Escudo (≤ 512 KB)</span>
    <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" style=${{display:'none'}} onChange=${onUpload}/>
   </label>
   ${ct.customCrestDataUrl&&html`<button class="btn-ghost btn-sm" onClick=${clearLocalCrest}>Remover escudo local</button>`}
  </div>

  <label style=${{display:'flex',alignItems:'center',gap:8,fontSize:11.5,color:'var(--tx2)',cursor:'pointer'}}>
   <input type="checkbox" style=${{width:14,height:14}} checked=${ct.autoCollapseTactics!==false} onChange=${e=>u(x=>{x.clubTheme={...DEFAULT_CLUB_THEME,...(x.clubTheme||{}),autoCollapseTactics:e.target.checked}})}/>
   <span>Recolher barra lateral ao abrir Campo Tático</span>
  </label>

  ${msg&&html`<div style=${{fontSize:11,padding:'7px 10px',borderRadius:8,background:'rgba(255,255,255,0.05)',border:'1px solid var(--ln-hi)',color:'var(--tx)'}}>${msg}</div>`}
 </div>`;
}

function ClubThemePopover({open=true,d,u,onClose}){
 const{mounted,closing}=usePresence(open,240);
 const ref=React.useRef(null);
 useEffect(()=>{
  if(!open)return;
  const onKey=e=>{if(e.key==='Escape')onClose()};
  const onClick=e=>{if(ref.current&&!ref.current.contains(e.target)&&!e.target.closest('.club-badge-btn'))onClose()};
  window.addEventListener('keydown',onKey);
  document.addEventListener('mousedown',onClick);
  return()=>{window.removeEventListener('keydown',onKey);document.removeEventListener('mousedown',onClick)};
 },[open,onClose]);
 if(!mounted)return null;
 return html`<div ref=${ref} class=${'color-popover liquid-glass lg-refractive'+(closing?' is-closing':'')} role="dialog" aria-label="Identidade e cores do clube">
  <div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'1px solid var(--ln)',paddingBottom:8}}>
   <div>
    <div style=${{fontSize:13.5,fontWeight:800}}>Identidade & Cores</div>
    <div style=${{fontSize:10.5,color:'var(--tx2)'}}>Proporção 60-30-10 · semânticas isoladas</div>
   </div>
   <button class="btn-ghost btn-sm" onClick=${onClose}>×</button>
  </div>
  <${ClubThemeEditor} d=${d} u=${u} compact=${true}/>
 </div>`;
}

function ClubSettingsDrawer({open=true,d,u,plans,setPlans,setCid,newPlan,expJson,impJson,onHubChange,onClose}){
 const{mounted,closing}=usePresence(open,300);
 const mult=d.salMult||12;
 useEffect(()=>{
  if(!open)return;
  const onKey=e=>{if(e.key==='Escape')onClose()};
  window.addEventListener('keydown',onKey);
  return()=>window.removeEventListener('keydown',onKey);
 },[open,onClose]);
 if(!mounted)return null;
 return html`<div class=${'drawer-bg'+(closing?' is-closing':'')} onClick=${onClose}><div class=${'drawer liquid-glass lg-refractive'+(closing?' is-closing':'')} role="dialog" aria-label="Clube e Regras" onClick=${e=>e.stopPropagation()}>
  <div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'1px solid var(--ln)',paddingBottom:12}}>
   <div>
    <h3 style=${{margin:0,fontSize:17,fontWeight:800}}>Clube & Regras</h3>
    <div style=${{fontSize:11.5,color:'var(--tx2)'}}>Save, critérios de avaliação, escudo e cores</div>
   </div>
   <button class="btn-secondary btn-sm" onClick=${onClose}>Fechar</button>
  </div>

  <div class="cfg-sec">
   <h4>Planejamento / Save</h4>
   <div class="cfg-field">
    <span>Save ativo</span>
    <select value=${d.id} onChange=${e=>setCid(e.target.value)}>${plans.map(p=>html`<option key=${p.id} value=${p.id}>${p.club} ${p.season}</option>`)}</select>
   </div>
   <div class="cfg-grid">
    <label class="cfg-field"><span>Nome do Clube</span><input value=${d.club} onChange=${e=>u(x=>{x.club=e.target.value})}/></label>
    <label class="cfg-field"><span>Temporada</span><input value=${d.season} onChange=${e=>u(x=>{x.season=e.target.value})}/></label>
   </div>
   <div style=${{display:'flex',gap:6,flexWrap:'wrap'}}>
    <button class="btn-secondary btn-sm" onClick=${()=>newPlan()}>+ Novo</button>
    <button class="btn-secondary btn-sm" onClick=${()=>newPlan(d)}>Duplicar</button>
    <button class="btn-secondary btn-sm" onClick=${expJson}>Exportar JSON</button>
    <label style=${{cursor:'pointer',display:'inline-flex'}}><span class="btn-secondary btn-sm">Importar JSON</span><input type="file" accept=".json" style=${{display:'none'}} onChange=${impJson}/></label>
    <button class="btn-danger btn-sm" disabled=${plans.length<=1} onClick=${()=>{if(plans.length>1&&confirm('Excluir este planejamento?')){setPlans(p=>p.filter(x=>x.id!==d.id));setCid(plans.find(x=>x.id!==d.id).id)}}}>Excluir</button>
   </div>
  </div>

  <div class="cfg-sec">
   <h4>Regras do Save & Critérios de Avaliação</h4>
   <div class="cfg-grid">
    <label class="cfg-field"><span>Moeda</span><input value=${d.cur} onChange=${e=>u(x=>{x.cur=e.target.value})}/></label>
    <label class="cfg-field"><span>Período Salarial</span>
     <select value=${mult} onChange=${e=>u(x=>{x.salMult=+e.target.value})}>
      <option value="12">Mensal (×12)</option>
      <option value="52">Semanal (×52)</option>
     </select>
    </label>
    <label class="cfg-field"><span>Corte Mín. Minutos (Z-Score)</span><input type="number" min="0" step="45" value=${d.minMins??390} onChange=${e=>u(x=>{x.minMins=num(e.target.value)})}/></label>
    <label class="cfg-field" title="C_min = Min / (Min + M_ref)"><span>Referência Bayesiana (M_ref)</span><input type="number" min="60" step="45" value=${d.mRef??390} onChange=${e=>u(x=>{x.mRef=Math.max(60,num(e.target.value))})}/></label>
    <label class="cfg-field"><span>Nac. Doméstica (ex: BRA)</span><input style=${{textTransform:'uppercase'}} placeholder="BRA" value=${d.homeNat??'BRA'} onChange=${e=>u(x=>{x.homeNat=e.target.value.toUpperCase()})}/></label>
    <label class="cfg-field"><span>Método do Índice</span>
     <select value=${d.idxMethod||'weighted'} onChange=${e=>u(x=>{x.idxMethod=e.target.value})}>
      <option value="weighted">Ponderado Setorial</option>
      <option value="topsis">TOPSIS</option>
      <option value="euclidean">Distância Euclidiana</option>
     </select>
    </label>
   </div>
   <div class="cfg-field">
    <span>Limite de Estrangeiros</span>
    <div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
     <input type="number" min="0" max="99" style=${{width:70}} value=${d.limit} onChange=${e=>u(x=>{x.limit=num(e.target.value);x.limSet=1})}/>
     <button class="btn-secondary btn-sm" onClick=${()=>u(x=>{x.limit=9;x.limSet=1})}>9 (BRA)</button>
     <button class="btn-secondary btn-sm" onClick=${()=>u(x=>{x.limit=5;x.limSet=1})}>5 (EUR)</button>
     <button class="btn-secondary btn-sm" onClick=${()=>u(x=>{x.limit=99;x.limSet=1})}>Ilimitado</button>
    </div>
   </div>
  </div>

  <div class="cfg-sec">
   <h4>Identidade & Cores (60-30-10)</h4>
   <${ClubThemeEditor} d=${d} u=${u}/>
  </div>

  <div class="cfg-sec">
   <h4>Escudo do Clube</h4>
   <${Escudo} d=${d} u=${u}/>
  </div>

  <div class="cfg-sec">
   <h4>Categorias & Cores do Campo</h4>
   <div style=${{display:'flex',flexWrap:'wrap',gap:6}}>
    ${d.cats.map((x,i)=>html`<div class="cat-chip" key=${x.k}>
     <input type="color" value=${x.c} onChange=${e=>u(z=>{z.cats[i].c=e.target.value})}/>
     <input value=${x.n} onChange=${e=>u(z=>{z.cats[i].n=e.target.value})}/>
     <button class="btn-ghost btn-sm" style=${{padding:'1px 5px'}} onClick=${()=>u(z=>{if(z.cats.length>1)z.cats.splice(i,1)})}>×</button>
    </div>`)}
   </div>
   <div style=${{display:'flex',gap:6,flexWrap:'wrap'}}>
    <button class="btn-secondary btn-sm" onClick=${()=>u(z=>{z.cats.push({k:uid(),n:'Nova cor',c:'#c8a2e8'})})}>+ nova categoria</button>
    <button class="btn-ghost btn-sm" onClick=${()=>u(z=>{z.cats=CATS();Object.assign(z.colors,{p:'#d0d0d0',bg:'#08090c',hd:'#1b2230'})})}>Restaurar categorias</button>
   </div>
  </div>
  <${HubSettingsSection} d=${d} onHubChange=${onHubChange}/>
 </div></div>`;
}

function ContractWallSVG({d,u,budget,onInspect}){
 const[metric,setMetric]=useState('sal'); // 'sal' | 'count'
 const[simMode,setSimMode]=useState('current'); // 'current' | 'post'
 const[selBucket,setSelBucket]=useState(null);
 const cur=d.cur||'€',perShort=(d.salMult||12)===52?'sem':'mês',fm=x=>fmtMoney(x,cur,0);
 const act=budget.act||[];
 const refDate=useMemo(()=>resolveContractRefDate(d,act),[d.contractRefYear,d.contractRefMonth,d.impDate,d.season,act]);
 const wall=useMemo(()=>buildContractBuckets(d,act,budget,simMode,refDate),[d.imp,d.form,d.salBase,d.sell,d.loan,d.buy,act,budget,simMode,refDate]);
const visibleBuckets=useMemo(()=>wall.buckets.filter(b=>b.count>0||['exp_0_6','exp_6_12','exp_1_2','exp_2_3','exp_3_4','exp_4p'].includes(b.k)),[wall]);const maxV=Math.max(1,...visibleBuckets.map(b=>metric==='sal'?b.sal:b.count));
const W=680,H=244,PL=48,PR=18,PT=22,PB=46,colW=(W-PL-PR)/Math.max(1,visibleBuckets.length);const sevCol=s=>s==='bad'?CHART_SEM.bad:s==='warn'?CHART_SEM.warn:s==='ok'?CHART_SEM.ok:s==='club'?'var(--club-1-ink, #38bdf8)':s==='nd'?CHART_SEM.nd:CHART_SEM.info;const diffSal=Math.abs(wall.totalSal-wall.expectedSal);const reconciled=diffSal<1;const activeBucket=visibleBuckets.find(b=>b.k===selBucket)||null;const planExit=p=>u&&u(x=>{
if(!p||x.sell.some(r=>r.n.trim()&&samePlayerRef(r,p)))return;const empty=x.sell.findIndex(r=>!r.n.trim());const item={n:p.n,id:p.id||'',s:parseSal(p.sal)||'',v:p.valMid||'',sim:true,reason:'Fim de Contrato'};if(empty>=0)x.sell[empty]=item;else x.sell.push(item);
});return html`<${ChartCard} title="Muro de Vencimentos Contratuais"
badge=${html`<div style=${{display:'flex',gap:4,flexWrap:'wrap',alignItems:'center'}}><span class="bdg bdg-ln">Ref.: ${String(wall.ref.month).padStart(2,'0')}/${wall.ref.year}</span><span class=${'bdg '+(reconciled?'bdg-sc':'bdg-wrn')}>Total reconciliado (= ${simMode==='post'?'Folha Proj.':'Folha Atual'}): ${fm(wall.totalSal)}</span></div>`}
exportMeta=${{title:'Muro de Vencimentos Contratuais',sub:`Ref.: ${String(wall.ref.month).padStart(2,'0')}/${wall.ref.year} · ${simMode==='post'?'Pós-Simulação':'Atual'} · Total: ${fm(wall.totalSal)}`,badge:`${wall.totalCount} atl.`}}
actions=${html`<div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>
<label style=${{display:'inline-flex',alignItems:'center',gap:4,fontSize:10.5,color:'var(--tx2)'}}>Ano-base:<input type="number" min="2000" max="2100" style=${{width:58,padding:'2px 5px',borderRadius:6,background:'rgba(8,9,12,0.75)',border:'1px solid var(--ln-hi)',textAlign:'center'}} value=${d.contractRefYear||wall.ref.year} onChange=${e=>{const v=+e.target.value;u&&u(x=>{x.contractRefYear=(v>=2000&&v<=2100)?v:undefined})}}/></label>
<div class="seg" style=${{padding:2}}><button style=${{padding:'3px 7px',fontSize:10.5}} class=${metric==='sal'?'on':''} onClick=${()=>setMetric('sal')}>Massa Salarial</button><button style=${{padding:'3px 7px',fontSize:10.5}} class=${metric==='count'?'on':''} onClick=${()=>setMetric('count')}>Nº Atletas</button>
</div><div class="seg" style=${{padding:2}}><button style=${{padding:'3px 7px',fontSize:10.5}} class=${simMode==='current'?'on':''} onClick=${()=>setSimMode('current')}>Atual</button><button style=${{padding:'3px 7px',fontSize:10.5}} class=${simMode==='post'?'on':''} onClick=${()=>setSimMode('post')}>Pós-Simulação</button></div></div>`}>${!wall.totalCount?html`<div class="empty-state">Importe o elenco com salários e vencimentos para visualizar o Muro de Vencimentos.</div>`:html`
<div class="chart-svg-frame" onPointerLeave=${()=>{hlController.hover(null);chartTooltip.hide()}}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}><line x1=${PL} y1=${H-PB} x2=${W-PR} y2=${H-PB} stroke="rgba(255,255,255,0.22)"/>${visibleBuckets.map((b,bi)=>{
const v=metric==='sal'?b.sal:b.count,bh=Math.max(v>0?6:0,(v/maxV)*(H-PT-PB-18));const bx=PL+bi*colW+8,bw=Math.max(16,colW-16),by=H-PB-bh,col=sevCol(b.sev),isSel=selBucket===b.k;return html`<g key=${b.k} style=${{cursor:'pointer'}} onClick=${()=>setSelBucket(isSel?null:b.k)}
onPointerEnter=${e=>chartTooltip.show('cw-'+b.k,{title:b.l,badge:`${b.count} atl.`,rows:[{label:`Massa (${perShort})`,value:fm(b.sal),color:col},{label:'% da Folha',value:wall.totalSal>0?`${f1((b.sal/wall.totalSal)*100)}%`:'0%'}],note:'Clique na barra para abrir lista nominal'},e.clientX,e.clientY)}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}><rect x=${bx} y=${by} width=${bw} height=${bh} rx="6" fill=${col} fillOpacity=${isSel?0.95:0.74} stroke=${isSel?'#fff':'rgba(255,255,255,0.16)'} strokeWidth=${isSel?1.8:1}/>${b.count>0&&html`<text x=${bx+bw/2} y=${Math.max(13,by-6)} textAnchor="middle" fontSize="10" fontWeight="700" fill="#e2e8f0">${metric==='sal'?fmtMoneyCompact(b.sal,cur):`${b.count} atl.`}</text>`}
${b.items.slice(0,8).map((it,di)=>{
const dx=bx+8+(di%4)*Math.max(7,(bw-16)/3.5),dy=H-PB-8-Math.floor(di/4)*8,hk=String(it.r?.id||it.r?.n||'');return html`<circle key=${hk+di} data-hl-id=${hk} cx=${dx} cy=${dy} r="3" fill="#fff" fillOpacity="0.9" onPointerEnter=${ev=>{ev.stopPropagation();hlController.hover(hk)}}/>`;
})}
<text x=${bx+bw/2} y=${H-PB+15} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#cbd5e1">${b.l}</text><text x=${bx+bw/2} y=${H-PB+28} textAnchor="middle" fontSize="9" fill="#94a3b8">${b.count} atl.</text></g>`;
})}
</svg></div>${activeBucket&&html`<div class="cwall-drill"><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}><b style=${{fontSize:12}}>${activeBucket.l} — ${activeBucket.count} atleta(s) · ${fm(activeBucket.sal)}/${perShort}</b><button class="btn-ghost btn-sm" onClick=${()=>setSelBucket(null)}>Fechar</button></div>${!activeBucket.items.length?html`<div style=${{fontSize:11.5,color:'var(--tx2)'}}>Nenhum atleta nesta faixa.</div>`:html`
<div style=${{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:6}}>${activeBucket.items.map((it,idx)=>html`<div key=${idx} style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,padding:'6px 9px',borderRadius:8,background:'rgba(255,255,255,0.035)',border:'1px solid var(--ln)'}}>
<div style=${{minWidth:0,cursor:'pointer'}} onClick=${()=>it.r?.id&&onInspect(it.r)}><div class="trunc" style=${{fontWeight:700,fontSize:12}}>${it.r?.n}</div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>${it.exp} · ${fm(it.sal)}${it.simNote?` · ${it.simNote}`:''}</div></div>${u&&!it.simNote&&html`<button class="btn-secondary btn-sm" onClick=${()=>planExit(it.r)}>Planejar Saída</button>`}
</div>`)}
</div>`}
</div>`}`}
</${ChartCard}>`;}
function SalariosVisao({d,u,budget,onInspect,goSub}){
const[expNote,setExpNote]=useState('');
const cur=d.cur||'€',mult=d.salMult||12,perShort=mult===52?'sem':'mês',fm=x=>fmtMoney(x,cur,0);const pct=budget.pctCap;const topList=(budget.salList||[]).slice(0,10);const tot=budget.payrollAct||0;
const sectorSegments=useMemo(()=>{
const map=new Map();
const labelOf={g:'Goleiros',zag:'Zagueiros',lat:'Laterais',vol:'Volantes',mei:'Meias',pon:'Pontas',ata:'Atacantes',d:'Defensores',m:'Meias',a:'Atacantes'};
(budget.salList||[]).forEach(it=>{
const c=posCat(it.pos)?.r||ptype(it.pos)||'m';
const lbl=labelOf[c]||'Outros';
map.set(lbl,(map.get(lbl)||0)+Math.max(0,Number(it.v)||0));
});
const raw=Array.from(map.entries()).map(([label,value])=>({key:label.toLowerCase(),label,value}));
return typeof HubBridge==='object'&&HubBridge?HubBridge.buildCompositionSegments(raw,{maxSlices:6}):raw;
},[budget.salList]);
const exportSalariosXlsx=()=>{
if(typeof FluScoutOfflineXlsx!=='object'||!FluScoutOfflineXlsx){setExpNote('Exportador offline indisponível.');return;}
const sheets=[
{
name:'Orçamento & Caixa',
headers:['Indicador',`Valor (${cur})`,'Observação'],
numStyles:[0,3,0],
rows:[
['Orçamento Transf. Atual',Number(budget.verbaTransfAtual)||0,''],
['Retenção de Vendas (%)',Number(budget.pctRet)||0,'%'],
['Receita Retida Vendas',Number(budget.verbaVendasRetida)||0,''],
['Taxas de Empréstimo (+)',Number(budget.loanFeeTotal)||0,''],
['Gasto Compras Planejadas (-)',Number(budget.buyFeeTotal)||0,''],
['Caixa Transf. Projetado',Number(budget.caixaTransferenciasProjetado)||0,''],
[`Folha Atual (/${perShort})`,Number(budget.payrollAct)||0,''],
[`Teto Salarial (/${perShort})`,Number(budget.payrollCap)||0,''],
[`Folha Projetada (/${perShort})`,Number(budget.folhaProjetada)||0,''],
[`Saldo de Folha (/${perShort})`,budget.saldoFolha!=null?Number(budget.saldoFolha):null,''],
[`Economia Simulada (/${perShort})`,Number(budget.totEcoPeriod)||0,''],
['Economia Simulada (anual)',Number(budget.totEcoAnnual)||0,'']
]
},
{
name:'Folha Salarial',
headers:['#','Atleta','Posição',`Salário/${perShort} (${cur})`,`Anualizado (${cur})`,'% da Folha'],
numStyles:[3,0,0,3,3,2],
rows:(budget.salList||[]).map((it,i)=>[i+1,it.n||'',it.pos||'',Number(it.v)||0,(Number(it.v)||0)*mult,tot>0?Number((((Number(it.v)||0)/tot)*100).toFixed(2)):0])
},
{
name:'Movimentações',
headers:['Tipo','Atleta',`Salário/${perShort} (${cur})`,'Valor / Taxa','Simulado / Status'],
numStyles:[0,0,3,3,0],
rows:[
...(d.sell||[]).filter(r=>r&&r.n&&r.n.trim()).map(r=>['Venda',r.n,parseSal(r.s)||null,num(r.v)||null,r.sim!==false?'Simulado':'Inativo']),
...(d.loan||[]).filter(r=>r&&r.n&&r.n.trim()).map(r=>['Empréstimo',r.n,parseSal(r.s)||null,num(r.u)||null,`${r.sim!==false?'Simulado':'Inativo'} · ${r.pctSal??100}% sal.`]),
...(d.buy||[]).filter(r=>r&&r.n&&r.n.trim()).map(r=>['Compra',r.n,parseSal(r.s)||null,num(r.c)||null,'Planejada'])
]
}
];
 const res=FluScoutOfflineXlsx.exportWorkbook({filename:`salarios-${(d.club||'clube').replace(/\s+/g,'-')}-${new Date().toISOString().slice(0,10)}.xlsx`,sheets});
 setExpNote(res.ok?`Exportado: ${res.filename} (${res.sheetCount} abas · ${(res.byteLength/1024).toFixed(1)} KB)`:`Erro: ${res.error}`);
};
return html`<div style=${{display:'flex',flexDirection:'column',gap:16}}>
<div class="kpi-grid"><div class="kpi-tile elev-1"><span class="kpi-lbl">Folha Atual (${perShort})</span><span class="kpi-val">${fm(budget.payrollAct)}</span><span class="kpi-sub">${fm(budget.payrollAct*mult)} / ano · ${budget.salList.length} com salário</span>
</div><div class="kpi-tile elev-1"><span class="kpi-lbl">Teto Salarial (${perShort})</span><span class="kpi-val" style=${{color:pct!=null&&pct>100?'var(--sem-bad)':'var(--club-3-ink)'}}>${budget.payrollCap>0?fm(budget.payrollCap):'Não definido'}</span>
<span class="kpi-sub">${pct!=null?`${f1(pct)}% utilizado`:'Configure em Orçamento & Caixa'}</span></div><div class="kpi-tile elev-1"><span class="kpi-lbl">Folha Projetada (${perShort})</span><span class="kpi-val" style=${{color:budget.saldoFolha!=null&&budget.saldoFolha<0?'var(--sem-bad)':'var(--sem-ok)'}}>${fm(budget.folhaProjetada)}</span>
<span class="kpi-sub">${budget.saldoFolha!=null?`Saldo: ${fm(budget.saldoFolha)}`:'Com saídas e compras'}</span></div><div class="kpi-tile elev-1"><span class="kpi-lbl">Economia Simulada (${perShort})</span><span class="kpi-val" style=${{color:'var(--sem-ok)'}}>${fm(budget.totEcoPeriod)}</span>
<span class="kpi-sub">${fm(budget.totEcoAnnual)} / ano</span></div></div><${ContractWallSVG} d=${d} u=${u} budget=${budget} onInspect=${onInspect}/>${typeof RingDonutSVG==='function'&&html`<${RingDonutSVG} segments=${sectorSegments} centerValue=${fmtMoneyCompact(tot,cur)} centerSub=${`Folha /${perShort}`} cur=${cur} title="Distribuição Salarial por Setor" badge=${html`<span class="br-badge fm">Elenco</span>`} exportMeta=${{title:'Distribuição Salarial por Setor',sub:`Folha atual: ${fm(tot)}/${perShort}`,badge:'Elenco'}}/>`}<div class="card elev-1"><div class="card-hd"><h4 class="card-title">Maiores Salários do Elenco</h4><div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><button class="btn-secondary btn-sm" onClick=${exportSalariosXlsx} title="Exportar Orçamento, Folha e Movimentações em .xlsx"><${Icon} name="download" sz=${13}/> Exportar .xlsx</button><button class="btn-secondary btn-sm" onClick=${()=>goSub('orcamento')}>Abrir Orçamento & Caixa</button><button class="btn-primary btn-sm" onClick=${()=>goSub('compras')}>Plano de Compras</button></div></div>${expNote&&html`<div style=${{fontSize:11.5,color:'var(--sem-ok)',padding:'6px 10px',borderRadius:8,background:'rgba(52,211,153,0.1)',border:'1px solid rgba(52,211,153,0.28)'}}>${expNote}</div>`}${!topList.length?html`<div class="empty-state">Nenhum salário detectado no elenco ativo. Importe a vista do FM contendo a coluna <b>Salário</b> ou preencha na aba <b>Mercado</b>.</div>`:html`
<div style=${{overflowX:'auto'}}><table class="rank-tbl">
<thead><tr><th class="c" style=${{width:40}}>#</th><th style=${{textAlign:'left'}}>Atleta</th><th style=${{textAlign:'left'}}>Posição</th><th class="c">Salário/${perShort}</th><th class="c">Anualizado</th><th class="c">% da Folha</th></tr></thead><tbody>${topList.map((it,i)=>{
const share=tot>0?(it.v/tot)*100:0;return html`<tr key=${it.r?.id||i} onClick=${()=>it.r&&onInspect(it.r)}><td class="c tnum" style=${{color:'var(--tx2)'}}>${i+1}</td><td style=${{fontWeight:700}}>${it.n}</td><td style=${{color:'var(--tx2)'}}>${it.pos||'—'}</td><td class="c tnum" style=${{fontWeight:700}}>${fm(it.v)}</td><td class="c tnum" style=${{color:'var(--tx2)'}}>${fm(it.v*mult)}</td><td class="c tnum"><span class="bdg bdg-sc-lo">${f1(share)}%</span></td></tr>`;})}</tbody></table></div>`}
</div></div>`;}
const HBM_PILLARS=['FIN','CRI','CON','DRI','DEF','INT'];function HyperBarMatrix({rows,totPayroll,totMins,cur,perShort,sortK,sortDir,toggleSort,onInspect}){
const[page,setPage]=useState(0);const[pageSize,setPageSize]=useState(25);const pages=Math.max(1,Math.ceil(rows.length/pageSize));const curPage=Math.min(page,pages-1);const visible=useMemo(()=>rows.slice(curPage*pageSize,(curPage+1)*pageSize),[rows,curPage,pageSize]);
useEffect(()=>{setPage(0)},[rows.length,pageSize,sortK,sortDir]);const ar=k=>sortK===k?(sortDir==='desc'?' ▼':' ▲'):'';const barColor=v=>v>=78?CHART_SEM.ok:v>=73?CHART_SEM.info:v>=66?CHART_SEM.warn:CHART_SEM.bad;return html`<div class="hl-scope" data-hl-active="0" style=${{display:'flex',flexDirection:'column',gap:10}}>
<div class="hbm-wrap" onPointerLeave=${()=>{hlController.hover(null);chartTooltip.hide()}}><table class="hbm-tbl"><thead><tr><th class="c" style=${{width:34}}>#</th><th class="sticky-col" style=${{textAlign:'left',minWidth:155}}>Atleta</th><th class="c sh" style=${{width:54}} onClick=${()=>toggleSort('min')}>Min'${ar('min')}</th>${HBM_PILLARS.map((pk,pi)=>html`<th key=${pk} class="c sh" style=${{width:64}} onClick=${()=>toggleSort('p'+pi)}>${pk}${ar('p'+pi)}</th>`)}
<th class="c sh" style=${{width:70}} onClick=${()=>toggleSort('idxGeral')}>Geral${ar('idxGeral')}</th><th class="c sh" style=${{width:48}} onClick=${()=>toggleSort('ovr')}>OVR${ar('ovr')}</th><th class="c sh" style=${{width:110}} onClick=${()=>toggleSort('sal')}>Sal/${perShort} (Gap)${ar('sal')}</th></tr></thead><tbody>${visible.map(({r,det,isMarket},i)=>{
const rk=curPage*pageSize+i+1;const key=String(r.id||r.n);const mins=parseMins(r.min);const sal=parseSal(r.sal);const pctSal=!isMarket&&totPayroll>0&&sal>0?(sal/totPayroll)*100:null;const pctMin=!isMarket&&totMins>0&&mins>0?(mins/totMins)*100:null;
const gapPP=(pctSal!=null&&pctMin!=null)?(pctSal-pctMin):null;const pillars=det?.hexPillars||[];const ovrCol=det.ovr>=84?'#38bdf8':det.ovr>=77?'#fbbf24':det.ovr>=70?'#34d399':'#94a3b8';return html`<tr key=${key+rk} data-hl-id=${key} onClick=${()=>onInspect(r)}
onPointerEnter=${e=>{
hlController.hover(key);chartTooltip.show(`hbm-${key}`,{
title:r.n,sub:`${r.pos||'—'} · ${r.club||'—'} · ${isMarket?'Mercado':'Meu Elenco'}`,
badge:`OVR ${det.ovr??'—'}`,
rows:[
{label:'Idx Geral / Liga',value:`${det.idxGeral??'—'} / ${det.idxLiga??'—'}`},
{label:'Salário',value:sal>0?fmtMoneyCompact(sal,cur)+'/'+perShort:'—'},
...(gapPP!=null?[{label:'% Folha vs % Min',value:`${f1(pctSal)}% vs ${f1(pctMin)}% (${gapPP>0?'+':''}${f1(gapPP)} p.p.)`,color:gapPP>3?CHART_SEM.bad:gapPP<-1?CHART_SEM.ok:CHART_SEM.info}]:[])
],
note:det.gkFallback?'Goleiro: pilares ofensivos/linha exibidos como N/D':null
},e.clientX,e.clientY);}}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}><td class="c" style=${{color:'var(--tx2)'}}>${rk}</td><td class="sticky-col" style=${{background:'#121620'}}><div style=${{fontWeight:700}} class="trunc">${r.n} ${isMarket&&html`<span class="bdg bdg-ln" style=${{marginLeft:3}}>Merc.</span>`}</div><div style=${{fontSize:10,color:'var(--tx2)'}}>${r.pos||'—'} · ${det.secShort}</div></td><td class="c">${mins?mins+"'":'—'}</td>${HBM_PILLARS.map((_,pi)=>{
const ax=pillars[pi];const v=(!det.gkFallback&&ax&&ax.val!=null&&Number.isFinite(ax.val))?ax.val:null;const pct=v!=null?clamp(((v-45)/54)*100,4,100):0;return html`<td key=${pi} class="c">${v!=null?html`<div title=${`${ax.l}: ${v}`} style=${{display:'flex',flexDirection:'column',alignItems:'center',gap:2}}><div class="hbm-bar-box"><div class="hbm-bar-fill" style=${{width:`${pct.toFixed(1)}%`,background:barColor(v)}}></div><div class="hbm-tick73"></div></div><span style=${{fontSize:9.5,color:'var(--tx2)',lineHeight:1}}>${v}</span></div>`:html`<span style=${{fontSize:10,color:'var(--tx3)'}}>N/D</span>`}
</td>`;})}
<td class="c"><span class=${det.mgmt.cls}>${det.idxGeral??'—'}</span></td><td class="c" style=${{fontWeight:800,color:ovrCol}}>${det.ovr??'—'}</td><td class="c"><div>${sal?fmtMoneyCompact(sal,cur):'—'}</div>${gapPP!=null&&html`<div style=${{fontSize:9.5,color:gapPP>3?CHART_SEM.bad:gapPP<-1?CHART_SEM.ok:'var(--tx3)'}}>${gapPP>0?'+':''}${f1(gapPP)} p.p.</div>`}
</td></tr>`;})}
</tbody></table></div><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap',fontSize:11,color:'var(--tx2)'}}><div style=${{display:'flex',alignItems:'center',gap:6}}><span>Exibindo ${rows.length?curPage*pageSize+1:0}–${Math.min(rows.length,(curPage+1)*pageSize)} de <b>${rows.length}</b></span>
<select value=${pageSize} onChange=${e=>setPageSize(+e.target.value)} style=${{padding:'2px 6px',borderRadius:6,background:'rgba(255,255,255,0.06)',border:'1px solid var(--ln-hi)'}}><option value="25">25 / pág</option><option value="50">50 / pág</option><option value="100">100 / pág</option></select></div><div style=${{display:'flex',gap:4,alignItems:'center'}}><button class="btn-secondary btn-sm" disabled=${curPage===0} onClick=${()=>setPage(p=>Math.max(0,p-1))}>‹ Ant.</button><span class="tnum" style=${{padding:'0 6px'}}>Pág. ${curPage+1}/${pages}</span><button class="btn-secondary btn-sm" disabled=${curPage>=pages-1} onClick=${()=>setPage(p=>Math.min(pages-1,p+1))}>Próx. ›</button></div></div></div>`;}
function RankingView({d,budget,scoresObj,onInspect}){
const[viewMode,setViewMode]=useState('matrix'); // 'matrix' | 'classic'
const[src,setSrc]=useState('squad'); // 'squad' | 'market' | 'all'
const[sec,setSec]=useState('all');const[q,setQ]=useState('');const[sortK,setSortK]=useState('idxGeral');const[sortDir,setSortDir]=useState('desc');const[expNote,setExpNote]=useState('');const cur=d.cur||'€',perShort=(d.salMult||12)===52?'sem':'mês';const{totPayroll,totMins}=useMemo(()=>{
const sq=budget?.act||[];const tp=sq.reduce((a,r)=>a+parseSal(r.sal),0);const tm=sq.reduce((a,r)=>a+parseMins(r.min),0);return{totPayroll:tp,totMins:tm};},[budget?.act]);const rows=useMemo(()=>{
const out=[];if((src==='squad'||src==='all')&&scoresObj?.squadScores){
scoresObj.squadScores.forEach((det,r)=>out.push({r,det,isMarket:false}));}
if((src==='market'||src==='all')&&scoresObj?.marketScores){
scoresObj.marketScores.forEach((det,r)=>out.push({r,det,isMarket:true}));}
const qn=nz(q);const valOf=x=>{
if(sortK==='sal')return parseSal(x.r.sal);if(sortK==='min')return parseMins(x.r.min);if(sortK==='med')return pn(x.r.med);if(/^p[0-5]$/.test(sortK)){
const idx=+sortK[1];return (!x.det?.gkFallback&&x.det?.hexPillars?.[idx]?.val!=null)?x.det.hexPillars[idx].val:-1;}
return x.det?.[sortK]??-1;};return out.filter(it=>{
if(sec!=='all'){
const c=posCat(it.r.pos)?.r||ptype(it.r.pos);if(sec==='g'&&c!=='g')return false;if(sec==='d'&&c!=='zag'&&c!=='lat'&&c!=='d')return false;if(sec==='m'&&c!=='vol'&&c!=='mei'&&c!=='m')return false;if(sec==='a'&&c!=='pon'&&c!=='ata'&&c!=='a')return false;
}
if(qn&&!nz(it.r.n).includes(qn)&&!nz(it.r.club).includes(qn)&&!nz(it.r.pos).includes(qn))return false;return true;}).sort((a,b)=>{
const diff=valOf(a)-valOf(b);return sortDir==='desc'?-diff:diff;});},[scoresObj,src,sec,q,sortK,sortDir]);const toggleSort=k=>{
if(sortK===k)setSortDir(d0=>d0==='desc'?'asc':'desc');else{setSortK(k);setSortDir('desc')}
};const exportRankingXlsx=()=>{
if(typeof FluScoutOfflineXlsx!=='object'||!FluScoutOfflineXlsx){setExpNote('Exportador offline indisponível.');return;}
if(!rows.length){setExpNote('Nenhum atleta no filtro atual para exportar.');return;}
const gFm=typeof FluScoutGlossary==='object'&&FluScoutGlossary.FM?FluScoutGlossary.FM:null;
const gHdr=typeof FluScoutGlossary==='object'&&FluScoutGlossary.XLSX_HEADERS?.fmRanking?FluScoutGlossary.XLSX_HEADERS.fmRanking:null;
const hdrs=gHdr
?[...gHdr.slice(0,12),`Salário/${perShort} (${cur})`,...gHdr.slice(12)]
:['#','ID','Atleta','Clube','Posição','Idade','Minutos','Nota Média','Índice Liga','Índice Posição','Índice Geral','OVR',`Salário/${perShort} (${cur})`,'Origem','Status da Avaliação'];
const sheets=[{
name:'Ranking do Elenco',
headers:hdrs,
numStyles:[3,0,0,0,0,3,3,2,2,2,2,3,3,0,0],
rows:rows.map(({r,det,isMarket},i)=>[
i+1,r.id||'',r.n||'',r.club||'',r.pos||'',Number(r.age)||null,parseMins(r.min)||null,r.med?pn(r.med):null,
det?.idxLiga??null,det?.idxPos??null,det?.idxGeral??null,det?.ovr??null,parseSal(r.sal)||null,
isMarket?'Mercado':'Elenco',det?.gkFallback?(gFm?.flags?.gkFallback||'Goleiro (padrão)'):(det?.lowSample?(gFm?.flags?.lowSample||'Poucos minutos'):(gFm?.flags?.ok||'OK'))
])
}];
const res=FluScoutOfflineXlsx.exportWorkbook({filename:`ranking-elenco-${src}-${new Date().toISOString().slice(0,10)}.xlsx`,sheets});
setExpNote(res.ok?`Exportado: ${res.filename} (${res.rowCount} linhas · ${(res.byteLength/1024).toFixed(1)} KB)`:`Erro: ${res.error}`);
};const ar=k=>sortK===k?(sortDir==='desc'?' ▼':' ▲'):'';return html`<div class="card elev-1"><div class="card-hd"><div><h4 class="card-title">Ranking do Elenco</h4><div style=${{fontSize:11.5,color:'var(--tx2)'}}>Ordenável por 6 pilares, índices e impacto salarial em relação aos minutos jogados</div>
</div><div style=${{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><button class="btn-secondary btn-sm" onClick=${exportRankingXlsx} title="Exportar ranking do elenco filtrado em .xlsx"><${Icon} name="download" sz=${13}/> Exportar .xlsx</button><div class="seg"><button class=${viewMode==='matrix'?'on':''} onClick=${()=>setViewMode('matrix')}>Matriz Visual</button><button class=${viewMode==='classic'?'on':''} onClick=${()=>setViewMode('classic')}>Tabela Clássica</button>
</div><div class="seg"><button class=${src==='squad'?'on':''} onClick=${()=>setSrc('squad')}>Meu Elenco</button><button class=${src==='market'?'on':''} onClick=${()=>setSrc('market')}>Mercado</button><button class=${src==='all'?'on':''} onClick=${()=>setSrc('all')}>Todos</button></div></div></div>${expNote&&html`<div style=${{fontSize:11.5,color:'var(--sem-ok)',padding:'6px 10px',borderRadius:8,background:'rgba(52,211,153,0.1)',border:'1px solid rgba(52,211,153,0.28)'}}>${expNote}</div>`}<div style=${{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><input class="sbox" style=${{flex:'1 1 200px'}} placeholder="Filtrar nome, posição ou clube..." value=${q} onChange=${e=>setQ(e.target.value)}/><div class="pfilt" style=${{marginTop:0}}>${[['all','Todos'],['g','GOL'],['d','DEF'],['m','MEI'],['a','ATA']].map(([k,l])=>html`<button key=${k} class=${sec===k?'on':''} onClick=${()=>setSec(k)}>${l}</button>`)}
</div></div>${!rows.length?html`<div class="empty-state">Sem atletas ranqueados neste filtro. Importe um HTML do FM 2024 na aba <b>Mercado → Importar FM</b>.</div>`
:(viewMode==='matrix'
?html`<${HyperBarMatrix} rows=${rows} totPayroll=${totPayroll} totMins=${totMins} cur=${cur} perShort=${perShort} sortK=${sortK} sortDir=${sortDir} toggleSort=${toggleSort} onInspect=${onInspect}/>`
:html`
<div style=${{maxHeight:440,overflow:'auto'}}><table class="rank-tbl"><thead><tr><th class="c" style=${{width:38}}>#</th><th style=${{textAlign:'left'}}>Atleta</th><th class="c sh" onClick=${()=>toggleSort('ovr')}>OVR${ar('ovr')}</th>
<th class="c sh" onClick=${()=>toggleSort('idxLiga')}>Idx Liga${ar('idxLiga')}</th><th class="c sh" onClick=${()=>toggleSort('idxPos')}>Idx Pos${ar('idxPos')}</th><th class="c sh" onClick=${()=>toggleSort('idxGeral')}>Idx Geral${ar('idxGeral')}</th><th class="c sh" onClick=${()=>toggleSort('med')}>Méd${ar('med')}</th><th class="c sh" onClick=${()=>toggleSort('min')}>Min${ar('min')}</th><th class="c sh" onClick=${()=>toggleSort('sal')}>Sal/${perShort}${ar('sal')}</th></tr></thead><tbody>${rows.slice(0,150).map(({r,det,isMarket},i)=>{
const ovrCol=det.ovr>=84?'#38bdf8':det.ovr>=77?'#fbbf24':det.ovr>=70?'#34d399':'#94a3b8';return html`<tr key=${(r.id||r.n)+i} onClick=${()=>onInspect(r)}><td class="c tnum" style=${{color:'var(--tx2)'}}>${i+1}</td>
<td><div style=${{fontWeight:700}}>${r.n} ${isMarket&&html`<span class="bdg bdg-ln" style=${{marginLeft:4}}>Mercado</span>`}</div><div style=${{fontSize:10.5,color:'var(--tx2)'}}>${r.pos||'—'}${r.club&&r.club!=='-'?' · '+r.club:''}</div></td>
<td class="c tnum" style=${{fontWeight:800,color:ovrCol}}>${det.ovr??'—'}</td><td class="c tnum">${det.idxLiga??'—'}</td><td class="c tnum">${det.idxPos??'—'}</td><td class="c tnum"><span class=${det.mgmt.cls}>${det.idxGeral??'—'}</span></td><td class="c tnum">${r.med||'—'}</td><td class="c tnum">${parseMins(r.min)?parseMins(r.min)+"'":'—'}</td><td class="c tnum">${parseSal(r.sal)?fmtMoney(parseSal(r.sal),cur,0):'—'}</td></tr>`;})}</tbody></table></div>`)}
</div>`;}
