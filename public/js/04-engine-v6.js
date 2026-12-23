const SERIE_A_META={source:'overall_serie_a_fm24',totalN:337,minCutMins:392,medianMins:1126,pctScale:'0-100'};
const SERIE_A_REF={
 g:  {n:23,npga90:0.00,xgxa90:0.00,cre90:0.06,psc90:19.73,passPct:76.3,possCon90:4.81, possPerd90:6.00, fnt90:0.00,sprints90:0.08, def90:0.15,tkPct:null,airPct:null,prc90:0.00,med:7.00,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 zag:{n:70,npga90:0.08,xgxa90:0.11,cre90:0.49,psc90:37.72,passPct:90.8,possCon90:13.04,possPerd90:5.17, fnt90:0.29,sprints90:6.40, def90:4.19,tkPct:75.9,airPct:70.0,prc90:1.47,med:6.91,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 lat:{n:62,npga90:0.17,xgxa90:0.22,cre90:1.59,psc90:45.53,passPct:88.0,possCon90:12.20,possPerd90:11.30,fnt90:1.52,sprints90:14.61,def90:5.94,tkPct:79.7,airPct:54.1,prc90:2.71,med:6.93,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 vol:{n:66,npga90:0.25,xgxa90:0.29,cre90:1.54,psc90:47.44,passPct:89.3,possCon90:10.24,possPerd90:7.98, fnt90:0.76,sprints90:10.22,def90:4.17,tkPct:75.3,airPct:44.7,prc90:2.86,med:6.93,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 mei:{n:32,npga90:0.41,xgxa90:0.40,cre90:1.94,psc90:33.49,passPct:86.6,possCon90:7.75, possPerd90:11.88,fnt90:1.56,sprints90:10.62,def90:3.50,tkPct:75.9,airPct:28.1,prc90:2.72,med:6.94,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 pon:{n:39,npga90:0.46,xgxa90:0.43,cre90:1.95,psc90:30.85,passPct:85.2,possCon90:6.02, possPerd90:14.47,fnt90:3.16,sprints90:12.26,def90:4.31,tkPct:79.4,airPct:26.6,prc90:3.10,med:7.06,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null},
 ata:{n:45,npga90:0.53,xgxa90:0.50,cre90:1.22,psc90:23.23,passPct:86.2,possCon90:4.18, possPerd90:12.60,fnt90:1.72,sprints90:8.64, def90:3.15,tkPct:76.9,airPct:27.9,prc90:2.23,med:6.99,remPct:null,xa90:null,crzPct:null,prog90:null,dfPct:null,xgp90:null,csPct:null}
};

// Isolated v5 anchors exclusively for metrics absent in overall serie a.html (source: 'v5-anchor')
const LEGACY_V5_ANCHORS={
 source:'v5-anchor',
 remPct:{all:40.0},
 xa90:{g:0.00,zag:0.05,lat:0.12,vol:0.09,mei:0.18,pon:0.18,ata:0.12},
 crzPct:{all:26.0},
 prog90:{g:1.0,zag:4.2,lat:6.0,vol:6.0,mei:6.0,pon:3.5,ata:3.5},
 dfPct:{g:72.0},
 xgp90:{g:0.05},
 csPct:{g:34.0},
 finEff90:{all:0.0}
};

// Heuristic fallback dispersion when league sample N_setor < 15 (explicitly labeled 'estimated-fallback', NEVER empirical)
const MIN_SD={
 npga90:0.05,xgxa90:0.05,cre90:0.12,psc90:2.0,passPct:1.5,possRetPct:2.5,
 possCon90:1.0,possPerd90:1.0,fnt90:0.15,sprints90:0.20,def90:0.35,
 tkPct:3.0,airPct:3.5,prc90:0.25,med:0.10,remPct:4.0,xa90:0.04,
 crzPct:4.0,prog90:0.8,dfPct:3.0,xgp90:0.10,csPct:5.0,finEff90:0.08,prPct:4.0
};
const SERIE_A_EST_SD={
 g:  {npga90:0.05,xgxa90:0.05,cre90:0.12,psc90:5.0,passPct:6.5,possRetPct:9.0,fnt90:0.15,sprints90:0.20,def90:0.35,tkPct:8.5,airPct:11.5,prc90:0.25,med:0.24,remPct:9.0,xa90:0.04,crzPct:7.0,prog90:1.5,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.08,prPct:8.0},
 zag:{npga90:0.08,xgxa90:0.07,cre90:0.25,psc90:9.5,passPct:3.2,possRetPct:7.5,fnt90:0.30,sprints90:2.5, def90:1.25,tkPct:8.5,airPct:10.5,prc90:0.75,med:0.22,remPct:9.0,xa90:0.05,crzPct:7.0,prog90:2.0,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.10,prPct:8.0},
 lat:{npga90:0.14,xgxa90:0.12,cre90:0.65,psc90:9.5,passPct:4.0,possRetPct:7.5,fnt90:0.80,sprints90:3.2, def90:1.45,tkPct:8.5,airPct:11.5,prc90:0.95,med:0.24,remPct:9.0,xa90:0.08,crzPct:7.0,prog90:2.4,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.12,prPct:8.0},
 vol:{npga90:0.16,xgxa90:0.14,cre90:0.60,psc90:9.5,passPct:3.8,possRetPct:7.5,fnt90:0.55,sprints90:3.0, def90:1.35,tkPct:8.5,airPct:11.5,prc90:0.95,med:0.24,remPct:9.0,xa90:0.07,crzPct:7.0,prog90:2.4,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.12,prPct:8.0},
 mei:{npga90:0.22,xgxa90:0.18,cre90:0.68,psc90:9.5,passPct:4.2,possRetPct:7.5,fnt90:0.90,sprints90:3.2, def90:1.35,tkPct:8.5,airPct:11.5,prc90:0.95,med:0.24,remPct:9.0,xa90:0.10,crzPct:7.0,prog90:2.4,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.16,prPct:8.0},
 pon:{npga90:0.24,xgxa90:0.19,cre90:0.70,psc90:9.0,passPct:4.5,possRetPct:7.5,fnt90:1.15,sprints90:3.2, def90:1.35,tkPct:8.5,airPct:11.5,prc90:1.05,med:0.25,remPct:9.0,xa90:0.10,crzPct:7.0,prog90:2.2,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.18,prPct:8.0},
 ata:{npga90:0.24,xgxa90:0.20,cre90:0.55,psc90:8.0,passPct:4.5,possRetPct:7.5,fnt90:0.95,sprints90:3.0, def90:1.20,tkPct:8.5,airPct:11.5,prc90:0.90,med:0.25,remPct:9.0,xa90:0.08,crzPct:7.0,prog90:2.0,dfPct:6.5,xgp90:0.18,csPct:12.0,finEff90:0.20,prPct:8.0}
};

const getApproxPossRetRef=sec=>{
 const ref=SERIE_A_REF[sec];
 if(!ref||ref.possCon90===null||ref.possPerd90===null)return null;
 const tot=ref.possCon90+ref.possPerd90;
 return tot>0?(100*ref.possCon90/tot):null;
};
const getLegacyAnchor=(sec,metric)=>{
 const a=LEGACY_V5_ANCHORS[metric];
 if(!a)return null;
 if(a[sec]!==undefined)return a[sec];
 if(a.all!==undefined)return a.all;
 return null;
};
const linearPercentile=(sorted,p)=>{
 if(!sorted.length)return null;
 if(sorted.length===1)return sorted[0];
 const pos=(sorted.length-1)*p,lo=Math.floor(pos),hi=Math.ceil(pos);
 return sorted[lo]+(sorted[hi]-sorted[lo])*(pos-lo);
};

// Standardized sub-metric scalers & renormalization combiner (R3)
const scaleSubToRadar=(val,mu,sd,k=11.5)=>{
 if(val===null||val===undefined||!Number.isFinite(val)||mu===null||mu===undefined||!Number.isFinite(mu)||!Number.isFinite(sd)||sd<=0)return null;
 const z=clamp((val-mu)/sd,-2.6,2.6);
 return clamp(73+z*k,45,99);
};
const scaleSubToZ=(val,mu,sd,cap=2.0)=>{
 if(val===null||val===undefined||!Number.isFinite(val)||mu===null||mu===undefined||!Number.isFinite(mu)||!Number.isFinite(sd)||sd<=0)return null;
 return clamp((val-mu)/sd,-cap,cap);
};
const combineWeightedWithRenorm=items=>{
 const totalW=items.reduce((a,x)=>a+(x.weight||0),0);
 const valid=items.filter(x=>x.value!==null&&x.value!==undefined&&Number.isFinite(x.value));
 const usedW=valid.reduce((a,x)=>a+(x.weight||0),0);
 const missing=items.filter(x=>x.value===null||x.value===undefined||!Number.isFinite(x.value)).map(x=>x.key);
 if(usedW<=0)return{score:null,cov:{usedW:0,totalW,ratio:0,missing,status:'no-data'}};
 const score=valid.reduce((a,x)=>a+x.value*(x.weight/usedW),0);
 const ratio=totalW>0?usedW/totalW:1;
 const status=missing.length===0?'full':(ratio>=0.5?'partial':'low-coverage');
 return{score,cov:{usedW,totalW,ratio,missing,status}};
};

const DIST_METRICS=['npga90','xgxa90','cre90','psc90','passPct','possRetPct','fnt90','sprints90','def90','tkPct','airPct','prc90','med','remPct','xa90','crzPct','prog90','dfPct','xgp90','csPct','finEff90','prPct'];
const SECTORS_ORDER=['g','zag','lat','vol','mei','pon','ata'];

// Computes real sigma & percentiles when multi-club league pool has N_setor >= 15; otherwise labeled 'estimated-fallback'
const computeLeagueDistribution=(leaguePool,minMins=390,impMode='auto',isLeagueOverride=null)=>{
 const pool=leaguePool||[];
 const isLeague=typeof isLeagueOverride==='boolean'?isLeagueOverride:isMultiClubLeague(pool.map(o=>o&&o.r?o.r:o),impMode);
 const eligible=pool.filter(o=>o.mins>=minMins);
 const bySector={};
 let empCount=0,estCount=0;
 SECTORS_ORDER.forEach(sec=>{
  const ref=SERIE_A_REF[sec];
  const estSdMap=SERIE_A_EST_SD[sec];
  const secPool=isLeague?eligible.filter(o=>o.c===sec):[];
  const metrics={};
  DIST_METRICS.forEach(m=>{
   const refMu=ref&&ref[m]!==undefined?ref[m]:null;
   const vals=isLeague?secPool.map(o=>o.vals[m]).filter(v=>v!==null&&v!==undefined&&Number.isFinite(v)):[];
   const estSd=estSdMap&&estSdMap[m]!==undefined?estSdMap[m]:(MIN_SD[m]||1);
   if(isLeague&&vals.length>=15){
    const sorted=[...vals].sort((a,b)=>a-b);
    const muLive=vals.reduce((a,b)=>a+b,0)/vals.length;
    const variance=vals.reduce((a,b)=>a+(b-muLive)**2,0)/(vals.length-1);
    const sdRaw=Math.sqrt(variance);
    const sd=Math.max(MIN_SD[m]||0.01,sdRaw);
    const mu=(refMu!==null)?refMu:muLive;
    const muSource=(refMu!==null)?'serie-a-ref':'empirical-league-live';
    metrics[m]={
     mu,sd,muLive,muSource,sigmaSource:'empirical-league',n:vals.length,
     percentiles:{
      p10:linearPercentile(sorted,0.10),
      p50:linearPercentile(sorted,0.50),
      p85:linearPercentile(sorted,0.85),
      p92:linearPercentile(sorted,0.92)
     }
    };
    empCount++;
   }else{
    let mu=refMu,muSource='serie-a-ref';
    if(mu===null){
     if(m==='possRetPct'){mu=getApproxPossRetRef(sec);muSource='approx-ratio-of-means'}
     else{mu=getLegacyAnchor(sec,m);muSource=mu!==null?'v5-anchor':'unavailable'}
    }
    metrics[m]={mu,sd:estSd,muLive:null,muSource,sigmaSource:'estimated-fallback',n:vals.length,percentiles:null};
    estCount++;
   }
  });
  bySector[sec]={n:secPool.length,metrics};
 });
 const mode=!isLeague?'estimated-fallback':(empCount>0&&estCount===0?'empirical-league':(empCount>0?'mixed':'estimated-fallback'));
 return{mode,isLeague,totalEligible:eligible.length,bySector};
};

// Intra-sector orthogonal pillars (7 distinct tactical sectors including separate PON vs ATA)
const SECTOR_SPEC={
 g:{n:'Goleiros (GR)',short:'GR',pillars:[
  {k:'xgp',l:'Gols Evitados /90 (xGP)',w:0.40,desc:'Defesas difíceis acima do esperado'},
  {k:'df',l:'% Defesas',w:0.30,desc:'Percentual de finalizações defendidas'},
  {k:'csPct',l:'Taxa Clean Sheets',w:0.20,desc:'Jogos sem sofrer gols / Total de jogos'},
  {k:'med',l:'Nota Média',w:0.10,desc:'Consistência geral avaliada pelo motor do jogo'}
 ]},
 zag:{n:'Zagueiros (ZAG)',short:'ZAG',pillars:[
  {k:'airPct',l:'Eficiência Aérea (%)',w:0.30,desc:'Cabeceamentos ganhos / tentados'},
  {k:'def90',l:'Ações Defensivas /90',w:0.25,desc:'Desarmes ganhos + Interceptações por 90m'},
  {k:'tkPct',l:'Eficiência Desarme (%)',w:0.20,desc:'Desarmes ganhos / tentados'},
  {k:'prog90',l:'Passes Progressivos /90',w:0.15,desc:'Saída de bola vertical por 90m'},
  {k:'med',l:'Nota Média',w:0.10,desc:'Regularidade competitiva'}
 ]},
 lat:{n:'Laterais & Alas (LAT)',short:'LAT',pillars:[
  {k:'cre90',l:'Criação /90 (PD + OCG)',w:0.25,desc:'Passes decisivos + Grandes chances criadas'},
  {k:'prog90',l:'Passes Progressivos /90',w:0.25,desc:'Progressão territorial por 90m'},
  {k:'def90',l:'Ações Defensivas /90',w:0.25,desc:'Desarmes + Interceptações por 90m'},
  {k:'prc90',l:'Pressões Concluídas /90',w:0.15,desc:'Intensidade de recuperação alta'},
  {k:'med',l:'Nota Média',w:0.10,desc:'Consistência geral'}
 ]},
 vol:{n:'Volantes (VOL)',short:'VOL',pillars:[
  {k:'def90',l:'Ações Defensivas /90',w:0.30,desc:'Desarmes + Interceptações por 90m'},
  {k:'prog90',l:'Passes Progressivos /90',w:0.25,desc:'Construção e quebra de linhas'},
  {k:'prPct',l:'Eficiência Pressão (%)',w:0.20,desc:'Pressões concluídas / tentadas'},
  {k:'cre90',l:'Criação /90 (PD + OCG)',w:0.15,desc:'Apoio ofensivo no terço final'},
  {k:'med',l:'Nota Média',w:0.10,desc:'Regularidade'}
 ]},
 mei:{n:'Meias Centrais & Armadores (MEI)',short:'MEI',pillars:[
  {k:'cre90',l:'Criação /90 (PD + OCG)',w:0.30,desc:'Passes decisivos + Grandes chances criadas'},
  {k:'prog90',l:'Passes Progressivos /90',w:0.25,desc:'Condução do ritmo e verticalidade'},
  {k:'def90',l:'Ações Defensivas /90',w:0.15,desc:'Recomposição sem bola'},
  {k:'prc90',l:'Pressões Concluídas /90',w:0.15,desc:'Pós-perda e intensidade'},
  {k:'med',l:'Nota Média',w:0.15,desc:'Consistência geral'}
 ]},
 pon:{n:'Pontas & Extremos (PON)',short:'PON',pillars:[
  {k:'fnt90',l:'Dribles (Fintas) /90',w:0.25,desc:'Desequilíbrio individual 1v1 pelos lados'},
  {k:'cre90',l:'Criação /90 (PD + OCG)',w:0.25,desc:'Passes decisivos + Grandes chances criadas'},
  {k:'xgxa90',l:'xG + xA /90',w:0.20,desc:'Geração esperada de perigo real'},
  {k:'npgA90',l:'npG + Assistências /90',w:0.15,desc:'Participações diretas sem pênaltis por 90m'},
  {k:'med',l:'Nota Média',w:0.15,desc:'Consistência geral'}
 ]},
 ata:{n:'Centroavantes (ATA)',short:'ATA',pillars:[
  {k:'npgA90',l:'npG + Assistências /90',w:0.35,desc:'Participações diretas sem pênaltis por 90m'},
  {k:'xgxa90',l:'xG + xA /90',w:0.25,desc:'Presença de área e geração esperada de gols'},
  {k:'finEff90',l:'Eficiência Finaliz. (G - xG) /90',w:0.15,desc:'Capacidade de converter acima do esperado'},
  {k:'fnt90',l:'Dribles (Fintas) /90',w:0.10,desc:'Ruptura e drible curto'},
  {k:'med',l:'Nota Média',w:0.15,desc:'Consistência geral'}
 ]}
};

const SECTOR_SPEC_GK_FALLBACK={
 n:'Goleiros (GR)',short:'GR',
 gkFallback:true,
 gkNote:'Sem % Df / xGP/90 / JSG — avaliação provisória (Nota Média + Saída de Bola)',
 pillars:[
  {k:'med',l:'Nota Média',w:0.50,desc:'Consistência geral avaliada pelo motor do jogo'},
  {k:'passPct',l:'% Passe',w:0.30,desc:'Precisão na saída de bola'},
  {k:'possRetPct',l:'Retenção de Posse (%)',w:0.20,desc:'Posse ganha / (ganha + perdida)'}
 ]
};

const getSectorSpec=(sec,datasetFlags)=>{
 const base=SECTOR_SPEC[sec]||SECTOR_SPEC.mei;
 if(sec==='g'&&datasetFlags&&!datasetFlags.hasGkAdv)return SECTOR_SPEC_GK_FALLBACK;
 return{
  ...base,
  gkFallback:false,
  gkNote:'',
  pillars:base.pillars.map(p=>{
   if(p.k==='prog90'&&datasetFlags&&!datasetFlags.hasProg){
    return{k:'con90',l:'Construção & Retenção (CON)',w:p.w,desc:'Pilar composto padronizado: 45% Passes C/90 · 35% % Passe · 20% Retenção'};
   }
   if(p.k==='def90'&&datasetFlags&&datasetFlags.hasBlq){
    return{...p,l:'Ações Defensivas /90 (c/ Blq)',desc:'Desarmes ganhos + Interceptações + Bloqueios por 90m'};
   }
   return p;
  })
 };
};

// 6-Pillar FIFA OVR Calibration (R3: CON & DRI&MOB standardized sub-metrics, short SVG labels preserved)
const HEX_AXES_OUT_V6=[
 {k:'FIN',l:'Finalização',short:'FIN'},
 {k:'CRI',l:'Criação',short:'CRI'},
 {k:'CON',l:'Construção & Retenção',short:'CON'},
 {k:'DRI',l:'Drible & Mobilidade',short:'MOB'},
 {k:'DEF',l:'Defesa & Aéreo',short:'DEF'},
 {k:'INT',l:'Intensidade & Nota',short:'INT'}
];
const HEX_AXES_OUT=HEX_AXES_OUT_V6;
const HEX_AXES_GK=[
 {k:'REF',l:'% Defesas',short:'REF'},
 {k:'XGP',l:'Gols Evitados/90',short:'XGP'},
 {k:'SEG',l:'% Clean Sheets',short:'SEG'},
 {k:'JOG',l:'% Passe',short:'JOG'},
 {k:'AER',l:'% Domínio Aéreo',short:'AER'},
 {k:'CON',l:'Regularidade',short:'CON'}
];
const OVR_WEIGHTS={
 ata:{FIN:0.34,CRI:0.14,CON:0.10,DRI:0.16,DEF:0.06,INT:0.20},
 pon:{FIN:0.22,CRI:0.24,CON:0.14,DRI:0.22,DEF:0.04,INT:0.14},
 mei:{FIN:0.14,CRI:0.28,CON:0.24,DRI:0.14,DEF:0.06,INT:0.14},
 vol:{FIN:0.06,CRI:0.12,CON:0.26,DRI:0.08,DEF:0.30,INT:0.18},
 lat:{FIN:0.06,CRI:0.20,CON:0.22,DRI:0.12,DEF:0.24,INT:0.16},
 zag:{FIN:0.04,CRI:0.04,CON:0.20,DRI:0.04,DEF:0.48,INT:0.20},
 g:{REF:0.28,XGP:0.28,SEG:0.16,JOG:0.08,AER:0.06,CON:0.14}
};

// Management tier badge for Idx Geral (0-100) — R4 unified v6 cuts (75 / 58 / 48)
const getMgmtTier=ger=>{
 if(ger===null||ger===undefined||!Number.isFinite(ger))return{label:'Sem Dados',cls:'bdg bdg-obs',key:'nodata',desc:'Sem sub-indicadores válidos'};
 if(ger>=75)return{label:'Pilar',cls:'bdg bdg-pilar',key:'pilar',desc:'Peça estrutural inegociável do elenco (75–100)'};
 if(ger>=58)return{label:'Titular / Competitivo',cls:'bdg bdg-tit',key:'tit',desc:'Rendimento competitivo confiável (58–74)'};
 if(ger>=48)return{label:'Observação',cls:'bdg bdg-obs',key:'obs',desc:'Amostra curta ou oscilação de rendimento (48–57)'};
 return{label:'Substituir',cls:'bdg bdg-neg',key:'sub',desc:'Abaixo do patamar competitivo esperado (<48)'};
};

const getOvrClass=ovr=>ovr==null?'fifa-ovr fifa-ovr-brz':ovr>=88?'fifa-ovr fifa-ovr-elite':ovr>=75?'fifa-ovr fifa-ovr-gold':ovr>=65?'fifa-ovr fifa-ovr-silv':'fifa-ovr fifa-ovr-brz';

// 3-Layer Synchronized Statistical Engine v6 (R4: Idx Liga + Idx Pos + Idx Geral 45/25/20/10 + OVR 93-96 + Market isolation)
const OVR_ANCHOR=73;
const calcScores=(imp,minThr=390,method='weighted',mRef=390,myClub='',impMode='auto',clubTitle='')=>{
 const allImp=imp||[];
 const squadPoolRaw=getSquadPool(allImp,myClub,impMode,clubTitle);
 const marketPoolRaw=getMarketPool(allImp,myClub,impMode,clubTitle);
 const isLeague=isMultiClubLeague(allImp,impMode);
 const minMins=Math.max(0,Number(minThr??390));
 const M_REF=Math.max(60,Number(mRef)||390);
 const emptyMeta={
  datasetFlags:{hasProg:false,hasBlq:false,hasGkAdv:false,hasPoss:false,hasSprints:false,gkAdvPresent:[]},
  leagueDist:computeLeagueDistribution([],minMins,impMode,false),
  sectorCounts:{},
  sectorCountsClub:{},
  sectorCountsLeague:{},
  sigmaSourceSummary:{empirical:0,fallback:0,mode:'estimated-fallback'},
  gkFallbackCount:0,
  avgCoverage:0,
  isEarlySeason:false,
  minBenchSquad:270,
  minBenchLeague:270,
  mRef:M_REF,
  minMins,
  idxMethod:method||'weighted',
  ovrAnchor:OVR_ANCHOR
 };
 if(!squadPoolRaw.length&&!marketPoolRaw.length){
  return{map:new Map(),posMap:new Map(),gerMap:new Map(),ovrMap:new Map(),details:new Map(),byId:new Map(),squadScores:new Map(),marketScores:new Map(),thr:minMins,mRef:M_REF,metaV6:emptyMeta};
 }

 const getOptNum=(r,res)=>{
  const raw=DG(r,res);
  if(raw===undefined||raw===null)return null;
  const s=String(raw).trim();
  if(!s||s==='-')return null;
  const n=dnum(raw);
  return n!==null&&Number.isFinite(n)?n:null;
 };

 const extract=r=>{
  const mins=parseMins(r.min),gms=parseGames(r.gms).tot;
  const c=posCat(r.pos)?.r||'mei';
  const flags=[];

  const medRaw=dnum(r.med);
  const med=(medRaw!==null&&medRaw>0&&medRaw<=10)?medRaw:null;

  // npG + Ast /90 (prefer explicit /90 raw columns, never double-divide)
  const gls90raw=getOptNum(r,DRES.gls90raw),npg90raw=getOptNum(r,DRES.npg90raw),ast90raw=getOptNum(r,DRES.ast90raw);
  const glsTot=getOptNum(r,DRES.g),pmTot=getOptNum(r,DRES.pm),astTot=getOptNum(r,DRES.a);
  const npg90=npg90raw!==null?npg90raw:(gls90raw!==null?(gls90raw-(pmTot!==null&&mins>0?(pmTot*90/mins):0)):(glsTot!==null&&mins>0?(((glsTot-(pmTot||0))*90)/mins):null));
  const ast90=ast90raw!==null?ast90raw:(astTot!==null&&mins>0?(astTot*90/mins):null);
  const npga90=(npg90!==null||ast90!==null)?((npg90||0)+(ast90||0)):null;

  // xG + xA /90
  const xg90=getMetricPer90(r,DRES.xg,DRES.xg90raw,mins);
  const xa90=getMetricPer90(r,DRES.xa,DRES.xa90raw,mins);
  let xgxa90=null;
  if(xg90!==null&&xa90!==null)xgxa90=xg90+xa90;
  else if(xg90!==null){xgxa90=xg90;flags.push('xg-only')}
  else if(xa90!==null){xgxa90=xa90;flags.push('xa-only')}

  // PassD + OCG /90
  const pch90=getMetricPer90(r,DRES.pch,DRES.pch90raw,mins);
  const ocg90=getMetricPer90(r,DRES.ocg,DRES.ocg90raw,mins);
  let cre90=null;
  if(pch90!==null&&ocg90!==null)cre90=pch90+ocg90;
  else if(pch90!==null||ocg90!==null){cre90=(pch90||0)+(ocg90||0);flags.push('cre-partial')}

  // Passes C/90 & % Passe (0-100)
  const psc90=getMetricPer90(r,DRES.psc,DRES.psc90,mins);
  const pasaTot=getOptNum(r,DRES.pasa),pscTot=getOptNum(r,DRES.psc);
  const passPctRaw=getOptNum(r,DRES.ppct);
  const passPct=passPctRaw!==null?passPctRaw:(pasaTot!==null&&pasaTot>0&&pscTot!==null?(100*pscTot/pasaTot):null);

  // Possession retention % (0-100) & net /90
  const possConTot=getOptNum(r,DRES.possCon),possPerdTot=getOptNum(r,DRES.possPerd);
  const possCon90=getMetricPer90(r,DRES.possCon,DRES.possCon90,mins);
  const possPerd90=getMetricPer90(r,DRES.possPerd,DRES.possPerd90,mins);
  let possRetPct=null,possNet90=null;
  if(possCon90!==null&&possPerd90!==null){
   possNet90=possCon90-possPerd90;
   if((possCon90+possPerd90)>0)possRetPct=100*possCon90/(possCon90+possPerd90);
  }else if(possConTot!==null&&possPerdTot!==null&&(possConTot+possPerdTot)>0){
   possRetPct=100*possConTot/(possConTot+possPerdTot);
  }

  // Fintas/90 & Sprints/90
  const fnt90=getMetricPer90(r,DRES.f,DRES.fnt90raw,mins);
  const sprints90=getMetricPer90(r,DRES.sprints,DRES.sprints90,mins);

  // Def actions /90 (Des C + Crt + Blq when Blq present)
  const tk90=getMetricPer90(r,DRES.tk,DRES.tk90raw,mins);
  const crt90=getMetricPer90(r,DRES.crt,DRES.crt90raw,mins);
  const blq90=getMetricPer90(r,DRES.blq,DRES.blq90,mins);
  const hasBlq=blq90!==null;
  const def90=(tk90!==null||crt90!==null||blq90!==null)?((tk90||0)+(crt90||0)+(blq90||0)):null;
  if(def90!==null&&!hasBlq)flags.push('def-no-blq');

  // Tackles % with Beta-Binomial k=5 ONLY when numerator + attempts exist
  const tkWon=getOptNum(r,DRES.tk),tkAtt=getOptNum(r,DRES.tkt);
  const tkPctRaw=getOptNum(r,DRES.tkpct);
  let tkPct=null,tkPctSmooth=false;
  if(tkWon!==null&&tkAtt!==null&&tkAtt>0){
   const muRate=((SERIE_A_REF[c]?.tkPct??75)/100);
   tkPct=100*(tkWon+5*muRate)/(tkAtt+5);
   tkPctSmooth=true;
  }else if(tkPctRaw!==null){
   tkPct=tkPctRaw;
  }

  // Aerial % with Beta-Binomial k=5 ONLY when numerator + attempts exist (GK guard if att<3)
  const airWon=getOptNum(r,DRES.cbg),airAtt=getOptNum(r,DRES.cba);
  const airPctRaw=getOptNum(r,DRES.airpct);
  let airPct=null,airPctSmooth=false;
  if(c==='g'&&(airAtt===null||airAtt<3)&&airPctRaw===null){
   airPct=null;
  }else if(airWon!==null&&airAtt!==null&&airAtt>0){
   const muRate=((SERIE_A_REF[c]?.airPct??55)/100);
   airPct=100*(airWon+5*muRate)/(airAtt+5);
   airPctSmooth=true;
  }else if(airPctRaw!==null){
   airPct=airPctRaw;
  }

  // Pressures /90 & %
  const prc90=getMetricPer90(r,DRES.prc,DRES.prc90raw,mins);
  const prWon=getOptNum(r,DRES.prc),prAtt=getOptNum(r,DRES.pr);
  const prPctRaw=getOptNum(r,DRES.prpct);
  const prPct=prPctRaw!==null?prPctRaw:(prWon!==null&&prAtt!==null&&prAtt>0?(100*prWon/prAtt):null);

  // Optional / advanced columns (remPct, crzPct, prog90, finEff90, GK dfPct/xgp90/csPct)
  const remTot=getOptNum(r,DRES.rem),remonTot=getOptNum(r,DRES.remon);
  const remPctRaw=getOptNum(r,DRES.rempct);
  const remPct=remPctRaw!==null?remPctRaw:(remTot!==null&&remTot>=3&&remonTot!==null?(100*remonTot/remTot):null);

  const ctTot=getOptNum(r,DRES.ct),ccTot=getOptNum(r,DRES.cc);
  const crzPctRaw=getOptNum(r,DRES.crpct);
  const crzPct=crzPctRaw!==null?crzPctRaw:(ctTot!==null&&ctTot>=3&&ccTot!==null?(100*ccTot/ctTot):null);

  const prog90=getMetricPer90(r,DRES.prog,null,mins);
  const finEff90=(npg90!==null&&xg90!==null)?(gls90raw!==null?(gls90raw-xg90):(glsTot!==null&&mins>0?((glsTot*90/mins)-xg90):(npg90-xg90))):null;

  const dfPctRaw=getOptNum(r,DRES.dfpct);
  const sofrTot=getOptNum(r,DRES.sofr);
  const dfPct=dfPctRaw!==null?dfPctRaw:(sofrTot!==null&&gms>0?clamp(76-(sofrTot/gms)*12,48,88):null);
  const xgp90=getMetricPer90(r,DRES.xgp,DRES.xgp90,mins);
  const jsgTot=getOptNum(r,DRES.jsg);
  const csPct=(gms>0&&jsgTot!==null)?(jsgTot/gms)*100:null;

  return{
   r,c,mins,gms,
   hasMed:med!==null,
   hasPrc:prc90!==null,
   hasProg:prog90!==null,
   hasFnt:fnt90!==null,
   hasBlq,
   tkPctSmooth,
   airPctSmooth,
   flags,
   vals:{
    med,
    npga90,npgA90:npga90,
    xgxa90,
    cre90,
    psc90,
    passPct,pasPct100:passPct,
    possCon90,possPerd90,possRetPct,possNet90,
    fnt90,
    sprints90,
    def90,
    tkPct,tkPct100:tkPct,
    airPct,airPct100:airPct,
    prc90,
    prPct,prPct100:prPct,
    remPct,remPct100:remPct,
    xa90,
    crzPct,crzPct100:crzPct,
    prog90,
    finEff90,
    dfPct,df:dfPct,
    xgp90,xgp:xgp90,
    csPct:csPct!==null?csPct/100:null,
    csPct100:csPct,
    gls90:npg90,
    xg90,
    ast90,
    con90:null // filled after leagueDist is computed
   }
  };
 };

 // Extract once per player object reference (zero double extraction across pools)
 const extMap=new Map();
 const getExt=r=>{
  if(extMap.has(r))return extMap.get(r);
  const o=extract(r);
  extMap.set(r,o);
  return o;
 };

 const squadRows=squadPoolRaw.filter(r=>parseMins(r.min)>0).map(getExt);
 const marketRows=marketPoolRaw.filter(r=>parseMins(r.min)>0).map(getExt);
 const allImpRows=isLeague?allImp.filter(r=>parseMins(r.min)>0).map(getExt):squadRows;
 const evalRows=[];
 const evalSeen=new Set();
 squadRows.forEach(o=>{if(!evalSeen.has(o.r)){evalSeen.add(o.r);evalRows.push({...o,isMarket:false})}});
 marketRows.forEach(o=>{if(!evalSeen.has(o.r)){evalSeen.add(o.r);evalRows.push({...o,isMarket:true})}});

 // Adaptive Score_Min benchmark (early season: rawMaxMin < 900 -> max(rawMaxMin, 270))
 const rawMaxMinSquad=Math.max(0,...squadRows.map(o=>o.mins));
 const rawMaxMinLeague=Math.max(0,...allImpRows.map(o=>o.mins));
 const isEarlySeason=rawMaxMinSquad>0?rawMaxMinSquad<900:rawMaxMinLeague<900;
 const minBenchSquad=rawMaxMinSquad>=900?rawMaxMinSquad:Math.max(rawMaxMinSquad,270);
 const minBenchLeague=rawMaxMinLeague>=900?rawMaxMinLeague:Math.max(rawMaxMinLeague,270);

 // Compute league distribution (uses full multi-club pool when available, else labeled estimated-fallback)
 const distPool=isLeague?allImpRows:squadRows;
 const leagueDist=computeLeagueDistribution(distPool,minMins,impMode,isLeague);

 // Dataset-level capability flags (evaluated on eligible pool, fallback to all mins>0)
 const flagPool=distPool.filter(o=>o.mins>=minMins).length?distPool.filter(o=>o.mins>=minMins):distPool;
 const outPool=flagPool.filter(o=>o.c!=='g');
 const gkPool=flagPool.filter(o=>o.c==='g');
 const hasProg=outPool.length>0&&(outPool.filter(o=>o.vals.prog90!==null).length/outPool.length)>=0.50;
 const hasBlq=outPool.length>0&&(outPool.filter(o=>o.hasBlq).length/outPool.length)>=0.50;
 const hasPoss=flagPool.length>0&&flagPool.some(o=>o.vals.possCon90!==null||o.vals.possPerd90!==null);
 const hasSprints=outPool.length>0&&outPool.some(o=>o.vals.sprints90!==null);
 const gkAdvCols=['dfPct','xgp90','csPct'].filter(k=>gkPool.length>0&&(gkPool.filter(o=>o.vals[k]!==null).length/gkPool.length)>=0.50);
 const hasGkAdv=gkPool.length>0&&gkAdvCols.length>=2;
 const datasetFlags={hasProg,hasBlq,hasGkAdv,hasPoss,hasSprints,gkAdvPresent:gkAdvCols};

 // Standardized composite CON pillar (z-scale anchored strictly on SERIE_A_REF + leagueDist)
 const getDist=(sec,metric)=>leagueDist.bySector[sec]?.metrics[metric]||{mu:null,sd:MIN_SD[metric]||1,sigmaSource:'estimated-fallback',percentiles:null};
 const fillCon=o=>{
  const v=o.vals,c=o.c;
  const dPsc=getDist(c,'psc90'),dPas=getDist(c,'passPct'),dRet=getDist(c,'possRetPct');
  const res=combineWeightedWithRenorm([
   {key:'psc90',value:scaleSubToZ(v.psc90,dPsc.mu,dPsc.sd,2.0),weight:0.45},
   {key:'passPct',value:scaleSubToZ(v.passPct,dPas.mu,dPas.sd,2.0),weight:0.35},
   {key:'possRetPct',value:scaleSubToZ(v.possRetPct,dRet.mu,dRet.sd,2.0),weight:0.20}
  ]);
  v.con90=res.score;
  o.conCov=res.cov;
 };
 evalRows.forEach(fillCon);

 const map=new Map(),posMap=new Map(),gerMap=new Map(),ovrMap=new Map(),details=new Map();
 const byId=new Map(),squadScores=new Map(),marketScores=new Map();

 // Layer 3: FIFA Radar Pillars & External OVR (45-99) — R4 calibrated: cOvr 0.25/0.55, anchor 73, float rawOvr, compOvr 86/0.85
 const computeFifaProfile=o=>{
  const v=o.vals,c=o.c;
  const cOvr=clamp((o.mins+0.25*M_REF)/(o.mins+0.55*M_REF),0.45,1.0);
  const dampFloat=raw=>(raw===null||!Number.isFinite(raw))?null:clamp(OVR_ANCHOR+cOvr*(raw-OVR_ANCHOR),45,99);
  const compOvr=x=>x>86?86+(x-86)*0.85:x;
  const subRadar=(metric,val)=>{
   const dm=getDist(c,metric);
   return scaleSubToRadar(val,dm.mu,dm.sd,11.5);
  };
  const axisFlags=[...o.flags];
  const axisCov={};

  if(c==='g'){
   const isFb=!hasGkAdv;
   const rRef=isFb?null:subRadar('dfPct',v.dfPct);
   const rXgp=isFb?null:subRadar('xgp90',v.xgp90);
   const rSeg=isFb?null:subRadar('csPct',v.csPct100);
   const rJog=subRadar('passPct',v.passPct);
   const rAer=subRadar('airPct',v.airPct);
   const rCon=subRadar('med',v.med);
   const rawP={REF:rRef,XGP:rXgp,SEG:rSeg,JOG:rJog,AER:rAer,CON:rCon};
   const axesRaw={},axesDamped={},axesDisplay={};
   const pillars=HEX_AXES_GK.map(ax=>{
    const rv=rawP[ax.k];
    const df=dampFloat(rv);
    axesRaw[ax.k]=rv;
    axesDamped[ax.k]=df;
    axesDisplay[ax.k]=df!==null?Math.round(df):null;
    return{...ax,val:axesDisplay[ax.k],raw:rv!==null&&Number.isFinite(rv)?Math.round(rv):null,dampedFloat:df,missing:rv===null};
   });
   if(isFb)axisFlags.push('gk-fallback');
   const w=OVR_WEIGHTS.g;
   // Renormalize over damped FLOATS (for !hasGkAdv, REF/XGP/SEG are null so only available axes contribute)
   const ovrRes=combineWeightedWithRenorm(HEX_AXES_GK.map(ax=>({key:ax.k,value:axesDamped[ax.k],weight:w[ax.k]||0})));
   const ovrRaw=ovrRes.score;
   const ovr=ovrRaw!==null?Math.round(clamp(compOvr(ovrRaw),45,99)):null;
   return{axes:HEX_AXES_GK,pillars,ovr,ovrRaw,cOvr,axesRaw,axesDamped,axesDisplay,axesCov:axisCov,cov:ovrRes.cov,axisCov,flags:axisFlags,gkFallback:isFb,gkNote:isFb?SECTOR_SPEC_GK_FALLBACK.gkNote:''};
  }

  // Outfield 6 axes (HEX_AXES_OUT_V6) — standardized sub-metrics before weighted sum + renorm
  const finRes=combineWeightedWithRenorm([
   {key:'npga90',value:subRadar('npga90',v.npga90),weight:0.45},
   {key:'xgxa90',value:subRadar('xgxa90',v.xgxa90),weight:0.35},
   {key:'remPct',value:subRadar('remPct',v.remPct),weight:0.20}
  ]);
  const criRes=combineWeightedWithRenorm([
   {key:'cre90',value:subRadar('cre90',v.cre90),weight:0.55},
   {key:'xa90',value:subRadar('xa90',v.xa90),weight:0.30},
   {key:'crzPct',value:subRadar('crzPct',v.crzPct),weight:0.15}
  ]);
  const conRes=combineWeightedWithRenorm([
   {key:'psc90',value:subRadar('psc90',v.psc90),weight:0.45},
   {key:'passPct',value:subRadar('passPct',v.passPct),weight:0.35},
   {key:'possRetPct',value:subRadar('possRetPct',v.possRetPct),weight:0.20}
  ]);
  const driRes=combineWeightedWithRenorm([
   {key:'fnt90',value:subRadar('fnt90',v.fnt90),weight:0.65},
   {key:'sprints90',value:subRadar('sprints90',v.sprints90),weight:0.35}
  ]);
  const defRes=combineWeightedWithRenorm([
   {key:'def90',value:subRadar('def90',v.def90),weight:0.45},
   {key:'tkPct',value:subRadar('tkPct',v.tkPct),weight:0.30},
   {key:'airPct',value:subRadar('airPct',v.airPct),weight:0.25}
  ]);
  const intRes=combineWeightedWithRenorm([
   {key:'prc90',value:subRadar('prc90',v.prc90),weight:0.45},
   {key:'med',value:subRadar('med',v.med),weight:0.55}
  ]);
  if(v.prc90===null&&v.med!==null)axisFlags.push('int-med-only');

  axisCov.FIN=finRes.cov;axisCov.CRI=criRes.cov;axisCov.CON=conRes.cov;
  axisCov.DRI=driRes.cov;axisCov.DEF=defRes.cov;axisCov.INT=intRes.cov;

  const rawP={FIN:finRes.score,CRI:criRes.score,CON:conRes.score,DRI:driRes.score,DEF:defRes.score,INT:intRes.score};
  const axesRaw={},axesDamped={},axesDisplay={};
  const pillars=HEX_AXES_OUT_V6.map(ax=>{
   const rv=rawP[ax.k];
   const df=dampFloat(rv);
   axesRaw[ax.k]=rv;
   axesDamped[ax.k]=df;
   axesDisplay[ax.k]=df!==null?Math.round(df):null;
   return{...ax,val:axesDisplay[ax.k],raw:rv!==null&&Number.isFinite(rv)?Math.round(rv):null,dampedFloat:df,missing:rv===null,cov:axisCov[ax.k]};
  });
  const w=OVR_WEIGHTS[c]||OVR_WEIGHTS.mei;
  // Unrounded damped floats directly into OVR -> 1:1 synchronized with radar display
  const ovrRes=combineWeightedWithRenorm(HEX_AXES_OUT_V6.map(ax=>({key:ax.k,value:axesDamped[ax.k],weight:w[ax.k]||0})));
  const ovrRaw=ovrRes.score;
  const ovr=ovrRaw!==null?Math.round(clamp(compOvr(ovrRaw),45,99)):null;
  const avgCov=Object.values(axisCov).reduce((a,cv)=>a+cv.ratio,0)/6;
  return{axes:HEX_AXES_OUT_V6,pillars,ovr,ovrRaw,cOvr,axesRaw,axesDamped,axesDisplay,axesCov:axisCov,cov:{...ovrRes.cov,axisAvgRatio:avgCov},axisCov,flags:axisFlags,gkFallback:false,gkNote:''};
 };

 // Aggregate Z-vector [-2.0, +2.0] into 0-100 raw score (returns null when 0 valid pillars)
 const aggZVec=(zVec,spec,mth)=>{
  const items=[];
  spec.pillars.forEach((p,i)=>{
   const z=zVec[i];
   if(z!==null&&z!==undefined&&Number.isFinite(z)&&p.w>0)items.push({k:p.k,z,w:p.w});
  });
  if(!items.length)return null;
  const sumW=items.reduce((a,x)=>a+x.w,0);
  if(sumW<=0)return null;
  if(mth==='topsis'){
   let dp=0,dm=0;
   items.forEach(x=>{
    const wn=x.w/sumW;
    const v=wn*x.z;
    const vPlus=2.0*wn,vMinus=-2.0*wn;
    dp+=(v-vPlus)**2;
    dm+=(v-vMinus)**2;
   });
   const dPlus=Math.sqrt(dp),dMinus=Math.sqrt(dm);
   return(dPlus+dMinus)>1e-9?clamp((100*dMinus)/(dPlus+dMinus),0,100):50;
  }
  if(mth==='euclidean'){
   let dp=0,md=0;
   items.forEach(x=>{
    const wn=x.w/sumW;
    const v=wn*x.z;
    const vPlus=2.0*wn;
    dp+=(v-vPlus)**2;
    md+=(4.0*wn)**2;
   });
   const dPlus=Math.sqrt(dp),maxDist=Math.sqrt(md);
   return maxDist>1e-9?clamp(100*(1-dPlus/maxDist),0,100):50;
  }
  // 'weighted' default
  const res=combineWeightedWithRenorm(items.map(x=>({key:x.k,value:clamp(50+22*x.z,0,100),weight:x.w})));
  return res.score!==null?clamp(res.score,0,100):null;
 };

 const sectorCounts={},sectorCountsClub={},sectorCountsLeague={};
 let gkFallbackCount=0,covSum=0,covCnt=0;

 SECTORS_ORDER.forEach(sec=>{
  const spec=getSectorSpec(sec,datasetFlags);
  const subClubAll=squadRows.filter(o=>o.c===sec);
  const subClubRef=subClubAll.filter(o=>o.mins>=minMins);
  const subSecEval=evalRows.filter(o=>o.c===sec);
  sectorCounts[sec]=subClubAll.length;
  sectorCountsClub[sec]=subClubAll.length;
  sectorCountsLeague[sec]=distPool.filter(o=>o.c===sec).length;
  if(!subSecEval.length)return;

  // League reference stats (mu fixed at SERIE_A_REF when present; sd floored at MIN_SD)
  const leagueStats={};
  spec.pillars.forEach(p=>{
   if(p.k==='con90'){
    leagueStats[p.k]={mu:0,sd:1.0,n:sectorCountsLeague[sec],sigmaSource:leagueDist.bySector[sec]?.metrics?.psc90?.sigmaSource||'estimated-fallback'};
    return;
   }
   const dm=getDist(sec,p.k);
   const floorSd=MIN_SD[p.k]||1e-3;
   const sd=dm.sd!==null&&Number.isFinite(dm.sd)?Math.max(dm.sd,floorSd):floorSd;
   leagueStats[p.k]={mu:dm.mu,sd,n:dm.n||0,sigmaSource:dm.sigmaSource||'estimated-fallback',muSource:dm.muSource||'unavailable'};
  });

  // Club internal stats ONLY on squadPool eligible peers (subClubRef >= 2), with anti-explosion sd_eff >= 0.50 * sd_liga
  const hasClubRef=subClubRef.length>=2;
  const clubStats={};
  spec.pillars.forEach(p=>{
   if(!hasClubRef){clubStats[p.k]={mu:null,sd:0,sdEff:leagueStats[p.k].sd*0.5,n:0};return}
   const arr=subClubRef.map(o=>o.vals[p.k]).filter(v=>v!==null&&v!==undefined&&Number.isFinite(v));
   if(arr.length<2){clubStats[p.k]={mu:null,sd:0,sdEff:leagueStats[p.k].sd*0.5,n:arr.length};return}
   const mu=arr.reduce((a,b)=>a+b,0)/arr.length;
   const sd=Math.sqrt(arr.reduce((a,b)=>a+(b-mu)**2,0)/(arr.length-1));
   const sdEff=Math.max(sd,0.50*leagueStats[p.k].sd);
   clubStats[p.k]={mu,sd,sdEff,n:arr.length};
  });

  const zLigaOf=o=>spec.pillars.map(p=>{
   const raw=o.vals[p.k];
   if(raw===null||raw===undefined||!Number.isFinite(raw))return null;
   if(p.k==='con90')return clamp(raw,-2.0,2.0);
   const st=leagueStats[p.k];
   return scaleSubToZ(raw,st.mu,st.sd,2.0);
  });

  const zClubOf=o=>spec.pillars.map(p=>{
   if(!hasClubRef||o.isMarket)return null;
   const raw=o.vals[p.k];
   const st=clubStats[p.k];
   if(raw===null||raw===undefined||!Number.isFinite(raw)||st.mu===null||st.sdEff<=0)return null;
   return scaleSubToZ(raw,st.mu,st.sdEff,2.0);
  });

  const muNota=(SERIE_A_REF[sec]&&SERIE_A_REF[sec].med!==null&&SERIE_A_REF[sec].med!==undefined)?SERIE_A_REF[sec].med:6.95;

  subSecEval.forEach(o=>{
   const zLigaVec=zLigaOf(o);
   const zClubVec=zClubOf(o);
   const zLigaBase=zLigaVec.map(z=>z!==null?clamp(50+22*z,0,100):null);
   const zClubBase=zClubVec.map(z=>z!==null?clamp(50+22*z,0,100):null);
   const activeBase=(!o.isMarket&&hasClubRef)?zClubBase:zLigaBase;
   const sectorCov=combineWeightedWithRenorm(spec.pillars.map((p,i)=>({key:p.k,value:zLigaBase[i],weight:p.w}))).cov;

   // Layer 1: Idx Liga & Idx Time -> Idx Pos (no 50/50 blend pulling toward 50)
   const cMin=o.mins>0?o.mins/(o.mins+M_REF):0;
   const idxLigaRaw=aggZVec(zLigaVec,spec,method);
   const idxLiga=idxLigaRaw!==null?Math.round(clamp(48+cMin*(idxLigaRaw-48),0,100)):null;

   const idxTimeRaw=(!o.isMarket&&hasClubRef)?aggZVec(zClubVec,spec,method):null;
   const idxTime=idxTimeRaw!==null?clamp(48+cMin*(idxTimeRaw-48),0,100):null;

   let idxPos=null,idxPosSource='no-data';
   if(o.isMarket){
    idxPos=idxLiga;
    idxPosSource=idxLiga!==null?'market-league':'no-data';
   }else if(hasClubRef&&idxTime!==null){
    idxPos=Math.round(idxTime);
    idxPosSource='club';
   }else{
    idxPos=idxLiga;
    idxPosSource=idxLiga!==null?'league-fallback-n1':'no-data';
   }
   const idxStatus=idxLiga===null?'no-data':'ok';

   // Layer 2: Idx Geral (0.45*Idx_Liga + 0.25*Idx_Pos + 0.20*Score_Nota + 0.10*Score_Min, renorm on nulls)
   const scoreNotaRaw=o.vals.med!==null?clamp(50+((o.vals.med-muNota)/0.65)*45,0,100):null;
   const minBench=o.isMarket?minBenchLeague:minBenchSquad;
   const scoreMinRaw=minBench>0?clamp((o.mins/minBench)*100,0,100):0;

   let idxGeral=null;
   if(idxLiga!==null||idxPos!==null||scoreNotaRaw!==null){
    const gerRes=combineWeightedWithRenorm([
     {key:'idxLiga',value:idxLiga,weight:0.45},
     {key:'idxPos',value:idxPos,weight:0.25},
     {key:'scoreNota',value:scoreNotaRaw,weight:0.20},
     {key:'scoreMin',value:scoreMinRaw,weight:0.10}
    ]);
    idxGeral=gerRes.score!==null?Math.round(clamp(gerRes.score,0,100)):null;
   }
   const mgmt=getMgmtTier(idxGeral);

   // Layer 3: OVR FIFA (45-99) + 6 Standardized Hexagonal Pillars (unrounded floats -> 1:1 sync)
   const fifa=computeFifaProfile(o);
   if(fifa.gkFallback)gkFallbackCount++;
   covSum+=fifa.cov.axisAvgRatio!==undefined?fifa.cov.axisAvgRatio:fifa.cov.ratio;
   covCnt++;

   const det={
    sec:spec.n,secShort:spec.short,cat:o.c,isMarket:o.isMarket,
    pillars:spec.pillars,vals:o.vals,
    norms:activeBase.map(v=>v!==null?v/100:null),
    zScores:activeBase,
    zLiga:zLigaVec,zClub:zClubVec,
    stats:(!o.isMarket&&hasClubRef)?clubStats:leagueStats,
    leagueStats,clubStats,
    idxRaw:idxLigaRaw!==null?Math.round(idxLigaRaw):null,
    idxLigaRaw,idxLiga,idxTime,idxPos,idxPosSource,idxStatus,
    idxGeral,ovr:fifa.ovr,ovrRaw:fifa.ovrRaw,cOvr:fifa.cOvr,sc:idxGeral,
    cMin,scNota:scoreNotaRaw!==null?Math.round(scoreNotaRaw):null,scoreNotaRaw,
    scMin:Math.round(scoreMinRaw),scoreMinRaw,
    mgmt,
    hexAxes:fifa.axes,hexPillars:fifa.pillars,
    axesRaw:fifa.axesRaw,axesDamped:fifa.axesDamped,axesDisplay:fifa.axesDisplay,
    cov:fifa.cov,sectorCov,axisCov:fifa.axisCov,flags:fifa.flags,
    gkFallback:fifa.gkFallback,gkNote:fifa.gkNote,
    lowMin:o.mins<M_REF,belowThr:o.mins<minMins,mins:o.mins
   };

   map.set(o.r,idxGeral);
   posMap.set(o.r,idxPos);
   gerMap.set(o.r,idxGeral);
   ovrMap.set(o.r,fifa.ovr);
   details.set(o.r,det);
   if(o.r.id)byId.set(String(o.r.id),det);
   if(o.isMarket)marketScores.set(o.r,det);
   else squadScores.set(o.r,det);
  });
 });

 let empM=0,estM=0;
 SECTORS_ORDER.forEach(sec=>{
  Object.values(leagueDist.bySector[sec].metrics).forEach(m=>{
   if(m.sigmaSource==='empirical-league')empM++;else estM++;
  });
 });
 const metaV6={
  datasetFlags,
  leagueDist,
  sectorCounts,
  sectorCountsClub,
  sectorCountsLeague,
  sigmaSourceSummary:{empirical:empM,fallback:estM,mode:leagueDist.mode},
  gkFallbackCount,
  avgCoverage:covCnt>0?covSum/covCnt:0,
  isEarlySeason,
  minBenchSquad,
  minBenchLeague,
  mRef:M_REF,
  minMins,
  idxMethod:method||'weighted',
  ovrAnchor:OVR_ANCHOR
 }; return{map,posMap,gerMap,ovrMap,details,byId,squadScores,marketScores,thr:minMins,mRef:M_REF,metaV6};};