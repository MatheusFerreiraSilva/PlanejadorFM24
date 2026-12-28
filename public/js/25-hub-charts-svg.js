/* Primitivos SVG Puros Offline do Hub Unificado + Painel de Leitura Cruzada — R5 / E3
 * Fecha o mapa 9/9 gráficos de .ai-docs/10-protocolo-moneyball-dev.md:
 *   - WaterfallBridgeSVG (ponte financeira reconciliada)
 *   - RingDonutSVG (composição em anel fino com legenda tabular)
 *   - PlayerCrossEnginePanel (leitura cruzada somente-leitura entre [FM v6], [MB TOPSIS], [DEV IOA])
 * ZERO Chart.js, ZERO backdrop-filter, ZERO will-change, ZERO <feGaussianBlur> por ponto.
 */
const brFmtNum=(v,dec=1)=>v===null||v===undefined||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
const brFmtCur=(v,cur='€')=>{
if(v===null||v===undefined||!Number.isFinite(Number(v)))return'—';
if(typeof SharedFinanceCodec==='object'&&SharedFinanceCodec&&typeof SharedFinanceCodec.formatCompact==='function'){
return SharedFinanceCodec.formatCompact(Number(v),{cur});
}
return typeof fmtMoneyCompact==='function'?fmtMoneyCompact(Number(v),cur):`${cur} ${brFmtNum(v,0)}`;
};

/* Helper puro (testável em Node vm): calcula barras acumuladas do Waterfall sem NaN */
const computeWaterfallLayout=steps=>{
const list=(Array.isArray(steps)?steps:[]).filter(st=>st&&typeof st.delta==='number'&&Number.isFinite(st.delta));
if(!list.length)return{bars:[],minY:0,maxY:0,valid:false};
let running=0;
const bars=[];
for(let i=0;i<list.length;i++){
const st=list[i];
const kind=st.kind==='base'||st.kind==='total'||st.kind==='inc'||st.kind==='dec'
?st.kind
:(st.delta>=0?'inc':'dec');
let start,end,prev;
if(kind==='base'){
prev=0;start=0;end=st.delta;running=st.delta;
}else if(kind==='total'){
prev=running;start=0;end=st.delta;running=st.delta;
}else{
prev=running;start=running;end=running+st.delta;running=end;
}
bars.push({
key:String(st.key||`step-${i}`),
label:String(st.label||`Etapa ${i+1}`),
delta:st.delta,
kind,
prev,
start,
end,
low:Math.min(start,end),
high:Math.max(start,end)
});
}
const allVals=[0,...bars.flatMap(b=>[b.low,b.high])];
const minY=Math.min(...allVals);
const maxY=Math.max(...allVals);
return{bars,minY,maxY,valid:bars.length>0};
};

/* 1. WaterfallBridgeSVG({ steps, cur, height = 300, title, badge, exportMeta }) */
function WaterfallBridgeSVG({steps=[],cur='€',height=300,title='Ponte Financeira (Waterfall)',badge=null,exportMeta=null}){
const svgId=safeSvgId('br-wf');
const layout=useMemo(()=>computeWaterfallLayout(steps),[steps]);

if(!layout.valid){
return html`<${ChartCard}
 title=${title}
 badge=${badge||html`<span class="br-badge fm">Elenco</span>`}
 exportMeta=${exportMeta||{title,sub:'Sem dados financeiros válidos',badge:'Orçamento'}}
>
 <div class="br-empty">Nenhum valor financeiro válido para montar a ponte. Preencha o orçamento ou simule saídas/compras na aba <b>Orçamento & Caixa</b>.</div>
</${ChartCard}>`;
}

const bars=layout.bars;
let y0=layout.minY,y1=layout.maxY;
if(Math.abs(y1-y0)<1e-6){y0=y0-100;y1=y1+100;}
else{
const span=y1-y0;
y0=y0<0?y0-span*0.14:0;
y1=y1+span*0.18;
}

const W=740,H=Math.max(250,Number(height)||300),ml=72,mr=24,mt=28,mb=58;
const pw=W-ml-mr,ph=H-mt-mb;
const sy=v=>scaleLinear(v,y0,y1,mt+ph,mt);
const slotW=pw/bars.length;
const barW=Math.min(78,Math.max(22,slotW*0.58));
const zeroY=sy(0);
const ticks=4;

const colorOf=b=>{
if(b.kind==='base')return'#38bdf8';
if(b.kind==='total')return b.end<0?'#fb7185':'#fbbf24';
if(b.kind==='inc')return'#34d399';
return'#fb7185';
};

return html`<${ChartCard}
 title=${title}
 badge=${badge||html`<span class="br-badge fm">Elenco</span>`}
 exportMeta=${exportMeta||{title,sub:`${bars.length} etapas · Moeda: ${cur}`,badge:'Orçamento'}}
>
 <div class="br-svg-wrap hl-scope" data-hl-active="0">
  <svg class="br-svg" viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${`${title}: ${bars.map(b=>`${b.label} ${brFmtCur(b.delta,cur)}`).join(', ')}`}>
   <defs>
    <clipPath id=${svgId+'-clip'}><rect x=${ml-4} y=${mt-4} width=${pw+8} height=${ph+8}/></clipPath>
   </defs>
   <rect x=${ml} y=${mt} width=${pw} height=${ph} fill="rgba(255,255,255,0.02)" rx="6"/>

   ${Array.from({length:ticks+1},(_,i)=>{
    const val=y0+((y1-y0)*i)/ticks;
    const py=sy(val);
    return html`<g key=${'yt'+i}>
     <line x1=${ml} y1=${py.toFixed(1)} x2=${ml+pw} y2=${py.toFixed(1)} stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,4"/>
     <text x=${ml-8} y=${(py+3.5).toFixed(1)} text-anchor="end" fill="#94a3b8" font-size="10">${brFmtCur(val,cur)}</text>
    </g>`;
   })}

   <line x1=${ml} y1=${zeroY.toFixed(1)} x2=${ml+pw} y2=${zeroY.toFixed(1)} stroke="rgba(255,255,255,0.32)" stroke-width="1.2"/>

   <g clip-path=${`url(#${svgId}-clip)`}>
    ${bars.map((b,i)=>{
     if(i>=bars.length-1)return null;
     const x1=ml+i*slotW+slotW/2+barW/2;
     const x2=ml+(i+1)*slotW+slotW/2-barW/2;
     const cy=sy(b.end);
     return html`<line key=${'ln'+i} x1=${x1.toFixed(1)} y1=${cy.toFixed(1)} x2=${x2.toFixed(1)} y2=${cy.toFixed(1)} stroke="rgba(255,255,255,0.28)" stroke-dasharray="3,3" stroke-width="1"/>`;
    })}

    ${bars.map((b,i)=>{
     const cx=ml+i*slotW+slotW/2;
     const bx=cx-barW/2;
     const top=sy(b.high);
     const bot=sy(b.low);
     const bh=Math.max(3,Math.abs(bot-top));
     const col=colorOf(b);
     const lblShort=b.label.length>18?b.label.slice(0,17)+'…':b.label;
     const valTxt=(b.kind==='inc'||b.kind==='dec')
      ?`${b.delta>=0?'+':''}${brFmtCur(b.delta,cur)}`
      :brFmtCur(b.end,cur);
     const valY=b.delta>=0?Math.max(mt+11,top-6):Math.min(mt+ph-4,bot+12);
     return html`<g key=${b.key} class="br-bar-hit" data-hl-id=${b.key}
      onMouseEnter=${e=>{hlController.hover(b.key);chartTooltip.show(svgId+'-'+b.key,{
       title:b.label,
       badge:b.kind==='base'?'Base':b.kind==='total'?'Total':b.kind==='inc'?'Entrada':'Saída',
       rows:[
        {label:'Anterior',value:brFmtCur(b.prev,cur)},
        {label:'Delta',value:`${b.delta>=0&&b.kind!=='base'&&b.kind!=='total'?'+':''}${brFmtCur(b.delta,cur)}`,color:col},
        {label:'Acumulado',value:brFmtCur(b.end,cur),color:'#f8fafc'}
       ]
      },e.clientX,e.clientY);}}
      onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
      onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
     >
      <rect x=${bx.toFixed(1)} y=${top.toFixed(1)} width=${barW.toFixed(1)} height=${bh.toFixed(1)} rx="5" fill=${col} fill-opacity="0.88" stroke="rgba(15,23,42,0.8)" stroke-width="1"/>
      <text x=${cx.toFixed(1)} y=${valY.toFixed(1)} text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="700">${valTxt}</text>
      <text x=${cx.toFixed(1)} y=${(mt+ph+18).toFixed(1)} text-anchor="middle" fill="#cbd5e1" font-size="10" font-weight="600">${lblShort}</text>
     </g>`;
    })}
   </g>
  </svg>
 </div>
 <div style=${{display:'flex',gap:12,flexWrap:'wrap',fontSize:10.5,color:'#94a3b8'}}>
  <span><b style=${{color:'#38bdf8'}}>■</b> Base</span>
  <span><b style=${{color:'#34d399'}}>■</b> Entrada / Receita</span>
  <span><b style=${{color:'#fb7185'}}>■</b> Saída / Custo</span>
  <span><b style=${{color:'#fbbf24'}}>■</b> Total Projetado</span>
 </div>
</${ChartCard}>`;
}

/* 2. RingDonutSVG({ segments, centerValue, centerSub, size = 240, title, badge, exportMeta, cur }) */
function RingDonutSVG({segments=[],centerValue='',centerSub='',size=240,title='Composição',badge=null,exportMeta=null,cur=null}){
const svgId=safeSvgId('br-dn');
const clean=useMemo(()=>{
const list=(Array.isArray(segments)?segments:[])
.filter(s=>s&&typeof s.value==='number'&&Number.isFinite(s.value)&&s.value>0);
const total=list.reduce((acc,s)=>acc+s.value,0);
if(!list.length||total<=0)return{items:[],total:0};
return{
total,
items:list.map((s,i)=>({
key:String(s.key||`seg-${i}`),
label:String(s.label||`Item ${i+1}`),
value:s.value,
pct:(s.value/total)*100,
color:s.color||['#38bdf8','#34d399','#fbbf24','#c084fc','#fb7185','#94a3b8'][i%6]
}))
};
},[segments]);

if(!clean.items.length||clean.total<=0){
return html`<${ChartCard}
 title=${title}
 badge=${badge||html`<span class="br-badge fm">Elenco</span>`}
 exportMeta=${exportMeta||{title,sub:'Sem dados positivos',badge:'Elenco'}}
>
 <div class="br-empty">Nenhum segmento positivo encontrado para montar a distribuição.</div>
</${ChartCard}>`;
}

const sz=Math.max(170,Number(size)||240);
const strokeW=Math.round(sz*0.115);
const r=(sz/2)-strokeW-8;
const c=sz/2;
const circ=2*Math.PI*r;
let offset=0;
const fmtV=v=>cur?brFmtCur(v,cur):brFmtNum(v,0);

return html`<${ChartCard}
 title=${title}
 badge=${badge||html`<span class="br-badge fm">Elenco</span>`}
 exportMeta=${exportMeta||{title,sub:`Total: ${fmtV(clean.total)}`,badge:'Elenco'}}
>
 <div class="br-donut-layout hl-scope" data-hl-active="0">
  <div class="br-donut-box">
   <svg class="br-svg" width=${sz} height=${sz} viewBox=${`0 0 ${sz} ${sz}`} style=${{maxWidth:sz+'px'}} role="img" aria-label=${`${title}: ${clean.items.map(s=>`${s.label} ${brFmtNum(s.pct,1)}%`).join(', ')}`}>
    <circle cx=${c} cy=${c} r=${r} fill="none" stroke="rgba(255,255,255,0.06)" stroke-width=${strokeW}/>
    ${clean.items.map(s=>{
     const dashLen=(s.value/clean.total)*circ;
     const dashGap=Math.max(0,circ-dashLen);
     const curOff=-offset;
     offset+=dashLen;
     return html`<circle key=${s.key}
      data-hl-id=${s.key}
      cx=${c} cy=${c} r=${r}
      fill="none"
      stroke=${s.color}
      stroke-width=${strokeW}
      stroke-linecap="butt"
      stroke-dasharray=${`${dashLen.toFixed(2)} ${dashGap.toFixed(2)}`}
      stroke-dashoffset=${curOff.toFixed(2)}
      transform=${`rotate(-90 ${c} ${c})`}
      style=${{cursor:'pointer'}}
      onMouseEnter=${e=>{hlController.hover(s.key);chartTooltip.show(svgId+'-'+s.key,{
       title:s.label,
       badge:`${brFmtNum(s.pct,1)}%`,
       rows:[
        {label:'Valor',value:fmtV(s.value),color:s.color},
        {label:'Total',value:fmtV(clean.total)}
       ]
      },e.clientX,e.clientY);}}
      onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
      onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
     />`;
    })}
    ${(()=>{const cv=String(centerValue||fmtV(clean.total));const fs=cv.length<=8?18:cv.length<=11?15:13;return html`<text x=${c} y=${c-4} text-anchor="middle" fill="#f8fafc" font-size=${fs} font-weight="800">${cv}</text>`;})()}
    <text x=${c} y=${c+15} text-anchor="middle" fill="#94a3b8" font-size="10.5" font-weight="600">${centerSub||'Total'}</text>
   </svg>
  </div>

  <div class="br-donut-legend">
   ${clean.items.map(s=>html`<div key=${s.key} class="br-leg-row" data-hl-id=${s.key}
    onMouseEnter=${e=>{hlController.hover(s.key);chartTooltip.show(svgId+'-leg-'+s.key,{
     title:s.label,
     badge:`${brFmtNum(s.pct,1)}%`,
     rows:[{label:'Valor',value:fmtV(s.value),color:s.color}]
    },e.clientX,e.clientY);}}
    onMouseMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
    onMouseLeave=${()=>{hlController.clear();chartTooltip.hide();}}
   >
    <span class="br-leg-left">
     <span class="br-leg-sw" style=${{background:s.color}}></span>
     <span class="br-leg-lbl">${s.label}</span>
    </span>
    <span class="br-leg-right">
     <span>${fmtV(s.value)}</span>
     <span class="br-leg-pct">${brFmtNum(s.pct,1)}%</span>
    </span>
   </div>`)}
  </div>
 </div>
</${ChartCard}>`;
}

/* 3. Painel de leitura cruzada somente-leitura entre [FM v6], [MB TOPSIS] e [DEV IOA] */
function PlayerCrossEnginePanel({player,det,d,u,scoresObj,hubData,onGoTab,compact=true}){
const hasBridge=(typeof HubBridge==='object'&&!!HubBridge);
const match=useMemo(()=>{
if(!player||!hasBridge)return null;
return HubBridge.findCrossMatches(player,{
fmPlayers:d?.imp||[],
mbDataset:hubData?.mbDataset||null,
devDataset:hubData?.devDataset||null,
mbFlat:hubData?.mbFlat||null,
devFlat:hubData?.devFlat||null,
scoresObj
});
},[player,hasBridge,d?.imp,hubData?.mbDataset,hubData?.devDataset,hubData?.mbFlat,hubData?.devFlat,scoresObj]);

if(!player||!hasBridge||!match)return null;

const alreadyBuy=typeof isInBuy==='function'?isInBuy(d?.buy,player):false;
const addBuy=()=>{if(typeof u==='function'&&typeof addPlayerToBuy==='function')u(x=>{addPlayerToBuy(player,det,x);});};

const mbHit=match.mb;
const devHit=match.dev;
const mbMetaLabel=hubData?.mbMetaLabel||'';
const devMetaLabel=hubData?.devMetaLabel||'';
const rawName=String(player?.name??player?.n??'').trim();
const normName=rawName.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const tokens=normName?normName.split(' ').filter(Boolean):[];
const hasFmId=(typeof isRealFmId==='function')?isRealFmId(player?.id):/^\d+$/.test(String(player?.id??'').trim());
const isMononymNoId=(!hasFmId&&tokens.length>0&&tokens.length<2);

const gBr=typeof FluScoutGlossary==='object'&&FluScoutGlossary.BRIDGE?FluScoutGlossary.BRIDGE:null;
const matchLabel=match.matchMethod?(gBr?.matchMethods?.[match.matchMethod]||match.matchMethod):null;

return html`<div class=${'br-panel'+(compact?' compact':'')} role="region" aria-label="Visão integrada do atleta nos módulos">
 <div class="br-hd">
  <h5 class="br-title">
   <${Icon} name="globe" sz=${13}/>
   <span>${gBr?.panelTitle||'Visão Integrada do Atleta'}</span>
   ${matchLabel&&html`<span class="br-badge">${matchLabel}</span>`}
  </h5>
  <span class="br-note">${gBr?.panelSub||'Resumo em cada módulo (escalas independentes)'}</span>
 </div>

 <div class="br-grid">
  <div class="br-card">
   <div class="br-card-hd">
    <span class="br-badge fm">Elenco</span>
    <span class="br-note">Ativo</span>
   </div>
   <div class="br-metrics">
    <div class="br-metric"><span class="br-metric-lbl">Liga</span><span class="br-metric-val">${det?.idxLiga??'—'}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">Posição</span><span class="br-metric-val">${det?.idxPos??'—'}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">OVR</span><span class="br-metric-val" style=${{color:'#fde68a'}}>${det?.ovr??'—'}</span></div>
   </div>
  </div>

  <div class=${'br-card'+(!mbHit?(match.mbAmbiguous||isMononymNoId?' is-amb':' is-empty'):'')}>
   <div class="br-card-hd">
    <span class="br-badge mb">Mercado</span>
    ${mbHit&&html`<span class="br-note">${mbHit.sheetName||mbMetaLabel||''}</span>`}
    ${!mbHit&&mbMetaLabel&&html`<span class="br-note" title=${mbMetaLabel}>${mbMetaLabel.length>18?mbMetaLabel.slice(0,17)+'…':mbMetaLabel}</span>`}
   </div>
   ${mbHit?html`<div class="br-metrics">
    <div class="br-metric"><span class="br-metric-lbl">Nota</span><span class="br-metric-val" style=${{color:'#d8b4fe'}}>${brFmtNum(mbHit.score,1)}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">Achado</span><span class="br-metric-val">${mbHit.trifecta?'Sim':'—'}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">Elite</span><span class="br-metric-val">${mbHit.elite?'Sim':'—'}</span></div>
   </div>`:html`<div class="br-note">${match.mbAmbiguous?'Vínculo ambíguo — vínculo automático bloqueado por segurança.':isMononymNoId?'Nome único sem ID FM — vínculo automático bloqueado por segurança.':hubData?.mbDataset?'Não encontrado na planilha de mercado atual.':'Nenhuma planilha de mercado carregada.'}</div>`}
  </div>

  <div class=${'br-card'+(!devHit?(match.devAmbiguous||isMononymNoId?' is-amb':' is-empty'):'')}>
   <div class="br-card-hd">
    <span class="br-badge dev">Desenvolvimento</span>
    ${devHit&&html`<span class="br-note">${devHit.abSource==='formula-js'?'Recalculado':devHit.abSource==='excel-cached'?'Da planilha':'—'}</span>`}
    ${!devHit&&devMetaLabel&&html`<span class="br-note" title=${devMetaLabel}>${devMetaLabel.length>18?devMetaLabel.slice(0,17)+'…':devMetaLabel}</span>`}
   </div>
   ${devHit?html`<div class="br-metrics">
    <div class="br-metric"><span class="br-metric-lbl">Base</span><span class="br-metric-val" style=${{color:'#7dd3fc'}}>${brFmtNum(devHit.j,1)}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">Oportun.</span><span class="br-metric-val" style=${{color:'#fde68a'}}>${brFmtNum(devHit.ioa,1)}</span></div>
    <div class="br-metric"><span class="br-metric-lbl">Teto</span><span class="br-metric-val" style=${{color:'#6ee7b7'}}>${brFmtNum(devHit.ab,1)}</span></div>
   </div>`:html`<div class="br-note">${match.devAmbiguous?'Vínculo ambíguo — vínculo automático bloqueado por segurança.':isMononymNoId?'Nome único sem ID FM — vínculo automático bloqueado por segurança.':hubData?.devDataset?'Não encontrado na planilha de desenvolvimento atual.':'Nenhuma planilha de desenvolvimento carregada.'}</div>`}
  </div>
 </div>

 <div class="br-actions">
  ${typeof u==='function'&&html`<button class="btn-secondary btn-sm" disabled=${alreadyBuy} onClick=${addBuy} title="Adiciona a Compras Planejadas sem inventar valor de taxa">
   ${alreadyBuy?'✓ Já em Compras Planejadas':'+ Compras Planejadas'}
  </button>`}
  ${mbHit&&onGoTab&&html`<button class="btn-ghost btn-sm" onClick=${()=>onGoTab('mercado','moneyball')}>Ver no Mercado</button>`}
  ${devHit&&onGoTab&&html`<button class="btn-ghost btn-sm" onClick=${()=>onGoTab('formacao','desenvolvimento')}>Ver em Desenvolvimento</button>`}
 </div>
</div>`;
}
