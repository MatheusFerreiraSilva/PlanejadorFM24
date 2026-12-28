/* Primitivos SVG puros offline do módulo [DEV IOA] — R4 / E2
 * Reutiliza ChartCard, safeSvgId, scaleLinear, chartTooltip e hlController (05-telemetry-charts-core.js).
 * ZERO Chart.js, ZERO backdrop-filter, ZERO <feGaussianBlur> por ponto.
 */
const devFmt=(v,dec=2)=>v===null||v===undefined||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec});

/* Helper puro (testável em Node vm): divide pontos em segmentos contíguos sem interpolar null */
const buildTrajectorySegments=points=>{
const segs=[];
let cur=[];
(Array.isArray(points)?points:[]).forEach((pt,i)=>{
const ok=pt&&typeof pt.y==='number'&&Number.isFinite(pt.y);
if(ok){
cur.push({idx:i,x:pt.x,y:pt.y,note:pt.note||''});
}else if(cur.length){
segs.push(cur);
cur=[];
}
});
if(cur.length)segs.push(cur);
return segs;
};

/* Contrato canônico (.ai-docs/10-protocolo-moneyball-dev.md):
 * TrajectoryLineSVG({ series, xLabel, yDomain, refLines, exportMeta, title, height })
 */
function TrajectoryLineSVG({series=[],xLabel='Snapshot / Data',yDomain=null,refLines=[],exportMeta=null,title='Trajetória de Evolução',height=320}){
const svgId=safeSvgId('dev-traj');
const cleanSeries=Array.isArray(series)?series:[];

const xLabels=[];
const seenX=new Set();
const allValidY=[];
let maxValidPerSeries=0;

cleanSeries.forEach(s=>{
let cnt=0;
(s.points||[]).forEach(pt=>{
const xk=String(pt?.x??'');
if(xk&&!seenX.has(xk)){seenX.add(xk);xLabels.push(xk);}
if(pt&&typeof pt.y==='number'&&Number.isFinite(pt.y)){
allValidY.push(pt.y);
cnt++;
}
});
if(cnt>maxValidPerSeries)maxValidPerSeries=cnt;
});

if(!cleanSeries.length||!allValidY.length){
return html`<${ChartCard} title=${title} exportMeta=${exportMeta||{title,sub:'Sem pontos válidos',badge:'[DEV IOA]'}}>
 <div class="dev-msg info">Nenhum ponto numérico válido encontrado para traçar a trajetória. Salve snapshots datados ou selecione outro atleta.</div>
</${ChartCard}>`;
}

const singlePoint=maxValidPerSeries===1;
const refVals=(Array.isArray(refLines)?refLines:[]).map(r=>r?.value).filter(v=>typeof v==='number'&&Number.isFinite(v));
const poolY=[...allValidY,...refVals];
let y0=Array.isArray(yDomain)&&Number.isFinite(yDomain[0])?yDomain[0]:Math.min(...poolY);
let y1=Array.isArray(yDomain)&&Number.isFinite(yDomain[1])?yDomain[1]:Math.max(...poolY);
if(Math.abs(y1-y0)<1e-6){y0-=5;y1+=5;}
else if(!Array.isArray(yDomain)){const pad=(y1-y0)*0.14;y0-=pad;y1+=pad;}

const W=740,H=Math.max(240,Number(height)||320),ml=56,mr=28,mt=24,mb=50;
const pw=W-ml-mr,ph=H-mt-mb;
const xPos=xKey=>{
const i=xLabels.indexOf(String(xKey??''));
if(xLabels.length<=1)return ml+pw/2;
return scaleLinear(Math.max(0,i),0,xLabels.length-1,ml,ml+pw);
};
const sy=v=>scaleLinear(v,y0,y1,mt+ph,mt);
const yTicks=5;

return html`<${ChartCard}
 title=${title}
 badge=${html`<span class="dev-pill eng">[DEV IOA]</span>`}
 exportMeta=${exportMeta||{title,sub:`${cleanSeries.length} série(s) · ${xLabels.length} ponto(s) no eixo`,badge:'[DEV IOA]'}}
>
 ${singlePoint&&html`<div class="dev-msg warn">Importe ou salve mais 1 snapshot para traçar trajetória</div>`}
 <div class="dev-svg-wrap">
  <svg class="dev-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`${title}: ${cleanSeries.map(s=>s.label).join(', ')}`}>
   <defs>
    <clipPath id=${svgId+'-clip'}><rect x=${ml-6} y=${mt-6} width=${pw+12} height=${ph+12}/></clipPath>
   </defs>
   <rect x=${ml} y=${mt} width=${pw} height=${ph} fill="rgba(255,255,255,0.02)" rx="6"/>

   ${Array.from({length:yTicks+1},(_,i)=>{
    const val=y0+((y1-y0)*i)/yTicks;
    const py=sy(val);
    return html`<g key=${'yt'+i}>
     <line x1=${ml} y1=${py.toFixed(1)} x2=${ml+pw} y2=${py.toFixed(1)} stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,4"/>
     <text x=${ml-8} y=${(py+3.5).toFixed(1)} text-anchor="end" fill="#94a3b8" font-size="10">${devFmt(val,1)}</text>
    </g>`;
   })}

   ${xLabels.map((xl,i)=>{
    const px=xPos(xl);
    const short=xl.length>14?xl.slice(0,13)+'…':xl;
    return html`<g key=${'xt'+i}>
     <line x1=${px.toFixed(1)} y1=${mt} x2=${px.toFixed(1)} y2=${mt+ph} stroke="rgba(255,255,255,0.05)" stroke-dasharray="2,4"/>
     <text x=${px.toFixed(1)} y=${mt+ph+16} text-anchor="middle" fill="#94a3b8" font-size="10">${short}</text>
    </g>`;
   })}

   <g clip-path=${`url(#${svgId}-clip)`}>
    ${(Array.isArray(refLines)?refLines:[]).map((rl,ri)=>{
     if(!rl||typeof rl.value!=='number'||!Number.isFinite(rl.value))return null;
     if(rl.value<y0||rl.value>y1)return null;
     const ry=sy(rl.value);
     const col=rl.color||'rgba(251,191,36,0.75)';
     return html`<g key=${'rf'+ri}>
      <line x1=${ml} y1=${ry.toFixed(1)} x2=${ml+pw} y2=${ry.toFixed(1)} stroke=${col} stroke-width="1.4" stroke-dasharray="5,4"/>
      <text x=${ml+pw-4} y=${(ry-4).toFixed(1)} text-anchor="end" fill=${col} font-size="9.5" font-weight="700">${rl.label||devFmt(rl.value,2)}</text>
     </g>`;
    })}
    ${cleanSeries.map(s=>{
     const segs=buildTrajectorySegments(s.points);
     const col=s.color||'#38bdf8';
     return html`<g key=${s.id}>
      ${segs.map((seg,si)=>{
       if(seg.length<2)return null;
       const d=seg.map((pt,pi)=>`${pi===0?'M':'L'} ${xPos(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ');
       return html`<path key=${si} d=${d} fill="none" stroke=${col} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      })}
      ${(s.points||[]).map((pt,pi)=>{
       if(!pt||typeof pt.y!=='number'||!Number.isFinite(pt.y))return null;
       const cx=xPos(pt.x),cy=sy(pt.y);
       return html`<circle
        key=${pi}
        class="dev-svg-dot"
        data-hl-id=${s.id}
        cx=${cx.toFixed(1)}
        cy=${cy.toFixed(1)}
        r=${singlePoint?6:4.6}
        fill=${col}
        stroke="#0f172a"
        stroke-width="1.4"
        onMouseEnter=${e=>{hlController.hover(s.id);chartTooltip.show(`${svgId}-${s.id}-${pi}`,{title:s.label,badge:'[DEV IOA]',sub:String(pt.x),rows:[{label:'Valor',value:devFmt(pt.y,2),color:col}],note:pt.note||''},e.clientX,e.clientY);}}
        onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
        onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
       />`;
      })}
     </g>`;
    })}
   </g>

   <text x=${ml+pw/2} y=${H-10} text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="600">${xLabel}</text>
  </svg>
 </div>
 <div class="dev-legend">
  ${cleanSeries.map(s=>html`<span key=${s.id} class="dev-leg-item">
   <span class="dev-leg-sw" style=${{background:s.color||'#38bdf8'}}></span>
   <span><b>${s.label}</b></span>
  </span>`)}
 </div>
</${ChartCard}>`;
}

function DevGapBarSVG({rows=[],onPickPlayer,title='Gap de Evolução — Índice J × AB (Top 12)'}){
const valid=(Array.isArray(rows)?rows:[])
.filter(r=>typeof r.j==='number'&&Number.isFinite(r.j)&&typeof r.ab==='number'&&Number.isFinite(r.ab))
.slice()
.sort((a,b)=>(b.ab-b.j)-(a.ab-a.j))
.slice(0,12);

if(!valid.length){
return html`<${ChartCard} title=${title} badge=${html`<span class="dev-pill eng">[DEV IOA]</span>`} exportMeta=${{title,sub:'Sem pares J/AB válidos',badge:'[DEV IOA]'}}>
 <div class="dev-msg info">Nenhum atleta possui simultaneamente <b>J</b> e <b>AB</b> numéricos nesta aba.</div>
</${ChartCard}>`;
}

const maxVal=Math.max(100,...valid.flatMap(r=>[r.j,r.ab]));
const W=680,rowH=28,padT=18,padB=26,lblW=150,rightW=86;
const H=padT+valid.length*rowH+padB;
const pw=W-lblW-rightW-10;
const sx=v=>scaleLinear(Math.max(0,v),0,maxVal,0,pw);

return html`<${ChartCard} title=${title} badge=${html`<span class="dev-pill eng">[DEV IOA]</span>`} exportMeta=${{title,sub:`${valid.length} atleta(s) com J e AB válidos`,badge:'[DEV IOA]'}}>
 <div class="dev-svg-wrap">
  <svg class="dev-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${title}>
   ${valid.map((r,i)=>{
    const y=padT+i*rowH;
    const xJ=lblW+sx(r.j);
    const xAB=lblW+sx(r.ab);
    const xMin=Math.min(xJ,xAB),xMax=Math.max(xJ,xAB);
    const gap=r.ab-r.j;
    const short=r.name.length>20?r.name.slice(0,19)+'…':r.name;
    return html`<g key=${r.id} data-hl-id=${r.id} style=${{cursor:'pointer'}} onClick=${()=>onPickPlayer&&onPickPlayer(r.id)}
     onMouseEnter=${e=>{hlController.hover(r.id);chartTooltip.show('gap-'+r.id,{title:r.name,badge:'[DEV IOA]',sub:r.club||r.pos||'',rows:[{label:'Índice J',value:devFmt(r.j,2),color:'#38bdf8'},{label:'AB (ajust.)',value:devFmt(r.ab,2),color:'#34d399'},{label:'Gap (AB − J)',value:`${gap>=0?'+':''}${devFmt(gap,2)}`,color:'#fbbf24'}]},e.clientX,e.clientY);}}
     onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
     onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}>
     <rect x="4" y=${y+2} width=${W-8} height=${rowH-4} rx="6" fill="transparent"/>
     <text x=${lblW-8} y=${y+rowH/2+4} text-anchor="end" fill="#e2e8f0" font-size="11" font-weight="600">${short}</text>
     <line x1=${lblW} y1=${y+rowH/2} x2=${lblW+pw} y2=${y+rowH/2} stroke="rgba(255,255,255,0.06)"/>
     <rect x=${xMin.toFixed(1)} y=${y+rowH/2-3} width=${Math.max(2,xMax-xMin).toFixed(1)} height="6" rx="3" fill=${gap>=0?'rgba(52,211,153,0.45)':'rgba(251,113,133,0.45)'}/>
     <circle cx=${xJ.toFixed(1)} cy=${y+rowH/2} r="4.5" fill="#38bdf8" stroke="#0f172a" stroke-width="1"/>
     <circle cx=${xAB.toFixed(1)} cy=${y+rowH/2} r="4.8" fill="#34d399" stroke="#0f172a" stroke-width="1"/>
     <text x=${W-8} y=${y+rowH/2+4} text-anchor="end" fill=${gap>=0?'#6ee7b7':'#fda4af'} font-size="10.5" font-weight="700">${gap>=0?'+':''}${devFmt(gap,1)}</text>
    </g>`;
   })}
  </svg>
 </div>
 <div class="dev-legend">
  <span class="dev-leg-item"><span class="dev-leg-sw" style=${{background:'#38bdf8'}}></span>Índice J (sigmoide H = G×fatorCons)</span>
  <span class="dev-leg-item"><span class="dev-leg-sw" style=${{background:'#34d399'}}></span>AB (sigmoide C.P.×fatorCons + 0,15×I)</span>
 </div>
</${ChartCard}>`;
}

function DevScatterSVG({rows=[],xKey='j',yKey='ab',xLabel='Índice J',yLabel='Potencial Ajustado AB',onPickPlayer,selectedId=null,title='Dispersão J × AB'}){
const svgId=safeSvgId('dev-sc');
const pts=(Array.isArray(rows)?rows:[]).filter(r=>typeof r[xKey]==='number'&&Number.isFinite(r[xKey])&&typeof r[yKey]==='number'&&Number.isFinite(r[yKey]));

if(!pts.length){
return html`<${ChartCard} title=${title} badge=${html`<span class="dev-pill eng">[DEV IOA]</span>`} exportMeta=${{title,sub:'Sem dados válidos',badge:'[DEV IOA]'}}>
 <div class="dev-msg info">Nenhum atleta possui valores numéricos simultâneos para <b>${xLabel}</b> e <b>${yLabel}</b>.</div>
</${ChartCard}>`;
}

const xs=pts.map(p=>p[xKey]),ys=pts.map(p=>p[yKey]);
let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
if(Math.abs(x1-x0)<1e-6){x0-=5;x1+=5;}else{const px=(x1-x0)*0.1;x0-=px;x1+=px;}
if(Math.abs(y1-y0)<1e-6){y0-=5;y1+=5;}else{const py=(y1-y0)*0.12;y0-=py;y1+=py;}

const W=680,H=330,ml=56,mr=24,mt=20,mb=46;
const pw=W-ml-mr,ph=H-mt-mb;
const sx=v=>scaleLinear(v,x0,x1,ml,ml+pw);
const sy=v=>scaleLinear(v,y0,y1,mt+ph,mt);

return html`<${ChartCard} title=${title} badge=${html`<span class="dev-pill info">${pts.length} atleta(s)</span>`} exportMeta=${{title,sub:`${xLabel} × ${yLabel}`,badge:'[DEV IOA]'}}>
 <div class="dev-svg-wrap">
  <svg class="dev-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`${title}: ${pts.length} atletas`}>
   <defs><clipPath id=${svgId+'-clip'}><rect x=${ml} y=${mt} width=${pw} height=${ph}/></clipPath></defs>
   <rect x=${ml} y=${mt} width=${pw} height=${ph} fill="rgba(255,255,255,0.02)" rx="6"/>
   ${Array.from({length:5},(_,i)=>{
    const vy=y0+((y1-y0)*i)/4,py=sy(vy);
    const vx=x0+((x1-x0)*i)/4,px=sx(vx);
    return html`<g key=${i}>
     <line x1=${ml} y1=${py.toFixed(1)} x2=${ml+pw} y2=${py.toFixed(1)} stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,4"/>
     <text x=${ml-8} y=${(py+3.5).toFixed(1)} text-anchor="end" fill="#94a3b8" font-size="10">${devFmt(vy,1)}</text>
     <line x1=${px.toFixed(1)} y1=${mt} x2=${px.toFixed(1)} y2=${mt+ph} stroke="rgba(255,255,255,0.05)" stroke-dasharray="3,4"/>
     <text x=${px.toFixed(1)} y=${mt+ph+16} text-anchor="middle" fill="#94a3b8" font-size="10">${devFmt(vx,1)}</text>
    </g>`;
   })}
   ${xKey==='j'&&yKey==='ab'&&html`<line x1=${sx(Math.max(x0,y0)).toFixed(1)} y1=${sy(Math.max(x0,y0)).toFixed(1)} x2=${sx(Math.min(x1,y1)).toFixed(1)} y2=${sy(Math.min(x1,y1)).toFixed(1)} stroke="rgba(255,255,255,0.2)" stroke-dasharray="4,4" clip-path=${`url(#${svgId}-clip)`}/>`}
   <g clip-path=${`url(#${svgId}-clip)`}>
    ${pts.map(r=>{
     const cx=sx(r[xKey]),cy=sy(r[yKey]);
     const isSel=selectedId&&String(selectedId)===String(r.id);
     const col=r.abSource==='formula-js'?'#34d399':r.abSource==='excel-cached'?'#fbbf24':'#38bdf8';
     return html`<circle
      key=${r.id}
      class="dev-svg-dot"
      data-hl-id=${r.id}
      cx=${cx.toFixed(1)}
      cy=${cy.toFixed(1)}
      r=${isSel?7:r.lowSample?4:5.5}
      fill=${col}
      fill-opacity=${r.lowSample?0.45:0.9}
      stroke=${isSel?'#fff':'#0f172a'}
      stroke-width=${isSel?1.8:1}
      onClick=${()=>onPickPlayer&&onPickPlayer(r.id)}
      onMouseEnter=${e=>{hlController.hover(r.id);chartTooltip.show(svgId+'-'+r.id,{title:r.name,badge:'[DEV IOA]',sub:`${r.pos||'—'} · ${r.club||'—'}`,rows:[{label:xLabel,value:devFmt(r[xKey],2),color:'#38bdf8'},{label:yLabel,value:devFmt(r[yKey],2),color:col},{label:'IOA',value:devFmt(r.ioa,2),color:'#fbbf24'}]},e.clientX,e.clientY);}}
      onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
      onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
     />`;
    })}
   </g>
   <text x=${ml+pw/2} y=${H-10} text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="600">${xLabel}</text>
  </svg>
 </div>
 <div class="dev-legend">
  <span class="dev-leg-item"><span class="dev-leg-sw" style=${{background:'#34d399'}}></span>AB recalculado (sigmoide JS)</span>
  <span class="dev-leg-item"><span class="dev-leg-sw" style=${{background:'#fbbf24'}}></span>AB cacheado do Excel (insumos incompletos)</span>
  <span class="dev-leg-item"><span class="dev-leg-sw" style=${{background:'#38bdf8'}}></span>Apenas base / IOA</span>
 </div>
</${ChartCard}>`;
}
