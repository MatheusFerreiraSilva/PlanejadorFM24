/* Ponte de 3 Motores — HubBridge (R5 / E3)
 * 100% puro JS (zero DOM, zero React, zero localStorage, estritamente SOMENTE LEITURA).
 * NUNCA muta d, d.vT, d.vS, d._impRev, pe_plans_fm24 ou arrays/objetos de entrada.
 * Escalas permanecem isoladas: [FM v6], [MB TOPSIS], [DEV IOA].
 */
const HubBridge=(()=>{
const normStr=s=>{
if(typeof nz==='function')return nz(s);
return String(s??'')
.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
.toLowerCase()
.replace(/[^a-z0-9]+/g,' ')
.trim();
};

const isFmId=id=>{
if(typeof isRealFmId==='function')return isRealFmId(id);
return/^\d+$/.test(String(id??'').trim());
};

const toAge=v=>{
if(v===null||v===undefined||v==='')return null;
const n=Number(String(v).replace(/[^\d.-]/g,''));
return Number.isFinite(n)&&n>0&&n<65?Math.round(n):null;
};

const isFin=v=>typeof v==='number'&&Number.isFinite(v);

const getRowName=r=>String(r?.name??r?.n??'').trim();
const getRowId=r=>String(r?.id??'').trim();
const getRowClub=r=>String(r?.club??'').trim();
const getRowPos=r=>String(r?.pos??'').trim();
const getRowAge=r=>toAge(r?.age);

/* Extrai lista enxuta de atletas de um dataset Moneyball sem mutar o original */
const flattenMbDataset=mbDataset=>{
if(!mbDataset||typeof mbDataset!=='object')return[];
const names=Array.isArray(mbDataset.sheetNames)?mbDataset.sheetNames:Object.keys(mbDataset.sheets||{});
const out=[];
const canEval=(typeof MBEngine==='object'&&MBEngine&&typeof MBEngine.evaluateSheet==='function');
const canPareto=(typeof MBEngine==='object'&&MBEngine&&typeof MBEngine.computeParetoAnalysis==='function');
for(const sName of names){
const sheet=mbDataset.sheets?.[sName];
if(!sheet||sheet.isTeam||!Array.isArray(sheet.rows)||!sheet.rows.length)continue;
let rows=sheet.rows;
let paretoMap=null;
if(canEval){
try{
const ev=MBEngine.evaluateSheet(sheet,{});
rows=Array.isArray(ev?.rows)?ev.rows:rows;
if(canPareto){
const par=MBEngine.computeParetoAnalysis(rows,{},'');
if(Array.isArray(par?.points)){
paretoMap=new Map(par.points.map(p=>[String(p.id),p]));
}
}
}catch(e){}
}
for(const r of rows){
const id=getRowId(r),name=getRowName(r);
if(!name)continue;
const pInfo=paretoMap?paretoMap.get(id):null;
const score=isFin(r?.score)?r.score:(isFin(r?.topsisScore)?r.topsisScore:null);
out.push({
id,
name,
club:getRowClub(r),
pos:getRowPos(r),
age:getRowAge(r),
sheetName:sName,
score,
topsisScore:isFin(r?.topsisScore)?r.topsisScore:score,
trifecta:!!(pInfo?.isTrifecta||r?.isTrifecta||r?.trifecta),
elite:!!(pInfo?.isElite||r?.isElite||r?.elite),
rawRef:r
});
}
}
return out;
};

/* Extrai lista enxuta de atletas de um dataset Desenvolvimento sem mutar o original */
const flattenDevDataset=devDataset=>{
if(!devDataset||typeof devDataset!=='object')return[];
const names=Array.isArray(devDataset.sheetNames)?devDataset.sheetNames:Object.keys(devDataset.sheets||{});
const out=[];
for(const sName of names){
const sheet=devDataset.sheets?.[sName];
if(!sheet||!Array.isArray(sheet.rows)||!sheet.rows.length)continue;
for(const r of sheet.rows){
const id=getRowId(r),name=getRowName(r);
if(!name)continue;
out.push({
id,
name,
club:getRowClub(r),
pos:getRowPos(r),
age:getRowAge(r),
sheetName:sName,
j:isFin(r?.j)?r.j:null,
ioa:isFin(r?.ioa)?r.ioa:null,
ab:isFin(r?.ab)?r.ab:null,
ae:isFin(r?.ae)?r.ae:null,
abSource:r?.abSource||'missing',
rawRef:r
});
}
}
return out;
};

/* Matching seguro de identidade (ZERO sobrenome isolado, ZERO vínculo em ambiguidade):
 * 1) ID FM numérico idêntico (isRealFmId).
 * 2) Nome completo normalizado idêntico com >=2 tokens + idade (|Δ| <= 1 se ambos presentes),
 *    ou nome completo único quando idade ausente. Se >1 candidato → ambiguous: true.
 */
const matchOnePool=(target,pool)=>{
if(!target||!Array.isArray(pool)||!pool.length)return{hit:null,method:null,ambiguous:false,candidates:[]};
const tid=getRowId(target);
const tName=normStr(getRowName(target));
const tAge=getRowAge(target);
const tTokens=tName?tName.split(' ').filter(Boolean):[];

/* Prioridade 1: ID FM real */
if(isFmId(tid)){
const idHits=pool.filter(c=>isFmId(getRowId(c))&&getRowId(c)===tid);
if(idHits.length===1)return{hit:idHits[0],method:'id-fm',ambiguous:false,candidates:idHits};
if(idHits.length>1)return{hit:null,method:null,ambiguous:true,candidates:idHits};
}

/* Rejeita nome vazio ou apenas 1 token (nunca faz match por sobrenome isolado!) */
if(!tName||tTokens.length<2){
return{hit:null,method:null,ambiguous:false,candidates:[]};
}

const exactNameHits=pool.filter(c=>normStr(getRowName(c))===tName);
if(!exactNameHits.length){
return{hit:null,method:null,ambiguous:false,candidates:[]};
}
if(exactNameHits.length===1){
const only=exactNameHits[0];
const cAge=getRowAge(only);
if(tAge!==null&&cAge!==null&&Math.abs(tAge-cAge)>1){
return{hit:null,method:null,ambiguous:false,candidates:[]};
}
return{hit:only,method:'nome+idade',ambiguous:false,candidates:exactNameHits};
}
/* >1 homônimo: tenta desambiguar apenas por idade (|Δ| <= 1) com unicidade estrita */
if(tAge!==null){
const byAge=exactNameHits.filter(c=>{
const cAge=getRowAge(c);
return cAge!==null&&Math.abs(tAge-cAge)<=1;
});
if(byAge.length===1){
return{hit:byAge[0],method:'nome+idade',ambiguous:false,candidates:byAge};
}
if(byAge.length>1){
return{hit:null,method:null,ambiguous:true,candidates:byAge};
}
}
return{hit:null,method:null,ambiguous:true,candidates:exactNameHits};
};

/* Índice unificado somente-leitura para busca rápida e painéis integrados */
const buildUnifiedIndex=({fmPlayers=[],mbDataset=null,devDataset=null,mbFlat=null,devFlat=null,scoresObj=null}={})=>{
const out=[];
const fmArr=Array.isArray(fmPlayers)?fmPlayers:[];
for(const p of fmArr){
const name=getRowName(p);
if(!name)continue;
const det=typeof getDet==='function'?getDet(scoresObj,p):null;
const ovr=isFin(det?.ovr)?det.ovr:null;
const geral=isFin(det?.idxGeral)?det.idxGeral:null;
out.push({
motor:'fm',
badge:'Elenco',
id:getRowId(p)||name,
name,
club:getRowClub(p),
pos:getRowPos(p),
age:getRowAge(p),
metricLabel:det?.isMarket?'OVR (Merc.)':'OVR',
metricVal:ovr,
subMetric:geral!==null?`Geral ${geral}`:'',
rawRef:p
});
}
const mbArr=Array.isArray(mbFlat)?mbFlat:flattenMbDataset(mbDataset);
for(const m of mbArr){
out.push({
motor:'mb',
badge:'Mercado',
id:m.id||m.name,
name:m.name,
club:m.club,
pos:m.pos,
age:m.age,
sheetName:m.sheetName||'',
metricLabel:'Nota',
metricVal:m.score,
subMetric:m.trifecta?'Achado':(m.elite?'Elite':m.sheetName||''),
rawRef:m.rawRef
});
}
const devArr=Array.isArray(devFlat)?devFlat:flattenDevDataset(devDataset);
for(const dv of devArr){
out.push({
motor:'dev',
badge:'Desenvolvimento',
id:dv.id||dv.name,
name:dv.name,
club:dv.club,
pos:dv.pos,
age:dv.age,
sheetName:dv.sheetName||'',
metricLabel:'Teto',
metricVal:dv.ab,
subMetric:dv.ioa!==null?`Oportun. ${dv.ioa.toFixed(1)}`:(dv.j!==null?`Base ${dv.j.toFixed(1)}`:''),
rawRef:dv.rawRef
});
}
return out;
};

/* Encontra correspondências cruzadas seguras entre [FM v6], [MB TOPSIS] e [DEV IOA] */
const findCrossMatches=(target,{fmPlayers=[],mbDataset=null,devDataset=null,mbFlat=null,devFlat=null,scoresObj=null}={})=>{
const fmArr=(Array.isArray(fmPlayers)?fmPlayers:[]).map(p=>({
id:getRowId(p),
name:getRowName(p),
club:getRowClub(p),
pos:getRowPos(p),
age:getRowAge(p),
det:typeof getDet==='function'?getDet(scoresObj,p):null,
rawRef:p
}));
const mbArr=Array.isArray(mbFlat)?mbFlat:flattenMbDataset(mbDataset);
const devArr=Array.isArray(devFlat)?devFlat:flattenDevDataset(devDataset);

const fmRes=matchOnePool(target,fmArr);
const mbRes=matchOnePool(target,mbArr);
const devRes=matchOnePool(target,devArr);

const method=mbRes.method||devRes.method||fmRes.method||null;
const ambiguous=!!(fmRes.ambiguous||mbRes.ambiguous||devRes.ambiguous);

return{
fm:fmRes.hit,
mb:mbRes.hit,
dev:devRes.hit,
matchMethod:method,
ambiguous,
fmAmbiguous:fmRes.ambiguous,
mbAmbiguous:mbRes.ambiguous,
devAmbiguous:devRes.ambiguous,
candidates:{
fm:fmRes.ambiguous?fmRes.candidates:[],
mb:mbRes.ambiguous?mbRes.candidates:[],
dev:devRes.ambiguous?devRes.candidates:[]
}
};
};

/* Transforma computeBudgetSummary (06-finance-shared-ui.js) em steps exatos do WaterfallBridgeSVG */
const buildBudgetBridgeSteps=(budgetSummary,{cur='€'}={})=>{
if(!budgetSummary||typeof budgetSummary!=='object')return[];
const base=isFin(budgetSummary.verbaTransfAtual)?budgetSummary.verbaTransfAtual:0;
const vendas=isFin(budgetSummary.verbaVendasRetida)?Math.max(0,budgetSummary.verbaVendasRetida):0;
const taxasEmp=isFin(budgetSummary.loanFeeTotal)?Math.max(0,budgetSummary.loanFeeTotal):0;
const compras=isFin(budgetSummary.buyFeeTotal)?Math.max(0,budgetSummary.buyFeeTotal):0;
const total=isFin(budgetSummary.caixaTransferenciasProjetado)
?budgetSummary.caixaTransferenciasProjetado
:(base+vendas+taxasEmp-compras);
const steps=[
{key:'base',label:'Caixa Atual',delta:base,kind:'base',cur}
];
if(vendas>0)steps.push({key:'vendas',label:`Vendas (${Math.round(budgetSummary.pctRet??0)}%)`,delta:vendas,kind:'inc',cur});
if(taxasEmp>0)steps.push({key:'emp',label:'Taxas Emp.',delta:taxasEmp,kind:'inc',cur});
if(compras>0)steps.push({key:'compras',label:'Compras',delta:-compras,kind:'dec',cur});
steps.push({key:'total',label:'Caixa Projetado',delta:total,kind:'total',cur});
return steps;
};

/* Agrupa categorias reais (>0) em segmentos para RingDonutSVG com teto maxSlices */
const buildCompositionSegments=(items,{maxSlices=6,palette=['#38bdf8','#34d399','#fbbf24','#c084fc','#fb7185','#60a5fa','#94a3b8']}={})=>{
const valid=(Array.isArray(items)?items:[])
.map((it,i)=>({
key:String(it?.key||`item-${i}`),
label:String(it?.label||`Grupo ${i+1}`),
value:Number(it?.value),
color:it?.color||null
}))
.filter(it=>Number.isFinite(it.value)&&it.value>0)
.sort((a,b)=>b.value-a.value);

if(!valid.length)return[];
const cap=Math.max(2,Math.floor(Number(maxSlices)||6));
let chosen=valid;
if(valid.length>cap){
const head=valid.slice(0,cap-1);
const tailVal=valid.slice(cap-1).reduce((acc,x)=>acc+x.value,0);
chosen=[...head,{key:'outros',label:'Outros',value:tailVal,color:'#64748b'}];
}
return chosen.map((it,i)=>({
key:it.key,
label:it.label,
value:it.value,
color:it.color||palette[i%palette.length]
}));
};

return Object.freeze({
flattenMbDataset,
flattenDevDataset,
matchOnePool,
buildUnifiedIndex,
findCrossMatches,
buildBudgetBridgeSteps,
buildCompositionSegments
});
})();
