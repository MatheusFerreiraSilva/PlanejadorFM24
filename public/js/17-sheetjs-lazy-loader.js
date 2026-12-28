/* Carregador lazy de SheetJS (xlsx@0.18.5) + parser CSV/TSV nativo offline — R3 / E1
 * ZERO download no boot: o script CDN só é injetado ao importar .xlsx/.xlsm.
 */
const SheetJSLoader=(()=>{
const CDN_URL='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
let _loadPromise=null;
let _lastError=null;

const isLoaded=()=>{
try{
return typeof window!=='undefined'&&!!window.XLSX&&typeof window.XLSX.read==='function';
}catch(e){
return false;
}
};
const getLastError=()=>_lastError;

const ensureLoaded=({timeoutMs=15000,url=CDN_URL}={})=>{
if(isLoaded()){_lastError=null;return Promise.resolve(window.XLSX);}
if(_loadPromise)return _loadPromise;
if(typeof document==='undefined'||typeof window==='undefined'){
const err=new Error('Ambiente sem DOM: SheetJS não pode ser carregado aqui.');
_lastError=err.message;
return Promise.reject(err);
}
if(typeof navigator!=='undefined'&&navigator.onLine===false){
const err=new Error('Sem conexão com a internet para baixar o leitor de Excel (SheetJS). Você ainda pode importar arquivos .csv ou .tsv offline.');
_lastError=err.message;
return Promise.reject(err);
}
_loadPromise=new Promise((resolve,reject)=>{
let settled=false;
const script=document.createElement('script');
script.src=url;
script.async=true;
script.crossOrigin='anonymous';
script.setAttribute('data-sheetjs-lazy','1');

const cleanup=()=>{
clearTimeout(timer);
script.onload=null;
script.onerror=null;
};
const fail=msg=>{
if(settled)return;
settled=true;
cleanup();
_loadPromise=null;
_lastError=msg;
try{if(script.parentNode)script.parentNode.removeChild(script);}catch(e){}
reject(new Error(msg));
};
const timer=setTimeout(()=>{
fail(`Tempo esgotado (${Math.round(timeoutMs/1000)}s) ao carregar SheetJS. Tente novamente ou use exportação .csv/.tsv offline.`);
},timeoutMs);

script.onload=()=>{
if(settled)return;
if(isLoaded()){
settled=true;
cleanup();
_lastError=null;
resolve(window.XLSX);
}else{
fail('Script SheetJS carregado, mas a API XLSX.read não foi exposta corretamente.');
}
};
script.onerror=()=>{
fail('Não foi possível baixar o leitor Excel (SheetJS) via CDN. Verifique a conexão ou importe em formato .csv/.tsv offline.');
};
document.head.appendChild(script);
});
return _loadPromise;
};

const detectDelimiter=text=>{
const sample=String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/).slice(0,12).filter(l=>l.trim());
if(!sample.length)return',';
const cands=['\t',';',','];
let best=',',bestScore=-1;
for(const d of cands){
const counts=sample.map(line=>{
let inQ=false,cnt=0;
for(let i=0;i<line.length;i++){
const ch=line[i];
if(ch==='"'){
if(inQ&&line[i+1]==='"'){i++;}
else inQ=!inQ;
}else if(ch===d&&!inQ){cnt++;}
}
return cnt;
});
const pos=counts.filter(c=>c>0);
if(!pos.length)continue;
const sum=pos.reduce((a,b)=>a+b,0);
const avg=sum/counts.length;
const consistency=pos.length/counts.length;
const score=avg*consistency;
if(score>bestScore){bestScore=score;best=d;}
}
return best;
};

const parseDelimitedText=(rawText,forcedDelim=null)=>{
const text=String(rawText??'').replace(/^\uFEFF/,'');
if(!text.trim())return{rows:[],delimiter:forcedDelim||',',encoding:'utf-8'};
const delim=forcedDelim||detectDelimiter(text);
const rows=[];
let row=[];
let field='';
let inQuotes=false;
for(let i=0;i<text.length;i++){
const ch=text[i];
if(inQuotes){
if(ch==='"'){
if(text[i+1]==='"'){field+='"';i++;}
else{inQuotes=false;}
}else{
field+=ch;
}
}else{
if(ch==='"'&&field===''){
inQuotes=true;
}else if(ch===delim){
row.push(field);
field='';
}else if(ch==='\r'){
if(text[i+1]==='\n')i++;
row.push(field);
rows.push(row);
row=[];
field='';
}else if(ch==='\n'){
row.push(field);
rows.push(row);
row=[];
field='';
}else{
field+=ch;
}
}
}
if(field!==''||row.length>0){
row.push(field);
rows.push(row);
}
const cleaned=rows.filter(r=>r.some(c=>String(c??'').trim()!==''));
return{rows:cleaned,delimiter:delim,encoding:'utf-8'};
};

const getExt=fileName=>{
const m=String(fileName||'').toLowerCase().match(/\.([a-z0-9]+)$/);
return m?m[1]:'';
};

const extractSheetMatrixAndFormulas=(XLSX,ws)=>{
if(!ws||typeof ws!=='object')return{rows:[],formulas:{},ref:''};
let minR=Infinity,maxR=-1,minC=Infinity,maxC=-1;
const keys=Object.keys(ws);
for(let i=0;i<keys.length;i++){
const k=keys[i];
if(!k||k[0]==='!')continue;
const cell=ws[k];
if(!cell||(cell.f===undefined&&cell.v===undefined&&cell.w===undefined))continue;
const pos=XLSX.utils.decode_cell(k);
if(!pos||pos.r<0||pos.c<0)continue;
if(pos.r<minR)minR=pos.r;
if(pos.r>maxR)maxR=pos.r;
if(pos.c<minC)minC=pos.c;
if(pos.c>maxC)maxC=pos.c;
}
if(maxR<minR||maxC<minC)return{rows:[],formulas:{},ref:''};
const rowCount=maxR-minR+1;
const colCount=maxC-minC+1;
const rows=[];
const formulas={};
for(let r=0;r<rowCount;r++){
const row=[];
const absR=minR+r;
for(let c=0;c<colCount;c++){
const absC=minC+c;
const addr=XLSX.utils.encode_cell({r:absR,c:absC});
const cell=ws[addr];
if(!cell){row.push(null);continue;}
if(cell.f)formulas[addr]=String(cell.f);
if(cell.t==='d'&&cell.v instanceof Date&&Number.isFinite(cell.v.getTime())){
row.push(cell.v.toISOString().slice(0,10));
}else if(cell.v!==undefined&&cell.v!==null){
row.push(cell.v);
}else if(cell.w!==undefined&&cell.w!==null){
row.push(cell.w);
}else{
row.push(null);
}
}
rows.push(row);
}
const realRef=XLSX.utils.encode_range({s:{r:minR,c:minC},e:{r:maxR,c:maxC}});
return{rows,formulas,ref:realRef};
};

const decodeDelimitedBuffer=buf=>{
if(typeof TextDecoder==='function'){
const u8=buf instanceof Uint8Array?buf:new Uint8Array(buf);
let text=new TextDecoder('utf-8',{fatal:false}).decode(u8);
let encoding='utf-8';
if(text.includes('\uFFFD')){
try{
text=new TextDecoder('windows-1252').decode(u8);
encoding='windows-1252';
}catch(e){}
}
return{text,encoding};
}
return{text:'',encoding:'utf-8'};
};

const readWorkbook=async(file,opts={})=>{
if(!file)throw new Error('Nenhum arquivo selecionado.');
const fileName=String(file.name||'planilha');
const fileSize=typeof file.size==='number'?file.size:0;
const ext=getExt(fileName);
if(ext==='csv'||ext==='tsv'||ext==='txt'){
let text='';
let encoding='utf-8';
if(typeof file.arrayBuffer==='function'&&typeof TextDecoder==='function'){
const buf=await file.arrayBuffer();
const dec=decodeDelimitedBuffer(buf);
text=dec.text;
encoding=dec.encoding;
}else{
text=await file.text();
}
const forced=ext==='tsv'?'\t':null;
const parsed=parseDelimitedText(text,forced);
const baseName=fileName.replace(/\.[^.]+$/,'').trim()||'Importação CSV';
return{
fileName,
fileSize,
ext,
encoding,
sourceType:'delimited',
delimiter:parsed.delimiter,
sheetNames:[baseName],
sheets:{[baseName]:{name:baseName,rows:parsed.rows,formulas:{},ref:''}},
workbook:null
};
}
if(ext==='xlsx'||ext==='xlsm'||ext==='xls'||ext==='ods'){
const XLSX=await ensureLoaded(opts);
const buf=await file.arrayBuffer();
const wb=XLSX.read(buf,{type:'array',cellFormula:true,cellDates:true,raw:true,dense:false});
const sheetNames=Array.isArray(wb.SheetNames)?wb.SheetNames.slice():[];
const sheets={};
for(const name of sheetNames){
const ws=wb.Sheets[name];
if(!ws)continue;
const extData=extractSheetMatrixAndFormulas(XLSX,ws);
sheets[name]={name,...extData};
}
return{
fileName,
fileSize,
ext,
sourceType:'spreadsheet',
delimiter:null,
sheetNames,
sheets,
workbook:wb
};
}
throw new Error(`Formato ".${ext||'desconhecido'}" não suportado. Use .xlsx, .xlsm, .csv ou .tsv.`);
};

return Object.freeze({
CDN_URL,
isLoaded,
getLastError,
ensureLoaded,
detectDelimiter,
parseDelimitedText,
readWorkbook
});
})();
