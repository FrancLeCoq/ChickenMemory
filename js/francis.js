/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir / see LICENSE. */
/* ============================================================
   FRANCIS — la marionnette du coq.

   Une seule illustration (assets/francis-rig.webp), découpée en calques :
   queue, pattes, corps + tête, bec (4 expressions), béret, pièce, aile.
   Chaque calque est un petit maillage que l'on déforme à chaque image, puis
   que l'on dessine en WebGL. Les yeux et les sourcils, eux, sont peints à la
   volée : c'est ce qui lui permet de suivre les cartes du regard.

   Trois étages d'animation se superposent :
     1. l'attitude (setMood)  : la posture de fond, qui respire en continu ;
     2. le geste   (play)     : une réaction courte — saut, refus, magie… ;
     3. les ressorts          : queue, barbillons, pièce et béret suivent le
                                mouvement avec un temps de retard.

   Unités : celles de l'illustration d'origine (1024 × 1536, y vers le bas).
   ============================================================ */
'use strict';
const Francis = (() => {
  const SRC = 'assets/francis-rig.webp', ATLAS = 1024;
  /* nom : [x, y, l, h dans l'atlas,  x, y, l, h dans le personnage] */
  const PARTS = {
    body:[2,2,386,512,252,226,772,1024], tail:[392,2,245,309,36,410,490,618],
    beret:[641,2,281,189,444,80,562,378], wing:[2,518,186,176,194,778,372,352],
    legN:[192,518,129,138,372,1158,258,276], legF:[325,518,150,135,594,1136,300,270],
    shock:[479,518,108,134,700,474,216,268], sad:[591,518,107,112,682,472,214,224],
    smile:[702,518,114,104,680,470,228,208], coin:[820,518,77,83,838,558,154,166],
    closed:[901,518,115,82,686,472,230,164]
  };
  const GRID = {body:[14,18], tail:[7,8], beret:[6,4], wing:[8,8], legN:[3,5], legF:[3,5],
                shock:[4,4], sad:[4,4], smile:[4,4], coin:[2,2], closed:[4,4], eyes:[8,4], brows:[8,2], wingF:[8,8]};
  /* la fenêtre visible, en unités du personnage : de la marge pour sauter et lancer le béret */
  const VIEW = {x:-330, y:-560, w:1780, h:2040}, FOOT = {x:590, y:1405};
  /* les yeux et les sourcils partagent une petite texture peinte en 2D */
  const EYE = {x:600, y:376, w:404, h:176}, BROW = {x:600, y:250, w:404, h:140};
  const ES = .8, ETW = 324, ETH = 256, BROW_TY = 143;

  /* ---------- petits outils ---------- */
  const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
  const lerp  = (a,b,t) => a+(b-a)*t;
  const smooth = (a,b,v) => { const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); };
  const bump  = (u,a,b,c,d) => smooth(a,b,u)*(1-smooth(c,d,u));       // monte, tient, redescend
  const arc   = u => (u<=0||u>=1) ? 0 : 4*u*(1-u);                    // une parabole : le saut
  const outBack = t => { const c=1.9; t=clamp(t)-1; return t*t*((c+1)*t+c)+1; };
  const rad = Math.PI/180, sin = Math.sin, cos = Math.cos;

  const REST = {
    x:0, y:0, rot:0, squash:0, yaw:0,           // tout le corps, autour des pieds
    crouch:0, lean:0, breath:0,                 // le buste, pieds au sol
    head:0, hx:0, hy:0, turn:0, nod:0,          // la tête
    tail:0, wing:0, wingBend:0, wingF:0,        // queue et ailes
    legN:0, legF:0, legNr:0, legFr:0,           // pattes : lever, pivoter
    beretY:0, beretR:0, coin:0,
    brow:0, browA:0, lid:.1, lidLow:0, ex:0, ey:0, pupil:1
  };
  const KEYS = Object.keys(REST);

  /* ============================================================
     ATTITUDES — la posture de fond. Chacune écrit dans la pose p.
     ============================================================ */
  const MOODS = {
    calm(t,p){
      p.head += sin(t*.9)*1.6; p.lean += sin(t*.7)*5; p.tail += sin(t*1.3)*3;
      p.beak='closed';
    },
    /* une carte est retournée : il se penche, sourcil levé, et attend la suite */
    curious(t,p){
      p.lean += 20; p.head += 5+sin(t*2.2)*2; p.hy += -14; p.nod += .35; p.brow += .55; p.lid = .02;
      p.tail += 7+sin(t*5)*3; p.beak='closed'; p.browA += -.15;
    },
    happy(t,p){
      p.crouch += (1-Math.abs(sin(t*4.2)))*16; p.head += sin(t*4.2)*4; p.tail += sin(t*8.4)*8; p.wing += 6+sin(t*8.4)*4;
      p.brow += .35; p.beak='smile'; p.lidLow = .22;
    },
    worried(t,p){
      p.head += -3+sin(t*1.4)*1.5; p.lean -= 10; p.crouch += 8; p.browA += .7; p.brow += .1; p.tail -= 7;
      p.x += sin(t*31)*1.2; p.beak='sad'; p.lid = .16;
    },
    sad(t,p){
      p.head += 6+sin(t*1.1)*1.5; p.nod += .8; p.hy += 34; p.lean += 8; p.crouch += 22; p.tail -= 20; p.wing -= 5;
      p.browA += 1; p.lid = .34; p.beak='sad'; p.tears=1; p.breath += Math.max(0,sin(t*5))*.35;
    },
    /* dernière paire : il ne tient plus en place */
    excited(t,p){
      p.y -= Math.abs(sin(t*7))*20; p.x += sin(t*3.5)*8; p.wing += 22+sin(t*21)*14; p.wingF = .3+sin(t*21)*.12;
      p.tail += sin(t*14)*10; p.brow += .7; p.lid = 0; p.pupil = 1.12; p.beak='smile'; p.head += sin(t*7)*3;
    },
    /* longue attente : il regarde le joueur et tape du pied */
    bored(t,p){
      const tap=Math.max(0,sin(t*9)); p.legNr += -tap*9; p.head += -4+sin(t*.8)*2; p.lid=.42; p.browA -= .25; p.brow -= .1;
      p.eyeUser=1; p.tail += sin(t*1.1)*4; p.lean -= 8; p.beak='closed';
    },
    sleep(t,p){
      const b=sin(t*1.5); p.head += 13+b*3; p.nod += 1.1; p.hy += 46+b*7; p.crouch += 44-b*5; p.lean += 12; p.tail -= 16;
      p.breath += b*.9; p.lid=1; p.beak='closed'; p.wing -= 4; p.zzz=1;
    },
    /* la distribution : il lance les cartes d'un revers d'aile */
    deal(t,p){
      const s=sin(t*17); p.wing += 44+s*32; p.wingBend += s*22; p.lean += 12+s*8; p.head += -4+s*3; p.tail += s*7;
      p.crouch += 10+s*6; p.nod += .3; p.brow += .3; p.beak='smile'; p.lid=.12;
    },
    /* la victoire : une vraie danse, sur deux temps */
    party(t,p){
      const b=t*6.6, k=sin(b), h=Math.abs(cos(b));
      p.x += k*46; p.y -= h*34; p.rot += k*5; p.squash += (h-.5)*.07; p.head += -k*9; p.lean += k*18;
      p.wing += 48+sin(b*2)*32; p.wingF = .55+sin(b*2+1)*.35; p.wingBend += cos(b*2)*22; p.tail += k*18;
      p.legN += Math.max(0,k)*46; p.legF += Math.max(0,-k)*46; p.brow += .5; p.beak='smile'; p.eyes='joy';
    }
  };

  /* ============================================================
     GESTES — d : durée (s). f(u,p,t) : u va de 0 à 1.
     ============================================================ */
  const ACTS = {
    /* bonjour ! */
    greet:{d:1.9, f(u,p,t){
      const w=bump(u,0,.16,.82,1); p.wing += w*(72+sin(t*13)*22); p.wingBend += w*sin(t*13-.8)*24;
      p.head += w*-7; p.turn += w*-.3; p.brow += w*.6; p.tail += w*sin(t*11)*7; p.beak='smile'; p.eyeUser=1;
      if(u>.4&&u<.62) p.wink=1; p.crouch += bump(u,0,.07,.1,.2)*28;
    }},
    wink:{d:.9, f(u,p){ const w=bump(u,0,.2,.7,1); p.head += w*8; p.eyeUser=1; p.beak='smile'; if(u>.2&&u<.7) p.wink=1; p.brow += w*.4; }},
    /* paire trouvée */
    joy:{d:1.05, f(u,p,t){
      const c=bump(u,0,.1,.12,.22), j=arc((u-.16)/.46), l=bump(u,.6,.66,.7,.95);
      p.crouch += c*70+l*46; p.y -= j*215; p.squash += j*.09-l*.05; p.wing += j*66+sin(t*36)*20*j; p.wingF = Math.max(p.wingF,j);
      p.legN += j*20; p.legF += j*34; p.legNr += j*16; p.legFr += j*-12; p.tail += -j*22+l*14; p.head += -j*8;
      p.beretY += Math.max(0,arc((u-.24)/.5))*58; p.brow += .7*(1-u); p.beak='smile'; p.eyes = u>.1&&u<.86 ? 'joy' : p.eyes;
    }},
    /* deux paires d'affilée : saut avec demi-tour complet */
    spin:{d:1.3, f(u,p,t){
      const c=bump(u,0,.1,.12,.2), j=arc((u-.15)/.52), l=bump(u,.65,.7,.74,.95);
      p.crouch += c*84+l*56; p.y -= j*285; p.yaw += smooth(.16,.64,u)*2; p.squash += j*.1-l*.06;
      p.wing += j*68; p.wingF = Math.max(p.wingF,j*.9); p.legN += j*44; p.legF += j*52; p.tail -= j*26;
      p.beretY += arc((u-.26)/.52)*92; p.beretR += j*8; p.beak='smile'; p.eyes = u>.08&&u<.92 ? 'star' : p.eyes; p.brow += .6*j;
    }},
    /* trois : lancer de béret */
    beret:{d:1.75, f(u,p,t){
      const w=bump(u,0,.1,.84,1), th=arc((u-.13)/.62), sw=bump(u,.05,.15,.2,.34), land=bump(u,.74,.78,.8,.92);
      p.crouch += bump(u,0,.08,.1,.18)*56+land*46; p.beretY += th*560; p.beretR += smooth(.13,.75,u)*720;
      p.wing += sw*92+w*30; p.head += w*-10-land*-8; p.ey -= th*.9; p.nod -= w*.5; p.x += sin(t*12)*9*w; p.brow += w*.8;
      p.tail += sin(t*15)*9*w; p.beak = u<.78?'shock':'smile'; p.eyes = u>.8?'joy':p.eyes; p.lid=0; p.lookUp=th;
    }},
    /* quatre et plus : cocorico ! */
    crow:{d:1.9, f(u,p,t){
      const c=bump(u,0,.12,.16,.26), w=bump(u,.16,.28,.8,.96), v=sin(t*46)*w;
      p.crouch += c*78; p.squash += w*.06; p.head += c*14-w*24; p.hy += c*24-w*58; p.lean += -w*24+c*10; p.nod += c*.6-w*.9;
      p.breath += c*1.4+w*.7; p.wing += w*70+v*7; p.wingF = Math.max(p.wingF,w*.95); p.wingBend += v*7; p.tail -= w*24; p.x += v*2.4;
      p.legN += w*4; p.beretY += w*10+Math.abs(v)*6; p.beak = u>.2&&u<.86 ? 'shock' : 'smile'; p.eyes = u>.2&&u<.9 ? 'joy' : p.eyes; p.brow += w*.8;
      p.y -= arc((u-.18)/.2)*70;
    }},
    love:{d:1.5, f(u,p,t){
      const w=bump(u,0,.14,.82,1); p.eyes='heart'; p.pupil += .12*sin(t*14)*w; p.head += w*sin(t*6)*8; p.beak='smile';
      p.y -= Math.abs(sin(t*9))*36*w; p.tail += w*sin(t*18)*11; p.wing += w*24;
    }},
    /* raté : sursaut, puis non de la tête */
    oops:{d:1.15, f(u,p,t){
      const s=bump(u,0,.07,.3,.42), n=bump(u,.38,.48,.86,1);
      p.y -= arc(u/.3)*92; p.x += -s*30; p.squash += s*.08; p.beretY += arc(u/.42)*104; p.beretR += -s*10; p.wing += s*66; p.wingF=Math.max(p.wingF,s*.6);
      p.turn += n*sin((u-.38)*31)*1.15; p.head += n*sin((u-.38)*31)*5; p.nod += n*.35; p.browA += n*.8; p.brow += s*1.1; p.lid = s>.2?0:.2;
      p.beak = u<.4?'shock':'sad'; p.pupil = s>.2?.62:1; p.tail -= n*8;
    }},
    /* encore raté : l'aile devant les yeux */
    facepalm:{d:1.6, f(u,p){
      const w=bump(u,.02,.2,.78,.96), sh=bump(u,.3,.36,.7,.78)*sin(u*48);
      p.wing += w*163; p.wingBend += w*4; p.head += w*9+sh*4; p.nod += w*.7; p.hy += w*24; p.turn += sh*.5; p.lean += w*12;
      p.crouch += w*20; p.browA += w; p.lid = w>.4?1:.2; p.beak='sad'; p.tail -= w*14;
    }},
    /* l'indice : tour de magie */
    magic:{d:1.5, f(u,p,t){
      const g=bump(u,0,.22,.34,.44), r=bump(u,.36,.48,.8,1);
      p.crouch += g*36; p.wing += g*16+r*66+r*sin(t*26)*8; p.wingF=Math.max(p.wingF,r*.75); p.wingBend += r*18; p.head += g*8-r*8;
      p.lean += r*22-g*8; p.eyes = u>.3&&u<.9 ? 'star' : p.eyes; p.brow += r*.8+g*-.2; p.beak = r>.3?'smile':'closed'; p.beretY += r*16; p.tail += r*sin(t*20)*8;
    }},
    /* la paire vient d'un indice : petit clin d'œil complice, sans fanfare */
    shrug:{d:1.1, f(u,p){
      const w=bump(u,0,.2,.7,1); p.wing += w*50; p.wingF=Math.max(p.wingF,w*.5); p.head += w*11; p.hy += w*12; p.eyeUser=1; p.brow += w*.6; p.browA += w*.2;
      p.beak='closed'; if(u>.3&&u<.66) p.wink=1; p.crouch += w*12;
    }},
    /* réveil en sursaut */
    startle:{d:.85, f(u,p,t){
      const s=bump(u,0,.1,.5,1); p.y -= arc(u/.45)*130; p.squash += s*.09; p.beretY += arc(u/.6)*120; p.wing += s*(70+sin(t*40)*20); p.wingF=Math.max(p.wingF,s*.7);
      p.brow += s*1.2; p.lid=0; p.pupil=.6; p.beak='shock'; p.tail -= s*20;
    }},
    /* petites occupations quand il ne se passe rien */
    scratch:{d:1.5, f(u,p,t){
      const w=bump(u,0,.15,.8,1); p.legFr += w*(Math.max(0,sin(t*15))*-24); p.legF += w*(Math.max(0,sin(t*15))*18); p.head += w*9; p.nod += w*.8; p.ey += w*.7; p.lean += w*16; p.tail += w*sin(t*15)*6;
    }},
    preen:{d:1.7, f(u,p,t){
      const w=bump(u,0,.2,.78,1); p.head += w*-12+w*sin(t*17)*3; p.turn += w*-1.1; p.nod += w*.5; p.wing += w*34; p.ex -= w*.8; p.ey += w*.6; p.lid = lerp(.1,.45,w); p.tail += w*8;
    }},
    coin:{d:1.4, f(u,p,t){
      const w=bump(u,0,.12,.8,1); p.coin += w*sin(t*12)*26; p.head += w*sin(t*6)*5; p.ex += w*.5; p.ey += w*.7; p.beak='smile'; p.brow += w*.4;
    }},
    look:{d:1.8, f(u,p){ const a=u<.5?-1:1, w=bump(u%.5*2,.05,.3,.75,1); p.turn += a*w*.9; p.ex += a*w; p.head += a*w*4; p.brow += w*.3; }}
  };

  /* ============================================================
     Moteur
     ============================================================ */
  let cv, gl, prog, loc, tex, eyeTex, vbo, ibo, eyeCv, ex, ready=false, failed=false, host=null, raf=0, last=0, T=0;
  let layers=[], verts, scale=1, still=false, onEvent=null;
  let mood='calm', moodW=1, prevMood='calm', act=null, queue=[], blinkAt=1.5, blinkT=-1, fidgetAt=6;
  const gaze={on:false, x:0, y:0, cx:0, cy:0, until:0};
  const spr={tail:[0,0], watt:[0,0], coin:[0,0], head:[0,0], beret:[0,0]};
  let P={...REST}, S={...REST}, disc={}, lastRoot={x:0,y:0,h:0}, eyeKey='';

  const VS='attribute vec2 p;attribute vec2 t;varying vec2 v;uniform vec4 m;void main(){v=t;gl_Position=vec4(p*m.xy+m.zw,0.,1.);}';
  const FS='precision mediump float;varying vec2 v;uniform sampler2D s;uniform float a;void main(){gl_FragColor=texture2D(s,v)*a;}';

  function shader(type,src){ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; }

  function build(){
    /* ordre de dessin, du fond vers l'avant */
    const order=['tail','wingF','legF','legN','eyes','body','closed','smile','shock','sad','coin','beret','brows','wing'];
    const idx=[]; let n=0; layers=[];
    for(const name of order){
      const [nx,ny]=GRID[name], eye=name==='eyes'||name==='brows', q=PARTS[name==='wingF'?'wing':name];
      const r = name==='eyes' ? [0,0,EYE.w*ES,EYE.h*ES,EYE.x,EYE.y,EYE.w,EYE.h]
              : name==='brows' ? [0,BROW_TY,BROW.w*ES,BROW.h*ES,BROW.x,BROW.y,BROW.w,BROW.h] : q;
      const tw=eye?ETW:ATLAS, th=eye?ETH:ATLAS, base=n, i0=idx.length, pts=[];
      for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
        const u=i/nx, v=j/ny; pts.push([r[4]+u*r[6], r[5]+v*r[7], (r[0]+u*r[2])/tw, (r[1]+v*r[3])/th]); n++;
      }
      for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a=base+j*(nx+1)+i, b=a+nx+1; idx.push(a,a+1,b,b,a+1,b+1); }
      layers.push({name, eye, pts, base, i0, count:idx.length-i0});
    }
    verts=new Float32Array(n*4);
    for(const l of layers) l.pts.forEach((q,k)=>{ const o=(l.base+k)*4; verts[o+2]=q[2]; verts[o+3]=q[3]; });
    return new Uint16Array(idx);
  }

  function initGL(img){
    cv=document.createElement('canvas'); cv.className='francis-cv';
    const o={alpha:true, premultipliedAlpha:true, antialias:true, preserveDrawingBuffer:!!window.__francisKeep};
    gl=cv.getContext('webgl2',o)||cv.getContext('webgl',o);
    if(!gl) throw new Error('no webgl');
    cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); ready=false; });
    cv.addEventListener('webglcontextrestored',()=>{ setup(img); ready=true; });
    setup(img);
  }
  function setup(img){
    const idx=build();
    prog=gl.createProgram(); gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS)); gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));
    gl.linkProgram(prog); if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error('shader');
    gl.useProgram(prog); loc={m:gl.getUniformLocation(prog,'m'), a:gl.getUniformLocation(prog,'a')};
    vbo=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vbo); gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
    ibo=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
    const ap=gl.getAttribLocation(prog,'p'), at=gl.getAttribLocation(prog,'t');
    gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,16,0);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at,2,gl.FLOAT,false,16,8);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); wrap();
    eyeCv=document.createElement('canvas'); eyeCv.width=ETW; eyeCv.height=ETH; ex=eyeCv.getContext('2d'); eyeKey='';
    eyeTex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,eyeTex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,eyeCv);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); wrap();
  }
  function wrap(){ gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); }

  /* ---------- les yeux : iris, paupières, cœurs, étoiles… ---------- */
  const L_EYE=[694,463,80,78], R_EYE=[927,461,68,79];
  function star(c,x,y,r,n=5,k=.46,rot=-Math.PI/2){ c.beginPath(); for(let i=0;i<n*2;i++){ const a=rot+i*Math.PI/n, q=i%2?r*k:r; c.lineTo(x+cos(a)*q,y+sin(a)*q); } c.closePath(); }
  function heart(c,x,y,s){ c.beginPath(); c.moveTo(x,y+s*.92); c.bezierCurveTo(x-s*1.5,y-s*.05,x-s*.85,y-s*1.15,x,y-s*.38); c.bezierCurveTo(x+s*.85,y-s*1.15,x+s*1.5,y-s*.05,x,y+s*.92); c.closePath(); }
  function pip(c,kind,x,y,s){
    if(kind==='hearts'){ heart(c,x,y,s); c.fill(); return; }
    if(kind==='diamonds'){ c.beginPath(); c.moveTo(x,y-s*1.12); c.quadraticCurveTo(x+s*.3,y-s*.4,x+s*.86,y); c.quadraticCurveTo(x+s*.3,y+s*.4,x,y+s*1.12); c.quadraticCurveTo(x-s*.3,y+s*.4,x-s*.86,y); c.quadraticCurveTo(x-s*.3,y-s*.4,x,y-s*1.12); c.fill(); return; }
    if(kind==='spades'){ c.save(); c.translate(x,y-s*.1); c.scale(1,-1); heart(c,0,-s*.02,s*.92); c.fill(); c.restore(); }
    else for(const [a,b] of [[0,-.5],[-.52,.22],[.52,.22]]){ c.beginPath(); c.arc(x+a*s,y+b*s,s*.47,0,7); c.fill(); }
    c.beginPath(); c.moveTo(x-s*.1,y); c.quadraticCurveTo(x-s*.06,y+s*.75,x-s*.44,y+s*.98); c.lineTo(x+s*.44,y+s*.98); c.quadraticCurveTo(x+s*.06,y+s*.75,x+s*.1,y); c.fill();
  }
  function paintEyes(p,d){
    const r2=v=>Math.round(v*50)/50, mode=d.eyes||'normal';
    const spinT = mode==='star' ? Math.round(T*30)%200 : 0;
    const key=[mode,r2(p.ex),r2(p.ey),r2(p.lid),r2(p.lidLow),r2(p.pupil),r2(p.brow),r2(p.browA),d.wink?1:0,d.blink?r2(d.blink):0,spinT].join();
    if(key===eyeKey) return; eyeKey=key;
    const c=ex; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ETW,ETH);
    c.save(); c.beginPath(); c.rect(0,0,ETW,EYE.h*ES); c.clip();
    c.setTransform(ES,0,0,ES,-EYE.x*ES,-EYE.y*ES);
    [L_EYE,R_EYE].forEach(([x,y,rx,ry],i)=>{
      c.save(); c.beginPath(); c.ellipse(x,y,rx+8,ry+8,0,0,7); c.clip();
      let g=c.createRadialGradient(x-rx*.1,y-ry*.05,ry*.25,x,y,ry*1.2); g.addColorStop(0,'#fffef8'); g.addColorStop(.68,'#fbeedd'); g.addColorStop(1,'#d0a68a');
      c.fillStyle=g; c.fillRect(x-rx-9,y-ry-9,rx*2+18,ry*2+18);
      const shut=Math.max(p.lid, d.blink||0, (d.wink&&i===1)?1:0);
      const nx=x-(i?2:-4)+p.ex*rx*.36, ny=y+4+p.ey*ry*.34;
      if(mode==='joy' && !(d.wink&&i===1)){
        c.strokeStyle='#241009'; c.lineWidth=17; c.lineCap='round'; c.beginPath(); c.arc(x,y+30,rx*.6,Math.PI*1.13,Math.PI*1.87); c.stroke();
      } else if(shut>.93){
        c.fillStyle='#c4722f'; c.fillRect(x-rx-9,y-ry-9,rx*2+18,ry*2+18);
        g=c.createLinearGradient(0,y-ry,0,y+ry); g.addColorStop(0,'rgba(90,40,10,.55)'); g.addColorStop(.5,'rgba(255,180,90,.12)'); g.addColorStop(1,'rgba(90,40,10,.35)'); c.fillStyle=g; c.fillRect(x-rx-9,y-ry-9,rx*2+18,ry*2+18);
        c.strokeStyle='#241009'; c.lineWidth=13; c.lineCap='round'; c.beginPath(); c.arc(x,y-24,rx*.72,Math.PI*.16,Math.PI*.84); c.stroke();
      } else if(mode==='heart'){
        const s=ry*.7*p.pupil; g=c.createLinearGradient(0,y-s,0,y+s); g.addColorStop(0,'#ff6d86'); g.addColorStop(1,'#d3123a'); c.fillStyle=g; heart(c,x,y+4,s); c.fill();
        c.strokeStyle='#6b0a1e'; c.lineWidth=6; c.stroke(); c.fillStyle='rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x-s*.42,y-s*.3,s*.17,s*.24,.5,0,7); c.fill();
      } else if(mode==='star'){
        const a=-Math.PI/2+spinT*.035; c.lineJoin='round'; star(c,x,y+3,ry*.76,5,.5,a); g=c.createLinearGradient(0,y-ry*.7,0,y+ry*.7); g.addColorStop(0,'#fff3a0'); g.addColorStop(1,'#ffab1c'); c.fillStyle=g; c.fill();
        c.strokeStyle='#8a4a06'; c.lineWidth=7; c.stroke(); c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(x-12,y-14,8,0,7); c.fill();
      } else if(mode.startsWith('suit:')){
        const k=mode.slice(5), red=k==='hearts'||k==='diamonds';
        g=c.createLinearGradient(0,y-ry*.6,0,y+ry*.6); g.addColorStop(0,red?'#f8455c':'#3b3850'); g.addColorStop(1,red?'#b40d2b':'#08070f'); c.fillStyle=g; pip(c,k,x,y+2,ry*.6);
        c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x-ry*.2,y-ry*.14,5,8,.5,0,7); c.fill();
      } else {
        const R=ry*.56, q=R*.68*p.pupil;
        g=c.createRadialGradient(nx,ny+R*.3,R*.1,nx,ny,R); g.addColorStop(0,'#c9782e'); g.addColorStop(.75,'#7a3a12'); g.addColorStop(1,'#2a1006');
        if(p.pupil>.8){ c.fillStyle=g; c.beginPath(); c.arc(nx,ny,R,0,7); c.fill(); }
        c.fillStyle='#120604'; c.beginPath(); c.arc(nx,ny,q,0,7); c.fill();
        c.fillStyle='#fff'; c.beginPath(); c.arc(nx+q*.36,ny-q*.42,q*.36,0,7); c.fill(); c.globalAlpha=.7; c.beginPath(); c.arc(nx-q*.42,ny+q*.4,q*.17,0,7); c.fill(); c.globalAlpha=1;
      }
      /* paupières, inclinées selon l'humeur */
      if(shut<=.93 && mode!=='joy'){
        const tilt=p.browA*(i?1:-1)*.34;
        const lid=(k,dir)=>{ if(k<=.01) return; c.save(); c.translate(x,y+dir*(-ry+ry*2*k)); c.rotate(dir>0?tilt:0);
          g=c.createLinearGradient(0,dir*-60,0,0); g.addColorStop(0,'#8f4717'); g.addColorStop(1,'#d8853a'); c.fillStyle=g; c.fillRect(-rx*1.6,dir>0?-ry*2.4:0,rx*3.2,ry*2.4);
          c.fillStyle='#241009'; c.fillRect(-rx*1.6,dir>0?-8:0,rx*3.2,8); c.restore(); };
        lid(Math.max(p.lid,d.blink||0),1); lid(p.lidLow,-1);
      }
      /* reflet du verre */
      c.globalAlpha=.16; c.fillStyle='#fff'; c.beginPath(); c.moveTo(x-rx*.95,y+ry*.25); c.lineTo(x-rx*.05,y-ry*1.1); c.lineTo(x+rx*.42,y-ry*1.1); c.lineTo(x-rx*.72,y+ry*.72); c.closePath(); c.fill(); c.globalAlpha=1;
      c.restore();
    });
    c.restore();
    /* sourcils */
    c.save(); c.beginPath(); c.rect(0,BROW_TY,ETW,ETH-BROW_TY); c.clip(); c.setTransform(ES,0,0,ES,-BROW.x*ES,-BROW.y*ES+BROW_TY);
    [[700,362,50],[912,358,38]].forEach(([x,y,w],i)=>{
      c.save(); c.translate(x,y-p.brow*34); c.rotate(p.browA*(i?1:-1)*.36+(i?.1:-.06)); c.beginPath(); c.moveTo(-w,9); c.quadraticCurveTo(0,-27,w,7); c.quadraticCurveTo(0,-5,-w,9); c.closePath();
      c.fillStyle='#2a1208'; c.strokeStyle='#2a1208'; c.lineWidth=7; c.lineJoin='round'; c.fill(); c.stroke();
      c.strokeStyle='rgba(255,190,130,.35)'; c.lineWidth=3; c.beginPath(); c.moveTo(-w*.6,-6); c.quadraticCurveTo(0,-20,w*.5,-6); c.stroke(); c.restore();
    });
    c.restore();
    gl.bindTexture(gl.TEXTURE_2D,eyeTex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,eyeCv);
  }

  /* ---------- déformations ---------- */
  const out=[0,0];
  function rot(x,y,cx,cy,a){ const s=sin(a), c=cos(a), dx=x-cx, dy=y-cy; out[0]=cx+dx*c-dy*s; out[1]=cy+dx*s+dy*c; }
  /* le corps et la tête : un seul maillage souple, sans couture au cou */
  function flesh(x,y){
    const h=smooth(925,655,y), c=smooth(1235,820,y), b=S.breath;
    const bx=Math.exp(-(((x-680)/330)**2+((y-985)/230)**2));
    let X=x+(x-680)*bx*b*.035, Y=y+(y-1120)*bx*b*.03;
    if(h>0){
      const d=Math.exp(-(((x-815)/210)**2+((y-520)/190)**2))*h;
      X+=S.turn*36*d-S.turn*7*h; Y+=S.nod*30*d;
      if(y>600&&y<880){ const w=Math.exp(-(((x-775)/110)**2+((y-775)/85)**2)); X+=spr.watt[0]*w; }
      rot(X,Y,712,850,(S.head+spr.head[0])*rad*h); X=out[0]+S.hx*h; Y=out[1]+S.hy*h;
    }
    X+=S.lean*c*c; Y+=S.crouch;
    out[0]=X; out[1]=Y;
  }
  /* tout le personnage, autour des pieds */
  function root(){
    let x=out[0]-FOOT.x, y=out[1]-FOOT.y; const k=S.squash+S.crouch*.0002;
    y*=1+k; x*=1-k*.75; x*=yawC;
    const a=S.rot*rad, s=sin(a), c=cos(a); out[0]=FOOT.x+x*c-y*s+S.x; out[1]=FOOT.y+x*s+y*c+S.y;
  }
  let yawC=1;
  const DEF={
    body(x,y){ flesh(x,y); },
    tail(x,y){ const r=Math.hypot(x-430,y-800), a=(S.tail*(.35+.65*clamp(r/430))+spr.tail[0]*clamp(r/420))*rad; rot(x,y,430,800,a); out[1]+=S.crouch; out[0]+=S.lean*.35; },
    legN(x,y){ const k=1-smooth(1190,1300,y); rot(x,y,465,1215,S.legNr*rad); out[1]-=S.legN; out[1]+=S.crouch*k*.6; },
    legF(x,y){ const k=1-smooth(1170,1280,y); rot(x,y,700,1195,S.legFr*rad); out[1]-=S.legF; out[1]+=S.crouch*k*.6; },
    wing(x,y){
      const r=clamp(Math.hypot(x-598,y-835)/470), a=(S.wing*(.72+.28*r)+S.wingBend*r*r)*rad; rot(x,y,598,835,a);
      /* levée, l'aile s'écarte du corps pour ne pas cacher le visage */
      const X=out[0]-92*smooth(38,86,S.wing)*(1-smooth(120,150,S.wing)), Y=out[1]; flesh(598,835); out[0]=X+out[0]-598; out[1]=Y+out[1]-835;
    },
    wingF(x,y){
      const f=S.wingF, r=clamp(Math.hypot(x-598,y-835)/470), k=.55+.5*clamp(f*1.6);
      let dx=-(x-598)*k, dy=(y-835)*k; const a=(-f*108+34*(1-clamp(f*1.6))-S.wingBend*r*r*.8)*rad, s=sin(a), c=cos(a);
      const X=868+dx*c-dy*s, Y=850+dx*s+dy*c; flesh(868,850); out[0]=X+out[0]-868; out[1]=Y+out[1]-850;
    },
    beret(x,y){ rot(x,y,725,250,(S.beretR+spr.beret[0]*.25)*rad); const X=out[0], Y=out[1]-S.beretY; const k=clamp(S.beretY/90); flesh(725,330); const ax=out[0]-725, ay=out[1]-330;
      if(k<1){ flesh(X,Y+S.beretY); const fx=out[0], fy=out[1]-S.beretY; out[0]=lerp(fx,X+ax,k); out[1]=lerp(fy,Y+ay,k); } else { out[0]=X+ax; out[1]=Y+ay; } },
    coin(x,y){ rot(x,y,898,580,(S.coin+spr.coin[0])*rad); const X=out[0], Y=out[1]; flesh(898,580); out[0]=X+out[0]-898; out[1]=Y+out[1]-580; }
  };

  function spring(s,target,k,d,dt){ s[1]+=(-(s[0]-target)*k-s[1]*d)*dt; s[0]+=s[1]*dt; }

  /* ---------- la pose de l'instant ---------- */
  function pose(dt){
    const p={...REST}, d={beak:'closed'};
    Object.defineProperties(p,{ // les choix « tout ou rien » passent par les mêmes fonctions que la pose
      beak:{set:v=>d.beak=v,get:()=>d.beak}, eyes:{set:v=>d.eyes=v,get:()=>d.eyes}, wink:{set:v=>d.wink=v}, eyeUser:{set:v=>d.user=v},
      tears:{set:v=>d.tears=v}, zzz:{set:v=>d.zzz=v}, lookUp:{set:v=>d.up=v}
    });
    p.breath += sin(T*2.3)*.42; p.hy += sin(T*2.3-.5)*-3.5;
    (MOODS[mood]||MOODS.calm)(T,p);
    if(act){
      act.t+=dt; const u=act.t/act.d;
      if(u>=1){ const done=act.done; act=null; if(done) done(); if(!act&&queue.length) start(...queue.shift()); }
      else ACTS[act.name].f(u,p,T);
    }
    /* regard */
    const now=T, g=gaze.on&&now<gaze.until;
    if(g&&!d.user){ p.ex+=gaze.x; p.ey+=gaze.y; p.turn+=gaze.x*.75; p.nod+=gaze.y*.45; p.head+=gaze.x*3.5+gaze.y*2; }
    else if(d.user){ p.ey+=.1; }
    else if(mood==='calm'){ p.ex+=sin(T*.53)*.35+sin(T*1.7)*.1; p.ey+=.25+sin(T*.39)*.2; }
    if(d.up) p.ey-=d.up*.6;
    p.ex=clamp(p.ex,-1,1); p.ey=clamp(p.ey,-1,1);
    /* clignements */
    if(blinkT>=0){ blinkT+=dt/.17; if(blinkT>=1){ blinkT=-1; blinkAt=T+(Math.random()<.2?.18:1.6+Math.random()*3.4); } else d.blink=arc(blinkT)>.35?1:arc(blinkT); }
    else if(T>blinkAt) blinkT=0;
    if(mood==='sleep'||d.eyes) d.blink=0;
    return [p,d];
  }

  function step(dt){
    T+=dt;
    const [p,d]=pose(dt); disc=d;
    /* la pose rejoint sa cible vite mais sans à-coup ; la rotation complète et le béret en vol ne se lissent pas */
    const k=1-Math.exp(-dt*(act?26:11));
    for(const key of KEYS){ if(key==='yaw'||key==='beretR'){ S[key]=p[key]; continue; } S[key]+=(p[key]-S[key])*((key==='lid'||key==='ex'||key==='ey')?1-Math.exp(-dt*18):k); }
    S.beretR%=360;
    yawC=cos(S.yaw*Math.PI); if(Math.abs(yawC)<.06) yawC=yawC<0?-.06:.06;
    /* ressorts : la chair suit le mouvement avec retard */
    const vx=(S.x+S.lean*.8-lastRoot.x)/dt, vy=(S.y+S.crouch-lastRoot.y)/dt, vh=(S.head-lastRoot.h)/dt;
    lastRoot={x:S.x+S.lean*.8,y:S.y+S.crouch,h:S.head};
    const dtc=Math.min(dt,.033), n=2;
    for(let i=0;i<n;i++){
      spring(spr.tail,clamp(vy*.018-vx*.02,-30,30),130,9,dtc/n); spring(spr.watt,clamp(-vx*.05-vh*.22,-34,34),190,9,dtc/n);
      spring(spr.coin,clamp(-vx*.05-vh*.2,-46,46)+sin(T*1.9)*3,95,4.2,dtc/n); spring(spr.beret,clamp(-vh*.12,-14,14),220,12,dtc/n);
    }
  }

  function draw(){
    const w=cv.width, h=cv.height; paintEyes(S,disc);
    for(const l of layers){
      const f=DEF[l.name]||flesh; let o=l.base*4;
      for(const q of l.pts){ f(q[0],q[1]); root(); verts[o]=out[0]; verts[o+1]=out[1]; o+=4; }
    }
    gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog);
    gl.uniform4f(loc.m, 2/VIEW.w, -2/VIEW.h, -1-2*VIEW.x/VIEW.w, 1+2*VIEW.y/VIEW.h); gl.uniform1f(loc.a,1);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,verts);
    let cur=null;
    for(const l of layers){
      if((l.name==='closed'||l.name==='smile'||l.name==='shock'||l.name==='sad')&&l.name!==disc.beak) continue;
      if(l.name==='wingF'&&S.wingF<.03) continue;
      const t=l.eye?eyeTex:tex; if(t!==cur){ gl.bindTexture(gl.TEXTURE_2D,t); cur=t; }
      gl.drawElements(gl.TRIANGLES,l.count,gl.UNSIGNED_SHORT,l.i0*2);
    }
  }

  function frame(ts){
    raf=requestAnimationFrame(frame);
    if(!ready||!host||!host.isConnected||!cv.clientWidth) { last=ts; return; }
    const dt=clamp((ts-last)/1000,.001,.05); last=ts;
    if(still&&!act&&T>.4) return;                 // « mouvement réduit » : il ne bouge que pour réagir
    step(dt);
    if(mood==='calm'&&!act&&T>fidgetAt&&!(gaze.on&&T<gaze.until)){ fidgetAt=T+5+Math.random()*6; start(['scratch','preen','coin','look'][(Math.random()*4)|0]); }
    draw();
    if(onEvent&&(disc.tears||disc.zzz)) onEvent(disc.tears?'tears':'zzz',dt);
  }

  function start(name,done){ if(!ACTS[name]) return; act={name,t:0,d:ACTS[name].d,done}; fidgetAt=Math.max(fidgetAt,T+5); }

  function resize(){
    if(!host||!cv) return; const H=host.clientHeight; if(!H) return;
    /* --fh : hauteur du coq en pixels ; la toile déborde autour pour les sauts */
    const fh=parseFloat(getComputedStyle(host).getPropertyValue('--fh'))||H; scale=fh/1330;
    const dpr=Math.min(window.devicePixelRatio||1,2.5), w=VIEW.w*scale, h=VIEW.h*scale;
    cv.style.width=w+'px'; cv.style.height=h+'px'; cv.style.left=`calc(50% - ${(FOOT.x-VIEW.x)*scale}px)`; cv.style.bottom=-(VIEW.y+VIEW.h-FOOT.y)*scale+'px';
    const W=Math.round(w*dpr), HH=Math.round(h*dpr); if(cv.width!==W||cv.height!==HH){ cv.width=W; cv.height=HH; if(ready) draw(); }
  }

  const api={
    ACTS, MOODS, VIEW, FOOT, drawPip:pip,
    load(){
      still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
      return new Promise(res=>{
        const img=new Image();
        img.onload=()=>{ try{ initGL(img); ready=true; last=performance.now(); raf=requestAnimationFrame(frame); if(host) api.mount(host); }catch(e){ failed=true; if(host) api.mount(host); } res(!failed); };
        img.onerror=()=>{ failed=true; if(host) api.mount(host); res(false); };
        img.src=SRC;
      });
    },
    /* déplace Francis dans un autre décor : il n'y en a qu'un */
    mount(el){
      host=el; if(!el) return;
      if(failed){ el.classList.add('francis-static'); return; }   // sans WebGL : l'illustration fixe prend le relais (CSS)
      if(cv){ el.appendChild(cv); resize(); }
    },
    resize,
    mood(m){ if(m!==mood){ prevMood=mood; mood=m; if(m!=='calm') queue=[]; } },
    getMood:()=>mood,
    /* joue un geste ; mode 'then' : après celui en cours */
    play(name,then){ return new Promise(r=>{ if(then&&act) queue.push([name,r]); else { queue=[]; start(name,r); } }); },
    acting:()=>act?act.name:null,
    stop(){ act=null; queue=[]; },
    /* suit un point de l'écran du regard */
    lookAt(cx,cy,secs=1.6){
      const h=api.point(810,470); if(!h) return; const dx=cx-h.x, dy=cy-h.y, n=Math.max(60,Math.hypot(dx,dy)); gaze.x=clamp(dx/n*1.25,-1,1); gaze.y=clamp(dy/n*1.1,-1,1); gaze.on=true; gaze.until=T+secs;
    },
    lookAway(){ gaze.on=false; },
    /* position à l'écran d'un point du personnage (yeux, aile, bec…) */
    point(x,y){
      if(!host) return null; const r=host.getBoundingClientRect(); if(!r.height) return null;
      if(ready){ flesh(x,y); root(); } else { out[0]=x; out[1]=y; }
      const s=ready?scale:Math.min(r.height,230)/1330; return {x:r.left+r.width/2+(out[0]-FOOT.x)*s, y:r.bottom+(out[1]-FOOT.y)*s};
    },
    wingTip(){ if(!host) return null; if(ready){ DEF.wing(230,1080); root(); const r=host.getBoundingClientRect(); return {x:r.left+r.width/2+(out[0]-FOOT.x)*scale, y:r.bottom+(out[1]-FOOT.y)*scale}; } return api.point(300,900); },
    on(fn){ onEvent=fn; },
    get ready(){ return ready; }, get failed(){ return failed; }, canvas:()=>cv,
    /* pose figée, pour fabriquer les cartes (outils) */
    snapshot(moodName,actName,u,extra={}){
      cancelAnimationFrame(raf); mood=moodName; act=null; T=extra.T||1; for(const k in spr) spr[k]=[0,0];
      const p={...REST}, d={beak:'closed'};
      Object.defineProperties(p,{beak:{set:v=>d.beak=v,get:()=>d.beak},eyes:{set:v=>d.eyes=v,get:()=>d.eyes},wink:{set:v=>d.wink=v},eyeUser:{set:v=>{}},tears:{set:v=>{}},zzz:{set:v=>{}},lookUp:{set:v=>{}}});
      if(moodName) MOODS[moodName](T,p); if(actName) ACTS[actName].f(u,p,T);
      Object.assign(p,extra.pose||{}); S={...REST}; for(const k of KEYS) S[k]=p[k]; Object.assign(d,extra.disc||{}); disc=d; yawC=cos(S.yaw*Math.PI); eyeKey=''; draw();
    }
  };
  return api;
})();
