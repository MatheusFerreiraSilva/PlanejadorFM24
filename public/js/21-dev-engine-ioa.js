/* Motor [DEV IOA] — Desenvolvimento de Jogadores (FLU SCOUT 7.5.1) — R4 / E2
 * 100% puro JS (zero DOM, zero React, zero Chart.js, zero localStorage).
 * Fórmula travada AB (.ai-docs/10-protocolo-moneyball-dev.md):
 *   const fatorCons = 0.97 + 0.03 * (Math.min(20, Cons) / 20);
 *   const AB = J_sobre_CP_col_R * fatorCons + 0.15 * AA;
 */
const DevEngine=(()=>{
const GOLDEN_EXPECTED=Object.freeze({
name:'Sutton-Bangura',
nameKey:'sutton bangura',
J:61.24,
AB:101.88,
tolerance:0.01
});

const DEFAULT_CONFIG=Object.freeze({
minMins:180,
saveDate:''
});

const RE_NA=/^(?:-|—|–|n\/?a|null|undefined|#n\/a|#value!|#div\/0!|#ref!|#name\?|nan|\s*)$/i;

const normKey=str=>String(str??'')
.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
.toLowerCase()
.replace(/[^a-z0-9]+/g,' ')
.trim();

const stripNbsp=str=>String(str??'').replace(/[\u00A0\u2007\u202F]/g,' ').trim();

const computeUtf8Bytes=val=>{
try{
const str=typeof val==='string'?val:JSON.stringify(val??null);
if(typeof TextEncoder==='function')return new TextEncoder().encode(str).length;
return str.length;
}catch(e){return 0;}
};

const colLetterFromIndex=idx=>{
let n=idx+1,s='';
while(n>0){const rem=(n-1)%26;s=String.fromCharCode(65+rem)+s;n=Math.floor((n-1)/26);}
return s;
};

/* Parser numérico seguro para PT-BR ("61,24", "1.250,50", "0,125") e EN ("1,250.50", "50,000") */
const parseDevNum=raw=>{
if(raw===null||raw===undefined)return null;
if(typeof raw==='number')return Number.isFinite(raw)?raw:null;
let s=stripNbsp(raw);
if(!s||RE_NA.test(s))return null;
s=s.replace(/%/g,'').trim();
if(!/\d/.test(s))return null;
s=s.replace(/(?<![.,\d])([1-9]\d{0,2}(?:,\d{3})+)(\.\d+)?(?![,\d])/g,(_,i,d)=>i.replace(/,/g,'')+(d||''));
if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)){
s=s.replace(/\./g,'').replace(',','.');
}else if(/^-?\d+,\d+$/.test(s)){
s=s.replace(',','.');
}else if(s.includes(',')&&s.includes('.')){
s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
}
const v=parseFloat(s);
return Number.isFinite(v)?v:null;
};

const parseMinutes=raw=>{
const v=parseDevNum(raw);
if(v===null||v<0)return 0;
return Math.round(v);
};

/* Fórmula travada de consistência e AB — ZERO invenção de defaults */
const computeFatorCons=cons=>{
if(typeof cons!=='number'||!Number.isFinite(cons)||cons<0)return null;
return 0.97+0.03*(Math.min(20,cons)/20);
};

const computeAB=({jSobreCp,cons,aa}={})=>{
const missingInputs=[];
const hasJcp=typeof jSobreCp==='number'&&Number.isFinite(jSobreCp);
const hasCons=typeof cons==='number'&&Number.isFinite(cons)&&cons>=0;
const hasAA=typeof aa==='number'&&Number.isFinite(aa);
if(!hasJcp)missingInputs.push('J_sobre_CP');
if(!hasCons)missingInputs.push('Cons');
if(!hasAA)missingInputs.push('AA');
const fatorCons=hasCons?computeFatorCons(cons):null;
if(missingInputs.length){
return{ab:null,fatorCons,missingInputs};
}
const ab=jSobreCp*fatorCons+0.15*aa;
return{ab:Number.isFinite(ab)?ab:null,fatorCons,missingInputs:[]};
};

/* Descoberta dinâmica de colunas — sem índices fixos hardcoded */
const ROLE_PATTERNS=Object.freeze({
uid:[/^u?id$/,/^id\s*fm$/,/^fm\s*id$/],
name:[/^nome$/,/^jogador$/,/^player$/,/^name$/,/^atleta$/],
club:[/^clube$/,/^club$/,/^equipa$/,/^equipe$/,/^time$/,/^team$/],
pos:[/^pos(?:ic(?:ao)?)?$/,/^position$/,/^pos\.?$/,/^melhor\s*pos/],
age:[/^idade$/,/^age$/,/^id\.?$/],
nat:[/^nac(?:ionalidade)?$/,/^nat\.?$/,/^pais$/,/^country$/],
mins:[/^min(?:utos)?$/,/^mins?\.?$/,/^minutos\s+jogados$/,/^minutes$/],
games:[/^jog(?:os)?$/,/^jgs$/,/^apps$/,/^partidas$/],
rating:[/classif/,/^av\s*rat$/,/^nota$/,/^rating$/],
ca:[/^c\s*\.?\s*a\s*\.?$/,/^capacidade\s*atual$/,/^current\s*ability$/],
cp:[/^c\s*\.?\s*p\s*\.?$/,/^capacidade\s*potencial$/,/^potencial\s*cp$/,/^potential\s*ability$/,/^pa$/],
cons:[/^cons(?:ist(?:encia)?)?$/,/^consistency$/],
jSobreCp:[/^j\s*(?:sobre|\/|of|em|x)?\s*c\s*\.?\s*p\.?$/,/^j\s*cp$/,/^j_cp$/,/^j\s*col\s*r$/],
j:[/^j$/,/^indice\s*j$/,/^indice\s*base\s*j?$/,/^col(?:una)?\s*j$/,/^base\s*j$/],
ioa:[/^ioa$/,/\bioa\b/,/evolucao\s*ioa/,/aproveitamento/],
aa:[/^aa$/,/^col(?:una)?\s*aa$/,/^indice\s*aa$/],
ab:[/^ab$/,/^col(?:una)?\s*ab$/,/^potencial\s*ab$/,/^ab\s*excel$/,/^ab\s*ajust/],
ae:[/^ae$/,/^col(?:una)?\s*ae$/,/^indicador\s*ae$/,/^projecao\s*ae$/]
});

const HEADER_SCORE_TOKENS=['nome','jogador','atleta','player','idade','age','pos','min','ioa','cons','cp','ca','ab','ae','aa','clube','nota','classif'];

const detectHeaderRow=rows=>{
const limit=Math.min(15,Array.isArray(rows)?rows.length:0);
let bestIdx=0,bestScore=-1;
for(let r=0;r<limit;r++){
const row=rows[r];
if(!Array.isArray(row))continue;
let nonEmpty=0,strCells=0,tokHits=0;
for(const cell of row){
const s=stripNbsp(cell);
if(!s)continue;
nonEmpty++;
if(typeof cell==='string'||/[a-zA-ZÀ-ÿ]/.test(s))strCells++;
const nk=normKey(s);
if(HEADER_SCORE_TOKENS.some(t=>nk===t||nk.includes(t)))tokHits++;
}
const score=tokHits*5+strCells*1.1+nonEmpty*0.2;
if(nonEmpty>=2&&score>bestScore){bestScore=score;bestIdx=r;}
}
return bestIdx;
};

const classifyColRole=header=>{
const nk=normKey(header);
if(!nk)return null;
for(const[role,pats] of Object.entries(ROLE_PATTERNS)){
if(pats.some(re=>re.test(nk)))return role;
}
return null;
};

const makeSynIdLocal=(name,club='',age='')=>{
if(typeof makeSynId==='function')return makeSynId(name,club,age);
const raw=`${normKey(name)}|${normKey(club)}|${String(age??'').trim()}`;
let h=5381;
for(let i=0;i<raw.length;i++){h=((h<<5)+h)+raw.charCodeAt(i);h=h>>>0;}
return'syn-dev-'+h.toString(36);
};

const isRealFmIdLocal=id=>{
if(typeof isRealFmId==='function')return isRealFmId(id);
return/^\d{4,}$/.test(String(id??'').trim());
};

/* Auditoria compacta de fórmulas Excel (não grava dicionário bruto no HubDB) */
const buildFormulaAudit=formulas=>{
const entries=Object.entries(formulas||{});
if(!entries.length){
return{
hasExcelFormulas:false,
formulaCount:0,
hasJFormula:false,
hasIOAFormula:false,
hasABFormula:false,
hasAEFormula:false,
sampleFormulas:[],
note:'Sem fórmulas Excel detectadas (CSV/TSV ou planilha sem fórmulas); cálculo integral em JavaScript.'
};
}
const matchCol=letter=>entries.filter(([addr])=>addr.replace(/\d+/g,'').toUpperCase()===letter);
const jHits=matchCol('J');
const abHits=matchCol('AB');
const aeHits=matchCol('AE');
const ioaHits=entries.filter(([,f])=>/IOA/i.test(String(f||'')));
const sample=[...jHits.slice(0,3),...abHits.slice(0,4),...aeHits.slice(0,3)].map(([addr,f])=>({addr,formula:String(f).slice(0,160)}));
if(!sample.length){
entries.slice(0,6).forEach(([addr,f])=>sample.push({addr,formula:String(f).slice(0,160)}));
}
return{
hasExcelFormulas:true,
formulaCount:entries.length,
hasJFormula:jHits.length>0,
hasIOAFormula:ioaHits.length>0,
hasABFormula:abHits.length>0,
hasAEFormula:aeHits.length>0,
sampleFormulas:sample,
note:'Fórmulas lidas apenas para auditoria. O motor [DEV IOA] nunca confia em células cacheadas e preserva J e IOA intactos.'
};
};

const buildSheetFromRows=(rawSheetName,rawRows=[],formulas={})=>{
const headerRowIdx=detectHeaderRow(rawRows);
const headerRow=Array.isArray(rawRows[headerRowIdx])?rawRows[headerRowIdx]:[];
const colCount=Math.max(headerRow.length,...rawRows.slice(headerRowIdx+1).map(r=>Array.isArray(r)?r.length:0),0);

const headers=[];
const usedHeaders=new Map();
for(let i=0;i<colCount;i++){
const rawH=stripNbsp(headerRow[i]);
let h=rawH||`Col_${colLetterFromIndex(i)}`;
const dup=usedHeaders.get(h)||0;
if(dup>0)h=`${h} (${dup+1})`;
usedHeaders.set(rawH||`Col_${colLetterFromIndex(i)}`,dup+1);
headers.push(h);
}

const roleMap={};
headers.forEach((h,i)=>{
const role=classifyColRole(h);
if(role&&roleMap[role]===undefined)roleMap[role]=i;
});

/* Fallback honesto por letra de coluna apenas se papel canônico não foi nomeado E o cabeçalho é literal */
headers.forEach((h,i)=>{
const letter=colLetterFromIndex(i);
const nk=normKey(h);
if(roleMap.cp===undefined&&letter==='R'&&/^(r|c p|cp|potencial)$/.test(nk))roleMap.cp=i;
if(roleMap.j===undefined&&letter==='J'&&/^(j|indice j|base)$/.test(nk))roleMap.j=i;
if(roleMap.aa===undefined&&letter==='AA'&&/^aa$/.test(nk))roleMap.aa=i;
if(roleMap.ab===undefined&&letter==='AB'&&/^ab$/.test(nk))roleMap.ab=i;
if(roleMap.ae===undefined&&letter==='AE'&&/^ae$/.test(nk))roleMap.ae=i;
});

const getCell=(row,role)=>{
const idx=roleMap[role];
if(idx===undefined||!Array.isArray(row))return null;
return row[idx]??null;
};

const rows=[];
const skipLog=[];
const seenKeys=new Set();

for(let r=headerRowIdx+1;r<rawRows.length;r++){
const arr=rawRows[r];
if(!Array.isArray(arr)||!arr.some(c=>stripNbsp(c)!==''))continue;
const rawName=stripNbsp(getCell(arr,'name'));
if(!rawName||RE_NA.test(rawName)){
skipLog.push({row:r+1,name:rawName||'(vazio)',reason:'Nome ausente ou placeholder'});
continue;
}
if(/^(m[eé]dia|total|resumo|legenda|header)$/i.test(normKey(rawName))){
skipLog.push({row:r+1,name:rawName,reason:'Linha de resumo/cabeçalho'});
continue;
}
const rawUid=stripNbsp(getCell(arr,'uid'));
const club=stripNbsp(getCell(arr,'club'));
const pos=stripNbsp(getCell(arr,'pos'));
const nat=stripNbsp(getCell(arr,'nat'));
const age=parseDevNum(getCell(arr,'age'));
const mins=parseMinutes(getCell(arr,'mins'));
const games=parseDevNum(getCell(arr,'games'));
const rating=parseDevNum(getCell(arr,'rating'));

const idFm=isRealFmIdLocal(rawUid);
const id=idFm?rawUid:makeSynIdLocal(rawName,club,age??'');
const dedupKey=idFm?`fm:${id}`:`syn:${normKey(rawName)}|${normKey(club)}|${age??''}`;
if(seenKeys.has(dedupKey)){
skipLog.push({row:r+1,name:rawName,reason:'Registro duplicado'});
continue;
}
seenKeys.add(dedupKey);

const ca=parseDevNum(getCell(arr,'ca'));
const cp=parseDevNum(getCell(arr,'cp'));
const cons=parseDevNum(getCell(arr,'cons'));
const aa=parseDevNum(getCell(arr,'aa'));
const jRaw=parseDevNum(getCell(arr,'j'));
const jSobreCpRaw=parseDevNum(getCell(arr,'jSobreCp'));
const ioa=parseDevNum(getCell(arr,'ioa'));
const abExcel=parseDevNum(getCell(arr,'ab'));
const ae=parseDevNum(getCell(arr,'ae'));

const abCalcObj=computeAB({jSobreCp:jSobreCpRaw,cons,aa});
const missingInputs=abCalcObj.missingInputs.slice();
if(jRaw===null)missingInputs.push('J');
if(ioa===null)missingInputs.push('IOA');

const abFinal=abCalcObj.ab!==null?abCalcObj.ab:null;
const abDisplay=abFinal!==null?abFinal:abExcel;
const abSource=abFinal!==null?'formula-js':(abExcel!==null?'excel-cached':'missing');
const abDiff=(abFinal!==null&&abExcel!==null)?(abFinal-abExcel):null;
const gap=(abDisplay!==null&&jRaw!==null)?(abDisplay-jRaw):null;

rows.push({
id,
idSource:idFm?'fm':'syn',
name:rawName,
club,
pos,
nat,
age:age!==null?Math.round(age):null,
mins,
games:games!==null?Math.round(games):null,
rating,
ca,
cp,
cons,
aa,
j:jRaw,
jSobreCp:jSobreCpRaw,
ioa,
abCalc:abFinal,
abExcel,
ab:abDisplay,
abSource,
abDiff,
fatorCons:abCalcObj.fatorCons,
ae,
gap,
missingInputs
});
}

const colCoverage=headers.map((h,i)=>{
let nonNull=0;
for(let r=headerRowIdx+1;r<rawRows.length;r++){
const arr=rawRows[r];
if(!Array.isArray(arr))continue;
const v=arr[i];
if(v!==null&&v!==undefined&&stripNbsp(v)!==''&&!RE_NA.test(stripNbsp(v)))nonNull++;
}
const total=Math.max(0,rawRows.length-headerRowIdx-1);
const role=Object.entries(roleMap).find(([,idx])=>idx===i)?.[0]||null;
return{
idx:i,
letter:colLetterFromIndex(i),
header:h,
role,
nonNull,
total,
pct:total?Math.round((nonNull/total)*100):0,
allNull:total>0&&nonNull===0
};
});

return{
name:String(rawSheetName||'Desenvolvimento').trim(),
headerRowIdx,
headers,
roleMap,
rows,
skipLog,
colCoverage,
formulaAudit:buildFormulaAudit(formulas)
};
};

const ingestWorkbook=parsedWb=>{
const sheets={};
const discoveredNames=[];
const skippedSheets=[];
const rawSheets=parsedWb?.sheets||{};
const names=Array.isArray(parsedWb?.sheetNames)?parsedWb.sheetNames:Object.keys(rawSheets);

for(const sName of names){
const raw=rawSheets[sName];
if(!raw||!Array.isArray(raw.rows)||raw.rows.length<2){
skippedSheets.push({name:sName,reason:'Aba vazia ou com menos de 2 linhas'});
continue;
}
const built=buildSheetFromRows(sName,raw.rows,raw.formulas||{});
if(!built.rows.length){
skippedSheets.push({name:sName,reason:'Nenhuma linha válida de atleta'});
continue;
}
sheets[built.name]=built;
discoveredNames.push(built.name);
}

const totalRows=discoveredNames.reduce((acc,n)=>acc+(sheets[n]?.rows?.length||0),0);
const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);
return{
id:`dev-${stamp}`,
motor:'dev',
sourceFile:parsedWb?.fileName||'Desenvolvimento',
sourceType:parsedWb?.sourceType||'spreadsheet',
encoding:parsedWb?.encoding||'utf-8',
importedAt:new Date().toISOString(),
sheetNames:discoveredNames,
skippedSheets,
totalRows,
sheets
};
};

const checkGoldenTest=rows=>{
const list=Array.isArray(rows)?rows:[];
const hit=list.find(r=>{
const nk=normKey(r?.name||'');
return nk===GOLDEN_EXPECTED.nameKey||nk.includes('sutton bangura');
});
if(!hit){
return{
status:'pending',
found:false,
expected:{...GOLDEN_EXPECTED},
actual:null,
diffJ:null,
diffAB:null,
message:`Atleta ${GOLDEN_EXPECTED.name} não encontrado nesta base — Golden Test PENDENTE DE FIXTURE REAL.`
};
}
const actualJ=typeof hit.j==='number'&&Number.isFinite(hit.j)?hit.j:null;
const actualAB=typeof hit.abCalc==='number'&&Number.isFinite(hit.abCalc)?hit.abCalc:(typeof hit.ab==='number'&&Number.isFinite(hit.ab)?hit.ab:null);
const diffJ=actualJ!==null?Math.abs(actualJ-GOLDEN_EXPECTED.J):null;
const diffAB=actualAB!==null?Math.abs(actualAB-GOLDEN_EXPECTED.AB):null;
const passJ=diffJ!==null&&diffJ<=GOLDEN_EXPECTED.tolerance;
const passAB=diffAB!==null&&diffAB<=GOLDEN_EXPECTED.tolerance;
const status=(actualJ===null||actualAB===null)?'incomplete':(passJ&&passAB?'pass':'fail');
return{
status,
found:true,
playerName:hit.name,
abSource:hit.abSource,
expected:{...GOLDEN_EXPECTED},
actual:{J:actualJ,AB:actualAB,fatorCons:hit.fatorCons,cons:hit.cons,aa:hit.aa,jSobreCp:hit.jSobreCp},
diffJ,
diffAB,
passJ,
passAB,
message:status==='pass'
?`Golden Test APROVADO para ${hit.name}: J=${actualJ.toFixed(2)} (Δ ${diffJ.toFixed(3)}), AB=${actualAB.toFixed(2)} (Δ ${diffAB.toFixed(3)}).`
:status==='incomplete'
?`Atleta ${hit.name} encontrado, mas faltam insumos numéricos (J=${actualJ??'null'}, AB=${actualAB??'null'}).`
:`Divergência em ${hit.name}: J=${actualJ.toFixed(2)} (esp. ${GOLDEN_EXPECTED.J.toFixed(2)}), AB=${actualAB.toFixed(2)} (esp. ${GOLDEN_EXPECTED.AB.toFixed(2)}).`
};
};

const evaluateSheet=(sheetData,cfgInput={})=>{
const cfg={...DEFAULT_CONFIG,...(cfgInput||{})};
const minMins=Math.max(0,Number(cfg.minMins)||0);
const rawRows=Array.isArray(sheetData?.rows)?sheetData.rows:[];
const rows=rawRows.map(r=>({
...r,
lowSample:(Number(r.mins)||0)<minMins
}));

const alerts=[];
rows.forEach(r=>{
if(r.abDiff!==null&&Math.abs(r.abDiff)>GOLDEN_EXPECTED.tolerance){
alerts.push({kind:'bad',code:'ab-diff',playerId:r.id,name:r.name,text:`Divergência AB JS vs Excel: ${r.abDiff>0?'+':''}${r.abDiff.toFixed(3)} (${r.abCalc?.toFixed(2)} vs ${r.abExcel?.toFixed(2)}).`});
}
if(r.missingInputs&&r.missingInputs.length>0){
alerts.push({kind:'warn',code:'missing',playerId:r.id,name:r.name,text:`Campos ausentes (mantidos null): ${r.missingInputs.join(', ')}.`});
}
if(r.gap!==null&&r.gap>=15&&!r.lowSample){
alerts.push({kind:'ok',code:'upside',playerId:r.id,name:r.name,text:`Margem alta de evolução (AB − J = +${r.gap.toFixed(2)} pts).`});
}
if(r.ca!==null&&r.cp!==null&&(r.cp-r.ca)<=5&&r.cp>=r.ca){
alerts.push({kind:'info',code:'ceiling',playerId:r.id,name:r.name,text:`Próximo ao teto C.P. (CA ${r.ca} / CP ${r.cp}).`});
}
if(r.lowSample){
alerts.push({kind:'info',code:'low-mins',playerId:r.id,name:r.name,text:`Amostra curta (${r.mins} min < ${minMins} min).`});
}
});

const golden=checkGoldenTest(rows);
const numVals=k=>rows.map(r=>r[k]).filter(v=>typeof v==='number'&&Number.isFinite(v));
const avgOf=arr=>arr.length?Math.round((arr.reduce((a,b)=>a+b,0)/arr.length)*100)/100:null;
const jVals=numVals('j'),ioaVals=numVals('ioa'),abVals=numVals('ab'),aeVals=numVals('ae'),gapVals=numVals('gap');

return{
sheetName:sheetData?.name||'',
rows,
alerts,
golden,
stats:{
count:rows.length,
eligibleCount:rows.filter(r=>!r.lowSample).length,
lowSampleCount:rows.filter(r=>r.lowSample).length,
formulaAbCount:rows.filter(r=>r.abSource==='formula-js').length,
avgJ:avgOf(jVals),
avgIOA:avgOf(ioaVals),
avgAB:avgOf(abVals),
avgAE:avgOf(aeVals),
avgGap:avgOf(gapVals),
diffCount:rows.filter(r=>r.abDiff!==null&&Math.abs(r.abDiff)>GOLDEN_EXPECTED.tolerance).length
}
};
};

/* Construção de séries de trajetória a partir de snapshots reais (null quebra a linha) */
const buildTrajectorySeries=(snapshots,playerIds,metricKey='ab',palette=['#38bdf8','#34d399','#fbbf24','#fb7185','#c084fc'])=>{
const sorted=(Array.isArray(snapshots)?snapshots:[]).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
const ids=(Array.isArray(playerIds)?playerIds:[]).map(String);
return ids.map((pid,idx)=>{
let label=pid;
const points=sorted.map(snap=>{
const arr=snap?.payload?.rows||[];
const hit=arr.find(r=>String(r.id)===pid);
if(hit&&hit.name)label=hit.name;
const val=hit?hit[metricKey]:null;
return{
x:snap.date||snap.label||snap.id,
y:(typeof val==='number'&&Number.isFinite(val))?val:null,
note:hit?`${snap.label||snap.date} · min ${hit.mins??'—'}`:`${snap.label||snap.date} · ausente`
};
});
return{
id:pid,
label,
color:palette[idx%palette.length],
points
};
});
};

/* Persistência 100% em HubDB (pe_hub_db_v1) — ZERO localStorage */
const saveDatasetToHub=async dataset=>{
if(typeof HubDB!=='object'||!HubDB)throw new Error('HubDB não carregado.');
const byteSize=computeUtf8Bytes(dataset);
return HubDB.put('dev_raw_datasets',{
id:dataset.id,
motor:'dev',
saveKey:'dev_ioa_v1',
label:dataset.sourceFile||'Base Desenvolvimento',
sourceFile:dataset.sourceFile||'',
meta:{
sheetCount:dataset.sheetNames?.length||0,
totalRows:dataset.totalRows||0,
sourceType:dataset.sourceType||'spreadsheet',
byteSize
},
payload:dataset
});
};

const loadDatasetsMeta=async()=>{
if(typeof HubDB!=='object'||!HubDB)return[];
return HubDB.listMeta('dev_raw_datasets');
};

const loadDataset=async id=>{
if(typeof HubDB!=='object'||!HubDB)return null;
const rec=await HubDB.get('dev_raw_datasets',id);
return rec?.payload||null;
};

const renameDataset=async(id,newLabel)=>{
const rec=await HubDB.get('dev_raw_datasets',id);
if(!rec)return null;
rec.label=String(newLabel||'').trim()||rec.sourceFile||'Base Desenvolvimento';
return HubDB.put('dev_raw_datasets',rec);
};

const deleteDataset=async id=>{
if(typeof HubDB!=='object'||!HubDB)return false;
await HubDB.remove('dev_raw_datasets',id);
const caches=await HubDB.listMeta('hub_caches',{datasetId:id});
for(const c of caches){await HubDB.remove('hub_caches',c.id);}
return true;
};

const saveConfig=async(datasetId,cfg)=>{
if(typeof HubDB!=='object'||!HubDB)return null;
return HubDB.put('hub_caches',{
id:`dev_cache_${datasetId}_config`,
motor:'dev',
label:'Config [DEV IOA]',
meta:{datasetId,cacheKey:'config'},
payload:cfg
});
};

const loadConfig=async datasetId=>{
if(typeof HubDB!=='object'||!HubDB)return null;
const rec=await HubDB.get('hub_caches',`dev_cache_${datasetId}_config`);
return rec?.payload||null;
};

const saveSnapshot=async({datasetId,date,label,rows})=>{
if(typeof HubDB!=='object'||!HubDB)throw new Error('HubDB não carregado.');
const isoDate=String(date||new Date().toISOString().slice(0,10)).trim();
const compactRows=(Array.isArray(rows)?rows:[]).map(r=>({
id:r.id,name:r.name,pos:r.pos||'',club:r.club||'',mins:r.mins??0,
j:r.j??null,ioa:r.ioa??null,ab:r.ab??null,ae:r.ae??null,ca:r.ca??null,cp:r.cp??null
}));
const payload={datasetId:datasetId||'',date:isoDate,rows:compactRows};
const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,5);
return HubDB.put('hub_snapshots',{
id:`dev-snap-${stamp}`,
motor:'dev',
date:isoDate,
label:String(label||`Snapshot ${isoDate}`).trim(),
meta:{
datasetId:datasetId||'',
date:isoDate,
rowCount:compactRows.length,
byteSize:computeUtf8Bytes(payload)
},
payload
});
};

const listSnapshots=async(datasetId='')=>{
if(typeof HubDB!=='object'||!HubDB)return[];
const all=await HubDB.list('hub_snapshots');
const devSnaps=(all||[]).filter(r=>r&&r.motor==='dev');
const filtered=datasetId?devSnaps.filter(r=>r.meta?.datasetId===datasetId||r.payload?.datasetId===datasetId):devSnaps;
return filtered.sort((a,b)=>String(a.date||a.meta?.date||'').localeCompare(String(b.date||b.meta?.date||'')));
};

const deleteSnapshot=async id=>{
if(typeof HubDB!=='object'||!HubDB)return false;
await HubDB.remove('hub_snapshots',id);
return true;
};

return Object.freeze({
GOLDEN_EXPECTED,
DEFAULT_CONFIG,
normKey,
parseDevNum,
computeFatorCons,
computeAB,
buildFormulaAudit,
buildSheetFromRows,
ingestWorkbook,
checkGoldenTest,
evaluateSheet,
buildTrajectorySeries,
saveDatasetToHub,
loadDatasetsMeta,
loadDataset,
renameDataset,
deleteDataset,
saveConfig,
loadConfig,
saveSnapshot,
listSnapshots,
deleteSnapshot
});
})();
