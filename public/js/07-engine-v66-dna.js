/* --- RODADA 7: PURE DEPTH, OVERFLOW & TACTICAL DNA ENGINES (v6.6) --- */
const rowTargetSector=pos=>{
 const k=nz(pos);
 if(!k)return'mei';
 if(/goleir|\bgr\b|\bgk\b|\bgol\b/.test(k))return'g';
 if(/zagueir|\bzag\b|\bdc\b/.test(k))return'zag';
 if(/lateral|ala|\blat\b|\bdd\b|\bde\b|\bld\b|\ble\b|\bda\b/.test(k))return'lat';
 if(/volant|\bvol\b|\bmd\b|\bdm\b/.test(k))return'vol';
 if(/ponta|extrem|\bpon\b|\bmad\b|\bmae\b|\bmod\b|\bmoe\b|\baml\b|\bamr\b/.test(k))return'pon';
 if(/atac|\bata\b|\bpl\b|\bst\b|\bfc\b/.test(k))return'ata';
 if(/meia|armad|\bmei\b|\bmc\b|\bmoc\b/.test(k))return'mei';
 return posCat(pos)?.r||'mei';
};
const ADJ_SECTORS={
 zag:['lat','vol'],
 lat:['zag','vol','pon'],
 vol:['zag','lat','mei'],
 mei:['vol','pon','ata'],
 pon:['mei','ata','lat'],
 ata:['pon','mei']
};
const getPlayerSectors=posStr=>{
 const raw=String(posStr||'').trim();
 if(!raw)return{primary:null,all:[]};
 const p0=posCat(raw)?.r||null;
 const set=new Set();
 if(p0)set.add(p0);
 raw.split(/[,;]/).forEach(seg=>{
  const s=seg.trim();if(!s)return;
  const c=posCat(s)?.r;if(c)set.add(c);
  const m=s.match(/^([^(]*?)\s*(?:\(([^)]*)\))?$/);
  if(m&&m[1].includes('/')){
   m[1].split('/').forEach(h=>{const c2=posCat(h.trim()+(m[2]?' ('+m[2]+')':''));if(c2?.r)set.add(c2.r)});
  }
 });
 return{primary:p0,all:[...set]};
};
const getSectorFit=(playerPos,rowPos)=>{
 const target=rowTargetSector(rowPos);
 const ps=getPlayerSectors(playerPos);
 if(!ps.primary)return 0;
 if(target==='g'||ps.primary==='g')return(target==='g'&&ps.primary==='g')?2:0;
 if(ps.all.includes(target))return 2;
 const adj=ADJ_SECTORS[target]||[];
 return ps.all.some(s=>adj.includes(s))?1:0;
};

const autoFillFormDepth=(d,scoresObj)=>{
 const act=getSquadPool(d.imp,d.myClub,d.impMode,d.club);
 const baseForm=(d.form&&d.form.length)?d.form:initial().form;
 const nextForm=baseForm.map(r=>({...r,s:[sl(),sl(),sl()]}));
 if(!act.length)return{form:nextForm,stats:{assigned:0,starters:0,holes:nextForm.length,fallbackCount:0}};
 const pKey=p=>String(p?.id||'').trim().toLowerCase()||nz(p?.n);
 const makeSlot=(p,bucket)=>({n:p.n||'',r:'',t:null,f:computeIsFor(p,d.homeNat),id:String(p.id||''),...(bucket?{bucket}:{})});
 const items=act.map(p=>{
  const det=getDet(scoresObj,p);
  const mins=parseMins(p.min),med=pn(p.med),age=+p.age||0;
  const sc=det?.idxGeral??det?.ovr??50;
  const esc=String(p.esc||'').trim();
  const isSubEsc=/^S\d+$/i.test(esc);
  const subOrder=isSubEsc?+esc.slice(1):999;
  return{p,key:pKey(p),det,mins,med,age,sc,esc,isSubEsc,subOrder,rank:sc*1000+mins*0.2+med*10};
 }).sort((a,b)=>b.rank-a.rank);
 const used=new Set();
 let fallbackCount=0;

 // Pass 0: ESC_MAP natural starters first
 items.forEach(it=>{
  if(!it.esc||it.esc==='-'||it.isSubEsc||used.has(it.key))return;
  const m=ESC_MAP.find(e=>e.re.test(it.esc));
  if(!m||!nextForm[m.idx]||nextForm[m.idx].s[0].n)return;
  if(getSectorFit(it.p.pos,nextForm[m.idx].pos)>=2){
   nextForm[m.idx].s[0]=makeSlot(it.p);
   used.add(it.key);
  }
 });

 // Pass 1A: Natural starters (fit >= 2) across all rows
 nextForm.forEach(rowObj=>{
  if(rowObj.s[0].n)return;
  const cand=items.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=2);
  if(cand){rowObj.s[0]=makeSlot(cand.p);used.add(cand.key)}
 });

 // Pass 1B: Adjacent outfield starters (fit >= 1, strictly NO fit === 0 or cross-GK!)
 nextForm.forEach(rowObj=>{
  if(rowObj.s[0].n)return;
  if(rowTargetSector(rowObj.pos)==='g')return;
  const cand=items.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=1);
  if(cand){rowObj.s[0]=makeSlot(cand.p);used.add(cand.key);fallbackCount++}
 });

 // Pass 2A: S1.. bench tags with fit >= 1
 items.filter(it=>!used.has(it.key)&&it.isSubEsc).sort((a,b)=>a.subOrder-b.subOrder).forEach(it=>{
  const rIdx=nextForm.findIndex(rowObj=>!rowObj.s[1].n&&getSectorFit(it.p.pos,rowObj.pos)>=2);
  const rIdxAdj=rIdx>=0?rIdx:nextForm.findIndex(rowObj=>!rowObj.s[1].n&&getSectorFit(it.p.pos,rowObj.pos)>=1);
  if(rIdxAdj>=0){nextForm[rIdxAdj].s[1]=makeSlot(it.p);used.add(it.key)}
 });

 // Pass 2B: Reserves (s[1]) natural fit >= 2 then fit >= 1
 nextForm.forEach(rowObj=>{
  if(rowObj.s[1].n)return;
  const cand=items.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=2)
   ||items.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=1);
  if(cand){rowObj.s[1]=makeSlot(cand.p);used.add(cand.key)}
 });

 // Pass 3: Youth/Subs (s[2]) preferring age <= 23 & natural fit
 const remYth=items.filter(it=>!used.has(it.key)).sort((a,b)=>{
  const aY=a.age>0&&a.age<=23?1:0,bY=b.age>0&&b.age<=23?1:0;
  return(bY-aY)||(b.rank-a.rank);
 });
 nextForm.forEach(rowObj=>{
  if(rowObj.s[2].n)return;
  const cand=remYth.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=2)
   ||remYth.find(it=>!used.has(it.key)&&getSectorFit(it.p.pos,rowObj.pos)>=1);
  if(cand){rowObj.s[2]=makeSlot(cand.p);used.add(cand.key)}
 });

 // Pass 4: Overflow remaining squad players (fit >= 1) evenly into best-matching row's 'yth' bucket
 items.filter(it=>!used.has(it.key)).forEach(it=>{
  let bestRi=-1,bestScore=-1e9;
  nextForm.forEach((rowObj,ri)=>{
   const fit=getSectorFit(it.p.pos,rowObj.pos);
   if(fit<1)return;
   const cnt=rowObj.s.filter(sl0=>sl0&&sl0.n&&sl0.n.trim()).length;
   const sc=fit*100-cnt*10;
   if(sc>bestScore){bestScore=sc;bestRi=ri}
  });
  if(bestRi>=0){
   nextForm[bestRi].s.push(makeSlot(it.p,'yth'));
   used.add(it.key);
  }
 });

 const starters=nextForm.filter(r=>r.s[0]?.n?.trim()).length;
 const holes=nextForm.length-starters;
 return{form:nextForm,stats:{assigned:used.size,starters,holes,fallbackCount}};
};

const computeDepthAnalysis=(d,scoresObj)=>{
 const rows=(d.form||[]).map((r,ri)=>{
  const slotMeta=(sl0)=>{
   if(!sl0||!String(sl0.n||'').trim())return null;
   const p=findPlayer(d,sl0.n,sl0.id);
   const det=p?getDet(scoresObj,p):null;
   return{slot:sl0,p,det};
  };
  const starter=slotMeta(r.s[0]);
  const reserves=[r.s[1],...(r.s.slice(3)||[]).filter(s=>s?.bucket==='res')].map(slotMeta).filter(Boolean);
  const youth=[r.s[2],...(r.s.slice(3)||[]).filter(s=>s?.bucket!=='res')].map(slotMeta).filter(Boolean);
  const hasStarter=!!starter;
  const hasReserve=reserves.length>0;
  const isHole=!hasStarter||!hasReserve;
  const holeReason=!hasStarter?'Sem titular':!hasReserve?'Sem reserva imediato':null;
  return{ri,row:r,sec:rowTargetSector(r.pos),starter,reserves,youth,hasStarter,hasReserve,isHole,holeReason};
 });
 const filledStarters=rows.map(rw=>rw.starter).filter(Boolean);
 const starterCount=filledStarters.length;
 const holes=rows.filter(rw=>rw.isHole);
 const holeCount=holes.length;
 let wGerSum=0,wGerMin=0,uGerSum=0,uGerCnt=0,wOvrSum=0,wOvrMin=0,uOvrSum=0,uOvrCnt=0,wMedSum=0,wMedMin=0,uMedSum=0,uMedCnt=0;
 filledStarters.forEach(st=>{
  const mins=parseMins(st.p?.min);
  const ger=st.det?.idxGeral;
  const ovr=st.det?.ovr;
  const med=st.p?.med?pn(st.p.med):null;
  if(ger!=null&&Number.isFinite(ger)){uGerSum+=ger;uGerCnt++;if(mins>0){wGerSum+=ger*mins;wGerMin+=mins}}
  if(ovr!=null&&Number.isFinite(ovr)){uOvrSum+=ovr;uOvrCnt++;if(mins>0){wOvrSum+=ovr*mins;wOvrMin+=mins}}
  if(med!=null&&med>0){uMedSum+=med;uMedCnt++;if(mins>0){wMedSum+=med*mins;wMedMin+=mins}}
 });
 const mode=wGerMin>0?'minutes-weighted':(uGerCnt>0?'unweighted-no-mins':'empty');
 const avgStarter=wGerMin>0?Number((wGerSum/wGerMin).toFixed(1)):(uGerCnt>0?Number((uGerSum/uGerCnt).toFixed(1)):null);
 const avgStarterOvr=wOvrMin>0?Number((wOvrSum/wOvrMin).toFixed(1)):(uOvrCnt>0?Number((uOvrSum/uOvrCnt).toFixed(1)):null);
 const avgStarterMed=wMedMin>0?Number((wMedSum/wMedMin).toFixed(2)):(uMedCnt>0?Number((uMedSum/uMedCnt).toFixed(2)):null);
 return{
  rows,starterCount,holeCount,holes,avgStarter,avgStarterOvr,avgStarterMed,
  weightedLayerStats:{mode,avgIdxGeral:avgStarter,avgOvr:avgStarterOvr,avgMed:avgStarterMed,totalMins:wGerMin}
 };
};

const computeTacticalDNA=(d,scoresObj,scope='starters')=>{
 const seen=new Set();
 const outPlayers=[];
 let excludedGkCount=0;
 (d.form||[]).forEach(r=>{
  const list=scope==='all'?(r.s||[]):[r.s?.[0]];
  list.forEach(sl0=>{
   if(!sl0||!String(sl0.n||'').trim())return;
   const p=findPlayer(d,sl0.n,sl0.id);
   if(!p)return;
   const k=String(p.id||'').trim().toLowerCase()||nz(p.n);
   if(seen.has(k))return;
   seen.add(k);
   const det=getDet(scoresObj,p);
   if(!det||!Array.isArray(det.hexPillars))return;
   if(det.cat==='g'||det.gkFallback){excludedGkCount++;return}
   outPlayers.push({p,det});
  });
 });
 const axes=HEX_AXES_OUT_V6.map(ax=>{
  const vals=outPlayers.map(o=>o.det.hexPillars.find(hp=>hp.k===ax.k)?.val).filter(v=>v!==null&&v!==undefined&&Number.isFinite(v));
  const avg=vals.length?Number((vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)):null;
  return{...ax,avg,delta:avg!=null?Number((avg-73).toFixed(1)):null,count:vals.length};
 });
 const validAxes=axes.filter(a=>a.avg!=null);
 const overallMean=validAxes.length?Number((validAxes.reduce((a,b)=>a+b.avg,0)/validAxes.length).toFixed(1)):null;
 const sorted=[...validAxes].sort((a,b)=>b.avg-a.avg);
 const advice=[];
 if(sorted.length){
  const best=sorted[0],worst=sorted[sorted.length-1];
  if(best.avg>=76)advice.push(`Identidade dominante em ${best.l} (${best.avg}, ${best.delta>=0?'+':''}${best.delta} vs Série A): explore esse ponto forte no modelo tático.`);
  if(worst.avg<71)advice.push(`Gargalo estrutural em ${worst.l} (${worst.avg}, ${worst.delta} vs ref 73): considere ajustes táticos ou reforços direcionados.`);
  if(overallMean!=null){
   if(overallMean>=75)advice.push(`Média DNA de ${overallMean} coloca o grupo acima do patamar competitivo médio da Série A (73).`);
   else if(overallMean<72)advice.push(`Média DNA (${overallMean}) abaixo da régua média da liga (73); priorize minutos e contratações nos setores deficitários.`);
   else advice.push(`Perfil equilibrado próximo à média da Série A (${overallMean} vs 73), com espaço para especialização por setor.`);
  }
 }
 return{axes,overallMean,outfieldCount:outPlayers.length,excludedGkCount,advice};
};

const DNA_SECTORS=[
 {k:'ALL',l:'Elenco'},{k:'ata',l:'ATA'},{k:'pon',l:'PON'},{k:'mei',l:'MEI'},
 {k:'vol',l:'VOL'},{k:'lat',l:'LAT'},{k:'zag',l:'ZAG'},{k:'g',l:'GOL'}
];

const computeSectorDNA=(d,scoresObj,scope='starters',sector='ALL')=>{
 const seen=new Set();
 const pool=[];
 let excludedGkCount=0;
 const sectorCounts={ALL:0,ata:0,pon:0,mei:0,vol:0,lat:0,zag:0,g:0};
 const isGkSec=sector==='g';
 (d.form||[]).forEach(r=>{
  const list=scope==='all'?(r.s||[]):[r.s?.[0]];
  list.forEach(sl0=>{
   if(!sl0||!String(sl0.n||'').trim())return;
   const p=findPlayer(d,sl0.n,sl0.id);
   if(!p)return;
   const k=String(p.id||'').trim().toLowerCase()||nz(p.n);
   if(seen.has(k))return;
   seen.add(k);
const det=getDet(scoresObj,p);if(!det||!Array.isArray(det.hexPillars))return;if(sectorCounts[det.cat]!==undefined)sectorCounts[det.cat]++;if(det.cat!=='g'&&!det.gkFallback)sectorCounts.ALL++;if(isGkSec){
if(det.cat==='g')pool.push({p,det});return;}
if(det.cat==='g'||det.gkFallback){excludedGkCount++;return}
if(sector==='ALL'||det.cat===sector)pool.push({p,det});});});const baseAxes=isGkSec?HEX_AXES_GK:HEX_AXES_OUT_V6;const axes=baseAxes.map(ax=>{
const vals=pool.map(o=>{
const hp=o.det.hexPillars.find(x=>x.k===ax.k);const fv=hp?.dampedFloat!=null?hp.dampedFloat:hp?.val;return(fv!==null&&fv!==undefined&&Number.isFinite(fv))?fv:null;}).filter(v=>v!==null);const avg=vals.length?Number((vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)):null;
return{...ax,avg,val:avg,dampedFloat:avg,delta:avg!=null?Number((avg-73).toFixed(1)):null,count:vals.length};});const validAxes=axes.filter(a=>a.avg!=null);const overallMean=validAxes.length?Number((validAxes.reduce((a,b)=>a+b.avg,0)/validAxes.length).toFixed(1)):null;return{sector,scope,isGkSector:isGkSec,axes,overallMean,outfieldCount:pool.length,excludedGkCount,sectorCounts};};const sectorToMarketPos=sec=>{
if(sec==='g')return'g';if(sec==='zag'||sec==='lat')return'd';if(sec==='vol'||sec==='mei')return'm';if(sec==='pon'||sec==='ata')return'a';return'all';};const buildTacticalAdvice=(primaryDna,altDna,sector)=>{
const cards=[];if(!primaryDna||!primaryDna.outfieldCount){
cards.push({
category:'Mercado',sev:'warn',title:'Setor sem atletas alocados na prancheta',
desc:'Aloque atletas com estatísticas importadas ou busque opções disponíveis na janela de mercado.',
targetMarketPos:sectorToMarketPos(sector),actionLabel:'Explorar Mercado'
});return cards;}
const valid=[...(primaryDna.axes||[])].filter(a=>a.avg!=null).sort((a,b)=>b.avg-a.avg);if(!valid.length)return cards;const best=valid[0],worst=valid[valid.length-1];const fmCue={
FIN:{cat:'Com Bola',hi:'Finalizar à Vista / Trabalhar Bola até a Área',lo:'Treinar Finalização ou buscar atacante clínico'},
CRI:{cat:'Com Bola',hi:'Passe Mais Direto e Liberdade Criativa no terço final',lo:'Ativar Jogar pelas Pontas / Armador Avançado'},
CON:{cat:'Com Bola',hi:'Sair Jogando da Defesa + Passe Curto e Ritmo Controlado',lo:'Simplificar saída de bola e reduzir passes arriscados'},
DRI:{cat:'Transição',hi:'Partir para Cima da Defesa + Contra-Ataque Rápido',lo:'Usar ultrapassagens laterais para compensar baixa mobilidade'},
DEF:{cat:'Sem Bola',hi:'Desarme Agressivo + Bloco Compacto',lo:'Baixar linha defensiva e evitar duelos expostos no 1v1'},
INT:{cat:'Transição',hi:'Contra-Pressão + Pressão Alta (Gegenpress)',lo:'Reduzir intensidade de pressão para evitar desgaste físico'},
REF:{cat:'Sem Bola',hi:'Goleiro Líbero com reflexo de elite sob a barra',lo:'Proteger chutes de média distância com volante marcador'},
XGP:{cat:'Sem Bola',hi:'Saldo positivo em gols evitados sustenta linha alta',lo:'Evitar conceder chances claras em transição'},
JOG:{cat:'Com Bola',hi:'Reposicionar curto para iniciar construção apoiada',lo:'Autorizar reposição direta para pontas ou pivô'}
};const bestInfo=fmCue[best.k]||{cat:'Com Bola',hi:'Explorar superioridade no modelo tático'};const worstInfo=fmCue[worst.k]||{cat:'Sem Bola',lo:'Reforçar cobertura e avaliar mercado'};if(best.avg>=74.5){
cards.push({
category:bestInfo.cat,sev:'ok',
title:`Vantagem Tática: ${best.l} (${f1(best.avg)} · ${fmtChartDelta(best.delta)})`,
desc:`Sinal verde acima da Série A (73): priorize ${bestInfo.hi}.`
});}
if(worst.avg<71.5){
const mPos=sector!=='ALL'?sectorToMarketPos(sector):(worst.k==='FIN'||worst.k==='DRI'?'a':worst.k==='DEF'?'d':'m');cards.push({
category:'Mercado',sev:worst.avg<67?'bad':'warn',
title:`Gargalo: ${worst.l} (${f1(worst.avg)} · ${fmtChartDelta(worst.delta)})`,
desc:`${worstInfo.lo}. Avalie alternativas no Mercado da Liga para elevar o teto do setor.`,
targetMarketPos:mPos,actionLabel:'Buscar Reforços'
});}else{
cards.push({
category:worstInfo.cat,sev:'info',
title:`Menor Margem: ${worst.l} (${f1(worst.avg)} · ${fmtChartDelta(worst.delta)})`,
desc:`Dentro da faixa competitiva, mas sem folga: ${worstInfo.lo}.`
});}
if(altDna&&altDna.overallMean!=null&&primaryDna.overallMean!=null){
const gap=primaryDna.overallMean-altDna.overallMean;if(Math.abs(gap)>=2.0){
cards.push({
category:'Transição',sev:gap>0?'info':'warn',
title:gap>0?`XI Titular +${f1(gap)} pts acima do elenco completo`:`Banco/Elenco supera XI em ${f1(Math.abs(gap))} pts`,
desc:gap>0?'Rotação exige cautela: mantenha peças-chave descansadas ou qualifique reservas imediatos.':'Há atletas no banco elevando a média setorial — revise a titularidade em Profundidade.'
});}
}
if(primaryDna.overallMean!=null&&cards.length<3){
cards.push({
category:'Com Bola',sev:primaryDna.overallMean>=75?'ok':'info',
title:`Balanço do Recorte: ${f1(primaryDna.overallMean)} pts (${fmtChartDelta(primaryDna.overallMean-73)} vs 73)`,
desc:primaryDna.overallMean>=75?'Patamar competitivo superior à média da Série A (73) com espaço para impor jogo.':'Grupo próximo à régua média da Série A; ganhos marginais virão de ajustes de função.'
});}
return cards.slice(0,4);};function SalaryOrbStripSVG({items,sectors,cur,perShort,scoresObj,onInspect,goDepth}){
const sorted=useMemo(()=>[...(items||[])].filter(x=>x.v>0).sort((a,b)=>a.v-b.v),[items]);const minV=sorted[0]?.v||0,maxV=sorted[sorted.length-1]?.v||1;const useLog=minV>0&&maxV/minV>12;const W=620,H=118,PL=24,PR=24,cy=52;const xPos=v=>{
if(sorted.length<=1||maxV<=minV)return W/2;const a=useLog?Math.log(Math.max(1,minV)):minV,b=useLog?Math.log(Math.max(1,maxV)):maxV,curV=useLog?Math.log(Math.max(1,v)):v;return PL+((curV-a)/Math.max(1e-9,b-a))*(W-PL-PR);};
const tierCol=sc=>sc==null?CHART_SEM.nd:sc>=75?CHART_SEM.ok:sc>=58?CHART_SEM.info:sc>=48?CHART_SEM.warn:CHART_SEM.bad;const secList=[['g','GOL',1],['zag','ZAG',2],['lat','LAT',2],['vol','VOL',2],['mei','MEI',2],['pon','PON',2],['ata','ATA',1]];return html`<${ChartCard} title="Faixa Salarial & Cobertura Setorial"
badge=${html`<span class="bdg bdg-ln">${sorted.length} c/ salário</span>`}
exportMeta=${{title:'Faixa Salarial (Orbs) & Cobertura',sub:`${sorted.length} atletas remunerados · Escala ${useLog?'log':'linear'}`,badge:`Máx ${fmtMoneyCompact(maxV,cur)}`}}
actions=${goDepth&&html`<button class="btn-ghost btn-sm" onClick=${goDepth}>Profundidade →</button>`}>${!sorted.length?html`<div class="empty-state" style=${{padding:10}}>Sem salários neste recorte.</div>`:html`
<div class="chart-svg-frame" onPointerLeave=${()=>{hlController.hover(null);chartTooltip.hide()}}><svg viewBox=${`0 0 ${W} ${H}`} style=${{width:'100%',height:'auto',display:'block'}}><line x1=${PL} y1=${cy} x2=${W-PR} y2=${cy} stroke="rgba(255,255,255,0.16)" strokeWidth="2"/><text x=${PL} y=${H-12} fontSize="9.5" fill="#94a3b8">${fmtMoneyCompact(minV,cur)}</text>
<text x=${W/2} y=${H-12} textAnchor="middle" fontSize="9" fill="#64748b">${useLog?'Escala log · Clique no orb para Carta FIFA':'Escala linear · Clique no orb para Carta FIFA'}</text><text x=${W-PR} y=${H-12} textAnchor="end" fontSize="9.5" fill="#94a3b8">${fmtMoneyCompact(maxV,cur)}/${perShort}</text>${sorted.map((it,idx)=>{
const det=getDet(scoresObj,it.r),sc=det?.idxGeral??null,col=tierCol(sc),hk=String(it.r?.id||it.n||idx);const ox=xPos(it.v)+(idx%3-1)*1.5,oy=cy+((idx%2===0?-1:1)*(4+(idx%3)*5)),rad=sc!=null?4.5+(sc/100)*4.2:5;return html`<circle key=${hk+idx} data-hl-id=${hk} cx=${ox} cy=${oy} r=${rad} fill=${col} fillOpacity="0.86" stroke="rgba(255,255,255,0.65)" strokeWidth="1" style=${{cursor:'pointer'}}
onClick=${()=>it.r&&onInspect(it.r)}
onPointerEnter=${e=>{hlController.hover(hk);chartTooltip.show('orb-'+hk,{title:it.n,badge:it.pos||'—',rows:[{label:`Salário/${perShort}`,value:fmtMoneyCompact(it.v,cur),color:col},{label:'Idx Geral / OVR',value:`${sc??'—'} / ${det?.ovr??'—'}`}]},e.clientX,e.clientY)}}
onPointerMove=${e=>chartTooltip.move(e.clientX,e.clientY)}/>`;})}
</svg></div>`}
<div style=${{display:'flex',flexWrap:'wrap',gap:6,alignItems:'center'}}>${secList.map(([k,lbl,minNeed])=>{
const cnt=sectors?.[k]||0,dotCol=cnt>=minNeed?'var(--sem-ok)':cnt>0?'var(--sem-warn)':'var(--sem-bad)';return html`<span key=${k} class="depth-chip" title=${`${lbl}: ${cnt} atleta(s) no recorte`}><span style=${{width:7,height:7,borderRadius:'50%',background:dotCol,boxShadow:`0 0 6px ${dotCol}`}}></span>${lbl} <b>${cnt}</b></span>`;
})}
</div></${ChartCard}>`;}
