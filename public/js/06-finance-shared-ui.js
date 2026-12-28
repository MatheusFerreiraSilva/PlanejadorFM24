function Money({v,on,cur,cls}){
const[f,setF]=useState(false);const shown=f||v===''||v==null?(v??''):(isNum(v)?cur+' '+Math.round(num(v)).toLocaleString('pt-BR'):v);return html`<input class=${cls||''} value=${shown} onFocus=${()=>setF(true)} onBlur=${()=>setF(false)} onChange=${e=>on(e.target.value)}/>`;
}
function Sec({d,u,k,children,cls,fixed,nav,extra}){
const nb=(side,t,ti)=>html`<button title=${ti} onClick=${nav&&(side==='left'?(nav.l||nav.go):(nav.r||nav.go))} style=${{position:'absolute',top:'50%',transform:'translateY(-50%)',[side]:8,width:24,height:24,borderRadius:'50%',border:'1px solid #ffffff33',background:'rgba(8,9,12,0.72)',color:'#fff',fontSize:14,fontWeight:700,lineHeight:1,cursor:'pointer',padding:0}}>${t}</button>`;
return html`<div class="sec"><h3 style=${{position:'relative'}}>${nav&&nb('left','‹',nav.t)}${nav&&nb('right','›',nav.t)}${fixed?html`<input value=${fixed} readOnly tabIndex=${-1} style=${{pointerEvents:'none',cursor:'default'}}/>`:html`<input value=${d.titles[k]} onChange=${e=>u(x=>{x.titles[k]=e.target.value})}/>`}${extra}</h3><div class="b ${cls||''}">${children}</div></div>`;
}
function Acts({i,list,u,clr}){
const mv=dd=>u(x=>{const a=list(x),j=i+dd;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]});
return html`<td class="act"><button onClick=${()=>mv(-1)} title="Mover para cima">↑</button><button onClick=${()=>mv(1)} title="Mover para baixo">↓</button>${clr?html`<button title=${clr.empty?'Excluir esta linha':'Limpar a posição'} onClick=${()=>clr.empty?u(x=>{list(x).splice(i,1)}):clr.run()}>${clr.empty?'×':html`<${Icon} name="broom" sz=${11}/>`}</button>`:html`<button title="Excluir linha" onClick=${()=>u(x=>{list(x).splice(i,1)})}>×</button>`}</td>`;
}
function Slot({s,row,d,u,list,ri,si,k}){
const {sel,setSel}=React.useContext(SwCtx),me=!!sel&&sel.k===k&&sel.ri===ri&&sel.si===si,t=s.t||ptype(row.pos),c=cc(d,t);const clr1=()=>u(x=>{const S=x[k][ri].s[si];S.n='';S.f=false;S.t=null;S.id='';if(si===0)S.r=''});const place=j=>{u(x=>{const p=x.imp?.[j],S=x[k][ri].s[si];if(p){S.n=p.n;S.f=computeIsFor(p,x.homeNat);S.t=null;S.id=p.id||''}});setSel(null)};
const sw=()=>{if(sel&&sel.imp!=null)return place(sel.imp);if(!sel)return setSel({k,ri,si});if(me)return setSel(null);u(x=>{const A=x[sel.k]?.[sel.ri]?.s[sel.si],B=x[k][ri].s[si];if(A&&B)for(const f of ['n','f','t','id']){const v=A[f];A[f]=B[f];B[f]=v}});setSel(null)};const set=(k2,v)=>u(x=>{list(x)[ri].s[si][k2]=v});
return html`<td class="sl" onDragOver=${e=>e.preventDefault()} onDrop=${e=>{const tx=e.dataTransfer.getData('text/plain');if(tx.startsWith('imp:')){e.preventDefault();place(+tx.slice(4))}}} style=${{background:`linear-gradient(${c},${c}aa)`,boxShadow:me?'inset 0 0 0 3px #fff':'none'}}><div class="in"><input list="imp-names" value=${s.n} placeholder=${k==='fut'&&si===0?'Nome (ou #ID)':''} onChange=${e=>{
const val=e.target.value,pk=parsePickedName(val);u(x=>{
const S=list(x)[ri].s[si];S.n=pk.n;const idx=findIdx(x,pk.n,pk.id);if(idx>=0){const p=x.imp[idx];S.id=p.id||'';if(computeIsFor(p,x.homeNat))S.f=true}
else if(pk.id)S.id=pk.id;else S.id='';});}} style=${{fontWeight:700}}/>${s.n&&html`<button class="cl" title="Limpar jogador" onClick=${clr1}><${Icon} name="broom" sz=${11}/></button>`}
<button class=${'sw'+(me?' on':'')} title=${sel?(sel.imp!=null?'Colocar jogador aqui':me?'Cancelar troca':'Trocar posição'):'Trocar jogador de lugar'} onClick=${sw}><${Icon} name="swap" sz=${11}/></button><button class="dot" title="Trocar cor do jogador" onClick=${()=>{const ks=d.cats.map(x=>x.k);set('t',ks[(ks.indexOf(t)+1)%ks.length])}}>●</button><input type="checkbox" class="fk" title="Estrangeiro" checked=${s.f} onChange=${e=>set('f',e.target.checked)}/></div></td>`;}
const ESC_MAP=[
{re:/^(GR|GOL)$/i,pos:'Goleiro',idx:0},
{re:/^(DD|LD|DAD)$/i,pos:'Lateral',idx:3},
{re:/^(DCD|ZCD|ZD)$/i,pos:'Zagueiro',idx:1},
{re:/^(DCE|ZCE|ZE)$/i,pos:'Zagueiro',idx:2},
{re:/^(DE|LE|DAE)$/i,pos:'Lateral',idx:4},
{re:/^(MD|VOL|MDC)$/i,pos:'Volante',idx:5},
{re:/^(MCD|MC|M\s*\(D\))$/i,pos:'Meia central',idx:6},
{re:/^(MCE|M\s*\(E\))$/i,pos:'Meia central',idx:7},
{re:/^(MOC|MAD|MOD|MEI|MAE|MOE)$/i,pos:'Meia armador',idx:8},
{re:/^(PLCD|PL|ATA|ATAD)$/i,pos:'Atacante',idx:9},
{re:/^(PLCE|ATAE)$/i,pos:'Atacante',idx:10}
];function Squad({d,u,k,heads,rate}){
const list=x=>x[k];const autoFill=()=>{
const act=activeImp(d.imp,d.myClub,d.impMode,d.club);const picked=act.filter(r=>r.esc&&r.esc!=='-'&&!/^S\d+$/i.test(r.esc));if(!picked.length)return alert('Nenhum titular encontrado na coluna "Posição Escolhida" da lista importada.');u(x=>{
while(x.form.length<11)x.form.push(row('Atacante'));const usedIdx=new Set();picked.forEach(p=>{
const m=ESC_MAP.find(e=>e.re.test(p.esc.trim()));let slotIdx=m?m.idx:-1;if(slotIdx<0||usedIdx.has(slotIdx)){
slotIdx=[0,1,2,3,4,5,6,7,8,9,10].find(i=>!usedIdx.has(i));}
if(slotIdx!=null&&slotIdx>=0){
usedIdx.add(slotIdx);if(m)x.form[slotIdx].pos=m.pos;x.form[slotIdx].s[0]={n:p.n,r:'',t:null,f:computeIsFor(p,x.homeNat),id:p.id||''};}
});const subs=act.filter(r=>/^S\d+$/i.test(String(r.esc||'').trim())).sort((a,b)=>(+a.esc.slice(1))-(+b.esc.slice(1)));subs.forEach((p,idx)=>{
const cat=ptype(p.pos);let rIdx=x.form.findIndex((r,ri)=>ptype(r.pos)===cat&&!r.s[1].n);if(rIdx<0)rIdx=idx<x.form.length&&!x.form[idx].s[1].n?idx:-1;if(rIdx>=0)x.form[rIdx].s[1]={n:p.n,r:'',t:null,f:computeIsFor(p,x.homeNat),id:p.id||''};
});});};
const extraBtn=rate&&html`<button onClick=${autoFill} title="Preenche os 11 titulares e reservas automaticamente usando a coluna 'Posição Escolhida' do FM 2024" style=${{position:'absolute',right:8,top:'50%',transform:'translateY(-50%)',fontSize:11,padding:'3px 9px',background:'#1d6fe0',borderColor:'#60a5fa',color:'#fff',fontWeight:700,display:'inline-flex',alignItems:'center',gap:4}}><${Icon} name="spark" sz=${12}/> Auto-XI (FM)</button>`;
return html`<${Sec} d=${d} u=${u} k=${k} extra=${extraBtn}><table><thead><tr><th>Posição</th><th></th>${rate?html`<th></th>`:null}${heads.map((h,i)=>html`${i===1&&rate?html`<th><input class="c" value=${d.nh||'Nota Média'} onChange=${e=>u(x=>{x.nh=e.target.value})}/></th>`:null}<th><input class="c" value=${h} onChange=${e=>u(x=>{x[k==='form'?'heads':'fheads'][i]=e.target.value})}/></th>`)}<th></th></tr></thead><tbody>${d[k].map((r,ri)=>{
const p0=findPlayer(d,r.s[0].n,r.s[0].id);
return html`<tr key=${ri}><td class="pos" style=${{background:cc(d,ptype(r.pos))}}><input value=${r.pos} style=${{color:'#000'}} onChange=${e=>u(x=>{x[k][ri].pos=e.target.value})}/></td><td class="c" style=${{background:cc(d,ptype(r.pos))}}><input class="c" style=${{color:'#000',fontSize:15,width:36}} value=${r.e??emo(r.pos)} onChange=${e=>u(x=>{x[k][ri].e=e.target.value})}/></td>${rate&&html`<td class="fc" style=${{background:cc(d,ptype(r.pos))}}><${Face} id=${p0?.id} name=${r.s[0].n} ng=${p0?.ng} syn=${p0?.syn}/></td>`}
${r.s.map((s,si)=>html`<${Slot} key=${si} s=${s} row=${r} d=${d} u=${u} list=${list} ri=${ri} si=${si} k=${k}/>${si===0&&rate?html`<${Nota} v=${notaOf(d,r.s[0])}/>`:null}`)}
<${Acts} i=${ri} list=${list} u=${u} clr=${{empty:r.s.every(S=>!S.n.trim()),run:()=>u(x=>{x[k][ri].s.forEach((S,j)=>{S.n='';S.f=false;S.t=null;S.id='';if(j===0)S.r=''})})}}/></tr>`;})}
${rate&&html`<tr><td colspan="4" class="c" style=${{background:'#1c2a3a'}}><input class="c" value=${d.avgL||'Média dos titulares'} onChange=${e=>u(x=>{x.avgL=e.target.value})}/></td><td class="c tnum" style=${{background:'#ffe600',color:'#000',fontWeight:800,fontStyle:'italic'}}>${f2(avg(d))}</td><td colspan="3" style=${{background:'#1c2a3a'}}></td></tr>`}
</tbody></table><button class="add" onClick=${()=>u(x=>{x[k].push(row('Atacante'))})}>+ jogador / linha</button><div class="pad" style=${{display:'flex',gap:6,flexWrap:'wrap',alignItems:'center'}}>${d.cats.map(x=>html`<span key=${x.k} style=${{background:x.c,color:'#000',padding:'2px 8px',borderRadius:8,fontSize:11,fontWeight:700}}>${x.n}</span>`)}${!rate&&html`<span style=${{opacity:.75,fontSize:11,marginLeft:'auto'}}>Dica: digite "Nome #ID" (ex: Endrick #2000123456) para puxar o rosto no campinho.</span>`}</div></${Sec}>`;
}
function Tbl({d,u,k,cols,dlId}){
const cur=d.cur;const onNameChange=(i,val)=>{
const pk=parsePickedName(val);u(x=>{
x[k][i].n=pk.n;const idx=findIdx(x,pk.n,pk.id);if(idx>=0){
const p=x.imp[idx];x[k][i].id=p.id||'';if(!x[k][i].s&&p.sal)x[k][i].s=parseSal(p.sal);if(k==='sell'&&!x[k][i].v&&p.valMid)x[k][i].v=p.valMid;if(k==='buy'&&!x[k][i].c&&p.valMid)x[k][i].c=p.valMid;}else{
x[k][i].id=pk.id||'';}
});};return html`<table><thead><tr>${cols.map(c=>html`<th>${c[1]}</th>`)}<th></th></tr></thead><tbody>${d[k].map((r,i)=>{
const impP=(k==='sell'||k==='buy')?findPlayer(d,r.n,r.id):null;const valKey=k==='sell'?'v':'c';
return html`<tr key=${i}>${cols.map(c=>html`<td class=${c[2]}>${c[3]?html`<div style=${{display:'flex',alignItems:'center'}}><${Money} v=${r[c[0]]} cur=${cur} on=${v=>u(x=>{x[k][i][c[0]]=v})}/>${(k==='sell'||k==='buy')&&c[0]===valKey&&impP&&impP.valMax>0&&html`<div style=${{display:'flex',gap:2,paddingRight:3,flex:'none'}}><button class="vbtn" title="Valor Mínimo Estimado" onClick=${()=>u(x=>{x[k][i][valKey]=impP.valMin})}>Mín</button><button class="vbtn" title="Valor Médio Estimado" onClick=${()=>u(x=>{x[k][i][valKey]=impP.valMid})}>Méd</button><button class="vbtn" title="Valor Máximo Estimado" onClick=${()=>u(x=>{x[k][i][valKey]=impP.valMax})}>Máx</button></div>`}</div>`:html`<div><input list=${c[0]==='n'&&dlId?dlId:''} value=${r[c[0]]} onChange=${e=>c[0]==='n'?onNameChange(i,e.target.value):u(x=>{x[k][i][c[0]]=e.target.value})}/>${k==='buy'&&c[0]==='n'&&(r.clubOrigin||r.pos||r.mktValRef)&&html`<div style=${{fontSize:10,color:'#4b5563',padding:'1px 4px',display:'flex',flexWrap:'wrap',gap:4}}>${r.clubOrigin&&html`<span>${r.clubOrigin}</span>`}${r.pos&&html`<span>· ${r.pos}</span>`}${r.est&&html`<span style=${{color:'#1d4ed8',fontWeight:700}}>EST</span>`}${r.mktValRef&&html`<span>· Ref: ${r.mktValRef}</span>`}</div>`}</div>`}</td>`)}
<${Acts} i=${i} list=${x=>x[k]} u=${u}/></tr>`;})}</tbody></table><button class="add" onClick=${()=>u(x=>{if(k==='buy')x[k].push({n:'',id:'',s:'',c:''});else x[k].push(Object.fromEntries(Object.keys(x[k][0]||{n:1,id:1}).map(q=>[q,''])))})}>+ linha</button>`;}
function Escudo({d,u}){
const[st,setSt]=useState('load'),id=String(d.cid??'').replace(/\D/g,'');const customData=d.clubTheme?.customCrestDataUrl||'';const url=customData||d.ccust||(id?`https://sortitoutsi.b-cdn.net/uploads/team/club_${id}.png`:'');
useEffect(()=>{setSt(url?'load':'empty')},[url]);const setCustom=()=>{const v=prompt('Cole a URL de um escudo PNG/JPG (ou deixe vazio para usar o Club ID do Sortitoutsi):',d.ccust||'');if(v!==null)u(x=>{x.ccust=v.trim();if(v.trim()&&x.clubTheme)x.clubTheme.customCrestDataUrl=''})};return html`<div class="sec"><h3><input value=${d.titles.escudo??'Escudo do clube'} onChange=${e=>u(x=>{x.titles.escudo=e.target.value})}/></h3>
<div class="crest"><div class="cid"><span>Club ID:</span><input inputMode="numeric" title="ID do clube" value=${d.cid??''} onChange=${e=>{const nextId=e.target.value.replace(/\D/g,'');u(x=>{x.cid=nextId;x.ccust='';const pr=findClubPreset(nextId,x.club,x.myClub);if(pr&&x.clubTheme&&x.clubTheme.origin!=='manual'){x.clubTheme={...x.clubTheme,c1:pr.c1,c2:pr.c2,c3:pr.c3,origin:'preset'}}})}}/></div>
<div class="cbox" onClick=${setCustom} title="Clique para definir uma URL personalizada (útil para times de patch)">${url&&st!=='err'&&html`<img key=${url} src=${url} alt="Escudo" referrerPolicy="no-referrer" onLoad=${()=>setSt('ok')} onError=${()=>setSt('err')} style=${{opacity:st==='ok'?1:0}}/>`}
${st!=='ok'&&html`<div class="cmsg">${!url?'Digite o Club ID (ou clique para colar URL)':st==='err'?'Escudo indisponível. Confira o ID ou clique para colar URL.':'Carregando…'}</div>`}</div></div></div>`;
}
const clampPct=v=>{const n=Number(v);return Number.isFinite(n)?Math.min(100,Math.max(0,n)):0};const fmtMoney=(val,cur='€',dec=0)=>{
if(val===null||val===undefined||val==='')return'—';let v=Number(val);if(!Number.isFinite(v))return'—';if(Math.abs(v)<0.005)v=0;const sg=v<0?'-':'';const pre=cur?cur+' ':'';return sg+pre+Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec});
};const fmtMoneyCompact=(val,cur='€')=>{
if(val===null||val===undefined||val==='')return'—';let v=Number(val);if(!Number.isFinite(v))return'—';if(Math.abs(v)<0.005)v=0;const sg=v<0?'-':'';const pre=cur?cur+' ':'';const n=Math.abs(v);if(n>=1e6)return sg+pre+(n/1e6).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'M';if(n>=1e3)return sg+pre+(n/1e3).toLocaleString('pt-BR',{minimumFractionDigits:n>=1e5?0:1,maximumFractionDigits:1})+'k';return sg+pre+Math.round(n).toLocaleString('pt-BR');};const $$=fmtMoneyCompact;const getDet=(scoresObj,r)=>{
if(!scoresObj||!r)return null;if(r.id&&scoresObj.byId&&scoresObj.byId.has(String(r.id)))return scoresObj.byId.get(String(r.id));return scoresObj.details?.get(r)||null;};const isInBuy=(buyList,p)=>{
if(!p||!Array.isArray(buyList))return false;const pid=String(p.id||'').trim().toLowerCase();return buyList.some(b=>{
if(!b||(!String(b.n||'').trim()&&!String(b.id||'').trim()))return false;const bid=String(b.id||'').trim().toLowerCase();if(pid&&bid)return pid===bid;if(pid||bid)return false;return !!nz(p.n)&&nz(b.n)===nz(p.n)&&(!b.clubOrigin||!p.club||nz(b.clubOrigin)===nz(p.club));
});};const buildBuyRowFromPlayer=(p,det,d)=>{
if(!p)return null;const salNum=parseSal(p.sal);return{
n:p.n||'',
id:String(p.id||''),
s:salNum>0?salNum:'',
c:'',
pos:p.pos||'',
clubOrigin:p.club||'',
age:p.age||'',
nat:p.nat||'',
est:computeIsFor(p,d?.homeNat),
mktValRef:p.valStr||'',
note:det?`OVR ${det.ovr??'—'} · Liga ${det.idxLiga??'—'} · Ger ${det.idxGeral??'—'}`:''
};};const addPlayerToBuy=(p,det,x)=>{
if(!p||!x)return false;x.buy=Array.isArray(x.buy)?x.buy:[];if(isInBuy(x.buy,p))return false;const rowObj=buildBuyRowFromPlayer(p,det,x);if(!rowObj)return false;const empty=x.buy.findIndex(r=>!String(r?.n||'').trim()&&!String(r?.id||'').trim());if(empty>=0)x.buy[empty]=rowObj;else x.buy.push(rowObj);return true;};const idxPosSourceLabel=src=>{
if(src==='club')return'Clube';if(src==='league-fallback-n1')return'Setor reduzido';if(src==='market-league')return'Mercado';return'Sem dados';};
const computeBudgetSummary=(d,scoresObj)=>{
 const cur=d.cur||'€',mult=d.salMult||12;
 const act=getSquadPool(d.imp,d.myClub,d.impMode,d.club);
 const salBase=d.salBase==='form'?'form':'imp';
 const salRows=salBase==='form'?[...new Set((d.form||[]).map(r=>findIdx(d,r.s[0].n,r.s[0].id)).filter(i=>i>=0))].map(i=>d.imp[i]):act;
 const salList=salRows.map(r=>({r,n:r.n,pos:r.pos,v:parseSal(r.sal)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
 const payrollAct=salList.reduce((a,b)=>a+b.v,0);
 const payrollCap=Math.max(0,num(d.vS));
 const pctCap=payrollCap>0&&Number.isFinite(payrollAct)?(payrollAct/payrollCap)*100:null;

 const sellArr=d.sell||[],loanArr=d.loan||[],buyArr=d.buy||[];
 const simSells=sellArr.filter(r=>r&&String(r.n||'').trim()&&r.sim!==false);
 const simLoansAll=loanArr.filter(r=>r&&String(r.n||'').trim()&&r.sim!==false);
 const conflictLoanIdx=new Set();
 const conflictKeys=new Set();
 const simLoans=[];
 loanArr.forEach((r,idx)=>{
  if(!r||!String(r.n||'').trim()||r.sim===false)return;
  if(simSells.some(s=>samePlayerRef(s,r))){
   conflictLoanIdx.add(idx);
   const k=String(r.id||'').trim().toLowerCase()||nz(r.n);
   if(k)conflictKeys.add(k);
  }else{
   simLoans.push(r);
  }
 });

 const sellSalSave=simSells.reduce((a,r)=>a+Math.max(0,num(r.s)),0);
 const loanSalSave=simLoans.reduce((a,r)=>a+Math.max(0,num(r.s))*(clampPct(r.pctSal??100)/100),0);
 const totEcoPeriod=sellSalSave+loanSalSave;
 const totEcoAnnual=totEcoPeriod*mult;

 const pctRet=clampPct(d.pct??0);
 const sellFeeRaw=simSells.reduce((a,r)=>a+Math.max(0,num(r.v)),0);
 const verbaVendasRetida=sellFeeRaw*(pctRet/100);
 const loanFeeTotal=simLoans.reduce((a,r)=>a+Math.max(0,num(r.u)),0);

 const activeBuys=buyArr.filter(r=>r&&(String(r.n||'').trim()||num(r.c)>0||num(r.s)>0));
 const buySalCost=activeBuys.reduce((a,r)=>a+Math.max(0,num(r.s)),0);
 const buyFeeTotal=activeBuys.reduce((a,r)=>a+Math.max(0,num(r.c)),0);

 const verbaTransfAtual=num(d.vT);
 const folhaProjetada=payrollAct-totEcoPeriod+buySalCost;
 const saldoFolha=payrollCap>0?(payrollCap-folhaProjetada):null;
 const caixaTransferenciasProjetado=verbaTransfAtual+verbaVendasRetida+loanFeeTotal-buyFeeTotal;
 const netTransfDelta=verbaVendasRetida+loanFeeTotal-buyFeeTotal;

 const seenForKey=new Set();
 let vagasEstLiberadas=0;
 [...simSells,...simLoans].forEach(r=>{
  const k=String(r.id||'').trim().toLowerCase()||nz(r.n);
  if(!k||seenForKey.has(k))return;
  seenForKey.add(k);
  const p=findPlayer(d,r.n,r.id);
  if(p&&computeIsFor(p,d.homeNat))vagasEstLiberadas++;
 });

 return{
  cur,mult,act,salBase,salList,
  payrollAct,payrollCap,pctCap,
  simSells,simLoans,simLoansAll,conflictLoanIdx,conflictKeys,
  sellSalSave,loanSalSave,totEcoPeriod,totEcoAnnual,
  pctRet,sellFeeRaw,verbaVendasRetida,loanFeeTotal,
  activeBuys,buySalCost,buyFeeTotal,
  verbaTransfAtual,folhaProjetada,saldoFolha,
  caixaTransferenciasProjetado,netTransfDelta,
  vagasEstLiberadas
 };
};

