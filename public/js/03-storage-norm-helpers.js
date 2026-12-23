const norm=d=>{
if(!d.bm3){d.ballMode=d.ballMode==='crest'?'crest':'det';d.bm3=1}
if(d.heads&&d.heads[2]==='Jovens / Para trabalhar')d.heads[2]='Jovens e/ou Substitutos';if(d.nh==='Nota')d.nh='Nota Média';if(!d.cats){const c=d.colors||{},b=CATS();b[1].c=c.d||b[1].c;b[2].c=c.m||b[2].c;b[3].c=c.a||b[3].c;d.cats=b}
d.tips=d.tips||[];if(!d.tac){d.tac=TAC(d);d.tacv=3}else if(d.tacv!==3){d.tac=d.tac.map((b,j)=>({...b,x:TP[j]?TP[j][0]:525,y:TP[j]?TP[j][1]:340}));d.tacv=3}
d.draw=d.draw||[];if(!d.tacs){d.tacs=[{name:'Tática 1',tac:d.tac,draw:d.draw}];d.tacI=0}
if(d.tn){if(d.tn.length>2)d.tn=[d.tn[0],d.tn[2]];if(d.tn[1]==='Notas & Dicas')d.tn[1]='Campinho'}
d.titles=d.titles||{};if(!d.heads)d.heads=['Titular','Reservas','Jovens e/ou Substitutos'];if(!d.fheads)d.fheads=['Observar','Contratados Reservas','Contratados Substitutos'];if(!d.fut)d.fut=[];if(!d.titles.campo)d.titles={campo:'Campinho tático',bolas:'Bolinhas',...d.titles};
if(!d.titles.desenho)d.titles={desenho:'Desenho',...d.titles};if(!d.titles.taticas)d.titles={taticas:'Táticas',...d.titles};if(!d.titles.imp)d.titles={imp:'Lista importada (Scouting & Elenco)',...d.titles};if(!d.titles.notas)d.titles={notas:'Notas dos titulares',dicas:'Dicas de Administração',...d.titles};if(!d.salMult)d.salMult=12;if(d.limit==null)d.limit=9;if(d._impRev==null)d._impRev=0;if(!d.schemaVer||d.schemaVer<6){
if(d.mRef===450)d.mRef=390;if(d.minMins===270)d.minMins=390;d.schemaVer=6;}
if(d.minMins==null)d.minMins=390;if(d.mRef==null)d.mRef=390;if(!d.idxMethod)d.idxMethod='weighted';if(d.myClub===undefined)d.myClub='';if(!d.impMode)d.impMode='auto';if(d.homeNat===undefined)d.homeNat='BRA';if(!d.clubTheme||typeof d.clubTheme!=='object'){
d.clubTheme=resolveInitialClubTheme(d);}else{
const preset=findClubPreset(d.cid,d.club,d.myClub);const ct=d.clubTheme;const promotePreset=!!(preset&&(!ct.origin||ct.origin==='fallback'));d.clubTheme={
c1:promotePreset?preset.c1:normalizeHex(ct.c1,preset?preset.c1:DEFAULT_CLUB_THEME.c1),
c2:promotePreset?preset.c2:normalizeHex(ct.c2,preset?preset.c2:DEFAULT_CLUB_THEME.c2),
c3:promotePreset?preset.c3:normalizeHex(ct.c3,preset?preset.c3:DEFAULT_CLUB_THEME.c3),
intensity:['subtle','balanced','intense'].includes(ct.intensity)?ct.intensity:'balanced',
origin:promotePreset?'preset':(['preset','auto','manual','fallback'].includes(ct.origin)?ct.origin:(preset?'preset':'fallback')),
customCrestDataUrl:typeof ct.customCrestDataUrl==='string'?ct.customCrestDataUrl:'',
autoCollapseTactics:ct.autoCollapseTactics!==false
};}
d.sell=(d.sell||[]).map(r=>({sim:true,reason:'',id:'',...r}));d.loan=(d.loan||[]).map(r=>({sim:true,pctSal:100,id:'',...r}));d.buy=(d.buy||[]).map(r=>({id:'',...r}));return d;};const cc=(d,t)=>(d.cats.find(x=>x.k===t)||d.cats[0]).c;const findIdx=(d,name,customId)=>{
const L=d.imp||[];if(customId){
const cid=String(customId).trim();const cidLow=cid.toLowerCase();const byExact=L.findIndex(r=>String(r.id||'').trim().toLowerCase()===cidLow);if(byExact>=0)return byExact;if(isSynId(cid)){
const n=nz(name);if(n){const ex=L.map((r,i)=>({i,k:nz(r.n)})).filter(r=>r.k===n);if(ex.length===1)return ex[0].i}
return-1;}
const dig=cid.replace(/\D/g,'');if(dig.length>0){
const cidNg=isNgId(cid);const byDig=L.findIndex(r=>!r.syn&&!isSynId(r.id)&&isNgId(r.id)===cidNg&&String(r.id||'').replace(/\D/g,'')===dig);if(byDig>=0)return byDig;}
return-1;}
const n=nz(name);if(!n)return-1;const t=n.split(' '),M=L.map((r,i)=>({i,k:nz(r.n),t:nz(r.n).split(' ')})).filter(r=>r.k);let c=M.filter(r=>r.k===n);if(c.length===1)return c[0].i;if(c.length>1)return-1;if(t.length<2)return-1;c=M.filter(r=>r.t.length>=2&&(t.every(w=>r.t.includes(w))||r.t.every(w=>t.includes(w))));return c.length===1?c[0].i:-1;};const findPlayer=(d,name,customId)=>{
const i=findIdx(d,name,customId);if(i>=0)return d.imp[i];return customId?{n:name,id:customId,ng:isNgId(customId),syn:isSynId(customId)}:null;};const face=id=>id?'https://sortitoutsi.b-cdn.net/uploads/face/face_'+id+'.png':'';
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();function Face({id,name,ng,syn,sz=24}){
const[bad,setBad]=useState(false);const isSyn=!!(syn||isSynId(id));const isNg=!!(ng||isNgId(id));const cleanId=(!isNg&&!isSyn&&isRealFmId(id))?String(id).trim():'';useEffect(()=>{setBad(false)},[cleanId]);if(cleanId&&!bad){
return html`<img src=${face(cleanId)} alt="" draggable=${false} referrerPolicy="no-referrer" onError=${()=>setBad(true)} style=${{height:sz,width:sz,objectFit:'contain',display:'block',margin:'0 auto',borderRadius:Math.max(6,Math.round(sz*0.18)),background:'rgba(255,255,255,0.03)'}}/>`;
}
if(!name&&!cleanId)return null;const ttl=isSyn?'ID sintético (sem IDU para rosto no Sortitoutsi)':isNg?'Newgen (sem rosto real no Sortitoutsi)':(name||'');
return html`<div title=${ttl} style=${{height:sz-2,width:sz-2,borderRadius:'50%',background:isNg?'#5b21b6':'#263238',color:'#fff',fontSize:Math.max(8,Math.floor(sz*0.4)),fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center',margin:'1px auto',border:'1px solid #ffffff44',userSelect:'none'}}>${initials(name)}</div>`;
}
const notaOf=(d,sl)=>{const i=findIdx(d,sl&&sl.n,sl&&sl.id),m=i<0?'':String(d.imp[i].med||'').trim();return m&&m!=='-'?m:''};const avg=d=>{const a=d.form.map(r=>notaOf(d,r.s[0])).filter(v=>v!=='').map(pn);return a.length?a.reduce((x,y)=>x+y,0)/a.length:0};const starsOf=n=>n>=7.5?5:n>=7.1?4.5:n>=6.8?4:n>=6.5?3.5:n>=6?3:n>0?Math.max(0,Math.floor((n-3.5)/.5)*.5+.5):0;const SP='M0,-7 L2.06,-2.84 L6.66,-2.16 L3.33,1.08 L4.12,5.66 L0,3.5 L-4.12,5.66 L-3.33,1.08 L-6.66,-2.16 L-2.06,-2.84Z';const nc=v=>v>7.5?['#00c853','#39ff14']:v>=6.8?['#1b5e20','#3f9a55']:v>=6.7?['#7bc47f','#c6efce']:v>6.4?['#f0b429','#ffe699']:['#e05555','#f4b6b6'];function Nota({v}){
const has=String(v).trim()!=='',n=pn(v),[,b]=nc(n);
return html`<td style=${{background:has?b:'#ddd',minWidth:96}}><div style=${{display:'flex',alignItems:'center',color:'#000'}}>${has&&html`<span title=${starsOf(n)+' de 5 estrelas'} style=${{position:'relative',display:'inline-block',flex:'none',fontSize:11,lineHeight:1,letterSpacing:0,padding:'0 3px',color:'#0003',whiteSpace:'nowrap'}}>★★★★★<span style=${{position:'absolute',left:3,top:0,width:`calc((100% - 6px) * ${starsOf(n)/5})`,overflow:'hidden',whiteSpace:'nowrap',color:'#e0a000',textShadow:'0 0 1px #0008'}}>★★★★★</span></span>`}<span style=${{color:'#000',textAlign:'right',fontWeight:600,flex:1,paddingRight:6}} title="Classificação média importada do HTML do jogo">${has?f2(n):'—'}</span></div></td>`;
}
const sl=(n='',r='',t=null,id='')=>({n,r,t,f:false,id});const row=(pos,a=[],r=[])=>({pos,s:[0,1,2].map(i=>sl(a[i]||'',i==0?r[0]||'':'',r[i+1]||null))});const initial=()=>({
id:uid(),schemaVer:6,_impRev:0,club:'Novo clube',myClub:'',impMode:'auto',homeNat:'BRA',season:String(new Date().getFullYear()),cur:'€',salMult:12,rate:6,limit:9,limSet:1,minMins:390,mRef:390,idxMethod:'weighted',pct:35,vT:0,vS:0,cid:'',ccust:'',tips:[],
cats:CATS(),colors:{p:'#d0d0d0',bg:'#0b0f0b',hd:'#1b2a1b'},
clubTheme:{...DEFAULT_CLUB_THEME},
titles:{form:'Formação do clube',sell:'Jogadores para Venda / Dispensa',loan:'Jogadores para Empréstimo',fut:'Contratações futuras / Observar',buy:'Compras Planejadas',fin:'Resumo Financeiro & Orçamento',fo:'Estrangeiros'},
heads:['Titular','Reservas','Jovens e/ou Substitutos'],fheads:['Observar','Contratados Reservas','Contratados Substitutos'],
form:[row('Goleiro'),row('Zagueiro'),row('Zagueiro'),row('Lateral'),row('Lateral'),row('Volante'),row('Volante'),row('Meia armador'),row('Meia armador'),row('Meia armador'),row('Atacante')],
sell:Array.from({length:6},()=>({n:'',id:'',s:'',v:'',sim:true,reason:''})),
loan:Array.from({length:6},()=>({n:'',id:'',s:'',u:'',m:'12',sim:true,pctSal:100})),
fut:['Goleiro','Zagueiro','Zagueiro','Lateral','Lateral','Volante','Meia central','Meia central','Atacante','Atacante','Atacante'].map(p=>row(p)),
buy:Array.from({length:4},()=>({n:'',id:'',s:'',c:''}))
});const load=()=>{try{const p=JSON.parse(localStorage.getItem('pe_plans_fm24'));if(p&&p.length)return p}catch(e){}return[initial()]};const loadCur=ps=>{try{const c=localStorage.getItem('pe_cur_fm24');if(ps.some(p=>p.id===c))return c}catch(e){}return ps[0].id};const HAL={
'posicao escolhida':'escolhido','informacao sobre o estado do jogador':'estado','estado do jogador':'estado',
'numero da camisola':'num','nacionalidade':'nac','valor estimado':'valor','tempo de jogo actual':'tempo',
'passes decisivos':'pd ja','assistencias esperadas':'xa','remates a baliza':'rem alvo','remates no alvo':'rem alvo',
'rem %':'rem pct','% remates':'rem pct','proporcao de remates a baliza':'rem pct','proporcao de remates no alvo':'rem pct','% remates alvo':'rem pct','% rem baliza':'rem pct','pontaria':'rem pct','shots on target %':'rem pct',
'oportunidades claras de golo criadas':'ocg','grandes chances criadas':'ocg','cruzamentos tentados':'cr t','cruzamentos concluidos':'cr c','% cruzamentos':'cr pct',
'cabeceamentos tentados':'cab a','cabeceamentos ganhos':'cabs','% cabeceamentos':'air pct','% jogo aereo':'air pct','melhor jogador em campo':'hdj',
'penaltis cobrados':'pens','penaltis concretizados':'pens m','fintas':'fnt','dribles':'fnt',
'desarmes tentados':'t desa','desarmes conseguidos':'des c','% desarmes':'tk pct','desarmes %':'tk pct','intercepcoes':'crt','interceptacoes':'crt',
'pressoes tentadas':'press tent','pressoes concluidas':'press conc','% pressoes':'pr pct','media de desempenho':'med','cl med':'med',
'passes prog':'passes prog','passes progressivos':'passes prog','pas a':'pas a','passes tentados':'pas a','ps c':'ps c','passes concluidos':'ps c','% passe':'pct passe','% acerto de passe':'pct passe',
'sem golos sofridos':'jsg','jogos sem sofrer golos':'jsg','jogos sem sofrer gols':'jsg',
'xgp 90':'xgp90','xgp/90':'xgp90','xgp p 90':'xgp90','gols evitados 90':'xgp90','golos evitados 90':'xgp90',
'xgp':'xgp','gols evitados':'xgp','golos evitados':'xgp','xg prevented':'xgp',
'% df':'pct df','% de defesas':'pct df','defesas %':'pct df',
'poss con 90':'poss con 90','posse con 90':'poss con 90','poss ganh 90':'poss con 90','posse ganha 90':'poss con 90','posses ganhas 90':'poss con 90','poss won 90':'poss con 90',
'poss con':'poss con','posse con':'poss con','poss ganh':'poss con','posse ganha':'poss con','posses ganhas':'poss con','poss won':'poss con',
'poss perd 90':'poss perd 90','posse perd 90':'poss perd 90','posses perdidas 90':'poss perd 90','poss lost 90':'poss perd 90',
'poss perd':'poss perd','posse perd':'poss perd','posses perdidas':'poss perd','poss lost':'poss perd',
'blq 90':'blq 90','bloq 90':'blq 90','bloqueios 90':'blq 90','blk 90':'blq 90','blocks 90':'blq 90',
'blq':'blq','bloq':'blq','bloqueios':'blq','rem blq':'blq','remates bloqueados':'blq','blk':'blq','blocks':'blq',
'sprints 90':'sprints 90','spr 90':'sprints 90','arrancadas 90':'sprints 90','sprints p 90':'sprints 90',
'sprints':'sprints','spr':'sprints','arrancadas':'sprints',
'ps c 90':'ps c 90','passes c 90':'ps c 90','passes concluidos 90':'ps c 90',
'xg 90':'xg 90','xg/90':'xg 90','xa 90':'xa 90','xa/90':'xa 90',
'fnt 90':'fnt 90','fintas 90':'fnt 90','dribles 90':'fnt 90',
'pd ja 90':'pd ja 90','passes decisivos 90':'pd ja 90','ocg 90':'ocg 90','occ 90':'ocg 90',
'des c 90':'des c 90','desarmes 90':'des c 90','desarmes conseguidos 90':'des c 90',
'crt 90':'crt 90','int 90':'crt 90','intercepcoes 90':'crt 90','interceptacoes 90':'crt 90',
'press conc 90':'press conc 90','pressoes concluidas 90':'press conc 90',
'gls 90':'gls 90','golos 90':'gls 90','gols 90':'gls 90','ast 90':'ast 90','assist 90':'ast 90','assistencias 90':'ast 90',
'npg 90':'npg 90','npg/90':'npg 90'
};const DRES={
g:[/^(gls|golos|gols|goals)$/],
gls90raw:[/^(gls 90|golos 90|gols 90|goals 90)$/],
npg90raw:[/^(npg 90|npg90|npg p 90)$/],
xg:[/^xg$/],
xg90raw:[/^(xg 90|xg90|xg p 90)$/],
a:[/^(ast|assist|assists|ass|assistencias)$/],
ast90raw:[/^(ast 90|assist 90|assists 90|assistencias 90)$/],
xa:[/^xa$/],
xa90raw:[/^(xa 90|xa90|xa p 90)$/],
h:[/^(hdj|homem do jogo|potm)$/],
fls:[/^(fls|faltas|faltas cometidas)$/],
amr:[/^(amr|amarelos)$/],
vrm:[/^(vermelhos|vrm)$/],
p:[/^(pens|penaltis|pen)$/],
pm:[/^pens m$/],
f:[/^(fnt|fintas|dribles|drib)$/],
fnt90raw:[/^(fnt 90|fintas 90|dribles 90|drib 90)$/],
tk:[/^(des c|des)$/],
tk90raw:[/^(des c 90|des 90|desarmes 90|desarmes conseguidos 90)$/],
tkt:[/^(t desa|des t)$/],
tkpct:[/^(tk pct|% desarmes|desarmes %)$/],
crt:[/^(crt|int)$/],
crt90raw:[/^(crt 90|int 90|intercepcoes 90|interceptacoes 90)$/],
blq:[/^(blq|bloq|bloqueios|rem blq|remates bloqueados|blk|blocks)$/],
blq90:[/^(blq 90|bloq 90|bloqueios 90|blk 90|blocks 90)$/],
pr:[/^press tent$/],
prc:[/^press conc$/],
prc90raw:[/^(press conc 90|pressoes concluidas 90)$/],
prpct:[/^(pr pct|% pressoes)$/],
cba:[/^(cab a|cab t)$/],
cbg:[/^(cabs|cab g)$/],
airpct:[/^(air pct|% cabeceamentos|% jogo aereo)$/],
pch:[/^(pd ja|passes ch|passes dec)$/],
pch90raw:[/^(pd ja 90|passes ch 90|passes dec 90|passes decisivos 90)$/],
ocg:[/^(ocg|occ)$/],
ocg90raw:[/^(ocg 90|occ 90)$/],
prog:[/^passes prog$/],
pasa:[/^(pas a|passes t)$/],
psc:[/^(ps c|passes c)$/],
psc90:[/^(ps c 90|passes c 90|passes concluidos 90)$/],
ppct:[/^(pct passe|% passe|% acerto de passe)$/],
possCon:[/^(poss con|posse con|poss ganh|posse ganha|posses ganhas|poss won)$/],
possCon90:[/^(poss con 90|posse con 90|poss ganh 90|posse ganha 90|posses ganhas 90|poss won 90)$/],
possPerd:[/^(poss perd|posse perd|posses perdidas|poss lost)$/],
possPerd90:[/^(poss perd 90|posse perd 90|posses perdidas 90|poss lost 90)$/],
sprints:[/^(sprints|spr|arrancadas)$/],
sprints90:[/^(sprints 90|spr 90|arrancadas 90|sprints p 90)$/],
ct:[/^(cr t|cruz t)$/],
cc:[/^(cr c|cruz c)$/],
crpct:[/^(cr pct|% cruzamentos)$/],
rem:[/^(remates|rem|rem t|shots)$/],
remon:[/^(rem alvo|chutes no gol|remates no alvo)$/],
rempct:[/^(rem pct|% remates|% remates alvo|proporcao de remates a baliza|proporcao de remates no alvo|% rem baliza|pontaria|shots on target %)$/],
sofr:[/^(sofr|gols sof)$/],
jsg:[/^(jsg|sem golos sofridos|jogos sem sofrer golos|jogos sem sofrer gols)$/],
xgp90:[/^(xgp90|xgp 90|xgp p 90|gols evitados 90|golos evitados 90)$/],
xgp:[/^(xgp|gols evitados|golos evitados|xg prevented)$/],
dfpct:[/^(pct df|% df|% de defesas|defesas %)$/]
};const ALL_DRES=Object.values(DRES).flat();const isAllowedStatKey=k=>{const k2=HAL[k]||k;return ALL_DRES.some(q=>q.test(k2))};const DG=(r,res)=>{const x=r.x||{};for(const k in x){const k2=HAL[k]||k;if(res.some(q=>q.test(k2)))return x[k]}return undefined};const dnum=v=>{if(v===undefined||v===null)return null;const t=String(v).replace('%','').replace(',','.').trim();if(t===''||t==='-')return null;const n=parseFloat(t);return isNaN(n)?null:n};const getMetricPer90=(r,totalRes,per90Res,mins)=>{
const p90v=per90Res?dnum(DG(r,per90Res)):null;if(p90v!==null)return p90v;const totv=totalRes?dnum(DG(r,totalRes)):null;if(totv!==null&&mins>0)return(totv*90)/mins;return null;};const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));const posCat=p=>{
const raw=String(p||'').trim();if(!raw)return null;const norm=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();const parts=norm.split(/[,;]/).map(s=>s.trim()).filter(Boolean);if(!parts.length)return null;
const first=parts[0];const fm=first.match(/^([^(]*?)\s*(?:\(([^)]*)\))?$/);const fHead=(fm?fm[1]:first).trim();const fPar=(fm&&fm[2]?fm[2]:'').replace(/[^A-Z]/g,'');const l=['D','E','C'].filter(x=>fPar.includes(x));const s=l.length?((fPar.includes('D')?1:0)-(fPar.includes('E')?1:0))/l.length:0;
if(/\b(GR|GK|GOL)\b/.test(fHead))return{r:'g',s};const noPar=norm.replace(/\([^)]*\)/g,' ');const withEmptyPar=norm.replace(/\([^)]*\)/g,'()');const hasTrueMid=/\bM(?:\s*\/|\s*$|\s*,|\s*\()/.test(withEmptyPar);const hasDM=/\b(MD|DM|VOL)\b/.test(noPar);
const hasAM=/\b(MO|AM|MOD|MOE|MOC|MAD|MAE|AML|AMR|AMC)\b/.test(noPar);const hasST=/\b(PL|ATA|ST|FC)\b/.test(noPar);const hasDef=/\b(D|DA|LD|LE|WB|DC|DR|DL|ZAG|LAT)\b/.test(noPar);if(hasST&&hasAM&&!hasTrueMid&&!hasDM&&!hasDef)return{r:'ata',s};const h=fHead.split('/')[0].trim();const fToks=fHead.split('/').map(x=>x.trim()).filter(Boolean);const fWide=fPar.includes('D')||fPar.includes('E');const fCenter=fPar.includes('C');let r=null;if(/\b(PL|ATA|ST|FC)\b/.test(fHead))r='ata';
else if(/\b(PE|PD|MAD|MAE|MOD|MOE|AML|AMR)\b/.test(fHead))r='pon';else if((h==='M'||h==='MO'||h==='AM')&&fWide&&!fCenter)r='pon';else if((fToks.includes('M')&&fToks.includes('MO'))&&fWide)r='pon';else if((h==='M'||h==='MO'||h==='AM')&&fPar.includes('D')&&fPar.includes('E'))r='pon';else if(fToks.includes('DA')||/\b(LD|LE|LAT|WB|DL|DR)\b/.test(fHead))r='lat';else if(h==='D'&&(fToks.length>1))r='lat';else if(h==='D'||h==='DC'||h==='ZAG')r=fCenter?'zag':'lat';else if(/\b(MD|DM|VOL)\b/.test(fHead))r='vol';
else if(/\b(MC|MOC|MEI|AMC)\b/.test(fHead)||(h==='M'||h==='MO'||h==='AM'))r='mei';else if(fCenter&&fHead.includes('M'))r='mei';else if(fHead.includes('D'))r='zag';else r='mei';return{r,s};};