/* Codec financeiro único do Hub Unificado — reutiliza parseMoney/parseRange (01) e fmtMoney/fmtMoneyCompact (06) */
const SharedFinanceCodec=(()=>{
const PERIOD_MULT=Object.freeze({weekly:52,monthly:12,annual:1});
const PERIOD_LABELS=Object.freeze({
weekly:Object.freeze({short:'sem',slash:'p/s',long:'semanal'}),
monthly:Object.freeze({short:'mês',slash:'p/m',long:'mensal'}),
annual:Object.freeze({short:'ano',slash:'p/a',long:'anual'})
});

const RE_NA=/^(?:[-–—]+|n\s*\/\s*[da]|n\/a|n\/d|sem\s+valor|n[aã]o\s+est[aá]\s+[aà]\s+venda|not\s+for\s+sale|desconhecido)$/i;
const RE_WEEKLY=/(?:p\s*\/\s*(?:sem|s|w)(?![a-zA-ZÀ-ÿ])|\/\s*(?:semana|semanal|sem|week|wk|w|s)(?![a-zA-ZÀ-ÿ])|\bpor\s+semana\b|\bsemanal\b|\bweekly\b|\bper\s+week\b|\bpw\b)/i;
const RE_MONTHLY=/(?:p\s*\/\s*(?:m[eê]s|mo|m)(?![a-zA-ZÀ-ÿ])|\/\s*(?:m[eê]s|mensal|month|mo|m)(?![a-zA-ZÀ-ÿ])|\bpor\s+m[eê]s\b|\bmensal\b|\bmonthly\b|\bper\s+month\b|\bpm\b)/i;
const RE_ANNUAL=/(?:p\s*\/\s*(?:ano|yr|a|y)(?![a-zA-ZÀ-ÿ])|\/\s*(?:ano|anual|year|yr|a|y)(?![a-zA-ZÀ-ÿ])|\bpor\s+ano\b|\banual\b|\bannual(?:ly)?\b|\byearly\b|\bper\s+year\b|\bpa\b)/i;

const RE_STRIP_PERIOD=/(?:p\s*\/\s*(?:sem|semana|m[eê]s|ano|mo|yr|s|w|m|a|y)(?![a-zA-ZÀ-ÿ])|\/\s*(?:semana|semanal|sem|m[eê]s|mensal|ano|anual|week|wk|month|mo|year|yr|s|w|m|a|y)(?![a-zA-ZÀ-ÿ])|\bpor\s+(?:semana|m[eê]s|ano)\b|\b(?:semanal|mensal|anual|weekly|monthly|annually|annual|yearly)\b|\bper\s+(?:week|month|year)\b|\b(?:pw|pm|pa)\b)/gi;

const periodFromSalMult=salMult=>{
const m=Number(salMult);
if(m===52)return'weekly';
if(m===1)return'annual';
return'monthly';
};
const salMultFromPeriod=period=>{
const p=String(period||'monthly').toLowerCase();
return PERIOD_MULT[p]||12;
};
const periodLabel=(period,style='short')=>{
const p=String(period||'monthly').toLowerCase();
const entry=PERIOD_LABELS[p]||PERIOD_LABELS.monthly;
return entry[style]||entry.short;
};
const detectCurrency=raw=>{
const s=String(raw??'').trim();
if(!s)return null;
if(/(?:US\$|U\$|\bUSD\b)/i.test(s))return'US$';
if(/(?:R\$|\bBRL\b)/i.test(s))return'R$';
if(/(?:€|\bEUR\b)/i.test(s))return'€';
if(/(?:£|\bGBP\b)/i.test(s))return'£';
if(/(?:¥|\bJPY\b)/i.test(s))return'¥';
if(/\$/i.test(s))return'$';
return null;
};
const detectPeriod=raw=>{
const s=String(raw??'').trim();
if(!s)return null;
if(RE_WEEKLY.test(s))return'weekly';
if(RE_MONTHLY.test(s))return'monthly';
if(RE_ANNUAL.test(s))return'annual';
return null;
};
const stripPeriodTokens=raw=>{
return String(raw??'').replace(RE_STRIP_PERIOD,' ').replace(/\s+/g,' ').trim();
};
const parseMoneyDetailed=raw=>{
if(raw===null||raw===undefined){
return{value:null,valid:false,isZero:false,reason:'empty',currency:null,period:null,raw};
}
if(typeof raw==='number'){
if(!Number.isFinite(raw)){
return{value:null,valid:false,isZero:false,reason:'nan',currency:null,period:null,raw};
}
return{value:raw,valid:true,isZero:raw===0,reason:null,currency:null,period:null,raw};
}
const s=String(raw).trim();
const currency=detectCurrency(s);
const period=detectPeriod(s);
if(!s){
return{value:null,valid:false,isZero:false,reason:'empty',currency,period,raw};
}
if(RE_NA.test(s)){
return{value:null,valid:false,isZero:false,reason:'na',currency,period,raw};
}
const cleaned=stripPeriodTokens(s);
if(!cleaned||RE_NA.test(cleaned)){
return{value:null,valid:false,isZero:false,reason:'na',currency,period,raw};
}
if(!/\d/.test(cleaned)){
return{value:null,valid:false,isZero:false,reason:'no-digits',currency,period,raw};
}
const val=parseMoney(cleaned);
if(!Number.isFinite(val)){
return{value:null,valid:false,isZero:false,reason:'nan',currency,period,raw};
}
return{
value:val,
valid:true,
isZero:val===0,
reason:null,
currency,
period,
raw
};
};
const parseRangeDetailed=raw=>{
if(raw===null||raw===undefined){
return{min:null,max:null,mid:null,valid:false,reason:'empty',currency:null,period:null,raw};
}
if(typeof raw==='number'){
if(!Number.isFinite(raw)){
return{min:null,max:null,mid:null,valid:false,reason:'nan',currency:null,period:null,raw};
}
return{min:raw,max:raw,mid:raw,valid:true,reason:null,currency:null,period:null,raw};
}
const s=String(raw).trim();
const currency=detectCurrency(s);
const period=detectPeriod(s);
if(!s){
return{min:null,max:null,mid:null,valid:false,reason:'empty',currency,period,raw};
}
if(RE_NA.test(s)){
return{min:null,max:null,mid:null,valid:false,reason:'na',currency,period,raw};
}
const cleaned=stripPeriodTokens(s);
if(!cleaned||RE_NA.test(cleaned)){
return{min:null,max:null,mid:null,valid:false,reason:'na',currency,period,raw};
}
const hasRangeSep=str=>{
const body=String(str||'').trim().replace(/^[-–—]\s*/,'');
return/\d[\d.,]*\s*(?:milh(?:[ãa]o|[õo]es)|millions?|mi|mil|m|k)?\s*[-–—]\s*(?:[^\d-–—]{0,8})?[-–—]?\s*\d/i.test(body);
};
if(!hasRangeSep(cleaned)){
const single=parseMoneyDetailed(raw);
return{
min:single.value,
max:single.value,
mid:single.value,
valid:single.valid,
reason:single.reason,
currency:single.currency,
period:single.period,
raw
};
}
const parts=cleaned.split(/\s*[-–—]\s*/).filter(p=>/\d/.test(p));
if(!parts.length){
return{min:null,max:null,mid:null,valid:false,reason:'no-digits',currency,period,raw};
}
const r=parseRange(cleaned);
if(!Number.isFinite(r.min)||!Number.isFinite(r.max)||!Number.isFinite(r.mid)){
return{min:null,max:null,mid:null,valid:false,reason:'nan',currency,period,raw};
}
return{
min:r.min,
max:r.max,
mid:r.mid,
valid:true,
reason:null,
currency,
period,
raw
};
};
const toAnnual=(value,period='monthly')=>{
if(value===null||value===undefined||value==='')return null;
const n=Number(value);
if(!Number.isFinite(n))return null;
return n*salMultFromPeriod(period);
};
const fromAnnual=(annualValue,period='monthly')=>{
if(annualValue===null||annualValue===undefined||annualValue==='')return null;
const n=Number(annualValue);
if(!Number.isFinite(n))return null;
return n/salMultFromPeriod(period);
};
const convertPeriod=(value,fromPeriod='monthly',toPeriod='monthly')=>{
if(value===null||value===undefined||value==='')return null;
const n=Number(value);
if(!Number.isFinite(n))return null;
const fp=String(fromPeriod||'monthly').toLowerCase();
const tp=String(toPeriod||'monthly').toLowerCase();
if(fp===tp)return n;
return fromAnnual(toAnnual(n,fp),tp);
};
const parseWage=(raw,{fallbackPeriod='monthly'}={})=>{
const parsed=parseMoneyDetailed(raw);
const periodExplicit=!!parsed.period;
const period=parsed.period||fallbackPeriod;
const annual=parsed.valid?toAnnual(parsed.value,period):null;
return{
...parsed,
period,
periodExplicit,
annual
};
};
const normalizeCurKey=c=>{
const d=detectCurrency(c);
if(d)return d;
const t=String(c||'').trim();
return t||null;
};
const convertCurrency=(value,fromCur,toCur,rate)=>{
if(value===null||value===undefined||value===''){
return{value:null,valid:false,reason:'empty',rateUsed:null};
}
const n=Number(value);
if(!Number.isFinite(n)){
return{value:null,valid:false,reason:'invalid-value',rateUsed:null};
}
const fc=normalizeCurKey(fromCur);
const tc=normalizeCurKey(toCur);
if(!fc||!tc){
return{value:null,valid:false,reason:'missing-currency',rateUsed:null};
}
if(fc===tc){
return{value:n,valid:true,reason:null,rateUsed:1};
}
const r=Number(rate);
if(rate===null||rate===undefined||rate===''||!Number.isFinite(r)||r<=0){
return{value:null,valid:false,reason:'missing-rate',rateUsed:null};
}
return{value:n*r,valid:true,reason:null,rateUsed:r};
};
const format=(value,{cur='€',dec=0,period=null,periodStyle='slash'}={})=>{
if(value===null||value===undefined||value==='')return'—';
const n=Number(value);
if(!Number.isFinite(n))return'—';
const base=fmtMoney(n,cur,dec);
if(base==='—'||!period)return base;
return`${base} ${periodLabel(period,periodStyle)}`;
};
const formatCompact=(value,{cur='€',period=null,periodStyle='slash'}={})=>{
if(value===null||value===undefined||value==='')return'—';
const n=Number(value);
if(!Number.isFinite(n))return'—';
const base=fmtMoneyCompact(n,cur);
if(base==='—'||!period)return base;
return`${base} ${periodLabel(period,periodStyle)}`;
};
const formatBytes=bytes=>{
if(bytes===null||bytes===undefined||bytes==='')return'—';
const n=Number(bytes);
if(!Number.isFinite(n)||n<0)return'—';
if(n<1024)return`${Math.round(n)} B`;
if(n<1024*1024)return`${(n/1024).toLocaleString('pt-BR',{minimumFractionDigits:n<10240?1:0,maximumFractionDigits:1})} KB`;
if(n<1024*1024*1024)return`${(n/(1024*1024)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} MB`;
return`${(n/(1024*1024*1024)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})} GB`;
};

return Object.freeze({
periodFromSalMult,
salMultFromPeriod,
periodLabel,
detectCurrency,
detectPeriod,
stripPeriodTokens,
parseMoneyDetailed,
parseRangeDetailed,
parseWage,
toAnnual,
fromAnnual,
convertPeriod,
convertCurrency,
format,
formatCompact,
formatBytes
});
})();
