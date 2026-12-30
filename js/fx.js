/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir / see LICENSE. */
/* ============================================================
   EFFETS — plumes, étincelles, étoiles, confettis, notes…
   Une seule toile plein écran, qui ne tourne que s'il y a quelque chose à montrer.
   ============================================================ */
'use strict';
const FX = (() => {
  let cv, c, dpr=1, W=0, H=0, list=[], raf=0, last=0; const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[(Math.random()*a.length)|0];
  const GOLD=['#fff6c8','#ffe27a','#ffc933','#ff9f1c'], PARTY=['#ffd447','#ff5d73','#4cc3f7','#7be0a3','#c79bff','#fff'], PLUME=['#b8622a','#8a3f16','#1b7f7a','#0e5f63','#d98a3c'];
  function init(){ cv=document.getElementById('fx'); c=cv.getContext('2d'); size(); addEventListener('resize',size); }
  function size(){ dpr=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; }
  function add(p){ if(list.length>420) return; list.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,drag:1,r:0,vr:0,t:0,life:1,s:6,col:'#fff',k:'spark',delay:0},p)); if(!raf){ last=performance.now(); raf=requestAnimationFrame(loop); } }
  function starPath(s,n=5,k=.45){ c.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, q=i%2?s*k:s; c.lineTo(Math.cos(a)*q,Math.sin(a)*q); } c.closePath(); }
  const DRAW={
    spark(p,a){ c.globalCompositeOperation='lighter'; c.globalAlpha=a; const g=c.createRadialGradient(0,0,0,0,0,p.s*2.4); g.addColorStop(0,'#fff'); g.addColorStop(.25,p.col); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(-p.s*2.4,-p.s*2.4,p.s*4.8,p.s*4.8); },
    glint(p,a){ c.globalCompositeOperation='lighter'; c.globalAlpha=a; c.fillStyle=p.col; starPath(p.s*(.6+.4*Math.sin(p.t*18)),4,.16); c.fill(); },
    star(p,a){ c.globalAlpha=a; starPath(p.s); c.lineJoin='round'; c.lineWidth=p.s*.34; c.strokeStyle='#7a3d06'; c.stroke(); c.fillStyle=p.col; c.fill(); },
    feather(p,a){ c.globalAlpha=a; c.scale(1,.86+.34*Math.cos(p.t*3+p.x*.01)); c.fillStyle=p.col; c.strokeStyle='rgba(20,6,0,.7)'; c.lineWidth=1; c.beginPath(); c.moveTo(-p.s*1.6,0); c.quadraticCurveTo(-p.s*.2,-p.s*1.7,p.s*1.7,-p.s*.1); c.quadraticCurveTo(-p.s*.1,p.s*1.4,-p.s*1.6,0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-p.s*2.1,0); c.lineTo(p.s*1.2,-p.s*.1); c.strokeStyle='rgba(255,235,200,.75)'; c.stroke(); },
    conf(p,a){ c.globalAlpha=a; c.scale(1,Math.cos(p.t*9+p.r)); c.fillStyle=p.col; c.fillRect(-p.s*.5,-p.s*.32,p.s,p.s*.64); },
    coin(p,a){ c.globalAlpha=a; const k=Math.cos(p.t*8+p.r); c.scale(Math.max(.12,Math.abs(k)),1); c.fillStyle='#8a5208'; c.beginPath(); c.arc(0,0,p.s,0,7); c.fill(); c.fillStyle='#ffc93c'; c.beginPath(); c.arc(0,0,p.s*.86,0,7); c.fill(); c.fillStyle='#fff1a8'; c.beginPath(); c.arc(-p.s*.2,-p.s*.25,p.s*.42,0,7); c.fill(); c.fillStyle='#a86a10'; c.font=`700 ${p.s}px Jost,sans-serif`; c.textAlign='center'; c.textBaseline='middle'; c.fillText('1F',0,p.s*.06); },
    text(p,a){ c.globalAlpha=a; const k=p.t<.18?p.t/.18*1.15:Math.max(1,1.15-(p.t-.18)*1.2); c.scale(k,k); c.font=`${p.s}px Limelight,serif`; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=p.s*.24; c.strokeStyle=p.line||'#3b0f02'; c.strokeText(p.txt,0,0); const g=c.createLinearGradient(0,-p.s*.5,0,p.s*.5); (p.grad||['#fffbe0','#ffd447','#f08a12']).forEach((q,i,l)=>g.addColorStop(i/(l.length-1),q)); c.fillStyle=g; c.fillText(p.txt,0,0); },
    glyph(p,a){ c.globalAlpha=a; c.font=`${p.s}px Limelight,serif`; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=p.s*.22; c.strokeStyle='rgba(30,8,60,.85)'; c.strokeText(p.txt,0,0); c.fillStyle=p.col; c.fillText(p.txt,0,0); },
    tear(p,a){ c.globalAlpha=a; c.rotate(-p.r); c.fillStyle='#7fd4ff'; c.strokeStyle='#1f6fa8'; c.lineWidth=1; c.beginPath(); c.moveTo(0,-p.s*1.3); c.quadraticCurveTo(p.s*.9,p.s*.1,0,p.s*.75); c.quadraticCurveTo(-p.s*.9,p.s*.1,0,-p.s*1.3); c.fill(); c.stroke(); },
    ring(p){ const u=p.t/p.life; c.globalCompositeOperation='lighter'; c.globalAlpha=(1-u)*.9; c.strokeStyle=p.col; c.lineWidth=p.s*.14*(1-u)+1; c.beginPath(); c.arc(0,0,p.s*(.2+u*1.1),0,7); c.stroke(); },
    /* comète : va d'un point à un autre en courbe, avec une traîne */
    comet(p){ const u=Math.min(1,p.t/p.life), e=u*u*(3-2*u), q=(k)=>{ const v=1-k; return [v*v*p.x0+2*v*k*p.mx+k*k*p.x1, v*v*p.y0+2*v*k*p.my+k*k*p.y1]; }; c.globalCompositeOperation='lighter'; for(let i=0;i<9;i++){ const [x,y]=q(Math.max(0,e-i*.022)); c.globalAlpha=(1-i/9)*.9; const s=p.s*(1-i*.085); const g=c.createRadialGradient(x,y,0,x,y,s*2.2); g.addColorStop(0,'#fff'); g.addColorStop(.3,p.col); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x-s*2.2,y-s*2.2,s*4.4,s*4.4); } if(Math.random()<.5){ const [x,y]=q(e); add({k:'glint',x,y,vx:R(-20,20),vy:R(-20,20),life:.4,s:R(3,6),col:p.col}); } }
  };
  function loop(ts){
    const dt=Math.min(.05,(ts-last)/1000); last=ts; c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
    for(let i=list.length-1;i>=0;i--){ const p=list[i]; if(p.delay>0){ p.delay-=dt; continue; } p.t+=dt; if(p.t>=p.life){ list.splice(i,1); if(p.end) p.end(); continue; }
      const f=Math.pow(p.drag,dt*60); p.vx*=f; p.vy=p.vy*f+p.g*dt; p.x+=p.vx*dt+(p.sway?Math.sin(p.t*p.sway+p.r)*26*dt:0); p.y+=p.vy*dt; p.r+=p.vr*dt;
      c.save(); if(p.k!=='comet'){ c.translate(p.x,p.y); if(p.k!=='text') c.rotate(p.r); } DRAW[p.k](p,Math.min(1,(p.life-p.t)/(p.life*.35))); c.restore(); }
    raf=list.length?requestAnimationFrame(loop):0; if(!raf) c.clearRect(0,0,W,H);
  }
  const api={
    init, add, GOLD, PARTY,
    burst(x,y,n,o={}){ if(still) n=Math.ceil(n/4); for(let i=0;i<n;i++){ const a=R(0,6.283), v=R(.35,1)*(o.v||220); add({k:pick(o.k||['glint','spark']),x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g===undefined?260:o.g,drag:.955,life:R(.5,1)*(o.life||.9),s:R(.6,1.2)*(o.s||6),col:pick(o.col||GOLD),r:R(0,6),vr:R(-6,6)}); } },
    /* pluie d'éclats sur le pourtour d'une carte */
    edge(r,o={}){ const n=still?6:(o.n||22); for(let i=0;i<n;i++){ const u=Math.random()*2*(r.width+r.height); let x,y; if(u<r.width){x=r.left+u;y=r.top;} else if(u<r.width+r.height){x=r.right;y=r.top+u-r.width;} else if(u<2*r.width+r.height){x=r.left+u-r.width-r.height;y=r.bottom;} else {x=r.left;y=r.top+u-2*r.width-r.height;} const dx=x-(r.left+r.width/2), dy=y-(r.top+r.height/2), d=Math.hypot(dx,dy)||1, v=R(30,130); add({k:pick(o.k||['glint','spark','glint']),x,y,vx:dx/d*v,vy:dy/d*v-20,g:120,drag:.95,life:R(.45,.95),s:R(3,8),col:pick(o.col||GOLD),r:R(0,3),vr:R(-3,3)}); } },
    feathers(x,y,n){ if(still) n=2; for(let i=0;i<n;i++) add({k:'feather',x:x+R(-16,16),y:y+R(-12,12),vx:R(-150,150),vy:R(-210,-50),g:120,drag:.95,sway:R(3,5),life:R(1.3,2.3),s:R(6,10),col:pick(PLUME),r:R(0,6),vr:R(-3,3)}); },
    comet(a,b,o={}){ add({k:'comet',x0:a.x,y0:a.y,x1:b.x,y1:b.y,mx:(a.x+b.x)/2+R(-60,60),my:Math.min(a.y,b.y)-R(20,80),life:o.life||.6,s:o.s||8,col:o.col||'#ffd447',end:o.end,delay:o.delay||0}); },
    text(x,y,txt,o={}){ const s=o.s||30; add(Object.assign({k:'text',x,y,vy:-34,drag:.985,life:1.25,s,txt},o)); const l=list[list.length-1]; if(l){ const half=txt.length*s*.34; l.x=Math.max(half+6,Math.min(W-half-6,x)); l.y=Math.max(s,y); } },
    ring(x,y,s,col='#ffe27a'){ add({k:'ring',x,y,life:.55,s,col}); },
    notes(x,y,n=5){ for(let i=0;i<n;i++) add({k:'glyph',txt:pick(['♪','♫','♬']),x,y,vx:R(30,150),vy:R(-120,-40),drag:.975,sway:4,life:R(1,1.7),s:R(18,28),col:pick(['#ffd447','#ff8fa3','#8fe3ff']),delay:i*.12,vr:R(-.6,.6)}); },
    zzz(x,y){ add({k:'glyph',txt:'z',x,y,vx:R(10,24),vy:-26,sway:2.4,life:1.9,s:R(14,24),col:'#cfe6ff'}); },
    tear(x,y,s){ add({k:'tear',x,y,vx:R(-14,14),vy:R(-10,6),g:420,life:.55,s:s||4}); },
    confetti(n){ if(still) return; for(let i=0;i<n;i++) add({k:Math.random()<.12?'coin':'conf',x:R(0,W),y:R(-60,-10),vx:R(-30,30),vy:R(60,190),g:40,drag:.995,sway:R(2,4),life:R(2.6,4.4),s:R(7,12),col:pick(PARTY),r:R(0,6),vr:R(-4,4)}); },
    clear(){ list=[]; }
  };
  return api;
})();
