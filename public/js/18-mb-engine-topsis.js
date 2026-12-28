/* Motor matemático [MB TOPSIS] — Moneyball FM 2024 V4.9 (R3 / E1)
 * 100% JavaScript puro (sem DOM/React), testável em Node vm.
 * ZERO mutação em pe_plans_fm24, d.vT, d.vS, d._impRev ou calcScores v6.0.
 */
const MBEngine=(()=>{
const CANONICAL_SHEETS=Object.freeze([
'Goleiros',
'Zagueiros',
'Laterais',
'Volantes',
'Box-To-Box',
'Armadores',
'Avançados',
'Overall Análise',
'Time Estatísticas'
]);

const DEFAULT_CONFIG=Object.freeze({
method:'topsis',        // 'topsis' | 'euclidean'
winsorEnabled:true,
winsorZ:3,
minMins:390,
paretoX:'salAnnual',    // 'salAnnual' | 'valMid' | 'age' | 'costPerGA'
cutMode:'median',       // 'median' | 'mean' | 'manual'
manualPct:50,
elitePct:80,
trifectaMaxAge:25,
excludeMyClub:false,
sourceCur:'',
sourcePeriod:'monthly', // 'weekly' | 'monthly' | 'annual'
manualRate:null,
saveDate:''
});

/* Perfis de posição — Armadores ESTRITAMENTE SEPARADO de Box-To-Box, Volantes e Avançados */
const DEFAULT_PROFILES=Object.freeze({
'Goleiros':{
key:'goleiros',label:'Goleiro (GR)',isGK:true,
desc:'Foco em defesas, gols evitados (xGP/90), segurança aérea e saída de bola.',
pillars:[
{id:'defesas',label:'Defesas & Reflexo',weight:30,dir:'benefit',match:['defesas','% def','sv %','save %','def/90','defesas/90','sv']},
{id:'xgp',label:'Gols Evitados (xGP)',weight:25,dir:'benefit',match:['xgp','gols evit','goals prevented','psxg','xg-']},
{id:'seguranca',label:'Segurança & CS',weight:20,dir:'benefit',match:['clean','sem sofr','cs%','cs %','sgs','jogos sem']},
{id:'aereo',label:'Domínio Aéreo',weight:10,dir:'benefit',match:['aer','aér','saída','recolh','cross']},
{id:'jogo_pes',label:'Saída com os Pés',weight:10,dir:'benefit',match:['pas %','% pas','passes c','pass %','passe','dist']},
{id:'nota',label:'Regularidade',weight:5,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Zagueiros':{
key:'zagueiros',label:'Zagueiro (ZAG)',isGK:false,
desc:'Duelos defensivos, jogo aéreo, interceptações, disciplina posicional e construção limpa.',
pillars:[
{id:'defesa',label:'Desarmes & Interceptações',weight:30,dir:'benefit',match:['des','tck','int','rec','alív','clr','bloq','blk']},
{id:'aereo',label:'Jogo Aéreo',weight:22,dir:'benefit',match:['aer','aér','cab','hdr','hea','duel']},
{id:'construcao',label:'Construção & Passe',weight:20,dir:'benefit',match:['pas','pr. p','prog','pass']},
{id:'posse',label:'Retenção & Erros',weight:13,dir:'benefit',match:['posse','poss','con','ret','press']},
{id:'disciplina',label:'Faltas / Cartões',weight:5,dir:'cost',match:['falt','foul','ama','yel','ver','red','erro','err','perda']},
{id:'nota',label:'Nota & Impacto',weight:10,dir:'benefit',match:['classif','av rat','nota','clm','rat','xg']}
]
},
'Laterais':{
key:'laterais',label:'Lateral / Ala (LAT)',isGK:false,
desc:'Equilíbrio entre contenção lateral, cruzamentos, progressão, sprints e criação.',
pillars:[
{id:'criacao',label:'Cruzamentos & Criação',weight:25,dir:'benefit',match:['cruz','crs','xa','ast','pd','kp','ocg','ccc','oport']},
{id:'defesa',label:'Defesa & Pressão',weight:25,dir:'benefit',match:['des','tck','int','rec','press','pr/90']},
{id:'mobilidade',label:'Drible & Mobilidade',weight:20,dir:'benefit',match:['fint','drb','drib','sprint','dist','corr']},
{id:'construcao',label:'Passe & Progressão',weight:18,dir:'benefit',match:['pas','prog','pr. p','pass']},
{id:'disciplina',label:'Risco / Perdas',weight:4,dir:'cost',match:['falt','foul','perda','erro','err','ama','ver']},
{id:'nota',label:'Regularidade',weight:8,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Volantes':{
key:'volantes',label:'Volante (VOL)',isGK:false,
desc:'Primeiro homem de proteção: desarmes, interceptações, pressão, passe seguro e posse.',
pillars:[
{id:'contencao',label:'Contenção & Desarmes',weight:30,dir:'benefit',match:['des','tck','int','rec','bloq','blk']},
{id:'pressao',label:'Pressão & Cobertura',weight:18,dir:'benefit',match:['press','dist','sprint','corr','aér','aer']},
{id:'construcao',label:'Passe & Progressão',weight:24,dir:'benefit',match:['pas','prog','pr. p','pass','abert']},
{id:'retencao',label:'Retenção de Posse',weight:12,dir:'benefit',match:['posse','poss','con','ret','drb','fint']},
{id:'disciplina',label:'Faltas / Cartões',weight:8,dir:'cost',match:['falt','foul','ama','ver','perda','erro','err']},
{id:'nota',label:'Nota & Impacto',weight:8,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Box-To-Box':{
key:'box_to_box',label:'Box-To-Box (BBM)',isGK:false,
desc:'Meio-campista de dupla área: motor físico, chegada à área, desarmes e ligação.',
pillars:[
{id:'motor',label:'Volume & Pressão',weight:22,dir:'benefit',match:['dist','sprint','press','corr','min']},
{id:'ligacao',label:'Passe & Progressão',weight:22,dir:'benefit',match:['pas','prog','pr. p','pass']},
{id:'chegada',label:'Chegada & Finalização',weight:20,dir:'benefit',match:['gol','gls','xg','rem','sh','g+a','ast']},
{id:'defesa',label:'Defesa & Recuperação',weight:20,dir:'benefit',match:['des','tck','int','rec','aér','aer']},
{id:'drible',label:'Drible & Condução',weight:10,dir:'benefit',match:['fint','drb','drib','con']},
{id:'nota',label:'Nota & Consistência',weight:6,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Armadores':{
key:'armadores',label:'Armador / Criador (ARM)',isGK:false,
desc:'Perfil exclusivo e separado de Box-To-Box: passes decisivos, xA, OCG, visão e drible curto.',
pillars:[
{id:'criacao',label:'Passes Decisivos & xA',weight:32,dir:'benefit',match:['pd','kp','xa','xag','ocg','ccc','oport','ast','ass']},
{id:'progressao',label:'Progressão & Passe',weight:24,dir:'benefit',match:['pas','prog','pr. p','pass','cruz','crs']},
{id:'drible',label:'Drible & Desequilíbrio',weight:16,dir:'benefit',match:['fint','drb','drib','con','posse']},
{id:'finalizacao',label:'Ameaça de Gol',weight:16,dir:'benefit',match:['gol','gls','xg','rem','sh','g+a']},
{id:'pressao',label:'Pressão Pós-Perda',weight:5,dir:'benefit',match:['press','int','des','rec']},
{id:'nota',label:'Nota & Consistência',weight:7,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Avançados':{
key:'avancados',label:'Avançado / Atacante (ATA)',isGK:false,
desc:'Produção ofensiva: gols sem pênalti, xG, eficiência de finalização, OCG e mobilidade.',
pillars:[
{id:'gols',label:'Gols & xG',weight:32,dir:'benefit',match:['npg','gol','gls','xg','g+a','g-a']},
{id:'finalizacao',label:'Volume & Precisão de Chute',weight:20,dir:'benefit',match:['rem','sh','alvo','sot','conv','chut']},
{id:'criacao',label:'Assistências & xA',weight:18,dir:'benefit',match:['ast','ass','xa','pd','kp','ocg','ccc','oport']},
{id:'drible',label:'Drible & Mobilidade',weight:14,dir:'benefit',match:['fint','drb','drib','sprint','dist']},
{id:'aereo',label:'Duelo Aéreo & Pressão',weight:8,dir:'benefit',match:['aer','aér','cab','press']},
{id:'nota',label:'Nota & Consistência',weight:8,dir:'benefit',match:['classif','av rat','nota','clm','rat']}
]
},
'Overall Análise':{
key:'overall',label:'Overall Análise (Geral)',isGK:false,
desc:'Visão consolidada transversal entre setores da base Moneyball V4.9.',
pillars:[
{id:'ataque',label:'Impacto Ofensivo',weight:28,dir:'benefit',match:['gol','xg','ast','xa','g+a','rem','npg']},
{id:'criacao',label:'Criação & Passe',weight:26,dir:'benefit',match:['pd','kp','ocg','pas','prog','cruz']},
{id:'drible',label:'Drible & Dinâmica',weight:16,dir:'benefit',match:['fint','drb','sprint','dist','press']},
{id:'defesa',label:'Defesa & Aéreo',weight:18,dir:'benefit',match:['des','tck','int','rec','aer','aér']},
{id:'nota',label:'Regularidade',weight:12,dir:'benefit',match:['classif','av rat','nota','clm','rat','ovr','topsis','idx']}
]
},
'Time Estatísticas':{
key:'team',label:'Time Estatísticas',isGK:false,isTeam:true,
desc:'Comparativo coletivo de equipes (xG, xGA, posse, passes e eficiência).',
pillars:[
{id:'ataque',label:'Ataque & xG',weight:30,dir:'benefit',match:['gol','xg','rem','g+a','criad','chut']},
{id:'defesa',label:'Solidez Defensiva',weight:25,dir:'cost',match:['sofr','xga','gc','gols c','contra']},
{id:'posse',label:'Posse & Construção',weight:25,dir:'benefit',match:['posse','pas','prog','ppda']},
{id:'desempenho',label:'Pontos & Eficiência',weight:20,dir:'benefit',match:['pts','pont','vit','win','ef','sg','saldo']}
]
}
});

const normKey=s=>String(s??'').replace(/\u00a0/g,' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9%+/ ]/g,' ').replace(/\s+/g,' ').trim();

const stripNbsp=s=>String(s??'').replace(/[\u00a0\u202f\u2007]/g,' ').trim();

const RE_NA_MB=/^(?:[-–—]+|\?|n\s*\/\s*[da]|n\/a|n\/d|sem\s+valor(?:\s+estimado)?|n[aã]o\s+est[aá]\s+[aà]\s+venda|not\s+for\s+sale|sem\s+data(?:\s+final)?|desconhecido|vazio|null|undefined)$/i;
const RE_SKIP_NAME=/^(?:sem\s+jogador(?:\s+adicionado)?|vazio|empty|n\/a|n\/d|[-–—]+|total|m[eé]dia|average|minimo|m[ií]nimo|maximo|m[aá]ximo|pesos?)$/i;

const matchCanonicalSheet=rawName=>{
const k=normKey(rawName);
if(!k)return null;
for(const c of CANONICAL_SHEETS){
if(normKey(c)===k)return c;
}
if(/\b(goleir|goalkeep|^gr$|^gk$)/i.test(k))return'Goleiros';
if(/\b(zagueir|defens.*centr|central.*def|^dc$|^zag$)/i.test(k))return'Zagueiros';
if(/\b(latera|alas?\b|fullback|wingback|^lat$|^dd$|^de$)/i.test(k))return'Laterais';
if(/\b(volant|defens.*mid|^dm$|^md$|^vol$)/i.test(k))return'Volantes';
if(/\b(box\s*to\s*box|box\s*2\s*box|\bbbm\b|meio.*camp.*centr|\bb2b\b)/i.test(k))return'Box-To-Box';
if(/\b(armador|playmak|enganche|criador|meia\s*atac|\barm\b|\bamc\b|\bmo\b)/i.test(k))return'Armadores';
if(/\b(avancad|atacant|striker|forward|ponta|\bata\b|\bpl\b|\bst\b)/i.test(k))return'Avançados';
if(/\b(overall|geral|consolid|resumo\s+analis)/i.test(k))return'Overall Análise';
if(/\b(time|equipe|clubes?\s+estat|team\s+stat)/i.test(k))return'Time Estatísticas';
return null;
};

/* Corrige armadilha EN vírgula-milhares ("£ 50,000" -> 50000) preservando decimais PT-BR ("0,125", "0,350") */
const preprocessEnThousands=str=>{
return str.replace(/(?<![.,\d])([1-9]\d{0,2}(?:,\d{3})+)(\.\d+)?(?![,\d])/g,(_,intPart,decPart)=>{
return intPart.replace(/,/g,'')+(decPart||'');
});
};

const parseMoneyMB=raw=>{
if(raw===null||raw===undefined)return{value:null,valid:false,reason:'empty',currency:null,period:null};
if(typeof raw==='number'){
if(!Number.isFinite(raw))return{value:null,valid:false,reason:'nan',currency:null,period:null};
return{value:raw,valid:true,reason:null,currency:null,period:null};
}
const s=stripNbsp(raw);
if(!s)return{value:null,valid:false,reason:'empty',currency:null,period:null};
if(RE_NA_MB.test(s))return{value:null,valid:false,reason:'na',currency:null,period:null};
const enDec=s.match(/(?<![.,\d])(-?\s*)([1-9]\d{0,2}(?:,\d{3})+\.\d+)(?![,\d])/);
if(enDec&&!/(?:[mM]ilh|[mM]illion|[mM][iI]\b|[mM]il\b|[mMkK]\b)/.test(s)){
const currency=typeof SharedFinanceCodec==='object'&&SharedFinanceCodec?.detectCurrency?SharedFinanceCodec.detectCurrency(s):null;
const period=typeof SharedFinanceCodec==='object'&&SharedFinanceCodec?.detectPeriod?SharedFinanceCodec.detectPeriod(s):null;
const neg=/^\s*(?:-\s*[R$€£¥\s]*\d|[R$€£¥\s]*-\s*\d)/.test(s)?-1:1;
const v=parseFloat(enDec[2].replace(/,/g,''));
if(Number.isFinite(v))return{value:neg*v,valid:true,reason:null,currency,period};
}
const pre=preprocessEnThousands(s);
if(typeof SharedFinanceCodec==='object'&&SharedFinanceCodec?.parseMoneyDetailed){
const res=SharedFinanceCodec.parseMoneyDetailed(pre);
return{value:res.valid?res.value:null,valid:res.valid,reason:res.reason,currency:res.currency,period:res.period};
}
const cleaned=pre.replace(/[^\d.,-]/g,'').replace(/\.(?=\d{3}\b)/g,'').replace(',','.');
const v=parseFloat(cleaned);
return Number.isFinite(v)?{value:v,valid:true,reason:null,currency:null,period:null}:{value:null,valid:false,reason:'nan',currency:null,period:null};
};

const parseRangeMB=raw=>{
if(raw===null||raw===undefined)return{min:null,max:null,mid:null,valid:false,reason:'empty',currency:null,period:null};
if(typeof raw==='number'){
if(!Number.isFinite(raw))return{min:null,max:null,mid:null,valid:false,reason:'nan',currency:null,period:null};
return{min:raw,max:raw,mid:raw,valid:true,reason:null,currency:null,period:null};
}
const s=stripNbsp(raw);
if(!s)return{min:null,max:null,mid:null,valid:false,reason:'empty',currency:null,period:null};
if(RE_NA_MB.test(s))return{min:null,max:null,mid:null,valid:false,reason:'na',currency:null,period:null};
const pre=preprocessEnThousands(s);
if(typeof SharedFinanceCodec==='object'&&SharedFinanceCodec?.parseRangeDetailed){
const res=SharedFinanceCodec.parseRangeDetailed(pre);
return{min:res.valid?res.min:null,max:res.valid?res.max:null,mid:res.valid?res.mid:null,valid:res.valid,reason:res.reason,currency:res.currency,period:res.period};
}
const m=parseMoneyMB(pre);
return{min:m.value,max:m.value,mid:m.value,valid:m.valid,reason:m.reason,currency:m.currency,period:m.period};
};

const parseMetricNum=raw=>{
if(raw===null||raw===undefined)return null;
if(typeof raw==='number')return Number.isFinite(raw)?raw:null;
let s=stripNbsp(raw);
if(!s||RE_NA_MB.test(s))return null;
const isPct=/%$/.test(s);
s=s.replace(/%/g,'').trim();
if(!/\d/.test(s))return null;
s=preprocessEnThousands(s);
if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)){
s=s.replace(/\./g,'').replace(',','.');
}else if(/^-?\d+,\d+$/.test(s)){
s=s.replace(',','.');
}else if(/^-?\d+,\d{1,2}$/.test(s)){
s=s.replace(',','.');
}else if(s.includes(',')&&s.includes('.')){
s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
}
const v=parseFloat(s);
if(!Number.isFinite(v))return null;
return isPct?v:v;
};

const parseMinutesMB=raw=>{
const v=parseMetricNum(raw);
if(v===null||v<0)return 0;
return Math.round(v);
};

const parseDateMB=raw=>{
if(raw===null||raw===undefined)return null;
if(raw instanceof Date&&Number.isFinite(raw.getTime()))return raw.toISOString().slice(0,10);
if(typeof raw==='number'&&raw>20000&&raw<80000){
const ms=Math.round((raw-25569)*86400*1000);
const dt=new Date(ms);
if(Number.isFinite(dt.getTime()))return dt.toISOString().slice(0,10);
}
const s=stripNbsp(raw);
if(!s||RE_NA_MB.test(s))return null;
let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
if(m)return`${m[1]}-${String(m[2]).padStart(2,'0')}-${String(m[3]).padStart(2,'0')}`;
m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
if(m){
const d=Math.max(1,Math.min(31,+m[1]));
const mo=Math.max(1,Math.min(12,+m[2]));
return`${m[3]}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
m=s.match(/^(\d{1,2})[\/.-](\d{4})$/);
if(m){
const mo=Math.max(1,Math.min(12,+m[1]));
return`${m[2]}-${String(mo).padStart(2,'0')}-28`;
}
const months={jan:1,fev:2,feb:2,mar:3,abr:4,apr:4,mai:5,may:5,jun:6,jul:7,ago:8,aug:8,set:9,sep:9,out:10,oct:10,nov:11,dez:12,dec:12};
m=s.match(/(\d{1,2})?\s*([a-zA-ZçÇ]{3,})\.?\s*(?:de\s*)?(\d{4})/);
if(m){
const mk=normKey(m[2]).slice(0,3);
if(months[mk]){
const d=m[1]?Math.max(1,Math.min(31,+m[1])):28;
return`${m[3]}-${String(months[mk]).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
}
m=s.match(/\b((?:19|20)\d{2})\b/);
if(m)return`${m[1]}-06-30`;
return null;
};

const monthDiff=(fromIso,toIso)=>{
if(!fromIso||!toIso)return null;
const a=Date.parse(fromIso+'T00:00:00Z');
const b=Date.parse(toIso+'T00:00:00Z');
if(!Number.isFinite(a)||!Number.isFinite(b))return null;
return(b-a)/(1000*60*60*24*30.4375);
};

/* Descoberta dinâmica de papéis de metadados — zero índices fixos hardcoded */
const ROLE_PATTERNS=Object.freeze({
uid:[/^u?id$/,/^id\s*fm$/,/^fm\s*id$/],
name:[/^nome$/,/^jogador$/,/^player$/,/^name$/,/^atleta$/,/^equipe$/,/^time$/,/^clube\/equipe$/],
club:[/^clube$/,/^club$/,/^equipa$/,/^equipe$/,/^time$/,/^team$/],
pos:[/^pos(?:i[cç][aã]o)?$/,/^position$/,/^pos\.?$/,/^melhor\s*pos/],
age:[/^idade$/,/^age$/,/^id\.?$/],
nat:[/^nac(?:ionalidade)?$/,/^nat\.?$/,/^pa[ií]s$/,/^country$/],
mins:[/^min(?:utos)?$/,/^mins?\.?$/,/^minutos\s+jogados$/,/^minutes$/],
games:[/^jog(?:os)?$/,/^jgs$/,/^apps$/,/^partidas$/],
wage:[/sal[aá]r/,/^wage/,/^ordenad/],
value:[/valor\s*(?:de\s*transf|est|merc)?/,/^value/,/^pre[cç]o/,/^price/],
exp:[/expir/,/fim\s*cont/,/t[eé]rmino/,/vence/,/data\s*final/,/^exp$/,/^fim$/,/\bcontrat/],
height:[/altur/,/^height/],
foot:[/^p[eé]\s*pref/,/^foot/,/^preferred\s*foot/],
ga:[/^g\s*\+\s*a$/,/^g\/a$/,/^part.*gols/,/^contrib.*gol/],
goals:[/^gols?$/,/^gls$/,/^goals?$/],
assists:[/^ass?(?:ist)?s?\.?$/,/^ast$/,/\bassistenc/],
rating:[/classif/,/^av\s*rat$/,/^nota$/,/^clm$/,/^rating$/],
topsis_excel:[/topsis/,/score\s*excel/,/pontua[cç][aã]o\s*final/]
});

const HEADER_SCORE_TOKENS=['nome','jogador','player','clube','club','idade','age','pos','min','sal','wage','valor','value','exp','pas','des','gol','xg','xa','def','classif','nota','time','equipe'];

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
if(HEADER_SCORE_TOKENS.some(t=>nk.includes(t)))tokHits++;
}
const score=tokHits*5+strCells*1.1+nonEmpty*0.2;
if(nonEmpty>=2&&score>bestScore){bestScore=score;bestIdx=r;}
}
return bestIdx;
};

const makeColHeader=(raw,idx)=>{
const s=stripNbsp(raw);
return s||`Col_${idx+1}`;
};

const classifyColRole=(header,isTeamSheet=false)=>{
const nk=normKey(header);
if(!nk)return null;
for(const[role,pats] of Object.entries(ROLE_PATTERNS)){
if(isTeamSheet&&role==='club')continue;
if(role==='exp'&&/\b(tipo|situac|status)\b/.test(nk)&&!/\b(expir|fim|termin|venc|data\s*final)\b/.test(nk))continue;
if(pats.some(re=>re.test(nk)))return role;
}
return null;
};

const colLetterFromIndex=idx=>{
let n=idx+1,s='';
while(n>0){const rem=(n-1)%26;s=String.fromCharCode(65+rem)+s;n=Math.floor((n-1)/26);}
return s;
};

const parseTopsisTerms=formula=>{
const s=String(formula||'').trim();
if(!s)return[];
const terms=[];
const re=/([A-Z]{1,3})\$?\d+\s*\*\s*([+-]?\d+(?:[.,]\d+)?)/gi;
let m;
while((m=re.exec(s))!==null){
const w=parseFloat(String(m[2]).replace(',','.'));
if(Number.isFinite(w))terms.push({col:m[1].toUpperCase(),weight:w});
}
if(!terms.length){
const re2=/([+-]?\d+(?:[.,]\d+)?)\s*\*\s*([A-Z]{1,3})\$?\d+/gi;
while((m=re2.exec(s))!==null){
const w=parseFloat(String(m[1]).replace(',','.'));
if(Number.isFinite(w))terms.push({col:m[2].toUpperCase(),weight:w});
}
}
return terms;
};

const readTopsisModel=sheetRaw=>{
const formulas=sheetRaw?.formulas||{};
const entries=Object.entries(formulas);
if(!entries.length){
return{hasExcelFormulas:false,formulaCount:0,sampleFormulas:[],discoveredTerms:[],note:'Sem fórmulas Excel detectadas (arquivo CSV/TSV ou planilha sem fórmulas); cálculo integral em JavaScript.'};
}
const topsisHits=entries.filter(([,f])=>/SQRT|SUMXMY2|SUMSQ|TOPSIS|MIN\(|MAX\(/i.test(String(f||'')));
const discovered=[];
for(const[addr,f] of topsisHits.slice(0,12)){
const t=parseTopsisTerms(f);
if(t.length)discovered.push({addr,terms:t});
}
return{
hasExcelFormulas:true,
formulaCount:entries.length,
topsisFormulaCount:topsisHits.length,
sampleFormulas:topsisHits.slice(0,8).map(([addr,f])=>({addr,formula:String(f).slice(0,140)})),
discoveredTerms:discovered,
note:'Fórmulas inspecionadas apenas para auditoria. O [MB TOPSIS] recalcula 100% em JS sem confiar em células pré-calculadas do Excel.'
};
};

const auditMinColumns=sheetRaw=>{
const targetCols=['DE','DF','DG'];
const headers=sheetRaw?.headers||[];
const formulas=sheetRaw?.formulas||{};
const colChecks=targetCols.map(letter=>{
let idx=-1;
for(let i=0;i<letter.length;i++)idx=(idx+1)*26+(letter.charCodeAt(i)-65);
const header=headers[idx]||null;
const fHits=Object.entries(formulas).filter(([addr])=>addr.replace(/\d+/g,'').toUpperCase()===letter);
return{
col:letter,
present:idx<headers.length,
header,
hasFormula:fHits.length>0,
sampleFormula:fHits[0]?String(fHits[0][1]).slice(0,120):null
};
});
return{
columns:colChecks,
hasAny:colChecks.some(c=>c.present),
note:'Auditoria explícita DE / DF / DG (Moneyball V4.9): o motor [MB TOPSIS] nunca depende de células MIN() cacheadas do Excel.'
};
};

const buildSheetFromRows=(rawSheetName,rawRows=[],formulas={})=>{
const canonical=matchCanonicalSheet(rawSheetName)||String(rawSheetName||'Aba').trim();
const isTeam=canonical==='Time Estatísticas';
const rows=Array.isArray(rawRows)?rawRows:[];
const headerRowIdx=detectHeaderRow(rows);
const rawHeader=rows[headerRowIdx]||[];
const headers=rawHeader.map((h,i)=>makeColHeader(h,i));
const headerKeys=headers.map(h=>normKey(h));
const roleMap={};
const assigned=new Set();
headers.forEach((h,i)=>{
const role=classifyColRole(h,isTeam);
if(role&&!assigned.has(role)){
roleMap[role]=i;
assigned.add(role);
}
});
if(roleMap.name===undefined){
if(isTeam&&headers.length>0)roleMap.name=0;
else{
const txtIdx=headers.findIndex((_,i)=>rows.slice(headerRowIdx+1,headerRowIdx+10).some(r=>typeof r?.[i]==='string'&&stripNbsp(r[i]).length>2&&!/^\d/.test(stripNbsp(r[i]))));
if(txtIdx>=0)roleMap.name=txtIdx;
}
}
const dataRows=[];
const skipLog=[];
const seenKeys=new Set();
let detectedCurrency=null;
let detectedPeriod=null;

for(let r=headerRowIdx+1;r<rows.length;r++){
const raw=rows[r];
if(!Array.isArray(raw)||raw.every(c=>stripNbsp(c)==='')){
continue;
}
const nameVal=roleMap.name!==undefined?stripNbsp(raw[roleMap.name]):'';
if(!nameVal){
skipLog.push({row:r+1,name:'(vazio)',reason:'Nome ausente'});
continue;
}
if(RE_SKIP_NAME.test(normKey(nameVal))||RE_SKIP_NAME.test(nameVal)){
skipLog.push({row:r+1,name:nameVal,reason:'Linha placeholder / resumo'});
continue;
}
const clubVal=isTeam?nameVal:(roleMap.club!==undefined?stripNbsp(raw[roleMap.club]):'');
const ageVal=roleMap.age!==undefined?parseMetricNum(raw[roleMap.age]):null;
const uidRaw=roleMap.uid!==undefined?stripNbsp(raw[roleMap.uid]):'';
const dupKey=uidRaw?`id:${uidRaw}`:`${normKey(nameVal)}|${normKey(clubVal)}|${ageVal??''}|${normKey(roleMap.pos!==undefined?raw[roleMap.pos]:'')}`;
if(seenKeys.has(dupKey)){
skipLog.push({row:r+1,name:nameVal,reason:'Duplicata exata na aba'});
continue;
}
seenKeys.add(dupKey);

const wageParsed=roleMap.wage!==undefined?parseMoneyMB(raw[roleMap.wage]):{value:null,valid:false,currency:null,period:null};
const valParsed=roleMap.value!==undefined?parseRangeMB(raw[roleMap.value]):{min:null,max:null,mid:null,valid:false,currency:null,period:null};
if(!detectedCurrency&&(wageParsed.currency||valParsed.currency))detectedCurrency=wageParsed.currency||valParsed.currency;
if(!detectedPeriod&&wageParsed.period)detectedPeriod=wageParsed.period;

const mins=roleMap.mins!==undefined?parseMinutesMB(raw[roleMap.mins]):0;
const posVal=roleMap.pos!==undefined?stripNbsp(raw[roleMap.pos]):(isTeam?'TIME':'');
const expIso=roleMap.exp!==undefined?parseDateMB(raw[roleMap.exp]):null;
const expRaw=roleMap.exp!==undefined?stripNbsp(raw[roleMap.exp]):'';
const natVal=roleMap.nat!==undefined?stripNbsp(raw[roleMap.nat]):'';
const goalsVal=roleMap.goals!==undefined?parseMetricNum(raw[roleMap.goals]):null;
const assistsVal=roleMap.assists!==undefined?parseMetricNum(raw[roleMap.assists]):null;
const gaRaw=roleMap.ga!==undefined?parseMetricNum(raw[roleMap.ga]):null;
const ga=(gaRaw!==null)?gaRaw:((goalsVal!==null||assistsVal!==null)?((goalsVal||0)+(assistsVal||0)):null);
const ratingVal=roleMap.rating!==undefined?parseMetricNum(raw[roleMap.rating]):null;
const excelTopsisVal=roleMap.topsis_excel!==undefined?parseMetricNum(raw[roleMap.topsis_excel]):null;

const hasRealId=typeof isRealFmId==='function'?isRealFmId(uidRaw):/^\d+$/.test(uidRaw);
const id=hasRealId?uidRaw:(typeof makeSynId==='function'?makeSynId(nameVal,clubVal,ageVal??''):`syn-${r}-${normKey(nameVal).replace(/\s+/g,'')}`);

const metrics={};
for(let c=0;c<headers.length;c++){
metrics[headers[c]]=parseMetricNum(raw[c]);
}

dataRows.push({
id,
idSource:hasRealId?'fm':'syn',
name:nameVal,
club:clubVal,
pos:posVal,
age:ageVal!==null?Math.round(ageVal):null,
nat:natVal,
mins,
wageRaw:wageParsed.valid?wageParsed.value:null,
wageCurrency:wageParsed.currency||null,
wagePeriod:wageParsed.period||null,
valMin:valParsed.valid?valParsed.min:null,
valMax:valParsed.valid?valParsed.max:null,
valMid:valParsed.valid?valParsed.mid:null,
valCurrency:valParsed.currency||null,
expRaw,
expIso,
goals:goalsVal,
assists:assistsVal,
ga,
rating:ratingVal,
excelTopsis:excelTopsisVal,
metrics,
rowNum:r+1
});
}

const colCoverage=headers.map((h,i)=>{
let nonNull=0;
for(const row of dataRows){
if(row.metrics[h]!==null&&row.metrics[h]!==undefined)nonNull++;
}
const pct=dataRows.length?Math.round((nonNull/dataRows.length)*100):0;
const role=Object.entries(roleMap).find(([,idx])=>idx===i)?.[0]||null;
return{idx:i,letter:colLetterFromIndex(i),header:h,key:headerKeys[i],role,nonNull,total:dataRows.length,pct,allNull:dataRows.length>0&&nonNull===0};
});

const localSheetRef={
headers,
formulas:formulas||{}
};
const sheetObj={
name:canonical,
sourceName:String(rawSheetName||canonical),
isTeam,
headerRowIdx,
headers,
roleMap,
rows:dataRows,
skipLog,
colCoverage,
detectedCurrency,
detectedPeriod
};
sheetObj.topsisModel=readTopsisModel(localSheetRef);
sheetObj.minColsAudit=auditMinColumns(localSheetRef);
return sheetObj;
};

const ingestWorkbook=parsedWb=>{
const sheets={};
const discoveredNames=[];
const skippedSheets=[];
const rawSheets=parsedWb?.sheets||{};
const names=Array.isArray(parsedWb?.sheetNames)?parsedWb.sheetNames:Object.keys(rawSheets);
let detectedCurrency=null;
let detectedPeriod=null;

for(const sName of names){
const raw=rawSheets[sName];
if(!raw||!Array.isArray(raw.rows)||raw.rows.length<2){
skippedSheets.push({name:sName,reason:'Aba vazia ou com menos de 2 linhas'});
continue;
}
const built=buildSheetFromRows(sName,raw.rows,raw.formulas||{});
if(!built.rows.length){
skippedSheets.push({name:sName,reason:'Nenhuma linha válida de jogador/equipe'});
continue;
}
let finalName=built.name;
let suffix=2;
while(sheets[finalName]){finalName=`${built.name} (${suffix++})`;}
built.name=finalName;
sheets[finalName]=built;
discoveredNames.push(finalName);
if(!detectedCurrency&&built.detectedCurrency)detectedCurrency=built.detectedCurrency;
if(!detectedPeriod&&built.detectedPeriod)detectedPeriod=built.detectedPeriod;
}

const orderedNames=[];
for(const c of CANONICAL_SHEETS){if(sheets[c])orderedNames.push(c);}
for(const n of discoveredNames){if(!orderedNames.includes(n))orderedNames.push(n);}

const totalRows=orderedNames.reduce((acc,n)=>acc+(sheets[n]?.rows?.length||0),0);
const dataset={
id:'mb_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),
sourceFile:String(parsedWb?.fileName||'planilha'),
sourceType:String(parsedWb?.sourceType||'spreadsheet'),
fileSize:Number(parsedWb?.fileSize||0),
importedAt:new Date().toISOString(),
sheetNames:orderedNames,
skippedSheets,
detectedCurrency:detectedCurrency||null,
detectedPeriod:detectedPeriod||'monthly',
totalRows,
sheets
};
return dataset;
};

const getProfileForSheet=sheetName=>{
const canonical=matchCanonicalSheet(sheetName)||sheetName;
if(DEFAULT_PROFILES[canonical])return DEFAULT_PROFILES[canonical];
return DEFAULT_PROFILES['Overall Análise'];
};

const cloneProfilePillars=sheetName=>{
const prof=getProfileForSheet(sheetName);
return prof.pillars.map(p=>({...p,match:p.match.slice()}));
};

const resolveMetricColsForProfile=(sheetData,pillars)=>{
const headers=sheetData?.headers||[];
const roleMap=sheetData?.roleMap||{};
const blockedIdx=new Set(['uid','name','club','pos','age','nat','mins','games','wage','value','exp','height','foot','topsis_excel'].map(k=>roleMap[k]).filter(i=>i!==undefined));
const colMeta=sheetData?.colCoverage||[];
const numericCols=colMeta.filter(c=>!blockedIdx.has(c.idx)&&!c.allNull&&c.pct>=15);
const assignments={};

for(const pil of pillars){
const pats=(pil.match||[]).map(normKey).filter(Boolean);
const matched=[];
for(const c of numericCols){
if(pats.some(pat=>c.key.includes(pat)))matched.push(c.header);
}
assignments[pil.id]=matched;
}
const anyMatched=Object.values(assignments).some(a=>a.length>0);
if(!anyMatched&&numericCols.length){
/* Fallback honesto: distribui colunas numéricas reais disponíveis nos pilares sem inventar números */
pillars.forEach((pil,idx)=>{
assignments[pil.id]=numericCols.filter((_,ci)=>ci%pillars.length===idx).map(c=>c.header);
});
}
return{assignments,numericCols};
};

const calcMeanStd=vals=>{
if(!vals.length)return{mean:0,std:0};
const mean=vals.reduce((a,b)=>a+b,0)/vals.length;
const variance=vals.reduce((a,b)=>a+(b-mean)*(b-mean),0)/vals.length;
return{mean,std:Math.sqrt(variance)};
};

const quantile=(sorted,q)=>{
if(!sorted.length)return null;
const pos=(sorted.length-1)*q;
const lo=Math.floor(pos),hi=Math.ceil(pos);
return lo===hi?sorted[lo]:sorted[lo]+(sorted[hi]-sorted[lo])*(pos-lo);
};

const computeScoresForSheet=(sheetData,cfgInput={},profileOverride=null)=>{
const cfg={...DEFAULT_CONFIG,...(cfgInput||{})};
const rows=sheetData?.rows||[];
const prof=getProfileForSheet(sheetData?.name||'');
const pillars=(Array.isArray(profileOverride)&&profileOverride.length?profileOverride:cloneProfilePillars(sheetData?.name||'')).map(p=>({...p,weight:Math.max(0,Number(p.weight)||0)}));
const totalConfigWeight=pillars.reduce((a,p)=>a+p.weight,0);
const{assignments,numericCols}=resolveMetricColsForProfile(sheetData,pillars);
const allNullCols=(sheetData?.colCoverage||[]).filter(c=>c.allNull).map(c=>c.header);

const usedColSet=new Set();
for(const cols of Object.values(assignments)){cols.forEach(c=>usedColSet.add(c));}
const usedCols=Array.from(usedColSet);

const winsorZ=Number.isFinite(Number(cfg.winsorZ))&&Number(cfg.winsorZ)>0?Number(cfg.winsorZ):3;
const colStats={};
const winsorLog=[];

/* Pool estatístico elegível (!lowSample quando >= 2, senão fallback transparente para toda a aba) */
const minMinsCfg=Number(cfg.minMins)||0;
const eligibleMask=rows.map(r=>!!sheetData?.isTeam||(r.mins>=minMinsCfg));
const eligibleCount=eligibleMask.filter(Boolean).length;
const useEligiblePool=eligibleCount>=2;
const statsPool=useEligiblePool?'eligible':'all-fallback';
const inPool=ri=>useEligiblePool?eligibleMask[ri]:true;

/* Winsorização ±3σ + normalização vetorial por coluna */
const colDir={};
for(const pil of pillars){
for(const c of (assignments[pil.id]||[])){if(!colDir[c])colDir[c]=pil.dir==='cost'?'cost':'benefit';}
}

for(const col of usedCols){
const poolVals=[];
const allRawVals=[];
rows.forEach((r,ri)=>{
const v=r.metrics?.[col];
if(typeof v==='number'&&Number.isFinite(v)){
allRawVals.push(v);
if(inPool(ri))poolVals.push(v);
}
});
const statVals=poolVals.length>=2?poolVals:allRawVals;
if(!allRawVals.length){colStats[col]={skipped:true,reason:'all-null'};continue;}
const{mean,std}=calcMeanStd(statVals);
const isCost=colDir[col]==='cost';
const loBound=cfg.winsorEnabled&&std>0?mean-winsorZ*std:-Infinity;
const hiBound=cfg.winsorEnabled&&std>0?mean+winsorZ*std:Infinity;

const wVals=rows.map(r=>{
const v=r.metrics?.[col];
if(typeof v!=='number'||!Number.isFinite(v))return null;
let wv=v;
if(cfg.winsorEnabled&&std>0){
if(v>hiBound){
wv=hiBound;
winsorLog.push({id:r.id,name:r.name,col,raw:v,capped:wv,bound:'+'+winsorZ+'σ',dir:colDir[col]});
}else if(isCost&&v<loBound){
wv=loBound;
winsorLog.push({id:r.id,name:r.name,col,raw:v,capped:wv,bound:'-'+winsorZ+'σ',dir:colDir[col]});
}else if(!isCost&&v<loBound){
wv=loBound;
winsorLog.push({id:r.id,name:r.name,col,raw:v,capped:wv,bound:'-'+winsorZ+'σ',dir:colDir[col]});
}
}
return wv;
});

const validW=wVals.filter(v=>v!==null);
const minW=Math.min(...validW);
const shift=minW<0?-minW:0;
const shifted=wVals.map(v=>v===null?null:v+shift);
let sumSq=0;
shifted.forEach((v,ri)=>{if(v!==null&&inPool(ri))sumSq+=v*v;});
if(sumSq<1e-12){sumSq=shifted.reduce((acc,v)=>v===null?acc:acc+v*v,0);}
const denom=Math.sqrt(sumSq);
const normVals=shifted.map(v=>{
if(v===null)return null;
if(denom<1e-12)return 0;
return v/denom;
});
colStats[col]={
skipped:false,
mean,std,min:Math.min(...statVals),max:Math.max(...statVals),
loBound:Number.isFinite(loBound)?loBound:null,
hiBound:Number.isFinite(hiBound)?hiBound:null,
dir:colDir[col],
normVals,
wVals,
denom
};
}

/* Pesos por coluna (divisão igual entre colunas dentro do pilar) */
const colWeight={};
const activePillars=pillars.filter(p=>p.weight>0&&(assignments[p.id]||[]).some(c=>colStats[c]&&!colStats[c].skipped));
const activeWeightSum=activePillars.reduce((a,p)=>a+p.weight,0)||1;
for(const pil of activePillars){
const cols=(assignments[pil.id]||[]).filter(c=>colStats[c]&&!colStats[c].skipped);
if(!cols.length)continue;
const pw=pil.weight/activeWeightSum;
const cw=pw/cols.length;
for(const c of cols)colWeight[c]=(colWeight[c]||0)+cw;
}

const activeCols=Object.keys(colWeight).filter(c=>colWeight[c]>0);
/* Ideais positivo (A+) e negativo (A-) para TOPSIS & Euclidiana sobre pool elegível */
const idealPos={},idealNeg={};
for(const c of activeCols){
const w=colWeight[c];
const st=colStats[c];
const poolArr=[];
st.normVals.forEach((v,ri)=>{if(v!==null&&inPool(ri))poolArr.push(v*w);});
const wArr=poolArr.length?poolArr:st.normVals.map(v=>v===null?null:v*w).filter(v=>v!==null);
if(!wArr.length)continue;
const mx=Math.max(...wArr),mn=Math.min(...wArr);
if(st.dir==='cost'){idealPos[c]=mn;idealNeg[c]=mx;}
else{idealPos[c]=mx;idealNeg[c]=mn;}
}

/* Cálculo TOPSIS e Euclidiana com renormalização proporcional de pesos quando há null */
const scored=rows.map((r,ri)=>{
let dPosSq=0,dNegSq=0,eucSq=0,eucMaxSq=0,wPresent=0,wTotal=0;
for(const c of activeCols){
const w=colWeight[c];
wTotal+=w;
const nv=colStats[c].normVals[ri];
if(nv===null)continue;
wPresent+=w;
const wv=nv*w;
const ap=idealPos[c],an=idealNeg[c];
dPosSq+=(wv-ap)*(wv-ap);
dNegSq+=(wv-an)*(wv-an);
eucSq+=(wv-ap)*(wv-ap);
eucMaxSq+=(an-ap)*(an-ap);
}
const coveragePct=wTotal>0?Math.round((wPresent/wTotal)*100):0;
let topsisScore=null,euclideanScore=null;
if(wPresent>0){
const renormScale=wTotal/wPresent;
const dPos=Math.sqrt(dPosSq*renormScale);
const dNeg=Math.sqrt(dNegSq*renormScale);
const denom=dPos+dNeg;
topsisScore=denom<1e-12?50:Math.round((dNeg/denom)*1000)/10;
const dist=Math.sqrt(eucSq*renormScale);
const maxDist=Math.sqrt(Math.max(eucMaxSq,1e-12));
euclideanScore=Math.round(Math.max(0,Math.min(100,(1-dist/maxDist)*100))*10)/10;
}

/* Pilar scores (0-100) usando posição min-max na coluna winsorizada */
const pillarScores={};
for(const pil of pillars){
const cols=(assignments[pil.id]||[]).filter(c=>colStats[c]&&!colStats[c].skipped);
if(!cols.length){pillarScores[pil.id]=null;continue;}
const vals=[];
for(const c of cols){
const st=colStats[c];
const wv=st.wVals[ri];
if(wv===null)continue;
const span=Math.max(st.max-st.min,0);
const clampedV=Math.max(st.min,Math.min(st.max,wv));
let pct=span<1e-12?50:((clampedV-st.min)/span)*100;
if(st.dir==='cost')pct=100-pct;
vals.push(Math.max(0,Math.min(100,pct)));
}
pillarScores[pil.id]=vals.length?Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*10)/10:null;
}

const activeScore=cfg.method==='euclidean'?euclideanScore:topsisScore;
const lowSample=!sheetData?.isTeam&&r.mins<(Number(cfg.minMins)||0);

/* Conversão financeira via SharedFinanceCodec */
const sourceCur=cfg.sourceCur||r.wageCurrency||sheetData?.detectedCurrency||'€';
const sourcePer=r.wagePeriod||cfg.sourcePeriod||sheetData?.detectedPeriod||'monthly';
const salAnnual=r.wageRaw!==null&&typeof SharedFinanceCodec==='object'
?SharedFinanceCodec.toAnnual(r.wageRaw,sourcePer)
:(r.wageRaw!==null?r.wageRaw*(sourcePer==='weekly'?52:sourcePer==='annual'?1:12):null);
const costPerGA=(salAnnual!==null&&r.ga!==null&&r.ga>0)?Math.round(salAnnual/r.ga):null;

return{
...r,
topsisScore,
euclideanScore,
score:activeScore,
coveragePct,
lowSample,
pillarScores,
sourceCur,
sourcePer,
salAnnual,
costPerGA
};
});

/* Percentis posicionais por pilar via pool elegível (alerta honesto se N < 8) */
const poolRows=useEligiblePool?scored.filter(r=>!r.lowSample):scored;
const smallSample=poolRows.length<8;
const pillarPctMaps={};
for(const pil of pillars){
const vals=poolRows.map(r=>r.pillarScores[pil.id]).filter(v=>typeof v==='number'&&Number.isFinite(v)).sort((a,b)=>a-b);
const allFallback=vals.length?vals:scored.map(r=>r.pillarScores[pil.id]).filter(v=>typeof v==='number'&&Number.isFinite(v)).sort((a,b)=>a-b);
pillarPctMaps[pil.id]=allFallback;
}
const midRankPctMB=(sorted,x)=>{
if(x===null||x===undefined||!Number.isFinite(x)||!sorted.length)return null;
let lo=0,hi=sorted.length;
while(lo<hi){const mid=(lo+hi)>>1;if(sorted[mid]<x-1e-9)lo=mid+1;else hi=mid;}
const firstGe=lo;
lo=firstGe;hi=sorted.length;
while(lo<hi){const mid=(lo+hi)>>1;if(sorted[mid]<=x+1e-9)lo=mid+1;else hi=mid;}
const eqCount=lo-firstGe;
return Math.round(((firstGe+0.5*eqCount)/sorted.length)*100);
};
scored.forEach(r=>{
r.pillarPct={};
for(const pil of pillars){
r.pillarPct[pil.id]=midRankPctMB(pillarPctMaps[pil.id],r.pillarScores[pil.id]);
}
});

scored.sort((a,b)=>(b.score??-1)-(a.score??-1)||(b.mins-a.mins));
const validScoresAll=scored.map(r=>r.score).filter(v=>typeof v==='number'&&Number.isFinite(v)).sort((a,b)=>a-b);
const validScoresPool=poolRows.map(r=>r.score).filter(v=>typeof v==='number'&&Number.isFinite(v)).sort((a,b)=>a-b);
const validScoreRef=validScoresPool.length>=2?validScoresPool:validScoresAll;
scored.forEach((r,i)=>{
r.rank=i+1;
r.scorePct=midRankPctMB(validScoreRef,r.score);
});

return{
sheetName:sheetData?.name||'',
profile:prof,
pillars,
totalConfigWeight,
assignments,
numericCols,
usedCols,
allNullCols,
winsorLog,
smallSample,
statsPool,
eligibleCount,
rows:scored,
stats:{
count:scored.length,
validCount:validScoresAll.length,
eligibleCount,
lowSampleCount:scored.filter(r=>r.lowSample).length,
meanScore:validScoresAll.length?Math.round((validScoresAll.reduce((a,b)=>a+b,0)/validScoresAll.length)*10)/10:null,
medianScore:validScoresAll.length?Math.round(quantile(validScoresAll,0.5)*10)/10:null,
topScore:validScoresAll.length?validScoresAll[validScoresAll.length-1]:null
},
topsisModel:sheetData?.topsisModel||null,
minColsAudit:sheetData?.minColsAudit||null,
method:cfg.method
};
};

const computeParetoAnalysis=(scoredRows,cfgInput={},myClubKey='')=>{
const cfg={...DEFAULT_CONFIG,...(cfgInput||{})};
const xKey=cfg.paretoX||'salAnnual';
const mc=normKey(myClubKey);
const isMine=r=>!!(mc&&r.club&&normKey(r.club)===mc);
const getX=r=>{
if(xKey==='valMid')return r.valMid;
if(xKey==='age')return r.age;
if(xKey==='costPerGA')return r.costPerGA;
return r.salAnnual;
};
const pts=(scoredRows||[]).map(r=>{
const xVal=getX(r);
const mine=isMine(r);
return{...r,xVal,isMyClub:mine};
}).filter(p=>p.score!==null&&p.xVal!==null&&Number.isFinite(p.xVal));

const filtered=cfg.excludeMyClub?pts.filter(p=>!p.isMyClub):pts;
const xs=filtered.map(p=>p.xVal).sort((a,b)=>a-b);
const ys=filtered.map(p=>p.score).sort((a,b)=>a-b);

let xCut=null,yCut=null;
if(filtered.length){
if(cfg.cutMode==='mean'){
xCut=xs.reduce((a,b)=>a+b,0)/xs.length;
yCut=ys.reduce((a,b)=>a+b,0)/ys.length;
}else if(cfg.cutMode==='manual'){
const pct=Math.max(5,Math.min(95,Number(cfg.manualPct)||50))/100;
xCut=quantile(xs,pct);
yCut=quantile(ys,pct);
}else{
xCut=quantile(xs,0.5);
yCut=quantile(ys,0.5);
}
}
const elitePct=Math.max(50,Math.min(99,Number(cfg.elitePct)||80))/100;
const eliteCut=ys.length?quantile(ys,elitePct):null;
const trifectaMaxAge=Number(cfg.trifectaMaxAge)||25;

/* Fronteira não-dominada: maximiza score, minimiza custo (xVal) */
const eligible=filtered.filter(p=>!p.lowSample).sort((a,b)=>a.xVal-b.xVal||b.score-a.score);
const frontierIds=new Set();
const frontierPts=[];
let bestY=-Infinity;
for(const p of eligible){
if(p.score>bestY){
frontierIds.add(p.id);
frontierPts.push(p);
bestY=p.score;
}
}

const classified=filtered.map(p=>{
const hiY=yCut!==null&&p.score>=yCut;
const loX=xCut!==null&&p.xVal<=xCut;
const quadrant=hiY&&loX?'Q1':hiY&&!loX?'Q2':!hiY&&loX?'Q3':'Q4';
const isFrontier=frontierIds.has(p.id);
const isElite=eliteCut!==null&&p.score>=eliteCut&&!p.lowSample;
const isTrifecta=quadrant==='Q1'&&!p.lowSample&&(p.age===null||p.age<=trifectaMaxAge);
return{...p,quadrant,isFrontier,isElite,isTrifecta};
});

return{
points:classified,
frontier:frontierPts,
xKey,
xCut,
yCut,
eliteCut,
counts:{
total:classified.length,
frontier:frontierPts.length,
trifecta:classified.filter(p=>p.isTrifecta).length,
elite:classified.filter(p=>p.isElite).length,
q1:classified.filter(p=>p.quadrant==='Q1').length,
q2:classified.filter(p=>p.quadrant==='Q2').length,
q3:classified.filter(p=>p.quadrant==='Q3').length,
q4:classified.filter(p=>p.quadrant==='Q4').length
}
};
};

const classifyContracts=(scoredRows,saveDate='')=>{
const refIso=parseDateMB(saveDate);
const buckets={expired:[],le6m:[],m6_12:[],m12_24:[],gt24m:[],nodate:[]};
const rows=(scoredRows||[]).map(r=>{
if(!r.expIso){
const out={...r,monthsLeft:null,contractBucket:'nodate'};
buckets.nodate.push(out);
return out;
}
if(!refIso){
const out={...r,monthsLeft:null,contractBucket:'nodate'};
buckets.nodate.push(out);
return out;
}
const m=monthDiff(refIso,r.expIso);
let bucket='gt24m';
if(m<=0)bucket='expired';
else if(m<=6)bucket='le6m';
else if(m<=12)bucket='m6_12';
else if(m<=24)bucket='m12_24';
const out={...r,monthsLeft:Math.round(m*10)/10,contractBucket:bucket};
buckets[bucket].push(out);
return out;
});
Object.values(buckets).forEach(arr=>arr.sort((a,b)=>(b.score??-1)-(a.score??-1)));
return{refIso,buckets,rows,missingSaveDate:!refIso};
};

/* Helpers de persistência — 100% em HubDB (pe_hub_db_v1), ZERO localStorage */
const computeUtf8Bytes=val=>{
try{
const str=typeof val==='string'?val:JSON.stringify(val??null);
if(typeof TextEncoder==='function')return new TextEncoder().encode(str).length;
return str.length;
}catch(e){return 0;}
};

const saveDatasetToHub=async dataset=>{
if(typeof HubDB!=='object'||!HubDB)throw new Error('HubDB não carregado.');
const byteSize=computeUtf8Bytes(dataset);
const rec={
id:dataset.id,
motor:'mb',
saveKey:'moneyball_v49',
label:dataset.sourceFile||'Base Moneyball',
sourceFile:dataset.sourceFile||'',
meta:{
sheetCount:dataset.sheetNames?.length||0,
totalRows:dataset.totalRows||0,
detectedCurrency:dataset.detectedCurrency||null,
detectedPeriod:dataset.detectedPeriod||'monthly',
sourceType:dataset.sourceType||'spreadsheet',
byteSize
},
payload:dataset
};
return HubDB.put('mb_raw_datasets',rec);
};

const loadDatasetsMeta=async()=>{
if(typeof HubDB!=='object'||!HubDB)return[];
return HubDB.listMeta('mb_raw_datasets');
};

const loadDataset=async id=>{
if(typeof HubDB!=='object'||!HubDB)return null;
const rec=await HubDB.get('mb_raw_datasets',id);
return rec?.payload||null;
};

const renameDataset=async(id,newLabel)=>{
const rec=await HubDB.get('mb_raw_datasets',id);
if(!rec)return null;
rec.label=String(newLabel||'').trim()||rec.sourceFile||'Base Moneyball';
return HubDB.put('mb_raw_datasets',rec);
};

const deleteDataset=async id=>{
if(typeof HubDB!=='object'||!HubDB)return false;
await HubDB.remove('mb_raw_datasets',id);
const caches=await HubDB.listMeta('hub_caches',{datasetId:id});
for(const c of caches){await HubDB.remove('hub_caches',c.id);}
return true;
};

const saveCacheToHub=async(datasetId,key,data)=>{
if(typeof HubDB!=='object'||!HubDB)return null;
return HubDB.put('hub_caches',{
id:`mb_cache_${datasetId}_${key}`,
motor:'mb',
label:`Cache ${key}`,
meta:{datasetId,cacheKey:key},
payload:data
});
};

const loadCacheFromHub=async(datasetId,key)=>{
if(typeof HubDB!=='object'||!HubDB)return null;
const rec=await HubDB.get('hub_caches',`mb_cache_${datasetId}_${key}`);
return rec?.payload||null;
};

const loadProfileOverrides=async datasetId=>loadCacheFromHub(datasetId,'profiles');
const saveProfileOverrides=async(datasetId,overrides)=>saveCacheToHub(datasetId,'profiles',overrides);
const loadShortlist=async datasetId=>loadCacheFromHub(datasetId,'shortlist');
const saveShortlist=async(datasetId,shortlistBySheet)=>saveCacheToHub(datasetId,'shortlist',shortlistBySheet);
const loadConfig=async datasetId=>loadCacheFromHub(datasetId,'config');
const saveConfig=async(datasetId,cfg)=>saveCacheToHub(datasetId,'config',cfg);

return Object.freeze({
CANONICAL_SHEETS,
DEFAULT_CONFIG,
DEFAULT_PROFILES,
normKey,
matchCanonicalSheet,
parseMoneyMB,
parseRangeMB,
parseMetricNum,
parseMinutesMB,
parseDateMB,
monthDiff,
parseTopsisTerms,
readTopsisModel,
auditMinColumns,
buildSheetFromRows,
ingestWorkbook,
getProfileForSheet,
cloneProfilePillars,
computeScoresForSheet,
computeParetoAnalysis,
classifyContracts,
saveDatasetToHub,
loadDatasetsMeta,
loadDataset,
renameDataset,
deleteDataset,
saveCacheToHub,
loadCacheFromHub,
loadProfileOverrides,
saveProfileOverrides,
loadShortlist,
saveShortlist,
loadConfig,
saveConfig
});
})();
