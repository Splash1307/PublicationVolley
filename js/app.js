{
const DEFAULT_LOGO='assets/logos/griffons.webp';
const C={yel:'#f1bf48',sky:'#58b6d3',navy:'#112f49',navy2:'#0f2d46',white:'#fff'};
const $=id=>document.getElementById(id);
const W=1080;
const cv=document.createElement('canvas'), ctx=cv.getContext('2d');
const ov=document.getElementById('ov'), ox=ov.getContext('2d'); // calque des cadres d'édition, au-dessus de l'aperçu
let lastBlob=null; // image propre du dernier rendu, prête à enregistrer / partager tout de suite
const dataUrlBlob=u=>{ const [h,d]=u.split(','), bin=atob(d), a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type:h.slice(5,h.indexOf(';'))}); };
let kind='result', H=1350, matchPhoto=null, clubLogo=null, clubLogoData=null, oppImg=null, oppId=null;
const SEED=13;
const uid=()=>Math.random().toString(36).slice(2,10);
let teams=['Régionale Masculine','Départementale Masculine 2','Départementale Masculine 3','Départementale Féminine 1','Départementale Féminine 2','M18 Masculine','M18 Féminine','M15 Féminine'].map(n=>({id:uid(),name:n}));
// Clubs adverses par défaut. aka = anciens noms, pour renommer les clubs déjà enregistrés.
let opps=[
  {name:"A.S.L. Vendée Volley-Ball",ffvb:"0856917",logo:"assets/logos/asl-volley.webp",aka:["ASL Volley"]},
  {name:"Aizenay Volley-Ball (Les Griffons)",ffvb:"0856001",logo:"assets/logos/griffons.webp"},
  {name:"AS Bruffière Defontaine",logo:"assets/logos/asbd-volley-ball.webp"},
  {name:"AS Saint-Barthélemy d'Anjou VB",ffvb:"0495345",logo:"assets/logos/st-barthelemy-volley.webp"},
  {name:"Challans Volley-Ball",ffvb:"0858798",logo:"assets/logos/challans-volley-ball-cvb.webp",aka:["Challans Volley-Ball (CVB)"]},
  {name:"CS Sablons Gazonfier Le Mans",ffvb:"0724826",logo:"assets/logos/cssg-le-mans-volley.webp",aka:["CSSG Le Mans Volley"]},
  {name:"Épesses Herbiers Volley-Ball",ffvb:"0857966",logo:"assets/logos/epesses-herbiers-vb-ehvb.webp",aka:["Épesses Herbiers VB (EHVB)"]},
  {name:"Éveil Sportif Florentin Volley-Ball",ffvb:"0858359",logo:"assets/logos/es-florentin-volley-ball.webp",aka:["ES Florentin Volley-Ball"]},
  {name:"Jeunesse Sport Coulaines",ffvb:"0724695",logo:"assets/logos/jeunesse-sport-coulaines.webp"},
  {name:"La Baule Volley-Ball",ffvb:"0443000",logo:"assets/logos/la-baule-volley-ball.webp"},
  {name:"La Roche-sur-Yon Volley-Ball",ffvb:"0858891",logo:"assets/logos/la-roche-volley-ball-lrvb.webp",aka:["La Roche Volley-Ball (LRVB)"]},
  {name:"Les Herbiers",logo:"assets/logos/epesses-herbiers-vb-ehvb.webp"},
  {name:"Les Landes / Tiffauges / La Bruffière",logo:"assets/logos/entente-landes-tiffauges-bruffiere.webp"},
  {name:"Les Neptunes Nantes Volley Association",ffvb:"0444976",logo:"assets/logos/neptunes-de-nantes.webp"},
  {name:"Les Sables Volley Vendée",ffvb:"0854977",logo:"assets/logos/les-sables-volley-vendee-lsvv.webp",aka:["Les Sables Volley Vendée (LSVV)"]},
  {name:"Mareuil Sporting Club",ffvb:"0857789",logo:"assets/logos/mareuil-sporting-club.webp"},
  {name:"Montaigu-Vendée Bouffère Volley-Ball",ffvb:"0857865",logo:"assets/logos/montaigu-vendee-bouffere-vb.webp",aka:["Montaigu Vendée Bouffère VB"]},
  {name:"Oya Volley-Ball",ffvb:"0859365",logo:"assets/logos/oya-volley-ball-ile-d-yeu.webp",aka:["Oya Volley-Ball (Île d'Yeu)"]},
  {name:"Réveil Sportif Volley-Ball Tiffauges",logo:"assets/logos/reveil-sportif-vb-tiffauges.webp"},
  {name:"SMSA / Tiffauges",ffvb:"0858913",logo:"assets/logos/entente-smsa-tiffauges.webp"},
  {name:"Saint-Macaire Volley-Ball",ffvb:"0495295",logo:"assets/logos/saint-macaire-volley-ball.webp"},
  {name:"Sporting Club de l'Ouest",ffvb:"0491492",logo:"assets/logos/sco-angers-volley.webp"},
  {name:"St Martin / St Aubin Volley",logo:"assets/logos/smsa-volley-ball.webp"},
  {name:"Vendrennes Volley-Ball",ffvb:"0858707",logo:"assets/logos/volley-vendrennes-vvb.webp",aka:["Volley Vendrennes (VVB)"]},
  {name:"Volley-Ball Riez Vie",ffvb:"0854984",logo:"assets/logos/volley-ball-riez-vie-vbrv.webp",aka:["Volley Ball Riez Vie (VBRV)"]},
  {name:"Volley-Ball Centre Mauges",ffvb:"0490033",logo:"assets/logos/volley-ball-centre-mauges.webp"},
  {name:"Volley Club Clisson",ffvb:"0442445",logo:"assets/logos/volley-club-clisson.webp"},
  {name:"Volley Club Fontenaisien",ffvb:"0855490",logo:"assets/logos/vb-club-fontenaisien.webp",aka:["VB Club Fontenaisien"]},
  {name:"Volley Sud Vendée",ffvb:"0859366",logo:"assets/logos/volley-sud-vendee-lucon.webp",aka:["Volley Sud Vendée (Luçon)"]}
].map(o=>({id:uid(),...o}));
const SETTINGS=['venue'];
const teamPhotos={};
let teamFrames={}; // cadrage par défaut de la photo de chaque équipe : {z, fx, fy} (décalages relatifs)
// photos d'équipe par défaut, dans le dépôt (assets/equipes) : utilisées si l'appareil n'a pas sa propre photo
const TEAM_PHOTOS={'regionale masculine':'assets/equipes/regionale-masculine.jpg','departementale feminine 2':'assets/equipes/departementale-feminine-2.jpg','m18 masculine':'assets/equipes/m18-masculine.jpg','departementale masculine 3':'assets/equipes/departementale-masculine-3.jpg','m18 feminine':'assets/equipes/m18-feminine.jpg','m15 feminine':'assets/equipes/m15-feminine.jpg','departementale feminine 1':'assets/equipes/departementale-feminine-1.jpg','departementale masculine 2':'assets/equipes/departementale-masculine-2.jpg'};
const teamPhoto=t=>t&&(teamPhotos[t.id]||TEAM_PHOTOS[norm(t.name).trim()]||null); // id -> dataURL (kept in IndexedDB)

// ---------- storage ----------
function store(){ try{ const o={}; SETTINGS.forEach(k=>o[k]=$(k).value); o.seed=SEED; o.logo=clubLogoData; o.teams=teams; o.opps=opps; o.team=$('team').value; o.oppId=oppId; o.frames=teamFrames; localStorage.setItem('griffonsStudio4',JSON.stringify(o)); }catch(e){ toast('Stockage du navigateur plein'); } }
function restore(){ try{
  let o=JSON.parse(localStorage.getItem('griffonsStudio4')||'null');
  const legacy=!o; if(legacy) o=JSON.parse(localStorage.getItem('griffonsStudio3')||'null'); if(!o) return null;
  SETTINGS.forEach(k=>{ if(o[k]) $(k).value=o[k]; }); if(o.logo) clubLogoData=o.logo; if(o.frames) teamFrames=o.frames;
  const low=x=>String(x).trim().toLowerCase(), old=(o.seed||1)<SEED;
  if(Array.isArray(o.teams)){ const t=o.teams.map(x=>typeof x==='string'?{id:uid(),name:x}:x); const add=old?teams.filter(d=>!t.some(x=>low(x.name)===low(d.name))):[]; teams=t.concat(add); }
  if(Array.isArray(o.opps)){ const t=o.opps.map(x=>x.id?x:{id:uid(),...x}); if(legacy&&o.oppSel!=null&&t[+o.oppSel]) o.oppId=t[+o.oppSel].id; let add=[];
    if(old){ add=opps.filter(d=>{ const m=t.find(x=>low(x.name)===low(d.name)||(d.aka||[]).some(a=>low(a)===low(x.name)));
      if(!m) return true; m.name=d.name; if(d.ffvb) m.ffvb=d.ffvb; if(d.logo&&(!m.logo||m.logo.startsWith('assets/'))) m.logo=d.logo; return false; }); }
    const REMOVED=['rsvb / smsa']; if(old) t.splice(0,t.length,...t.filter(x=>!REMOVED.includes(low(x.name))));
    opps=t.concat(add); }
  if(legacy&&o.team){ const m=teams.find(x=>x.name===o.team); o.team=m&&m.id; }
  if(old) setTimeout(store,0); return o; }catch(e){ return null; } }
// IndexedDB for team photos (too big for localStorage)
const idb=(()=>{ let p=null; const open=()=>p||(p=new Promise((res,rej)=>{ try{ const r=indexedDB.open('griffonsStudio',1); r.onupgradeneeded=()=>r.result.createObjectStore('photos'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }));
  const tx=(mode,fn)=>open().then(db=>new Promise((res,rej)=>{ const t=db.transaction('photos',mode); const st=t.objectStore('photos'); const q=fn(st); t.oncomplete=()=>res(q&&q.result); t.onerror=()=>rej(t.error); }));
  return { all:()=>open().then(db=>new Promise(res=>{ const out={}; const c=db.transaction('photos').objectStore('photos').openCursor(); c.onsuccess=()=>{ const k=c.result; if(k){ out[k.key]=k.value; k.continue(); } else res(out); }; c.onerror=()=>res(out); })).catch(()=>({})),
    get:k=>tx('readonly',st=>st.get(k)).catch(()=>null), put:(k,v)=>tx('readwrite',st=>st.put(v,k)).catch(()=>{}), del:k=>tx('readwrite',st=>st.delete(k)).catch(()=>{}) }; })();
const img=src=>new Promise(r=>{ if(!src) return r(null); const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
function shrink(file,max){ return new Promise(r=>{ const fr=new FileReader(); fr.onload=async()=>{ const i=await img(fr.result); if(!i) return r(null); const s=Math.min(1,max/Math.max(i.width,i.height)); const c=document.createElement('canvas'); c.width=Math.round(i.width*s); c.height=Math.round(i.height*s); c.getContext('2d').drawImage(i,0,0,c.width,c.height); r(c.toDataURL(max>800?'image/jpeg':'image/png',.9)); }; fr.readAsDataURL(file); }); }
const ownTeamName=n=>!!n&&teams.some(t=>norm(t.name)===norm(n)); // derby : l'adversaire est une de nos équipes
const curOpp=()=>oppId==='__free'?{name:$('opp').value,logo:ownTeamName($('opp').value)?(clubLogoData||DEFAULT_LOGO):null}:(opps.find(o=>o.id===oppId)||{name:'',logo:null});
const curTeam=()=>teams.find(t=>t.id===$('team').value)||{name:'',id:null};
const comp=()=>curTeam().name||'';
let photoCache={};
async function currentPhoto(){ if(matchPhoto) return matchPhoto; const t=curTeam(); const d=teamPhoto(t); if(!d) return null; if(!photoCache[d]) photoCache[d]=await img(d); return photoCache[d]; }
async function loadClubLogo(){ clubLogo=await img(clubLogoData||DEFAULT_LOGO); $('logoThumb').src=clubLogoData||DEFAULT_LOGO; $('hdrLogo').src=clubLogoData||DEFAULT_LOGO; }
async function loadOpp(){ oppImg=await img(curOpp().logo); }

(function(){ const d=new Date(); d.setDate(d.getDate()+((6-d.getDay()+7)%7||7)); $('date').value=d.toISOString().slice(0,10); })();

// ---------- helpers ----------
const dmy=v=>{ if(!v) return ''; const [y,m,d]=v.split('-'); return `${d}/${m}/${y}`; };
const frDate=v=>v?new Date(v+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):'';
const frTime=v=>v?v.replace(':','h').replace(/h00$/,'h'):'';
function parseSets(s){ return (s||'').split(/[,;\/\n]+/).map(x=>x.trim().match(/^(\d{1,2})\s*[-–:]\s*(\d{1,2})$/)).filter(Boolean).map(m=>[+m[1],+m[2]]); }
function fit(c,text,maxW,size,font){ let s=size; do{ c.font=`${s}px ${font}`; if(c.measureText(text).width<=maxW) break; s-=2; }while(s>18); return s; }
// tapered band along a cubic bezier
function band(c,p0,p1,p2,p3,w0,w1,color,wm){ const N=48, L=[], R=[]; const bz=(t,a,b,cc,d)=>((1-t)**3)*a+3*((1-t)**2)*t*b+3*(1-t)*t*t*cc+t**3*d;
  for(let i=0;i<=N;i++){ const t=i/N, x=bz(t,p0[0],p1[0],p2[0],p3[0]), y=bz(t,p0[1],p1[1],p2[1],p3[1]);
    const t2=Math.min(1,t+.001), t1=Math.max(0,t-.001); const dx=bz(t2,p0[0],p1[0],p2[0],p3[0])-bz(t1,p0[0],p1[0],p2[0],p3[0]), dy=bz(t2,p0[1],p1[1],p2[1],p3[1])-bz(t1,p0[1],p1[1],p2[1],p3[1]); const l=Math.hypot(dx,dy)||1;
    const w=(wm!==undefined? (t<.5? w0+(wm-w0)*t*2 : wm+(w1-wm)*(t-.5)*2) : w0+(w1-w0)*t)/2; L.push([x-dy/l*w,y+dx/l*w]); R.push([x+dy/l*w,y-dx/l*w]); }
  c.beginPath(); L.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); R.reverse().forEach(p=>c.lineTo(p[0],p[1])); c.closePath(); c.fillStyle=color; c.fill(); }
let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
// grunge text: draw on its own layer then punch specks out
function grunge(text,x,y,size,align,maxW,color='#fff'){
  const l=document.createElement('canvas'); l.width=W; l.height=Math.ceil(size*1.4); const g=l.getContext('2d');
  const s=fit(g,text,maxW,size,'Anton'); g.font=`${s}px Anton`; g.fillStyle=color; g.textAlign=align; g.textBaseline='alphabetic'; g.fillText(text,x,s*1.15);
  seed=11+text.length; g.globalCompositeOperation='destination-out';
  for(let i=0;i<1400;i++){ const r=rnd()*2.6+.4; g.globalAlpha=.35+rnd()*.65; g.beginPath(); g.arc(rnd()*W,rnd()*l.height,r,0,7); g.fill(); }
  for(let i=0;i<90;i++){ g.globalAlpha=.5; g.fillRect(rnd()*W,rnd()*l.height,rnd()*14+3,1.5); }
  ctx.save(); ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=18; ctx.shadowOffsetY=4; ctx.drawImage(l,0,y-s*1.15); ctx.restore();
}
function contain(im,cx,cy,bw,bh){ const r=Math.min(bw/im.width,bh/im.height); ctx.drawImage(im,cx-im.width*r/2,cy-im.height*r/2,im.width*r,im.height*r); }

// ---------- poster ----------
const PHOTO_BOTTOM=980; // canvas y (4:5 layout): the photo is framed so its bottom sits just above the score plate
const PHOTO_EXT=1120;   // the photo is still painted down to here, behind the plate and the waves
// photo tournée (adj.r en degrés) : agrandie juste assez pour toujours couvrir la zone photo, sans coin vide
function drawRotated(photo,PH){ const EXT=PHOTO_EXT+(H-1350), a=adj.r*Math.PI/180, c=Math.abs(Math.cos(a)), s=Math.abs(Math.sin(a));
  ctx.fillStyle=C.navy2; ctx.fillRect(0,0,W,H);
  const Aw=W*c+EXT*s, Ah=W*s+EXT*c, r=Math.max(Aw/photo.width,Ah/photo.height)*adj.z, w=photo.width*r, h=photo.height*r;
  // décalage limité pour que la photo couvre toujours la zone (dans le repère de la photo)
  const mx=(w-Aw)/2, my=(h-Ah)/2, ux=adj.dx*Math.cos(-a)-adj.dy*Math.sin(-a), uy=adj.dx*Math.sin(-a)+adj.dy*Math.cos(-a);
  const cx=Math.max(-mx,Math.min(mx,ux)), cy=Math.max(-my,Math.min(my,uy));
  adj.dx=cx*Math.cos(a)-cy*Math.sin(a); adj.dy=cx*Math.sin(a)+cy*Math.cos(a);
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,EXT); ctx.clip(); ctx.translate(W/2+adj.dx,EXT/2+adj.dy); ctx.rotate(a); ctx.drawImage(photo,-w/2,-h/2,w,h); ctx.restore();
  const t=ctx.createLinearGradient(0,0,0,300); t.addColorStop(0,'rgba(0,0,0,.35)'); t.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=t; ctx.fillRect(0,0,W,300); }
function backdrop(){
  if(photo){ const PH=PHOTO_BOTTOM+(H-1350); // the photo fills the area above the score plate (PH), so nothing important hides behind it
    if(photo!==adjPhoto){ const f=photo!==matchPhoto&&teamFrames[curTeam().id]; // cadrage par défaut de l'équipe (réglages)
      adj=f?{z:f.z,dx:f.fx*W,dy:f.fy*PH,r:f.r||0}:{z:1,dx:0,dy:0,r:0}; adjPhoto=photo; }
    if(adj.r){ drawRotated(photo,PH); return; }
    ctx.fillStyle=C.navy2; ctx.fillRect(0,0,W,H);
    const r=Math.max(W/photo.width,PH/photo.height)*adj.z, w=photo.width*r, h=photo.height*r;
    const bx=(W-w)/2, by=Math.min(0,(PH-h)*.35);
    // the photo always covers that whole area: clamp the offset, then keep the clamped value
    const x=Math.min(0,Math.max(W-w,bx+adj.dx)), y=Math.min(0,Math.max(PH-h,by+adj.dy)); adj.dx=x-bx; adj.dy=y-by;
    // behind the plate the photo keeps going (down to EXT) so the corners next to the plate show the photo;
    // if the photo has nothing left below, its last rows are stretched to fill that hidden strip
    const EXT=PHOTO_EXT+(H-1350);
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,EXT); ctx.clip(); ctx.drawImage(photo,x,y,w,h);
    if(y+h<EXT){ const sh=Math.max(2,photo.height*.02); ctx.drawImage(photo,0,photo.height-sh,photo.width,sh,x,y+h-1,w,EXT-(y+h)+1); }
    ctx.restore(); }
  else { const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#2c6f93'); g.addColorStop(1,'#123049'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.save(); ctx.globalAlpha=.08; ctx.strokeStyle='#fff'; ctx.lineWidth=3; for(let i=-H;i<W;i+=60){ ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i+H*.5,H); ctx.stroke(); } ctx.restore();
    ctx.fillStyle='rgba(255,255,255,.55)'; ctx.font="600 34px 'Barlow Condensed'"; ctx.textAlign='center'; ctx.fillText('Ajoute la photo de l\'équipe',W/2,H*.42); }
  // soft dark at top so the title reads on any photo
  const t=ctx.createLinearGradient(0,0,0,300); t.addColorStop(0,'rgba(0,0,0,.35)'); t.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=t; ctx.fillRect(0,0,W,300);
}
function waves(o){ // o = vertical offset so the block sits at the bottom
  ctx.save(); ctx.translate(0,o);
  // navy base
  ctx.fillStyle=C.navy2; ctx.beginPath(); ctx.moveTo(0,1100); ctx.lineTo(W,1030); ctx.lineTo(W,1350+2); ctx.lineTo(0,1350+2); ctx.fill();
  // halftone dots bottom right
  ctx.fillStyle='#fff'; for(let y=1150;y<1350;y+=17){ for(let x=830;x<W;x+=17){ const k=((x-830)/250)*((y-1150)/200); if(k<.08) continue; ctx.globalAlpha=Math.min(.85,k); ctx.beginPath(); ctx.arc(x+(y/17%2)*8,y,1.2+k*2.2,0,7); ctx.fill(); } } ctx.globalAlpha=1;
  // yellow left mass with net
  const yl=new Path2D('M0,690 C30,820 70,905 150,965 C270,1060 420,1160 545,1352 L0,1352 Z');
  ctx.fillStyle=C.yel; ctx.fill(yl);
  ctx.save(); ctx.clip(yl); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=4.5;
  for(let k=-30;k<30;k++){ ctx.beginPath(); for(let s=0;s<=30;s++){ const u=s/30; const x=k*46+u*620, y=1010+u*360; const w=Math.sin(u*3+k)*10; s?ctx.lineTo(x+w,y-w*.4):ctx.moveTo(x+w,y-w*.4);} ctx.stroke();
    ctx.beginPath(); for(let s=0;s<=30;s++){ const u=s/30; const x=k*46+600-u*620, y=1010+u*360; const w=Math.cos(u*3+k)*10; s?ctx.lineTo(x+w,y+w*.4):ctx.moveTo(x+w,y+w*.4);} ctx.stroke(); }
  ctx.restore();
  // white rim of the net mass
  band(ctx,[150,1110],[260,1180],[400,1250],[520,1352],3,7,'#fff');
  // sky swoosh above the plate, left
  band(ctx,[-10,905],[180,890],[360,930],[470,975],34,22,C.sky);
  // sky swoosh right, under the plate tip
  band(ctx,[930,1060],[990,1035],[1040,1015],[1090,1005],16,40,C.sky);
  // stripes under the plate
  band(ctx,[240,1140],[420,1215],[620,1300],[860,1352],10,70,C.sky,40);
  band(ctx,[300,1136],[470,1170],[600,1230],[655,1305],30,0,C.yel,46);
  band(ctx,[420,1134],[560,1150],[650,1200],[690,1262],24,0,C.yel,30);
  ctx.restore();
}
function plate(o,left,center,right){
  ctx.save(); ctx.translate(0,o);
  // two white lines
  ctx.fillStyle='#fff'; ctx.fillRect(417,929,242,6); ctx.fillRect(384,950,310,6);
  const P=[[47,1053],[88,969],[994,969],[1033,1053],[994,1137],[88,1137]];
  const path=()=>{ ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); };
  ctx.shadowColor='rgba(0,0,0,.25)'; ctx.shadowBlur=16; ctx.shadowOffsetY=5; path(); ctx.fillStyle='#fff'; ctx.fill(); ctx.shadowColor='transparent';
  const g=ctx.createLinearGradient(47,969,1033,1137); g.addColorStop(0,C.sky); g.addColorStop(.45,'#9fdcef'); g.addColorStop(.55,C.yel); g.addColorStop(1,C.yel);
  ctx.lineWidth=7; ctx.strokeStyle=g; ctx.lineJoin='miter'; path(); ctx.stroke();
  left(); center(); right();
  ctx.restore();
}
function oppMark(){
  if(oppImg){ contain(oppImg,843,1053,250,140); return; }
  const name=(curOpp().name||'Adversaire').toUpperCase(); const words=name.split(/\s+/); let lines=[name];
  if(name.length>12 && words.length>1){ const h=Math.ceil(words.length/2); lines=[words.slice(0,h).join(' '),words.slice(h).join(' ')]; }
  ctx.fillStyle=C.navy; ctx.textAlign='center';
  lines.forEach((t,i)=>{ const s=fit(ctx,t,210,lines.length>1?50:62,'Anton'); ctx.font=`${s}px Anton`; ctx.fillText(t,843,lines.length>1?1045+i*52-26+s*.35:1053+s*.36); });
}
function infoLines(o,lines,size){ ctx.save(); ctx.translate(0,o); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.shadowColor='rgba(0,0,0,.3)'; ctx.shadowBlur=6;
  lines.forEach((t,i)=>{ const s=fit(ctx,t,390,size,'Anton'); ctx.font=`${s}px Anton`; ctx.fillText(t,672,1194+i*(size+4)); }); ctx.restore(); }

let photo=null, adj={z:1,dx:0,dy:0}, adjPhoto=null, texts=[], textBoxes=[];
async function render(){
  photo=await currentPhoto(); photoInfo(); if(!photo&&adjusting){ adjusting=false; } syncMoveUI();
  cv.width=W; cv.height=H; textBoxes=[]; const o=H-1350, top=H===1920?150:0;
  backdrop(); waves(o);
  const title=comp().toUpperCase();
  if(kind==='result'){
    drawFixed('date',dmy($('date').value),W-22,top+64,56,'right',360);
    const cup=$('cupLabel').value.trim(); if(cup) drawFixed('cup',cup.toUpperCase(),22,top+64,56,'left',W-22-360-40); // ex. « 1ER TOUR COUPE DE VENDÉE »
    drawFixed('title',title,W/2,top+186,104,'center',900);
    const sets=parseSets($('sets').value); let a=0,b=0; sets.forEach(([x,y])=>x>y?a++:b++);
    plate(o,()=>clubLogo&&contain(clubLogo,229,1053,150,150),()=>{ ctx.fillStyle=C.navy; ctx.textAlign='center'; ctx.font='150px Anton'; ctx.fillText(`${a} - ${b}`,540,1108); },oppMark);
    const parts=sets.map(([x,y])=>`${x}:${y}`); const lines=[]; for(let i=0;i<parts.length;i+=2) lines.push(parts.slice(i,i+2).join(', ')+(i+2<parts.length?',':''));
    infoLines(o,lines.slice(0,3),56);
    $('setsInfo').textContent=sets.length?`Match : ${a} - ${b}${a===WIN()?' · victoire des Griffons':b===WIN()?' · défaite':''}`:'Tape les points de chaque set.';
  } else {
    grunge(dmy($('date').value),W-22,top+64,56,'right',360);
    grunge('JOUR DE MATCH',W/2,top+192,128,'center',880);
    grunge(title,W/2,top+268,60,'center',780);
    plate(o,()=>clubLogo&&contain(clubLogo,229,1053,150,150),()=>{ ctx.fillStyle=C.navy; ctx.textAlign='center'; ctx.font='120px Anton'; ctx.fillText('VS',540,1097); },oppMark);
    const home=$('home').value==='1'; const d=frDate($('date').value).toUpperCase();
    infoLines(o,[d,frTime($('time').value).toUpperCase()+(home?' · DOMICILE':' · EXTÉRIEUR'),(home?$('venue').value:($('awayVenue').value||'')).toUpperCase()].filter(Boolean),46);
  }
  ov.width=W; ov.height=H; drawTexts(); drawSummary();
  try{ const url=cv.toDataURL('image/jpeg',.93); $('out').src=url; lastBlob=dataUrlBlob(url); }
  catch(e){ toast('Ouvre le studio via un serveur web (voir README), pas en double-cliquant le fichier.'); }
}

// ---------- UI ----------
function sync(){ $('oppFreeL').hidden=oppId!=='__free'; document.querySelectorAll('[data-for]').forEach(el=>el.hidden=el.dataset.for!==kind); $('awayL').hidden=kind!=='match'||$('home').value==='1'; }
function photoInfo(){ const has=!!teamPhoto(curTeam()); $('photoDel').hidden=!matchPhoto; $('photoInfo').textContent=matchPhoto?'Photo du match utilisée.':(has?'':'Pas de photo par défaut pour cette équipe (Réglages du club › Équipes).'); }
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>{ kind=b.dataset.kind; document.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',x===b)); sync(); render(); }));
document.querySelectorAll('[data-fmt]').forEach(b=>b.addEventListener('click',()=>{ H=+b.dataset.fmt; document.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',x===b)); render(); }));
['date','time','home','awayVenue','sets','opp','venue','team','cupLabel'].forEach(id=>$(id).addEventListener('input',()=>{ sync(); if(id==='opp') drawBtn(); render(); if(id==='venue'||id==='team') store(); }));
$('photo').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return; matchPhoto=await img(await shrink(f,1920)); render(); });
$('photoDel').addEventListener('click',()=>{ matchPhoto=null; $('photo').value=''; render(); });

// ---------- lists ----------
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const sortedOpps=()=>opps.slice().sort((a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'}));
const match=(o,q)=>!q||norm(o.name).includes(norm(q));
function fillTeams(keep){ $('team').innerHTML=teams.map(t=>`<option value="${t.id}">${esc(t.name||'(sans nom)')}</option>`).join(''); if(keep&&teams.some(t=>t.id===keep)) $('team').value=keep; }
function drawPicker(){ drawBtn(); const q=$('oppSearch').value; const list=sortedOpps().filter(o=>match(o,q));
  $('oppPick').innerHTML=list.map(o=>`<button type="button" role="option" data-id="${o.id}" aria-selected="${o.id===oppId}">${o.logo?`<img src="${o.logo}" alt="">`:'<span class="nologo">?</span>'}${esc(o.name||'(sans nom)')}</button>`).join('')
    +(list.length?'':'<div class="empty">Aucun club trouvé.</div>')+`<button type="button" role="option" data-id="__free" aria-selected="${oppId==='__free'}"><span class="nologo">+</span>Autre adversaire…</button>`;
  const sel=$('oppPick').querySelector('[aria-selected=true]'); if(sel){ const pk=$('oppPick'); if(sel.offsetTop<pk.scrollTop||sel.offsetTop+sel.offsetHeight>pk.scrollTop+pk.clientHeight) pk.scrollTop=sel.offsetTop-pk.clientHeight/2+sel.offsetHeight/2; } }
function drawTeams(){ $('teamList').innerHTML=teams.map(t=>`<div class="item"><label class="pick ph" title="Photo par défaut">${teamPhoto(t)?`<img src="${teamPhoto(t)}" alt="">`:'photo'}<input type="file" accept="image/*" data-tphoto="${t.id}" aria-label="Photo par défaut de ${esc(t.name)}"></label><input type="text" data-t="${t.id}" value="${esc(t.name)}" aria-label="Nom de l'équipe">${teamPhoto(t)?`<button type="button" class="frm" data-tframe="${t.id}" title="Cadrer la photo sur les publications" aria-label="Cadrer la photo de ${esc(t.name)}">✎</button>`:''}${teamPhotos[t.id]?`<button type="button" class="ghost sm" data-tpdel="${t.id}" aria-label="Retirer la photo">Retirer photo</button>`:''}<button type="button" class="del" data-tdel="${t.id}" aria-label="Supprimer l'équipe">✕</button></div>`).join('')||'<p class="small">Aucune équipe.</p>'; }
function drawClubs(){ const q=$('clubSearch').value; const list=sortedOpps().filter(o=>match(o,q));
  $('oppList').innerHTML=list.map(o=>`<div class="item"><label class="pick" title="Changer le logo">${o.logo?`<img src="${o.logo}" alt="">`:'logo'}<input type="file" accept="image/*" data-ologo="${o.id}" aria-label="Logo de ${esc(o.name)}"></label><input type="text" data-o="${o.id}" value="${esc(o.name)}" aria-label="Nom du club"><button type="button" class="del" data-odel="${o.id}" aria-label="Supprimer ${esc(o.name)}">✕</button></div>`).join('')||'<p class="small">Aucun club trouvé.</p>'; }

$('oppSearch').addEventListener('input',drawPicker);
function drawBtn(){ const o=curOpp(); $('setOppName').textContent=o.name?(o.name.length>18?o.name.slice(0,17)+'…':o.name):'Adversaire'; const free=oppId==='__free'; $('oppBtn').innerHTML=`${o.logo?`<img src="${o.logo}" alt="">`:`<span class="nologo">${free?'+':'?'}</span>`}<span class="nm">${esc(free?(o.name||'Autre adversaire…'):(o.name||'Choisir un adversaire'))}</span><span class="chev" aria-hidden="true"></span>`; }
function openDD(v){ $('oppPanel').hidden=!v; $('oppBtn').setAttribute('aria-expanded',v); if(v){ $('oppSearch').value=''; drawPicker(); if(matchMedia('(pointer:fine)').matches) $('oppSearch').focus(); } }
$('oppBtn').addEventListener('click',()=>openDD($('oppPanel').hidden));
document.addEventListener('click',e=>{ if($('oppPanel').hidden) return; const path=e.composedPath(); if(!path.includes($('oppPanel'))&&!path.includes($('oppBtn'))) openDD(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('oppPanel').hidden){ openDD(false); $('oppBtn').focus(); } });
$('oppPick').addEventListener('click',async e=>{ const b=e.target.closest('button[data-id]'); if(!b) return; oppId=b.dataset.id; openDD(false); drawBtn(); sync(); await loadOpp(); store(); render(); if(oppId==='__free') $('opp').focus(); });
$('clubSearch').addEventListener('input',drawClubs);

$('teamList').addEventListener('input',e=>{ const id=e.target.dataset.t; if(!id) return; const t=teams.find(x=>x.id===id); t.name=e.target.value; fillTeams($('team').value); store(); render(); });
$('teamList').addEventListener('change',async e=>{ const id=e.target.dataset.tphoto; if(!id) return; const f=e.target.files[0]; if(!f) return; const d=await shrink(f,1600); if(!d) return; teamPhotos[id]=d; delete photoCache[id]; idb.put(id,d); drawTeams(); render(); toast('Photo par défaut enregistrée'); });
$('teamList').addEventListener('click',e=>{ const del=e.target.dataset.tdel, pd=e.target.dataset.tpdel;
  if(pd){ delete teamPhotos[pd]; delete photoCache[pd]; idb.del(pd); drawTeams(); render(); return; }
  if(!del) return; const t=teams.find(x=>x.id===del); if(!confirmInline(e.target,`Supprimer « ${t.name} » ?`)) return;
  teams=teams.filter(x=>x.id!==del); delete teamPhotos[del]; idb.del(del); drawTeams(); fillTeams($('team').value); store(); render(); });
$('teamAdd').addEventListener('click',()=>{ const t={id:uid(),name:'Nouvelle équipe'}; teams.push(t); drawTeams(); fillTeams($('team').value); store(); const i=$('teamList').querySelector(`input[data-t="${t.id}"]`); i.focus(); i.select(); });

$('oppList').addEventListener('input',e=>{ const id=e.target.dataset.o; if(!id) return; opps.find(x=>x.id===id).name=e.target.value; drawPicker(); store(); render(); });
$('oppList').addEventListener('change',async e=>{ const id=e.target.dataset.ologo; if(!id) return; const f=e.target.files[0]; if(!f) return; const d=await shrink(f,360); if(!d) return; opps.find(x=>x.id===id).logo=d; drawClubs(); drawPicker(); store(); await loadOpp(); render(); });
$('oppList').addEventListener('click',async e=>{ const id=e.target.dataset.odel; if(!id) return; const o=opps.find(x=>x.id===id); if(!confirmInline(e.target,`Supprimer « ${o.name} » ?`)) return; opps=opps.filter(x=>x.id!==id); if(oppId===id) oppId=null; drawClubs(); drawPicker(); sync(); store(); await loadOpp(); render(); });
// two-tap delete instead of confirm() (blocked in the viewer)
function confirmInline(btn,msg){ if(btn.dataset.armed){ return true; } btn.dataset.armed='1'; const old=btn.textContent; btn.textContent='Sûr ?'; btn.title=msg; setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent=old; } },2500); return false; }

let newLogo=null;
$('newLogo').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return; newLogo=await shrink(f,360); const p=$('newLogoPick'); p.querySelector('img')?.remove(); p.firstChild.nodeType===3&&(p.firstChild.textContent=''); p.insertAdjacentHTML('afterbegin',`<img src="${newLogo}" alt="">`); });
$('newAdd').addEventListener('click',async()=>{ const name=$('newName').value.trim(); if(!name){ $('newName').focus(); toast('Donne un nom au club'); return; }
  if(opps.some(o=>norm(o.name)===norm(name))){ toast('Ce club existe déjà'); return; }
  const o={id:uid(),name,logo:newLogo}; opps.push(o); newLogo=null; $('newName').value=''; $('newLogo').value=''; const p=$('newLogoPick'); p.querySelector('img')?.remove(); p.firstChild.textContent='logo';
  drawClubs(); drawPicker(); store(); toast(`${name} ajouté`); });
$('newName').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); $('newAdd').click(); } });

$('logo').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return; clubLogoData=await shrink(f,360); store(); await loadClubLogo(); render(); });

function toast(m){ const t=$('toast'); t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('on'),2200); }
const slug=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let downloads=null;
if(window.claude&&window.claude.use){ window.claude.use('downloads').then(d=>{ downloads=d; if(d) $('dl').hidden=false; }).catch(()=>{}); }
else { $('dl').hidden=false; } // standalone page: plain browser download
const fname=()=>`${kind==='match'?'jour-de-match':'resultat'}-${slug(curOpp().name)}-${$('date').value}.jpg`;
// Sur téléphone : menu de partage du téléphone (« Enregistrer l'image » → Photos, Instagram, WhatsApp…).
// Un simple téléchargement irait dans l'app Fichiers. Sur ordinateur : téléchargement classique.
// navigator.share doit être appelé tout de suite après le toucher : on utilise l'image déjà prête (lastBlob).
const isTouch=()=>matchMedia('(pointer:coarse)').matches;
function saveFile(blob){ const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=fname(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }
$('dl').addEventListener('click',()=>{
  if(scoreBlocked()){ toast('Corrige le score avant de télécharger'); openMatch(true); setGrid.scrollIntoView({behavior:'smooth',block:'center'}); return; }
  if(!lastBlob) return;
  if(!$('dText').value.trim()) regenDesc(); copyForShare($('dText').value);
  const file=new File([lastBlob],fname(),{type:'image/jpeg'});
  if(isTouch()&&navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file]}).catch(e=>{ if(e&&e.name==='AbortError') return; saveFile(file); toast('Image téléchargée (app Fichiers)'); }); return; }
  if(downloads){ downloads.save({filename:fname(),data:lastBlob}).then(()=>toast('Image enregistrée')).catch(e=>{ if(e&&e.code==='declined') return; if(e&&e.code==='rate_limited'){ toast('Patiente un instant puis réessaie'); return; } saveFile(lastBlob); }); return; }
  saveFile(lastBlob); });
if(isTouch()&&navigator.canShare) $('dl').textContent='Enregistrer / partager';

// ---------- résumé du match (bloc replié) ----------
// Équipe, adversaire, date et score tiennent sur une ligne ; « Modifier » déplie le détail.
function drawSummary(){ const o=curOpp(), sets=parseSets($('sets').value); let a=0,b=0; sets.forEach(([x,y])=>x>y?a++:b++);
  $('msTeam').textContent=curTeam().name||'Équipe';
  const d=$('date').value?new Date($('date').value+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
  $('msLine').textContent=[o.name?'contre '+o.name:'Adversaire à choisir',d].filter(Boolean).join(' · ');
  $('msLogo').innerHTML=o.logo?`<img src="${o.logo}" alt="">`:'<span>?</span>';
  $('msScore').textContent=sets.length?`${a} - ${b}`:'';
  $('msScore').className='msscore'+(sets.length?(a>b?' w':' l'):''); }
function openMatch(v){ $('mbody').hidden=!v; $('msumBtn').setAttribute('aria-expanded',v); $('msEdit').textContent=v?'Fermer':'Modifier'; $('mdet').classList.toggle('open',v); }
$('msumBtn').addEventListener('click',()=>openMatch($('mbody').hidden));

// ---------- score grid ----------
// One row per set (Griffons | adversaire). Sets 4 and 5 only appear while the match is undecided.
// The grid writes "25-20, 23-25, …" into the hidden #sets field that render() reads.
const setGrid=$('setGrid');
for(let i=0;i<5;i++) setGrid.insertAdjacentHTML('beforeend',`<span class="sn" data-row="${i}">Set ${i+1}</span>`+[0,1].map(side=>`<input data-row="${i}" data-side="${side}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="–" autocomplete="off" aria-label="Set ${i+1}, ${side?'adversaire':'Griffons'}">`).join(''));
const cell=(i,side)=>setGrid.querySelector(`input[data-row="${i}"][data-side="${side}"]`);
// Volley rules: sets 1-4 to 25, set 5 to 15, always with 2 points clear (no cap: 26-24, 31-29…).
let bestOf=5; const WIN=()=>bestOf===3?2:3; // matchs en 3 sets gagnants (championnat) ou 2 (coupes)
function setError(n,x,y){ const t=n===bestOf?15:25, w=Math.max(x,y), l=Math.min(x,y);
  if(w<t) return `Set ${n} : le gagnant doit atteindre ${t} points.`;
  if(l<=t-2&&w!==t) return `Set ${n} : ${x}-${y} impossible, le set s'arrête à ${t}-${l}.`;
  if(l>t-2&&w!==l+2) return `Set ${n} : ${x}-${y} impossible, il faut 2 points d'écart (ex. ${l+2}-${l}).`;
  return ''; }
const scoreBlocked=()=>$('setsErr').textContent!=='';
function syncSets(quiet){
  const done=[], errs=[]; let a=0,b=0, shown=WIN();
  for(let i=0;i<5;i++){
    const xs=cell(i,0).value, ys=cell(i,1).value, x=+xs, y=+ys;
    const both=xs!==''&&ys!=='', tie=both&&x===y, full=both&&!tie, err=i<shown&&both?(tie?`Set ${i+1} : égalité impossible.`:setError(i+1,x,y)):'';
    if(i<shown&&full){ done.push(`${x}-${y}`); x>y?a++:b++; if(i===shown-1&&a<WIN()&&b<WIN()&&shown<bestOf) shown++; }
    if(err) errs.push(err);
    cell(i,0).classList.toggle('win',full&&!err&&x>y); cell(i,1).classList.toggle('win',full&&!err&&y>x);
    [0,1].forEach(sd=>cell(i,sd).classList.toggle('bad',!!err));
  }
  setGrid.querySelectorAll('[data-row]').forEach(el=>el.hidden=+el.dataset.row>=shown);
  $('sets').value=done.join(', '); $('setsErr').textContent=errs.join('\n');
  const blocked=errs.length>0; if(blocked) openMatch(true); $('dl').setAttribute('aria-disabled',blocked); document.querySelector('.frame').classList.toggle('blocked',blocked); if(!quiet) render();
}
setGrid.addEventListener('input',e=>{ const t=e.target; if(!t.dataset.side) return; t.value=t.value.replace(/\D/g,'').slice(0,2); syncSets();
  if(t.value.length===2){ const ins=[...setGrid.querySelectorAll('input')].filter(x=>!x.hidden); const n=ins[ins.indexOf(t)+1]; if(n) n.focus(); } });
setGrid.querySelectorAll('[data-row]').forEach(el=>el.hidden=+el.dataset.row>=3);
document.querySelectorAll('[data-bo]').forEach(b=>b.addEventListener('click',()=>setBestOf(+b.dataset.bo)));
function setBestOf(n){ bestOf=n; document.querySelectorAll('[data-bo]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.bo===n)); syncSets(); }

// ---------- photo framing & moving texts ----------
// "Ajuster la photo": drag to move it, pinch or wheel to zoom. An open text (activeText) can be dragged
// straight away on the preview; tapping a text on the preview opens it. Offsets are in canvas pixels.
let adjusting=false, activeText=null, adjRaf=0;
const frame=document.querySelector('.frame'), outImg=$('out');
const reRender=()=>{ if(!adjRaf) adjRaf=requestAnimationFrame(()=>{ adjRaf=0; render(); }); };
const canAdjust=()=>!!photo;
function syncMoveUI(){ frame.classList.toggle('adjusting',adjusting||!!activeText); $('adjBtn').hidden=adjusting||!canAdjust(); $('adjDone').hidden=!adjusting; $('adjRot').hidden=!adjusting; if(adjusting) $('rotVal').value=Math.round(((adj.r||0)%360+540)%360-180); }
function setAdjust(v){ adjusting=v; if(v) activeText=null; if(!v){ ptrs.clear(); drag=null; } drawTextList(); syncMoveUI(); render(); }
function setActive(id){ activeText=id; if(id) adjusting=false; drawTextList(); syncMoveUI(); render(); }
function zoomTo(z){ const old=adj.z; adj.z=Math.min(4,Math.max(1,z)); const k=adj.z/old; adj.dx*=k; adj.dy*=k; reRender(); }
$('adjBtn').addEventListener('click',()=>setAdjust(true));
$('adjDone').addEventListener('click',()=>setAdjust(false));
function setRot(d){ adj.r=((d%360)+540)%360-180; $('rotVal').value=Math.round(adj.r); reRender(); }
$('rotL').addEventListener('click',()=>setRot((adj.r||0)-90));
$('rotR').addEventListener('click',()=>setRot((adj.r||0)+90));
$('rotVal').addEventListener('input',e=>setRot(+e.target.value));
$('rot0').addEventListener('click',()=>setRot(0));
const ptrs=new Map(); let pinch0=0, zoom0=1, ang0=0, rot0=0;
// the preview <img> may be letterboxed (object-fit: contain), so map from its real content box
function toCanvas(e){ const r=outImg.getBoundingClientRect(), cw=Math.min(r.width,r.height*W/H), ch=cw*H/W;
  return {x:(e.clientX-r.left-(r.width-cw)/2)*W/cw, y:(e.clientY-r.top-(r.height-ch)/2)*H/ch}; }
const scale=()=>{ const r=outImg.getBoundingClientRect(); return W/Math.min(r.width,r.height*W/H); };
let drag=null, size0=null; // drag: a text id (move it), 'size' (resize the open text) or 'photo'
outImg.addEventListener('pointerdown',e=>{
  const c=toCanvas(e), hit=textBoxes.slice().reverse().find(b=>c.x>=b.x&&c.x<=b.x+b.w&&c.y>=b.y&&c.y<=b.y+b.h);
  const ab=activeText&&textBoxes.find(b=>b.id===activeText), onHandle=ab&&Math.hypot(c.x-ab.hx,c.y-ab.hy)<HANDLE_R*1.8;
  if(hit&&!adjusting&&hit.id!==activeText) setActive(hit.id); // tap a text on the preview: open it
  else if(!hit&&!onHandle&&activeText&&!adjusting){ setActive(null); return; } // tap an empty spot: stop editing
  if(!adjusting&&!activeText) return;
  e.preventDefault(); outImg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1){ if(onHandle&&ab.fixed){ const o=getT(activeText); drag='size'; size0={o,k:o.k||1,d:Math.max(20,Math.hypot(c.x-ab.cx,c.y-ab.cy)),cx:ab.cx,cy:ab.cy}; }
    else if(onHandle){ const t=texts.find(x=>x.id===activeText); drag='size'; size0={t,size:t.size,d:Math.max(20,Math.hypot(c.x-t.x,c.y-t.y))}; }
    else drag=hit?hit.id:(adjusting&&photo?'photo':null); }
  if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch0=Math.hypot(a.x-b.x,a.y-b.y); zoom0=adj.z; ang0=Math.atan2(b.y-a.y,b.x-a.x); rot0=adj.r||0; const t=activeText&&texts.find(x=>x.id===activeText); if(t) size0={t,size:t.size}; else if(activeText){ const o=getT(activeText); size0={o,k:o.k||1}; } drag=null; } });
outImg.addEventListener('pointermove',e=>{ if(!ptrs.has(e.pointerId)) return; const p=ptrs.get(e.pointerId);
  if(ptrs.size===1&&drag==='size'&&size0.o){ const c=toCanvas(e); size0.o.k=Math.min(3,Math.max(.35,size0.k*Math.hypot(c.x-size0.cx,c.y-size0.cy)/size0.d)); reRender(); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); return; }
  if(ptrs.size===1&&drag==='size'){ const c=toCanvas(e), t=size0.t; t.size=Math.round(Math.min(TEXT_MAX,Math.max(TEXT_MIN,size0.size*Math.hypot(c.x-t.x,c.y-t.y)/size0.d))); reRender(); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); return; }
  if(ptrs.size===1&&drag){ const dx=(e.clientX-p.x)*scale(), dy=(e.clientY-p.y)*scale();
    if(drag==='photo'){ adj.dx+=dx; adj.dy+=dy; } else if(drag.startsWith('fx:')){ const o=getT(drag); o.dx=(o.dx||0)+dx; o.dy=(o.dy||0)+dy; } else { const t=texts.find(x=>x.id===drag); if(t){ t.x=Math.min(W,Math.max(0,t.x+dx)); t.y=Math.min(H,Math.max(0,t.y+dy)); } }
    reRender(); }
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2&&pinch0){ const [a,b]=[...ptrs.values()], k=Math.hypot(a.x-b.x,a.y-b.y)/pinch0;
    if(adjusting&&photo&&!activeText){ const da=(Math.atan2(b.y-a.y,b.x-a.x)-ang0)*180/Math.PI; if(Math.abs(da)>3) setRot(rot0+da); }
    if(activeText&&size0&&size0.o){ size0.o.k=Math.min(3,Math.max(.35,size0.k*k)); reRender(); } else if(activeText&&size0){ size0.t.size=Math.round(Math.min(TEXT_MAX,Math.max(TEXT_MIN,size0.size*k))); reRender(); } else if(adjusting&&photo) zoomTo(zoom0*k); } });
['pointerup','pointercancel'].forEach(t=>outImg.addEventListener(t,e=>{ ptrs.delete(e.pointerId); if(ptrs.size<2) pinch0=0; if(!ptrs.size) drag=null; }));
outImg.addEventListener('wheel',e=>{ if(!adjusting||!photo) return; e.preventDefault(); zoomTo(adj.z*(e.deltaY<0?1.08:1/1.08)); },{passive:false});

// ---------- free texts ----------
const HANDLE_R=30, TEXT_MIN=28, TEXT_MAX=320;
const TEXT_COLORS=[['#ffffff','Blanc'],[C.yel,'Jaune'],[C.sky,'Bleu ciel'],[C.navy,'Bleu marine']];
// textes intégrés au visuel (titre, date, coupe) : déplaçables, redimensionnables, couleur et texte modifiables
// fx[clé] = {dx, dy, k (échelle), color, text} ; vide = réglage d'origine
let fx={};
const FX_NAMES={title:'Titre (équipe)',date:'Date',cup:'Coupe'};
function drawFixed(key,text,x,y,size,align,maxW,color='#fff'){ const o=fx[key]||{}, t=o.text!=null?o.text:text; if(!t) return;
  const k=o.k||1, X=x+(o.dx||0), Y=y+(o.dy||0), mw=Math.min(W-40,maxW*k), s=fit(ctx,t,mw,Math.round(size*k),'Anton'), wd=ctx.measureText(t).width;
  grunge(t,X,Y,Math.round(size*k),align,mw,o.color||color);
  const left=align==='center'?X-wd/2:align==='right'?X-wd:X;
  const b={id:'fx:'+key,fixed:true,x:left-16,y:Y-s*.86,w:wd+32,h:s*1.04,cx:left+wd/2,cy:Y-s*.36,base:size,text:t,color:o.color||color};
  b.hx=Math.min(b.x+b.w,W-HANDLE_R-6); b.hy=Math.min(b.y+b.h,H-HANDLE_R-6); textBoxes.push(b); }
function frameBox(b,active){ const ctx=ox; ctx.save(); ctx.setLineDash([14,10]); ctx.lineWidth=5; ctx.strokeStyle=active?C.yel:'rgba(255,255,255,.9)'; ctx.strokeRect(b.x,b.y,b.w,b.h);
  if(active){ // resize handle, bottom-right corner
    ctx.setLineDash([]); ctx.fillStyle=C.yel; ctx.strokeStyle=C.navy; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(b.hx,b.hy,HANDLE_R,0,7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.hx-11,b.hy+11); ctx.lineTo(b.hx+11,b.hy-11); ctx.moveTo(b.hx+3,b.hy-11); ctx.lineTo(b.hx+11,b.hy-11); ctx.lineTo(b.hx+11,b.hy-3);
    ctx.moveTo(b.hx-11,b.hy+3); ctx.lineTo(b.hx-11,b.hy+11); ctx.lineTo(b.hx-3,b.hy+11); ctx.stroke(); }
  ctx.restore(); }
// objet modifiable par la fiche : un texte libre, ou le réglage d'un texte intégré
function getT(id){ if(id&&id.startsWith('fx:')){ const k=id.slice(3); return fx[k]||(fx[k]={}); } return texts.find(x=>x.id===id); }
function drawTexts(){ textBoxes.filter(b=>b.fixed&&b.id===activeText).forEach(b=>frameBox(b,true));
  texts.forEach(t=>{ if(!t.text.trim()) return; const lines=t.text.split('\n');
    // shrink a line that would not fit the width of the visual
    ctx.font=`${t.size}px Anton`; const wide=Math.max(...lines.map(l=>ctx.measureText(l).width)); const size=wide>W-60?Math.floor(t.size*(W-60)/wide):t.size;
    const lh=size*1.08, y0=t.y-(lines.length-1)*lh/2; let mw=0;
    ctx.font=`${size}px Anton`; lines.forEach(l=>mw=Math.max(mw,ctx.measureText(l).width));
    lines.forEach((l,i)=>{ const yc=y0+i*lh, base=yc+size*.36; // Anton caps sit ~0.36em under the line centre
      if(t.style==='net'){ ctx.save(); ctx.font=`${size}px Anton`; ctx.textAlign='center'; ctx.fillStyle=t.color;
        ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=14; ctx.shadowOffsetY=3; ctx.fillText(l,t.x,base); ctx.restore(); }
      else grunge(l,t.x,base,size,'center',W-60,t.color); });
    const b={id:t.id,x:t.x-mw/2-24,y:y0-lh/2-16,w:mw+48,h:lines.length*lh+32}; b.hx=Math.min(b.x+b.w,W-HANDLE_R-6); b.hy=Math.min(b.y+b.h,H-HANDLE_R-6); textBoxes.push(b);
    // dashed frame: drawn on the overlay canvas (#ov) above the preview, never in the image itself
    if(adjusting||t.id===activeText) frameBox(b,t.id===activeText); }); }
function fixedCard(){ if(!activeText||!activeText.startsWith('fx:')) return ''; const key=activeText.slice(3), o=getT(activeText), b=textBoxes.find(x=>x.id===activeText)||{}, col=o.color||b.color||'#ffffff';
  return `<div class="tcard open fixed" data-tid="${activeText}">
    <div class="thead"><button type="button" class="tsum" data-tx="toggle" aria-expanded="true"><span class="dot" style="--c:${col}"></span><span class="tprev">${FX_NAMES[key]}</span><span class="chev" aria-hidden="true"></span></button>
      <button type="button" class="ghost sm" data-tx="reset">Rétablir</button></div>
    <input type="text" data-tx="text" value="${esc(o.text!=null?o.text:(b.text||''))}" aria-label="${FX_NAMES[key]}">
    <div class="trow"><div class="chips" role="group" aria-label="Couleur">${TEXT_COLORS.map(([c,n])=>`<button type="button" class="chip" data-tx="color" data-c="${c}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${col===c}"></button>`).join('')}
        <label class="chip any" title="Toutes les couleurs" aria-pressed="${!TEXT_COLORS.some(([c])=>c===col)}" style="--c:${col}"><input type="color" data-tx="pick" value="${col}" aria-label="Choisir une autre couleur"></label></div></div>
    <p class="small tmove">Sur l'aperçu : fais glisser le texte encadré pour le déplacer, et le rond jaune pour l'agrandir ou le réduire.</p>
  </div>`; }
function drawTextList(){
  $('textList').innerHTML=fixedCard()+texts.map((t,i)=>{ const open=t.id===activeText;
    return `<div class="tcard${open?' open':''}" data-tid="${t.id}">
    <div class="thead"><button type="button" class="tsum" data-tx="toggle" aria-expanded="${open}"><span class="dot" style="--c:${t.color}"></span><span class="tprev">${esc(t.text.replace(/\n/g,' ')||'Texte '+(i+1))}</span><span class="chev" aria-hidden="true"></span></button>
      <button type="button" class="del" data-tx="del" aria-label="Supprimer le texte ${i+1}">✕</button></div>
    ${open?`<textarea rows="2" data-tx="text" placeholder="Ton texte (Entrée pour aller à la ligne)" aria-label="Texte ${i+1}">${esc(t.text)}</textarea>
    <div class="trow"><div class="chips" role="group" aria-label="Couleur">${TEXT_COLORS.map(([c,n])=>`<button type="button" class="chip" data-tx="color" data-c="${c}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${t.color===c}"></button>`).join('')}
        <label class="chip any" title="Toutes les couleurs" aria-pressed="${!TEXT_COLORS.some(([c])=>c===t.color)}" style="--c:${t.color}"><input type="color" data-tx="pick" value="${t.color}" aria-label="Choisir une autre couleur"></label></div></div>
    <div class="seg tstyle" role="group" aria-label="Style du texte"><button type="button" data-tx="style" data-s="grunge" aria-pressed="${t.style!=='net'}">Usé (comme le titre)</button><button type="button" data-tx="style" data-s="net" aria-pressed="${t.style==='net'}">Net</button></div>
    <p class="small tmove">Sur l'aperçu : fais glisser le texte encadré en jaune pour le placer, et le rond jaune dans son coin pour l'agrandir ou le réduire (ou pince avec deux doigts).</p>`:''}
  </div>`; }).join(''); }
document.addEventListener('pointerdown',e=>{ if(!activeText) return; const t=e.target;
  if(t===outImg||t.closest('#textList')||t.closest('#textAdd')||t.closest('#dl')) return; setActive(null); });
$('textAdd').addEventListener('click',()=>{ const t={id:uid(),text:'',size:90,color:'#ffffff',style:'grunge',x:W/2,y:Math.round(H*.32)+(texts.length%5)*130}; texts.push(t); setActive(t.id);
  $('textList').querySelector(`[data-tid="${t.id}"] textarea`).focus(); });
$('textList').addEventListener('input',e=>{ const card=e.target.closest('[data-tid]'); if(!card) return; const t=getT(card.dataset.tid);
  if(e.target.dataset.tx==='text'){ t.text=e.target.value; card.querySelector('.tprev').textContent=t.text.replace(/\n/g,' ')||'Texte'; }
  if(e.target.dataset.tx==='pick'){ t.color=e.target.value; const any=e.target.parentElement; any.style.setProperty('--c',t.color); any.setAttribute('aria-pressed',true); card.querySelectorAll('button.chip').forEach(c=>c.setAttribute('aria-pressed',false)); card.querySelector('.dot').style.setProperty('--c',t.color); }
  reRender(); });
$('textList').addEventListener('click',e=>{ const b=e.target.closest('button[data-tx]'); if(!b) return; const card=b.closest('[data-tid]'), id=card.dataset.tid; const t=getT(id);
  if(b.dataset.tx==='toggle'){ setActive(activeText===id?null:id); return; }
  if(b.dataset.tx==='reset'){ delete fx[id.slice(3)]; render().then(drawTextList); return; }
  if(b.dataset.tx==='del'){ texts=texts.filter(x=>x!==t); if(activeText===t.id) activeText=null; drawTextList(); syncMoveUI(); render(); return; }
  if(b.dataset.tx==='color'){ t.color=b.dataset.c; card.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b)); card.querySelector('.dot').style.setProperty('--c',t.color); }
  if(b.dataset.tx==='style'){ t.style=b.dataset.s; card.querySelectorAll('[data-tx=style]').forEach(c=>c.setAttribute('aria-pressed',c===b)); }
  render(); });

// ---------- résultats FFVB ----------
const isCup=m=>/coupe/.test(norm(m.competition))||/^(18[0-9]|A1|B1|CM)/.test(m.poule);
// « 1er tour Coupe de Vendée Féminine - Poule 4 » → « 1er tour Coupe de Vendée » ; « COUPE DE VENDEE M18 FÉMININ » → « Coupe de Vendée »
function cupLabel(m){ if(!isCup(m)) return '';
  let t=String(m.competition||'').split(' - ')[0].replace(/\b(M\d+\s*)?(f[ée]minin[e]?|masculin[e]?)\b/gi,'').replace(/vendee/gi,'Vendée').replace(/\s+/g,' ').trim();
  t=t.toLowerCase().replace(/coupe de vendée/,'Coupe de Vendée').replace(/^./,c=>c.toUpperCase());
  return t||'Coupe'; }
// data/resultats.json est produit par scripts/resultats.mjs (GitHub Actions) à partir du site de la FFVB.
let results=null, resShown=1; // au départ : seulement le dernier week-end
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const weekendOf=d=>{ const x=new Date(d+'T12:00'); const k=(x.getDay()+1)%7; x.setDate(x.getDate()-k); return x.toISOString().slice(0,10); }; // samedi de la semaine
function wkLabel(sat){ const a=new Date(sat+'T12:00'), b=new Date(a); b.setDate(a.getDate()+1);
  return a.getMonth()===b.getMonth()?`Week-end du ${a.getDate()}-${b.getDate()} ${MOIS[a.getMonth()]}`:`Week-end du ${a.getDate()} ${MOIS[a.getMonth()]} au ${b.getDate()} ${MOIS[b.getMonth()]}`; }
const cap=t=>String(t||'').toLowerCase().replace(/(^|[\s\-/'(])([a-zà-ÿ])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\S*\d\S*/g,w=>/^\d+(er|e|ème)$/i.test(w)?w.toLowerCase():w.toUpperCase()); // « M15F 4X4 » garde ses majuscules, « 1er » reste en minuscules
function findOpp(m){ const n=norm(m.adversaire).replace(/[^a-z0-9]/g,''), base=n.replace(/\d+$/,'');
  const key=o=>[o.name,...(o.aka||[])].map(x=>norm(x).replace(/[^a-z0-9]/g,''));
  return opps.find(o=>key(o).some(k=>k===n||k===base))
    || (!m.adversaire.includes(' / ')&&m.adversaireClub&&opps.find(o=>o.ffvb===m.adversaireClub)) || null; } // une entente partage le n° d'un club : pas par n°
// derby : match entre deux équipes du club (ex. DF1 contre DF2). L'adversaire devient le nom de notre autre équipe
// (même règle que scripts/resultats.mjs : n° d'équipe FFVB + poule).
const CLUB_NO='0856001', isDerby=m=>!!m&&m.adversaireClub===CLUB_NO;
function clubTeam(poule,name){ const n=(String(name).match(/AIZENAY(?:\s+VOLLEY-BALL)?\s+(\d)/i)||[])[1]; poule=poule||'';
  if(/\(R2\)/.test(name)||poule==='R2M'||poule.startsWith('CM')) return 'Régionale Masculine';
  if(poule==='DMA'||poule.startsWith('B1')) return n?`Départementale Masculine ${n}`:null;
  if(poule==='DFA'||poule.startsWith('A1')) return `Départementale Féminine ${n||1}`;
  if(poule==='8M1'||poule==='181') return 'M18 Masculine';
  if(poule==='18A'||poule==='184') return 'M18 Féminine';
  if(poule==='150') return 'M15 Féminine';
  return null; }
const derbyOpp=m=>m.adversaireEquipe||clubTeam(m.poule,m.adversaire)||cap(m.adversaire);
const oppName=m=>isDerby(m)?derbyOpp(m):cap(m.adversaire);
function oppLogo(m){ if(isDerby(m)) return clubLogoData||DEFAULT_LOGO; const o=findOpp(m); return o&&o.logo; }
async function loadResults(){
  try{ const r=await fetch('data/resultats.json?t='+Date.now(),{cache:'no-store'}); if(!r.ok) throw 0; results=await r.json(); }
  catch(e){ results=results||{matchs:[],maj:null,erreur:true}; }
  drawResults(); }
function drawResults(){ const box=$('resList'); if(!results){ box.innerHTML='<p class="small">Chargement…</p>'; return; }
  const ms=results.matchs||[];
  $('resMaj').textContent=results.maj?`Mis à jour le ${new Date(results.maj).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}`:'';
  if(!ms.length){ box.innerHTML=`<p class="small">${results.erreur?'Impossible de charger les résultats pour le moment.':'Aucun match terminé pour l\'instant.'}</p>`; $('resMore').hidden=true; return; }
  // filtres : équipe, week-end, championnat / coupe
  const teamOf=m=>m.equipe||cap(m.aizenay);
  const fill=(id,vals,label)=>{ const sel=$(id), cur=sel.value; sel.innerHTML=sel.options[0].outerHTML+vals.map(v=>`<option value="${esc(v)}">${esc(label(v))}</option>`).join(''); sel.value=vals.includes(cur)?cur:''; };
  fill('fTeam',[...new Set(ms.map(teamOf))].sort((a,b)=>a.localeCompare(b,'fr')),v=>v);
  fill('fWeek',[...new Set(ms.map(m=>weekendOf(m.date)))],v=>wkLabel(v).replace('Week-end du ',''));
  const fT=$('fTeam').value, fW=$('fWeek').value, fC=$('fComp').value;
  const list=ms.filter(m=>(!fT||teamOf(m)===fT)&&(!fW||weekendOf(m.date)===fW)&&(!fC||(fC==='coupe')===isCup(m)));
  if(!list.length){ box.innerHTML='<p class="small empty">Aucun match ne correspond à ces filtres.</p>'; $('resMore').hidden=true; return; }
  const groups=[]; list.forEach(m=>{ const w=weekendOf(m.date); let g=groups.find(x=>x.w===w); if(!g) groups.push(g={w,list:[]}); g.list.push(m); });
  const many=fT||fW||fC?99:resShown; // avec un filtre, on montre tout ce qui correspond
  const club=clubLogoData||DEFAULT_LOGO, fmtD=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
  box.innerHTML=groups.slice(0,many).map(g=>`<h3 class="wk">${wkLabel(g.w)}</h3>`+g.list.map(m=>{
    const [a,b]=m.score, win=m.forfait?a!=='F'&&a!=='P':+a>+b, lg=oppLogo(m);
    const badge=m.forfait?(win?'Victoire · forfait':'Défaite · forfait'):(win?'Victoire':'Défaite');
    const sets=m.sets.map(([x,y])=>`<span class="${x>y?'sw':''}">${x}-${y}</span>`).join('');
    return `<button type="button" class="res ${win?'win':'loss'}" data-code="${esc(m.code)}">
      <span class="rhead"><span class="rtitle"><b>${esc(m.equipe||cap(m.aizenay))}</b>${norm(m.equipe||'').replace(/[^a-z]/g,'').startsWith(norm(m.competition).replace(/[^a-z]/g,''))?'':`<small>${esc(cap(m.competition))}</small>`}</span><span class="badge">${badge}</span></span>
      <span class="rbody">
        <span class="rside"><img src="${club}" alt=""><span>Griffons</span></span>
        <span class="rmid"><span class="rscore"><span class="${win?'hi':''}">${esc(a)}</span><i>-</i><span class="${win?'':'hi'}">${esc(b)}</span></span><span class="rsets">${sets}</span></span>
        <span class="rside">${lg?`<img src="${lg}" alt="">`:'<span class="nologo">?</span>'}<span>${esc(oppName(m))}</span></span>
      </span>
      <span class="rfoot"><span>${fmtD(m.date)}${m.heure&&m.heure!=='00:00'?' · '+m.heure.replace(':','h'):''}</span><span>${m.domicile?'À domicile':'À l\'extérieur'}${m.salle?' · '+esc(cap(m.salle)):''}</span></span>
    </button>`; }).join('')).join('');
  $('resMore').hidden=groups.length<=many; }
// remplit le studio avec un match FFVB (sans rendu ni interface)
let curMatch=null; // dernier match FFVB importé dans le studio
function fillFromMatch(m){
  curMatch=m; fx={};
  kind='result'; document.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.kind==='result'));
  const t=m.equipe&&teams.find(x=>norm(x.name)===norm(m.equipe));
  if(t) $('team').value=t.id;
  const o=!isDerby(m)&&findOpp(m); if(o){ oppId=o.id; } else { oppId='__free'; $('opp').value=oppName(m); } // derby : notre autre équipe
  $('date').value=m.date; $('cupLabel').value=cupLabel(m);
  const nums=m.score.map(Number).filter(Number.isFinite); bestOf=nums.length&&Math.max(...nums)===2?3:5;
  document.querySelectorAll('[data-bo]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.bo===bestOf));
  for(let i=0;i<5;i++){ const st=m.sets[i]; cell(i,0).value=st?st[0]:''; cell(i,1).value=st?st[1]:''; }
  drawBtn(); drawPicker(); sync(); store(); syncSets(true); return t; }
function applyResult(m){
  const t=fillFromMatch(m); loadOpp().then(render); dSeed++; regenDesc();
  openResults(false);
  toast(t?`${t.name} · match importé`:'Match importé : choisis l\'équipe');
  if(!t) $('team').focus(); }
let resReturn=null, resLoading=Promise.resolve();
function openResults(v){ $('results').hidden=!v; document.body.classList.toggle('noscroll',v);
  if(v){ resShown=1; drawResume(); resReturn=document.activeElement; $('resClose').focus(); if(!results) drawResults(); resLoading=loadResults(); } else if(resReturn&&resReturn.isConnected) resReturn.focus(); }
$('resOpen').addEventListener('click',()=>openResults(true));
$('resClose').addEventListener('click',()=>openResults(false));
$('results').addEventListener('click',e=>{ if(e.target.id==='results') openResults(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('results').hidden) openResults(false); });
$('resMore').addEventListener('click',()=>{ resShown+=1; drawResults(); });
// « + » : publication vierge (pas d'adversaire, pas de score, pas de photo ni de texte, date du jour)
function newBlank(){
  kind='result'; document.querySelectorAll('[data-kind]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.kind==='result'));
  matchPhoto=null; $('photo').value=''; oppId=null; $('opp').value='';
  $('date').value=new Date().toISOString().slice(0,10); $('cupLabel').value='';
  for(let i=0;i<5;i++){ cell(i,0).value=''; cell(i,1).value=''; }
  texts=[]; activeText=null; adjusting=false; fx={}; drawTextList(); curMatch=null; $('dText').value='';
  drawBtn(); drawPicker(); sync(); store(); setBestOf(5); openMatch(true); loadOpp().then(render);
  openResults(false); toast('Nouvelle publication : remplis le match'); }
$('newBlank').addEventListener('click',newBlank);
['fTeam','fWeek','fComp'].forEach(id=>$(id).addEventListener('change',drawResults));
$('resList').addEventListener('click',e=>{ const b=e.target.closest('.res'); if(!b) return; const m=results.matchs.find(x=>x.code===b.dataset.code); if(m) applyResult(m); });

// ---------- description Instagram ----------
// js/description.js écrit le texte (modèles inspirés des posts du club) ; ici on lui donne les matchs.
function descMatch({team,opp,sets,m,cup,date}){ let a=0,b=0; sets.forEach(([x,y])=>x>y?a++:b++);
  let win=a>b; const forfait=!!(m&&m.forfait); if(forfait) win=m.score[0]!=='F'&&m.score[0]!=='P';
  return {team,opp,a,b,win,forfait,derby:!!(m&&m.adversaireClub==='0856001'),cup:cup||'',sets,date,home:m?!!m.domicile:null}; } // home : inconnu (null) en saisie manuelle
function studioMatch(){ return descMatch({team:curTeam().name||'nos Griffons',opp:curOpp().name||'l\'adversaire',sets:parseSets($('sets').value),
  m:curMatch&&curMatch.date===$('date').value?curMatch:null,cup:$('cupLabel').value.trim(),date:$('date').value}); }
// copie la description juste avant le partage : Instagram ignore le texte envoyé avec les images,
// il suffit ensuite d'appuyer longuement > Coller dans la légende
function copyForShare(t){ t=(t||'').trim(); if(!t) return false;
  const fallback=()=>{ const ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(_){} ta.remove(); };
  try{ navigator.clipboard.writeText(t).catch(fallback); }catch(e){ fallback(); }
  setTimeout(()=>toast('Description copiée : colle-la dans Instagram'),300); return true; }
async function copyText(t){ try{ await navigator.clipboard.writeText(t); }catch(e){ const ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(_){} ta.remove(); } toast('Description copiée : colle-la dans Instagram'); }
let dSeed=1;
function regenDesc(){ const m=studioMatch(); $('dText').value=m.sets.length?Description.caption([m],{seed:dSeed,tags:$('dTags').checked}):''; }
$('dAgain').addEventListener('click',()=>{ dSeed++; regenDesc(); if(!$('dText').value) toast('Remplis d\'abord le score du match'); });
$('dTags').addEventListener('change',regenDesc);
$('dCopy').addEventListener('click',()=>{ if(!$('dText').value.trim()) regenDesc(); if($('dText').value.trim()) copyText($('dText').value); else toast('Remplis d\'abord le score du match'); });

// ---------- série du week-end ----------
// « Tout le week-end » : photo match par match (Suivant), puis vue d'ensemble (post / story),
// retouche d'un visuel dans le studio, et « Tout télécharger ». Les photos restent sur l'appareil.
let series=null; // {items:[{m,skip,snap,url,blob}], i, editing}
const clone=o=>JSON.parse(JSON.stringify(o));
function takeSnap(){ return {team:$('team').value, oppId, oppFree:$('opp').value, date:$('date').value, cup:$('cupLabel').value, bestOf,
  cells:[0,1,2,3,4].map(i=>[cell(i,0).value,cell(i,1).value]), matchPhoto, adj:{...adj}, texts:clone(texts), fx:clone(fx)}; }
async function restoreSnap(sn){
  $('team').value=sn.team; oppId=sn.oppId; $('opp').value=sn.oppFree; $('date').value=sn.date; $('cupLabel').value=sn.cup;
  bestOf=sn.bestOf; document.querySelectorAll('[data-bo]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.bo===bestOf));
  sn.cells.forEach(([x,y],i)=>{ cell(i,0).value=x; cell(i,1).value=y; });
  matchPhoto=sn.matchPhoto; $('photo').value=''; texts=clone(sn.texts); fx=clone(sn.fx||{}); activeText=null; adjusting=false;
  drawBtn(); drawPicker(); sync(); drawTextList(); syncMoveUI(); syncSets(true); await loadOpp();
  adjPhoto=await currentPhoto(); adj={...sn.adj}; }
const itemName=it=>`resultat-${slug(teams.find(t=>t.id===it.snap.team)?.name||'equipe')}-${slug(it.m.adversaire)}-${it.m.date}.jpg`;
function weekendCodes(){ const codes=[]; let seen=0; // matchs du 1er week-end affiché (filtres compris)
  for(const el of $('resList').children){ if(el.tagName==='H3'){ if(seen++) break; } else if(el.dataset.code) codes.push(el.dataset.code); } return codes; }
// la série est gardée dans le navigateur (IndexedDB, photos comprises) : ✕ ou un rechargement ne la perdent pas
const SERIES_KEY='__series';
function saveSeries(){ if(!series) return; const data={label:series.label,i:series.i,step:series.step||1,H,seed:series.seed,desc:series.desc,descEdited:series.descEdited,
    items:series.items.map(it=>({m:it.m,skip:it.skip,snap:it.snap?{...it.snap,matchPhoto:it.snap.matchPhoto?it.snap.matchPhoto.src:null}:null}))};
  idb.put(SERIES_KEY,JSON.stringify(data)); }
async function savedSeries(){ try{ const v=await idb.get(SERIES_KEY); return v?JSON.parse(v):null; }catch(e){ return null; } }
async function dropSeries(){ await idb.del(SERIES_KEY); series=null; drawResume(); }
async function drawResume(){ const sv=await savedSeries(); $('resSeries').hidden=!sv; if(sv) $('resSeriesLbl').textContent=sv.label.replace('Week-end du ','Week-end ')+` · ${sv.items.filter(x=>!x.skip).length} visuel(s)`; }
async function resumeSeries(sv){
  for(const it of sv.items) if(it.snap&&it.snap.matchPhoto) it.snap.matchPhoto=await img(it.snap.matchPhoto);
  series={items:sv.items,i:sv.i||0,editing:null,label:sv.label,step:sv.step,seed:sv.seed,desc:sv.desc,descEdited:sv.descEdited};
  if(sv.H&&sv.H!==H){ H=sv.H; document.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.fmt===H)); }
  openResults(false); $('series').hidden=false; document.body.classList.add('noscroll'); $('serTitle').textContent=series.label.replace('Week-end du ','Week-end ');
  if(sv.step===2) overview(); else { showStep(1); showItem(series.i); } }
$('resResume').addEventListener('click',async()=>{ const sv=await savedSeries(); if(sv){ await resumeSeries(sv); $('accueil').hidden=true; } }); // le bandeau est sur l'accueil (Résultats)
$('resDrop').addEventListener('click',()=>{ dropSeries(); toast('Série supprimée'); });
$('serDrop').addEventListener('click',()=>{ $('series').hidden=true; document.body.classList.remove('noscroll'); $('serBar').hidden=true; dropSeries(); toast('Série supprimée'); });
async function startSeries(){
  const codes0=weekendCodes(); if(codes0.length){ const sv=await savedSeries(); // même week-end déjà en cours : on reprend
    if(sv&&sv.label===wkLabel(weekendOf(results.matchs.find(x=>x.code===codes0[0]).date))) return resumeSeries(sv); }
  return newSeries(); }
function newSeries(){
  const codes=weekendCodes(); if(!codes.length){ toast('Aucun match à préparer'); return; }
  series={items:codes.map(c=>({m:results.matchs.find(x=>x.code===c),skip:false,snap:null})),i:0,editing:null,
    label:wkLabel(weekendOf(results.matchs.find(x=>x.code===codes[0]).date))};
  openResults(false); $('series').hidden=false; document.body.classList.add('noscroll'); $('serTitle').textContent=series.label.replace('Week-end du ','Week-end ');
  showStep(1); showItem(0); }
function showStep(n){ $('serStep1').hidden=n!==1; $('serStep2').hidden=n!==2; if(series) series.step=n; }
async function showItem(i){ series.i=i; const it=series.items[i];
  if(!it.snap){ fillFromMatch(it.m); matchPhoto=null; texts=[]; activeText=null; adjusting=false; drawTextList(); adj={z:1,dx:0,dy:0}; adjPhoto=null; await loadOpp(); it.snap=takeSnap(); }
  else await restoreSnap(it.snap);
  await render(); it.snap=takeSnap(); $('serPrev').src=$('out').src;
  const [a,b]=it.m.score, team=teams.find(t=>t.id===it.snap.team);
  $('serCount').textContent=`Match ${i+1} / ${series.items.length}`;
  $('serTeam').textContent=team?team.name:cap(it.m.aizenay);
  $('serLine').textContent=`${it.m.domicile?'contre':'chez'} ${cap(it.m.adversaire)} · ${a} - ${b}`;
  const hasDef=!!teamPhoto(team);
  $('serDef').hidden=!hasDef; $('serNoDef').hidden=hasDef;
  $('serDef').setAttribute('aria-pressed',!it.snap.matchPhoto); $('serImp').classList.toggle('on',!!it.snap.matchPhoto);
  $('serSkip').textContent=it.skip?'Reprendre ce match':'Ignorer ce match'; $('serStep1').classList.toggle('skipped',it.skip);
  $('serEdit').disabled=!!it.skip; $('serBackBtn').hidden=i===0; $('serNext').textContent=i===series.items.length-1?'Voir tout':'Suivant'; saveSeries(); }
$('serDef').addEventListener('click',async()=>{ matchPhoto=null; adjPhoto=null; await render(); series.items[series.i].snap=takeSnap(); await showItem(series.i); });
$('serFile').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return; matchPhoto=await img(await shrink(f,1920)); adj={z:1,dx:0,dy:0}; e.target.value=''; await showItemRefresh(); });
async function showItemRefresh(){ const it=series.items[series.i]; adjPhoto=await currentPhoto(); it.snap=takeSnap(); await showItem(series.i); }
$('serSkip').addEventListener('click',()=>{ const it=series.items[series.i]; it.skip=!it.skip; if(it.skip&&series.i<series.items.length-1) showItem(series.i+1); else showItem(series.i); });
$('serBackBtn').addEventListener('click',()=>{ if(series.i>0) showItem(series.i-1); });
$('serNext').addEventListener('click',()=>{ if(series.i<series.items.length-1) showItem(series.i+1); else overview(); });
async function overview(){ showStep(2); const live=series.items.filter(x=>!x.skip);
  document.querySelectorAll('[data-sfmt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sfmt===H));
  $('serGrid').innerHTML='<p class="small">Préparation des visuels…</p>';
  for(const it of live){ await restoreSnap(it.snap); await render(); it.url=$('out').src; it.blob=lastBlob; }
  $('serGrid').innerHTML=live.length?live.map(it=>{ const k=series.items.indexOf(it), team=teams.find(t=>t.id===it.snap.team);
    return `<button type="button" class="sthumb" data-k="${k}"><img src="${it.url}" alt=""><span><b>${esc(team?team.name:cap(it.m.aizenay))}</b><small>${esc(cap(it.m.adversaire))} · ${esc(it.m.score.join(' - '))}</small></span><i>✎ Retoucher</i></button>`; }).join('')
    :'<p class="small">Tous les matchs sont ignorés.</p>';
  $('serAll').disabled=!live.length; $('serAll').textContent=live.length>1?`Tout télécharger (${live.length})`:'Télécharger';
  if(!series.descEdited) regenSeriesDesc(); else $('sText').value=series.desc||''; saveSeries(); }
function seriesMatches(){ return series.items.filter(x=>!x.skip).map(it=>{ const sn=it.snap, o=opps.find(x=>x.id===sn.oppId), t=teams.find(x=>x.id===sn.team);
  const sets=sn.cells.map(([x,y])=>[+x,+y]).filter(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&(x||y)&&x!==y);
  return descMatch({team:t?t.name:cap(it.m.aizenay),opp:o?o.name:(sn.oppFree||cap(it.m.adversaire)),sets,m:it.m,cup:sn.cup,date:it.m.date}); }); }
function regenSeriesDesc(){ series.seed=series.seed||1; series.desc=Description.caption(seriesMatches(),{seed:series.seed,detail:$('sDetail').checked,tags:$('sTags').checked}); $('sText').value=series.desc; }
$('sAgain').addEventListener('click',()=>{ series.seed=(series.seed||1)+1; series.descEdited=false; regenSeriesDesc(); saveSeries(); });
['sDetail','sTags'].forEach(id=>$(id).addEventListener('change',()=>{ series.descEdited=false; regenSeriesDesc(); saveSeries(); }));
$('sText').addEventListener('input',()=>{ series.desc=$('sText').value; series.descEdited=true; saveSeries(); });
$('sCopy').addEventListener('click',()=>{ if($('sText').value.trim()) copyText($('sText').value); });
document.querySelectorAll('[data-sfmt]').forEach(b=>b.addEventListener('click',()=>{ H=+b.dataset.sfmt; document.querySelectorAll('[data-fmt]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.fmt===H)); overview(); }));
$('serBack').addEventListener('click',()=>{ showStep(1); showItem(0); });
// retoucher un visuel dans le studio, puis revenir à la série
// from = 1 : depuis le pas-à-pas (« Modifier »), on y revient ; sinon depuis la vue d'ensemble
async function editItem(k,from){ series.editing=k; series.editFrom=from; $('series').hidden=true; document.body.classList.remove('noscroll');
  await restoreSnap(series.items[k].snap); await render(); curMatch=series.items[k].m; regenDesc();
  const live=series.items.filter(x=>!x.skip);
  $('serBarN').textContent=from===1?`${k+1} / ${series.items.length}`:`${live.indexOf(series.items[k])+1} / ${live.length}`; $('serBar').hidden=false; window.scrollTo({top:0,behavior:'smooth'}); }
$('serGrid').addEventListener('click',e=>{ const b=e.target.closest('.sthumb'); if(b) editItem(+b.dataset.k,2); });
$('serEdit').addEventListener('click',()=>{ if(series&&!series.items[series.i].skip) editItem(series.i,1); });
$('serReturn').addEventListener('click',()=>{ if(!series||series.editing==null) return; series.items[series.editing].snap=takeSnap(); series.editing0=series.editing; series.editing=null;
  activeText=null; adjusting=false; drawTextList(); syncMoveUI(); $('serBar').hidden=true; $('series').hidden=false; document.body.classList.add('noscroll');
  const k=series.editing0, from=series.editFrom; series.editFrom=null; if(from===1){ showStep(1); showItem(k); } else overview(); });
$('serClose').addEventListener('click',()=>{ saveSeries(); $('series').hidden=true; document.body.classList.remove('noscroll'); series=null; toast('Série gardée : reprends-la depuis Accueil › Résultats'); });
// tout télécharger : partage groupé sur téléphone (→ Photos), .zip sur ordinateur
$('serAll').addEventListener('click',()=>{ const live=series.items.filter(x=>!x.skip&&x.blob); if(!live.length) return; copyForShare($('sText').value);
  const files=live.map(it=>new File([it.blob],itemName(it),{type:'image/jpeg'}));
  if(isTouch()&&navigator.canShare&&navigator.canShare({files})){ navigator.share({files}).catch(e=>{ if(e&&e.name==='AbortError') return; zipDownload(live); }); return; }
  zipDownload(live); });
async function zipDownload(live){ const files=[]; for(const it of live) files.push({name:itemName(it),data:new Uint8Array(await it.blob.arrayBuffer())});
  const u=URL.createObjectURL(zipStore(files)); const a=document.createElement('a'); a.href=u; a.download=`visuels-${slug(series.label)}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),8000); toast(`${files.length} visuels téléchargés (.zip)`); }
// .zip sans compression (les JPEG sont déjà compressés)
const CRC=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
const crc32=d=>{ let c=0xFFFFFFFF; for(let i=0;i<d.length;i++) c=CRC[(c^d[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
function zipStore(files){ const enc=new TextEncoder(), parts=[], central=[]; let off=0;
  for(const f of files){ const name=enc.encode(f.name), crc=crc32(f.data), h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint32(14,crc,true); h.setUint32(18,f.data.length,true); h.setUint32(22,f.data.length,true); h.setUint16(26,name.length,true);
    parts.push(h,name,f.data);
    const c=new DataView(new ArrayBuffer(46)); c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x0800,true); c.setUint32(16,crc,true); c.setUint32(20,f.data.length,true); c.setUint32(24,f.data.length,true); c.setUint16(28,name.length,true); c.setUint32(42,off,true);
    central.push(c,name); off+=30+name.length+f.data.length; }
  const size=central.reduce((n,x)=>n+x.byteLength,0), e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true); e.setUint32(12,size,true); e.setUint32(16,off,true);
  return new Blob([...parts,...central,e],{type:'application/zip'}); }
$('serStart').addEventListener('click',startSeries);

// ---------- planning du week-end ----------
// Matchs à venir (data/resultats.json → aVenir) : une image par jour, matchs à domicile puis à l'extérieur.
// Même charte que les visuels de résultat (fond, titres usés, plaques, vagues), sans photo.
let plan=null; // {weeks:[{key,days:[{date,matches}]}], w, imgs:[{date,url,blob}], seed}
const JOUR=['DIMANCHE','LUNDI','MARDI','MERCREDI','JEUDI','VENDREDI','SAMEDI'], MOISU=['JANVIER','FÉVRIER','MARS','AVRIL','MAI','JUIN','JUILLET','AOÛT','SEPTEMBRE','OCTOBRE','NOVEMBRE','DÉCEMBRE'];
// un match du lundi au samedi va avec le samedi qui suit, un match du dimanche avec la veille
const planWeekend=d=>{ const x=new Date(d+'T12:00'), k=x.getDay(); x.setDate(x.getDate()+(k===0?-1:6-k)); return x.toISOString().slice(0,10); };
const hh=h=>(h||'').replace(':','H');
function planMatch(m){ if(isDerby(m)) return {...m, team:m.equipe||cap(m.aizenay), opp:derbyOpp(m), logo:clubLogoData||DEFAULT_LOGO, derby:true, cup:isCup(m)?cupLabel(m):'', salleC:cap(m.salle)};
  const o=findOpp(m), cup=isCup(m)?cupLabel(m):'';
  const num=(m.adversaire.match(/\s(\d)\s*(\(.*\))?$/)||[])[1]; // « LES SABLES VOLLEY VENDEE 2 », « LA ROCHE 4 (Dép) » : on garde le n° d'équipe
  const opp=o?o.name+(num&&!o.name.endsWith(' '+num)?' '+num:''):cap(m.adversaire);
  return {...m, team:m.equipe||cap(m.aizenay), opp, logo:o&&o.logo, cup, salleC:cap(m.salle)}; }
function buildWeeks(){ const today=new Date().toISOString().slice(0,10), weeks=[];
  const seen=new Set(); // un derby apparaît parfois deux fois dans l'export FFVB (une fois par équipe)
  (results.aVenir||[]).filter(m=>m.date>=today&&!seen.has(m.code)&&seen.add(m.code)).forEach(m=>{ const k=planWeekend(m.date); let w=weeks.find(x=>x.key===k); if(!w) weeks.push(w={key:k,days:[]});
    let d=w.days.find(x=>x.date===m.date); if(!d) w.days.push(d={date:m.date,matches:[]}); d.matches.push(planMatch(m)); });
  weeks.forEach(w=>{ w.days.sort((a,b)=>a.date.localeCompare(b.date)); w.days.forEach(d=>d.matches.sort((a,b)=>a.heure.localeCompare(b.heure))); });
  return weeks.sort((a,b)=>a.key.localeCompare(b.key)); }
function txtA(t,x,y,size,color,align='left',maxW=9999){ ctx.save(); ctx.fillStyle=color; ctx.textAlign=align; const s=fit(ctx,t,maxW,size,'Anton'); ctx.font=`${s}px Anton`; ctx.fillText(t,x,y); ctx.restore(); }
function txtB(t,x,y,size,color,align='left',maxW=9999){ ctx.save(); ctx.fillStyle=color; ctx.textAlign=align; let s=size; do{ ctx.font=`600 ${s}px Barlow`; if(ctx.measureText(t).width<=maxW) break; s-=1; }while(s>12); ctx.fillText(t,x,y); ctx.restore(); }
function hexFill(P,color,shadow){ ctx.save(); if(shadow){ ctx.shadowColor='rgba(0,0,0,.3)'; ctx.shadowBlur=16; ctx.shadowOffsetY=5; } ctx.fillStyle=color; ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fill(); ctx.restore(); }
function platePath(y,h,x0=60,x1=1020){ const t=h*.42; return [[x0,y+h/2],[x0+t,y],[x1-t,y],[x1,y+h/2],[x1-t,y+h],[x0+t,y+h]]; }
function drawDay(day,imgs,Hc=1350){ const W2=W; cv.width=W2; cv.height=Hc;
  const top=Hc>1350?190:0, bottom=Hc>1350?Hc-330:1240; // story : on laisse libres le haut et le bas (zones d'Instagram)
  // fond du visuel résultat sans photo
  const g=ctx.createLinearGradient(0,0,0,Hc); g.addColorStop(0,'#2c6f93'); g.addColorStop(1,'#123049'); ctx.fillStyle=g; ctx.fillRect(0,0,W,Hc);
  ctx.save(); ctx.globalAlpha=.08; ctx.strokeStyle='#fff'; ctx.lineWidth=3; for(let i=-Hc;i<W;i+=60){ ctx.beginPath(); ctx.moveTo(i,0); ctx.lineTo(i+Hc/2,Hc); ctx.stroke(); } ctx.restore();
  const t=ctx.createLinearGradient(0,0,0,300+top); t.addColorStop(0,'rgba(0,0,0,.35)'); t.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=t; ctx.fillRect(0,0,W,300+top);
  waves(Hc-1350);
  const x=new Date(day.date+'T12:00');
  if(clubLogo){ ctx.save(); ctx.shadowColor='rgba(0,0,0,.35)'; ctx.shadowBlur=14; ctx.shadowOffsetY=4; contain(clubLogo,100,96+top,150,150); ctx.restore(); } // logo du club, en haut à gauche
  grunge('PLANNING',W/2,186+top,120,'center',900);
  grunge(`${JOUR[x.getDay()]} ${x.getDate()} ${MOISU[x.getMonth()]}`,W/2,262+top,56,'center',800,C.yel);
  ctx.fillStyle='#fff'; ctx.fillRect(417,300+top,242,6); ctx.fillRect(384,321+top,310,6);
  // blocs : à domicile puis à l'extérieur
  const home=day.matches.filter(m=>m.domicile), away=day.matches.filter(m=>!m.domicile), groups=[[home,true],[away,false]].filter(g=>g[0].length);
  const n=day.matches.length, heads=groups.length*78, gap=n>5?14:22, y0=360+top, room=bottom-y0-heads-groups.length*16;
  const h=Math.max(78,Math.min(n<=2?170:130,Math.floor((room-gap*(n-1))/n))), k=h/120;
  let y=y0+Math.max(0,(room-(n*h+gap*(n-1)))/(n<=2?2:3));
  groups.forEach(([list,isHome])=>{ const salles=[...new Set(list.map(m=>m.salleC).filter(Boolean))];
    const title=isHome?'À DOMICILE'+(salles.length===1?' · '+salles[0].toUpperCase():''):'À L’EXTÉRIEUR';
    hexFill([[60,y+29],[86,y],[700,y],[726,y+29],[700,y+58],[86,y+58]],isHome?C.yel:C.sky,true);
    txtA(title,104,y+44,34,isHome?C.navy:'#fff','left',580); y+=78;
    list.forEach(m=>{ const cy=y+h/2; plateDraw(platePath(y,h));
      txtA(hh(m.heure),110,cy+24*k,Math.round(64*k),C.navy,'left',200*k);
      const tx=110+Math.max(190,215*k);
      txtA(m.team.toUpperCase(),tx,cy-4*k-(m.cup?6:0),Math.round(36*k),C.navy,'left',820-tx);
      const sub=(m.derby?'Derby · ':'')+(m.domicile?'vs ':'chez ')+m.opp+(!m.domicile||salles.length!==1?'  ·  '+m.salleC:'');
      txtB(sub,tx,cy+28*k-(m.cup?6:0),Math.round(23*k),'#5a6774','left',820-tx);
      if(m.cup) txtB('🏆 '+m.cup,tx,cy+28*k+Math.round(22*k),Math.round(19*k),'#c58f12','left',820-tx);
      if(m.logo&&imgs[m.logo]) contain(imgs[m.logo],915,cy,100*k,88*k);
      y+=h+gap; });
    y+=16; });
  grunge('ALLEZ LES GRIFFONS !',W-24,Hc>1350?Hc-280:1300,52,'right',380);
  const url=cv.toDataURL('image/jpeg',.93); return {date:day.date,url,blob:dataUrlBlob(url)}; }
function plateDraw(P){ ctx.save(); ctx.shadowColor='rgba(0,0,0,.25)'; ctx.shadowBlur=16; ctx.shadowOffsetY=5; ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fillStyle='#fff'; ctx.fill(); ctx.restore();
  const g=ctx.createLinearGradient(P[0][0],P[1][1],P[3][0],P[4][1]); g.addColorStop(0,C.sky); g.addColorStop(.45,'#9fdcef'); g.addColorStop(.55,C.yel); g.addColorStop(1,C.yel);
  ctx.save(); ctx.lineWidth=7; ctx.strokeStyle=g; ctx.lineJoin='miter'; ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.stroke(); ctx.restore(); }
async function drawPlanning(){ const w=plan.weeks[plan.w]; $('plWeek').textContent=w?wkLabel(w.key):'Aucun match à venir';
  $('plPrev').disabled=plan.w<=0; $('plNext').disabled=plan.w>=plan.weeks.length-1;
  if(!w){ $('plGrid').innerHTML='<p class="small">Aucun match à venir pour le moment.</p>'; $('plAll').disabled=true; $('plText').value=''; return; }
  $('plGrid').innerHTML='<p class="small">Préparation des visuels…</p>';
  if(!clubLogo) await loadClubLogo();
  const logos={}; for(const d of w.days) for(const m of d.matches) if(m.logo&&!logos[m.logo]) logos[m.logo]=await img(m.logo);
  const savedH=H; plan.imgs=w.days.map(d=>drawDay(d,logos,plan.fmt)); H=savedH; render(); // le studio retrouve son visuel
  $('plGrid').classList.toggle('story',plan.fmt>1350);
  $('plGrid').innerHTML=plan.imgs.map((im,i)=>`<figure class="plimg" data-i="${i}" title="Agrandir"><img src="${im.url}" alt="Planning du ${dmy(im.date)}"><figcaption>${JOUR[new Date(im.date+'T12:00').getDay()].toLowerCase()} · ${w.days[i].matches.length} match${w.days[i].matches.length>1?'s':''}</figcaption></figure>`).join('');
  $('plAll').disabled=false; $('plAll').textContent=plan.imgs.length>1?`Tout télécharger (${plan.imgs.length})`:'Télécharger';
  regenPlanDesc(); if(!$('plView').hidden) showPlanView(); }
function regenPlanDesc(){ const w=plan.weeks[plan.w]; if(!w) return;
  const list=w.days.flatMap(d=>d.matches).map(m=>({team:m.team,opp:m.opp,date:m.date,heure:m.heure,home:m.domicile,salle:m.salleC,cup:m.cup,derby:m.derby}));
  $('plText').value=Description.planning(list,{seed:plan.seed,tags:$('plTags').checked}); }
async function openPlanning(){ // la page s'affiche tout de suite, même si les matchs chargent encore
  $('planning').hidden=false; openResults(false); openHome(false); document.body.classList.add('noscroll');
  if(!results){ $('plAll').disabled=true; $('plPrev').disabled=$('plNext').disabled=true; $('plWeek').textContent='Chargement…'; $('plGrid').innerHTML='<p class="small">Chargement des matchs…</p>'; $('plText').value=''; await loadResults(); }
  plan={weeks:buildWeeks(),w:0,imgs:[],seed:1,fmt:(plan&&plan.fmt)||1350,view:0}; syncPlanFmt(); await drawPlanning(); }
$('plStart').addEventListener('click',openPlanning);
$('plClose').addEventListener('click',()=>{ $('planning').hidden=true; document.body.classList.remove('noscroll'); });
$('plPrev').addEventListener('click',()=>{ if(plan.w>0){ plan.w--; drawPlanning(); } });
$('plNext').addEventListener('click',()=>{ if(plan.w<plan.weeks.length-1){ plan.w++; drawPlanning(); } });
$('plAgain').addEventListener('click',()=>{ plan.seed++; regenPlanDesc(); });
$('plTags').addEventListener('change',regenPlanDesc);
$('plCopy').addEventListener('click',()=>{ if($('plText').value.trim()) copyText($('plText').value); });
$('plAll').addEventListener('click',()=>{ if(!plan||!plan.imgs.length) return; copyForShare($('plText').value);
  const files=plan.imgs.map(planFile);
  if(isTouch()&&navigator.canShare&&navigator.canShare({files})){ navigator.share({files}).catch(e=>{ if(e&&e.name==='AbortError') return; planZip(files); }); return; }
  planZip(files); });
const planFile=im=>new File([im.blob],`planning-${slug(JOUR[new Date(im.date+'T12:00').getDay()])}-${im.date}${plan.fmt>1350?'-story':''}.jpg`,{type:'image/jpeg'});
// format post / story de tous les visuels du planning (sur la page et dans l'aperçu agrandi)
function syncPlanFmt(){ document.querySelectorAll('[data-pfmt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pfmt===plan.fmt)); }
document.querySelectorAll('[data-pfmt]').forEach(b=>b.addEventListener('click',()=>{ if(!plan||plan.fmt===+b.dataset.pfmt) return; plan.fmt=+b.dataset.pfmt; syncPlanFmt(); drawPlanning(); }));
// clic sur un visuel : aperçu agrandi
function showPlanView(){ const im=plan.imgs[plan.view]; if(!im){ closePlanView(); return; }
  const n=plan.imgs.length; $('pvImg').src=im.url; $('pvImg').alt='Planning du '+dmy(im.date);
  $('pvName').textContent=`${JOUR[new Date(im.date+'T12:00').getDay()].toLowerCase()} ${dmy(im.date)}`+(n>1?` · ${plan.view+1}/${n}`:'');
  $('pvPrev').hidden=$('pvNext').hidden=n<2; $('pvPrev').disabled=plan.view<=0; $('pvNext').disabled=plan.view>=n-1; }
function closePlanView(){ $('plView').hidden=true; }
$('plGrid').addEventListener('click',e=>{ const f=e.target.closest('.plimg'); if(!f) return; plan.view=+f.dataset.i; $('plView').hidden=false; showPlanView(); });
$('pvClose').addEventListener('click',closePlanView);
$('plView').addEventListener('click',e=>{ if(e.target===$('plView')||e.target.classList.contains('pvstage')) closePlanView(); });
$('pvPrev').addEventListener('click',()=>{ if(plan.view>0){ plan.view--; showPlanView(); } });
$('pvNext').addEventListener('click',()=>{ if(plan.view<plan.imgs.length-1){ plan.view++; showPlanView(); } });
document.addEventListener('keydown',e=>{ if($('plView').hidden) return; if(e.key==='Escape') closePlanView(); if(e.key==='ArrowLeft') $('pvPrev').click(); if(e.key==='ArrowRight') $('pvNext').click(); });
$('pvSave').addEventListener('click',()=>{ const im=plan.imgs[plan.view]; if(!im) return; copyForShare($('plText').value); const f=planFile(im), files=[f];
  if(isTouch()&&navigator.canShare&&navigator.canShare({files})){ navigator.share({files}).catch(e=>{ if(e&&e.name==='AbortError') return; saveBlob(f); }); return; }
  saveBlob(f); });
async function planZip(files){ if(files.length===1){ saveBlob(files[0]); return; }
  const z=[]; for(const f of files) z.push({name:f.name,data:new Uint8Array(await f.arrayBuffer())});
  const u=URL.createObjectURL(zipStore(z)); const a=document.createElement('a'); a.href=u; a.download=`planning-${plan.weeks[plan.w].key}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),8000); toast(`${files.length} visuels téléchargés (.zip)`); }
function saveBlob(file){ const u=URL.createObjectURL(file); const a=document.createElement('a'); a.href=u; a.download=file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }

// ---------- jour de match ----------
// Une story 1080×1920 par match à domicile : « MATCH DAY » en contour, 1 ou 2 joueurs détourés,
// puis « JOUR DE MATCH », les deux logos, l'équipe et la date / l'heure / la salle.
// Banque de joueurs détourés par équipe (assets/joueurs/…) + photos importées (gardées sur le téléphone).
const JDM_BANK={'regionale masculine':{dir:'assets/joueurs/regionale-masculine/',n:12},'departementale feminine 1':{dir:'assets/joueurs/departementale-feminine-1/',n:11},'departementale feminine 2':{dir:'assets/joueurs/departementale-feminine-2/',n:6},'departementale masculine 2':{dir:'assets/joueurs/departementale-masculine-2/',n:18},'departementale masculine 3':{dir:'assets/joueurs/departementale-masculine-3/',n:6},'m15 feminine':{dir:'assets/joueurs/m15-feminine/',n:13}};
const JH=1920, jcv=$('jdCanvas'), jx=jcv.getContext('2d');
let jd=null; // {weeks, w, m, picks:{code:[{key,cx,bottom,h}]}, act, seed, bank:[{key,src}], imgs:{key:Image}, logos:{}}
const bankKey=t=>norm(t).trim();
const jdSeed=s=>{ let h=0; for(const ch of String(s)) h=(h*31+ch.charCodeAt(0))>>>0; return h; };
function jdWeeks(){ return buildWeeks().map(w=>({key:w.key,list:w.days.flatMap(d=>d.matches.filter(m=>m.domicile))})).filter(w=>w.list.length); }
async function openJdm(){ $('jdm').hidden=false; openResults(false); openHome(false); document.body.classList.add('noscroll');
  if(!results){ $('jdWeek').textContent='Chargement…'; $('jdPrev').disabled=$('jdNext').disabled=true; $('jdList').innerHTML='<p class="small">Chargement des matchs…</p>'; $('jdEdit').hidden=true; await loadResults(); }
  if(!clubLogo) await loadClubLogo();
  jd={weeks:jdWeeks(),w:0,m:null,picks:(jd&&jd.picks)||{},act:0,seed:1,bank:[],imgs:(jd&&jd.imgs)||{},logos:(jd&&jd.logos)||{}}; drawJdList(); }
function drawJdList(){ const w=jd.weeks[jd.w]; $('jdWeek').textContent=w?wkLabel(w.key):'Aucun match à domicile';
  $('jdPrev').disabled=jd.w<=0; $('jdNext').disabled=jd.w>=jd.weeks.length-1;
  if(!w){ $('jdList').innerHTML='<p class="small">Aucun match à domicile à venir pour le moment.</p>'; $('jdEdit').hidden=true; return; }
  const fd=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
  $('jdList').innerHTML=w.list.map(m=>`<button type="button" class="jdm-m" data-code="${esc(m.code)}" aria-pressed="${!!(jd.m&&jd.m.code===m.code)}"><b class="hr">${esc(hh(m.heure))}</b><span><b>${esc(m.team)}</b><small>${esc(fd(m.date))} · vs ${esc(m.opp)}</small></span>${m.logo?`<img src="${esc(m.logo)}" alt="">`:''}</button>`).join('');
  if(!jd.m||!w.list.some(m=>m.code===jd.m.code)) selectJdMatch(w.list[0],true); }
async function jdLoad(src){ if(!jd.imgs[src]) jd.imgs[src]=await img(src); return jd.imgs[src]; }
async function jdBankFor(team,grp){ const b=JDM_BANK[bankKey(team)], out=[];
  if(b) for(let i=1;i<=b.n;i++){ const src=b.dir+String(i).padStart(2,'0')+'.webp'; out.push({key:src,src,grp}); }
  const pre=`__jdm:${slug(team)}:`, all=await idb.all(); for(const k in all) if(k.startsWith(pre)) out.push({key:k,src:all[k],own:1,grp});
  return out; }
// placement par défaut : un joueur centré, ou deux côte à côte
function jdPlace(list){ return list.map((p,i)=>{ const im=jd.imgs[p.src]; if(!im) return null; const r=im.width/im.height;
  const [cx,bottom,mw,mh]=list.length===1?[540,1430,1150,1150]:(i===0?[290,1390,620,1100]:[790,1430,620,1150]);
  const h=Math.min(mh,mw/r); return {key:p.key,src:p.src,cx,bottom,h}; }).filter(Boolean); }
async function selectJdMatch(m,quiet){ jd.m=m; document.querySelectorAll('.jdm-m').forEach(b=>b.setAttribute('aria-pressed',b.dataset.code===m.code));
  $('jdEdit').hidden=false;
  // derby : photos des deux équipes (une de chaque par défaut)
  jd.bank=m.derby?[...await jdBankFor(m.team,shortTeam(m.team)),...(await jdBankFor(m.opp,shortTeam(m.opp))).filter(p=>!p.own)]:await jdBankFor(m.team);
  $('jdNoBank').hidden=jd.bank.some(p=>!p.own);
  if(!jd.picks[m.code]){ const sets=m.derby?[jd.bank.filter(p=>!p.own&&p.grp===shortTeam(m.team)),jd.bank.filter(p=>!p.own&&p.grp===shortTeam(m.opp))]:[jd.bank.filter(p=>!p.own)];
    const chosen=sets.filter(l=>l.length).map(l=>l[jdSeed(m.code)%l.length]);
    for(const c of chosen) await jdLoad(c.src); jd.picks[m.code]=jdPlace(chosen); }
  for(const p of jd.picks[m.code]) await jdLoad(p.src);
  if(m.logo&&!jd.logos[m.logo]) jd.logos[m.logo]=await img(m.logo);
  try{ await document.fonts.load('100px Anton'); await document.fonts.load("700 40px 'Barlow Condensed'"); }catch(e){}
  jd.act=Math.max(0,jd.picks[m.code].length-1); jd.seed=1; drawJdBank(); drawJd(); regenJdDesc();
  if(!quiet) $('jdEdit').scrollIntoView({behavior:'smooth',block:'start'}); }
function drawJdBank(){ const picks=jd.picks[jd.m.code];
  $('jdBank').innerHTML=jd.bank.map((p,i)=>{ const n=picks.findIndex(x=>x.key===p.key);
    return (p.grp&&(!i||jd.bank[i-1].grp!==p.grp)?`<b class="jdgrp">${esc(p.grp)}</b>`:'')+`<button type="button" class="jdth" data-k="${esc(p.key)}" aria-pressed="${n>=0}" aria-label="Photo de joueur${n>=0?' (choisie)':''}"><img src="${esc(p.src)}" alt="" loading="lazy">${n>=0?`<i>${n+1}</i>`:''}${p.own?`<span class="x" data-del="${esc(p.key)}" role="button" aria-label="Supprimer cette photo">✕</span>`:''}</button>`; }).join('')
    +`<label class="jdimp"><b>+</b>Importer<input type="file" id="jdFile" accept="image/*"></label>`; }
// ---- dessin ----
function jdText(t,x,y,size,font,color,align='center',maxW=980){ jx.save(); jx.fillStyle=color; jx.textAlign=align; let s=size; do{ jx.font=font.replace('#',s); if(jx.measureText(t).width<=maxW) break; s-=2; }while(s>14); jx.fillText(t,x,y); jx.restore(); return s; }
// un logo dont les 4 coins sont opaques a son propre fond (souvent un carré blanc)
// analyse du logo : fond blanc opaque → on recadre sur le dessin ; fond de couleur carré → il remplit le rond
function jdLogoInfo(im){ if(im._li) return im._li; let li={cover:false,box:[0,0,im.width,im.height]};
  try{ const w=im.width,h=im.height,c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(0,0,w,h).data;
    const px=(i,j)=>{ const o=(j*w+i)*4; return [d[o],d[o+1],d[o+2],d[o+3]]; }, cs=[px(0,0),px(w-1,0),px(0,h-1),px(w-1,h-1)];
    if(cs.every(p=>p[3]>200)){ const white=cs.every(p=>Math.min(p[0],p[1],p[2])>230);
      if(white){ let x0=w,y0=h,x1=-1,y1=-1; for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const o=(j*w+i)*4; if(d[o+3]>40&&Math.min(d[o],d[o+1],d[o+2])<215){ if(i<x0)x0=i; if(i>x1)x1=i; if(j<y0)y0=j; if(j>y1)y1=j; } }
        if(x1>x0&&y1>y0) li.box=[x0,y0,x1-x0+1,y1-y0+1]; }
      else li.cover=w/h>.85&&w/h<1.18; } }catch(e){}
  return im._li=li; }
function jdCircleLogo(im,cx,cy,r,fallback){ jx.save(); jx.shadowColor='rgba(0,0,0,.4)'; jx.shadowBlur=26; jx.shadowOffsetY=10; jx.fillStyle='#fff'; jx.beginPath(); jx.arc(cx,cy,r,0,Math.PI*2); jx.fill(); jx.restore();
  if(im){ jx.save(); jx.beginPath(); jx.arc(cx,cy,r-3,0,Math.PI*2); jx.clip(); const li=jdLogoInfo(im), [sx,sy,sw,sh]=li.box;
    const k=li.cover?Math.max((r-3)*2/sw,(r-3)*2/sh):Math.min(r*1.62/sw,r*1.62/sh, (r*1.86)/Math.hypot(sw,sh)*Math.SQRT2*.82);
    jx.drawImage(im,sx,sy,sw,sh,cx-sw*k/2,cy-sh*k/2,sw*k,sh*k); jx.restore(); }
  else { const ini=(fallback||'?').split(/[\s\-/]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase(); jx.save(); jx.textBaseline='middle'; jdText(ini,cx,cy+4,r,'#px Anton',C.navy,'center',r*1.5); jx.restore(); } }
function jdPill(x,y,w,h,text,bg,fg,size,border){ jx.save(); jx.beginPath(); jx.roundRect(x,y,w,h,16); if(border){ jx.lineWidth=4; jx.strokeStyle='#fff'; jx.stroke(); } else { jx.fillStyle=bg; jx.fill(); }
  jx.fillStyle=fg; jx.textAlign='center'; jx.textBaseline='middle'; jx.font=`${size}px Anton`; jx.fillText(text,x+w/2,y+h/2+2); jx.restore(); }
const shortTeam=t=>t.replace(/Masculine/i,'Masc.').replace(/Féminine/i,'Fém.').replace(/Départementale/i,'Dép.');
function drawJd(){ const m=jd.m; if(!m) return; const picks=jd.picks[m.code]||[];
  const g=jx.createRadialGradient(540,864,0,540,864,830); g.addColorStop(0,'#2a6f9c'); g.addColorStop(1,'#0b2236'); jx.fillStyle=g; jx.fillRect(0,0,W,JH);
  jx.save(); jx.globalAlpha=.05; jx.strokeStyle='#fff'; jx.lineWidth=4; for(let i=0;i<W+JH;i+=60){ jx.beginPath(); jx.moveTo(i,0); jx.lineTo(i-JH*.47,JH); jx.stroke(); } jx.restore();
  // MATCH DAY en contour
  jx.save(); jx.textAlign='center'; let s=330; do{ jx.font=`${s}px Anton`; if(jx.measureText('MATCH').width<=920) break; s-=6; }while(s>120);
  const y1=220+s*.86, y2=y1+s*.92; jx.lineJoin='round'; jx.lineWidth=5; jx.strokeStyle='#fff'; jx.fillStyle='rgba(255,255,255,.10)';
  [['MATCH',y1],['DAY',y2]].forEach(([t,y])=>{ jx.fillText(t,540,y); jx.strokeText(t,540,y); }); jx.restore();
  // joueurs
  jd.boxes=[]; picks.forEach((p,i)=>{ const im=jd.imgs[p.src]; if(!im) return; const h=p.h, w=h*im.width/im.height, x=p.cx-w/2, y=p.bottom-h;
    jx.drawImage(im,x,y,w,h); jd.boxes[i]={x,y,w,h}; });
  // fondu bas
  const f=jx.createLinearGradient(0,1160,0,1403); f.addColorStop(0,'rgba(11,34,54,0)'); f.addColorStop(1,'#0b2236'); jx.fillStyle=f; jx.fillRect(0,1160,W,243); jx.fillStyle='#0b2236'; jx.fillRect(0,1402,W,JH-1402);
  // JOUR DE MATCH
  jx.save(); let ts=136; do{ jx.font=`${ts}px Anton`; if(jx.measureText('JOUR DE MATCH').width<=960) break; ts-=4; }while(ts>60);
  const a='JOUR DE ', wa=jx.measureText(a).width, wt=jx.measureText(a+'MATCH').width, x0=540-wt/2; jx.textAlign='left'; jx.shadowColor='rgba(0,0,0,.35)'; jx.shadowBlur=18;
  jx.fillStyle='#fff'; jx.fillText(a,x0,1372); jx.fillStyle=C.yel; jx.fillText('MATCH',x0+wa,1372); jx.restore();
  // logos
  jdCircleLogo(clubLogo,395,1475,65,'Griffons'); jdCircleLogo(m.logo&&jd.logos[m.logo],685,1475,65,m.opp);
  jx.save(); jx.textBaseline='middle'; jdText('VS',540,1480,66,'#px Anton',C.yel); jx.restore();
  // équipe · adversaire
  jdText(`${shortTeam(m.team)} · ${m.derby?shortTeam(m.opp):m.opp}`.toUpperCase(),540,1600,42,"700 #px 'Barlow Condensed'",C.sky,'center',1000);
  // date · heure · salle
  const x=new Date(m.date+'T12:00'), parts=[[`${['DIM.','LUN.','MAR.','MER.','JEU.','VEN.','SAM.'][x.getDay()]} ${String(x.getDate()).padStart(2,'0')}/${String(x.getMonth()+1).padStart(2,'0')}`,'#fff',C.navy,0],[hh(m.heure),C.yel,C.navy,0],[(m.salleC||'Salle Omega').toUpperCase(),null,'#fff',1]];
  let ps=46, ws; do{ jx.font=`${ps}px Anton`; ws=parts.map(p=>jx.measureText(p[0]).width+48); if(ws.reduce((s,v)=>s+v,0)+32<=1000) break; ps-=2; }while(ps>24);
  let px=540-(ws.reduce((s,v)=>s+v,0)+32)/2; parts.forEach((p,i)=>{ jdPill(px,1632,ws[i],78,p[0],p[1],p[2],ps,p[3]); px+=ws[i]+16; }); }
function regenJdDesc(){ const m=jd.m; if(!m) return; $('jdText').value=Description.jourDeMatch({team:m.team,opp:m.opp,date:m.date,heure:m.heure,salle:m.salleC,cup:m.cup,derby:m.derby},{seed:jd.seed,tags:$('jdTags').checked}); }
// ---- choix des photos ----
$('jdList').addEventListener('click',e=>{ const b=e.target.closest('.jdm-m'); if(!b) return; const m=jd.weeks[jd.w].list.find(x=>x.code===b.dataset.code); if(m) selectJdMatch(m); });
$('jdPrev').addEventListener('click',()=>{ if(jd.w>0){ jd.w--; drawJdList(); } });
$('jdNext').addEventListener('click',()=>{ if(jd.w<jd.weeks.length-1){ jd.w++; drawJdList(); } });
$('jdBank').addEventListener('click',async e=>{ const del=e.target.closest('[data-del]');
  if(del){ e.stopPropagation(); const k=del.dataset.del; if(!confirmInline(del,'Supprimer cette photo ?')) return; await idb.del(k); for(const c in jd.picks) jd.picks[c]=jd.picks[c].filter(p=>p.key!==k);
    jd.bank=jd.bank.filter(p=>p.key!==k); drawJdBank(); drawJd(); return; }
  const b=e.target.closest('.jdth'); if(!b) return; const p=jd.bank.find(x=>x.key===b.dataset.k); if(!p) return;
  let list=jd.picks[jd.m.code].map(x=>({key:x.key,src:x.src}));
  if(list.some(x=>x.key===p.key)) list=list.filter(x=>x.key!==p.key); else { list.push(p); if(list.length>2) list.shift(); }
  for(const x of list) await jdLoad(x.src); jd.picks[jd.m.code]=jdPlace(list); jd.act=Math.max(0,list.length-1); drawJdBank(); drawJd(); });
// import : un PNG sans fond garde sa transparence ; gardé sur ce téléphone seulement
$('jdBank').addEventListener('change',async e=>{ if(e.target.id!=='jdFile') return; const f=e.target.files[0]; if(!f) return;
  const d=await new Promise(r=>{ const fr=new FileReader(); fr.onload=async()=>{ const i=await img(fr.result); if(!i) return r(null); const s=Math.min(1,1400/Math.max(i.width,i.height)); const c=document.createElement('canvas'); c.width=Math.round(i.width*s); c.height=Math.round(i.height*s); c.getContext('2d').drawImage(i,0,0,c.width,c.height); r(/png|webp/.test(f.type)?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.9)); }; fr.readAsDataURL(f); });
  if(!d){ toast('Image illisible'); return; } const k=`__jdm:${slug(jd.m.team)}:${uid()}`; await idb.put(k,d); const p={key:k,src:d,own:1}; jd.bank.push(p);
  let list=jd.picks[jd.m.code].map(x=>({key:x.key,src:x.src})); list.push(p); if(list.length>2) list.shift(); for(const x of list) await jdLoad(x.src);
  jd.picks[jd.m.code]=jdPlace(list); jd.act=list.length-1; drawJdBank(); drawJd(); });
// ---- placement au doigt ----
{ const ptr=new Map(); let drag=null, pinch=null;
  const pos=e=>{ const r=jcv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*JH/r.height}; };
  const hit=c=>{ const b=jd.boxes||[]; for(let i=b.length-1;i>=0;i--){ const q=b[i]; if(q&&c.x>=q.x&&c.x<=q.x+q.w&&c.y>=q.y&&c.y<=q.y+q.h) return i; } return -1; };
  const cur=()=>jd&&jd.m&&jd.picks[jd.m.code]&&jd.picks[jd.m.code][jd.act];
  const zoom=k=>{ const p=cur(); if(!p) return; const cy=p.bottom-p.h/2; p.h=Math.min(2600,Math.max(250,p.h*k)); p.bottom=cy+p.h/2; drawJd(); };
  jcv.addEventListener('pointerdown',e=>{ if(!jd||!jd.m) return; jcv.setPointerCapture(e.pointerId); const c=pos(e); ptr.set(e.pointerId,c);
    if(ptr.size===1){ const i=hit(c); if(i>=0) jd.act=i; drag=cur()?{c}:null; }
    if(ptr.size===2){ const [a,b]=[...ptr.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}; drag=null; } });
  jcv.addEventListener('pointermove',e=>{ if(!ptr.has(e.pointerId)) return; const c=pos(e); ptr.set(e.pointerId,c); const p=cur(); if(!p) return;
    if(pinch&&ptr.size===2){ const [a,b]=[...ptr.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch.d>0) zoom(d/pinch.d); pinch.d=d; return; }
    if(drag){ p.cx+=c.x-drag.c.x; p.bottom+=c.y-drag.c.y; drag.c=c; drawJd(); } });
  const up=e=>{ ptr.delete(e.pointerId); if(ptr.size<2) pinch=null; if(!ptr.size) drag=null; };
  jcv.addEventListener('pointerup',up); jcv.addEventListener('pointercancel',up);
  jcv.addEventListener('wheel',e=>{ if(!cur()) return; e.preventDefault(); const i=hit(pos(e)); if(i>=0) jd.act=i; zoom(e.deltaY<0?1.06:1/1.06); },{passive:false});
  $('jdBigger').addEventListener('click',()=>zoom(1.1)); $('jdSmaller').addEventListener('click',()=>zoom(1/1.1));
  $('jdReset').addEventListener('click',()=>{ if(!jd||!jd.m) return; jd.picks[jd.m.code]=jdPlace(jd.picks[jd.m.code]); drawJd(); }); }
$('jdAgain').addEventListener('click',()=>{ jd.seed++; regenJdDesc(); });
$('jdCopy').addEventListener('click',()=>{ if($('jdText').value.trim()) copyText($('jdText').value); });
$('jdSave').addEventListener('click',()=>{ if(!jd||!jd.m) return; copyForShare($('jdText').value);
  jcv.toBlob(b=>{ if(!b) return; const f=new File([b],`jour-de-match-${slug(jd.m.team)}-${jd.m.date}.jpg`,{type:'image/jpeg'}), files=[f];
    if(isTouch()&&navigator.canShare&&navigator.canShare({files})){ navigator.share({files}).catch(er=>{ if(er&&er.name==='AbortError') return; saveBlob(f); }); return; }
    saveBlob(f); },'image/jpeg',.93); });
$('homeJdm').addEventListener('click',()=>openJdm());

// ---------- cadrage par défaut des photos d'équipe ----------
// ✎ dans Réglages › Équipes : le studio affiche la photo de l'équipe, on la déplace / zoome, puis « Enregistrer ».
let framing=null; // {teamId, snap}
$('teamList').addEventListener('click',async e=>{ const id=e.target.dataset.tframe; if(!id) return;
  framing={teamId:id, snap:takeSnap(), seriesBar:!$('serBar').hidden}; openSettings(false); $('serBar').hidden=true;
  $('team').value=id; matchPhoto=null; texts=[]; activeText=null; drawTextList(); sync(); adjPhoto=null; await render();
  $('frmName').textContent=curTeam().name; $('frmBar').hidden=false; setAdjust(true); window.scrollTo({top:0,behavior:'smooth'}); });
async function endFraming(save){ if(!framing) return;
  if(save){ const PH=PHOTO_BOTTOM+(H-1350); teamFrames[framing.teamId]={z:adj.z,fx:adj.dx/W,fy:adj.dy/PH,r:adj.r||0}; store(); toast('Cadrage enregistré pour '+(teams.find(t=>t.id===framing.teamId)||{}).name); }
  const f=framing; framing=null; $('frmBar').hidden=true; setAdjust(false);
  await restoreSnap(f.snap); if(save&&!f.snap.matchPhoto&&f.snap.team===f.teamId) adjPhoto=null; // même équipe : on applique le nouveau cadrage
  await render();
  $('serBar').hidden=!f.seriesBar; openSettings(true); document.querySelector('[data-tab=teams]').click(); }
$('frmSave').addEventListener('click',()=>endFraming(true));
$('frmCancel').addEventListener('click',()=>endFraming(false));
$('frmReset').addEventListener('click',()=>{ adj={z:1,dx:0,dy:0,r:0}; syncMoveUI(); render(); });

// ---------- settings sheet ----------
let setReturn=null;
function openSettings(v){ const sh=$('settings'); sh.hidden=!v; document.body.classList.toggle('noscroll',v);
  if(v){ setReturn=document.activeElement; $('setClose').focus(); } else if(setReturn) setReturn.focus(); }
$('setOpen').addEventListener('click',()=>openSettings(true));
$('setClose').addEventListener('click',()=>openSettings(false));
$('settings').addEventListener('click',e=>{ if(e.target.id==='settings') openSettings(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('settings').hidden) openSettings(false); });
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));
  document.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab);
  $('settings').querySelector('.sheet-in').scrollTop=0; }));
$('lockNow').addEventListener('click',()=>{ try{ localStorage.removeItem('griffonsUnlock'); }catch(e){} location.reload(); });

const saved=restore(); fillTeams(saved&&saved.team); oppId=(saved&&saved.oppId)||null; if(oppId!=='__free'&&!opps.some(o=>o.id===oppId)) oppId=(sortedOpps()[0]||{}).id||null; drawPicker(); drawTeams(); drawClubs(); sync();
// ---------- accueil : choisir Résultats ou Planning (après le code d'accès) ----------
function openHome(v){ $('accueil').hidden=!v; document.body.classList.toggle('noscroll',v); if(v) $('accueil').classList.remove('pickres'); }
// « Résultats » : choisir entre tout le week-end (série) et un seul match
$('homeRes').addEventListener('click',()=>{ drawResume(); $('accueil').classList.add('pickres'); $('accueil').querySelector('.sheet-in').scrollTop=0; $('homeResAll').focus(); });
$('homeResBack').innerHTML=$('homeOpen').innerHTML;
$('homeResBack').addEventListener('click',()=>{ $('accueil').classList.remove('pickres'); $('homeRes').focus(); });
$('homeResOne').addEventListener('click',()=>{ openHome(false); openResults(true); });
// la série s'ouvre directement depuis l'accueil (sans passer par la page Matchs)
$('homeResAll').addEventListener('click',async()=>{ const b=$('homeResAll'); if(b.disabled) return; b.disabled=true; b.classList.add('busy');
  try{ ['fTeam','fWeek','fComp'].forEach(id=>$(id).value=''); resShown=1; await loadResults();
    if(!weekendCodes().length){ toast('Aucun match terminé à préparer'); return; }
    await startSeries(); $('accueil').hidden=true; } // la série s'affiche par-dessus, puis on ferme l'accueil : pas d'écran intermédiaire
  finally{ b.disabled=false; b.classList.remove('busy'); } });
$('homePlan').addEventListener('click',()=>openPlanning());
$('homeBlank').addEventListener('click',()=>{ openHome(false); newBlank(); });
$('homeSet').addEventListener('click',()=>{ openHome(false); openSettings(true); });
$('homeOpen').addEventListener('click',()=>openHome(true));
$('hdrLogo').addEventListener('click',()=>openHome(true)); $('hdrLogo').style.cursor='pointer'; $('hdrLogo').title='Accueil';
// ---------- navigation : chaque écran est une page avec sa propre adresse ----------
// #accueil, #matchs, #planning, #jourdematch, #reglages, #serie, #studio. Le bouton retour du téléphone revient
// à la page précédente ; une adresse peut être mise en favori (ex. …/#planning).
const SHEETS={accueil:'accueil',matchs:'results',planning:'planning',jourdematch:'jdm',reglages:'settings',serie:'series'};
const OPEN={accueil:()=>openHome(true),matchs:()=>openResults(true),planning:()=>openPlanning(),jourdematch:()=>openJdm(),reglages:()=>openSettings(true)};
let routing=false, depth=0; // depth : nombre de pages ouvertes dans l'appli depuis le démarrage
const pageNow=()=>{ for(const [k,id] of Object.entries(SHEETS)) if(!$(id).hidden) return k; return 'studio'; };
function closeAll(){ for(const [k,id] of Object.entries(SHEETS)) if(!$(id).hidden){ if(k==='serie'&&series){ saveSeries(); series=null; } $(id).hidden=true; }
  document.body.classList.remove('noscroll'); }
function route(target){ if(!OPEN[target]&&target!=='studio') target=target==='serie'?'matchs':'accueil';
  if(pageNow()===target) return; routing=true; closeAll(); if(OPEN[target]) OPEN[target](); setTimeout(()=>{ routing=false; syncHash(); },0); }
function syncHash(){ if(routing) return; const p=pageNow(), h='#'+p; if(location.hash===h) return;
  if(!location.hash) history.replaceState(null,'',h); else { history.pushState(null,'',h); depth++; }
  document.body.classList.toggle('on-page',p!=='studio'); }
new MutationObserver(()=>{ document.body.classList.toggle('on-page',pageNow()!=='studio'); syncHash(); })
  .observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});
// maison + réglages dans l'en-tête de chaque page (sauf le bouton de la page où on est)
{ const home=$('homeOpen').innerHTML, gear=$('setOpen').innerHTML;
  for(const [k,id] of Object.entries(SHEETS)){ const head=$(id).querySelector('.sheet-head'); if(!head) continue;
    const nav=document.createElement('div'); nav.className='headnav';
    if(k!=='accueil') nav.insertAdjacentHTML('beforeend',`<button type="button" class="gear" data-nav="accueil" aria-label="Accueil" title="Accueil">${home}</button>`);
    if(k!=='reglages'&&k!=='accueil') nav.insertAdjacentHTML('beforeend',`<button type="button" class="gear" data-nav="reglages" aria-label="Réglages" title="Réglages">${gear}</button>`);
    if(nav.children.length) head.appendChild(nav); }
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-nav]'); if(b) route(b.dataset.nav); }); }
window.addEventListener('popstate',()=>{ $('plView').hidden=true; depth=Math.max(0,depth-1); route((location.hash||'#accueil').slice(1)); });
// « ← » : revient à la page où on était avant (comme le bouton retour du téléphone), sinon à l'accueil
['resClose','plClose','setClose','serClose'].forEach(id=>$(id).addEventListener('click',e=>{ e.stopImmediatePropagation();
  if(id==='serClose'&&series) toast('Série gardée : reprends-la depuis Accueil › Résultats');
  if(depth>0) history.back(); else route('accueil'); },true));
route(location.hash&&location.hash!=='#studio'?location.hash.slice(1):'accueil'); // l'appli s'ouvre sur l'accueil (ou la page demandée)
// ---------- mise à jour automatique ----------
// Chaque déploiement publie version.json. Quand on revient dans l'appli (ou toutes les 10 min), on compare :
// sur une page sans travail en cours (accueil, matchs, planning, écran du code) on recharge tout de suite,
// sinon (studio, série) un bandeau propose « Mettre à jour » pour ne rien perdre.
{ const mine=(document.querySelector('meta[name=app-version]')||{}).content||'dev'; let pending=false, last=0;
  const safe=()=>document.documentElement.classList.contains('locked')||['accueil','matchs','planning'].includes(pageNow());
  const apply=()=>{ if(safe()) location.reload(); else $('updBar').hidden=false; };
  async function check(force){ if(mine==='dev'||document.hidden) return; if(pending){ apply(); return; }
    if(!force&&Date.now()-last<60000) return; last=Date.now();
    try{ const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'}); if(!r.ok) return; const v=(await r.json()).v;
      if(v&&v!==mine){ pending=true; apply(); } }catch(e){} }
  $('updGo').addEventListener('click',()=>{ store(); location.reload(); });
  document.addEventListener('visibilitychange',()=>check());
  window.addEventListener('pageshow',e=>{ if(e.persisted) check(true); });
  window.addEventListener('focus',()=>check());
  window.addEventListener('hashchange',()=>{ if(pending&&safe()) location.reload(); });
  setInterval(()=>check(true),10*60000); setTimeout(()=>check(true),3000); }
(async()=>{ const all=await idb.all(); for(const k in all) if(!k.startsWith('__')) teamPhotos[k]=all[k]; drawResume(); drawTeams(); await loadClubLogo(); await loadOpp(); render();
  try{ await Promise.all([document.fonts.load('100px Anton'),document.fonts.load("600 40px 'Barlow Condensed'")]); }catch(e){} render(); })();
}
