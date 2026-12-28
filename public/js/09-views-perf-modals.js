function ParetoChart({act,marketPool=[],scoresObj,cur,posFilter,ageFilter,chartPalette,onInspect}){
const[axisMode,setAxisMode]=useState('sal'); // 'sal' (Idx × Salário) | 'val' (Idx × Valor) | 'age' (Idade × Retorno)
const[yMode,setYMode]=useState('ger'); // 'ger' | 'liga' | 'pos' | 'ovr'
const[scaleMode,setScaleMode]=useState('lin'); // 'lin' | 'log'
const[posSec,setPosSec]=useState('all'); // 'all' | 'g' | 'zag' | 'lat' | 'vol' | 'mei' | 'pon' | 'ata'
const[showMarket,setShowMarket]=useState(false);const[pinnedId,setPinnedId]=useState(null);const mRef=scoresObj?.mRef||390;const hasSal=useMemo(()=>(act||[]).filter(r=>parseSal(r.sal)>0).length>=3,[act]);const hasVal=useMemo(()=>(act||[]).filter(r=>(+r.valMid||0)>0).length>=3,[act]);const hasAge=useMemo(()=>(act||[]).filter(r=>(+r.age||0)>0).length>=3,[act]);useEffect(()=>{
if(axisMode==='sal'&&!hasSal&&hasAge)setAxisMode('age');if(axisMode==='val'&&!hasVal&&hasSal)setAxisMode('sal');},[hasSal,hasVal,hasAge]);useEffect(()=>()=>{hlController.clear()},[]);const yMeta=yMode==='ovr'
?{label:'OVR FIFA (45–99)',short:'OVR',minFloor:45,maxCeil:99,hiLabel:79}
:yMode==='liga'
?{label:'ÍNDICE LIGA (0–100)',short:'Idx Liga',minFloor:0,maxCeil:100,hiLabel:75}
:yMode==='pos'
?{label:'ÍNDICE POSICIONAL (0–100)',short:'Idx Pos',minFloor:0,maxCeil:100,hiLabel:76}
:{label:'ÍNDICE GERAL (0–100)',short:'Idx Geral',minFloor:0,maxCeil:100,hiLabel:75};const filterRow=r=>{
if(posFilter!=='all'){
const cat=posCat(r.pos)?.r||ptype(r.pos);if(posFilter==='g'&&cat!=='g')return false;if(posFilter==='d'&&cat!=='zag'&&cat!=='lat'&&cat!=='d')return false;if(posFilter==='m'&&cat!=='vol'&&cat!=='mei'&&cat!=='m')return false;if(posFilter==='a'&&cat!=='pon'&&cat!=='ata'&&cat!=='a')return false;}
if(posSec!=='all'){
const cat=posCat(r.pos)?.r||ptype(r.pos);if(cat!==posSec)return false;}
if(ageFilter){
const a=+r.age;if(!a||a<ageFilter.minAge||a>ageFilter.maxAge)return false;}
return true;};const buildData=(list,isMarket)=>{
let noValCount=0;const out=[];(list||[]).forEach(r=>{
if(!filterRow(r))return;const det=getDet(scoresObj,r);if(!det)return;const sc=yMode==='ovr'?det.ovr:yMode==='liga'?det.idxLiga:yMode==='pos'?det.idxPos:det.idxGeral;if(sc==null||!Number.isFinite(sc))return;if(axisMode==='val'&&!(r.valMid>0)){noValCount++;return}
const xVal=axisMode==='sal'?parseSal(r.sal):axisMode==='val'?(+r.valMid||0):(+r.age||0);if(!(xVal>0)||!Number.isFinite(xVal))return;const mins=parseMins(r.min);out.push({r,det,sc,xVal,mins,zeroMin:mins===0,lowMin:mins<mRef,isMarket,key:String(r.id||r.n)});
});return{pts:out,noValCount};};const sqRes=useMemo(()=>buildData(act,false),[act,scoresObj,posFilter,posSec,ageFilter,axisMode,yMode,mRef]);const mkRes=useMemo(()=>showMarket?buildData(marketPool,true):{pts:[],noValCount:0},[showMarket,marketPool,scoresObj,posFilter,posSec,ageFilter,axisMode,yMode,mRef]);
const squadPts=sqRes.pts,marketPts=mkRes.pts;const pts=useMemo(()=>showMarket?[...squadPts,...marketPts]:squadPts,[showMarket,squadPts,marketPts]);const totalNoVal=sqRes.noValCount+(showMarket?mkRes.noValCount:0);const paretoSet=useMemo(()=>computeParetoFrontier(squadPts),[squadPts]);
const axisTitle=axisMode==='sal'?`SALÁRIO (${cur}) →`:axisMode==='val'?`VALOR DE MERCADO (${cur}) →`:'IDADE (ANOS) →';const subInfo=axisMode==='age'?`${yMeta.short} × Idade`:`${yMeta.short} × ${axisMode==='val'?'Valor':'Salário'}${scaleMode==='log'?' (Log10)':''}`;const colOk=chartPalette?.c1Data||CHART_SEM.ok;if(pts.length<3){
return html`<${ChartCard}
title="Fronteira Eficiente 2.0 (Pareto Morphing)"
badge=${axisMode==='val'&&totalNoVal>0?html`<span class="bdg bdg-wrn">Sem valor: ${totalNoVal}</span>`:null}
actions=${html`
<div class="seg" style=${{padding:2}}><button class=${axisMode==='sal'?'on':''} onClick=${()=>setAxisMode('sal')}>Idx × Salário</button><button class=${axisMode==='val'?'on':''} onClick=${()=>setAxisMode('val')}>Idx × Valor</button>
<button class=${axisMode==='age'?'on':''} onClick=${()=>setAxisMode('age')}>Idade × Retorno</button></div>${marketPool.length>0&&html`<button class=${'btn-sm '+(showMarket?'btn-primary':'btn-secondary')} onClick=${()=>setShowMarket(v=>!v)}>+ Mercado</button>`}
`}>
<div class="empty-state">${axisMode==='val'?'Menos de 3 atletas com Valor de Mercado válido (valores "Não está à venda" ou "-" foram excluídos).':'Importe ao menos 3 atletas com minutagem, custo/idade e métricas estatísticas para traçar a Fronteira Eficiente 2.0.'}</div></${ChartCard}>`;}
const W=680,H=304,PL=52,PR=26,PT=24,PB=36;const useLog=scaleMode==='log'&&axisMode!=='age';const tx=v=>useLog?Math.log10(Math.max(1,v)):v;const xs=pts.map(p=>tx(p.xVal)),ys=pts.map(p=>p.sc);const minX=useLog?Math.min(...xs)-0.12:Math.min(...xs)*0.92;const maxX=useLog?Math.max(...xs)+0.12:Math.max(...xs)*1.06;const minY=Math.max(yMeta.minFloor,Math.min(...ys)-5),maxY=Math.min(yMeta.maxCeil,Math.max(...ys)+5);const sx=v=>PL+((tx(v)-minX)/Math.max(1e-6,maxX-minX))*(W-PL-PR);const sy=v=>H-PB-((v-minY)/Math.max(1e-6,maxY-minY))*(H-PT-PB);const maxMins=Math.max(450,...pts.map(p=>p.mins));const rSize=p=>p.zeroMin?4.5:(4+Math.sqrt(p.mins/maxMins)*5.2);const sqXs=[...squadPts].map(p=>p.xVal).sort((a,b)=>a-b);
const sqYs=[...squadPts].map(p=>p.sc).sort((a,b)=>a-b);const medX=sqXs.length?sqXs[Math.floor(sqXs.length/2)]:pts[0].xVal;const medY=sqYs.length?sqYs[Math.floor(sqYs.length/2)]:pts[0].sc;const qx=clamp(sx(medX),PL+40,W-PR-40),qy=clamp(sy(medY),PT+28,H-PB-28);const qLabels=axisMode==='age'
?{tl:'Jovem Elite',tr:'Veterano Elite',bl:'Promessa / Base',br:'Declínio / Custo'}
:{tl:'Barganha / Elite',tr:'Estrela Cara',bl:'Aposta Barata',br:'Superfaturado'};const frontLine=[...squadPts].filter(p=>paretoSet.has(p.key)).sort((a,b)=>a.xVal-b.xVal);const polyPts=frontLine.map(p=>`${sx(p.xVal).toFixed(1)},${sy(p.sc).toFixed(1)}`).join(' ');const placed=[];const showLabel=p=>{
if(p.isMarket)return false;if(!paretoSet.has(p.key)&&p.sc<yMeta.hiLabel)return false;const cx=sx(p.xVal),cy=sy(p.sc);if(placed.some(q=>Math.abs(q.x-cx)<66&&Math.abs(q.y-cy)<15))return false;placed.push({x:cx,y:cy});return true;
};const xTicks=[0,0.25,0.5,0.75,1].map(t=>{
const tv=minX+t*(maxX-minX);const realV=useLog?Math.pow(10,tv):tv;return{x:PL+t*(W-PL-PR),lbl:axisMode==='age'?`${Math.round(realV)}a`:fmtMoneyCompact(realV,cur)};});const onEnterDot=(p,e)=>{
hlController.hover(p.key);chartTooltip.show(`pareto-${p.key}`,{
title:p.r.n,
sub:`${p.r.pos||'—'} · ${p.r.club||'—'} · ${p.isMarket?'Mercado':'Meu Elenco'}`,
badge:paretoSet.has(p.key)?'Fronteira':(p.zeroMin?"0' — amostra nula":null),
rows:[
{label:yMeta.short,value:String(p.sc),color:paretoSet.has(p.key)?CHART_SEM.ok:colOk},
{label:'OVR FIFA · Idx Geral',value:`${p.det.ovr??'—'} · ${p.det.idxGeral??'—'}`},
{label:axisMode==='val'?'Valor de Mercado':axisMode==='age'?'Idade':'Salário',value:axisMode==='age'?`${p.xVal} anos`:fmtMoneyCompact(p.xVal,cur)},
{label:'Minutos jogados',value:`${p.mins}'`}
],
note:p.zeroMin?"0' — amostra nula":(p.lowMin?`Amostra curta (< ${mRef}') · Shift+Clique fixa destaque`:'Shift+Clique fixa destaque · Clique abre Carta')
},e.clientX,e.clientY);};const onClickDot=(p,e)=>{
if(e.shiftKey){
hlController.pin(p.key);setPinnedId(prev=>prev===p.key?null:p.key);return;}
onInspect(p.r);};return html`<${ChartCard}
title="Fronteira Eficiente 2.0 (Pareto Morphing)"
badge=${html`<div style=${{display:'flex',gap:4,flexWrap:'wrap'}}><span class="bdg bdg-sc">N=${pts.length}</span>${axisMode==='val'&&totalNoVal>0&&html`<span class="bdg bdg-wrn" title="Atletas sem valor numérico positivo excluídos deste eixo">Sem valor: ${totalNoVal}</span>`}
${pinnedId&&html`<button class="btn-ghost btn-sm" style=${{padding:'1px 6px',fontSize:10}} onClick=${()=>{hlController.clear();setPinnedId(null)}}>× Soltar Pin</button>`}
</div>`}
exportMeta=${{title:'Fronteira Eficiente 2.0 (Pareto)',sub:`${subInfo} · Elenco: ${squadPts.length}${showMarket?` + Mercado: ${marketPts.length}`:''}`,badge:`N=${pts.length}`,legend:'Verde = Fronteira Pareto (Meu Elenco) · Quadrantes pela mediana'}}
actions=${html`
<div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><div class="seg" style=${{padding:2}}><button style=${{padding:'4px 8px',fontSize:11}} class=${axisMode==='sal'?'on':''} onClick=${()=>setAxisMode('sal')}>Idx × Salário</button>
<button style=${{padding:'4px 8px',fontSize:11}} class=${axisMode==='val'?'on':''} onClick=${()=>setAxisMode('val')}>Idx × Valor</button><button style=${{padding:'4px 8px',fontSize:11}} class=${axisMode==='age'?'on':''} onClick=${()=>setAxisMode('age')}>Idade × Retorno</button>
</div><div class="seg" style=${{padding:2}}><button style=${{padding:'4px 7px',fontSize:11}} class=${yMode==='ger'?'on':''} onClick=${()=>setYMode('ger')}>Geral</button><button style=${{padding:'4px 7px',fontSize:11}} class=${yMode==='liga'?'on':''} onClick=${()=>setYMode('liga')}>Liga</button>
<button style=${{padding:'4px 7px',fontSize:11}} class=${yMode==='pos'?'on':''} onClick=${()=>setYMode('pos')}>Pos</button><button style=${{padding:'4px 7px',fontSize:11}} class=${yMode==='ovr'?'on':''} onClick=${()=>setYMode('ovr')}>OVR</button>
</div>${axisMode!=='age'&&html`<div class="seg" style=${{padding:2}}><button style=${{padding:'4px 7px',fontSize:10.5}} class=${scaleMode==='lin'?'on':''} onClick=${()=>setScaleMode('lin')}>Linear</button><button style=${{padding:'4px 7px',fontSize:10.5}} class=${scaleMode==='log'?'on':''} onClick=${()=>setScaleMode('log')}>Log</button></div>`}
${marketPool.length>0&&html`<button class=${'btn-sm '+(showMarket?'btn-primary':'btn-secondary')} onClick=${()=>setShowMarket(v=>!v)}>${showMarket?`✓ Mercado (${marketPts.length})`:'+ Mercado'}</button>`}
</div>
`}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}><div style=${{display:'flex',gap:4,flexWrap:'wrap',alignItems:'center'}}>
${[['all','Todos'],['g','GOL'],['zag','ZAG'],['lat','LAT'],['vol','VOL'],['mei','MEI'],['pon','PON'],['ata','ATA']].map(([k,l])=>html`<button key=${k} class=${'dna-sec-chip'+(posSec===k?' on':'')} style=${{padding:'2px 8px',fontSize:10.5}} onClick=${()=>setPosSec(k)}>${l}</button>`)}
</div><div style=${{fontSize:11,color:'var(--tx2)'}}>Fronteira <b style=${{color:CHART_SEM.ok}}>verde</b> (Meu Elenco) · raio = min · tracejado = 0'</div></div><div class="chart-svg-frame" onPointerLeave=${()=>{if(!pinnedId)hlController.hover(null);chartTooltip.hide()}}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}>
<line x1=${qx} y1=${PT} x2=${qx} y2=${H-PB} stroke="rgba(255,255,255,0.16)" strokeDasharray="4 4"/><line x1=${PL} y1=${qy} x2=${W-PR} y2=${qy} stroke="rgba(255,255,255,0.16)" strokeDasharray="4 4"/><text x=${PL+8} y=${PT+13} fontSize="9.5" fontWeight="700" fill="rgba(52,211,153,0.72)">${qLabels.tl}</text><text x=${W-PR-8} y=${PT+13} textAnchor="end" fontSize="9.5" fontWeight="700" fill="rgba(96,165,250,0.72)">${qLabels.tr}</text><text x=${PL+8} y=${H-PB-7} fontSize="9.5" fontWeight="700" fill="rgba(148,163,184,0.68)">${qLabels.bl}</text><text x=${W-PR-8} y=${H-PB-7} textAnchor="end" fontSize="9.5" fontWeight="700" fill="rgba(251,113,133,0.72)">${qLabels.br}</text>${[0.25,0.5,0.75].map(t=>{
const y=PT+t*(H-PT-PB),v=Math.round(maxY-t*(maxY-minY));return html`<g key=${t}><line x1=${PL} y1=${y} x2=${W-PR} y2=${y} stroke="rgba(255,255,255,0.06)"/><text x=${PL-6} y=${y+4} textAnchor="end" fontSize="10" fill="#94a3b8">${v}</text></g>`;
})}
${xTicks.map((tk,i)=>html`<g key=${i}><line x1=${tk.x} y1=${H-PB} x2=${tk.x} y2=${H-PB+4} stroke="rgba(255,255,255,0.22)"/><text x=${tk.x} y=${H-PB+15} textAnchor="middle" fontSize="9.5" fill="#94a3b8">${tk.lbl}</text></g>`)}
<line x1=${PL} y1=${PT} x2=${PL} y2=${H-PB} stroke="rgba(255,255,255,0.24)"/><line x1=${PL} y1=${H-PB} x2=${W-PR} y2=${H-PB} stroke="rgba(255,255,255,0.24)"/><text x=${15} y=${(PT+H-PB)/2} transform=${`rotate(-90 15 ${(PT+H-PB)/2})`} textAnchor="middle" fontSize="10" fontWeight="700" fill="#cbd5e1">${yMeta.label}</text>
<text x=${(PL+W-PR)/2} y=${H-6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#cbd5e1">${axisTitle}</text>${frontLine.length>1&&html`<polyline points=${polyPts} fill="none" stroke=${CHART_SEM.ok} strokeWidth="2" strokeDasharray="5 3" opacity="0.88"/>`}
${pts.map(p=>{
const cx=sx(p.xVal),cy=sy(p.sc),isP=!p.isMarket&&paretoSet.has(p.key),lbl=showLabel(p),rad=rSize(p);const fill=p.isMarket?'rgba(96,165,250,0.26)':(isP?CHART_SEM.ok:p.lowMin?CHART_SEM.warn:CHART_SEM.info);const stroke=p.isMarket?CHART_SEM.info:(p.zeroMin?CHART_SEM.nd:'#0a0d14');return html`<g key=${(p.isMarket?'m-':'s-')+p.key} class="pareto-dot" data-hl-id=${p.key}
style=${{transform:`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`}}
onPointerEnter=${e=>onEnterDot(p,e)} onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)} onClick=${e=>onClickDot(p,e)}><circle cx="0" cy="0" r=${isP?Math.max(rad,6.4):rad} fill=${p.zeroMin?'transparent':fill} fillOpacity=${p.isMarket?0.85:(p.lowMin?0.72:0.95)}
stroke=${stroke} strokeWidth=${p.isMarket||p.zeroMin?1.4:1.6} strokeDasharray=${(p.isMarket||p.zeroMin)?'2.5 1.5':'none'}/>${lbl&&html`<text x="9" y="-4" fontSize="10" fontWeight="700" fill="#f1f5f9" stroke="#0a0d14" strokeWidth="3" paintOrder="stroke">${shortN(p.r.n)} (${p.sc})</text>`}
</g>`;})}
</svg></div></${ChartCard}>`;}
function BeeswarmPositionSVG({act,marketPool=[],scoresObj,cur,posFilter,ageFilter,onInspect}){
const[metric,setMetric]=useState('ger'); // 'ger' | 'liga' | 'ovr' | 'sal'
const[showMarket,setShowMarket]=useState(false);const mRef=scoresObj?.mRef||390;const lanes=[
{k:'g',l:'GOL'},{k:'zag',l:'ZAG'},{k:'lat',l:'LAT'},
{k:'vol',l:'VOL'},{k:'mei',l:'MEI'},{k:'pon',l:'PON'},{k:'ata',l:'ATA'}
];const rawPts=useMemo(()=>{
const list=[...(act||[]).map(r=>({r,isMarket:false})),...(showMarket?(marketPool||[]).map(r=>({r,isMarket:true})):[])];return list.map(({r,isMarket})=>{
if(posFilter!=='all'){
const c=posCat(r.pos)?.r||ptype(r.pos);if(posFilter==='g'&&c!=='g')return null;if(posFilter==='d'&&c!=='zag'&&c!=='lat'&&c!=='d')return null;if(posFilter==='m'&&c!=='vol'&&c!=='mei'&&c!=='m')return null;if(posFilter==='a'&&c!=='pon'&&c!=='ata'&&c!=='a')return null;
}
if(ageFilter){const a=+r.age;if(!a||a<ageFilter.minAge||a>ageFilter.maxAge)return null}
const det=getDet(scoresObj,r);if(!det)return null;const xVal=metric==='sal'?parseSal(r.sal):metric==='liga'?det.idxLiga:metric==='ovr'?det.ovr:det.idxGeral;if(xVal==null||!Number.isFinite(xVal)||(metric==='sal'&&xVal<=0))return null;const mins=parseMins(r.min);const secKey=lanes.some(l=>l.k===det.cat)?det.cat:'mei';return{r,det,xVal,sc:det.idxGeral??xVal,mins,lowMin:mins<mRef,zeroMin:mins===0,isMarket,secKey,key:String(r.id||r.n)};}).filter(Boolean);
},[act,marketPool,showMarket,scoresObj,metric,posFilter,ageFilter,mRef]);const W=680,H=336,PL=54,PR=26,PT=22,PB=34;const laneH=(H-PT-PB)/lanes.length;const vals=rawPts.map(p=>p.xVal);const minX=metric==='ovr'?45:(metric==='sal'?Math.max(0,(Math.min(...(vals.length?vals:[0]))*0.9)):0);
const maxX=metric==='ovr'?99:(metric==='sal'?Math.max(1,(Math.max(...(vals.length?vals:[1]))*1.06)):100);const sx=v=>PL+((v-minX)/Math.max(1e-6,maxX-minX))*(W-PL-PR);const refVal=metric==='ovr'||metric==='liga'?73:metric==='ger'?58:(vals.length?[...vals].sort((a,b)=>a-b)[Math.floor(vals.length/2)]:null);const laneData=useMemo(()=>{
const maxM=Math.max(450,...rawPts.map(p=>p.mins));const rFn=p=>p.zeroMin?3.8:(3.6+Math.sqrt(p.mins/maxM)*4.4);const qAt=(arr,q)=>{if(!arr.length)return null;const i=(arr.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);return lo===hi?arr[lo]:arr[lo]+(arr[hi]-arr[lo])*(i-lo)};return lanes.map((ln,li)=>{
const cy=PT+laneH*(li+0.5);const items=rawPts.filter(p=>p.secKey===ln.k);const sqItems=items.filter(p=>!p.isMarket);const sqVals=sqItems.map(p=>p.xVal).sort((a,b)=>a-b);const hasIqr=sqVals.length>=4;const placed=computeDeterministicBeeswarm(items,sx,PL+6,W-PR-6,cy,rFn,laneH*0.42);return{...ln,li,cy,count:items.length,sqCount:sqVals.length,hasIqr,p25:qAt(sqVals,0.25),p50:qAt(sqVals,0.5),p75:qAt(sqVals,0.75),placed};});},[rawPts,minX,maxX]);if(rawPts.length<2){
return html`<${ChartCard} title="Beeswarm por Posição (Distribuição Intra-Setor)"
actions=${html`<div class="seg" style=${{padding:2}}><button class=${metric==='ger'?'on':''} onClick=${()=>setMetric('ger')}>Idx Geral</button><button class=${metric==='liga'?'on':''} onClick=${()=>setMetric('liga')}>Idx Liga</button>
<button class=${metric==='ovr'?'on':''} onClick=${()=>setMetric('ovr')}>OVR</button><button class=${metric==='sal'?'on':''} onClick=${()=>setMetric('sal')}>Salário</button></div>`}><div class="empty-state">Importe atletas com estatísticas/salário para visualizar a dispersão determinística por setor.</div></${ChartCard}>`;}
const xTicks=[0,0.25,0.5,0.75,1].map(t=>{
const v=minX+t*(maxX-minX);return{x:PL+t*(W-PL-PR),lbl:metric==='sal'?fmtMoneyCompact(v,cur):Math.round(v)};});return html`<${ChartCard}
title="Beeswarm por Posição (7 Faixas Setoriais)"
badge=${html`<span class="bdg bdg-sc">N=${rawPts.length} · IQR apenas N≥4</span>`}
exportMeta=${{title:'Beeswarm por Posição',sub:`Métrica: ${metric.toUpperCase()} · Faixas IQR exibidas apenas com N ≥ 4 no elenco`,badge:`N=${rawPts.length}`}}
actions=${html`
<div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><div class="seg" style=${{padding:2}}><button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='ger'?'on':''} onClick=${()=>setMetric('ger')}>Idx Geral</button>
<button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='liga'?'on':''} onClick=${()=>setMetric('liga')}>Idx Liga</button><button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='ovr'?'on':''} onClick=${()=>setMetric('ovr')}>OVR</button><button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='sal'?'on':''} onClick=${()=>setMetric('sal')}>Salário</button></div>${marketPool.length>0&&html`<button class=${'btn-sm '+(showMarket?'btn-primary':'btn-secondary')} onClick=${()=>setShowMarket(v=>!v)}>${showMarket?'✓ Mercado':'+ Mercado'}</button>`}
</div>
`}><div class="chart-svg-frame" onPointerLeave=${()=>{hlController.hover(null);chartTooltip.hide()}}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}>${refVal!=null&&html`<g><line x1=${sx(refVal)} y1=${PT} x2=${sx(refVal)} y2=${H-PB} stroke="rgba(255,230,0,0.48)" strokeDasharray="4 3"/><text x=${sx(refVal)} y=${PT-6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="rgba(255,230,0,0.88)">${metric==='sal'?'Mediana':`Ref ${Math.round(refVal)}`}</text></g>`}
${laneData.map(ln=>html`<g key=${ln.k}><rect x=${PL} y=${ln.cy-laneH*0.44} width=${W-PL-PR} height=${laneH*0.88} rx="6" fill=${ln.li%2===0?'rgba(255,255,255,0.025)':'rgba(255,255,255,0.01)'}/><text x=${PL-8} y=${ln.cy+3.5} textAnchor="end" fontSize="10.5" fontWeight="800" fill="#cbd5e1">${ln.l}</text>
${ln.hasIqr&&ln.p25!=null&&ln.p75!=null&&html`<g><rect x=${sx(ln.p25)} y=${ln.cy-8} width=${Math.max(3,sx(ln.p75)-sx(ln.p25))} height="16" rx="8" fill="rgba(96,165,250,0.16)" stroke="rgba(96,165,250,0.42)"/><line x1=${sx(ln.p50)} y1=${ln.cy-10} x2=${sx(ln.p50)} y2=${ln.cy+10} stroke="#f8fafc" strokeWidth="1.6"/></g>`}
${!ln.hasIqr&&ln.sqCount>0&&html`<text x=${W-PR-4} y=${ln.cy+3.5} textAnchor="end" fontSize="9" fill="#94a3b8">N=${ln.sqCount}</text>`}
${ln.placed.map(p=>{
const fill=p.isMarket?'rgba(96,165,250,0.28)':(p.det.idxGeral>=75?CHART_SEM.ok:p.det.idxGeral>=58?CHART_SEM.info:p.det.idxGeral>=48?CHART_SEM.warn:CHART_SEM.bad);return html`<circle key=${(p.isMarket?'bm-':'bs-')+p.key} data-hl-id=${p.key} cx=${p.cx.toFixed(1)} cy=${p.cy.toFixed(1)} r=${p.cr.toFixed(1)}
fill=${p.zeroMin?'transparent':fill} stroke=${p.isMarket?CHART_SEM.info:(p.zeroMin?CHART_SEM.nd:'#0a0d14')} strokeWidth="1.4"
strokeDasharray=${(p.isMarket||p.zeroMin)?'2 1.5':'none'} style=${{cursor:'pointer'}}
onPointerEnter=${e=>{
hlController.hover(p.key);chartTooltip.show(`bee-${p.key}`,{
title:p.r.n,sub:`${ln.l} · ${p.r.pos||''} · ${p.isMarket?'Mercado':'Meu Elenco'}`,
rows:[
{label:metric==='sal'?'Salário':metric.toUpperCase(),value:metric==='sal'?fmtMoneyCompact(p.xVal,cur):String(p.xVal),color:fill},
{label:'Idx Geral / OVR',value:`${p.det.idxGeral??'—'} / ${p.det.ovr??'—'}`},
{label:'Minutos',value:`${p.mins}'`}
],
note:!ln.hasIqr?`Faixa ${ln.l}: N=${ln.sqCount} (< 4, sem banda IQR)`:null
},e.clientX,e.clientY);}}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
onClick=${()=>onInspect(p.r)}/>`;})}
</g>`)}
${xTicks.map((tk,i)=>html`<g key=${i}><text x=${tk.x} y=${H-12} textAnchor="middle" fontSize="9.5" fill="#94a3b8">${tk.lbl}</text></g>`)}
</svg></div></${ChartCard}>`;}
function AgingCurveSVG({act,marketPool=[],scoresObj,cur,posFilter,onInspect}){
const[metric,setMetric]=useState('ret'); // 'ret' | 'sal' | 'eff'
const[showLeague,setShowLeague]=useState(false);const[sec,setSec]=useState('all');const pts=useMemo(()=>{
const list=[...(act||[]).map(r=>({r,isMarket:false})),...(showLeague?(marketPool||[]).map(r=>({r,isMarket:true})):[])];const baseSalList=(act||[]).map(r=>parseSal(r.sal)).filter(v=>v>0).sort((a,b)=>a-b);const medSal=baseSalList.length?baseSalList[Math.floor(baseSalList.length/2)]:1;return list.map(({r,isMarket})=>{
const age=+r.age;if(!(age>0)||!Number.isFinite(age))return null;const cat=posCat(r.pos)?.r||ptype(r.pos);if(posFilter!=='all'){
if(posFilter==='g'&&cat!=='g')return null;if(posFilter==='d'&&cat!=='zag'&&cat!=='lat'&&cat!=='d')return null;if(posFilter==='m'&&cat!=='vol'&&cat!=='mei'&&cat!=='m')return null;if(posFilter==='a'&&cat!=='pon'&&cat!=='ata'&&cat!=='a')return null;
}
if(sec!=='all'&&cat!==sec)return null;const det=getDet(scoresObj,r);if(!det||det.idxGeral==null)return null;const sal=parseSal(r.sal);if((metric==='sal'||metric==='eff')&&!(sal>0))return null;const eff=sal>0?Math.round((det.idxGeral/Math.max(0.2,sal/Math.max(1,medSal)))*10)/10:null;
return{r,det,age,sal,ret:det.idxGeral,eff,mins:parseMins(r.min),isMarket,key:String(r.id||r.n)};}).filter(Boolean);},[act,marketPool,showLeague,scoresObj,posFilter,sec,metric]);const aging=useMemo(()=>computeAgingBins(pts,metric),[pts,metric]);const sweetCnt=aging.classified.filter(p=>p.sweetSpot).length;const riskCnt=aging.classified.filter(p=>p.costRisk).length;if(pts.length<3){
return html`<${ChartCard} title="Curva Idade × Retorno (Ciclo de Carreira)"><div class="empty-state">Importe ao menos 3 atletas com idade, minutos e ${metric==='ret'?'métricas':'salário'} para gerar a Curva Idade × Retorno.</div></${ChartCard}>`;}
const W=680,H=296,PL=52,PR=26,PT=24,PB=38;const valOf=p=>metric==='sal'?p.sal:(metric==='eff'?p.eff:p.ret);const ys=aging.classified.map(valOf).filter(v=>Number.isFinite(v));const minY=metric==='ret'?Math.max(0,Math.min(...ys)-6):0;
const maxY=metric==='ret'?Math.min(100,Math.max(...ys)+6):Math.max(1,Math.max(...ys)*1.12);const binX=bi=>PL+((bi+0.5)/AGING_BINS.length)*(W-PL-PR);const sy=v=>H-PB-((v-minY)/Math.max(1e-6,maxY-minY))*(H-PT-PB);const segPolys=[],medLines=[];for(let i=0;i<aging.bins.length-1;i++){
const a=aging.bins[i],b=aging.bins[i+1];if(a.reliable&&b.reliable&&a.p50!=null&&b.p50!=null){
const x1=binX(i),x2=binX(i+1);segPolys.push(`${x1},${sy(a.p75)} ${x2},${sy(b.p75)} ${x2},${sy(b.p25)} ${x1},${sy(a.p25)}`);medLines.push({x1,y1:sy(a.p50),x2,y2:sy(b.p50)});}
}
return html`<${ChartCard}
title="Curva Idade × Retorno & Custo (6 Faixas Reais)"
badge=${html`<div style=${{display:'flex',gap:4,flexWrap:'wrap'}}><span class="bdg bdg-pilar">Sweet Spot: ${sweetCnt}</span><span class="bdg bdg-ctr">Risco Custo: ${riskCnt}</span></div>`}
exportMeta=${{title:'Curva Idade × Retorno',sub:`Métrica: ${metric==='ret'?'Retorno (Idx Geral)':metric==='sal'?'Salário':'Eficiência'} · Banda IQR conectada apenas entre faixas N ≥ 4`,badge:`N=${pts.length}`}}
actions=${html`
<div style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}><div class="seg" style=${{padding:2}}><button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='ret'?'on':''} onClick=${()=>setMetric('ret')}>Retorno</button>
<button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='sal'?'on':''} onClick=${()=>setMetric('sal')}>Salário</button><button style=${{padding:'4px 7px',fontSize:11}} class=${metric==='eff'?'on':''} onClick=${()=>setMetric('eff')}>Eficiência</button></div>${marketPool.length>0&&html`<button class=${'btn-sm '+(showLeague?'btn-primary':'btn-secondary')} onClick=${()=>setShowLeague(v=>!v)}>${showLeague?'✓ + Liga':'+ Liga'}</button>`}
</div>
`}><div style=${{display:'flex',gap:4,flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}><div style=${{display:'flex',gap:4,flexWrap:'wrap'}}>
${[['all','Todos'],['g','GOL'],['zag','ZAG'],['lat','LAT'],['vol','VOL'],['mei','MEI'],['pon','PON'],['ata','ATA']].map(([k,l])=>html`<button key=${k} class=${'dna-sec-chip'+(sec===k?' on':'')} style=${{padding:'2px 8px',fontSize:10.5}} onClick=${()=>setSec(k)}>${l}</button>`)}
</div><span style=${{fontSize:10.5,color:'var(--tx2)'}}>Faixas com N&lt;4 exibem pontos brutos (sem interpolação)</span></div><div class="chart-svg-frame" onPointerLeave=${()=>{hlController.hover(null);chartTooltip.hide()}}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}>${[0.25,0.5,0.75].map(t=>{
const y=PT+t*(H-PT-PB),v=maxY-t*(maxY-minY);return html`<g key=${t}><line x1=${PL} y1=${y} x2=${W-PR} y2=${y} stroke="rgba(255,255,255,0.06)"/><text x=${PL-6} y=${y+4} textAnchor="end" fontSize="9.5" fill="#94a3b8">${metric==='sal'?fmtMoneyCompact(v,cur):Math.round(v)}</text></g>`;
})}
${segPolys.map((ptsStr,i)=>html`<polygon key=${'band-'+i} points=${ptsStr} fill="rgba(96,165,250,0.16)"/>`)}
${medLines.map((ln,i)=>html`<line key=${'med-'+i} x1=${ln.x1} y1=${ln.y1} x2=${ln.x2} y2=${ln.y2} stroke=${CHART_SEM.info} strokeWidth="2.4" strokeLinecap="round"/>`)}
${aging.bins.map((b,bi)=>{
const cx=binX(bi);const colW=(W-PL-PR)/aging.bins.length;return html`<g key=${b.k}><rect x=${PL+bi*colW+4} y=${PT} width=${colW-8} height=${H-PT-PB} rx="6" fill="rgba(255,255,255,0.015)"/><text x=${cx} y=${H-18} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#cbd5e1">${b.l}</text>
<text x=${cx} y=${H-6} textAnchor="middle" fontSize="9" fill=${b.reliable?'#94a3b8':'#fbbf24'}>N=${b.n}${b.reliable?'':' (raw)'}</text>${b.reliable&&b.p50!=null&&html`<circle cx=${cx} cy=${sy(b.p50)} r="4" fill="#fff" stroke=${CHART_SEM.info} strokeWidth="2"/>`}
</g>`;})}
${aging.classified.map((p,idx)=>{
const b=aging.bins.find(x=>p.age>=x.min&&p.age<=x.max);if(!b)return null;const sameBin=aging.classified.filter(q=>q.age>=b.min&&q.age<=b.max);const posInBin=sameBin.indexOf(p);const spread=(sameBin.length>1?((posInBin/(sameBin.length-1))-0.5)*26:0);
const cx=binX(b.bi)+spread,cy=sy(valOf(p));const fill=p.isMarket?'rgba(96,165,250,0.28)':p.sweetSpot?CHART_SEM.ok:p.costRisk?CHART_SEM.bad:CHART_SEM.info;return html`<circle key=${(p.isMarket?'am-':'as-')+p.key+'-'+idx} data-hl-id=${p.key} cx=${cx.toFixed(1)} cy=${cy.toFixed(1)} r=${(p.sweetSpot||p.costRisk)?5.5:4.2}
fill=${fill} stroke=${p.sweetSpot?'#a7f3d0':p.costRisk?'#fecdd3':'#0a0d14'} strokeWidth="1.4" style=${{cursor:'pointer'}}
onPointerEnter=${e=>{
hlController.hover(p.key);chartTooltip.show(`age-${p.key}`,{
title:p.r.n,sub:`${p.age} anos · ${p.r.pos||''} · ${p.isMarket?'Liga':'Meu Elenco'}`,
badge:p.sweetSpot?'Sweet Spot':p.costRisk?'Risco Custo':null,
rows:[
{label:'Idx Geral',value:String(p.ret),color:fill},
{label:'Salário',value:p.sal>0?fmtMoneyCompact(p.sal,cur):'—'},
{label:'Minutos',value:`${p.mins}'`}
]
},e.clientX,e.clientY);}}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}
onClick=${()=>onInspect(p.r)}/>`;})}
</svg></div></${ChartCard}>`;}
function PerformanceChartsHub({act,marketPool=[],scoresObj,cur,posFilter,ageFilter,chartPalette,onInspect,vizMode='pareto',setVizMode}){
return html`<div style=${{display:'flex',flexDirection:'column',gap:14}}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap'}}><div class="seg" role="tablist" aria-label="Visualizações de Desempenho">
<button role="tab" aria-selected=${vizMode==='pareto'} class=${vizMode==='pareto'?'on':''} onClick=${()=>setVizMode('pareto')}>Fronteira Pareto 2.0</button><button role="tab" aria-selected=${vizMode==='beeswarm'} class=${vizMode==='beeswarm'?'on':''} onClick=${()=>setVizMode('beeswarm')}>Beeswarm Posicional</button>
<button role="tab" aria-selected=${vizMode==='aging'} class=${vizMode==='aging'?'on':''} onClick=${()=>setVizMode('aging')}>Curva Idade × Retorno</button></div><span style=${{fontSize:11,color:'var(--tx2)'}}>Passe o mouse para cross-highlight · clique abre Carta FIFA</span></div>${vizMode==='pareto'&&html`<${ParetoChart} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} cur=${cur} posFilter=${posFilter} ageFilter=${ageFilter} chartPalette=${chartPalette} onInspect=${onInspect}/>`}
${vizMode==='beeswarm'&&html`<${BeeswarmPositionSVG} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} cur=${cur} posFilter=${posFilter} ageFilter=${ageFilter} onInspect=${onInspect}/>`}
${vizMode==='aging'&&html`<${AgingCurveSVG} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} cur=${cur} posFilter=${posFilter} onInspect=${onInspect}/>`}
</div>`;}
function MethodologyDrawer({open=true,d,u,scoresObj,onClose}){
const{mounted,closing}=usePresence(open,300);const act=getSquadPool(d.imp,d.myClub,d.impMode,d.club);const market=getMarketPool(d.imp,d.myClub,d.impMode,d.club);const resolvedClub=resolveMyClub(d.imp,d.myClub,d.club,d.impMode);const multiClub=isMultiClubLeague(d.imp,d.impMode);const mRef=scoresObj?.mRef||390;const meta=scoresObj?.metaV6||null;const sampleEntry=useMemo(()=>{
for(const r of act){
const det=getDet(scoresObj,r);if(det&&det.mins>=mRef)return{r,det};}
const first=act.find(r=>!!getDet(scoresObj,r));return first?{r:first,det:getDet(scoresObj,first)}:null;},[act,scoresObj,mRef]);useEffect(()=>{
if(!open)return;const onKey=e=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[open,onClose]);if(!mounted)return null;
return html`<div class=${'drawer-bg'+(closing?' is-closing':'')} onClick=${onClose}><div class=${'drawer liquid-glass lg-refractive'+(closing?' is-closing':'')} role="dialog" aria-label="Motor Estatístico v6.0" onClick=${e=>e.stopPropagation()}>
<div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'1px solid var(--ln)',paddingBottom:12}}><div><h3 style=${{margin:0,fontSize:18,color:'#ffe600',display:'flex',alignItems:'center',gap:8}}><${Icon} name="compass" sz=${17}/> Motor Estatístico v6.0 (3 Camadas)</h3><div style=${{fontSize:12,color:'var(--tx2)',marginTop:2}}>SERIE_A_REF (N=337), Suavização Bayesiana, Beta-Binomial e Âncoras FIFA</div></div><button onClick=${onClose} style=${{fontSize:16,padding:'4px 10px'}}>×</button></div>
<div style=${{background:'#0d120d',padding:12,borderRadius:8,border:'1px solid var(--ln)',display:'flex',flexDirection:'column',gap:10}}><div><div style=${{fontSize:11.5,fontWeight:700,marginBottom:6}}>Método de Agregação (Idx Liga / Idx Pos):</div>
<div class="seg"><button class=${(d.idxMethod||'weighted')==='weighted'?'on':''} onClick=${()=>u(x=>{x.idxMethod='weighted'})}>Ponderado Setorial</button><button class=${d.idxMethod==='topsis'?'on':''} onClick=${()=>u(x=>{x.idxMethod='topsis'})}>TOPSIS</button>
<button class=${d.idxMethod==='euclidean'?'on':''} onClick=${()=>u(x=>{x.idxMethod='euclidean'})}>Dist. Euclidiana</button></div></div><div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,borderTop:'1px solid #232b23',paddingTop:8}}><div style=${{fontSize:11.5}}><b>Referência Bayesiana (M_ref):</b><div style=${{fontSize:10.5,color:'var(--tx2)'}}>Minutos necessários para 50% de peso estatístico (padrão: 390')</div></div><input type="number" min="45" step="45" style=${{width:76,background:'#151c15',border:'1px solid var(--ln)',borderRadius:4,textAlign:'center',fontWeight:700}} value=${mRef} onChange=${e=>u(x=>{x.mRef=Math.max(45,num(e.target.value))})}/></div></div>
${meta&&html`<div style=${{background:'#0d1418',border:'1px solid #3b82f666',borderRadius:8,padding:12,fontSize:11.5}}><div style=${{fontWeight:800,color:'#93c5fd',marginBottom:6,display:'flex',alignItems:'center',gap:6}}><${Icon} name="chart" sz=${14}/> Diagnóstico ao Vivo (metaV6)</div><div style=${{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px 12px'}} class="tnum"><div>Modo: <b>${multiClub?'Liga/Mercado':'Clube + Emp.'}</b></div><div>Clube ativo: <b style=${{color:'#ffe600'}}>${resolvedClub||'—'}</b></div><div>Pool: <b>Elenco ${act.length} · Mercado ${market.length}</b></div><div>Sigma: <b>${meta.sigmaSourceSummary?.mode||'—'}</b> (${meta.sigmaSourceSummary?.empirical||0} emp / ${meta.sigmaSourceSummary?.fallback||0} ref)</div>
<div>Flags HTML: <b>${['hasProg','hasBlq','hasGkAdv'].map(f=>`${f}:${meta.datasetFlags?.[f]?'Sim':'—'}`).join(' · ')}</b></div><div>Início temporada: <b>${meta.isEarlySeason?'Sim':'Não'}</b> (bench ${meta.minBenchSquad}'/${meta.minBenchLeague}')</div><div>Fallback GOL: <b>${meta.gkFallbackCount||0}</b> atleta(s)</div><div>Cobertura média: <b>${Math.round((meta.avgCoverage||0)*100)}%</b></div><div>Parâmetros: <b>M_ref ${meta.mRef}' · minMins ${meta.minMins}'</b></div><div>Método: <b>${meta.idxMethod}</b> · Âncora OVR <b>${meta.ovrAnchor}</b></div></div></div>`}
<div><h4 style=${{margin:'0 0 6px',fontSize:14,color:'#4ade80'}}>Camada 1 · Idx Liga & Idx Pos (0–100)</h4>
<p style=${{margin:'0 0 8px',color:'var(--tx2)',lineHeight:1.5}}>Classificação posicional híbrida (<b>posCat</b>) separando 7 setores (<b>GOL, ZAG, LAT, VOL, MEI, PON, ATA</b>). Em <b>Idx Liga</b>, o atleta é comparado à referência fixa <code>SERIE_A_REF (N=337)</code> com <code>σ</code> empírico da liga quando <code>N_setor ≥ 15</code> (senão <code>estimated-fallback</code>). Em <b>Idx Pos</b> (intra-clube), setores com <code>N ${'<'} 2</code> elegíveis assumem <b>100% Idx Liga</b> e <code>N = 2</code> usa piso anti-explosão <code>sd_eff ≥ 0.50·σ_liga</code>. <b>TOPSIS</b> e <b>Euclidiana</b> operam com âncoras fixas <code>±2.0·w_norm</code>.</p><div class="formula-box">Z_clamp = clamp((x - μ_ref) / σ_eff, -2.0, +2.0)
Pilar_Base = 50 + 22 · Z_clamp
C_min = Minutos / (Minutos + ${mRef})
Idx = 48 + C_min · (Idx_Bruto - 48)</div></div><div><h4 style=${{margin:'0 0 6px',fontSize:14,color:'#93c5fd'}}>Camada 2 · Idx Geral (0–100) — Ranking Transversal</h4>
<p style=${{margin:'0 0 8px',color:'var(--tx2)',lineHeight:1.5}}>Integra desempenho contra a liga, disputa interna no clube, nota média FM (escala <code>/0.65</code>) e volume de minutagem adaptativo ao estágio da temporada (com renormalização automática se algum componente faltar):</p><div class="formula-box">Idx_Geral = 0.45·Idx_Liga + 0.25·Idx_Pos + 0.20·Score_Nota + 0.10·Score_Min
Score_Nota = clamp(50 + ((Nota - μ_nota_setor) / 0.65) · 45, 0, 100)</div><div style=${{display:'flex',flexWrap:'wrap',gap:6,marginTop:8}}><span class="bdg bdg-pilar">Pilar (75–100)</span><span class="bdg bdg-tit">Titular / Rotação (58–74)</span><span class="bdg bdg-obs">Observação (48–57)</span><span class="bdg bdg-neg">Negociável (${'<'}48)</span></div></div><div><h4 style=${{margin:'0 0 6px',fontSize:14,color:'#ffe600'}}>Camada 3 · OVR FIFA (45–99) — Régua Externa</h4>
<p style=${{margin:'0 0 8px',color:'var(--tx2)',lineHeight:1.5}}>Calculado sobre <b>6 eixos hexagonais</b> por setor, incluindo os eixos compostos <b>CON</b> (conservação/progressão) e <b>DRI & MOB</b>, taxas suavizadas via <b>Beta-Binomial (k = 5)</b> e fallback dinâmico para <b>GOL</b> quando faltam métricas avançadas. Confiabilidade <code>cOvr</code> com base <code>0.25 / 0.55</code>, âncora média Série A em <b>73</b> e compressão suave <b>86 / 0.85</b> acima do patamar de elite.</p>
<table class="mv-tbl"><thead><tr><th>Patamar de Referência</th><th class="c">Faixa OVR</th><th>Perfil Competitivo</th></tr></thead><tbody><tr><td><b>Elite Mundial</b></td><td class="c tnum" style=${{color:'#38bdf8',fontWeight:800}}>93 – 96</td><td style=${{fontSize:11.5}}>Top 1% global (compressão 86/0.85)</td></tr><tr><td><b>Destaque Série A</b></td><td class="c tnum" style=${{color:'#ffe600',fontWeight:800}}>77 – 84</td><td style=${{fontSize:11.5}}>Titular de topo no Brasileirão / Seleção</td></tr>
<tr><td><b>Média Série A</b></td><td class="c tnum" style=${{color:'#4ade80',fontWeight:800}}>~73</td><td style=${{fontSize:11.5}}>Polígono pontilhado de referência no Radar</td></tr></tbody></table></div><div><h4 style=${{margin:'0 0 6px',fontSize:14,color:'#93c5fd'}}>Auditoria ao Vivo de Atleta do Elenco</h4>
${sampleEntry?html`<div style=${{background:'#0e1610',border:'1px solid #4ade8066',borderRadius:8,padding:12}}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8,gap:8}}><div><b style=${{fontSize:13.5,color:'#ffe600'}}>${sampleEntry.r.n}</b>
<div style=${{fontSize:11,color:'var(--tx2)'}}>${sampleEntry.det.sec} · ${sampleEntry.det.mins}' (C_min = ${Math.round(sampleEntry.det.cMin*100)}%) · ${idxPosSourceLabel(sampleEntry.det.idxPosSource)}</div></div><div style=${{display:'flex',gap:5,alignItems:'center',flexWrap:'wrap'}}>
<span class="bdg bdg-sc-hi">OVR ${sampleEntry.det.ovr}</span><span class="bdg bdg-ln">Liga ${sampleEntry.det.idxLiga??'—'}</span><span class="bdg bdg-sc">Pos ${sampleEntry.det.idxPos??'—'}</span><span class=${sampleEntry.det.mgmt.cls}>Ger ${sampleEntry.det.idxGeral??'—'}</span></div></div><table class="mv-tbl"><thead><tr><th>Pilar Setorial</th><th class="c">Peso</th><th class="c">Valor/90</th><th class="c">Z-Base</th></tr></thead><tbody>${sampleEntry.det.pillars.map((p,idx)=>{
const val=sampleEntry.det.vals[p.k],zs=sampleEntry.det.zScores[idx];return html`<tr key=${p.k}><td style=${{fontSize:11.5}}>${p.l}</td><td class="c tnum">${Math.round(p.w*100)}%</td><td class="c tnum">${val!==null&&val!==undefined&&Number.isFinite(val)?f2(val):'—'}</td><td class="c tnum" style=${{color:zs!==null&&zs!==undefined?'#4ade80':'#6b7280',fontWeight:700}}>${zs!==null&&zs!==undefined&&Number.isFinite(zs)?Math.round(zs):'—'}</td></tr>`;})}
</tbody></table></div>`:html`<div class="empty-state" style=${{padding:12}}>Importe o HTML do elenco do FM 2024 para visualizar a auditoria completa de um atleta real do seu save.</div>`}
</div></div></div>`;}
function PlayerModal({p,det,d,u,pctMaps,chartPalette,scoresObj=null,hubData=null,goTab=null,onClose}){
const{mounted,closing}=usePresence(!!p,300);const[pctScope,setPctScope]=useState('league');const[bipolarMode,setBipolarMode]=useState('balance');const[mobChartTab,setMobChartTab]=useState('teia');const lastRef=React.useRef({p:null,det:null});if(p)lastRef.current={p,det};const curP=p||lastRef.current.p,curDet=p?det:lastRef.current.det;const cardRef=React.useRef(null),tiltRafRef=React.useRef(0);useEffect(()=>{
if(!p)return;const onKey=e=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[p,onClose]);useEffect(()=>()=>{if(tiltRafRef.current)cancelAnimationFrame(tiltRafRef.current)},[]);if(!mounted||!curP)return null;const onCardMove=e=>{
const el=cardRef.current;if(!el)return;if(window.matchMedia&&(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!window.matchMedia('(hover: hover)').matches))return;const cx=e.clientX,cy=e.clientY;if(tiltRafRef.current)cancelAnimationFrame(tiltRafRef.current);tiltRafRef.current=requestAnimationFrame(()=>{
tiltRafRef.current=0;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const px=Math.max(0,Math.min(1,(cx-r.left)/r.width));const py=Math.max(0,Math.min(1,(cy-r.top)/r.height));el.classList.add('is-tilting');el.style.setProperty('--rx',((0.5-py)*6).toFixed(2)+'deg');el.style.setProperty('--ry',((px-0.5)*6).toFixed(2)+'deg');el.style.setProperty('--gx',(px*100).toFixed(1)+'%');el.style.setProperty('--gy',(py*100).toFixed(1)+'%');el.style.setProperty('--go','1');});};const onCardLeave=()=>{
if(tiltRafRef.current){cancelAnimationFrame(tiltRafRef.current);tiltRafRef.current=0}
const el=cardRef.current;if(!el)return;el.classList.remove('is-tilting');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.style.setProperty('--go','0');};const mins=parseMins(curP.min),p90=v=>mins>0?f2((v||0)*90/mins):'—';const mRef=d?.mRef??390;const gls=dnum(DG(curP,DRES.g)),ast=dnum(DG(curP,DRES.a)),xg=dnum(DG(curP,DRES.xg)),xa=dnum(DG(curP,DRES.xa));const pd=dnum(DG(curP,DRES.pch)),ocg=dnum(DG(curP,DRES.ocg)),prog=dnum(DG(curP,DRES.prog));
const tk=dnum(DG(curP,DRES.tk)),crt=dnum(DG(curP,DRES.crt)),prc=dnum(DG(curP,DRES.prc));const alreadyInBuy=isInBuy(d?.buy,curP);const isMarket=!!curDet?.isMarket;const covPct=curDet?.cov?Math.round(((curDet.cov.axisAvgRatio!==undefined?curDet.cov.axisAvgRatio:curDet.cov.ratio)||0)*100):null;const sendToBuy=()=>u(x=>{
addPlayerToBuy(curP,curDet,x);});const sendToSell=()=>u(x=>{
if(!x.sell.some(r=>r.n.trim()&&samePlayerRef(r,curP))){
const empty=x.sell.findIndex(r=>!r.n.trim());const rowObj={n:curP.n,id:curP.id||'',s:parseSal(curP.sal)||'',v:curP.valMid||'',sim:true,reason:'Análise Individual'};if(empty>=0)x.sell[empty]=rowObj;else x.sell.push(rowObj);
}
onClose();});const sendToLoan=()=>u(x=>{
if(!x.loan.some(r=>r.n.trim()&&samePlayerRef(r,curP))){
const empty=x.loan.findIndex(r=>!r.n.trim());const rowObj={n:curP.n,id:curP.id||'',s:parseSal(curP.sal)||'',u:0,m:'12',sim:true,pctSal:100};if(empty>=0)x.loan[empty]=rowObj;else x.loan.push(rowObj);}
onClose();});const hexPillars=curDet?.hexPillars||[];const strongPillars=hexPillars.filter(ax=>ax.val!==null&&ax.val!==undefined&&ax.val>=77).sort((a,b)=>b.val-a.val);const weakPillars=hexPillars.filter(ax=>ax.val!==null&&ax.val!==undefined&&ax.val<66).sort((a,b)=>a.val-b.val);
return html`<div class=${'modal-bg'+(closing?' is-closing':'')} onClick=${onClose}><div class=${'modal liquid-glass lg-refractive'+(closing?' is-closing':'')} style=${{maxWidth:690}} role="dialog" aria-label=${curP.n} onClick=${e=>e.stopPropagation()}>
<div class="fifa-card-wrap"><div ref=${cardRef} class="fifa-card fifa-card-3d" onPointerMove=${onCardMove} onPointerLeave=${onCardLeave}><div style=${{display:'flex',gap:14,alignItems:'center'}}>${curDet&&html`<div class=${getOvrClass(curDet.ovr)} style=${{minWidth:64}}>
<div class="tnum" style=${{fontSize:26,fontWeight:900,lineHeight:1}}>${curDet.ovr}</div><div style=${{fontSize:10,fontWeight:800,letterSpacing:'.5px',marginTop:2}}>${curDet.secShort}</div><div style=${{fontSize:8.5,fontWeight:700,opacity:.8,marginTop:1}}>OVR</div></div>`}
<div style=${{width:62,height:62,flex:'none'}}><${Face} id=${curP.id} name=${curP.n} ng=${curP.ng} syn=${curP.syn} sz=${62}/></div><div style=${{flex:1,minWidth:0}}><div style=${{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}><span class="fdisp" style=${{fontSize:18,fontWeight:800,color:'#ffe600',letterSpacing:'-.2px'}}>${curP.n}</span>${curP.num&&html`<span class="bdg" style=${{background:'#ffffff18',color:'#fff'}}>#${curP.num}</span>`}
${isMarket&&html`<span class="bdg bdg-ln">Mercado</span>`}
${curDet?.idxPosSource==='league-fallback-n1'&&html`<span class="bdg bdg-wrn">N=1 → Liga</span>`}
${curDet&&html`<span class=${curDet.mgmt.cls} title=${curDet.mgmt.desc}>${curDet.mgmt.label}</span>`}
</div><div style=${{fontSize:12,color:'#d1d5db',marginTop:3}}>${curP.club?curP.club+' · ':''}${curP.pos||'—'} · ${curP.age?curP.age+' anos':''} · ${curP.nat||'—'} · ID: ${curP.id}${(curP.syn||isSynId(curP.id))?' (sintético)':''}</div>
<div style=${{fontSize:11.5,color:'var(--tx2)',marginTop:2}}>Contrato: <b style=${{color:'#fff'}}>${curP.exp||'—'}</b> · Salário: <b style=${{color:'#4ade80'}}>${curP.sal||'—'}</b> · Valor: <b style=${{color:'#ffe600'}}>${curP.valStr||'—'}</b></div></div><button onClick=${onClose} style=${{fontSize:16,alignSelf:'flex-start',padding:'3px 9px'}}>×</button></div>
${curDet&&html`<div style=${{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,marginTop:12,paddingTop:10,borderTop:'1px solid #ffffff1a'}}><div style=${{background:'#0b0f0b99',borderRadius:6,padding:'6px 9px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
<div><div style=${{fontSize:9.5,color:'var(--tx2)',fontWeight:700}}>IDX LIGA</div><div style=${{fontSize:9.5,color:'#9ca3af'}}>Régua Série A</div></div><div class="tnum" style=${{fontSize:19,fontWeight:900,color:'#93c5fd'}}>${curDet.idxLiga??'—'}</div></div><div style=${{background:'#0b0f0b99',borderRadius:6,padding:'6px 9px',display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><div style=${{fontSize:9.5,color:'var(--tx2)',fontWeight:700}}>IDX POS (${curDet.secShort})</div><div style=${{fontSize:9.5,color:'#9ca3af'}}>${idxPosSourceLabel(curDet.idxPosSource)} · ${Math.round(curDet.cMin*100)}%</div></div>
<div class="tnum" style=${{fontSize:19,fontWeight:900,color:'#4ade80'}}>${curDet.idxPos??'—'}</div></div><div style=${{background:'#0b0f0b99',borderRadius:6,padding:'6px 9px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
<div><div style=${{fontSize:9.5,color:'var(--tx2)',fontWeight:700}}>IDX GERAL</div><div style=${{fontSize:9.5,color:'#9ca3af'}}>45% Liga · 25% Pos · 20% Nota · 10% Min</div></div><div class="tnum" style=${{fontSize:19,fontWeight:900,color:'#60a5fa'}}>${curDet.idxGeral??'—'}</div></div><div style=${{background:'#0b0f0b99',borderRadius:6,padding:'6px 9px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
<div><div style=${{fontSize:9.5,color:'var(--tx2)',fontWeight:700}}>OVR EXTERNO</div><div style=${{fontSize:9.5,color:'#9ca3af'}}>${covPct!=null?`Cob. ${covPct}%`:'Série A: 77–84'}</div></div><div class="tnum" style=${{fontSize:19,fontWeight:900,color:'#ffe600'}}>${curDet.ovr??'—'}</div></div></div>`}
</div></div>${curDet&&hexPillars.length===6&&(()=>{
const pctEntry=pctMaps?.[pctScope]?.byPlayerKey?.get(getDetUniqueKey(curP,curDet))||null;return html`
<div class="seg modal-chart-tabs" role="tablist" aria-label="Gráficos do atleta"><button role="tab" aria-selected=${mobChartTab==='teia'} class=${mobChartTab==='teia'?'on':''} onClick=${()=>setMobChartTab('teia')}>Teia</button>
<button role="tab" aria-selected=${mobChartTab==='pizza'} class=${mobChartTab==='pizza'?'on':''} onClick=${()=>setMobChartTab('pizza')}>Percentis</button><button role="tab" aria-selected=${mobChartTab==='dna'} class=${mobChartTab==='dna'?'on':''} onClick=${()=>setMobChartTab('dna')}>DNA</button></div><div class="modal-charts-grid"><${ChartCard} cls=${'modal-chart-pane'+(mobChartTab!=='teia'?' is-hidden-sm':'')}
title="Teia Hexagonal v2" badge=${html`<span class="bdg bdg-sc">OVR ${curDet.ovr??'—'}</span>`}
exportMeta=${{title:`${curP.n} · Teia Hexagonal`,sub:`${curP.club||d?.club||''} · ${curP.pos||curDet.secShort}`,badge:`OVR ${curDet.ovr??'—'}`}}><${RadarHexSVG} mode="solo" pillars=${hexPillars} labelA=${shortN(curP.n)} refVal=${73} size=${244} seriesAColor=${chartPalette?.c1Data||CHART_SEM.ok}/>
<div style=${{display:'flex',justifyContent:'center',gap:12,fontSize:10.5,color:'var(--tx2)'}}><span style=${{color:chartPalette?.c1Data||CHART_SEM.ok,fontWeight:700}}>■ ${shortN(curP.n)}</span><span style=${{color:'rgba(255,230,0,0.85)'}}>┄ Série A (73)</span></div></${ChartCard}><${ChartCard} cls=${'modal-chart-pane'+(mobChartTab!=='pizza'?' is-hidden-sm':'')}
title=${`Pizza de Percentis (${curDet.secShort})`}
exportMeta=${{title:`${curP.n} · Percentis (${curDet.secShort})`,sub:`Escopo: ${pctScope==='league'?'Liga':'Elenco'}`,badge:`Idx ${curDet.idxGeral??'—'}`}}><${PercentilePizzaSVG} det=${curDet} pctEntry=${pctEntry} scope=${pctScope} onScopeChange=${setPctScope} size=${258}/></${ChartCard}></div><${ChartCard} cls=${'modal-chart-pane'+(mobChartTab!=='dna'?' is-hidden-sm':'')} style=${{marginTop:12}}
title="Espectro Bipolar de DNA"
actions=${html`<div class="seg" style=${{padding:2}}><button style=${{padding:'3px 8px',fontSize:10.5}} class=${bipolarMode==='balance'?'on':''} onClick=${()=>setBipolarMode('balance')}>Equilíbrio Interno</button><button style=${{padding:'3px 8px',fontSize:10.5}} class=${bipolarMode==='serieA'?'on':''} onClick=${()=>setBipolarMode('serieA')}>vs. Série A (73)</button></div>`}><${BipolarSpectrumSVG} det=${curDet} mode=${bipolarMode} nameA=${shortN(curP.n)}/></${ChartCard}>
`;})()}
${curDet&&html`<div style=${{display:'flex',flexDirection:'column',gap:6,marginTop:10}}>
${curDet.gkFallback&&curDet.gkNote&&html`<div style=${{background:'#1e3a8a33',border:'1px solid #60a5fa66',color:'#dbeafe',borderRadius:6,padding:'6px 10px',fontSize:11.5,display:'flex',alignItems:'center',gap:6}}><${Icon} name="info" sz=${13}/> <span><b>Fallback Goleiro Ativo:</b> ${curDet.gkNote}</span></div>`}
${covPct!=null&&covPct<100&&html`<div style=${{background:'#161e26',border:'1px solid #374151',color:'#d1d5db',borderRadius:6,padding:'6px 10px',fontSize:11.5,display:'flex',alignItems:'center',gap:6}}><${Icon} name="info" sz=${13}/> <span><b>Cobertura estatística: ${covPct}%</b> (${curDet.cov?.status==='low-coverage'?'baixa cobertura':'parcial'}) — pesos renormalizados apenas sobre métricas presentes no HTML.</span></div>`}
${curDet.lowMin&&html`<div style=${{background:'#451a03',border:'1px solid #d9770688',color:'#fde68a',borderRadius:6,padding:'6px 10px',fontSize:11.5,display:'flex',alignItems:'center',gap:6}}>
<${Icon} name="alert" sz=${13}/> <span><b>Aviso de Amostra Curta (${`${mins}' < ${mRef}'`}):</b> Confiabilidade bayesiana em <b>${Math.round(curDet.cMin*100)}%</b>. O Idx foi suavizado em direção à linha neutra (48) para evitar distorções de poucos jogos.</span></div>`}
<div style=${{background:'#101812',border:'1px solid #263528',borderRadius:6,padding:'7px 10px',fontSize:11.5,display:'flex',flexDirection:'column',gap:4}}>
<div style=${{display:'flex',alignItems:'center',gap:6}}><${Icon} name="star" sz=${12}/><b style=${{color:'#4ade80'}}>Pontos Fortes:</b> <span>${strongPillars.length?strongPillars.map(s=>`${s.l} (${s.val})`).join(', '):'Perfil equilibrado sem picos extremos acima de 77.'}</span></div>
<div style=${{display:'flex',alignItems:'center',gap:6}}><${Icon} name="alert" sz=${12}/><b style=${{color:'#fbbf24'}}>Pontos de Atenção:</b> <span>${weakPillars.length?weakPillars.map(s=>`${s.l} (${s.val})`).join(', '):'Nenhuma lacuna crítica abaixo de 66.'}</span></div></div></div>`}
<div style=${{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,marginTop:10}}><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>JOGOS / MIN</div><div class="tnum" style=${{fontWeight:800}}>${curP.gms||'—'} (${mins}')</div></div><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>NOTA MÉDIA</div><div class="tnum" style=${{fontWeight:800,color:'#ffe600'}}>${curP.med||'—'}</div></div><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>GOLS / xG</div><div class="tnum" style=${{fontWeight:800}}>${gls??'—'} / ${xg!=null?f2(xg):'—'}</div></div><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>ASSIST / xA</div><div class="tnum" style=${{fontWeight:800}}>${ast??'—'} / ${xa!=null?f2(xa):'—'}</div></div><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>PASSES PROG /90</div><div class="tnum" style=${{fontWeight:800}}>${prog!=null?p90(prog):'—'}</div></div>
<div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>PD + OCG /90</div><div class="tnum" style=${{fontWeight:800}}>${(pd!=null||ocg!=null)?p90((pd||0)+(ocg||0)):'—'}</div></div>
<div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>DES + INT /90</div><div class="tnum" style=${{fontWeight:800}}>${(tk!=null||crt!=null)?p90((tk||0)+(crt||0)):'—'}</div></div><div style=${{background:'#0d120d',padding:8,borderRadius:6,border:'1px solid #2c332c'}}><div style=${{fontSize:10,opacity:.75}}>PRESSÕES /90</div><div class="tnum" style=${{fontWeight:800}}>${prc!=null?p90(prc):'—'}</div></div></div>${typeof PlayerCrossEnginePanel==='function'&&html`<${PlayerCrossEnginePanel} player=${curP} det=${curDet} d=${d} u=${u} scoresObj=${scoresObj} hubData=${hubData} onGoTab=${goTab?((t,s)=>{onClose();goTab(t,s);}):null} compact=${true}/>`}<div style=${{display:'flex',gap:6,justifyContent:'space-between',alignItems:'center',marginTop:14,flexWrap:'wrap'}}><div style=${{display:'flex',gap:6,flexWrap:'wrap'}}>
<button disabled=${alreadyInBuy} onClick=${sendToBuy} title="Adiciona a Compras Planejadas sem inventar valor de taxa de transferência" style=${{background:alreadyInBuy?'#166534':'#15803d',borderColor:'#4ade80',color:'#fff',fontWeight:700,fontSize:11.5,padding:'6px 10px',opacity:alreadyInBuy?0.85:1,cursor:alreadyInBuy?'default':'pointer',display:'inline-flex',alignItems:'center',gap:5}}>${alreadyInBuy?html`<${Icon} name="check" sz=${13}/> Já em Compras Planejadas`:'+ Compras Planejadas'}</button>
${!isMarket&&html`<button onClick=${sendToLoan} style=${{background:'#1e3a8a',borderColor:'#3b82f6',color:'#dbeafe',fontWeight:700,fontSize:11.5,padding:'6px 10px',display:'inline-flex',alignItems:'center',gap:5}}><${Icon} name="refresh" sz=${13}/> Enviar para Empréstimos</button>`}
${!isMarket&&html`<button onClick=${sendToSell} style=${{background:'#b45309',borderColor:'#f59e0b',color:'#fff',fontWeight:700,fontSize:11.5,padding:'6px 10px',display:'inline-flex',alignItems:'center',gap:5}}><${Icon} name="salarios" sz=${13}/> Enviar para Vendas/Dispensas</button>`}
</div><button style=${{fontSize:11.5,padding:'6px 12px'}} onClick=${onClose}>Fechar</button></div></div></div>`;}
