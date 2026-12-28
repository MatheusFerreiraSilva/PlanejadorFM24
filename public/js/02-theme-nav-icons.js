const DEFAULT_CLUB_THEME={
c1:'#3b4254',c2:'#64748b',c3:'#ffffff',
intensity:'balanced',origin:'fallback',
customCrestDataUrl:'',autoCollapseTactics:true
};const CLUB_COLOR_PRESETS={
'323':{c1:'#870A28',c2:'#00613C',c3:'#FFFFFF',label:'Fluminense FC'}
};const CLUB_ALIAS_PRESETS=[
{keys:['fluminense','fluminense fc','fluminense football club','flu'],id:'323'}
];const isValidHex=s=>/^#[0-9a-fA-F]{6}$/.test(String(s||'').trim());const normalizeHex=(s,fb='#3b4254')=>{
const t=String(s||'').trim();if(/^#[0-9a-fA-F]{6}$/.test(t))return t.toUpperCase();if(/^[0-9a-fA-F]{6}$/.test(t))return('#'+t).toUpperCase();if(/^#[0-9a-fA-F]{3}$/.test(t))return('#'+t[1]+t[1]+t[2]+t[2]+t[3]+t[3]).toUpperCase();return fb.toUpperCase();};const hexToRgb=hex=>{
const h=normalizeHex(hex,'#000000').slice(1);return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)};};const rgbToHex=(r,g,b)=>{
const cl=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');return('#'+cl(r)+cl(g)+cl(b)).toUpperCase();};const rgbaStr=(hex,a)=>{const{r,g,b}=hexToRgb(hex);return`rgba(${r},${g},${b},${Number(a).toFixed(3)})`};const mixHex=(hexA,hexB,t=0.5)=>{
const a=hexToRgb(hexA),b=hexToRgb(hexB),k=Math.max(0,Math.min(1,t));return rgbToHex(a.r+(b.r-a.r)*k,a.g+(b.g-a.g)*k,a.b+(b.b-a.b)*k);};const rgbToHsl=(r,g,b)=>{
const rn=r/255,gn=g/255,bn=b/255,mx=Math.max(rn,gn,bn),mn=Math.min(rn,gn,bn),d=mx-mn;let h=0,s=0;const l=(mx+mn)/2;if(d>0){
s=l>0.5?d/(2-mx-mn):d/(mx+mn);if(mx===rn)h=((gn-bn)/d+(gn<bn?6:0))/6;else if(mx===gn)h=((bn-rn)/d+2)/6;else h=((rn-gn)/d+4)/6;}
return{h:h*360,s,l};};const hslToRgb=(h,s,l)=>{
const hn=((h%360)+360)%360/360;if(s===0){const v=Math.round(l*255);return{r:v,g:v,b:v}}
const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;const hue=t=>{let x=t;if(x<0)x+=1;if(x>1)x-=1;if(x<1/6)return p+(q-p)*6*x;if(x<1/2)return q;if(x<2/3)return p+(q-p)*(2/3-x)*6;return p};return{r:Math.round(hue(hn+1/3)*255),g:Math.round(hue(hn)*255),b:Math.round(hue(hn-1/3)*255)};
};const relLuminance=hex=>{
const{r,g,b}=hexToRgb(hex);const lin=v=>{const s=v/255;return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4)};return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);};const contrastRatio=(h1,h2)=>{
const l1=relLuminance(h1),l2=relLuminance(h2);return(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);};const ensureContrast=(fgHex,bgHex,minRatio=4.5)=>{
let fg=normalizeHex(fgHex,'#FFFFFF');if(contrastRatio(fg,bgHex)>=minRatio)return fg;const bgLum=relLuminance(bgHex);const target=bgLum<0.35?'#FFFFFF':'#0B0D12';for(let i=1;i<=20;i++){
const cand=mixHex(fg,target,i/20);if(contrastRatio(cand,bgHex)>=minRatio)return cand;}
return target;};const pickOnColor=bgHex=>{
const cW=contrastRatio(bgHex,'#FFFFFF'),cD=contrastRatio(bgHex,'#0B0D12');return cW>=cD?'#FFFFFF':'#0B0D12';};const findClubPreset=(cid='',clubName='',myClub='')=>{
const idClean=String(cid||'').replace(/\D/g,'');if(idClean&&CLUB_COLOR_PRESETS[idClean])return{...CLUB_COLOR_PRESETS[idClean],id:idClean};const names=[myClub,clubName].map(x=>nz(x)).filter(Boolean);for(const nm of names){
const hit=CLUB_ALIAS_PRESETS.find(a=>a.keys.some(k=>nm===k||nm.startsWith(k+' ')));if(hit)return{...CLUB_COLOR_PRESETS[hit.id],id:hit.id};}
return null;};const clubThemeOriginLabel=origin=>origin==='preset'?'Preset Oficial':origin==='auto'?'Auto (Escudo)':origin==='manual'?'Manual':'Fallback Neutro';const deriveClubTokens=rawTheme=>{
const t={...DEFAULT_CLUB_THEME,...(rawTheme||{})};const c1Raw=normalizeHex(t.c1,'#3B4254');const c2Raw=normalizeHex(t.c2,'#64748B');const c3Raw=normalizeHex(t.c3,'#FFFFFF');const intensity=t.intensity==='subtle'?'subtle':t.intensity==='intense'?'intense':'balanced';const mult=intensity==='subtle'?{bg1:0.12,bg2:0.08,glow:0.15,rim:0.18,soft:0.12}
:intensity==='intense'?{bg1:0.30,bg2:0.20,glow:0.34,rim:0.38,soft:0.26}
:{bg1:0.20,bg2:0.14,glow:0.24,rim:0.28,soft:0.18};const l1=relLuminance(c1Raw),l2=relLuminance(c2Raw);const hsl1=rgbToHsl(hexToRgb(c1Raw).r,hexToRgb(c1Raw).g,hexToRgb(c1Raw).b);let c1Surface=c1Raw;if(l1>0.68){
const dRgb=hslToRgb(hsl1.h,Math.min(0.65,hsl1.s*0.85),0.32);c1Surface=rgbToHex(dRgb.r,dRgb.g,dRgb.b);}
let c1Ambient=c1Surface;if(l1<0.06)c1Ambient=mixHex(c1Raw,'#64748B',0.48);const c2Ambient=l2<0.06?mixHex(c2Raw,'#64748B',0.45):l2>0.72?mixHex(c2Raw,'#94A3B8',0.42):c2Raw;const club3Ink=ensureContrast(c3Raw,'#111319',4.5);const onClub1=pickOnColor(c1Raw);const onClub2=pickOnColor(c2Raw);const onClubAccent=l1>0.55?'#0B0D12':'#FFFFFF';return{
'--club-1':c1Raw,'--club-2':c2Raw,'--club-3':c3Raw,
'--club-1-soft':rgbaStr(c1Ambient,mult.soft),
'--club-2-soft':rgbaStr(c2Ambient,mult.soft*0.85),
'--club-1-glow':rgbaStr(c1Ambient,mult.glow),
'--club-2-rim':rgbaStr(c2Ambient,mult.rim),
'--club-bg-1':rgbaStr(c1Ambient,mult.bg1),
'--club-bg-2':rgbaStr(c2Ambient,mult.bg2),
'--club-3-ink':club3Ink,
'--on-club-1':onClub1,
'--on-club-2':onClub2,
'--on-club-accent':onClubAccent,
'--bg':'#08090c',
'--p':club3Ink,
'--hd':mixHex('#161922',c1Ambient,0.34),
'--accent':club3Ink,
_meta:{l1,l2,c1LightGuard:l1>0.68,c1DarkGuard:l1<0.06,contrast3:Number(contrastRatio(club3Ink,'#111319').toFixed(2)),contrastOn1:Number(contrastRatio(onClub1,c1Raw).toFixed(2)),contrastOn2:Number(contrastRatio(onClub2,c2Raw).toFixed(2))}
};};const applyClubTokens=tokens=>{
if(typeof document==='undefined'||!tokens)return;const root=document.documentElement.style;Object.keys(tokens).forEach(k=>{if(k.startsWith('--'))root.setProperty(k,tokens[k])});};const extractPaletteFromPixels=rgba=>{
const pts=[];for(let i=0;i<rgba.length;i+=4){
const r=rgba[i],g=rgba[i+1],b=rgba[i+2],a=rgba[i+3];if(a<180)continue;const maxC=Math.max(r,g,b)/255;if(maxC<0.08)continue; // filter near-black
const{s,l}=rgbToHsl(r,g,b);let w=1+0.55*s;if(l>0.90&&s<0.14)w*=0.15; // attenuate pure white dominance
else if(l<0.14)w*=0.45;pts.push({r,g,b,s,l,w});}
if(pts.length<6)return null;const sorted=[...pts].sort((a,b)=>(a.r*0.299+a.g*0.587+a.b*0.114)-(b.r*0.299+b.g*0.587+b.b*0.114)||a.r-b.r);const K=6,cents=[];for(let k=0;k<K;k++){
const idx=Math.min(sorted.length-1,Math.floor(((k+0.5)/K)*sorted.length));cents.push({r:sorted[idx].r,g:sorted[idx].g,b:sorted[idx].b,w:0});}
for(let it=0;it<8;it++){
const acc=Array.from({length:K},()=>({r:0,g:0,b:0,w:0}));for(let i=0;i<pts.length;i++){
const p=pts[i];let best=0,bestD=1e18;for(let k=0;k<K;k++){
const dr=p.r-cents[k].r,dg=p.g-cents[k].g,db=p.b-cents[k].b;const dist=dr*dr+dg*dg+db*db;if(dist<bestD){bestD=dist;best=k}
}
acc[best].r+=p.r*p.w;acc[best].g+=p.g*p.w;acc[best].b+=p.b*p.w;acc[best].w+=p.w;}
for(let k=0;k<K;k++){
if(acc[k].w>0){cents[k]={r:acc[k].r/acc[k].w,g:acc[k].g/acc[k].w,b:acc[k].b/acc[k].w,w:acc[k].w}}
else cents[k].w=0;}
}
const valid=cents.filter(c=>c.w>0).map(c=>{
const hex=rgbToHex(c.r,c.g,c.b),{h,s,l}=rgbToHsl(c.r,c.g,c.b);return{...c,hex,h,s,l};}).sort((a,b)=>b.w-a.w);if(!valid.length)return null;const distRgb=(a,b)=>Math.hypot(a.r-b.r,a.g-b.g,a.b-b.b);const hueDiff=(a,b)=>{const d=Math.abs(a.h-b.h);return Math.min(d,360-d)};const c1=valid.find(c=>!(c.l>0.92&&c.s<0.12))||valid[0];const c2=valid.find(c=>c!==c1&&!(c.l>0.92&&c.s<0.12)&&(distRgb(c,c1)>=55||hueDiff(c,c1)>=32))
||valid.find(c=>c!==c1&&distRgb(c,c1)>=48)
||null;const c3Cand=valid.find(c=>c!==c1&&c!==c2&&distRgb(c,c1)>=50&&(!c2||distRgb(c,c2)>=45)&&c.l>=0.55);const finalC2=c2?c2.hex:(relLuminance(c1.hex)>0.45?'#475569':'#D8DCE6');const finalC3=c3Cand?c3Cand.hex:(relLuminance(c1.hex)>0.72?'#D8DCE6':'#FFFFFF');return{c1:c1.hex,c2:finalC2,c3:finalC3,origin:'auto'};};const extractPaletteFromImage=imgEl=>{
try{
const S=48,cv=document.createElement('canvas');cv.width=S;cv.height=S;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,S,S);ctx.drawImage(imgEl,0,0,S,S);const data=ctx.getImageData(0,0,S,S).data;return extractPaletteFromPixels(data);}catch(e){return null}
};const tryExtractFromCrestUrl=url=>new Promise(resolve=>{
if(!url){resolve(null);return}
let done=false;const finish=v=>{if(!done){done=true;resolve(v)}};const timer=setTimeout(()=>finish(null),4500);const im=new Image();if(!String(url).startsWith('data:'))im.crossOrigin='anonymous';im.referrerPolicy='no-referrer';im.onload=()=>{clearTimeout(timer);finish(extractPaletteFromImage(im))};im.onerror=()=>{clearTimeout(timer);finish(null)};im.src=url;});const buildLiquidLensMap=()=>{
try{
const N=128,cv=document.createElement('canvas');cv.width=N;cv.height=N;const ctx=cv.getContext('2d'),img=ctx.createImageData(N,N),d=img.data;const edge=0.22; // bevel thickness relative to half-width
for(let y=0;y<N;y++){
const ny=(y/(N-1))*2-1;for(let x=0;x<N;x++){
const nx=(x/(N-1))*2-1;const ax=Math.abs(nx),ay=Math.abs(ny);const maxA=Math.max(ax,ay);let dx=0,dy=0;if(maxA>1-edge){
const t=Math.min(1,(maxA-(1-edge))/edge);const curve=Math.sin(t*Math.PI*0.5)*t; // smooth zero-derivative center -> edge refraction
const len=Math.hypot(nx,ny)||1;dx=-(nx/len)*curve*0.85;dy=-(ny/len)*curve*0.85;}
const i=(y*N+x)*4;d[i]=Math.round(128+dx*127);d[i+1]=Math.round(128+dy*127);d[i+2]=128;d[i+3]=255;}
}
ctx.putImageData(img,0,0);return cv.toDataURL('image/png');}catch(e){return''}
};const SUPER_TABS=[
{id:'inicio',label:'Início',short:'Início',subs:[]},
{id:'formacao',label:'Formação',short:'Formação',subs:[{id:'profundidade',label:'Profundidade'},{id:'saidas',label:'Saídas & Empréstimos'},{id:'observados',label:'Observados'},{id:'desenvolvimento',label:'Desenvolvimento'}]},
{id:'salarios',label:'Salários',short:'Salários',subs:[{id:'visao',label:'Visão da Folha'},{id:'orcamento',label:'Orçamento & Caixa'},{id:'compras',label:'Plano de Compras'}]},
{id:'desempenho',label:'Desempenho',short:'Desempenho',subs:[{id:'pareto',label:'Custo-Benefício'},{id:'ranking',label:'Ranking'},{id:'comparar',label:'Comparar'}]},
{id:'mercado',label:'Mercado',short:'Mercado',subs:[{id:'elenco',label:'Meu Elenco'},{id:'liga',label:'Mercado da Liga'},{id:'todos',label:'Todos'},{id:'importar',label:'Importar FM'},{id:'moneyball',label:'Análise de Mercado'}]},
{id:'campo',label:'Campo Tático',short:'Campo',subs:[]}
];const mapLegacyRoute=old=>{
const k=String(old??'').trim().toLowerCase();if(k==='1'||k==='tac'||k==='campo'||k==='campinho')return{tab:'campo',sub:''};if(k==='squad'||k==='form'||k==='profundidade')return{tab:'formacao',sub:'profundidade'};if(k==='out'||k==='saidas'||k==='sell'||k==='loan')return{tab:'formacao',sub:'saidas'};
if(k==='fut'||k==='observados'||k==='dicas')return{tab:'formacao',sub:'observados'};if(k==='desenvolvimento'||k==='dev'||k==='ioa')return{tab:'formacao',sub:'desenvolvimento'};if(k==='salarios'||k==='visao'||k==='folha')return{tab:'salarios',sub:'visao'};if(k==='bud'||k==='fin'||k==='orcamento')return{tab:'salarios',sub:'orcamento'};
if(k==='buy'||k==='compras')return{tab:'salarios',sub:'compras'};if(k==='pareto'||k==='desempenho')return{tab:'desempenho',sub:'pareto'};if(k==='dados'||k==='ranking')return{tab:'desempenho',sub:'ranking'};if(k==='cmp'||k==='comparar')return{tab:'desempenho',sub:'comparar'};if(k==='imp'||k==='importar')return{tab:'mercado',sub:'importar'};if(k==='moneyball'||k==='mb'||k==='flu-scout')return{tab:'mercado',sub:'moneyball'};if(k==='mercado'||k==='liga')return{tab:'mercado',sub:'liga'};if(k==='elenco')return{tab:'mercado',sub:'elenco'};if(k==='todos')return{tab:'mercado',sub:'todos'};return{tab:'inicio',sub:''};};const ICON_PATHS={
inicio:html`<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>`,
formacao:html`<circle cx="9" cy="7" r="3"/><path d="M3 20v-1a5 5 0 0 1 10 0v1"/><circle cx="17" cy="9" r="2.5"/><path d="M15 20v-1a4 4 0 0 1 6-3.4"/>`,
salarios:html`<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.01M17.5 12h.01"/>`,
desempenho:html`<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 15 4-4 3.5 3L20 7.5"/><circle cx="20" cy="7.5" r="1.2"/>`,
mercado:html`<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/><path d="M8.5 11h5M11 8.5v5"/>`,
campo:html`<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><line x1="12" y1="4.5" x2="12" y2="19.5"/><circle cx="12" cy="12" r="2.8"/><path d="M2.5 8.5h3.5v7H2.5M21.5 8.5h-3.5v7h3.5"/>`,
sliders:html`<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2" fill="var(--surf-1)"/><circle cx="15" cy="12" r="2" fill="var(--surf-1)"/><circle cx="10" cy="17" r="2" fill="var(--surf-1)"/>`,
book:html`<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>`,
collapse:html`<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="9" y1="4" x2="9" y2="20"/><path d="m15 10-2 2 2 2"/>`,
expand:html`<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="9" y1="4" x2="9" y2="20"/><path d="m13 10 2 2-2 2"/>`,
download:html`<path d="M12 3v12"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4 19.5h16"/>`,
upload:html`<path d="M12 15V3"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M4 19.5h16"/>`,
search:html`<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>`,
plus:html`<path d="M12 5v14M5 12h14"/>`,
swap:html`<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>`,
trash:html`<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>`,
spark:html`<path d="m13 2-8 12h6l-1 8 9-12h-6l0-8z"/>`,
alert:html`<path d="M12 4 3.5 19h17z"/><path d="M12 10v4"/><circle cx="12" cy="16.5" r=".7" fill="currentColor"/>`,
shield:html`<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>`,
trophy:html`<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/><path d="M12 14v5M8.5 19h7"/>`,
globe:html`<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>`,
chart:html`<path d="M4 19V5"/><path d="M4 19h16"/><rect x="7" y="12" width="3" height="7" rx=".6"/><rect x="12" y="8" width="3" height="11" rx=".6"/><rect x="17" y="5" width="3" height="14" rx=".6"/>`,
compass:html`<circle cx="12" cy="12" r="9"/><polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5"/>`,
dna:html`<path d="M6 4c4 3 8 5 12 8"/><path d="M18 4c-4 3-8 5-12 8"/><path d="M6 12c4 3 8 5 12 8"/><path d="M18 12c-4 3-8 5-12 8"/>`,
camera:html`<rect x="3" y="6" width="18" height="13" rx="2.2"/><path d="M8.5 6 10 4h4l1.5 2"/><circle cx="12" cy="12.5" r="3"/>`,
pen:html`<path d="m16.5 4.5 3 3L8 19H5v-3z"/>`,
line:html`<line x1="5" y1="19" x2="19" y2="5"/>`,
arrow:html`<line x1="5" y1="19" x2="19" y2="5"/><path d="M11 5h8v8"/>`,
circle:html`<circle cx="12" cy="12" r="7.5"/>`,
rect:html`<rect x="5" y="5" width="14" height="14" rx="1.5"/>`,
eraser:html`<path d="m7 20 11-11-4.5-4.5L3 15l4 5z"/><path d="M12 20h9"/>`,
undo:html`<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>`,
close:html`<path d="M6 6l12 12M18 6 6 18"/>`,
check:html`<path d="m5 12 4.5 4.5L19 7"/>`,
info:html`<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.5" r=".7" fill="currentColor"/>`,
star:html`<polygon points="12,3 14.8,8.7 21,9.6 16.5,14 17.6,20.2 12,17.2 6.4,20.2 7.5,14 3,9.6 9.2,8.7"/>`,
bulb:html`<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5C7 13.3 6 11.5 6 9.5a6 6 0 1 1 12 0c0 2-1 3.8-2.5 5-.5.4-.8 1-.9 1.5H9.4c-.1-.5-.4-1.1-.9-1.5z"/>`,
swapH:html`<path d="m17 7 3 3-3 3"/><path d="M4 10h16"/><path d="m7 17-3-3 3-3"/><path d="M20 14H4"/>`,
refresh:html`<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>`,
broom:html`<path d="M19 4 12 11"/><path d="m8 11 5 5-4 5-6-6z"/>`
};function Icon({name,sz=16,cls=''}){
const body=ICON_PATHS[name]||ICON_PATHS.info;return html`<svg class=${'ico'+(cls?' '+cls:'')} width=${sz} height=${sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">${body}</svg>`;
}
function NavIcon({name,sz=18}){return html`<${Icon} name=${name} sz=${sz}/>`}
function usePresence(open,durationMs=280){
const[state,setState]=useState({mounted:!!open,closing:false});useEffect(()=>{
let t=0;if(open){
setState({mounted:true,closing:false});}else{
setState(prev=>{
if(!prev.mounted)return prev;return{mounted:true,closing:true};});const red=typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;t=setTimeout(()=>setState({mounted:false,closing:false}),red?10:durationMs);
}
return()=>{if(t)clearTimeout(t)};},[open,durationMs]);return state;}
function useDeferredRoute(route){
const[shown,setShown]=useState(route);const[phase,setPhase]=useState('idle');useEffect(()=>{
const keyShown=`${shown.tab}:${shown.sub||''}`;const keyNext=`${route.tab}:${route.sub||''}`;if(keyShown===keyNext){
setPhase(p=>p==='exiting'?'idle':p);return;}
const red=typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(red){
setShown(route);setPhase('entering');const tRed=setTimeout(()=>setPhase('idle'),130);return()=>clearTimeout(tRed);}
setPhase('exiting');let raf1=0,raf2=0,t1=0,t2=0,tGuard=0,entered=false;const startEnter=()=>{
if(entered)return;entered=true;setPhase('entering');t2=setTimeout(()=>setPhase('idle'),880);};t1=setTimeout(()=>{
setShown(route);raf1=requestAnimationFrame(()=>{raf2=requestAnimationFrame(startEnter)});tGuard=setTimeout(startEnter,48);},280);return()=>{
if(t1)clearTimeout(t1);if(t2)clearTimeout(t2);if(tGuard)clearTimeout(tGuard);if(raf1)cancelAnimationFrame(raf1);if(raf2)cancelAnimationFrame(raf2);};},[route.tab,route.sub]);return{shown,phase};}
const uiLoad=(k,fb)=>{try{const v=localStorage.getItem(k);return v===null?fb:v}catch(e){return fb}};const uiSave=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};const resolveInitialClubTheme=d=>{
const preset=findClubPreset(d.cid,d.club,d.myClub);if(preset)return{...DEFAULT_CLUB_THEME,c1:preset.c1,c2:preset.c2,c3:preset.c3,origin:'preset'};return{...DEFAULT_CLUB_THEME};};