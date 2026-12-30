/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir / see LICENSE. */
/* ============================================================
   DÉCOR — le cabaret de Francis, peint une fois par écran.
   La scène (rideaux, plancher, dorures) épouse l'élément .stage visible,
   la table de jeu épouse .table : le décor suit donc la mise en page.
   ============================================================ */
'use strict';
const Decor = (() => {
  const THEMES = {
    violet:  {cur:['#170736','#4a1f9c','#9468f2'], back:['#12052e','#3a1785','#6f45c9'], table:['#46239c','#241062','#0d0530'], glow:'255,214,140'},
    emeraude:{cur:['#02211f','#0b6e5e','#46cfab'], back:['#021a1b','#0a4f49','#1f9280'], table:['#147466','#084341','#021c20'], glow:'255,232,160'},
    pourpre: {cur:['#2c020c','#960f2b','#f2566c'], back:['#1d0210','#5f0c2a','#a02346'], table:['#861536','#480a20','#1a030d'], glow:'255,214,130'}
  };
  let cv, c, theme='violet', dpr=1;
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const rgb=(a,o=1)=>`rgba(${a.map(Math.round).join()},${o})`;
  const ramp=(p,t)=>{ const q=p.map(hex); t=Math.max(0,Math.min(1,t))*2; return t<1?mix(q[0],q[1],t):mix(q[1],q[2],t-1); };
  const lin=(x,a,b,d,e,st)=>{ const g=x.createLinearGradient(a,b,d,e); st.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(st.length-1),s)); return g; };
  const gold=(x,a,b,d,e)=>lin(x,a,b,d,e,['#fff3b8','#e2ac34','#8f5710','#ffdf82','#b87a1c','#ffeaa0','#9a6114']);

  /* étoffe plissée : chaque colonne reçoit la lumière selon la courbure du pli */
  function drape(x,X,Y,w,h,pal,fold,seed=0){
    for(let i=0;i<w;i++){
      const u=(i+seed*37)/fold, s=Math.sin(u*Math.PI*2+Math.sin(u*2.1+seed)*.9), t=.42+.34*s+.12*Math.sin(u*5.3+seed);
      x.fillStyle=rgb(ramp(pal,Math.pow(Math.max(0,t),1.25))); x.fillRect(X+i,Y,1.6,h);
    }
  }
  /* rideau latéral retenu par une embrasse */
  function side(x,X,Y,w,h,pal,dir){
    const n=9, ty=.6*h, top=k=>X+dir*w*k, tie=k=>X+dir*w*(.02+.4*k), bot=k=>X+dir*w*(.02+.62*k);
    x.save(); x.shadowColor='rgba(0,0,0,.6)'; x.shadowBlur=18*dpr; x.shadowOffsetX=dir*5*dpr;
    const edge=(k0,k1)=>{ x.beginPath(); x.moveTo(top(k0),Y); x.bezierCurveTo(top(k0),Y+ty*.55,tie(k0),Y+ty*.75,tie(k0),Y+ty); x.bezierCurveTo(tie(k0),Y+ty+h*.12,bot(k0),Y+h*.82,bot(k0),Y+h);
      x.lineTo(bot(k1),Y+h); x.bezierCurveTo(bot(k1),Y+h*.82,tie(k1),Y+ty+h*.12,tie(k1),Y+ty); x.bezierCurveTo(tie(k1),Y+ty*.75,top(k1),Y+ty*.55,top(k1),Y); x.closePath(); };
    edge(0,1); x.fillStyle=pal[1]; x.fill(); x.shadowColor='transparent';
    for(let i=0;i<n;i++){ const a=i/n,b=(i+1.06)/n; edge(a,Math.min(1,b)); x.fillStyle=lin(x,top(a),0,top(b),0,[rgb(ramp(pal,.1)),rgb(ramp(pal,.55+(i%3)*.1)),rgb(ramp(pal,.82)),rgb(ramp(pal,.32)),rgb(ramp(pal,.05))]); x.fill(); }
    edge(0,1); x.fillStyle=lin(x,0,Y,0,Y+h,['rgba(0,0,10,.5)',[.3,'rgba(0,0,10,0)'],[.62,'rgba(0,0,10,.12)'],[1,'rgba(0,0,10,.5)']]); x.fill();
    /* galon doré sur le bord, puis l'embrasse et son gland */
    x.beginPath(); x.moveTo(top(1),Y); x.bezierCurveTo(top(1),Y+ty*.55,tie(1),Y+ty*.75,tie(1),Y+ty); x.bezierCurveTo(tie(1),Y+ty+h*.12,bot(1),Y+h*.82,bot(1),Y+h); x.strokeStyle=gold(x,0,Y,0,Y+h); x.lineWidth=Math.max(3,w*.04); x.stroke();
    const tw=Math.max(5,h*.034); x.lineCap='round'; x.beginPath(); x.moveTo(X-dir*4,Y+ty-h*.045); x.quadraticCurveTo(tie(.6),Y+ty+tw*1.5,tie(1.03),Y+ty-tw*.2); x.strokeStyle='rgba(0,0,0,.45)'; x.lineWidth=tw*1.5; x.stroke(); x.strokeStyle=gold(x,X,Y+ty-tw,X+dir*w*.4,Y+ty+tw*2); x.lineWidth=tw; x.stroke();
    const gx=tie(.62), gy=Y+ty+tw*.6; x.fillStyle=gold(x,gx-tw,gy,gx+tw,gy+tw*3); x.beginPath(); x.arc(gx,gy,tw*.85,0,7); x.fill(); x.beginPath(); x.moveTo(gx-tw*.55,gy+tw*.5); x.lineTo(gx+tw*.55,gy+tw*.5); x.lineTo(gx+tw,gy+tw*3.6); x.lineTo(gx-tw,gy+tw*3.6); x.closePath(); x.fill();
    x.strokeStyle='rgba(90,45,0,.5)'; x.lineWidth=Math.max(1,tw*.13); for(let i=-2;i<=2;i++){ x.beginPath(); x.moveTo(gx+i*tw*.2,gy+tw); x.lineTo(gx+i*tw*.38,gy+tw*3.5); x.stroke(); } x.restore();
  }
  /* lambrequin : festons, plis en éventail, frange d'or */
  function pelmet(x,X,Y,w,h,pal){
    const n=Math.max(3,Math.round(w/(h*2.5))|1), sw=w/n;
    for(const pass of [0,1]) for(let i=0;i<n;i++){ if((i%2)!==pass) continue; const a=X+i*sw-sw*.07, b=X+(i+1)*sw+sw*.07, m=(a+b)/2;
      const shape=k=>{ x.beginPath(); x.moveTo(a,Y); x.lineTo(b,Y); x.lineTo(b,Y+h*.32); x.bezierCurveTo(b-sw*.12,Y+h*1.08*k,a+sw*.12,Y+h*1.08*k,a,Y+h*.32); x.closePath(); };
      x.save(); x.shadowColor='rgba(0,0,0,.55)'; x.shadowBlur=12*dpr; x.shadowOffsetY=5*dpr; shape(1); x.fillStyle=pal[1]; x.fill(); x.restore(); x.save(); shape(1); x.clip();
      x.fillStyle=lin(x,0,Y,0,Y+h,[rgb(ramp(pal,.12)),rgb(ramp(pal,.5)),rgb(ramp(pal,.78))]); x.fillRect(a,Y,b-a,h);
      for(let k=0;k<7;k++){ const y=Y+h*(-.28+k*.17); x.beginPath(); x.moveTo(a,Y+h*(.0+k*.045)); x.quadraticCurveTo(m,y+h*.72,b,Y+h*(.0+k*.045)); x.strokeStyle=k%2?rgb(ramp(pal,.02),.55):rgb(ramp(pal,1),.4); x.lineWidth=h*.055; x.stroke(); }
      x.restore(); const fr=h*.1; x.beginPath(); x.moveTo(a,Y+h*.32); x.bezierCurveTo(a+sw*.12,Y+h*1.08,b-sw*.12,Y+h*1.08,b,Y+h*.32); x.strokeStyle=gold(x,a,Y,b,Y+h); x.lineWidth=Math.max(2.5,h*.07); x.stroke();
      x.lineWidth=Math.max(1,h*.022); for(let t=.02;t<1;t+=2.4*x.lineWidth/sw){ const u=1-t, px=u*u*u*a+3*u*u*t*(a+sw*.12)+3*u*t*t*(b-sw*.12)+t*t*t*b, py=Y+u*u*u*h*.32+3*u*u*t*h*1.08+3*u*t*t*h*1.08+t*t*t*h*.32; x.beginPath(); x.moveTo(px,py); x.lineTo(px,py+fr); x.stroke(); }
    }
    x.fillStyle=gold(x,X,Y,X+w,Y+h*.2); x.fillRect(X,Y,w,Math.max(3,h*.07)); x.fillStyle='rgba(0,0,0,.3)'; x.fillRect(X,Y+Math.max(3,h*.07),w,Math.max(2,h*.05));
  }
  function fleur(x,X,Y,s,f){ x.save(); x.translate(X,Y); x.scale(s,s); x.fillStyle=f; x.beginPath(); x.moveTo(0,-15); x.quadraticCurveTo(8,-4,0,8); x.quadraticCurveTo(-8,-4,0,-15); x.fill(); for(const k of [-1,1]){ x.beginPath(); x.moveTo(k*3,6); x.bezierCurveTo(k*5,-10,k*18,-10,k*15,1); x.bezierCurveTo(k*13,5,k*9,2,k*10,-1); x.bezierCurveTo(k*7,-2,k*7,4,k*3,6); x.fill(); } x.fillRect(-7,6,14,3); x.beginPath(); x.moveTo(-3,9); x.lineTo(0,17); x.lineTo(3,9); x.fill(); x.restore(); }

  function stage(x,r,T){
    const {x:X,y:Y,w,h}=r, floor=Y+h-Math.max(26*dpr,h*.17), lip=Math.min(22*dpr,Math.max(9*dpr,h*.05)), ph=Math.min(h*.26,62*dpr);
    x.save(); x.beginPath(); x.rect(X,Y,w,h); x.clip();
    drape(x,X,Y,w,floor-Y+2,T.back,Math.max(30*dpr,Math.min(w*.075,58*dpr)),3);
    /* halo de projecteur sur la toile de fond */
    let g=x.createRadialGradient(X+w/2,floor-h*.36,h*.05,X+w/2,floor-h*.36,h*.8); g.addColorStop(0,`rgba(${T.glow},.62)`); g.addColorStop(.42,`rgba(${T.glow},.2)`); g.addColorStop(1,'rgba(0,0,0,0)'); x.globalCompositeOperation='soft-light'; x.fillStyle=g; x.fillRect(X,Y,w,h); x.globalCompositeOperation='source-over'; g=x.createRadialGradient(X+w/2,floor-h*.3,h*.03,X+w/2,floor-h*.3,h*.62); g.addColorStop(0,`rgba(${T.glow},.34)`); g.addColorStop(1,`rgba(${T.glow},0)`); x.fillStyle=g; x.fillRect(X,Y,w,h);
    x.fillStyle=lin(x,0,Y,0,floor,['rgba(0,0,12,.55)',[.45,'rgba(0,0,12,0)'],[.86,'rgba(0,0,12,.1)'],[1,'rgba(0,0,12,.55)']]); x.fillRect(X,Y,w,floor-Y);
    /* plancher ciré */
    const fh=Y+h-lip-floor; x.fillStyle=lin(x,0,floor,0,floor+fh,['#4a2110','#96512a','#c98142']); x.fillRect(X,floor,w,fh+1); x.strokeStyle='rgba(50,16,4,.55)'; x.lineWidth=1.2*dpr; const m=Math.ceil(w/(34*dpr)); for(let i=-m;i<=m;i++){ x.beginPath(); x.moveTo(X+w/2+i*22*dpr,floor); x.lineTo(X+w/2+i*40*dpr,floor+fh); x.stroke(); }
    g=x.createRadialGradient(X+w/2,0,1,X+w/2,0,1); x.save(); x.translate(X+w/2,floor+fh*.5); x.scale(1,.16); g=x.createRadialGradient(0,0,2,0,0,Math.min(w*.42,h*.8)); g.addColorStop(0,'rgba(255,240,190,.85)'); g.addColorStop(.5,'rgba(255,220,150,.38)'); g.addColorStop(1,'rgba(255,210,130,0)'); x.fillStyle=g; x.fillRect(-w,-h*4,w*2,h*8); x.restore();
    x.fillStyle='rgba(255,220,160,.35)'; x.fillRect(X,floor,w,1.4*dpr);
    const cw=Math.min(w*.27,h*.72,230*dpr); side(x,X,Y,cw,h-lip,T.cur,1); side(x,X+w,Y,cw,h-lip,T.cur,-1);
    pelmet(x,X,Y,w,ph,T.cur);
    /* nez de scène, mouluré */
    const ly=Y+h-lip; x.fillStyle=lin(x,0,ly,0,Y+h,['#ffeaa2','#d79a2b','#7a470b','#e8b445']); x.fillRect(X,ly,w,lip); x.fillStyle='rgba(60,25,0,.4)'; x.fillRect(X,ly+lip*.42,w,Math.max(1,lip*.1));
    x.restore();
  }
  function table(x,r,T){
    const {x:X,y:Y,w,h}=r; x.save(); x.beginPath(); x.rect(X,Y,w,h); x.clip();
    const g=x.createRadialGradient(X+w/2,Y+h*.42,10,X+w/2,Y+h*.42,Math.hypot(w,h)*.62); T.table.forEach((s,i)=>g.addColorStop(i/2,s)); x.fillStyle=g; x.fillRect(X,Y,w,h);
    const s=dpr*1.05, st=54*dpr; for(let j=0;j*st*.86<h+st;j++) for(let i=-1;i*st<w+st;i++) fleur(x,X+w/2%st+i*st+(j%2?st/2:0),Y+j*st*.86+st*.4,s,'rgba(255,255,255,.05)');
    x.fillStyle=lin(x,0,Y,0,Y+Math.min(60*dpr,h*.2),['rgba(0,0,12,.6)','rgba(0,0,12,0)']); x.fillRect(X,Y,w,Math.min(60*dpr,h*.2));
    /* filet doré et coins art déco */
    const p=5*dpr, R=16*dpr; if(w>120*dpr&&h>120*dpr){ x.strokeStyle=gold(x,X,Y,X+w,Y+h); x.globalAlpha=.85; x.lineWidth=1.6*dpr; x.strokeRect(X+p,Y+p,w-p*2,h-p*2); x.globalAlpha=.4; x.lineWidth=dpr; x.strokeRect(X+p+4*dpr,Y+p+4*dpr,w-p*2-8*dpr,h-p*2-8*dpr); x.globalAlpha=1;
      for(const [a,b,q] of [[X+p,Y+p,0],[X+w-p,Y+p,1],[X+w-p,Y+h-p,2],[X+p,Y+h-p,3]]) for(let k=R*1.7;k>R*.4;k-=R*.44){ x.beginPath(); x.moveTo(a,b); x.arc(a,b,k,q*Math.PI/2,q*Math.PI/2+Math.PI/2); x.closePath(); x.fillStyle=T.table[2]; x.fill(); x.strokeStyle=gold(x,a-k,b-k,a+k,b+k); x.lineWidth=1.5*dpr; x.stroke(); } }
    x.restore();
  }
  function rect(el){ const r=el.getBoundingClientRect(); return {x:r.left*dpr,y:r.top*dpr,w:r.width*dpr,h:r.height*dpr}; }
  let lastSig='';
  function paint(root,th){
    if(th) theme=th; if(!root) return; cv=cv||document.getElementById('decor'); c=c||cv.getContext('2d');
    dpr=Math.min(window.devicePixelRatio||1,2); const W=Math.round(innerWidth*dpr), H=Math.round(innerHeight*dpr), s=root.querySelector('.stage'), t=root.querySelector('.table'); if(!s||!t) return;
    const a=rect(s), b=rect(t), sig=[W,H,theme,...Object.values(a),...Object.values(b)].map(v=>typeof v==='number'?Math.round(v):v).join(); if(sig===lastSig) return; lastSig=sig;
    if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } const T=THEMES[theme];
    c.fillStyle=T.table[2]; c.fillRect(0,0,W,H); if(b.y+b.h<H) b.h=H-b.y; table(c,b,T); stage(c,a,T);
  }
  /* les deux pans du grand rideau, pour les changements de tableau */
  function curtain(el,dir){ const w=Math.ceil(innerWidth/2)+24, h=innerHeight, k=1; el.width=w*k; el.height=h*k; const x=el.getContext('2d'), P=THEMES[theme].cur; drape(x,0,0,w,h,P,Math.max(34,w*.16),dir+2); x.fillStyle=lin(x,0,0,0,h,['rgba(0,0,12,.45)',[.3,'rgba(0,0,12,0)'],[.8,'rgba(0,0,12,.05)'],[1,'rgba(0,0,12,.6)']]); x.fillRect(0,0,w,h);
    const e=dir<0?w-11:0; x.fillStyle=gold(x,e,0,e+11,0); x.fillRect(e,0,11,h); const b=h-34; x.fillStyle=gold(x,0,b,w,b+30); x.fillRect(0,b,w,7); x.fillStyle=lin(x,0,b+7,0,h,['#e2ac34','#8f5710']); for(let i=0;i<w;i+=4) x.fillRect(i,b+7,2.6,24+Math.sin(i*.4)*3); }
  return {paint, curtain, THEMES, get theme(){return theme;}, set theme(v){ theme=v; }, reset(){ lastSig=''; }};
})();
