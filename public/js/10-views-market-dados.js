function MarketUpgradeStrip({d,u,scoresObj,marketList,filteredMarketList,targetId,setTargetId,onInspect}){
const cur=d.cur||'€',perShort=(d.salMult||12)===52?'sem':'mês';const rankedMarket=useMemo(()=>{
const base=(filteredMarketList&&filteredMarketList.length?filteredMarketList:marketList)||[];return [...base].sort((a,b)=>(getDet(scoresObj,b)?.idxGeral??getDet(scoresObj,b)?.ovr??0)-(getDet(scoresObj,a)?.idxGeral??getDet(scoresObj,a)?.ovr??0));
},[marketList,filteredMarketList,scoresObj]);const target=useMemo(()=>{
if(targetId){
const hit=(marketList||[]).find(r=>String(r.id||'')===targetId||String(r.n||'')===targetId);if(hit)return hit;}
return rankedMarket[0]||null;},[targetId,marketList,rankedMarket]);const starter=useMemo(()=>{
if(!target)return null;const tCat=posCat(target.pos)?.r||'';const starters=(d.form||[]).map(row=>row.s?.[0]?.n?findPlayer(d,row.s[0].n,row.s[0].id):null).filter(Boolean);const sq=starters.length?starters:getSquadPool(d.imp,d.myClub,d.impMode,d.club);
const sameSec=sq.filter(r=>(posCat(r.pos)?.r||'')===tCat);const pool=sameSec.length?sameSec:sq;return [...pool].sort((a,b)=>(getDet(scoresObj,b)?.idxGeral??getDet(scoresObj,b)?.ovr??0)-(getDet(scoresObj,a)?.idxGeral??getDet(scoresObj,a)?.ovr??0))[0]||null;
},[target,d,scoresObj]);if(!target)return null;const detT=getDet(scoresObj,target),detS=starter?getDet(scoresObj,starter):null;const salT=parseSal(target.sal),salS=starter?parseSal(starter.sal):0;const ageT=+target.age||0,ageS=starter?(+starter.age||0):0;const inBuy=(d.buy||[]).some(b=>b.n&&samePlayerRef(b,target));const cells=[
{k:'liga',l:'Δ Idx Liga',val:(detT?.idxLiga!=null&&detS?.idxLiga!=null)?detT.idxLiga-detS.idxLiga:null,max:25,goodPos:true,fmt:v=>`${v>0?'+':''}${f1(v)}`},
{k:'ovr',l:'Δ OVR FIFA',val:(detT?.ovr!=null&&detS?.ovr!=null)?detT.ovr-detS.ovr:null,max:15,goodPos:true,fmt:v=>`${v>0?'+':''}${Math.round(v)}`},
{k:'sal',l:`Δ Salário/${perShort}`,val:(salT>0&&salS>0)?salT-salS:null,max:Math.max(salT,salS,1),goodPos:false,fmt:v=>`${v>0?'+':''}${fmtMoneyCompact(v,cur)}`},
{k:'age',l:'Δ Idade',val:(ageT>0&&ageS>0)?ageT-ageS:null,max:10,goodPos:false,fmt:v=>`${v>0?'+':''}${v}a`}
];return html`<div class="elev-1" style=${{margin:'0 12px 10px',padding:'12px 14px',borderRadius:14}}><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:8}}>
<div style=${{minWidth:0}}><div style=${{fontSize:11,fontWeight:800,textTransform:'uppercase',letterSpacing:'.05em',color:'var(--club-3-ink)'}}>Comparativo Upgrade Instantâneo (Alvo Mercado × Titular)</div><div style=${{fontSize:12,color:'var(--tx2)',marginTop:2}}><b style=${{color:'var(--tx)',cursor:'pointer'}} onClick=${()=>onInspect(target)}>${target.n}</b> (${detT?.secShort||'—'} · ${target.club||'Mercado'})
<span> vs. </span><b style=${{color:'var(--tx)'}}>${starter?starter.n:'Sem referência'}</b>${starter?` (${detS?.secShort||'—'})`:''}
</div></div><div style=${{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}><select value=${String(target.id||target.n||'')} onChange=${e=>setTargetId(e.target.value)} style=${{maxWidth:210,fontSize:11.5}}>${rankedMarket.slice(0,30).map((m,idx)=>html`<option key=${String(m.id||idx)} value=${String(m.id||m.n||idx)}>${m.n} (${getDet(scoresObj,m)?.secShort||'—'} · OVR ${getDet(scoresObj,m)?.ovr??'—'})</option>`)}
</select><button class="btn-secondary btn-sm" onClick=${()=>onInspect(target)}>Carta FIFA</button><button class=${inBuy?'btn-ghost btn-sm':'btn-primary btn-sm'} disabled=${inBuy} onClick=${()=>u(x=>addPlayerToBuy(target,detT,x))}>${inBuy?'✓ Em Compras':'+ Compras Planejadas'}</button></div></div><div class="mkt-upg-bar">${cells.map(c=>{
const valid=c.val!=null&&Number.isFinite(c.val);const pct=valid?Math.min(48,Math.abs(c.val)/Math.max(1,c.max)*48):0;const isGood=valid&&(Math.abs(c.val)<0.05?null:(c.goodPos?c.val>0:c.val<0));const col=!valid?'#64748b':isGood===null?'#94a3b8':isGood?'var(--sem-ok)':'var(--sem-bad)';
const leftPct=valid?(c.val>=0?50:50-pct):50;return html`<div key=${c.k} class="mkt-upg-cell"><div style=${{display:'flex',justifyContent:'space-between',fontSize:10.5,color:'var(--tx2)'}}><span>${c.l}</span><b class="tnum" style=${{color:col}}>${valid?c.fmt(c.val):'—'}</b>
</div><svg viewBox="0 0 120 12" style=${{width:'100%',height:12,display:'block'}}><rect x="0" y="3" width="120" height="6" rx="3" fill="rgba(255,255,255,0.06)"/><line x1="60" y1="1" x2="60" y2="11" stroke="rgba(255,255,255,0.4)" strokeWidth="1"/>${valid&&pct>0.5&&html`<rect x=${(leftPct/100)*120} y="3.5" width=${Math.max(2,(pct/100)*120)} height="5" rx="2.5" fill=${col}/>`}
</svg></div>`;})}
</div></div>`;}
function Imp({d,u,scoresObj,posFilter,setPosFilter,ageFilter,setAgeFilter,onImportDiag,onInspect,tableHeight=440}){
const L=d.imp||[],{sel,setSel}=React.useContext(SwCtx),S=d.impSort||null,flt=d.impFlt||'act';const[q,setQ]=useState('');const[upgradeTargetId,setUpgradeTargetId]=useState('');const clubCounts=useMemo(()=>getClubCounts(L),[L]);
const clubCountsAlpha=useMemo(()=>[...clubCounts].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR',{sensitivity:'base'})),[clubCounts]);const multiClub=isMultiClubLeague(L,d.impMode);const resolvedClub=resolveMyClub(L,d.myClub,d.club,d.impMode);const squadSet=useMemo(()=>new Set(getSquadPool(L,d.myClub,d.impMode,d.club)),[L,d.myClub,d.impMode,d.club]);const marketSet=useMemo(()=>new Set(getMarketPool(L,d.myClub,d.impMode,d.club)),[L,d.myClub,d.impMode,d.club]);const scores=scoresObj.map,thr=scoresObj.thr;const baseYear=getBaseYear(d);const qn=nz(q);const filteredIdx=L.map((r,i)=>i).filter(i=>{
const r=L[i];if(flt==='act'&&!squadSet.has(r))return false;if(flt==='loan'&&!marketSet.has(r))return false;if(posFilter!=='all'){
const cat=posCat(r.pos)?.r||ptype(r.pos);if(posFilter==='g'&&cat!=='g')return false;if(posFilter==='d'&&cat!=='zag'&&cat!=='lat'&&cat!=='d')return false;if(posFilter==='m'&&cat!=='vol'&&cat!=='mei'&&cat!=='m')return false;if(posFilter==='a'&&cat!=='pon'&&cat!=='ata'&&cat!=='a')return false;}
if(ageFilter){
const a=+r.age;if(!a||a<ageFilter.minAge||a>ageFilter.maxAge)return false;}
if(qn&&!nz(r.n).includes(qn)&&!nz(r.pos).includes(qn)&&!nz(r.nat).includes(qn)&&!nz(r.club).includes(qn))return false;return true;});const val=(r,k)=>{
const det=getDet(scoresObj,r);if(k==='n')return r.n;if(k==='id')return isSynId(r.id)?0:(+String(r.id).replace(/\D/g,'')||0);if(k==='num')return +r.num||0;if(k==='med')return pn(r.med);if(k==='ovr')return det?det.ovr:-1;if(k==='pos')return det?det.idxPos:-1;if(k==='ger'||k==='sc')return det?det.idxGeral:-1;if(k==='min')return parseMins(r.min);return parseSal(r.sal);};const ord=[...filteredIdx];if(S){
const m=S.dir==='desc'?-1:1;const isScoreKey=k=>['ovr','pos','ger','sc'].includes(k);ord.sort((a,b)=>{
const A=L[a],B=L[b],ea=S.k==='n'?!A.n.trim():(isScoreKey(S.k)?!getDet(scoresObj,A):!val(A,S.k)),eb=S.k==='n'?!B.n.trim():(isScoreKey(S.k)?!getDet(scoresObj,B):!val(B,S.k));if(ea!==eb)return ea?1:-1;if(ea)return a-b;const x=S.k==='n'?A.n.localeCompare(B.n,'pt-BR',{sensitivity:'base'}):val(A,S.k)-val(B,S.k);return x?x*m:a-b;});}
const sortBy=k=>{setSel(null);u(x=>{const c=x.impSort;x.impSort=c&&c.k===k?{k,dir:c.dir==='asc'?'desc':'asc'}:{k,dir:['sal','med','ovr','pos','ger','sc','min'].includes(k)?'desc':'asc'}})};const ar=k=>S&&S.k===k?(S.dir==='asc'?' ▲':' ▼'):'';const imp=e=>{
const f=e.target.files[0];e.target.value='';if(!f)return;f.text().then(t=>{
const rows=[...new DOMParser().parseFromString(t,'text/html').querySelectorAll('tr')];if(!rows.length)return alert('Não encontrei nenhuma tabela nesse arquivo.');const hdRaw=[...rows[0].children].map(c=>String(c.textContent||'').trim());
const hd=hdRaw.map(h=>nz(h));const hd2=hd.map(h=>HAL[h]||h);const ci=hd.findIndex(h=>['idu','id unica','unique id','id'].includes(h)||/unique|id unic/.test(h));const ni=hd.findIndex(h=>['nome','jogador','atleta','name','player','jugador'].includes(h));
const ui=hd.findIndex(h=>/^(n|no|nr|num|numero|number|camisa|shirt|dorsal|numero da camisola)$/.test(h));const si=hd.findIndex(h=>/salar|salary|sueldo|wage/.test(h));const pi=hd.findIndex(h=>/^(pos|posic|posicao|posicoes|position|positions)\b/.test(h)&&!/escolhid/.test(h));const mi=hd.findIndex(h=>/^(mins?|minutos?( jogados)?|minutes?)$/.test(h));const ai=hd.findIndex(h=>/^(cl med|med|avg|average|media( de desempenho)?|nota( media)?|classificac|av rat|rating)/.test(h)&&!/remate|golo|gol|passe|desarme|falta|finta|sprint|poss|dist|idade|cruz|cab|press|xg|xa/.test(h));const ei=hd.findIndex(h=>/^(escolhid|selected|chosen|posicao escolhid)/.test(h));const gi=hd.findIndex(h=>/^(idade|age)\b/.test(h));const ti=hd.findIndex(h=>/^(nac|naca|nacional|nacionalidade|nation|nationality|nacion)\b/.test(h));const infi=hd.findIndex(h=>/^(inf|informac)/.test(h));const sti=hd.findIndex(h=>/estado/.test(h));const exi=hd.findIndex(h=>/expir|termin|fim.*contrato/.test(h));const vli=hd.findIndex(h=>/valor|value/.test(h)&&!/salar/.test(h));const tji=hd.findIndex(h=>/tempo de jogo|playing time/.test(h));const cli=hd.findIndex(h=>/^(clube|club|equipa|equipe|time|team)$/.test(h));const jgi=hd.findIndex(h=>/^(jogos|jgs|pj|partidas|part|apps|presencas|j)$/.test(h));if(ni<0)return alert('Não achei a coluna "Nome/Jogador". Colunas encontradas: '+hdRaw.join(', '));let hasWeekly=false,hasMonthly=false;let realCnt=0,ngCnt=0,synCnt=0,synColl=0,discardCnt=0;const dupCols=new Set();const seenIds=new Map();const out=rows.slice(1).map(r=>{
const c=[...r.children];const get=idx=>idx>=0?(c[idx]?.textContent||'').trim():'';const name=get(ni);if(!name||name==='-'){discardCnt++;return null}
const club=get(cli).replace(/^-$/,'');const age=(get(gi).match(/\d+/)||[''])[0];const rawId=ci>=0?get(ci).replace(/^-$/,''):'';let id='',ng=false,syn=false;if(rawId){
if(isNgId(rawId)){
const dig=rawId.replace(/\D/g,'');id=dig?'r-'+dig:makeSynId(name,club,age);ng=!!dig;syn=!dig;}else if(isRealFmId(rawId)){
id=rawId;ng=false;syn=false;}else if(isSynId(rawId)){
id=rawId.toLowerCase();syn=true;}else{
const dig=rawId.replace(/\D/g,'');if(dig){id=dig;ng=false;syn=false}
else{id=makeSynId(name,club,age);syn=true}
}
}else{
id=makeSynId(name,club,age);syn=true;}
if(syn){
const prev=seenIds.get(id)||0;seenIds.set(id,prev+1);if(prev>0){synColl++;id=`${id}-${prev+1}`}
}
if(syn)synCnt++;else if(ng)ngCnt++;else realCnt++;const salStr=get(si).replace(/^-$/,'');if(/p\/s|p\/w|\/sem|\/wk/i.test(salStr))hasWeekly=true;if(/p\/m|\/m[eê]s|\/mo/i.test(salStr))hasMonthly=true;const nat=get(ti).replace(/^-$/,'');
const est=[infi>=0?get(infi):'',sti>=0&&sti!==infi?get(sti):''].filter(v=>v&&v!=='-').join(' ');const isForTag=/\b(Est|Fgn)\b/i.test(est);const valStr=get(vli).replace(/^-$/,'');const rng=parseRange(valStr);const isFor=computeIsFor({est,nat,isForTag},d.homeNat);const xObj={};hd2.forEach((hk,k)=>{
if(!isAllowedStatKey(hk))return;const v=get(k);if(hk in xObj&&xObj[hk]&&xObj[hk]!=='-'){
if(v&&v!=='-'&&v!==xObj[hk])dupCols.add(hk);return;}
if(v&&v!=='-')xObj[hk]=v;});return{
n:name,id,ng,syn,
num:(get(ui).match(/^\d{1,3}$/)||[''])[0],
sal:salStr,
pos:get(pi).replace(/^-$/,''),
min:get(mi).replace(/\D/g,''),
med:get(ai).replace(/^-$/,''),
esc:get(ei).replace(/^-$/,''),
age,
nat,est,isForTag,isFor,
exp:get(exi).replace(/^-$/,''),
valStr,valMin:rng.min,valMid:rng.mid,valMax:rng.max,
tempo:get(tji).replace(/^-$/,''),
club,
gms:get(jgi).replace(/^-$/,''),
x:xObj
};}).filter(Boolean);if(!out.length)return alert('Nenhum jogador válido foi encontrado nesse arquivo.');if(L.length&&!confirm('Substituir a lista atual ('+L.length+' jogadores) pelos '+out.length+' do arquivo?'))return;const nextMode=d.impMode||'auto';const isMulti=isMultiClubLeague(out,nextMode);const cCounts=getClubCounts(out);const autoMyClub=resolveMyClub(out,d.myClub,d.club,nextMode);const nextSalMult=(hasWeekly&&!hasMonthly)?52:(hasMonthly&&!hasWeekly)?12:(d.salMult||12);const salLabel=(hasWeekly&&!hasMonthly)?'Semanal (×52 detectado)':(hasMonthly&&!hasWeekly)?'Mensal (×12 detectado)':`mantido ${nextSalMult===52?'Semanal (×52)':'Mensal (×12)'}`;const hasAnyKey=res=>out.some(r=>DG(r,res)!==undefined);const missCols=[];if(!hasAnyKey(DRES.prog))missCols.push('Passes Prog');if(!hasAnyKey(DRES.dfpct))missCols.push('% Df');if(!hasAnyKey(DRES.xgp90)&&!hasAnyKey(DRES.xgp))missCols.push('xGP/90');if(!hasAnyKey(DRES.jsg))missCols.push('JSG');const modeTxt=isMulti
?`Liga/Mercado (${cCounts.length} clubes) · ${autoMyClub?`Meu Clube: ${autoMyClub}`:'selecione Meu Clube acima!'}`
:`Clube + Emprestados · ${autoMyClub||'—'}`;const parts=[
`${out.length} importados${discardCnt?` (${discardCnt} descartados)`:''}`,
`IDs: ${realCnt} reais, ${ngCnt} newgen, ${synCnt} sintéticos${synColl?` (${synColl} colisão/desempate)`:''}`,
modeTxt,
`Salário: ${salLabel}`
];if(missCols.length)parts.push(`Ausentes: ${missCols.join(', ')}`);if(dupCols.size)parts.push(`Colunas duplicadas preservadas: ${[...dupCols].join(', ')}`);onImportDiag(parts.join(' • '));u(x=>{
x.imp=out;x._impRev=(x._impRev||0)+1;x.salMult=nextSalMult;if(!isMulti){
const mc=getMainClub(out);if(mc&&(x.club==='Novo clube'||!x.club))x.club=mc;x.myClub=mc;}else{
if(autoMyClub){x.myClub=autoMyClub;x.impFlt='act'}
else x.myClub='';}
const pr=findClubPreset(x.cid,x.club,x.myClub);if(pr&&x.clubTheme&&x.clubTheme.origin!=='manual'){
x.clubTheme={...x.clubTheme,c1:pr.c1,c2:pr.c2,c3:pr.c3,origin:'preset'};}
});});};const actCnt=squadSet.size;const loanCnt=marketSet.size;return html`<${Sec} d=${d} u=${u} k="imp"><div class="pad"><div class="tools" style=${{marginBottom:6}}>
<label style=${{flexDirection:'row',cursor:'pointer'}}><span class="tb" style=${{fontSize:12,border:'1px solid #60a5fa',borderRadius:5,background:'#1d6fe0',color:'#fff',fontWeight:700,padding:'5px 10px',display:'inline-flex',alignItems:'center',gap:6}}><${Icon} name="upload" sz=${13}/> Importar HTML (FM)</span><input type="file" accept=".html,.htm" style=${{display:'none'}} onChange=${imp}/></label>
<button onClick=${()=>u(x=>{(x.imp=x.imp||[]).push({n:'',id:'',num:'',sal:'',pos:'',min:'',med:'',esc:''});x._impRev=(x._impRev||0)+1})}>+ linha</button><button onClick=${()=>{if(L.length&&confirm('Limpar toda a lista importada?'))u(x=>{x.imp=[];x.myClub='';x._impRev=(x._impRev||0)+1})}}>Limpar</button>${S&&html`<button title="Voltar à ordem original" onClick=${()=>u(x=>{x.impSort=null})}>↺ Ordem</button>`}
</div>${clubCounts.length>=2&&html`<div style=${{display:'flex',gap:6,marginBottom:6,alignItems:'center',flexWrap:'wrap'}}><label style=${{flexDirection:'row',alignItems:'center',gap:4,flex:1,minWidth:160,fontSize:11}}><span style=${{whiteSpace:'nowrap',fontWeight:700}}>Meu Clube:</span>
<select value=${resolvedClub} onChange=${e=>{const v=e.target.value;u(x=>{x.myClub=v;if(v)x.impFlt='act'})}} style=${{flex:1,minWidth:0}}><option value="">— Selecione —</option>${clubCountsAlpha.map(([c,cnt])=>html`<option key=${c} value=${c}>${c} (${cnt})</option>`)}
</select></label><label style=${{flexDirection:'row',alignItems:'center',gap:4,fontSize:11}}><span style=${{whiteSpace:'nowrap',fontWeight:700}}>Modo:</span><select value=${d.impMode||'auto'} onChange=${e=>u(x=>{x.impMode=e.target.value})}><option value="auto">Auto</option><option value="league">Liga/Mercado</option><option value="squad">Clube + Emprestados</option></select></label></div>`}
<div class="seg"><button class=${flt==='act'?'on':''} onClick=${()=>u(x=>{x.impFlt='act'})}>${multiClub?'Meu Elenco':'Elenco Ativo'} (${actCnt})</button><button class=${flt==='loan'?'on':''} onClick=${()=>u(x=>{x.impFlt='loan'})}>${multiClub?'Mercado':'Emprestados'} (${loanCnt})</button>
<button class=${flt==='all'?'on':''} onClick=${()=>u(x=>{x.impFlt='all'})}>Todos (${L.length})</button></div><div style=${{display:'flex',gap:6,marginTop:6,alignItems:'center'}}><span style=${{color:'var(--tx3)',display:'inline-flex',flex:'none'}}><${Icon} name="search" sz=${14}/></span><input class="sbox" style=${{flex:1,minWidth:0}} placeholder="Filtrar nome, posição, clube ou país..." value=${q} onChange=${e=>setQ(e.target.value)}/>${q&&html`<button onClick=${()=>setQ('')} style=${{padding:'3px 6px'}}>×</button>`}
</div><div class="pfilt">${[['all','Todos'],['g','GOL'],['d','DEF'],['m','MEI'],['a','ATA']].map(([k,l])=>html`<button key=${k} class=${posFilter===k?'on':''} onClick=${()=>setPosFilter(k)}>${l}</button>`)}
</div>${(posFilter!=='all'||ageFilter)&&html`<div style=${{display:'flex',flexWrap:'wrap',gap:4,marginTop:6,alignItems:'center',fontSize:11}}><span style=${{color:'var(--tx2)'}}>Filtros ativos:</span>${posFilter!=='all'&&html`<button onClick=${()=>setPosFilter('all')} style=${{fontSize:10.5,padding:'2px 6px',background:'#166534',borderColor:'#4ade80'}}>Posição: ${posFilter.toUpperCase()} ×</button>`}
${ageFilter&&html`<button onClick=${()=>setAgeFilter(null)} style=${{fontSize:10.5,padding:'2px 6px',background:'#166534',borderColor:'#4ade80'}}>Idade: ${ageFilter.label} ×</button>`}
</div>`}
${L.length>0&&html`<div style=${{fontSize:10.5,color:'var(--tx2)',marginTop:6}}>${multiClub&&!resolvedClub
?html`<span class="bdg bdg-wrn">Modo Liga sem clube selecionado (${clubCounts.length} clubes)</span>`
:html`Clube ativo: <b style=${{color:'#ffe600'}}>${resolvedClub||d.club||'—'}</b> · <b class="tnum">${actCnt}</b> atletas | Mercado: <b class="tnum" style=${{color:'#60a5fa'}}>${loanCnt}</b> atletas`}
</div>`}
</div>
${marketSet.size>0&&(flt==='loan'||flt==='all')&&html`<${MarketUpgradeStrip} d=${d} u=${u} scoresObj=${scoresObj} marketList=${[...marketSet]} filteredMarketList=${ord.map(i=>L[i]).filter(r=>marketSet.has(r))} targetId=${upgradeTargetId} setTargetId=${setUpgradeTargetId} onInspect=${onInspect}/>`}
${!L.length?html`<div class="pad"><div class="empty-state">Nenhum atleta importado.<br/>Exporte a vista do elenco no FM 2024 (<b>Ctrl+P → Página Web HTML</b>) contendo colunas como <i>Nome, Posição, Idade, Mins, Cl Méd, Salário</i> (IDU opcional).</div></div>`:(multiClub&&!resolvedClub&&flt==='act')?html`<div class="pad"><div class="empty-state">Modo <b>Liga/Mercado</b> detectado (${clubCounts.length} clubes, ${L.length} atletas).<br/>Escolha seu time no seletor <b>Meu Clube</b> acima para isolar o elenco, ou clique em <b>Mercado (${loanCnt})</b> / <b>Todos (${L.length})</b>.</div></div>`:html`
<div style=${{height:tableHeight,overflow:'auto'}}><table><thead><tr><th style=${{width:34}}></th><th class="sh sticky-col" title="Ordenar por Nome (A–Z / Z–A)" onClick=${()=>sortBy('n')}>Jogador${ar('n')}</th><th class="sh" style=${{width:40}} title="Nota Média do FM" onClick=${()=>sortBy('med')}>Méd${ar('med')}</th>
<th class="sh" style=${{width:40}} title="OVR FIFA Externo (45–99 · Série A: 77–84)" onClick=${()=>sortBy('ovr')}>OVR${ar('ovr')}</th><th class="sh" style=${{width:40}} title="Idx Pos (0–100 · Disputa intra-setor ou Liga se N<2/Mercado)" onClick=${()=>sortBy('pos')}>Pos${ar('pos')}</th>
<th class="sh" style=${{width:42}} title="Idx Geral (0–100 · 45% Liga · 25% Pos · 20% Nota · 10% Min)" onClick=${()=>sortBy('ger')}>Ger${ar('ger')}</th><th class="sh" style=${{width:44}} title="Minutos Jogados (M_ref bayesiano: ${scoresObj.mRef||390}')" onClick=${()=>sortBy('min')}>Min${ar('min')}</th><th class="sh" style=${{width:124}} title="Salário (${d.salMult===52?'Semanal':'Mensal'})" onClick=${()=>sortBy('sal')}>Salário${ar('sal')}</th><th style=${{width:52}}></th></tr></thead><tbody>${ord.map(i=>{
const r=L[i],det=getDet(scoresObj,r),ey=expYear(r.exp),isOtherClub=resolvedClub&&r.club&&r.club!=='-'&&nz(r.club)!==nz(resolvedClub);const mins=parseMins(r.min),mRef=scoresObj.mRef||390,isLowMin=mins>0&&mins<mRef;const ovrCol=det&&det.ovr!=null?(det.ovr>=84?'#38bdf8':det.ovr>=77?'#ffe600':det.ovr>=70?'#4ade80':'#9ca3af'):'#9ca3af';const posCls=det&&det.idxPos!=null?(det.idxPos>=72?'bdg bdg-sc-hi':det.idxPos<48?'bdg bdg-sc-lo':'bdg bdg-sc'):'';const gerCls=det?det.mgmt.cls:'';const isForRow=computeIsFor(r,d.homeNat);return html`<tr key=${r.id||i}>
<td class="fc imp" draggable="true" title="Arraste para um espaço do elenco" onDragStart=${e=>{e.dataTransfer.setData('text/plain','imp:'+i);e.dataTransfer.effectAllowed='copy'}} style=${{cursor:'grab'}}><${Face} id=${r.id} name=${r.n} ng=${r.ng} syn=${r.syn}/></td><td class="imp sticky-col" style=${{padding:'3px 6px',cursor:'pointer',minWidth:145}} title="Clique para abrir Carta FIFA & Radar Hexagonal" onClick=${()=>onInspect(r)}><div style=${{fontWeight:700,fontSize:12,lineHeight:1.2}}>${r.n}</div><div style=${{fontSize:10,opacity:.85,marginTop:2,display:'flex',flexWrap:'wrap',gap:2}}><span>${r.pos||''}</span>${r.ng&&html`<span class="bdg bdg-ng">NEWGEN</span>`}
${isForRow&&html`<span class="bdg bdg-est">EST</span>`}
${det?.idxPosSource==='league-fallback-n1'&&html`<span class="bdg bdg-wrn" title="Setor com menos de 2 elegíveis no clube — Idx Pos assume 100% Idx Liga">N=1 → Liga</span>`}
${det?.isMarket&&html`<span class="bdg bdg-ln" title="Atleta do mercado (avaliado exclusivamente contra a liga)">Mercado</span>`}
${isLowMin&&html`<span class="bdg bdg-lowmin" title=${`Amostra curta (${mins}' < M_ref ${mRef}'): suavização bayesiana ativa`}><${Icon} name="alert" sz=${10}/> ${mins}'</span>`}
${/\bLes\b/i.test(r.est||'')&&html`<span class="bdg bdg-les">LES</span>`}
${(ey&&ey<=baseYear||r.exp==='-')&&html`<span class="bdg bdg-ctr" title="Contrato expirando">CTR ${r.exp||''}</span>`}
${ey===baseYear+1&&html`<span class="bdg bdg-wrn" title="Expira próximo ano">CTR ${ey}</span>`}
${isOtherClub&&html`<span class="bdg bdg-ln">${multiClub?r.club:'Emp: '+r.club}</span>`}
</div></td><td class="imp c tnum" style=${{fontWeight:700,fontSize:11.5}}>${r.med||'—'}</td><td class="imp c tnum" style=${{background:'#151923'}} title=${det?`OVR Externo: ${det.ovr??'—'} (${det.secShort})`:''}>${det&&det.ovr!=null?html`<b style=${{color:ovrCol,fontSize:12}}>${det.ovr}</b>`:'—'}</td>
<td class="imp c tnum" title=${det?`Idx Posicional (${det.secShort} · ${idxPosSourceLabel(det.idxPosSource)}): ${det.idxPos??'—'}/100`:''}>${det&&det.idxPos!=null?html`<span class=${posCls} style=${{padding:'1px 5px'}}>${det.idxPos}</span>`:'—'}</td>
<td class="imp c tnum" title=${det?`Idx Geral: ${det.idxGeral??'—'}/100 · Liga: ${det.idxLiga??'—'} · ${det.mgmt.label}`:''}>${det&&det.idxGeral!=null?html`<span class=${gerCls} style=${{padding:'1px 5px'}}>${det.idxGeral}</span>`:'—'}</td><td class="imp c tnum" style=${{fontSize:11}}>${mins?mins+"'":'—'}</td><td class="imp"><input class="tnum" value=${r.sal||''} onChange=${e=>u(x=>{x.imp[i].sal=e.target.value})}/></td><td class="act" style=${{width:76}}>${det?.isMarket&&html`<button title="Comparar no Upgrade Instantâneo" onClick=${()=>setUpgradeTargetId(String(r.id||r.n||i))} style=${{color:'#7dd3fc',fontSize:10}}>Alvo</button>`}
<button title="Colocar no elenco: clique aqui e depois no botão de troca do espaço" style=${{background:sel&&sel.imp===i?'#f59e0b':'',color:'#fff'}} onClick=${()=>setSel(sel&&sel.imp===i?null:{imp:i})}><${Icon} name="plus" sz=${12}/></button><button style=${{color:'#fff'}} onClick=${()=>{setSel(null);u(x=>{x.imp.splice(i,1);x._impRev=(x._impRev||0)+1})}}>×</button></td></tr>`;})}</tbody></table></div>`}
<div class="pad" style=${{opacity:.8,fontSize:11}}><b>Legenda v6.0:</b> <b>OVR</b> (Escala FIFA 45–99) · <b>Pos</b> (Intra-clube ou Liga) · <b>Ger</b> (45% Liga · 25% Pos · 20% Nota · 10% Min · cortes 75/58/48). Clique no atleta para abrir a <b>Carta FIFA</b>.</div></${Sec}>`;}
const disDef=r=>{const c=posCat(String(r.pos||'').split(',')[0]);return !!c&&(c.r==='zag'||c.r==='lat'||c.r==='vol')};const disAtk=r=>/(^|\/)(PL|ATA|MO)(\/|\s*\()/i.test(String(r.pos||'').split(',')[0].trim());function CompareModal({open=true,d,u,act=[],marketPool=[],scoresObj,pctMaps,onClose}){
const{mounted,closing}=usePresence(open,300);const[srcFilter,setSrcFilter]=useState('all'); // 'all' | 'squad' | 'market'
const[vizTab,setVizTab]=useState('radar'); // 'radar' | 'pizza' | 'bipolar'
const[pctScope,setPctScope]=useState('league');const[showA,setShowA]=useState(true);const[showB,setShowB]=useState(true);const[showRef,setShowRef]=useState(true);const cur=d?.cur||'€';const squadList=act||[];const marketList=marketPool||[];const allPool=useMemo(()=>[
...squadList.map(r=>({r,isMarket:false,id:String(r.id||'')})),
...marketList.map(r=>({r,isMarket:true,id:String(r.id||'')}))
],[squadList,marketList]);const filteredPool=useMemo(()=>allPool.filter(o=>srcFilter==='all'||(srcFilter==='squad'?!o.isMarket:o.isMarket)),[allPool,srcFilter]);const defaultA=squadList[0]?.id?String(squadList[0].id):(allPool[0]?.id||'');const defaultB=marketList[0]?.id?String(marketList[0].id):(squadList[1]?.id?String(squadList[1].id):(allPool[1]?.id||defaultA));const[idA,setIdA]=useState(defaultA),[idB,setIdB]=useState(defaultB);useEffect(()=>{
if(!open)return;const onKey=e=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[open,onClose]);const effPctMaps=useMemo(()=>pctMaps||buildAllPercentileMaps(scoresObj),[pctMaps,scoresObj]);if(!mounted||!allPool.length)return null;const findByIdOrFirst=(id,fallback)=>allPool.find(o=>o.id===id)||filteredPool[0]||fallback;const objA=findByIdOrFirst(idA,allPool[0]);const objB=findByIdOrFirst(idB,allPool[1]||allPool[0]);const A=objA.r,B=objB.r;const detA=getDet(scoresObj,A),detB=getDet(scoresObj,B);const samePlayer=objA.id&&objB.id&&objA.id===objB.id;const crossClub=objA.isMarket!==objB.isMarket||(A.club&&B.club&&nz(A.club)!==nz(B.club));const mA=parseMins(A.min)||1,mB=parseMins(B.min)||1;const isGkA=detA?.cat==='g',isGkB=detB?.cat==='g';const sameRadarType=detA&&detB&&(isGkA===isGkB);const optLabel=r=>{
const det=getDet(scoresObj,r);const sec=det?.secShort||posCat(r.pos)?.r?.toUpperCase()||'—';const mins=parseMins(r.min);const ovr=det?.ovr??'—';return `${r.n} — ${r.club||'—'} · ${sec} · ${mins}' · OVR ${ovr}`;};const renderOptions=()=>{
const sOpts=filteredPool.filter(o=>!o.isMarket);const mOpts=filteredPool.filter(o=>o.isMarket);if(srcFilter==='squad')return sOpts.map(o=>html`<option key=${o.id} value=${o.id}>${optLabel(o.r)}</option>`);if(srcFilter==='market')return mOpts.map(o=>html`<option key=${o.id} value=${o.id}>${optLabel(o.r)}</option>`);return html`
${sOpts.length>0&&html`<optgroup label="Meu Elenco (${sOpts.length})">${sOpts.map(o=>html`<option key=${o.id} value=${o.id}>${optLabel(o.r)}</option>`)}</optgroup>`}
${mOpts.length>0&&html`<optgroup label="Mercado (${mOpts.length})">${mOpts.map(o=>html`<option key=${o.id} value=${o.id}>${optLabel(o.r)}</option>`)}</optgroup>`}
`;};const fmtDelta=(a,b,fmtFn,isMoney=false)=>{
if(a===null||a===undefined||b===null||b===undefined||!Number.isFinite(a)||!Number.isFinite(b))return'—';const diff=a-b;if(Math.abs(diff)<0.005)return'0';const sg=diff>0?'+':'';return isMoney?fmtMoneyCompact(diff,cur):sg+fmtFn(diff);
};const salA=parseSal(A.sal),salB=parseSal(B.sal);const ageA=+A.age||0,ageB=+B.age||0;const metrics=[
{l:'Idx Liga (Comparável)',a:detA?.idxLiga,b:detB?.idxLiga,fmt:v=>Math.round(v),deltaFmt:v=>Math.round(v)},
{l:'Idx Geral (Ranking)',a:detA?.idxGeral,b:detB?.idxGeral,fmt:v=>Math.round(v),deltaFmt:v=>Math.round(v)},
{l:'Idx Pos (Relativo)',a:detA?.idxPos,b:detB?.idxPos,fmt:v=>Math.round(v),deltaFmt:v=>Math.round(v)},
{l:'OVR FIFA Externo',a:detA?.ovr,b:detB?.ovr,fmt:v=>Math.round(v),deltaFmt:v=>Math.round(v)},
{l:'Nota Média',a:pn(A.med)||null,b:pn(B.med)||null,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'Minutos Jogados',a:parseMins(A.min),b:parseMins(B.min),fmt:v=>v+"'",deltaFmt:v=>Math.round(v)+"'"},
{l:'Idade (Anos)',a:ageA||null,b:ageB||null,fmt:v=>v+'a',deltaFmt:v=>Math.round(v)+'a',lowerBetter:true},
{l:'Salário ('+cur+')',a:salA||null,b:salB||null,fmt:v=>fmtMoneyCompact(v,cur),deltaFmt:v=>v,isMoney:true,lowerBetter:true},
{l:'Gols + Assist /90',a:((dnum(DG(A,DRES.g))||0)+(dnum(DG(A,DRES.a))||0))*90/mA,b:((dnum(DG(B,DRES.g))||0)+(dnum(DG(B,DRES.a))||0))*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'xG + xA /90',a:((dnum(DG(A,DRES.xg))||0)+(dnum(DG(A,DRES.xa))||0))*90/mA,b:((dnum(DG(B,DRES.xg))||0)+(dnum(DG(B,DRES.xa))||0))*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'Passes Prog /90',a:(dnum(DG(A,DRES.prog))||0)*90/mA,b:(dnum(DG(B,DRES.prog))||0)*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'Des + Int /90',a:((dnum(DG(A,DRES.tk))||0)+(dnum(DG(A,DRES.crt))||0))*90/mA,b:((dnum(DG(B,DRES.tk))||0)+(dnum(DG(B,DRES.crt))||0))*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'Pressões Conc. /90',a:(dnum(DG(A,DRES.prc))||0)*90/mA,b:(dnum(DG(B,DRES.prc))||0)*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)},
{l:'Dribles (Fintas) /90',a:(dnum(DG(A,DRES.f))||0)*90/mA,b:(dnum(DG(B,DRES.f))||0)*90/mB,fmt:v=>f2(v),deltaFmt:v=>f2(v)}
];const buyBtnFor=(player,det,isMkt)=>{
if(!isMkt||!u)return null;const inBuy=isInBuy(d?.buy,player);
return html`<button disabled=${inBuy} onClick=${()=>u(x=>{addPlayerToBuy(player,det,x)})} style=${{fontSize:10.5,padding:'2px 7px',background:inBuy?'#166534':'#15803d',borderColor:'#4ade80',color:'#fff',fontWeight:700,cursor:inBuy?'default':'pointer',display:'inline-flex',alignItems:'center',gap:4}}>${inBuy?html`<${Icon} name="check" sz=${11}/> Em Compras`:'+ Compras Planejadas'}</button>`;
};
return html`<div class=${'modal-bg'+(closing?' is-closing':'')} onClick=${onClose}><div class=${'modal liquid-glass lg-refractive'+(closing?' is-closing':'')} style=${{maxWidth:740}} role="dialog" aria-label="Comparador Cruzado" onClick=${e=>e.stopPropagation()}>
<div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8,gap:8,flexWrap:'wrap'}}><b style=${{fontSize:15,display:'inline-flex',alignItems:'center',gap:7}}><${Icon} name="swapH" sz=${16}/> Comparador Cruzado (Elenco × Mercado Série A)</b>
<div style=${{display:'flex',gap:6,alignItems:'center'}}><div class="seg"><button class=${srcFilter==='all'?'on':''} onClick=${()=>setSrcFilter('all')}>Todos</button><button class=${srcFilter==='squad'?'on':''} onClick=${()=>setSrcFilter('squad')}>Meu Elenco</button><button class=${srcFilter==='market'?'on':''} onClick=${()=>setSrcFilter('market')}>Mercado</button></div><button onClick=${onClose}>×</button></div></div>
${samePlayer&&html`<div style=${{background:'#451a03',border:'1px solid #f59e0b',color:'#fde68a',borderRadius:6,padding:'6px 10px',fontSize:11.5,marginBottom:8,display:'flex',alignItems:'center',gap:6}}><${Icon} name="alert" sz=${13}/> <span>Você selecionou o <b>mesmo atleta</b> nos dois lados da comparação.</span></div>`}
${crossClub&&!samePlayer&&html`<div style=${{background:'#0d1520',border:'1px solid #3b82f688',color:'#dbeafe',borderRadius:6,padding:'6px 10px',fontSize:11.5,marginBottom:8,display:'flex',alignItems:'center',gap:6}}><${Icon} name="info" sz=${13}/> <span><b>Comparação cruzada:</b> <b>Idx Liga</b> e <b>OVR FIFA</b> são comparáveis entre clubes; <b>Idx Pos</b> é relativo ao clube de origem (ou Liga no Mercado / setores N${'<'}2).</span></div>`}
<div style=${{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}><div style=${{background:'rgba(10,12,18,0.78)',padding:9,borderRadius:10,border:'1.5px solid rgba(56,189,248,0.55)',minWidth:0}}><select value=${objA.id} onChange=${e=>setIdA(e.target.value)} style=${{width:'100%',fontWeight:700}}>${renderOptions()}</select><div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:8,flexWrap:'wrap'}}><div style=${{display:'flex',alignItems:'center',gap:8}}><${Face} id=${A.id} name=${A.n} ng=${A.ng} syn=${A.syn} sz=${36}/><div style=${{fontSize:11,opacity:.92}}><b style=${{color:CHART_SEM.seriesA}}>OVR ${detA?.ovr??'—'}</b> · ${A.club||'—'}<br/>${objA.isMarket?'Mercado · Base Liga':`Meu Elenco · ${idxPosSourceLabel(detA?.idxPosSource)}`}
</div></div>${buyBtnFor(A,detA,objA.isMarket)}
</div></div><div style=${{background:'rgba(10,12,18,0.78)',padding:9,borderRadius:10,border:'1.5px solid rgba(251,191,36,0.55)',minWidth:0}}><select value=${objB.id} onChange=${e=>setIdB(e.target.value)} style=${{width:'100%',fontWeight:700}}>${renderOptions()}</select><div style=${{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:8,flexWrap:'wrap'}}><div style=${{display:'flex',alignItems:'center',gap:8}}><${Face} id=${B.id} name=${B.n} ng=${B.ng} syn=${B.syn} sz=${36}/><div style=${{fontSize:11,opacity:.92}}><b style=${{color:CHART_SEM.seriesB}}>OVR ${detB?.ovr??'—'}</b> · ${B.club||'—'}<br/>${objB.isMarket?'Mercado · Base Liga':`Meu Elenco · ${idxPosSourceLabel(detB?.idxPosSource)}`}
</div></div>${buyBtnFor(B,detB,objB.isMarket)}
</div></div></div>${sameRadarType?(()=>{
const pctA=effPctMaps?.[pctScope]?.byPlayerKey?.get(getDetUniqueKey(A,detA))||null;const pctB=effPctMaps?.[pctScope]?.byPlayerKey?.get(getDetUniqueKey(B,detB))||null;return html`<${ChartCard} style=${{marginBottom:12}}
title=${html`<div class="seg" style=${{padding:2}}><button style=${{padding:'4px 9px',fontSize:11}} class=${vizTab==='radar'?'on':''} onClick=${()=>setVizTab('radar')}>Teia Dual</button><button style=${{padding:'4px 9px',fontSize:11}} class=${vizTab==='pizza'?'on':''} onClick=${()=>setVizTab('pizza')}>Percentis A/B</button><button style=${{padding:'4px 9px',fontSize:11}} class=${vizTab==='bipolar'?'on':''} onClick=${()=>setVizTab('bipolar')}>Duelo Bipolar</button></div>`}
exportMeta=${vizTab==='radar'?{title:`Duelo H2H · ${shortN(A.n)} × ${shortN(B.n)}`,sub:`${A.club||''} × ${B.club||''}`,badge:`OVR ${detA?.ovr??'—'} vs ${detB?.ovr??'—'}`}:null}
actions=${html`
${vizTab==='radar'&&html`<div style=${{display:'flex',gap:6,flexWrap:'wrap'}}><button class="btn-sm" style=${{borderColor:showA?CHART_SEM.seriesA:'var(--ln)',color:showA?CHART_SEM.seriesA:'var(--tx3)'}} onClick=${()=>setShowA(v=>!v)}>● ${shortN(A.n)}</button><button class="btn-sm" style=${{borderColor:showB?CHART_SEM.seriesB:'var(--ln)',color:showB?CHART_SEM.seriesB:'var(--tx3)'}} onClick=${()=>setShowB(v=>!v)}>● ${shortN(B.n)}</button><button class="btn-sm" style=${{borderColor:showRef?'rgba(255,230,0,0.6)':'var(--ln)',color:showRef?'rgba(255,230,0,0.9)':'var(--tx3)'}} onClick=${()=>setShowRef(v=>!v)}>┄ Ref 73</button></div>`}
${vizTab==='pizza'&&html`<div class="seg" style=${{padding:2}}><button style=${{padding:'3px 8px',fontSize:10.5}} class=${pctScope==='league'?'on':''} onClick=${()=>setPctScope('league')}>vs. Liga</button><button style=${{padding:'3px 8px',fontSize:10.5}} class=${pctScope==='squad'?'on':''} onClick=${()=>setPctScope('squad')}>vs. Elenco</button></div>`}
`}>
${vizTab==='radar'&&html`<${RadarHexSVG} mode="dual" pillarsA=${detA.hexPillars} pillarsB=${detB.hexPillars} labelA=${shortN(A.n)} labelB=${shortN(B.n)} showA=${showA} showB=${showB} showRef=${showRef} seriesAColor=${CHART_SEM.seriesA} seriesBColor=${CHART_SEM.seriesB} size=${264}/>`}
${vizTab==='pizza'&&html`<div class="modal-charts-grid" style=${{marginTop:4}}><div style=${{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}><b style=${{fontSize:11.5,color:CHART_SEM.seriesA}}>${shortN(A.n)}</b><${PercentilePizzaSVG} det=${detA} pctEntry=${pctA} scope=${pctScope} size=${240}/></div><div style=${{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}><b style=${{fontSize:11.5,color:CHART_SEM.seriesB}}>${shortN(B.n)}</b><${PercentilePizzaSVG} det=${detB} pctEntry=${pctB} scope=${pctScope} size=${240}/></div></div>`}
${vizTab==='bipolar'&&html`<${BipolarSpectrumSVG} mode="duel" det=${detA} detB=${detB} nameA=${shortN(A.n)} nameB=${shortN(B.n)}/>`}
</${ChartCard}>`;
})():html`<div style=${{background:'#451a03',border:'1px solid #f59e0b',color:'#fde68a',borderRadius:6,padding:'10px 12px',fontSize:12,marginBottom:12,textAlign:'center',display:'flex',alignItems:'center',justifyContent:'center',gap:6}}><${Icon} name="alert" sz=${14}/> <span><b>Eixos incompatíveis (GOL × Linha):</b> o radar hexagonal não é sobreposto entre goleiro e jogador de linha para evitar leitura distorcida. Compare as métricas numéricas abaixo.</span></div>`}
<table><thead><tr><th style=${{background:'#14532d'}}>Jogador A</th><th>Métrica</th><th style=${{background:'#1f2937',width:84}}>A − B</th><th style=${{background:'#1e3a8a'}}>Jogador B</th></tr></thead><tbody>${metrics.map((m,i)=>{
const hasA=m.a!==null&&m.a!==undefined&&Number.isFinite(m.a);const hasB=m.b!==null&&m.b!==undefined&&Number.isFinite(m.b);const winA=hasA&&hasB&&(m.lowerBetter?m.a<m.b-1e-4:m.a>m.b+1e-4);const winB=hasA&&hasB&&(m.lowerBetter?m.b<m.a-1e-4:m.b>m.a+1e-4);
const deltaStr=fmtDelta(m.a,m.b,m.deltaFmt,m.isMoney);const deltaCol=hasA&&hasB?(m.a-m.b>0.005?'#4ade80':m.a-m.b<-0.005?'#60a5fa':'#9ca3af'):'#9ca3af';return html`<tr key=${i}><td class="c tnum" style=${{fontWeight:700,background:winA?'#166534':'transparent',color:winA?'#dcfce7':'#fff'}}>${hasA?m.fmt(m.a):'—'}</td>
<td class="c" style=${{fontSize:11.5,opacity:.9}}>${m.l}</td><td class="c tnum" style=${{fontSize:11,fontWeight:700,color:deltaCol}}>${deltaStr}</td><td class="c tnum" style=${{fontWeight:700,background:winB?'#1e3a8a':'transparent',color:winB?'#dbeafe':'#fff'}}>${hasB?m.fmt(m.b):'—'}</td></tr>`;})}
</tbody></table></div></div>`;}
function Dados({d,u,scoresObj,pctMaps}){
const[pg,setPg]=useState(0),[rk,setRk]=useState({}),[p90,setP90]=useState(true),[cmp,setCmp]=useState(false);const act=useMemo(()=>activeImp(d.imp,d.myClub,d.impMode,d.club),[d.imp,d.myClub,d.impMode,d.club]);const marketPool=useMemo(()=>getMarketPool(d.imp,d.myClub,d.impMode,d.club),[d.imp,d.myClub,d.impMode,d.club]);const minReq=p90?scoresObj.thr:0;const elig=useMemo(()=>act.filter(r=>parseMins(r.min)>=minReq),[act,minReq]);const v90=(r,val)=>{const m=parseMins(r.min);return m>0?(val*90)/m:0};const topList=(pool,fn,fmt,minVal=0.0001)=>{
return pool.map(r=>({r,v:fn(r)})).filter(o=>o.v!==null&&!isNaN(o.v)&&o.v>=minVal)
.sort((a,b)=>b.v-a.v||parseMins(b.r.min)-parseMins(a.r.min)).slice(0,5)
.map(o=>({r:o.r,t:fmt(o)}));};const pctList=(pool,nk,dk,minDen=3,flt)=>{
const L=pool.filter(r=>!flt||flt(r)).map(r=>({r,n:dnum(DG(r,DRES[nk]))||0,d:dnum(DG(r,DRES[dk]))||0})).filter(o=>o.d>=minDen);return L.map(o=>({...o,v:o.n/o.d})).sort((a,b)=>b.v-a.v||b.d-a.d).slice(0,5)
.map(o=>({r:o.r,t:Math.round(o.v*100)+'% ('+o.n+'/'+o.d+')'}));};const DSTAT={
idx:{n:'Score Eficiência (0–100)',run:()=>topList(elig,r=>getDet(scoresObj,r)?.idxGeral??null,o=>o.v+' pts · '+(posCat(o.r.pos)?.r||'').toUpperCase(),1)},
art:{n:'Artilheiro',run:()=>topList(elig,r=>{const g=dnum(DG(r,DRES.g));return g===null?null:(p90?v90(r,g):g)},o=>p90?f2(o.v)+'/90':o.v+' gol'+(o.v>1?'s':''))},
npg:{n:'Gols sem Pênalti (npG)',run:()=>topList(elig,r=>{const g=dnum(DG(r,DRES.g)),pm=dnum(DG(r,DRES.pm))||0;return g===null?null:(p90?v90(r,g-pm):(g-pm))},o=>p90?f2(o.v)+'/90':o.v+' npG')},
xg:{n:'Gols Esperados (xG)',run:()=>topList(elig,r=>{const x=dnum(DG(r,DRES.xg));return x===null?null:(p90?v90(r,x):x)},o=>p90?f2(o.v)+'/90':f2(o.v)+' xG')},
effg:{n:'Eficiência Finalização (Gls - xG)',run:()=>topList(elig,r=>{const g=dnum(DG(r,DRES.g)),x=dnum(DG(r,DRES.xg));if(g===null||x===null)return null;const df=g-x;return p90?v90(r,df):df},o=>(o.v>0?'+':'')+f2(o.v)+(p90?'/90':''),-99)},
fin:{n:'Pontaria (% Remates no Alvo)',run:()=>pctList(elig,'remon','rem',5)},
con:{n:'Conversão (Gols / Remates)',run:()=>pctList(elig,'g','rem',5,r=>(dnum(DG(r,DRES.g))||0)>=1)},
pen:{n:'Conversão de Pênaltis',run:()=>pctList(act,'pm','p',1)},
fnt:{n:'Melhor Driblador (Fintas)',run:()=>topList(elig,r=>{const f=dnum(DG(r,DRES.f));return f===null?null:(p90?v90(r,f):f)},o=>p90?f2(o.v)+'/90':o.v+' fintas')},
ass:{n:'Maior Assistente',run:()=>topList(elig,r=>{const a=dnum(DG(r,DRES.a));return a===null?null:(p90?v90(r,a):a)},o=>p90?f2(o.v)+'/90':o.v+' assist.')},
par:{n:'Participações em Gol (G+A)',run:()=>topList(elig,r=>{const g=dnum(DG(r,DRES.g))||0,a=dnum(DG(r,DRES.a))||0;return p90?v90(r,g+a):(g+a)},o=>p90?f2(o.v)+'/90':o.v+' (G+A)')},
effa:{n:'Eficiência Criativa (Ast - xA)',run:()=>topList(elig,r=>{const a=dnum(DG(r,DRES.a)),x=dnum(DG(r,DRES.xa));if(a===null||x===null)return null;const df=a-x;return p90?v90(r,df):df},o=>(o.v>0?'+':'')+f2(o.v)+(p90?'/90':''),-99)},
cri:{n:'Índice Criativo Composto',run:()=>topList(elig,r=>{const a=dnum(DG(r,DRES.a))||0,xa=dnum(DG(r,DRES.xa))||0,ocg=dnum(DG(r,DRES.ocg))||0,pd=dnum(DG(r,DRES.pch))||0;const sc=a*1.5+xa+ocg*1.5+pd;return p90?v90(r,sc):sc},o=>f1(o.v)+(p90?' pts/90':' pts'))},
pch:{n:'Passes Decisivos (PD-JA)',run:()=>topList(elig,r=>{const v=dnum(DG(r,DRES.pch));return v===null?null:(p90?v90(r,v):v)},o=>p90?f2(o.v)+'/90':o.v+' passes')},
ocg:{n:'Grandes Chances Criadas (OCG)',run:()=>topList(elig,r=>{const v=dnum(DG(r,DRES.ocg));return v===null?null:(p90?v90(r,v):v)},o=>p90?f2(o.v)+'/90':o.v+' OCG')},
prog:{n:'Passes Progressivos',run:()=>topList(elig,r=>{const v=dnum(DG(r,DRES.prog));return v===null?null:(p90?v90(r,v):v)},o=>p90?f2(o.v)+'/90':o.v+' prog.')},
crz:{n:'Melhor Cruzamento (%)',run:()=>pctList(elig,'cc','ct',5)},
hdj:{n:'Melhor em Campo (HdJ)',run:()=>topList(act,r=>dnum(DG(r,DRES.h)),o=>o.v+'x HdJ')},
med:{n:'Melhor Classificação Média',run:()=>topList(elig,r=>dnum(r.med),o=>f2(o.v),1)},
tkn:{n:'Desarmes Ganhos',run:()=>topList(elig,r=>{const v=dnum(DG(r,DRES.tk));return v===null?null:(p90?v90(r,v):v)},o=>p90?f2(o.v)+'/90':o.v+' desarmes')},
tkp:{n:'Eficiência no Desarme (%)',run:()=>pctList(elig,'tk','tkt',5)},
rb:{n:'Ações Defensivas (Des + Int)',run:()=>topList(elig,r=>{const tk=dnum(DG(r,DRES.tk))||0,crt=dnum(DG(r,DRES.crt))||0;return p90?v90(r,tk+crt):(tk+crt)},o=>p90?f2(o.v)+'/90':o.v+' ações')},
pr:{n:'Pressões Concluídas',run:()=>topList(elig,r=>{const v=dnum(DG(r,DRES.prc));return v===null?null:(p90?v90(r,v):v)},o=>p90?f2(o.v)+'/90':o.v+' press.')},
prp:{n:'Eficiência na Pressão (%)',run:()=>pctList(elig,'prc','pr',10)},
ard:{n:'Jogo Aéreo Defensivo (%)',run:()=>pctList(elig,'cbg','cba',5,disDef)},
ara:{n:'Jogo Aéreo Ofensivo (%)',run:()=>pctList(elig,'cbg','cba',5,disAtk)},
gk_xgp:{n:'Gols Evitados (xGP)',run:()=>{const gks=act.filter(r=>posCat(r.pos)?.r==='g'&&parseMins(r.min)>0);return topList(gks,r=>{const mins=parseMins(r.min),x=getMetricPer90(r,DRES.xgp,DRES.xgp90,mins);if(x===null)return null;return p90?x:x*(mins/90)},o=>(o.v>0?'+':'')+f2(o.v)+(p90?'/90':' gols'),-99)}},
gk_df:{n:'Percentual de Defesas (% Df)',run:()=>{const gks=act.filter(r=>posCat(r.pos)?.r==='g'&&parseMins(r.min)>0);return topList(gks,r=>dnum(DG(r,DRES.dfpct)),o=>Math.round(o.v)+'% defesas',1)}},
gk_cs:{n:'Clean Sheets (Sem Sofrer Gol)',run:()=>{const gks=act.filter(r=>posCat(r.pos)?.r==='g'&&parseMins(r.min)>0);return topList(gks,r=>{const cs=dnum(DG(r,DRES.jsg)),gms=parseGames(r.gms).tot;if(cs===null)return null;if(p90)return gms>0?(cs/gms)*100:null;return cs},o=>p90?Math.round(o.v)+'% jogos':o.v+' jogos',0)}},
gk_sf:{n:'Gols Sofridos',run:()=>{const gks=act.filter(r=>posCat(r.pos)?.r==='g'&&parseMins(r.min)>0);return topList(gks,r=>{const sf=dnum(DG(r,DRES.sofr));if(sf===null)return null;return p90?v90(r,sf):sf},o=>p90?f2(o.v)+'/90':o.v+' sofridos',0)}}
};const DPG=[
{t:'GERAL & ÍNDICE',k:['idx','art','ass','par','med','hdj','fnt']},
{t:'ATAQUE & xG',k:['art','npg','xg','effg','fin','con','pen']},
{t:'CRIAÇÃO & PASSE',k:['cri','ass','effa','pch','ocg','prog','crz']},
{t:'DEFESA & PRESSÃO',k:['rb','tkn','tkp','pr','prp','ard','ara']},
{t:'GOLEIROS (GR)',k:['gk_xgp','gk_df','gk_cs','gk_sf']}
];const P=DPG[pg];const cell={padding:'4px 6px',borderBottom:'1px solid #2c332c',fontSize:12};return html`<${Sec} d=${d} u=${u} k="dados" fixed=${P.t} nav=${{l:()=>setPg((pg+DPG.length-1)%DPG.length),r:()=>setPg((pg+1)%DPG.length),t:'Mudar categoria estatística'}}><div style=${{display:'flex',gap:6,alignItems:'center',padding:'6px 8px',background:'#0d120d',borderBottom:'1px solid #2c332c'}}><div class="seg" style=${{flex:1}}><button class=${!p90?'on':''} onClick=${()=>setP90(false)}>Totais</button><button class=${p90?'on':''} onClick=${()=>setP90(true)}>Por 90 min (≥${scoresObj.thr}')</button></div>
${(act.length+marketPool.length)>=2&&html`<button onClick=${()=>setCmp(true)} title="Comparar dois atletas (Elenco e/ou Mercado) lado a lado" style=${{fontSize:11,padding:'4px 8px',background:'#1c2a3a',borderColor:'#3b82f6',display:'inline-flex',alignItems:'center',gap:5}}><${Icon} name="swapH" sz=${13}/> Comparar</button>`}
</div>
<table style=${{width:'100%',tableLayout:'fixed',borderCollapse:'collapse',background:'#10140f',color:'#fff'}}><colgroup><col style=${{width:'36%'}}/><col style=${{width:24}}/><col style=${{width:'33%'}}/><col style=${{width:24}}/><col/></colgroup><tbody>${P.k.map(k=>{
const S=DSTAT[k],R=act.length?S.run():'Importe a lista do FM',ok=Array.isArray(R),i=ok&&R.length?Math.min(rk[pg+k]||0,R.length-1):0,it=ok?R[i]:null;const go=dd=>setRk(z=>({...z,[pg+k]:(i+dd+R.length)%R.length}));const ab={background:'#1b2a1b',color:'#fff',border:'1px solid #ffffff44',borderRadius:4,cursor:'pointer',padding:'0 5px',lineHeight:'18px'};
return html`<tr key=${k}><td style=${{...cell,fontWeight:700,lineHeight:'14px'}}>${S.n}</td>${ok&&R.length?html`<td style=${{...cell,padding:'3px 2px'}}><button style=${ab} onClick=${()=>go(-1)}>‹</button></td><td style=${{...cell,overflow:'hidden',whiteSpace:'nowrap'}}><div style=${{display:'flex',alignItems:'center',gap:6,minWidth:0}}><span style=${{display:'block',width:24,height:24,flex:'none'}}><${Face} id=${it.r.id} name=${it.r.n} ng=${it.r.ng} syn=${it.r.syn} sz=${24}/></span><span style=${{overflow:'hidden',textOverflow:'ellipsis',minWidth:0}}>${i+1}. ${it.r.n.length>16&&it.r.n.includes(' ')?it.r.n[0]+'. '+it.r.n.split(' ').slice(1).join(' '):it.r.n}</span></div></td><td style=${{...cell,padding:'3px 2px'}}><button style=${ab} onClick=${()=>go(1)}>›</button></td><td class="tnum" style=${{...cell,color:'#ffe600',fontWeight:700,textAlign:'left',lineHeight:'14px'}}>${it.t}</td>`:html`<td colSpan="4" style=${{...cell,opacity:.65,fontSize:11}}>${ok?'Sem dados suficientes':R}</td>`}</tr>`;
})}</tbody></table><${CompareModal} open=${cmp} d=${d} u=${u} act=${act} marketPool=${marketPool} scoresObj=${scoresObj} pctMaps=${pctMaps} onClose=${()=>setCmp(false)}/></${Sec}>`;}
