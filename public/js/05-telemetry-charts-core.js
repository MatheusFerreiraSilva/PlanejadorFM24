const CHART_SEM={
 ok:'#34d399',info:'#60a5fa',warn:'#fbbf24',bad:'#fb7185',nd:'#64748b',
 seriesA:'#38bdf8',seriesB:'#fbbf24',grid:'rgba(255,255,255,0.09)',ref:'rgba(255,255,255,0.66)',bg:'#08090C'
};const CHART_AXES_META={
 FIN:{k:'FIN',short:'FIN',l:'Finalização',desc:'npG+Ast/90, xG+xA/90 e % Remates no Alvo'},
 CRI:{k:'CRI',short:'CRI',l:'Criação',desc:'Passes Decisivos + OCG/90, xA/90 e % Cruzamentos'},
 CON:{k:'CON',short:'CON',l:'Construção & Retenção',desc:'Passes C/90, % Passe e Retenção de Posse'},
 DRI:{k:'DRI',short:'MOB',l:'Drible & Mobilidade',desc:'Fintas/90 e Sprints/90'},
 DEF:{k:'DEF',short:'DEF',l:'Defesa & Aéreo',desc:'Desarmes + Interceptações/90, % Desarme e % Aéreo'},
 INT:{k:'INT',short:'INT',l:'Intensidade & Nota',desc:'Pressões Concluídas/90 e Classificação Média'},
 REF:{k:'REF',short:'REF',l:'% Defesas',desc:'Percentual de defesas realizadas'},
 XGP:{k:'XGP',short:'XGP',l:'Gols Evitados/90',desc:'xGP/90 (gols evitados acima do esperado)'},
 SEG:{k:'SEG',short:'SEG',l:'% Clean Sheets',desc:'Jogos sem sofrer gols'},
 JOG:{k:'JOG',short:'JOG',l:'% Passe',desc:'Precisão na reposição com os pés'},
 AER:{k:'AER',short:'AER',l:'% Domínio Aéreo',desc:'Eficiência nas bolas aéreas na área'},
 CON_GK:{k:'CON',short:'CON',l:'Regularidade',desc:'Classificação média do goleiro'}
};const liftHexForObsidian=(rawHex,minContrast=4.5,bgHex='#111319')=>{
 const hex=normalizeHex(rawHex,'#60A5FA'); if(contrastRatio(hex,bgHex)>=minContrast)return hex; const{r,g,b}=hexToRgb(hex); const{h,s,l}=rgbToHsl(r,g,b); const sat=s<0.08?s:Math.max(s,0.68); for(let step=1;step<=40;step++){
  const nl=Math.min(0.92,l+(1-l)*(step/40));  const rgb=hslToRgb(h,sat,nl);  const cand=rgbToHex(rgb.r,rgb.g,rgb.b);  if(contrastRatio(cand,bgHex)>=minContrast)return cand; }
 return ensureContrast(hex,bgHex,minContrast);};const deriveChartPalette=clubTheme=>{
 const t={...DEFAULT_CLUB_THEME,...(clubTheme||{})}; const c1Data=liftHexForObsidian(t.c1,4.5,'#111319'); const c2Raw=normalizeHex(t.c2,'#64748B'); const c2Data=liftHexForObsidian(c2Raw,4.5,'#111319'); const c3Data=liftHexForObsidian(t.c3,4.5,'#111319');
 const hA=rgbToHsl(hexToRgb(c1Data).r,hexToRgb(c1Data).g,hexToRgb(c1Data).b).h; const hB=rgbToHsl(hexToRgb(c2Data).r,hexToRgb(c2Data).g,hexToRgb(c2Data).b).h; const hueDist=Math.min(Math.abs(hA-hB),360-Math.abs(hA-hB)); const pairDist=Math.hypot(hexToRgb(c1Data).r-hexToRgb(c2Data).r,hexToRgb(c1Data).g-hexToRgb(c2Data).g,hexToRgb(c1Data).b-hexToRgb(c2Data).b); return{
  c1Data,c2Data,c3Data,
  seriesA:CHART_SEM.seriesA,
  seriesB:CHART_SEM.seriesB,
  clubPairDistinct:hueDist>=60||pairDist>=95,
  ok:CHART_SEM.ok,info:CHART_SEM.info,warn:CHART_SEM.warn,bad:CHART_SEM.bad,nd:CHART_SEM.nd,
  grid:CHART_SEM.grid,ref:CHART_SEM.ref
 };};const safeSvgId=(prefix='svg')=>{
 const raw=typeof React.useId==='function'?React.useId():String(Math.random()).slice(2); return`${prefix}-${String(raw).replace(/[^a-zA-Z0-9_-]/g,'')}`;};const scaleLinear=(v,d0,d1,r0,r1)=>Math.abs(d1-d0)<1e-9?r0:r0+((v-d0)/(d1-d0))*(r1-r0);const polarToCart=(cx,cy,r,deg)=>{
 const rad=((deg-90)*Math.PI)/180; return[cx+r*Math.cos(rad),cy+r*Math.sin(rad)];};const describeArc=(cx,cy,r,startDeg,endDeg)=>{
 const[sx,sy]=polarToCart(cx,cy,r,startDeg); const[ex,ey]=polarToCart(cx,cy,r,endDeg); const large=Math.abs(endDeg-startDeg)>180?1:0; const sweep=endDeg>=startDeg?1:0; return`M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} ${sweep} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
};const describeDonutWedge=(cx,cy,rIn,rOut,startDeg,endDeg)=>{
 const[ox1,oy1]=polarToCart(cx,cy,rOut,startDeg); const[ox2,oy2]=polarToCart(cx,cy,rOut,endDeg); const[ix2,iy2]=polarToCart(cx,cy,rIn,endDeg); const[ix1,iy1]=polarToCart(cx,cy,rIn,startDeg); const large=Math.abs(endDeg-startDeg)>180?1:0;
 return`M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 ${large} 1 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${ix2.toFixed(2)} ${iy2.toFixed(2)} A ${rIn.toFixed(2)} ${rIn.toFixed(2)} 0 ${large} 0 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
};const fmtChartDelta=(v,dec=1)=>{
 if(v===null||v===undefined||!Number.isFinite(v))return'—'; const sign=v>0.0005?'+':''; return`${sign}${Number(v).toFixed(dec).replace('.',',')}`;};const chartTooltip={
 el:null,
 setter:null,
 activeKey:null,
 rafId:0,
 lastX:-9999,
 lastY:-9999,
 _applyPos(){
  this.rafId=0;  const el=this.el;  if(!el||!this.activeKey)return;  const w=el.offsetWidth||220,h=el.offsetHeight||90;  const vw=typeof window!=='undefined'?window.innerWidth:1280;  const vh=typeof window!=='undefined'?window.innerHeight:800;
  let x=this.lastX+14,y=this.lastY-h-12;  if(x+w+12>vw)x=this.lastX-w-14;  x=Math.max(12,Math.min(vw-w-12,x));  if(y<12)y=this.lastY+16;  y=Math.max(12,Math.min(vh-h-12,y));  el.style.transform=`translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; },
 show(key,payload,clientX,clientY){
  if(typeof clientX==='number'&&typeof clientY==='number'){
   this.lastX=clientX;this.lastY=clientY;  }
  if(this.activeKey!==key){
   this.activeKey=key;   if(this.setter)this.setter(payload);  }
  if(!this.rafId&&typeof requestAnimationFrame==='function'){
   this.rafId=requestAnimationFrame(()=>this._applyPos());  }
 },
 move(clientX,clientY){
  if(!this.activeKey)return;  this.lastX=clientX;this.lastY=clientY;  if(!this.rafId&&typeof requestAnimationFrame==='function'){
   this.rafId=requestAnimationFrame(()=>this._applyPos());  }
 },
 hide(){
  if(!this.activeKey)return;  this.activeKey=null;  if(this.rafId&&typeof cancelAnimationFrame==='function'){cancelAnimationFrame(this.rafId);this.rafId=0}
  if(this.setter)this.setter(null);  if(this.el)this.el.style.transform='translate3d(-9999px,-9999px,0)'; }
};function ChartTooltipPortal(){
 const[data,setData]=useState(null); const boxRef=React.useRef(null); useEffect(()=>{
  chartTooltip.setter=setData;  const onDismiss=()=>chartTooltip.hide();  const onKey=e=>{if(e.key==='Escape')chartTooltip.hide()};  window.addEventListener('scroll',onDismiss,{capture:true,passive:true});  window.addEventListener('resize',onDismiss,{passive:true});  window.addEventListener('keydown',onKey);  return()=>{
   chartTooltip.setter=null;   window.removeEventListener('scroll',onDismiss,{capture:true});   window.removeEventListener('resize',onDismiss);   window.removeEventListener('keydown',onKey);  }; },[]); useEffect(()=>{
  chartTooltip.el=boxRef.current;  if(data&&boxRef.current)chartTooltip._applyPos(); },[data]); const node=html`<div ref=${boxRef} class=${'chart-tooltip'+(data?' is-open':'')} role="status" aria-live="polite">
  ${data&&html`
   <div class="chart-tt-hd">
    <span class="chart-tt-title">${data.title}</span>
    ${data.badge&&html`<span class="bdg bdg-ln">${data.badge}</span>`}
   </div>
   ${data.sub&&html`<div class="chart-tt-sub">${data.sub}</div>`}
   ${(data.rows||[]).map((rw,i)=>html`<div key=${i} class="chart-tt-row">
    <span style=${{display:'inline-flex',alignItems:'center',gap:6,color:'var(--tx2)'}}>
     ${rw.color&&html`<span class="chart-tt-dot" style=${{background:rw.color}}></span>`}
     <span>${rw.label}</span>
    </span>
    <b style=${{color:rw.valColor||'var(--tx)'}}>${rw.value}</b>
   </div>`)}
   ${data.note&&html`<div class="chart-tt-note">${data.note}</div>`}
  `}
 </div>`; return typeof ReactDOM!=='undefined'&&ReactDOM.createPortal?ReactDOM.createPortal(node,document.body):node;}

const hlController={
 hovId:null,
 pinId:null,
 rafId:0,
 _apply(){
  this.rafId=0;  if(typeof document==='undefined')return;  const activeId=this.pinId!=null?String(this.pinId):(this.hovId!=null?String(this.hovId):null);  document.querySelectorAll('.hl-scope').forEach(sc=>{
   sc.setAttribute('data-hl-active',activeId?'1':'0');  });  document.querySelectorAll('[data-hl-id]').forEach(el=>{
   const match=activeId!==null&&el.getAttribute('data-hl-id')===activeId;   el.classList.toggle('is-hl',match);  }); },
 _sched(){
  if(typeof requestAnimationFrame==='function'){
   if(!this.rafId)this.rafId=requestAnimationFrame(()=>this._apply());  }else{this._apply()}
 },
 hover(id){
  const next=id!=null&&id!==''?String(id):null;  if(this.hovId===next)return;  this.hovId=next;  this._sched(); },
 pin(id){
  const next=id!=null&&id!==''?String(id):null;  this.pinId=(this.pinId===next)?null:next;  this._sched(); },
 clear(){
  if(this.hovId===null&&this.pinId===null)return;  this.hovId=null;this.pinId=null;  if(this.rafId&&typeof cancelAnimationFrame==='function'){cancelAnimationFrame(this.rafId);this.rafId=0}
  this._apply(); }
};function resolveCssVarsString(str,compStyle){
 if(!str||typeof str!=='string'||!str.includes('var('))return str; const getVar=(name,fb)=>{
  if(compStyle&&typeof compStyle.getPropertyValue==='function'){
   const v=compStyle.getPropertyValue(name).trim();   if(v)return v;  }
  return fb||''; }; let out=str; for(let pass=0;pass<3&&out.includes('var(');pass++){
  out=out.replace(/var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g,(_,vn,fb)=>getVar(vn,fb?fb.trim():'#e5e7eb')||'#e5e7eb'); }
 return out;}

function exportSvgCardToPng(svgEl,meta={}){
 return new Promise(resolve=>{
  try{
   if(!svgEl||typeof document==='undefined')return resolve({ok:false,error:'SVG ausente'});   const vb=svgEl.viewBox?.baseVal;   const rect=typeof svgEl.getBoundingClientRect==='function'?svgEl.getBoundingClientRect():{width:640,height:360};
   const sw=Math.max(240,Math.round((vb&&vb.width>0?vb.width:rect.width)||640));   const sh=Math.max(160,Math.round((vb&&vb.height>0?vb.height:rect.height)||360));   const clone=svgEl.cloneNode(true);   clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
   clone.setAttribute('width',String(sw));   clone.setAttribute('height',String(sh));   if(!clone.getAttribute('viewBox'))clone.setAttribute('viewBox',`0 0 ${sw} ${sh}`);   clone.querySelectorAll('image').forEach(im=>{
    const hr=im.getAttribute('href')||im.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';
    if(!/^data:/i.test(hr))im.remove();   });   const cs=typeof getComputedStyle==='function'?getComputedStyle(document.documentElement):null;   const resolveNode=el=>{
    ['fill','stroke','color','stop-color','style'].forEach(at=>{
     const v=el.getAttribute&&el.getAttribute(at);     if(v&&v.includes('var('))el.setAttribute(at,resolveCssVarsString(v,cs));    });    if(el.tagName&&el.tagName.toLowerCase()==='style'&&el.textContent){
     el.textContent=resolveCssVarsString(el.textContent,cs);    }
   };   resolveNode(clone);   clone.querySelectorAll('*').forEach(resolveNode);   const scale=2,padX=28,hdH=56,ftH=32;   const cw=(sw+padX*2)*scale,ch=(sh+hdH+ftH)*scale;   const xml=new XMLSerializer().serializeToString(clone);   const svgUrl='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);   const img=new Image();   img.onload=()=>{
    try{
     const c=document.createElement('canvas');     c.width=cw;c.height=ch;     const ctx=c.getContext('2d');     ctx.scale(scale,scale);     const lw=sw+padX*2,lh=sh+hdH+ftH;     ctx.fillStyle='#0e1017';     ctx.fillRect(0,0,lw,lh);
     const c1=resolveCssVarsString('var(--club-1,#870A28)',cs)||'#870A28';     const c2=resolveCssVarsString('var(--club-2,#00613C)',cs)||'#00613C';     const grd=ctx.createLinearGradient(0,0,lw,0);     grd.addColorStop(0,c1);grd.addColorStop(1,c2);
     ctx.fillStyle=grd;     ctx.fillRect(0,0,lw,4);     ctx.strokeStyle='rgba(255,255,255,0.12)';     ctx.lineWidth=1;     ctx.strokeRect(0.5,0.5,lw-1,lh-1);     ctx.fillStyle='#f8fafc';     ctx.font='700 14px Inter, system-ui, sans-serif';     ctx.fillText(String(meta.title||'Telemetry Studio v7.0'),padX,26,lw-padX*2-120);     if(meta.sub){
      ctx.fillStyle='#94a3b8';      ctx.font='500 11px Inter, system-ui, sans-serif';      ctx.fillText(String(meta.sub),padX,43,lw-padX*2-120);     }
     if(meta.badge){
      ctx.textAlign='right';      ctx.fillStyle='#cbd5e1';      ctx.font='700 11px Inter, system-ui, sans-serif';      ctx.fillText(String(meta.badge),lw-padX,26,140);      ctx.textAlign='left';     }
     ctx.drawImage(img,padX,hdH,sw,sh);     ctx.strokeStyle='rgba(255,255,255,0.08)';     ctx.beginPath();ctx.moveTo(padX,hdH+sh+6);ctx.lineTo(lw-padX,hdH+sh+6);ctx.stroke();     ctx.fillStyle='#94a3b8';     ctx.font='500 10px Inter, system-ui, sans-serif';     ctx.fillText(String(meta.legend||'Planejador FM 2024 v7.0 · SVG Puro Offline'),padX,lh-11,lw-padX*2-130);     ctx.textAlign='right';     ctx.fillText(new Date().toLocaleDateString('pt-BR'),lw-padX,lh-11,120);     ctx.textAlign='left';     const slug=String(meta.filename||meta.title||'telemetry-v7').toLowerCase().replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'grafico-v7';     const triggerDl=href=>{
      const a=document.createElement('a');      a.href=href;a.download=slug+'.png';      document.body.appendChild(a);a.click();a.remove();     };     if(typeof c.toBlob==='function'){
      c.toBlob(blob=>{
       if(blob){
        const u=URL.createObjectURL(blob);        triggerDl(u);        setTimeout(()=>URL.revokeObjectURL(u),1200);        resolve({ok:true,width:cw,height:ch,bytes:blob.size});       }else{
        const durl=c.toDataURL('image/png');        triggerDl(durl);        resolve({ok:true,width:cw,height:ch,bytes:durl.length});       }
      },'image/png');     }else{
      const durl=c.toDataURL('image/png');      triggerDl(durl);      resolve({ok:true,width:cw,height:ch,bytes:durl.length});     }
    }catch(err){resolve({ok:false,error:String(err)})}
   };   img.onerror=()=>resolve({ok:false,error:'Falha ao renderizar SVG para imagem'});   img.src=svgUrl;  }catch(err){resolve({ok:false,error:String(err)})}
 });}

function ChartCard({title,badge,actions,children,cls='',style,exportMeta,bodyStyle}){
 const cardRef=React.useRef(null); const wrapRef=React.useRef(null); const[exporting,setExporting]=useState(false); const onExport=async()=>{
  if(exporting)return;  const svg=wrapRef.current?.querySelector('svg')||cardRef.current?.querySelector('svg');  if(!svg)return;  setExporting(true);  try{await exportSvgCardToPng(svg,exportMeta||{title:typeof title==='string'?title:'Telemetry Studio'})}
  finally{setExporting(false)}
 }; const hasHd=title||badge||actions||exportMeta; return html`<div ref=${cardRef} class=${'chart-card '+cls} style=${style}>
  ${hasHd&&html`<div class="chart-card-hd">
   <div style=${{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',minWidth:0}}>
    ${title&&html`<h5 class="chart-card-title">${title}</h5>`}
    ${badge}
   </div>
   <div style=${{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
    ${actions}
    ${exportMeta&&html`<button type="button" class="btn-ghost chart-export-btn" disabled=${exporting} onClick=${onExport} title="Exportar gráfico em PNG (2× HiDPI)" aria-label="Exportar PNG"><${Icon} name="camera" sz=${13}/><span>${exporting?'...':'PNG'}</span></button>`}
   </div>
  </div>`}
  <div ref=${wrapRef} class="hl-scope" data-hl-active="0" style=${{display:'flex',flexDirection:'column',gap:10,minWidth:0,width:'100%',...(bodyStyle||{})}}>${children}</div>
 </div>`;}

const computeParetoFrontier=pts=>{
 const sorted=[...(pts||[])].filter(p=>p&&!p.lowMin&&!p.isMarket&&Number.isFinite(p.xVal)&&Number.isFinite(p.sc))
  .sort((a,b)=>a.xVal-b.xVal||b.sc-a.sc); const out=new Set();let bestY=-Infinity; sorted.forEach(p=>{if(p.sc>bestY){out.add(String(p.r?.id||p.r?.n||''));bestY=p.sc}}); return out;};const computeDeterministicBeeswarm=(items,sx,xMin,xMax,laneY,rFn,laneHalfH=17)=>{
 const sorted=[...(items||[])].sort((a,b)=>(a.xVal-b.xVal)||(b.sc-a.sc)||String(a.key||'').localeCompare(String(b.key||''))); const placed=[]; const offs=[0]; for(let step=1;step<=10;step++){offs.push(-step*4.2,step*4.2)}
 sorted.forEach(it=>{
  const cx=clamp(sx(it.xVal),xMin,xMax);  const cr=rFn(it);  let bestY=laneY,bestPen=Infinity;  for(const dy of offs){
   const cy=laneY+dy;   if(Math.abs(cy-laneY)>laneHalfH)continue;   let pen=0;   for(let j=placed.length-1;j>=0&&cx-placed[j].cx<24;j--){
    const q=placed[j],dx=cx-q.cx,dy2=cy-q.cy,minD=cr+q.cr+1.4,d2=dx*dx+dy2*dy2;    if(d2<minD*minD)pen+=(minD*minD-d2)+1;   }
   pen+=Math.abs(dy)*0.02;   if(pen<bestPen){bestPen=pen;bestY=cy;if(pen<0.5)break}
  }
  placed.push({...it,cx,cy:bestY,cr}); }); return placed;};const AGING_BINS=[
 {k:'<=20',l:'≤20',min:0,max:20},
 {k:'21-23',l:'21–23',min:21,max:23},
 {k:'24-26',l:'24–26',min:24,max:26},
 {k:'27-29',l:'27–29',min:27,max:29},
 {k:'30-32',l:'30–32',min:30,max:32},
 {k:'33+',l:'33+',min:33,max:99}
];const computeAgingBins=(pts,metric='ret')=>{
 const valOf=p=>metric==='sal'?p.sal:(metric==='eff'?p.eff:p.ret); const qAt=(arr,q)=>{
  if(!arr.length)return null;  const i=(arr.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);  return lo===hi?arr[lo]:arr[lo]+(arr[hi]-arr[lo])*(i-lo); }; const bins=AGING_BINS.map((b,bi)=>{
  const items=(pts||[]).filter(p=>p.age>=b.min&&p.age<=b.max&&Number.isFinite(valOf(p)));  const vals=items.map(valOf).sort((a,b2)=>a-b2);  const n=vals.length;  return{...b,bi,items,n,reliable:n>=4,p25:qAt(vals,0.25),p50:qAt(vals,0.5),p75:qAt(vals,0.75)}; }); const allRets=(pts||[]).filter(p=>!p.isMarket&&Number.isFinite(p.ret)).map(p=>p.ret).sort((a,b)=>a-b); const allSals=(pts||[]).filter(p=>!p.isMarket&&p.sal>0).map(p=>p.sal).sort((a,b)=>a-b); const medRet=qAt(allRets,0.5)??65; const medSal=qAt(allSals,0.5)??0; const classified=(pts||[]).map(p=>{
  const sweetSpot=!p.isMarket&&p.age<=24&&Number.isFinite(p.ret)&&p.ret>=Math.max(66,medRet);  const costRisk=!p.isMarket&&p.age>=31&&medSal>0&&p.sal>medSal&&Number.isFinite(p.ret)&&p.ret<medRet;  return{...p,sweetSpot,costRisk}; }); return{bins,classified,medRet,medSal};};const parseContractExpDate=expStr=>{
 const s=String(expStr||'').trim(); if(!s||s==='-'||/^n\/?a$/i.test(s))return null; let m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-]((?:19|20)\d{2})$/); if(m)return{year:+m[3],month:clamp(+m[2],1,12),day:clamp(+m[1],1,31)}; m=s.match(/^((?:19|20)\d{2})-(\d{1,2})(?:-(\d{1,2}))?$/); if(m)return{year:+m[1],month:clamp(+m[2],1,12),day:clamp(+(m[3]||1),1,31)}; m=s.match(/^(\d{1,2})[\/.-]((?:19|20)\d{2})$/); if(m)return{year:+m[2],month:clamp(+m[1],1,12),day:1}; m=s.match(/\b((?:19|20)\d{2})\b/); if(m)return{year:+m[1],month:6,day:30}; return null;};const resolveContractRefDate=(d,squad=[])=>{
 const ov=+d?.contractRefYear; if(Number.isFinite(ov)&&ov>=2000&&ov<=2100){
  const om=+d?.contractRefMonth;  return{year:Math.round(ov),month:(Number.isFinite(om)&&om>=1&&om<=12)?Math.round(om):1,source:'override'}; }
 if(d?.impDate){
  const ds=String(d.impDate).trim();  const iso=ds.match(/^((?:19|20)\d{2})-(\d{1,2})/);  if(iso)return{year:+iso[1],month:clamp(+iso[2],1,12),source:'impDate'};  const br=ds.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-]((?:19|20)\d{2})/);  if(br)return{year:+br[3],month:clamp(+br[2],1,12),source:'impDate'}; }
 const seasonStr=String(d?.season||'').trim(); const sm=seasonStr.match(/(19|20)\d{2}/); const sYear=sm?+sm[0]:new Date().getFullYear(); const cYears=(squad||[]).map(r=>parseContractExpDate(r?.exp)?.year).filter(y=>y&&y>=2000); if(cYears.length){
  const minY=Math.min(...cYears);  if(minY>sYear+1)return{year:minY,month:1,source:'inferred-squad'}; }
 return{year:sYear,month:1,source:'season'};};const buildContractBuckets=(d,act,budget,simMode='current',refDate=null)=>{
 const ref=refDate||resolveContractRefDate(d,act); const salBase=budget?.salBase==='form'?'form':'imp'; const baseRows=salBase==='form'
  ?[...new Set((d.form||[]).map(r=>findIdx(d,r.s[0].n,r.s[0].id)).filter(i=>i>=0))].map(i=>d.imp[i])
  :(act||[]); const sells=budget?.simSells||[]; const loans=budget?.simLoans||[]; const buys=budget?.activeBuys||[]; const defs=[
  {k:'exp_0_6',l:'Vencido / ≤ 6m',sev:'bad'},
  {k:'exp_6_12',l:'6–12m',sev:'warn'},
  {k:'exp_1_2',l:'1–2 anos',sev:'info'},
  {k:'exp_2_3',l:'2–3 anos',sev:'ok'},
  {k:'exp_3_4',l:'3–4 anos',sev:'ok'},
  {k:'exp_4p',l:'4+ anos',sev:'ok'},
  {k:'loan',l:'Empréstimo',sev:'info'},
  {k:'nodate',l:'Sem data',sev:'nd'}
 ]; if(simMode==='post'&&(budget?.buySalCost||0)>0)defs.push({k:'buys',l:'Novas Compras',sev:'club'}); const map=new Map(defs.map(b=>[b.k,{...b,sal:0,count:0,items:[]}])); const isLoanRow=r=>/\b(emp|empr[eé]st|loan)\b/i.test(`${r.est||''} ${r.tempo||''}`); const refMonths=ref.year*12+(ref.month-1); baseRows.forEach(r=>{
  let sal=parseSal(r.sal);  let simNote='';  if(simMode==='post'){
   if(sells.some(s=>samePlayerRef(s,r)))return;   const ln=loans.find(l=>samePlayerRef(l,r));   if(ln){
    const pctKeep=1-clampPct(ln.pctSal??100)/100;    sal=sal*pctKeep;    simNote=`Emp. (${clampPct(ln.pctSal??100)}% coberto)`;    if(sal<=0)return;   }
  }
  const dt=parseContractExpDate(r.exp);  let bk='nodate';  if(!dt){
   bk=isLoanRow(r)?'loan':'nodate';  }else if(isLoanRow(r)){
   bk='loan';  }else{
   const diff=(dt.year*12+(dt.month-1))-refMonths;   if(diff<=6)bk='exp_0_6';   else if(diff<=12)bk='exp_6_12';   else if(diff<=24)bk='exp_1_2';   else if(diff<=36)bk='exp_2_3';   else if(diff<=48)bk='exp_3_4';   else bk='exp_4p';  }
  const b=map.get(bk);  b.sal+=sal;  b.count+=1;  b.items.push({r,sal,exp:r.exp||'—',simNote}); }); if(simMode==='post'&&(budget?.buySalCost||0)>0){
  const b=map.get('buys');  buys.forEach(item=>{
   const s=Math.max(0,num(item.s));   if(s<=0&&!String(item.n||'').trim())return;   const linked=findPlayer(d,item.n,item.id);   b.sal+=s;   b.count+=1;   b.items.push({r:linked||{n:item.n,id:item.id||'',pos:''},sal:s,exp:'Compra planejada',simNote:'Reforço'});  }); }
 const buckets=defs.map(df=>{
  const b=map.get(df.k);  b.items.sort((a,c)=>c.sal-a.sal);  return b; }); const totalSal=buckets.reduce((a,b)=>a+b.sal,0); const totalCount=buckets.reduce((a,b)=>a+b.count,0); const exp12Sal=(map.get('exp_0_6')?.sal||0)+(map.get('exp_6_12')?.sal||0); return{ref,buckets,totalSal,totalCount,exp12Sal,expectedSal:simMode==='post'?(budget?.folhaProjetada||0):(budget?.payrollAct||0)};};const computeSimDivergingData=(d,budget,scoresObj,includeBuys=true)=>{
 const cur=d?.cur||'€',perShort=(d?.salMult||12)===52?'sem':'mês'; const sells=budget?.simSells||[],loans=budget?.simLoans||[],buys=budget?.activeBuys||[]; const salDelta=includeBuys?(budget.buySalCost-budget.totEcoPeriod):(-budget.totEcoPeriod);
 const salPct=budget.payrollAct>0?(salDelta/budget.payrollAct)*100:0; const cap=budget.payrollCap||0; const capDeltaPP=cap>0?(salDelta/cap)*100:null; const cashDelta=includeBuys?budget.netTransfDelta:(budget.verbaVendasRetida+budget.loanFeeTotal); const cashBase=Math.max(Math.abs(budget.verbaTransfAtual||0),Math.abs(cashDelta),1); const cashNorm=clamp((cashDelta/cashBase)*100,-100,100); const forDelta=-(budget.vagasEstLiberadas||0); const forLimit=Math.max(1,num(d?.limit)||9);
 const forNorm=clamp((forDelta/forLimit)*100,-100,100); const act=budget?.act||[]; const actGers=act.map(r=>({r,g:scoresObj?getDet(scoresObj,r)?.idxGeral:null})).filter(o=>o.g!=null&&Number.isFinite(o.g)); const baseGer=actGers.length?actGers.reduce((a,o)=>a+o.g,0)/actGers.length:null; const exitRefs=[...sells,...loans]; const postList=actGers.filter(o=>!exitRefs.some(ex=>samePlayerRef(ex,o.r))); if(includeBuys&&scoresObj){
  buys.forEach(b=>{
   const pl=findPlayer(d,b.n,b.id);   const g=pl?getDet(scoresObj,pl)?.idxGeral:null;   if(g!=null&&Number.isFinite(g))postList.push({r:pl,g});  }); }
 const postGer=postList.length?postList.reduce((a,o)=>a+o.g,0)/postList.length:baseGer; const gerDelta=(baseGer!=null&&postGer!=null)?(postGer-baseGer):0; const gerNorm=clamp(gerDelta*8,-100,100); const exitsCount=exitRefs.length; const buysCount=includeBuys?buys.filter(b=>String(b.n||'').trim()).length:0; const squadDelta=buysCount-exitsCount; const squadNorm=clamp((squadDelta/Math.max(5,act.length||20))*100,-100,100); const rows=[
  {k:'sal',l:`Folha Salarial (${perShort})`,delta:salDelta,norm:budget.payrollAct>0?clamp(salPct,-100,100):(salDelta===0?0:(salDelta>0?60:-60)),polarity:'lower-better',display:salDelta===0?'0':`${salDelta>0?'+':''}${fmtMoneyCompact(salDelta,cur)}`},
  {k:'cap',l:'Folha vs. Teto',delta:capDeltaPP??0,norm:capDeltaPP!=null?clamp(capDeltaPP,-100,100):0,polarity:'lower-better',na:cap<=0,display:cap<=0?'—':(capDeltaPP===0?'0,0 p.p.':`${capDeltaPP>0?'+':''}${f1(capDeltaPP)} p.p.`)},
  {k:'cash',l:'Caixa de Transferências',delta:cashDelta,norm:cashNorm,polarity:'higher-better',display:cashDelta===0?'0':`${cashDelta>0?'+':''}${fmtMoneyCompact(cashDelta,cur)}`},
  {k:'for',l:'Vagas Estrangeiros',delta:forDelta,norm:forNorm,polarity:'lower-better',display:budget.vagasEstLiberadas>0?`+${budget.vagasEstLiberadas} vaga(s) livre(s)`:'0'},
  {k:'ger',l:'Força Média (Idx Geral)',delta:gerDelta,norm:gerNorm,polarity:'higher-better',display:Math.abs(gerDelta)<0.05?'0,0':`${gerDelta>0?'+':''}${f1(gerDelta)} pts`},
  {k:'num',l:'Elenco Ativo (Nº)',delta:squadDelta,norm:squadNorm,polarity:'neutral',display:squadDelta===0?'0':`${squadDelta>0?'+':''}${squadDelta} atl.`}
 ]; const hasAnyDelta=rows.some(r=>!r.na&&Math.abs(r.delta)>1e-6); return{rows,hasAnyDelta,salDelta,cashDelta};};const normCdfApprox=z=>{
const t=1/(1+0.2316419*Math.abs(z));const d=0.3989423*Math.exp((-z*z)/2);const p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p;};const midRankPct=(vals,x)=>{
if(x===null||x===undefined||!Number.isFinite(x)||!vals||!vals.length)return null;let less=0,eq=0;for(let i=0;i<vals.length;i++){
const v=vals[i];if(v<x-1e-9)less++;else if(Math.abs(v-x)<=1e-9)eq++;}
const raw=((less+0.5*eq)/vals.length)*100;return Math.round(clamp(raw,1,99));};const getDetUniqueKey=(r,det)=>{
const id=String(r?.id||'').trim().toLowerCase();if(id)return id;return`${nz(r?.n)}|${nz(r?.club)}|${det?.cat||''}`;};const buildPosPercentileMaps=(scoresObj,scope='league')=>{
const bySector={},byPlayerKey=new Map();if(!scoresObj||!scoresObj.details)return{bySector,byPlayerKey,scope};const thr=scoresObj.thr??390;const dedup=new Map();const collectFrom=srcMap=>{
if(!srcMap)return;srcMap.forEach((det,r)=>{
if(!det||!r)return;const k=getDetUniqueKey(r,det);if(!dedup.has(k))dedup.set(k,{r,det,k});});};if(scope==='squad'){
collectFrom(scoresObj.squadScores);}else{
collectFrom(scoresObj.squadScores);collectFrom(scoresObj.marketScores);if(!dedup.size)collectFrom(scoresObj.details);}
const allEntries=[...dedup.values()];SECTORS_ORDER.forEach(sec=>{
const secAll=allEntries.filter(e=>e.det.cat===sec&&e.det.mins>0);const secElig=secAll.filter(e=>e.det.mins>=thr);const refPeers=secElig.length>=8?secElig:secAll;const axesKeys=(sec==='g'?HEX_AXES_GK:HEX_AXES_OUT_V6).map(a=>a.k);const dists={};axesKeys.forEach(ak=>{
const vals=refPeers.map(e=>e.det.axesDamped?.[ak]).filter(v=>v!==null&&v!==undefined&&Number.isFinite(v));dists[ak]=vals;});const ovrVals=refPeers.map(e=>e.det.ovr).filter(v=>v!==null&&v!==undefined&&Number.isFinite(v));const nTotal=refPeers.length;bySector[sec]={nTotal,dists,ovrVals,smallSample:nTotal<8};});scoresObj.details.forEach((det,r)=>{
const k=getDetUniqueKey(r,det);const sec=det.cat||'mei';const secInfo=bySector[sec]||{nTotal:0,dists:{},ovrVals:[],smallSample:true};const axesKeys=(sec==='g'?HEX_AXES_GK:HEX_AXES_OUT_V6).map(a=>a.k);const axes={};axesKeys.forEach(ak=>{
const rawVal=det.axesDamped?.[ak];if(rawVal===null||rawVal===undefined||!Number.isFinite(rawVal)){
axes[ak]={pct:null,val:null,n:0,source:'missing'};return;}
const pool=secInfo.dists[ak]||[];if(pool.length>=2){
axes[ak]={pct:midRankPct(pool,rawVal),val:rawVal,n:pool.length,source:pool.length<8?'small-sample':'empirical'};}else if(pool.length===1){
axes[ak]={pct:scope==='league'?Math.round(clamp(normCdfApprox((rawVal-73)/11.5)*100,1,99)):50,val:rawVal,n:1,source:scope==='league'?'serie-a-ref-fallback':'small-sample'};}else{
axes[ak]={pct:scope==='league'?Math.round(clamp(normCdfApprox((rawVal-73)/11.5)*100,1,99)):null,val:rawVal,n:0,source:scope==='league'?'serie-a-ref-fallback':'no-peers'};}
});const ovrPool=secInfo.ovrVals||[];const ovrPct=det.ovr!=null&&ovrPool.length>=2?midRankPct(ovrPool,det.ovr):(det.ovr!=null&&scope==='league'?Math.round(clamp(normCdfApprox((det.ovr-73)/8.5)*100,1,99)):null);const entry={
key:k,sec,scope,n:secInfo.nTotal,smallSample:secInfo.nTotal<8,
zeroMinsWarn:(det.mins||0)<=0,
badgeText:secInfo.nTotal<8?`Amostra pequena (N=${secInfo.nTotal})`:`${scope==='league'?'vs. Liga':'vs. Elenco'} (N=${secInfo.nTotal})`,
axes,ovrPct
};byPlayerKey.set(k,entry);});return{bySector,byPlayerKey,scope};};const buildAllPercentileMaps=scoresObj=>({
league:buildPosPercentileMaps(scoresObj,'league'),
squad:buildPosPercentileMaps(scoresObj,'squad')
});function RadarHexSVG({
mode='solo',pillars,pillarsA,pillarsB,labelA='Atleta A',labelB='Atleta B',
refVal=73,size=254,showA=true,showB=true,showRef=true,seriesAColor,seriesBColor
}){
const[hotIdx,setHotIdx]=useState(null);const gAId=safeSvgId('radar-ga');const gBId=safeSvgId('radar-gb');const listA=mode==='solo'?pillars:pillarsA;const listB=(mode==='dual'||mode==='teamOverlay')?pillarsB:null;if(!listA||listA.length!==6)return null;const colA=seriesAColor||(mode==='solo'?CHART_SEM.ok:CHART_SEM.seriesA);const colB=seriesBColor||CHART_SEM.seriesB;const cx=size/2,cy=size/2,R=size*0.325;const valToR=v=>R*(0.18+0.82*(clamp(v,45,99)-45)/54);const pt=(i,v)=>{
const safe=(v===null||v===undefined||!Number.isFinite(v))?45:v;const[px,py]=polarToCart(cx,cy,valToR(safe),i*60);return[px,py];};const poly=vals=>vals.map((v,i)=>pt(i,v).map(n=>n.toFixed(1)).join(',')).join(' ');const rings=[45,58,73,85,99];const getFloat=p=>{
if(!p)return null;const v=(p.dampedFloat!==undefined&&p.dampedFloat!==null)?p.dampedFloat:p.val;return(v!==null&&v!==undefined&&Number.isFinite(v))?v:null;};const showTip=(i,e)=>{
const pA=listA[i],pB=listB?listB[i]:null;const vA=getFloat(pA),vB=getFloat(pB);const meta=CHART_AXES_META[pA.k]||{};const rows=[];if(mode==='solo'){
rows.push({label:labelA,value:vA!=null?`${f1(vA)} (${fmtChartDelta(vA-refVal)})`:'N/D',color:vA!=null?colA:CHART_SEM.nd});rows.push({label:`Ref. Série A`,value:`${refVal}`,color:'rgba(255,255,255,0.65)'});if(pA.raw!=null)rows.push({label:'Bruto (pré-shrinkage)',value:`${pA.raw}`});
}else{
if(showA)rows.push({label:labelA,value:vA!=null?f1(vA):'N/D',color:vA!=null?colA:CHART_SEM.nd});if(showB)rows.push({label:labelB,value:vB!=null?f1(vB):'N/D',color:vB!=null?colB:CHART_SEM.nd});if(vA!=null&&vB!=null)rows.push({label:'Diferença (A − B)',value:fmtChartDelta(vA-vB),valColor:vA>=vB?colA:colB});if(showRef)rows.push({label:'Ref. Série A',value:`${refVal}`});}
const hasMissing=(vA===null)||(listB&&vB===null);chartTooltip.show(`radar-${i}`,{
title:`${pA.l||meta.l||pA.short}`,
sub:meta.desc||'',
badge:pA.cov?`Cob. ${Math.round(pA.cov.ratio*100)}%`:'',
rows,
note:hasMissing?'Eixo ausente (N/D) no HTML do FM ou Fallback GOL.':''
},e.clientX,e.clientY);};
return html`<svg viewBox=${`0 0 ${size} ${size}`} style=${{width:'100%',maxWidth:size,height:'auto',display:'block',margin:'0 auto',userSelect:'none'}} onPointerLeave=${()=>{setHotIdx(null);chartTooltip.hide()}}><defs><radialGradient id=${gAId} cx="50%" cy="50%" r="60%">
<stop offset="0%" stopColor=${colA} stopOpacity="0.34"/><stop offset="100%" stopColor=${colA} stopOpacity="0.10"/></radialGradient><radialGradient id=${gBId} cx="50%" cy="50%" r="60%"><stop offset="0%" stopColor=${colB} stopOpacity="0.30"/><stop offset="100%" stopColor=${colB} stopOpacity="0.08"/></radialGradient></defs>${rings.map((rv,ri)=>html`<polygon key=${ri} points=${poly([rv,rv,rv,rv,rv,rv])} fill="none" stroke=${rv===refVal?'rgba(255,230,0,0.45)':CHART_SEM.grid} strokeWidth=${rv===refVal?'1.3':'1'} strokeDasharray=${rv===refVal?'4 3':''}/>`)}
${listA.map((p,i)=>{
const[x2,y2]=pt(i,99);const isMiss=getFloat(p)===null;return html`<line key=${i} x1=${cx} y1=${cy} x2=${x2.toFixed(1)} y2=${y2.toFixed(1)} stroke=${isMiss?CHART_SEM.nd:CHART_SEM.grid} strokeWidth="1" strokeDasharray=${isMiss?'3 3':''}/>`;
})}
${showRef&&html`<polygon points=${poly([refVal,refVal,refVal,refVal,refVal,refVal])} fill="rgba(255,230,0,0.04)" stroke="rgba(255,230,0,0.72)" strokeWidth="1.35" strokeDasharray="4 3"/>`}
${showA&&html`<polygon points=${poly(listA.map(getFloat))} fill=${`url(#${gAId})`} stroke=${colA} strokeWidth="2.1" strokeLinejoin="round"/>`}
${listB&&showB&&html`<polygon points=${poly(listB.map(getFloat))} fill=${`url(#${gBId})`} stroke=${colB} strokeWidth="2.1" strokeLinejoin="round"/>`}
${listA.map((p,i)=>{
const vA=getFloat(p),vB=listB?getFloat(listB[i]):null;const aHas=vA!==null,bHas=vB!==null;const[ax,ay]=pt(i,vA),[bx,by]=listB?pt(i,vB):[0,0];const[lx,ly]=polarToCart(cx,cy,R+24,i*60);const isHot=hotIdx===i;const dim=hotIdx!==null&&!isHot?0.48:1;return html`<g key=${p.k} style=${{opacity:dim,transition:'opacity 160ms ease',cursor:'pointer'}} onPointerEnter=${e=>{setHotIdx(i);showTip(i,e)}} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}>${showA&&html`<circle cx=${ax.toFixed(1)} cy=${ay.toFixed(1)} r=${isHot?5:3.5} fill=${aHas?colA:'#0b0d12'} stroke=${aHas?'#0b0d12':CHART_SEM.nd} strokeWidth="1.5" strokeDasharray=${aHas?'':'2 2'}/>`}
${listB&&showB&&html`<circle cx=${bx.toFixed(1)} cy=${by.toFixed(1)} r=${isHot?5:3.5} fill=${bHas?colB:'#0b0d12'} stroke=${bHas?'#0b0d12':CHART_SEM.nd} strokeWidth="1.5" strokeDasharray=${bHas?'':'2 2'}/>`}
<text x=${lx.toFixed(1)} y=${(ly-5).toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="800" fill="#e2e8f0">${p.short}</text>${listB
?html`<text x=${lx.toFixed(1)} y=${(ly+7).toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="800"><tspan fill=${aHas?colA:CHART_SEM.nd}>${aHas?Math.round(vA):'N/D'}</tspan><tspan fill="#64748b">/</tspan><tspan fill=${bHas?colB:CHART_SEM.nd}>${bHas?Math.round(vB):'N/D'}</tspan></text>`
:html`<text x=${lx.toFixed(1)} y=${(ly+7).toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="800" fill=${aHas?colA:CHART_SEM.nd}>${aHas?Math.round(vA):'N/D'}</text>`}
<circle cx=${(aHas?ax:lx).toFixed(1)} cy=${(aHas?ay:ly).toFixed(1)} r="15" fill="transparent"/></g>`;})}
</svg>`;}
function PercentilePizzaSVG({det,pctEntry,scope='league',onScopeChange,size=276}){
const[hotIdx,setHotIdx]=useState(null);const gOkId=safeSvgId('pz-ok'),gInfId=safeSvgId('pz-inf'),gWrnId=safeSvgId('pz-wrn'),gBadId=safeSvgId('pz-bad');if(!det||!det.hexPillars)return null;const cx=160,cy=160,rIn=38,rOut=114;
const ringPcts=[25,50,75,90];const tierGrad=p=>p>=75?gOkId:p>=50?gInfId:p>=25?gWrnId:gBadId;const tierCol=p=>p===null?CHART_SEM.nd:p>=75?CHART_SEM.ok:p>=50?CHART_SEM.info:p>=25?CHART_SEM.warn:CHART_SEM.bad;const scopeTxt=pctEntry?.smallSample
?`Amostra pequena (N=${pctEntry.n||0})`
:`${scope==='league'?'vs. Liga':'vs. Elenco'} (N=${pctEntry?.n||0})`;return html`<div style=${{display:'flex',flexDirection:'column',gap:8,alignItems:'center',width:'100%'}}><div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,width:'100%',flexWrap:'wrap'}}>
<span class=${'bdg '+(pctEntry?.smallSample?'bdg-wrn':'bdg-ln')} title="Escopo do cálculo de percentil mid-rank por posição">${scopeTxt}</span>${onScopeChange&&html`<div class="seg" style=${{padding:2}}><button style=${{padding:'3px 8px',fontSize:10.5}} class=${scope==='league'?'on':''} onClick=${()=>onScopeChange('league')}>vs. Liga</button><button style=${{padding:'3px 8px',fontSize:10.5}} class=${scope==='squad'?'on':''} onClick=${()=>onScopeChange('squad')}>vs. Elenco</button></div>`}
</div>${pctEntry?.zeroMinsWarn&&html`<div class="bdg bdg-wrn" style=${{width:'100%',justifyContent:'center'}}>0' — amostra nula (percentis indisponíveis ou zerados)</div>`}
<svg viewBox="0 0 320 320" style=${{width:'100%',maxWidth:size,height:'auto',display:'block',userSelect:'none'}} onPointerLeave=${()=>{setHotIdx(null);chartTooltip.hide()}}><defs><radialGradient id=${gOkId} cx="50%" cy="50%" r="70%"><stop offset="15%" stopColor=${CHART_SEM.ok} stopOpacity="0.28"/><stop offset="100%" stopColor=${CHART_SEM.ok} stopOpacity="0.88"/></radialGradient><radialGradient id=${gInfId} cx="50%" cy="50%" r="70%"><stop offset="15%" stopColor=${CHART_SEM.info} stopOpacity="0.28"/><stop offset="100%" stopColor=${CHART_SEM.info} stopOpacity="0.88"/></radialGradient><radialGradient id=${gWrnId} cx="50%" cy="50%" r="70%"><stop offset="15%" stopColor=${CHART_SEM.warn} stopOpacity="0.28"/><stop offset="100%" stopColor=${CHART_SEM.warn} stopOpacity="0.88"/></radialGradient><radialGradient id=${gBadId} cx="50%" cy="50%" r="70%"><stop offset="15%" stopColor=${CHART_SEM.bad} stopOpacity="0.28"/><stop offset="100%" stopColor=${CHART_SEM.bad} stopOpacity="0.88"/></radialGradient></defs>${ringPcts.map(rp=>{
const rr=rIn+(rOut-rIn)*(rp/100);return html`<circle key=${rp} cx=${cx} cy=${cy} r=${rr.toFixed(1)} fill="none" stroke=${rp===50?'rgba(255,255,255,0.28)':'rgba(255,255,255,0.09)'} strokeWidth="1" strokeDasharray=${rp===50?'4 3':'2 3'}/>`;
})}
${det.hexPillars.map((ax,i)=>{
const start=i*60-28.5,end=i*60+28.5;const axInfo=pctEntry?.axes?.[ax.k];const pct=axInfo?.pct??null;const has=pct!==null&&Number.isFinite(pct);const rFill=has?(rIn+(rOut-rIn)*(pct/100)):(rIn+16);const bgPath=describeDonutWedge(cx,cy,rIn,rOut,start,end);const valPath=describeDonutWedge(cx,cy,rIn,rFill,start,end);const[lx,ly]=polarToCart(cx,cy,rOut+24,i*60);const col=tierCol(pct);const isHot=hotIdx===i;const dim=hotIdx!==null&&!isHot?0.40:1;const onEnter=e=>{
setHotIdx(i);chartTooltip.show(`pizza-${ax.k}-${scope}`,{
title:`${ax.l} (${ax.short})`,
sub:scopeTxt,
badge:has?`p${pct}`:'N/D',
rows:[
{label:'Percentil na posição',value:has?`p${pct} (top ${100-pct}%)`:'N/D',color:col},
{label:'Nota do eixo (0–99)',value:axInfo?.val!=null?f1(axInfo.val):'—'},
{label:'Amostra comparada',value:`N=${axInfo?.n??0} (${det.secShort})`}
],
note:!has?'Sem dado estatístico disponível neste eixo.':(pctEntry?.smallSample?`Amostra reduzida (N=${pctEntry.n}) — interprete com cautela.`:'')
},e.clientX,e.clientY);};
return html`<g key=${ax.k} style=${{opacity:dim,transition:'opacity 160ms ease',cursor:'pointer'}} onPointerEnter=${onEnter} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}><path d=${bgPath} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8"/>${has
?html`<path d=${valPath} fill=${`url(#${tierGrad(pct)})`} stroke=${col} strokeWidth=${isHot?'1.8':'1'}/>`
:html`<path d=${valPath} fill="rgba(100,116,139,0.14)" stroke=${CHART_SEM.nd} strokeWidth="1" strokeDasharray="3 2"/>`}
<text x=${lx.toFixed(1)} y=${(ly-5).toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="800" fill="#cbd5e1">${ax.short}</text><text x=${lx.toFixed(1)} y=${(ly+7).toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="800" fill=${col}>${has?`p${pct}`:'N/D'}</text></g>`;})}
<circle cx=${cx} cy=${cy} r=${rIn-3} fill="#0e1118" stroke="rgba(255,255,255,0.20)" strokeWidth="1.2"/><text x=${cx} y=${cy-6} textAnchor="middle" dominantBaseline="middle" fontSize="17" fontWeight="800" fill="#ffffff" class="fdisp">${det.ovr??'—'}</text><text x=${cx} y=${cy+11} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="700" fill="#9aa4b2">${det.secShort||'POS'}</text></svg></div>`;}
function BipolarSpectrumSVG({det,detB=null,mode='balance',nameA='Atleta A',nameB='Atleta B'}){
if(!det)return null;const getAxis=(d0,k)=>d0?.axesDamped?.[k]??d0?.hexPillars?.find(p=>p.k===k)?.val??null;const isGk=det.cat==='g';if(mode==='duel'&&detB){
const axes=isGk?HEX_AXES_GK:HEX_AXES_OUT_V6;return html`<div class="bipolar-list">${axes.map(ax=>{
const vA=getAxis(det,ax.k),vB=getAxis(detB,ax.k);const hasA=vA!==null&&Number.isFinite(vA),hasB=vB!==null&&Number.isFinite(vB);const pctA=hasA?clamp(((clamp(vA,45,99)-73)+28)/56*100,4,96):null;const pctB=hasB?clamp(((clamp(vB,45,99)-73)+28)/56*100,4,96):null;const diff=hasA&&hasB?vA-vB:null;const pMin=hasA&&hasB?Math.min(pctA,pctB):null,pMax=hasA&&hasB?Math.max(pctA,pctB):null;return html`<div key=${ax.k} class="bipolar-row is-axis" onPointerEnter=${e=>chartTooltip.show(`bip-duel-${ax.k}`,{
title:`Duelo — ${ax.l}`,badge:'Domínio 45–99 (centro 73)',
rows:[
{label:nameA,value:hasA?f1(vA):'N/D',color:CHART_SEM.seriesA},
{label:nameB,value:hasB?f1(vB):'N/D',color:CHART_SEM.seriesB},
{label:'Diferença (A − B)',value:diff!=null?fmtChartDelta(diff):'—',valColor:diff!=null?(diff>=0?CHART_SEM.seriesA:CHART_SEM.seriesB):CHART_SEM.nd}
]
},e.clientX,e.clientY)} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)} onPointerLeave=${()=>chartTooltip.hide()}><div style=${{fontSize:11.5,fontWeight:700}} class="trunc">${ax.l}</div><div class="bipolar-track"><div class="bipolar-center" title="Série A (73)"></div>${pMin!==null&&html`<div style=${{position:'absolute',left:`${pMin}%`,width:`${Math.max(1.5,pMax-pMin)}%`,top:'50%',height:3,transform:'translateY(-50%)',background:'rgba(255,255,255,0.45)',borderRadius:2}}></div>`}
${pctA!==null&&html`<div style=${{position:'absolute',left:`${pctA}%`,top:'50%',width:10,height:10,borderRadius:'50%',transform:'translate(-50%,-50%)',background:CHART_SEM.seriesA,border:'1.5px solid #08090c',zIndex:3}}></div>`}
${pctB!==null&&html`<div style=${{position:'absolute',left:`${pctB}%`,top:'50%',width:10,height:10,borderRadius:'50%',transform:'translate(-50%,-50%)',background:CHART_SEM.seriesB,border:'1.5px solid #08090c',zIndex:3}}></div>`}
</div><div class="tnum" style=${{textAlign:'right',fontSize:11,fontWeight:800,color:diff==null?CHART_SEM.nd:diff>=0?CHART_SEM.seriesA:CHART_SEM.seriesB}}>${diff!=null?fmtChartDelta(diff):'N/D'}
</div></div>`;})}
</div>`;}
if(mode==='serieA'){
const axes=isGk?HEX_AXES_GK:HEX_AXES_OUT_V6;return html`<div class="bipolar-list">${axes.map(ax=>{
const v=getAxis(det,ax.k);const has=v!==null&&Number.isFinite(v);const delta=has?clamp(v,45,99)-73:0; // [-28, +26] within [-28, +28]
const halfW=has?(Math.abs(delta)/28)*50:0;const leftPct=delta>=0?50:50-halfW;const col=!has?CHART_SEM.nd:delta>=6?CHART_SEM.ok:delta>=0?CHART_SEM.info:delta>=-6?CHART_SEM.warn:CHART_SEM.bad;return html`<div key=${ax.k} class="bipolar-row is-axis" onPointerEnter=${e=>chartTooltip.show(`bip-sa-${ax.k}`,{
title:`${ax.l} vs. Série A (73)`,
badge:has?f1(v):'N/D',
rows:[
{label:'Nota Damped',value:has?f1(v):'N/D',color:col},
{label:'Delta vs. 73',value:has?fmtChartDelta(v-73):'—'}
]
},e.clientX,e.clientY)} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)} onPointerLeave=${()=>chartTooltip.hide()}><div style=${{fontSize:11.5,fontWeight:700}} class="trunc">${ax.l}</div><div class="bipolar-track"><div class="bipolar-center"></div>${has&&html`<div class="bipolar-bar" style=${{left:`${leftPct.toFixed(1)}%`,width:`${Math.max(2,halfW).toFixed(1)}%`,background:col}}></div>`}
</div><div class="tnum" style=${{textAlign:'right',fontSize:11,fontWeight:800,color:col}}>${has?`${Math.round(v)} (${fmtChartDelta(v-73)})`:'N/D'}
</div></div>`;})}
</div>`;}
const pairs=isGk
?[{lk:'REF',ll:'% Defesas',rk:'XGP',rl:'Gols Evitados'},{lk:'SEG',ll:'Clean Sheets',rk:'JOG',rl:'% Passe'},{lk:'AER',ll:'Aéreo',rk:'CON',rl:'Regularidade'}]
:[{lk:'CRI',ll:'Criação',rk:'FIN',rl:'Finalização'},{lk:'CON',ll:'Construção',rk:'DRI',rl:'Drible/Mob.'},{lk:'DEF',ll:'Defesa',rk:'INT',rl:'Intensidade'}];return html`<div class="bipolar-list">${pairs.map((pr,idx)=>{
const lv=getAxis(det,pr.lk),rv=getAxis(det,pr.rk);const has=lv!==null&&rv!==null&&Number.isFinite(lv)&&Number.isFinite(rv);const rawDiff=has?rv-lv:0;const clamped=clamp(rawDiff,-24,24);const halfW=has?(Math.abs(clamped)/24)*50:0;
const leftPct=clamped>=0?50:50-halfW;const col=!has?CHART_SEM.nd:Math.abs(rawDiff)<2.5?'#94a3b8':clamped>0?CHART_SEM.info:CHART_SEM.ok;const lean=Math.abs(rawDiff)<2.5?'Equilibrado':(rawDiff>0?pr.rl:pr.ll);return html`<div key=${idx} class="bipolar-row" onPointerEnter=${e=>chartTooltip.show(`bip-bal-${idx}`,{
title:`${pr.ll} ↔ ${pr.rl}`,
badge:has?lean:'N/D',
rows:[
{label:pr.ll,value:lv!=null?f1(lv):'N/D',color:CHART_SEM.ok},
{label:pr.rl,value:rv!=null?f1(rv):'N/D',color:CHART_SEM.info},
{label:'Inclinação',value:has?fmtChartDelta(rawDiff):'—'}
]
},e.clientX,e.clientY)} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)} onPointerLeave=${()=>chartTooltip.hide()}><div style=${{fontSize:11,fontWeight:700,color:rawDiff<-2.5&&has?CHART_SEM.ok:'var(--tx2)'}} class="trunc">${pr.ll} <span class="tnum" style=${{opacity:.75}}>${lv!=null?Math.round(lv):'—'}</span></div><div class="bipolar-track"><div class="bipolar-center"></div>${has&&html`<div class="bipolar-bar" style=${{left:`${leftPct.toFixed(1)}%`,width:`${Math.max(2,halfW).toFixed(1)}%`,background:col}}></div>`}
</div><div style=${{fontSize:11,fontWeight:700,textAlign:'right',color:rawDiff>2.5&&has?CHART_SEM.info:'var(--tx2)'}} class="trunc"><span class="tnum" style=${{opacity:.75}}>${rv!=null?Math.round(rv):'—'}</span> ${pr.rl}</div></div>`;})}
</div>`;}
function DottedArcGaugeSVG({
value=null,min=0,max=100,segments=32,refValue=null,displayText='—',subLabel='',
color=CHART_SEM.ok,overLimit=false,neutral=false,tooltipPayload=null
}){
const gId=safeSvgId('gauge-glow');const cx=110,cy=106,r=76;const span=max-min;const ratio=(value===null||value===undefined||!Number.isFinite(value)||neutral||span<=0)?0:clamp((value-min)/span,0,1);const litCount=overLimit?segments:Math.round(ratio*segments);const activeCol=neutral?CHART_SEM.nd:overLimit?CHART_SEM.bad:color;const startA=-110,totalDeg=220,step=totalDeg/segments,gap=2.2;const refAngle=(refValue!==null&&span>0)?startA+clamp((refValue-min)/span,0,1)*totalDeg:null;return html`<svg viewBox="0 0 220 156" style=${{width:'100%',maxWidth:156,height:'auto',display:'block',userSelect:'none'}}
onPointerEnter=${e=>{if(tooltipPayload)chartTooltip.show(tooltipPayload.key||'gauge',tooltipPayload,e.clientX,e.clientY)}}
onPointerMove=${e=>{if(tooltipPayload)chartTooltip.move(e.clientX,e.clientY)}}
onPointerLeave=${()=>chartTooltip.hide()}><defs><radialGradient id=${gId} cx="50%" cy="62%" r="55%"><stop offset="0%" stopColor=${activeCol} stopOpacity="0.16"/><stop offset="100%" stopColor=${activeCol} stopOpacity="0"/></radialGradient></defs><circle cx=${cx} cy=${cy} r="62" fill=${`url(#${gId})`}/>${overLimit&&html`<path d=${describeArc(cx,cy,r+9,startA,startA+totalDeg)} fill="none" stroke=${CHART_SEM.bad} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 4" opacity="0.88"/>`}
${Array.from({length:segments},(_,i)=>{
const a0=startA+i*step+gap/2;const a1=startA+(i+1)*step-gap/2;const isLit=!neutral&&i<litCount;return html`<path key=${i} d=${describeArc(cx,cy,r,a0,a1)} fill="none" stroke=${isLit?activeCol:'rgba(255,255,255,0.09)'} strokeWidth="10" strokeLinecap="round"/>`;
})}
${refAngle!==null&&(()=>{
const[tx1,ty1]=polarToCart(cx,cy,r-11,refAngle);const[tx2,ty2]=polarToCart(cx,cy,r+10,refAngle);const[lx,ly]=polarToCart(cx,cy,r+18,refAngle);return html`<g><line x1=${tx1.toFixed(1)} y1=${ty1.toFixed(1)} x2=${tx2.toFixed(1)} y2=${ty2.toFixed(1)} stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round"/><text x=${lx.toFixed(1)} y=${ly.toFixed(1)} textAnchor="middle" dominantBaseline="middle" fontSize="9" fontWeight="800" fill="#cbd5e1">${refValue}</text></g>`;})()}
<text x=${cx} y=${cy-2} textAnchor="middle" dominantBaseline="middle" fontSize="22" fontWeight="800" fill=${neutral?'#9aa4b2':overLimit?CHART_SEM.bad:'#ffffff'} class="fdisp">${displayText}</text>${subLabel&&html`<text x=${cx} y=${cy+18} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="700" fill="#9aa4b2">${subLabel}</text>`}
</svg>`;}
