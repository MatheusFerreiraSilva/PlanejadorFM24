/* Camada IndexedDB versionada do Hub Unificado (pe_hub_db_v1) — R2 / E0.2 */
const HubDB=(()=>{
const DB_NAME='pe_hub_db_v1';
const SCHEMA_VERSION=1;
const BACKUP_FORMAT='pe-hub-backup-v1';
const STORES=Object.freeze([
'mb_raw_datasets',
'dev_raw_datasets',
'hub_snapshots',
'hub_caches'
]);
const STORE_SET=new Set(STORES);
const DEFAULT_MOTOR_BY_STORE=Object.freeze({
mb_raw_datasets:'mb',
dev_raw_datasets:'dev',
hub_snapshots:'hub',
hub_caches:'cache'
});

let _dbPromise=null;
let _mode='idle'; // 'idle' | 'indexeddb' | 'memory'
let _lastError=null;
const _mem=new Map(STORES.map(s=>[s,new Map()]));

const isPlainObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const isSupported=()=>typeof indexedDB!=='undefined'&&indexedDB!==null&&typeof indexedDB.open==='function';
const genId=()=>{
try{if(typeof uid==='function')return'hub_'+uid()+'_'+Date.now().toString(36);}catch(e){}
return'hub_'+Math.random().toString(36).slice(2,9)+'_'+Date.now().toString(36);
};
const assertStore=store=>{
if(!STORE_SET.has(store))throw new Error(`Store inválida no HubDB: "${String(store)}"`);
};
const cloneVal=v=>{
if(v===undefined)return null;
try{if(typeof structuredClone==='function')return structuredClone(v);}catch(e){}
try{return JSON.parse(JSON.stringify(v));}catch(e){return v;}
};
const calcByteSize=payload=>{
if(payload===null||payload===undefined)return 0;
try{
const str=JSON.stringify(payload);
if(typeof TextEncoder!=='undefined')return new TextEncoder().encode(str).length;
return str.length;
}catch(e){return 0;}
};
const normalizeRecord=(store,record,opts={})=>{
if(!isPlainObj(record))throw new Error('Registro inválido: esperado objeto.');
const now=new Date().toISOString();
const id=typeof record.id==='string'&&record.id.trim()?record.id.trim():genId();
const payload=record.payload!==undefined?cloneVal(record.payload):null;
const rawMeta=isPlainObj(record.meta)?cloneVal(record.meta):{};
const byteSize=(typeof rawMeta.byteSize==='number'&&Number.isFinite(rawMeta.byteSize)&&rawMeta.byteSize>=0)?Math.round(rawMeta.byteSize):calcByteSize(payload);
rawMeta.byteSize=byteSize;
const createdAt=(typeof record.createdAt==='string'&&record.createdAt.trim())?record.createdAt:now;
const updatedAt=(opts.preserveTimestamps&&typeof record.updatedAt==='string'&&record.updatedAt.trim())?record.updatedAt:now;
return{
id,
schemaVersion:SCHEMA_VERSION,
motor:typeof record.motor==='string'&&record.motor.trim()?record.motor.trim():DEFAULT_MOTOR_BY_STORE[store],
saveKey:typeof record.saveKey==='string'?record.saveKey:'',
label:typeof record.label==='string'?record.label:'',
sourceFile:typeof record.sourceFile==='string'?record.sourceFile:'',
createdAt,
updatedAt,
meta:rawMeta,
payload
};
};
const stripPayload=rec=>{
if(!rec)return rec;
const{payload:_omitted,...rest}=rec;
return rest;
};
const sortDescByUpdated=arr=>arr.sort((a,b)=>{
const ta=Date.parse(a?.updatedAt||a?.createdAt||'')||0;
const tb=Date.parse(b?.updatedAt||b?.createdAt||'')||0;
return tb-ta;
});
const applyFilter=(arr,filter)=>{
if(!isPlainObj(filter))return arr;
return arr.filter(r=>{
if(filter.saveKey!=null&&r.saveKey!==filter.saveKey)return false;
if(filter.motor!=null&&r.motor!==filter.motor)return false;
if(filter.datasetId!=null&&r.meta?.datasetId!==filter.datasetId)return false;
return true;
});
};
const createStores=db=>{
if(!db.objectStoreNames.contains('mb_raw_datasets')){
const s=db.createObjectStore('mb_raw_datasets',{keyPath:'id'});
s.createIndex('by_updatedAt','updatedAt',{unique:false});
s.createIndex('by_saveKey','saveKey',{unique:false});
}
if(!db.objectStoreNames.contains('dev_raw_datasets')){
const s=db.createObjectStore('dev_raw_datasets',{keyPath:'id'});
s.createIndex('by_updatedAt','updatedAt',{unique:false});
s.createIndex('by_saveKey','saveKey',{unique:false});
}
if(!db.objectStoreNames.contains('hub_snapshots')){
const s=db.createObjectStore('hub_snapshots',{keyPath:'id'});
s.createIndex('by_motor','motor',{unique:false});
s.createIndex('by_createdAt','createdAt',{unique:false});
}
if(!db.objectStoreNames.contains('hub_caches')){
const s=db.createObjectStore('hub_caches',{keyPath:'id'});
s.createIndex('by_datasetId','meta.datasetId',{unique:false});
s.createIndex('by_updatedAt','updatedAt',{unique:false});
}
};
const fallbackToMemory=reason=>{
_mode='memory';
_lastError=reason?String(reason):'IndexedDB indisponível';
return{mode:'memory',db:null,dbName:DB_NAME,schemaVersion:SCHEMA_VERSION,lastError:_lastError};
};
const open=()=>{
if(_dbPromise)return _dbPromise;
if(!isSupported()){
_dbPromise=Promise.resolve(fallbackToMemory('API IndexedDB não suportada neste ambiente.'));
return _dbPromise;
}
_dbPromise=new Promise(resolve=>{
let settled=false;
const finish=res=>{if(!settled){settled=true;clearTimeout(timer);resolve(res);}};
const timer=setTimeout(()=>{
finish(fallbackToMemory('Tempo esgotado (4s) ao abrir IndexedDB; operando em memória.'));
},4000);
let req;
try{
req=indexedDB.open(DB_NAME,SCHEMA_VERSION);
}catch(err){
finish(fallbackToMemory(err?.message||'Falha síncrona ao abrir IndexedDB.'));
return;
}
req.onupgradeneeded=e=>{
try{createStores(e.target.result);}catch(err){_lastError=err?.message||'Erro em onupgradeneeded';}
};
req.onblocked=()=>{
finish(fallbackToMemory('Abertura do IndexedDB bloqueada por outra aba; operando em memória.'));
};
req.onerror=()=>{
finish(fallbackToMemory(req.error?.message||'Erro ao abrir IndexedDB; operando em memória.'));
};
req.onsuccess=()=>{
const db=req.result;
if(settled){try{db.close();}catch(e){}return;}
db.onversionchange=()=>{try{db.close();}catch(e){}_dbPromise=null;};
_mode='indexeddb';
_lastError=null;
finish({mode:'indexeddb',db,dbName:DB_NAME,schemaVersion:SCHEMA_VERSION,lastError:null});
};
});
return _dbPromise;
};
const withTx=async(store,txMode,fn)=>{
const conn=await open();
if(conn.mode!=='indexeddb'||!conn.db)return fn(null,true);
return new Promise((resolve,reject)=>{
let tx;
try{
tx=conn.db.transaction(store,txMode);
}catch(err){
reject(err);return;
}
let out;
let fnErr=null;
tx.oncomplete=()=>fnErr?reject(fnErr):resolve(out);
tx.onabort=()=>reject(tx.error||fnErr||new Error('Transação IndexedDB abortada.'));
tx.onerror=()=>reject(tx.error||fnErr||new Error('Erro na transação IndexedDB.'));
try{
const req=fn(tx.objectStore(store),false);
if(req&&typeof req==='object'&&'onsuccess' in req){
req.onsuccess=()=>{out=req.result;};
req.onerror=()=>{fnErr=req.error||new Error('Erro em operação IndexedDB.');};
}else{
out=req;
}
}catch(err){
fnErr=err;
try{tx.abort();}catch(e){}
}
});
};
const put=async(store,record,opts={})=>{
assertStore(store);
const clean=normalizeRecord(store,record,opts);
await withTx(store,'readwrite',(os,isMem)=>{
if(isMem){_mem.get(store).set(clean.id,cloneVal(clean));return clean;}
return os.put(clean);
});
return clean;
};
const get=async(store,id)=>{
assertStore(store);
if(id===null||id===undefined||String(id)==='')return null;
const key=String(id);
const res=await withTx(store,'readonly',(os,isMem)=>{
if(isMem)return cloneVal(_mem.get(store).get(key)||null);
return os.get(key);
});
return res||null;
};
const list=async(store,filter)=>{
assertStore(store);
const rows=await withTx(store,'readonly',(os,isMem)=>{
if(isMem)return Array.from(_mem.get(store).values()).map(cloneVal);
return os.getAll();
});
return sortDescByUpdated(applyFilter(Array.isArray(rows)?rows:[],filter));
};
const listMeta=async(store,filter)=>{
const rows=await list(store,filter);
return rows.map(stripPayload);
};
const remove=async(store,id)=>{
assertStore(store);
if(id===null||id===undefined||String(id)==='')return false;
const key=String(id);
await withTx(store,'readwrite',(os,isMem)=>{
if(isMem){_mem.get(store).delete(key);return true;}
return os.delete(key);
});
return true;
};
const clearStore=async store=>{
assertStore(store);
await withTx(store,'readwrite',(os,isMem)=>{
if(isMem){_mem.get(store).clear();return true;}
return os.clear();
});
return true;
};
const clearAll=async()=>{
for(const s of STORES)await clearStore(s);
return true;
};
const estimateQuota=async()=>{
try{
if(typeof navigator!=='undefined'&&navigator.storage&&typeof navigator.storage.estimate==='function'){
const est=await navigator.storage.estimate();
return{
usage:typeof est.usage==='number'&&Number.isFinite(est.usage)?est.usage:null,
quota:typeof est.quota==='number'&&Number.isFinite(est.quota)?est.quota:null,
supported:true
};
}
}catch(e){}
return{usage:null,quota:null,supported:false};
};
const getSummary=async()=>{
const conn=await open();
const counts={};
const approxJsonBytesByStore={};
let totalRecords=0;
let totalApproxBytes=0;
for(const s of STORES){
const metas=await listMeta(s);
counts[s]=metas.length;
totalRecords+=metas.length;
const bytes=metas.reduce((acc,m)=>{
const sz=Number(m?.meta?.byteSize);
return acc+(Number.isFinite(sz)&&sz>=0?sz:0);
},0);
approxJsonBytesByStore[s]=bytes;
totalApproxBytes+=bytes;
}
const quota=await estimateQuota();
return{
mode:conn.mode||_mode,
dbName:DB_NAME,
schemaVersion:SCHEMA_VERSION,
lastError:conn.lastError||_lastError,
counts,
totalRecords,
approxJsonBytesByStore,
totalApproxBytes,
quota
};
};
const exportBackup=async({includeCaches=false}={})=>{
await open();
const stores={};
for(const s of STORES){
if(s==='hub_caches'&&!includeCaches)continue;
stores[s]=await list(s);
}
return{
format:BACKUP_FORMAT,
schemaVersion:SCHEMA_VERSION,
dbName:DB_NAME,
exportedAt:new Date().toISOString(),
includeCaches:!!includeCaches,
stores
};
};
const looksLikePlanExport=obj=>{
if(Array.isArray(obj))return true;
if(!isPlainObj(obj))return false;
if(obj.format===BACKUP_FORMAT)return false;
const hasPlanFields=('form' in obj||'sell' in obj||'loan' in obj||'buy' in obj)&&('club' in obj||'season' in obj||'cur' in obj);
return hasPlanFields;
};
const validateBackup=obj=>{
const warnings=[];
if(!obj||typeof obj!=='object'){
return{valid:false,error:'Backup inválido: conteúdo JSON não é um objeto.',warnings};
}
if(looksLikePlanExport(obj)){
return{
valid:false,
error:'Este arquivo parece ser um save de planejamento (pe_plans_fm24), não um backup do Hub (pe-hub-backup-v1). Use "Importar JSON" na seção Planejamento / Save.',
warnings
};
}
if(obj.format!==BACKUP_FORMAT){
return{
valid:false,
error:`Formato inválido: esperado "${BACKUP_FORMAT}", recebido "${String(obj.format??'ausente')}".`,
warnings
};
}
if(typeof obj.schemaVersion!=='number'||!Number.isInteger(obj.schemaVersion)||obj.schemaVersion<1){
return{valid:false,error:'schemaVersion ausente ou inválido no backup do Hub.',warnings};
}
if(obj.schemaVersion>SCHEMA_VERSION){
return{
valid:false,
error:`Versão do backup (${obj.schemaVersion}) é mais recente que a suportada (${SCHEMA_VERSION}).`,
warnings
};
}
if(!isPlainObj(obj.stores)){
return{valid:false,error:'Backup inválido: campo "stores" ausente ou malformado.',warnings};
}
const keys=Object.keys(obj.stores);
const counts={};
let totalRecords=0;
for(const k of keys){
if(!STORE_SET.has(k)){
return{valid:false,error:`Store desconhecida no backup: "${k}".`,warnings};
}
const listVal=obj.stores[k];
if(!Array.isArray(listVal)){
return{valid:false,error:`Store "${k}" deve ser uma lista (array) de registros.`,warnings};
}
for(let i=0;i<listVal.length;i++){
const rec=listVal[i];
if(!isPlainObj(rec)){
return{valid:false,error:`Registro ${i} em "${k}" não é um objeto válido.`,warnings};
}
if(typeof rec.id!=='string'||!rec.id.trim()){
return{valid:false,error:`Registro ${i} em "${k}" está sem "id" válido.`,warnings};
}
}
counts[k]=listVal.length;
totalRecords+=listVal.length;
}
if(keys.length===0){
warnings.push('Backup não contém stores para restaurar.');
}
return{valid:true,warnings,summary:{totalRecords,counts,stores:keys}};
};
const importBackup=async(obj,{mode='replace'}={})=>{
const v=validateBackup(obj);
if(!v.valid){
return{ok:false,error:v.error,warnings:v.warnings,mode,importedCounts:{},totalImported:0};
}
const normMode=mode==='merge'?'merge':'replace';
const importedCounts={};
let totalImported=0;
const storeKeys=Object.keys(obj.stores);
const replacingRaw=normMode==='replace'&&(storeKeys.includes('mb_raw_datasets')||storeKeys.includes('dev_raw_datasets'));
if(replacingRaw&&!storeKeys.includes('hub_caches')){
await clearStore('hub_caches');
}
for(const s of storeKeys){
if(normMode==='replace')await clearStore(s);
const recs=obj.stores[s];
importedCounts[s]=0;
for(let i=0;i<recs.length;i++){
await put(s,recs[i],{preserveTimestamps:true});
importedCounts[s]++;
totalImported++;
}
}
return{ok:true,mode:normMode,importedCounts,totalImported,warnings:v.warnings};
};

return Object.freeze({
DB_NAME,
SCHEMA_VERSION,
BACKUP_FORMAT,
STORES,
isSupported,
open,
put,
get,
list,
listMeta,
remove,
clearStore,
clearAll,
estimateQuota,
getSummary,
exportBackup,
validateBackup,
importBackup
});
})();
