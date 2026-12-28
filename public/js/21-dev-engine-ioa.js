/* Motor [DEV IOA] — Desenvolvimento de Jogadores (FLU SCOUT 7.5.1) — R5 / E3
 * 100% puro JS (zero DOM, zero React, zero Chart.js, zero localStorage).
 * Fórmulas reais auditadas sobre Desenvolvimento de Jogadores.xlsx (Planilha1, 103×28, cols A..AB):
 *   fatorCons = 0.97 + 0.03 * (min(20, Cons) / 20)
 *   E = round3(clamp(0.4 + 0.6 * (0.65 * clamp(Prof,1,20)/20 + 0.2 * clamp(Amb,1,15)/15 + 0.15 * clamp(Det,1,15)/15), 0.25, 1))
 *   F = round3(1 - max(0, min(20, ProbLes) - 5) / 15 * (Idade<=19 ? 0.06 : Idade<=25 ? 0.10 : Idade<=30 ? 0.15 : 0.25))
 *   G = round(min(CP, max(CA, CA + max(0, CP - CA) * min(0.99, (0.44 + 0.6 * E * F) * ageDevMult))))
 *   H = round(G * fatorCons)
 *   AA = (I !== null && I > 0) ? I : round3(clamp(exp(-4.879 + 0.0735*CA + 0.0079*CP - 0.0988*Idade), 0.25, 25))
 *   J = round2(min(300, 0.85 * (300 / (1 + exp(-(H - 164) / 9))) * (0.9 + 0.1 * min(1, CA/120)) * ageMult + 0.15 * AA))
 *   K = round2(AA * (1.08 + 0.15 * (0.7*(1-E) + 0.2*(1-F) + 0.1*(1-min(20,Cons)/20)) + (I===null || I<=0 ? 0.35 : 0)) + 0.2 + 0.002 * CA)
 *   IOA = round2(J / max(K, 0.1))
 *   AB = round2(min(300, 0.85 * (300 / (1 + exp(-((CP * fatorCons) - 164) / 9))) * (0.9 + 0.1 * min(1, CA/120)) * ageMult + 0.15 * (I !== null && I > 0 ? I : 0)))
 * Nota: na fórmula original de AB2 no Excel há bug (usa AA2 no lugar de R2=C.P., gerando 0,03) e +0.15*I2 (quando I<=0 usa 0).
 * A coluna AE não existe em Planilha1 (permanece null quando ausente).
 */
const DevEngine=(()=>{
const GOLDEN_EXPECTED=Object.freeze({
name:'Sutton-Bangura',
nameKey:'sutton bangura',
J:61.24,
IOA:100.39,
AB:101.88,
abExcelBugSample:0.03,
tolerance:0.01
});

const DEFAULT_CONFIG=Object.freeze({
minMins:180,
saveDate:''
});

const RE_NA=/^(?:-|—|–|n\/?a|n\/?d|null|undefined|#n\/a|#value!|#div\/0!|#ref!|#name\?|nan|\s*)$/i;

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const r2=v=>Math.round(v*100)/100;
const r3=v=>Math.round(v*1000)/1000;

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

/* Parser numérico seguro para PT-BR ("61,24", "1.250,50", "0,125") e EN ("0.125", "0.984", "1,250.50", "50,000") */
const parseDevNum=raw=>{
if(raw===null||raw===undefined)return null;
if(typeof raw==='number')return Number.isFinite(raw)?raw:null;
let s=stripNbsp(raw);
if(!s||RE_NA.test(s))return null;
s=s.replace(/%/g,'').replace(/[€£$R¥]/g,'').trim();
if(!/\d/.test(s))return null;
/* Milhares EN (ex.: 1,250.50 ou 50,000) — exige primeiro dígito 1..9 */
s=s.replace(/(?<![.,\d])([1-9]\d{0,2}(?:,\d{3})+)(\.\d+)?(?![,\d])/g,(_,i,d)=>i.replace(/,/g,'')+(d||''));
/* Milhares PT-BR (ex.: 1.250,50 ou 10.000) — exige primeiro dígito 1..9 para não corromper 0.125 / 0.984 */
if(/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)){
s=s.replace(/\./g,'').replace(',','.');
}else if(/^-?\d+,\d+$/.test(s)){
s=s.replace(',','.');
}else if(s.includes(',')&&s.includes('.')){
s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
}
const v=parseFloat(s);
return Number.isFinite(v)?v:null;
};

/* Valor estimado (ex.: "€1M - €2M", "40m € - 400m €" ou "0,5 - 1,5") → média simples em milhões; número único → próprio número */
const parsePriceTokenM=tok=>{
const t=stripNbsp(tok);
if(!t||RE_NA.test(t))return null;
const base=parseDevNum(t);
if(base===null||base<=0)return null;
/* Ordem estrita: 'mi'/'milhão'/'milhões'/'million' ou 'M' maiúsculo → ×1 (já em milhões);
   'm' minúsculo (ex.: FM '40m €' = 40 mil) → ×0.001; 'k'/'mil' → ×0.001. */
if(/\b(mi|milh[aã]o|milh[oõ]es|million|mln)\b/i.test(t)||/[\d.,]\s*M(?![a-zA-Z])/.test(t)){
return base;
}
if(/[\d.,]\s*m(?![a-zA-Z])/.test(t)||/\b(k|mil)\b/i.test(t)||/[\d.,]\s*[kK](?![a-zA-Z])/.test(t)){
return base*0.001;
}
return base>=10000?base/1e6:base;
};
const parseEstimatedPriceMid=raw=>{
if(raw===null||raw===undefined)return null;
if(typeof raw==='number')return Number.isFinite(raw)&&raw>0?raw:null;
const s=stripNbsp(raw);
if(!s||RE_NA.test(s))return null;
if(typeof SharedFinanceCodec==='object'&&SharedFinanceCodec&&typeof SharedFinanceCodec.parseRangeDetailed==='function'){
const pr=SharedFinanceCodec.parseRangeDetailed(s);
if(pr.valid&&typeof pr.mid==='number'&&Number.isFinite(pr.mid)&&pr.mid>0){
return pr.mid>=10000?r3(pr.mid/1e6):r3(pr.mid);
}
}
const parts=s.split(/\s*[-–—]\s*/).map(p=>parsePriceTokenM(p)).filter(v=>v!==null&&v>0);
if(!parts.length)return null;
const mid=parts.reduce((a,b)=>a+b,0)/parts.length;
return r3(mid);
};

/* Minutos: retorna null quando ausente/vazio/NA (não inventa 0) */
const parseMinutes=raw=>{
const v=parseDevNum(raw);
if(v===null||v<0)return null;
return Math.round(v);
};

const isFin=v=>typeof v==='number'&&Number.isFinite(v);

/* Fator de consistência travado */
const computeFatorCons=cons=>{
if(!isFin(cons)||cons<0)return null;
return 0.97+0.03*(Math.min(20,cons)/20);
};

/* Motor completo [DEV IOA] — sem defaults inventados; propaga null + missingInputs */
const computeDevMetrics=({ca,cp,age,amb,cons,prof,det,probLes,priceM}={})=>{
const missingInputs=[];
const hasCA=isFin(ca)&&ca>=0;
const hasCP=isFin(cp)&&cp>=0;
const hasAge=isFin(age)&&age>0;
const hasAmb=isFin(amb)&&amb>=0;
const hasCons=isFin(cons)&&cons>=0;
const hasProf=isFin(prof)&&prof>=0;
const hasDet=isFin(det)&&det>=0;
const hasProbLes=isFin(probLes)&&probLes>=0;
const priceI=(isFin(priceM)&&priceM>0)?priceM:null;

if(!hasCA)missingInputs.push('CA');
if(!hasCP)missingInputs.push('CP');
if(!hasAge)missingInputs.push('Idade');
if(!hasAmb)missingInputs.push('Amb');
if(!hasCons)missingInputs.push('Cons');
if(!hasProf)missingInputs.push('Prof');
if(!hasDet)missingInputs.push('Det');
if(!hasProbLes)missingInputs.push('Prob Les');

const fatorCons=hasCons?computeFatorCons(cons):null;
const E=(hasProf&&hasAmb&&hasDet)
?r3(clamp(0.4+0.6*(0.65*clamp(prof,1,20)/20+0.2*clamp(amb,1,15)/15+0.15*clamp(det,1,15)/15),0.25,1))
:null;
const F=(hasProbLes&&hasAge)
?r3(1-Math.max(0,Math.min(20,probLes)-5)/15*(age<=19?0.06:age<=25?0.10:age<=30?0.15:0.25))
:null;
const ageDevMult=hasAge?(age<=19?1:age<=22?0.93:age<=25?0.8:age<=28?0.6:0.25):null;
const G=(hasCA&&hasCP&&E!==null&&F!==null&&ageDevMult!==null)
?Math.round(Math.min(cp,Math.max(ca,ca+Math.max(0,cp-ca)*Math.min(0.99,(0.44+0.6*E*F)*ageDevMult))))
:null;
const H=(G!==null&&fatorCons!==null)?Math.round(G*fatorCons):null;
const AA=(priceI!==null)
?priceI
:((hasCA&&hasCP&&hasAge)?r3(clamp(Math.exp(-4.879+0.0735*ca+0.0079*cp-0.0988*age),0.25,25)):null);
const ageMult=hasAge?(age<=23?1:age<=28?0.9:0.75):null;
const J=(H!==null&&hasCA&&ageMult!==null&&AA!==null)
?r2(Math.min(300,0.85*(300/(1+Math.exp(-(H-164)/9)))*(0.9+0.1*Math.min(1,ca/120))*ageMult+0.15*AA))
:null;
const K=(AA!==null&&E!==null&&F!==null&&hasCons&&hasCA)
?r2(AA*(1.08+0.15*(0.7*(1-E)+0.2*(1-F)+0.1*(1-Math.min(20,cons)/20))+(priceI===null?0.35:0))+0.2+0.002*ca)
:null;
const IOA=(J!==null&&K!==null)?r2(J/Math.max(K,0.1)):null;
const AB=(hasCP&&fatorCons!==null&&hasCA&&ageMult!==null)
?r2(Math.min(300,0.85*(300/(1+Math.exp(-((cp*fatorCons)-164)/9)))*(0.9+0.1*Math.min(1,ca/120))*ageMult+0.15*(priceI!==null?priceI:0)))
:null;

return{
fatorCons,E,F,G,H,AA,ageMult,priceI,
J,K,IOA,AB,
missingInputs
};
};

/* Auditoria / calculadora manual de AB (aceita fórmula sigmoide completa OU parâmetros diretos) */
const computeAB=({ca,cp,age,cons,priceM,jSobreCp,aa}={})=>{
if(isFin(cp)&&isFin(ca)&&isFin(age)&&isFin(cons)){
const m=computeDevMetrics({ca,cp,age,amb:0,cons,prof:0,det:0,probLes:0,priceM:isFin(priceM)?priceM:null});
const miss=[];
if(!isFin(ca))miss.push('CA');
if(!isFin(cp))miss.push('CP');
if(!isFin(age))miss.push('Idade');
if(!isFin(cons))miss.push('Cons');
return{ab:m.AB,fatorCons:m.fatorCons,ageMult:m.ageMult,missingInputs:miss,mode:'sigmoid-real'};
}
const missingInputs=[];
const hasJcp=isFin(jSobreCp);
const hasCons=isFin(cons)&&cons>=0;
const hasAA=isFin(aa);
if(!hasJcp)missingInputs.push('J_sobre_CP');
if(!hasCons)missingInputs.push('Cons');
if(!hasAA)missingInputs.push('AA');
const fatorCons=hasCons?computeFatorCons(cons):null;
if(missingInputs.length)return{ab:null,fatorCons,ageMult:null,missingInputs,mode:'legacy-override'};
const ab=r2(jSobreCp*fatorCons+0.15*aa);
return{ab:isFin(ab)?ab:null,fatorCons,ageMult:null,missingInputs:[],mode:'legacy-override'};
};

/* Descoberta dinâmica de colunas — alinhada aos cabeçalhos reais de Planilha1 (103×28) */
const ROLE_PATTERNS=Object.freeze({
uid:[/^u?id$/,/^id\s*fm$/,/^fm\s*id$/,/^unique\s*id$/],
name:[/^nome$/,/^jogador$/,/^player$/,/^name$/,/^atleta$/],
club:[/^clube$/,/^club$/,/^equipa$/,/^equipe$/,/^time$/,/^team$/],
pos:[/^pos(?:ic(?:ao)?)?$/,/^position$/,/^pos$/,/^melhor\s*pos/],
age:[/^idade$/,/^age$/],
nat:[/^nac(?:ionalidade)?$/,/^nat$/,/^pais$/,/^country$/],
mins:[/^min(?:utos)?$/,/^mins?$/,/^minutos\s+jogados$/,/^minutes$/],
games:[/^jog(?:os)?$/,/^jgs$/,/^apps$/,/^partidas$/],
rating:[/^classificacao\s*automatizada$/,/^av\s*rat$/,/^nota(?:\s*media)?$/,/^rating$/,/^classif/],
amb:[/^amb(?:icao)?$/,/^ambition$/],
cons:[/^cons(?:ist(?:encia)?)?$/,/^consistency$/],
prof:[/^prof(?:issionalismo)?$/,/^professionalism$/],
det:[/^det(?:erminacao)?$/,/^determination$/],
probLes:[/^prob\s*les/,/^lesao/,/^injury\s*pron/],
estValue:[/^valor\s*estimado$/,/^estimated\s*value$/],
priceM:[/^preco\s*em\s*milhoes$/,/^price\s*m(?:illions)?$/,/^preco\s*m$/],
ca:[/^c\s*a$/,/^capacidade\s*atual$/,/^current\s*ability$/],
cp:[/^c\s*p$/,/^capacidade\s*potencial$/,/^potencial\s*cp$/,/^potential\s*ability$/,/^pa$/],
coverage:[/^cobertura$/,/^coverage$/],
devFactor:[/^fator\s*desenvolvimento$/],
physPen:[/^penalizacao\s*fisica$/],
tetoReal:[/^teto\s*realizavel$/],
ipr:[/^indice\s*final\s*ipr$/,/\bipr\b/],
riskCost:[/^custo\s*de\s*risco\s*operacional$/],
jSobreCp:[/^j\s*(?:sobre|\/|of|em|x)?\s*c\s*p$/,/^j\s*cp$/,/^j\s*col\s*r$/],
j:[/^projecao\s*de\s*venda/,/^j$/,/^indice\s*j$/,/^indice\s*base\s*j?$/,/^col(?:una)?\s*j$/,/^base\s*j$/],
ioa:[/^indice\s*de\s*oportunidade\s*ioa$/,/^ioa$/,/\bioa\b/,/evolucao\s*ioa/,/aproveitamento/],
aa:[/^preco\s*base\s*para\s*calculo\s*de\s*risco/,/^aa$/,/^col(?:una)?\s*aa$/,/^indice\s*aa$/],
ab:[/^valor\s*favoravel/,/^ab$/,/^col(?:una)?\s*ab$/,/^potencial\s*ab$/,/^ab\s*excel$/,/^ab\s*ajust/],
ae:[/^ae$/,/^col(?:una)?\s*ae$/,/^indicador\s*ae$/,/^projecao\s*ae$/]
});

const HEADER_SCORE_TOKENS=['nome','jogador','atleta','player','idade','age','pos','min','ioa','cons','amb','prof','det','prob','preco','cp','ca','ab','aa','projecao','clube','nota','classif','oportunidade','favoravel'];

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

/* Checa cabeçalho bruto antes de normKey para distinguir "Id." (idade) de "ID" (FM uid) */
const classifyColRole=header=>{
const raw=stripNbsp(header);
if(!raw)return null;
if(/^id\.$/i.test(raw))return'age';
const nk=normKey(raw);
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
const sample=[...jHits.slice(0,3),...abHits.slice(0,4),...aeHits.slice(0,3)].map(([addr,f])=>({addr,formula:String(f).slice(0,180)}));
if(!sample.length){
entries.slice(0,6).forEach(([addr,f])=>sample.push({addr,formula:String(f).slice(0,180)}));
}
return{
hasExcelFormulas:true,
formulaCount:entries.length,
hasJFormula:jHits.length>0,
hasIOAFormula:ioaHits.length>0,
hasABFormula:abHits.length>0,
hasAEFormula:aeHits.length>0,
sampleFormulas:sample,
note:'Fórmulas lidas apenas para auditoria. O motor [DEV IOA] recalcula J, K, IOA, AA e AB integralmente em JS (corrigindo o bug AB2→AA2 do Excel) e sinaliza ausência de AE.'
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

headers.forEach((h,i)=>{
const letter=colLetterFromIndex(i);
const nk=normKey(h);
if(roleMap.cp===undefined&&letter==='R'&&/^(r|c p|cp|potencial)$/.test(nk))roleMap.cp=i;
if(roleMap.j===undefined&&letter==='J'&&/^(j|indice j|base|projecao)/.test(nk))roleMap.j=i;
if(roleMap.aa===undefined&&letter==='AA'&&/^(aa|preco base)/.test(nk))roleMap.aa=i;
if(roleMap.ab===undefined&&letter==='AB'&&/^(ab|valor favoravel)/.test(nk))roleMap.ab=i;
if(roleMap.ae===undefined&&letter==='AE'&&/^ae$/.test(nk))roleMap.ae=i;
});

const minsAvailable=roleMap.mins!==undefined;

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
const ageNum=parseDevNum(getCell(arr,'age'));
const age=ageNum!==null?Math.round(ageNum):null;
const mins=minsAvailable?parseMinutes(getCell(arr,'mins')):null;
const games=parseDevNum(getCell(arr,'games'));
const rawRating=stripNbsp(getCell(arr,'rating'));
const rating=parseDevNum(rawRating);
const tierExcel=(rating===null&&rawRating&&!RE_NA.test(rawRating))?rawRating:'';
const coverage=stripNbsp(getCell(arr,'coverage'));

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
const amb=parseDevNum(getCell(arr,'amb'));
const cons=parseDevNum(getCell(arr,'cons'));
const prof=parseDevNum(getCell(arr,'prof'));
const det=parseDevNum(getCell(arr,'det'));
const probLes=parseDevNum(getCell(arr,'probLes'));
const priceRaw=parseDevNum(getCell(arr,'priceM'));
const estValueRaw=getCell(arr,'estValue');
const priceM=priceRaw!==null&&priceRaw>0?priceRaw:parseEstimatedPriceMid(estValueRaw);

const aaExcel=parseDevNum(getCell(arr,'aa'));
const jExcel=parseDevNum(getCell(arr,'j'));
const jSobreCpRaw=parseDevNum(getCell(arr,'jSobreCp'));
const ioaExcel=parseDevNum(getCell(arr,'ioa'));
const abExcel=parseDevNum(getCell(arr,'ab'));
const ae=parseDevNum(getCell(arr,'ae'));

const calc=computeDevMetrics({ca,cp,age,amb,cons,prof,det,probLes,priceM});
const hasFullSigmoid=(calc.AB!==null&&calc.J!==null);
const legacyAb=(!hasFullSigmoid&&jSobreCpRaw!==null&&cons!==null&&aaExcel!==null)
?computeAB({jSobreCp:jSobreCpRaw,cons,aa:aaExcel})
:null;

const jCalc=calc.J;
const jDisplay=jCalc!==null?jCalc:jExcel;
const jSource=jCalc!==null?'formula-js':(jExcel!==null?'excel-cached':'missing');
const jDiff=(jCalc!==null&&jExcel!==null)?r3(jCalc-jExcel):null;

const ioaCalc=calc.IOA;
const ioaDisplay=ioaCalc!==null?ioaCalc:ioaExcel;
const ioaSource=ioaCalc!==null?'formula-js':(ioaExcel!==null?'excel-cached':'missing');
const ioaDiff=(ioaCalc!==null&&ioaExcel!==null)?r3(ioaCalc-ioaExcel):null;

const abCalc=calc.AB!==null?calc.AB:(legacyAb?.ab??null);
const abDisplay=abCalc!==null?abCalc:abExcel;
const abSource=abCalc!==null?'formula-js':(abExcel!==null?'excel-cached':'missing');
const abDiff=(abCalc!==null&&abExcel!==null)?r3(abCalc-abExcel):null;

const aaFinal=calc.AA!==null?calc.AA:aaExcel;
const gap=(abDisplay!==null&&jDisplay!==null)?r2(abDisplay-jDisplay):null;
const missingInputs=calc.missingInputs.slice();
if(jDisplay===null&&!missingInputs.includes('J'))missingInputs.push('J');
if(ioaDisplay===null&&!missingInputs.includes('IOA'))missingInputs.push('IOA');

rows.push({
id,
idSource:idFm?'fm':'syn',
name:rawName,
club,
pos,
nat,
age,
mins,
games:games!==null?Math.round(games):null,
rating,
tierExcel,
coverage,
ca,
cp,
amb,
cons,
prof,
det,
probLes,
priceM,
estValueStr:stripNbsp(estValueRaw),
E:calc.E,
F:calc.F,
G:calc.G,
H:calc.H,
K:calc.K,
aa:aaFinal,
aaCalc:calc.AA,
aaExcel,
j:jDisplay,
jCalc,
jExcel,
jSource,
jDiff,
jSobreCp:jSobreCpRaw,
ioa:ioaDisplay,
ioaCalc,
ioaExcel,
ioaSource,
ioaDiff,
abCalc,
abExcel,
ab:abDisplay,
abSource,
abDiff,
fatorCons:calc.fatorCons??(legacyAb?.fatorCons??null),
ageMult:calc.ageMult,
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
minsAvailable,
aeAvailable:roleMap.ae!==undefined,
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

/* Golden Test estrito: NUNCA aprova via fallback abExcel! */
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
diffIOA:null,
diffAB:null,
message:`Atleta ${GOLDEN_EXPECTED.name} não encontrado nesta base — Golden Test PENDENTE DE FIXTURE REAL.`
};
}
const abIsJs=hit.abSource==='formula-js'&&isFin(hit.abCalc);
const jIsJs=hit.jSource==='formula-js'&&isFin(hit.jCalc);
const ioaIsJs=hit.ioaSource==='formula-js'&&isFin(hit.ioaCalc);
if(!abIsJs){
return{
status:'cached-only',
found:true,
playerName:hit.name,
abSource:hit.abSource,
jSource:hit.jSource,
expected:{...GOLDEN_EXPECTED},
actual:{J:hit.j,IOA:hit.ioa,AB:hit.ab,abExcel:hit.abExcel,fatorCons:hit.fatorCons},
diffJ:null,
diffIOA:null,
diffAB:null,
passJ:false,
passIOA:false,
passAB:false,
message:`Atleta ${hit.name} encontrado, mas AB não foi recalculado em JS (abSource=${hit.abSource}). Fallback Excel recusado no Golden Test.`
};
}
const actualJ=jIsJs?hit.jCalc:hit.j;
const actualIOA=ioaIsJs?hit.ioaCalc:hit.ioa;
const actualAB=hit.abCalc;
const diffJ=isFin(actualJ)?Math.abs(actualJ-GOLDEN_EXPECTED.J):null;
const diffIOA=isFin(actualIOA)?Math.abs(actualIOA-GOLDEN_EXPECTED.IOA):null;
const diffAB=Math.abs(actualAB-GOLDEN_EXPECTED.AB);
const passJ=jIsJs&&diffJ!==null&&diffJ<=GOLDEN_EXPECTED.tolerance;
const passIOA=ioaIsJs&&diffIOA!==null&&diffIOA<=GOLDEN_EXPECTED.tolerance;
const passAB=diffAB<=GOLDEN_EXPECTED.tolerance;
const status=(!jIsJs||!ioaIsJs)?'incomplete':(passJ&&passIOA&&passAB?'pass':'fail');
const excelNote=isFin(hit.abExcel)?` | Excel bugado: ${hit.abExcel.toFixed(2)} (Δ ${r2(actualAB-hit.abExcel).toFixed(2)})`:'';
return{
status,
found:true,
playerName:hit.name,
abSource:hit.abSource,
jSource:hit.jSource,
ioaSource:hit.ioaSource,
expected:{...GOLDEN_EXPECTED},
actual:{J:actualJ,IOA:actualIOA,AB:actualAB,abExcel:hit.abExcel,fatorCons:hit.fatorCons,E:hit.E,F:hit.F,G:hit.G,H:hit.H,K:hit.K,aa:hit.aa},
diffJ,
diffIOA,
diffAB,
passJ,
passIOA,
passAB,
message:status==='pass'
?`Golden Test APROVADO (JS) para ${hit.name}: J=${actualJ.toFixed(2)}, IOA=${actualIOA.toFixed(2)}, AB=${actualAB.toFixed(2)} (Δ máx. ${Math.max(diffJ,diffIOA,diffAB).toFixed(3)}${excelNote}).`
:status==='incomplete'
?`Atleta ${hit.name} encontrado com AB=${actualAB.toFixed(2)} (JS), mas faltam insumos para recalcular J/IOA em JS (J=${hit.jSource}, IOA=${hit.ioaSource}).`
:`Divergência em ${hit.name}: J=${actualJ?.toFixed(2)??'null'} (esp. ${GOLDEN_EXPECTED.J.toFixed(2)}), IOA=${actualIOA?.toFixed(2)??'null'} (esp. ${GOLDEN_EXPECTED.IOA.toFixed(2)}), AB=${actualAB.toFixed(2)} (esp. ${GOLDEN_EXPECTED.AB.toFixed(2)}).`
};
};

const evaluateSheet=(sheetData,cfgInput={})=>{
const cfg={...DEFAULT_CONFIG,...(cfgInput||{})};
const minMins=Math.max(0,Number(cfg.minMins)||0);
const rawRows=Array.isArray(sheetData?.rows)?sheetData.rows:[];
const minsAvailable=sheetData?.minsAvailable!==undefined?!!sheetData.minsAvailable:rawRows.some(r=>isFin(r.mins));
const rows=rawRows.map(r=>({
...r,
lowSample:isFin(r.mins)?r.mins<minMins:false
}));

const alerts=[];
rows.forEach(r=>{
if(r.abDiff!==null&&Math.abs(r.abDiff)>GOLDEN_EXPECTED.tolerance){
alerts.push({kind:'bad',code:'ab-diff',playerId:r.id,name:r.name,text:`Divergência AB JS vs Excel: ${r.abDiff>0?'+':''}${r.abDiff.toFixed(2)} (${r.abCalc?.toFixed(2)} vs ${r.abExcel?.toFixed(2)}).`});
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
if(r.lowSample&&isFin(r.mins)){
alerts.push({kind:'info',code:'low-mins',playerId:r.id,name:r.name,text:`Amostra curta (${r.mins} min < ${minMins} min).`});
}
});

const golden=checkGoldenTest(rows);
const numVals=k=>rows.map(r=>r[k]).filter(isFin);
const avgOf=arr=>arr.length?r2(arr.reduce((a,b)=>a+b,0)/arr.length):null;
const jVals=numVals('j'),ioaVals=numVals('ioa'),abVals=numVals('ab'),aeVals=numVals('ae'),gapVals=numVals('gap');

return{
sheetName:sheetData?.name||'',
minsAvailable,
aeAvailable:!!sheetData?.aeAvailable||aeVals.length>0,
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

/* Construção de séries de trajetória com chave X única mesmo quando 2+ snapshots têm a mesma data */
const buildTrajectorySeries=(snapshots,playerIds,metricKey='ab',palette=['#38bdf8','#34d399','#fbbf24','#fb7185','#c084fc'])=>{
const snapDate=s=>String(s?.date||s?.meta?.date||s?.payload?.date||'').trim();
const sorted=(Array.isArray(snapshots)?snapshots:[]).slice().sort((a,b)=>{
const da=snapDate(a),db=snapDate(b);
if(da!==db)return da.localeCompare(db);
return String(a?.createdAt||a?.id||'').localeCompare(String(b?.createdAt||b?.id||''));
});
const dateCounts=new Map();
sorted.forEach(s=>{
const d=snapDate(s)||'sem-data';
dateCounts.set(d,(dateCounts.get(d)||0)+1);
});
const dateSeen=new Map();
const xKeys=sorted.map((s,idx)=>{
const d=snapDate(s);
if(!d)return s?.label||s?.id||`Snap #${idx+1}`;
if((dateCounts.get(d)||0)<=1)return d;
const n=(dateSeen.get(d)||0)+1;
dateSeen.set(d,n);
const lbl=String(s?.label||'').trim();
return lbl&&lbl!==d?`${d} (${lbl})`:`${d} #${n}`;
});
const usedX=new Set();
const uniqueXKeys=xKeys.map((xk,idx)=>{
if(!usedX.has(xk)){usedX.add(xk);return xk;}
const alt=`${xk} #${idx+1}`;
usedX.add(alt);
return alt;
});

const ids=(Array.isArray(playerIds)?playerIds:[]).map(String);
return ids.map((pid,idx)=>{
let label=pid;
const points=sorted.map((snap,si)=>{
const arr=snap?.payload?.rows||[];
const hit=arr.find(r=>String(r.id)===pid);
if(hit&&hit.name)label=hit.name;
const val=hit?hit[metricKey]:null;
const minTxt=(hit&&isFin(hit.mins))?`min ${hit.mins}`:'min —';
const lblTxt=snap?.label||snapDate(snap)||snap?.id;
return{
x:uniqueXKeys[si],
y:isFin(val)?val:null,
note:hit?`${lblTxt} · ${minTxt}`:`${lblTxt} · ausente`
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
id:r.id,name:r.name,pos:r.pos||'',club:r.club||'',mins:isFin(r.mins)?r.mins:null,
j:r.j??null,ioa:r.ioa??null,ab:r.ab??null,ae:r.ae??null,ca:r.ca??null,cp:r.cp??null
}));
const payload={datasetId:datasetId||'',date:isoDate,rows:compactRows};
const stamp=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,5);
return HubDB.put('hub_snapshots',{
id:`dev-snap-${stamp}`,
motor:'dev',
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
return filtered.sort((a,b)=>{
const da=String(a.meta?.date||a.payload?.date||a.date||'');
const db=String(b.meta?.date||b.payload?.date||b.date||'');
if(da!==db)return da.localeCompare(db);
return String(a.createdAt||a.id||'').localeCompare(String(b.createdAt||b.id||''));
});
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
parseEstimatedPriceMid,
parseMinutes,
computeFatorCons,
computeDevMetrics,
computeAB,
classifyColRole,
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
