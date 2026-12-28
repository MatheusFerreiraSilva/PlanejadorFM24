/* Primitivos SVG puros offline do Moneyball V4.9 ([MB TOPSIS]) — R3 / E1
 * Reutiliza ChartCard, deriveChartPalette, safeSvgId, scaleLinear, polarToCart, chartTooltip e hlController (05).
 */
const MB_RADAR_COLORS=Object.freeze(['#38bdf8','#fbbf24','#34d399','#fb7185','#c084fc']);

const mbFmtVal=(v,dec=1)=>v===null||v===undefined||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec});

function MBParetoScatterSVG({pareto,xLabel,cur='€',formatX,onPickPlayer,selectedId,clubTheme,title='Mapa Custo-Benefício — Desempenho × Custo'}){
const pal=useMemo(()=>deriveChartPalette(clubTheme),[clubTheme]);
const svgId=safeSvgId('mb-par');
const pts=pareto?.points||[];
const frontier=pareto?.frontier||[];

const W=760,H=390,ml=64,mr=26,mt=28,mb=48;
const pw=W-ml-mr,ph=H-mt-mb;

if(!pts.length){
return html`<${ChartCard} title=${title} exportMeta=${{title,sub:'Sem dados válidos para o eixo selecionado'}}>
 <div class="mb-msg info">Nenhum atleta ou equipe possui nota e valor numérico para o eixo selecionado (<b>${xLabel}</b>).</div>
</${ChartCard}>`;
}

const xs=pts.map(p=>p.xVal);
const ys=pts.map(p=>p.score);
const xMinRaw=Math.min(...xs),xMaxRaw=Math.max(...xs);
const yMinRaw=Math.min(...ys),yMaxRaw=Math.max(...ys);
const xPad=(xMaxRaw-xMinRaw)*0.08||1;
const yPad=Math.max(4,(yMaxRaw-yMinRaw)*0.1);
const x0=Math.max(0,xMinRaw-xPad),x1=xMaxRaw+xPad;
const y0=Math.max(0,Math.floor((yMinRaw-yPad)/5)*5),y1=Math.min(100,Math.ceil((yMaxRaw+yPad)/5)*5);

const sx=v=>scaleLinear(v,x0,x1,ml,ml+pw);
const sy=v=>scaleLinear(v,y0,y1,mt+ph,mt);

const xCutPx=pareto.xCut!==null?Math.max(ml,Math.min(ml+pw,sx(pareto.xCut))):null;
const yCutPx=pareto.yCut!==null?Math.max(mt,Math.min(mt+ph,sy(pareto.yCut))):null;

const fLine=frontier.length>=2
?frontier.map((p,i)=>`${i===0?'M':'L'} ${sx(p.xVal).toFixed(1)} ${sy(p.score).toFixed(1)}`).join(' ')
:'';

const xTicks=5,yTicks=5;
const fmtX=v=>formatX?formatX(v):mbFmtVal(v,0);

const qLbl=q=>(typeof FluScoutGlossary==='object'&&FluScoutGlossary.MB?.quadrants?.[q]?.label)||q;

return html`<${ChartCard}
 title=${title}
 badge=${html`<span class="mb-pill info">${pts.length} atletas · ${frontier.length} destaques</span>`}
 exportMeta=${{title,sub:`${xLabel} · Achados: ${pareto.counts.trifecta} · Elite: ${pareto.counts.elite}`,badge:'Mercado'}}
>
 <div class="mb-svg-wrap">
  <svg class="mb-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`${title}: ${pts.length} atletas, ${frontier.length} destaques da faixa`}>
   <defs>
    <clipPath id=${svgId+'-clip'}><rect x=${ml} y=${mt} width=${pw} height=${ph}/></clipPath>
   </defs>
   <rect x=${ml} y=${mt} width=${pw} height=${ph} fill="rgba(255,255,255,0.02)" rx="6"/>

   ${xCutPx!==null&&yCutPx!==null&&html`<g clip-path=${`url(#${svgId}-clip)`}>
    <rect x=${ml} y=${mt} width=${Math.max(0,xCutPx-ml)} height=${Math.max(0,yCutPx-mt)} fill="rgba(52,211,153,0.07)"/>
    <rect x=${xCutPx} y=${mt} width=${Math.max(0,ml+pw-xCutPx)} height=${Math.max(0,yCutPx-mt)} fill="rgba(251,191,36,0.05)"/>
    <rect x=${ml} y=${yCutPx} width=${Math.max(0,xCutPx-ml)} height=${Math.max(0,mt+ph-yCutPx)} fill="rgba(148,163,184,0.035)"/>
    <rect x=${xCutPx} y=${yCutPx} width=${Math.max(0,ml+pw-xCutPx)} height=${Math.max(0,mt+ph-yCutPx)} fill="rgba(251,113,133,0.045)"/>
    <text x=${ml+8} y=${mt+16} fill="rgba(110,231,183,0.75)" font-size="10" font-weight="700">${qLbl('Q1')}</text>
    <text x=${ml+pw-8} y=${mt+16} text-anchor="end" fill="rgba(253,230,138,0.68)" font-size="10" font-weight="700">${qLbl('Q2')}</text>
    <text x=${ml+8} y=${mt+ph-8} fill="rgba(148,163,184,0.62)" font-size="10" font-weight="600">${qLbl('Q3')}</text>
    <text x=${ml+pw-8} y=${mt+ph-8} text-anchor="end" fill="rgba(254,205,211,0.62)" font-size="10" font-weight="600">${qLbl('Q4')}</text>
   </g>`}

   ${Array.from({length:yTicks+1},(_,i)=>{
    const val=y0+((y1-y0)*i)/yTicks;
    const py=sy(val);
    return html`<g key=${'yg'+i}>
     <line x1=${ml} y1=${py} x2=${ml+pw} y2=${py} stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,4"/>
     <text x=${ml-8} y=${py+3.5} text-anchor="end" fill="#94a3b8" font-size="10">${mbFmtVal(val,0)}</text>
    </g>`;
   })}
   ${Array.from({length:xTicks+1},(_,i)=>{
    const val=x0+((x1-x0)*i)/xTicks;
    const px=sx(val);
    return html`<g key=${'xg'+i}>
     <line x1=${px} y1=${mt} x2=${px} y2=${mt+ph} stroke="rgba(255,255,255,0.05)" stroke-dasharray="3,4"/>
     <text x=${px} y=${mt+ph+16} text-anchor="middle" fill="#94a3b8" font-size="10">${fmtX(val)}</text>
    </g>`;
   })}

   ${xCutPx!==null&&html`<line x1=${xCutPx} y1=${mt} x2=${xCutPx} y2=${mt+ph} stroke="rgba(255,255,255,0.28)" stroke-dasharray="4,4"/>`}
   ${yCutPx!==null&&html`<line x1=${ml} y1=${yCutPx} x2=${ml+pw} y2=${yCutPx} stroke="rgba(255,255,255,0.28)" stroke-dasharray="4,4"/>`}
   ${fLine&&html`<path d=${fLine} fill="none" stroke="#34d399" stroke-width="2" stroke-opacity="0.82" clip-path=${`url(#${svgId}-clip)`}/>`}

   <g clip-path=${`url(#${svgId}-clip)`}>
    ${pts.map(p=>{
     const cx=sx(p.xVal),cy=sy(p.score);
     const isSel=selectedId&&String(selectedId)===String(p.id);
     const fill=p.isTrifecta?'#34d399':p.isElite?'#fbbf24':p.isMyClub?pal.c1Data:p.isFrontier?'#38bdf8':'#64748b';
     const r=isSel?7.5:p.isTrifecta||p.isElite?6:p.isFrontier?5.2:4;
     const stroke=isSel?'#fff':p.isMyClub?'#fff':p.isFrontier?'#e0f2fe':'rgba(15,23,42,0.85)';
     const op=p.lowSample?0.45:0.9;
     return html`<circle
      key=${p.id}
      class="mb-svg-dot"
      data-hl-id=${p.id}
      cx=${cx.toFixed(1)}
      cy=${cy.toFixed(1)}
      r=${r}
      fill=${fill}
      fill-opacity=${op}
      stroke=${stroke}
      stroke-width=${isSel?2.2:p.isFrontier||p.isMyClub?1.5:0.9}
      onMouseEnter=${e=>{
       hlController.hover(p.id);
       chartTooltip.show('mb-p-'+p.id,{
        title:p.name,
        badge:qLbl(p.quadrant)+(p.isTrifecta?' · Achado':p.isElite?' · Elite':''),
        sub:`${p.club||'—'} · ${p.age??'—'}a · ${p.mins} min`,
        rows:[
         {label:'Nota',value:mbFmtVal(p.score,1),color:fill},
         {label:xLabel,value:fmtX(p.xVal),color:'#cbd5e1'},
         {label:'Melhor da Faixa',value:p.isFrontier?'Sim':'Não',color:p.isFrontier?'#34d399':'#64748b'}
        ],
        note:p.lowSample?'Poucos minutos · clique para ver detalhes':'Clique para abrir o dossiê'
       },e.clientX,e.clientY);
      }}
      onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
      onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
      onClick=${()=>onPickPlayer&&onPickPlayer(p)}
     />`;
    })}
   </g>

   <text x=${ml+pw/2} y=${H-10} text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700">${xLabel} (menor à esquerda)</text>
   <text x="16" y=${mt+ph/2} text-anchor="middle" fill="#cbd5e1" font-size="11" font-weight="700" transform=${`rotate(-90 16 ${mt+ph/2})`}>Nota de Mercado (0–100)</text>
  </svg>
 </div>
 <div class="mb-legend">
  <span class="mb-leg-item"><span class="mb-leg-sw" style=${{background:'#34d399'}}></span>Achado (bom custo + idade)</span>
  <span class="mb-leg-item"><span class="mb-leg-sw" style=${{background:'#fbbf24'}}></span>Elite (topo da posição)</span>
  <span class="mb-leg-item"><span class="mb-leg-sw" style=${{background:'#38bdf8'}}></span>Melhores da Faixa</span>
  <span class="mb-leg-item"><span class="mb-leg-sw" style=${{background:pal.c1Data}}></span>Meu Clube</span>
  <span class="mb-leg-item"><span class="mb-leg-sw" style=${{background:'#64748b',opacity:.5}}></span>Poucos minutos</span>
 </div>
</${ChartCard}>`;
}

function MBPillarBarSVG({pillars=[],playerA,playerB=null,mode='single',title='Pilares do Perfil'}){
if(!pillars.length||!playerA){
return html`<${ChartCard} title=${title}><div class="mb-msg info">Selecione um atleta para visualizar os pilares.</div></${ChartCard}>`;
}
const isDelta=mode==='delta'&&playerB;
const rowH=34,padTop=22,padBot=20,labelW=165,valW=64,W=620;
const H=padTop+pillars.length*rowH+padBot;
const plotW=W-labelW-valW-16;
const midX=labelW+plotW/2;

return html`<${ChartCard}
 title=${title}
 badge=${html`<span class="mb-pill info">${isDelta?'Diferença A − B':'Escala 0–100'}</span>`}
 exportMeta=${{title,sub:isDelta?`${playerA.name} vs ${playerB.name}`:playerA.name,badge:'Mercado'}}
>
 <div class="mb-svg-wrap">
  <svg class="mb-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${title}>
   ${isDelta&&html`<line x1=${midX} y1=${padTop-6} x2=${midX} y2=${H-padBot+4} stroke="rgba(255,255,255,0.28)"/>`}
   ${pillars.map((pil,i)=>{
    const y=padTop+i*rowH;
    const va=playerA.pillarScores?.[pil.id];
    const vb=playerB?.pillarScores?.[pil.id];
    if(isDelta){
     const hasBoth=typeof va==='number'&&typeof vb==='number';
     const diff=hasBoth?va-vb:0;
     const barLen=Math.min(plotW/2,(Math.abs(diff)/100)*(plotW/2));
     const bx=diff>=0?midX:midX-barLen;
     const col=diff>0.5?'#38bdf8':diff<-0.5?'#fbbf24':'#64748b';
     return html`<g key=${pil.id}>
      <text x=${labelW-10} y=${y+15} text-anchor="end" fill="#cbd5e1" font-size="11" font-weight="600">${pil.label}</text>
      <rect x=${labelW} y=${y+6} width=${plotW} height="12" rx="6" fill="rgba(255,255,255,0.05)"/>
      ${hasBoth&&barLen>0.5&&html`<rect x=${bx} y=${y+6} width=${barLen} height="12" rx="6" fill=${col}/>`}
      <text x=${W-8} y=${y+15} text-anchor="end" fill=${col} font-size="11" font-weight="700">${hasBoth?fmtChartDelta(diff,1):'—'}</text>
     </g>`;
    }
    const hasA=typeof va==='number';
    const w=hasA?Math.max(2,(va/100)*plotW):0;
    const col=va>=75?'#34d399':va>=55?'#38bdf8':va>=35?'#fbbf24':'#fb7185';
    return html`<g key=${pil.id}>
     <text x=${labelW-10} y=${y+15} text-anchor="end" fill="#cbd5e1" font-size="11" font-weight="600">${pil.label}</text>
     <rect x=${labelW} y=${y+6} width=${plotW} height="12" rx="6" fill="rgba(255,255,255,0.06)"/>
     ${hasA&&html`<rect x=${labelW} y=${y+6} width=${w} height="12" rx="6" fill=${col}/>`}
     <text x=${W-8} y=${y+15} text-anchor="end" fill="#f8fafc" font-size="11" font-weight="700">${hasA?mbFmtVal(va,1):'—'}</text>
    </g>`;
   })}
  </svg>
 </div>
</${ChartCard}>`;
}

function MBMultiRadarSVG({pillars=[],players=[],smallSample=false,title='Radar Comparativo (até 5 atletas)'}){
const list=(players||[]).filter(Boolean).slice(0,5);
const svgId=safeSvgId('mb-rad');
if(!pillars.length||!list.length){
return html`<${ChartCard} title=${title}><div class="mb-msg info">Adicione ao menos 1 atleta para visualizar o radar comparativo.</div></${ChartCard}>`;
}
const W=460,H=350,cx=W/2,cy=H/2+6,R=118;
const n=pillars.length;
const angleAt=i=>(i*360)/n;

const ringPath=frac=>pillars.map((_,i)=>{
const[x,y]=polarToCart(cx,cy,R*frac,angleAt(i));
return`${i===0?'M':'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ')+' Z';

return html`<${ChartCard}
 title=${title}
 badge=${html`<span class=${'mb-pill '+(smallSample?'warn':'info')}>${list.length} atleta${list.length===1?'':'s'}${smallSample?' · Amostra reduzida':''}</span>`}
 exportMeta=${{title,sub:list.map(p=>p.name).join(' × '),badge:'Percentis da posição'}}
>
 ${smallSample&&html`<div class="mb-msg warn">Poucos atletas nesta categoria — interprete os percentis com cautela.</div>`}
 <div class="mb-svg-wrap">
  <svg class="mb-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`${title}: ${list.map(p=>p.name).join(', ')}`} style=${{maxWidth:460,margin:'0 auto'}}>
   <defs>
    ${list.map((p,idx)=>html`<radialGradient key=${idx} id=${`${svgId}-g${idx}`} cx="50%" cy="50%" r="55%">
     <stop offset="0%" stop-color=${MB_RADAR_COLORS[idx%MB_RADAR_COLORS.length]} stop-opacity="0.34"/>
     <stop offset="100%" stop-color=${MB_RADAR_COLORS[idx%MB_RADAR_COLORS.length]} stop-opacity="0.08"/>
    </radialGradient>`)}
   </defs>
   ${[0.25,0.5,0.75,1].map(fr=>html`<path key=${fr} d=${ringPath(fr)} fill="none" stroke="rgba(255,255,255,0.1)" stroke-dasharray=${fr===0.5?'3,3':undefined}/>`)}
   ${pillars.map((pil,i)=>{
    const[ax,ay]=polarToCart(cx,cy,R,angleAt(i));
    const[lx,ly]=polarToCart(cx,cy,R+24,angleAt(i));
    const anchor=lx<cx-12?'end':lx>cx+12?'start':'middle';
    const shortLbl=pil.label.length>18?pil.label.slice(0,17)+'…':pil.label;
    const allNull=list.every(p=>typeof p.pillarPct?.[pil.id]!=='number'||!Number.isFinite(p.pillarPct?.[pil.id]));
    return html`<g key=${pil.id}>
     <line x1=${cx} y1=${cy} x2=${ax.toFixed(1)} y2=${ay.toFixed(1)} stroke="rgba(255,255,255,0.1)" stroke-dasharray=${allNull?'2,3':undefined}/>
     <text x=${lx.toFixed(1)} y=${(ly+3).toFixed(1)} text-anchor=${anchor} fill=${allNull?'#64748b':'#cbd5e1'} font-size="10.5" font-weight="600">${allNull?`${shortLbl} (—)`:shortLbl}</text>
    </g>`;
   })}
   ${list.map((p,idx)=>{
    const col=MB_RADAR_COLORS[idx%MB_RADAR_COLORS.length];
    const pts=pillars.map((pil,i)=>{
     const pct=p.pillarPct?.[pil.id];
     if(typeof pct!=='number'||!Number.isFinite(pct))return null;
     const frac=Math.max(0.04,Math.min(1,pct/100));
     const[x,y]=polarToCart(cx,cy,R*frac,angleAt(i));
     return{x,y,i};
    });
    const validCount=pts.filter(Boolean).length;
    const allValid=validCount===n&&n>=3;
    const strokeParts=[];
    for(let i=0;i<n;i++){
     const a=pts[i],b=pts[(i+1)%n];
     if(a&&b)strokeParts.push(`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
    }
    const closedPath=allValid?pts.map((pt,i)=>`${i===0?'M':'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ')+' Z':'';
    return html`<g key=${p.id}>
     ${allValid&&html`<path d=${closedPath} fill=${`url(#${svgId}-g${idx})`} stroke=${col} stroke-width="2" stroke-linejoin="round"/>`}
     ${!allValid&&strokeParts.length>0&&html`<path d=${strokeParts.join(' ')} fill="none" stroke=${col} stroke-width="2" stroke-linecap="round"/>`}
     ${pts.filter(Boolean).map(pt=>html`<circle key=${pt.i} cx=${pt.x.toFixed(1)} cy=${pt.y.toFixed(1)} r="3.2" fill=${col} stroke="#0f172a" stroke-width="1"/>`)}
    </g>`;
   })}
  </svg>
 </div>
 <div class="mb-legend" style=${{justifyContent:'center'}}>
  ${list.map((p,idx)=>html`<span key=${p.id} class="mb-leg-item">
   <span class="mb-leg-sw" style=${{background:MB_RADAR_COLORS[idx%MB_RADAR_COLORS.length]}}></span>
   <span><b>${p.name}</b> (${mbFmtVal(p.score,1)})</span>
  </span>`)}
 </div>
</${ChartCard}>`;
}

function MBContractTimelineSVG({buckets,activeBucket,onSelectBucket,title='Janelas de Vencimento Contratual'}){
const defs=[
{k:'expired',l:'Vencido',c:'#fb7185'},
{k:'le6m',l:'≤ 6 meses',c:'#f59e0b'},
{k:'m6_12',l:'6–12 meses',c:'#fbbf24'},
{k:'m12_24',l:'12–24 meses',c:'#38bdf8'},
{k:'gt24m',l:'> 24 meses',c:'#34d399'},
{k:'nodate',l:'Sem data',c:'#64748b'}
];
const maxCnt=Math.max(1,...defs.map(d=>buckets?.[d.k]?.length||0));
const W=640,rowH=32,padTop=14,padBot=14,labelW=165,rightW=54;
const H=padTop+defs.length*rowH+padBot;
const plotW=W-labelW-rightW-10;

return html`<${ChartCard} title=${title} exportMeta=${{title,sub:'Distribuição por tempo restante de contrato',badge:'Mercado'}}>
 <div class="mb-svg-wrap">
  <svg class="mb-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${title}>
   ${defs.map((d,i)=>{
    const cnt=buckets?.[d.k]?.length||0;
    const w=(cnt/maxCnt)*plotW;
    const y=padTop+i*rowH;
    const on=activeBucket===d.k;
    return html`<g key=${d.k} style=${{cursor:'pointer'}} onClick=${()=>onSelectBucket&&onSelectBucket(on?'all':d.k)}>
     <rect x="4" y=${y+2} width=${W-8} height=${rowH-4} rx="7" fill=${on?'rgba(255,255,255,0.08)':'transparent'}/>
     <text x=${labelW-10} y=${y+18} text-anchor="end" fill=${on?'#fff':'#cbd5e1'} font-size="11.5" font-weight=${on?'700':'600'}>${d.l}</text>
     <rect x=${labelW} y=${y+8} width=${plotW} height="12" rx="6" fill="rgba(255,255,255,0.06)"/>
     ${cnt>0&&html`<rect x=${labelW} y=${y+8} width=${Math.max(4,w)} height="12" rx="6" fill=${d.c}/>`}
     <text x=${W-10} y=${y+18} text-anchor="end" fill="#f8fafc" font-size="11.5" font-weight="700">${cnt}</text>
    </g>`;
   })}
  </svg>
 </div>
</${ChartCard}>`;
}

function MBFinanceBarSVG({items=[],valueLabel='Custo',formatVal,title='Projeção Financeira — Top 12'}){
const list=(items||[]).filter(it=>it&&typeof it.val==='number'&&Number.isFinite(it.val)).slice(0,12);
if(!list.length){
return html`<${ChartCard} title=${title}><div class="mb-msg info">Nenhum atleta com valor financeiro válido para este indicador.</div></${ChartCard}>`;
}
const maxV=Math.max(1,...list.map(x=>x.val));
const W=680,rowH=28,padTop=14,padBot=16,labelW=185,valW=112;
const H=padTop+list.length*rowH+padBot;
const plotW=W-labelW-valW-12;

return html`<${ChartCard} title=${title} badge=${html`<span class="mb-pill info">${valueLabel}</span>`} exportMeta=${{title,sub:valueLabel,badge:'Mercado'}}>
 <div class="mb-svg-wrap">
  <svg class="mb-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${title}>
   ${list.map((it,i)=>{
    const y=padTop+i*rowH;
    const w=Math.max(3,(it.val/maxV)*plotW);
    const shortName=it.name.length>24?it.name.slice(0,23)+'…':it.name;
    return html`<g key=${it.id||i}>
     <text x=${labelW-10} y=${y+17} text-anchor="end" fill="#e2e8f0" font-size="11" font-weight="600">${shortName}</text>
     <rect x=${labelW} y=${y+7} width=${plotW} height="12" rx="6" fill="rgba(255,255,255,0.06)"/>
     <rect x=${labelW} y=${y+7} width=${w} height="12" rx="6" fill=${it.color||'#38bdf8'}/>
     <text x=${W-8} y=${y+17} text-anchor="end" fill="#f8fafc" font-size="10.5" font-weight="700">${formatVal?formatVal(it.val):mbFmtVal(it.val,0)}</text>
    </g>`;
   })}
  </svg>
 </div>
</${ChartCard}>`;
}
