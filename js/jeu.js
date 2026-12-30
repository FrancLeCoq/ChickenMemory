/* © 2026 Francis Le Coq / $FRANC. Tous droits réservés. Voir / see LICENSE. */
/* Chicken Memory — les règles, l'interface et la mise en scène.
   Voir aussi : francis.js (le coq), decor.js (le cabaret), fx.js (les effets). */
'use strict';
const tg = window.Telegram?.WebApp;
const WALLET_PAGE = 'https://franclecoq.github.io/Wallet/connect-wallet.html';
const BACKEND     = 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1';

/* ---------- i18n ---------- */
const I18N = {
  fr:{
    tagline:'FRANCIS LE COQ', play:'JOUER', wallet:'CONNECT WALLET',
    modeEasy:'FACILE', modeNormal:'NORMAL', modeExpert:'EXPERT',
    pairsSub:p=>`${p} paires · ${p*2} cartes`,
    bestScore:'Meilleur score', bestTime:'Meilleur temps', none:'—',
    retour:'Retour', menu:'Menu', newGame:'Nouvelle', hint:'Indice',
    note:'Débloque le mode <b>EXPERT</b> et les <b>indices</b> pour les détenteurs de <b>$FRANC</b> ou une <span class="star">⭐</span>',
    wConnected:'✅ Connecté', wNoFranc:'⚠️ Connecté — aucun $FRANC', wNotConnected:'Non connecté',
    lockedTitle:'RÉSERVÉ AUX HOLDERS',
    lockedMode:'Le mode <b>EXPERT</b> est réservé aux détenteurs de <b>$FRANC</b> ou d\'une <b>⭐</b>.<br>Connecte ton wallet pour le débloquer !',
    lockedHint:'Les <b>indices</b> sont réservés aux détenteurs de <b>$FRANC</b> ou d\'une <b>⭐</b>.<br>Connecte ton wallet pour les débloquer !',
    btnConnect:'Connecter le wallet', btnClose:'Fermer',
    scoreLbl:'SCORE', timeLbl:'TEMPS', movesLbl:'COUPS', pairsLbl:'PAIRES',
    dealing:'Distribution...',
    bravo:'BRAVO !', tapScore:'Tape pour voir le score',
    newRecord:'Nouveau record',
    tutoTitle:'COMMENT JOUER', tutoTap:'Retourne deux cartes',
    tutoPair:'Deux cartes identiques = paire gagnée',
    tutoCombo:'Enchaîne les paires pour le combo',
    tutoGo:'C\'EST PARTI !', tutoSkip:'Passer',
    replay:'Rejouer', toMenu:'Menu',
    noHints:'Plus d\'indices !', hintsLeft:'Indices',
    hintWarn:'Indice : cette paire ne rapportera aucun point',
    hintNoPoints:'0 PT',
    hintedPairs:n=>`${n} paire${n>1?'s':''} sur indice · 0 pt`,
    comboLbl:c=>`COMBO x${c} !`, perfect:'Sans faute',
    crow:'COCORICO !'
  },
  en:{
    tagline:'FRANCIS THE ROOSTER', play:'PLAY', wallet:'CONNECT WALLET',
    modeEasy:'EASY', modeNormal:'NORMAL', modeExpert:'EXPERT',
    pairsSub:p=>`${p} pairs · ${p*2} cards`,
    bestScore:'Best score', bestTime:'Best time', none:'—',
    retour:'Back', menu:'Menu', newGame:'New', hint:'Hint',
    note:'Unlock <b>EXPERT</b> mode and <b>hints</b> for <b>$FRANC</b> holders or a <span class="star">⭐</span>',
    wConnected:'✅ Connected', wNoFranc:'⚠️ Connected — no $FRANC', wNotConnected:'Not connected',
    lockedTitle:'HOLDERS ONLY',
    lockedMode:'<b>EXPERT</b> mode is reserved for <b>$FRANC</b> holders or a <b>⭐</b>.<br>Connect your wallet to unlock it!',
    lockedHint:'<b>Hints</b> are reserved for <b>$FRANC</b> holders or a <b>⭐</b>.<br>Connect your wallet to unlock them!',
    btnConnect:'Connect wallet', btnClose:'Close',
    scoreLbl:'SCORE', timeLbl:'TIME', movesLbl:'MOVES', pairsLbl:'PAIRS',
    dealing:'Dealing...',
    bravo:'BRAVO!', tapScore:'Tap to see your score',
    newRecord:'New record',
    tutoTitle:'HOW TO PLAY', tutoTap:'Flip two cards',
    tutoPair:'Two identical cards = pair won',
    tutoCombo:'Chain pairs to build your combo',
    tutoGo:'LET\'S GO!', tutoSkip:'Skip',
    replay:'Replay', toMenu:'Menu',
    noHints:'No hints left!', hintsLeft:'Hints',
    hintWarn:'Hint: this pair will score no points',
    hintNoPoints:'0 PTS',
    hintedPairs:n=>`${n} hinted pair${n>1?'s':''} · 0 pts`,
    comboLbl:c=>`COMBO x${c}!`, perfect:'Flawless',
    crow:'COCK-A-DOODLE-DOO!'
  }
};
/* Ce que dit Francis — des phrases courtes, tirées au sort */
const PAROLES = {
  fr:{ greet:['Bonjour !','Bienvenue !','Entrez, entrez !'], rooms:['Quelle salle ?','On joue où ?'], deal:['Et voilà !','Faites vos jeux !','À toi !'],
    joy:['Bien vu !','Joli !','Ouiii !'], spin:['Encore une !','Quel œil !'], beret:['Chapeau !','Chapeau bas !'], love:['Je t\'adore !','Magnifique !'],
    oops:['Oups…','Raté !','Presque !'], facepalm:['Aïe aïe aïe…','Oh non…'], magic:['Abracadabra !','Et hop !'], shrug:['Chut… entre nous !'],
    last:['La dernière !'], bored:['Alors ?','Tu réfléchis ?','Hum hum…'], wake:['Hein ?! Quoi ?'], poke:['Hé, ça chatouille !','Pas touche au béret !','Cot cot !'], tough:['Courage !','Respire…'] },
  en:{ greet:['Bonjour!','Welcome!','Come on in!'], rooms:['Which room?','Pick a room!'], deal:['Et voilà!','Your turn!','Place your bets!'],
    joy:['Nice one!','Well spotted!','Yes!'], spin:['Another one!','Sharp eyes!'], beret:['Hats off!'], love:['Magnifique!','Love it!'],
    oops:['Oops…','Missed!','So close!'], facepalm:['Oh dear…','Oh no…'], magic:['Abracadabra!','Ta-da!'], shrug:['Shh… our secret!'],
    last:['Last one!'], bored:['Well?','Thinking?','Ahem…'], wake:['Huh?! What?'], poke:['Hey, that tickles!','Hands off the beret!','Cluck!'], tough:['Hang in there!','Breathe…'] }
};
let lang = localStorage.getItem('cm_lang') || 'fr';
function t(k){return I18N[lang][k];}

/* ---------- Deck ---------- */
const SUITS = [
  {key:'spades',   sym:'♠', color:'black'},
  {key:'hearts',   sym:'♥', color:'red'},
  {key:'diamonds', sym:'♦', color:'red'},
  {key:'clubs',    sym:'♣', color:'black'}
];
/* Face ranks first: the Roi / Reine / Valet artwork is the most characterful. */
const FACE_RANKS = ['k','q','j','a'];
const PIP_RANKS  = ['2','3','4','5','6','7','8','9','10'];
const RANK_LABEL = {a:'A', j:'J', q:'Q', k:'K'};
function rankLabel(r){ return RANK_LABEL[r] || r; }
function artSrc(rank,suit){ return `assets/cartes/${rank}-${suit}.webp`; }

const MODES = {
  easy:   {pairs:6,  cols:3, hints:3, label:'modeEasy',   theme:'emeraude'},
  normal: {pairs:10, cols:4, hints:3, label:'modeNormal', theme:'violet'},
  expert: {pairs:15, cols:5, hints:3, label:'modeExpert', theme:'pourpre'}
};

function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]];} return a; }

/* Pick `n` visually distinct cards: one suit per rank as long as ranks last,
   then reuse a rank only with the opposite colour so the two stay tellable apart. */
function pickCards(n){
  const ranks = shuffle(FACE_RANKS.slice()).concat(shuffle(PIP_RANKS.slice()));
  const usedColors = {};
  const out = [];
  for(let i=0;i<n;i++){
    const rank = ranks[i % ranks.length];
    const taken = usedColors[rank] || [];
    let pool = SUITS.filter(s=>!taken.includes(s.color));
    if(!pool.length) pool = SUITS.filter(s=>!taken.includes(s.key));
    if(!pool.length) pool = SUITS;
    const suit = pool[(Math.random()*pool.length)|0];
    usedColors[rank] = taken.concat([suit.color, suit.key]);
    out.push({rank, suit});
  }
  return out;
}

/* ---------- Holder state (same logic as the other Francis le Coq games) ---------- */
let isHolder = JSON.parse(localStorage.getItem('flc_holder') || 'false');
let francBalance = Number(localStorage.getItem('flc_balance') || 0);
let unlockReason = localStorage.getItem('flc_reason') || null;
let walletLinked = JSON.parse(localStorage.getItem('flc_walletLinked') || 'false');

async function detectHolder(){
  if(tg?.initData){
    try{
      const res=await fetch(BACKEND+'/check-franc',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({initData:tg.initData})
      });
      const d=await res.json();
      walletLinked = !!(d && d.walletLinked);
      isHolder = !!(d && (d.unlocked ?? (d.walletLinked && d.hasFranc)));
      unlockReason = (d && d.reason) || (isHolder ? 'solana' : null);
      francBalance = isHolder ? Number(d.balance || 0) : 0;
      localStorage.setItem('flc_holder',JSON.stringify(isHolder));
      localStorage.setItem('flc_balance',String(francBalance));
      localStorage.setItem('flc_walletLinked',JSON.stringify(walletLinked));
      localStorage.setItem('flc_reason', unlockReason || '');
    }catch(e){/* keep cached */}
  }
  renderWalletStatus(); renderStatusBar(); renderModeLocks(); updateHintBtn();
}

function lockSvg(open){
  if(open){
    return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 10V7a5 5 0 0 1 9.6-2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <rect x="4" y="10" width="14" height="10" rx="2.5" fill="#fff"/>
      <circle cx="11" cy="14.5" r="1.6" fill="#15803d"/>
      <rect x="10.2" y="14.5" width="1.6" height="3.2" rx="0.8" fill="#15803d"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <rect x="4.5" y="10" width="15" height="10" rx="2.5" fill="#fff"/>
    <circle cx="12" cy="14.5" r="1.6" fill="#b45309"/>
    <rect x="11.2" y="14.5" width="1.6" height="3.2" rx="0.8" fill="#b45309"/></svg>`;
}

function renderWalletStatus(){
  const sub=document.getElementById('walletSub');
  const lock=document.getElementById('walletLock');
  const btn=document.getElementById('btnWallet');
  if(!sub||!lock||!btn)return;
  btn.classList.remove('btn-wallet','btn-comp-green','btn-comp-orange');
  if(isHolder){
    lock.innerHTML=lockSvg(true);
    btn.classList.add('btn-comp-green');
    sub.className='wallet-sub ok';
    if(unlockReason==='stars'){ sub.textContent='Unlocked via ⭐'; }
    else { const sym=unlockReason==='ton'?'💎':'◎'; const bal=francBalance?Number(francBalance).toLocaleString():'?'; sub.textContent=`${t('wConnected')} ${sym} · ${bal} $FRANC`; }
  } else if(walletLinked){
    sub.className='wallet-sub warn'; sub.textContent=t('wNoFranc');
    lock.innerHTML=lockSvg(false); btn.classList.add('btn-comp-orange');
  } else {
    sub.className='wallet-sub warn'; sub.textContent=t('wNotConnected');
    lock.innerHTML=lockSvg(false); btn.classList.add('btn-comp-orange');
  }
}
function renderStatusBar(){
  const bar=document.getElementById('statusBar');
  bar.className='status-bar '+(isHolder?'franc':'no-franc');
  bar.innerHTML=`<div class="note-txt">${t('note')}</div>`;
}
function goConnectWallet(){ window.location.href=WALLET_PAGE; }

/* ---------- Best scores / times ---------- */
function bestKey(mode,kind){ return `cm_${kind}_${mode}`; }
function getBest(mode,kind){ const v=localStorage.getItem(bestKey(mode,kind)); return v===null?null:+v; }
function setBest(mode,kind,val){ localStorage.setItem(bestKey(mode,kind),String(val)); }
function fmtTime(ms){ if(ms==null)return t('none'); const s=Math.floor(ms/1000); const m=Math.floor(s/60); return `${m}:${String(s%60).padStart(2,'0')}`; }
function renderModeBests(){
  for(const [mode,ids] of Object.entries({
    easy:['bestEasyS','bestEasyT'], normal:['bestNormalS','bestNormalT'], expert:['bestExpertS','bestExpertT']
  })){
    const s=getBest(mode,'score'), tm=getBest(mode,'time');
    document.getElementById(ids[0]).textContent = s==null?t('none'):s;
    document.getElementById(ids[1]).textContent = fmtTime(tm);
  }
}
function renderModeLocks(){
  const btn=document.getElementById('btnModeExpert');
  const lock=document.getElementById('expertLock');
  btn.classList.toggle('ferme', !isHolder);
  lock.innerHTML=lockSvg(isHolder);
}
function onModeExpert(){ if(isHolder) startGame('expert'); else showLockModal('mode'); }

/* ---------- Petits outils ---------- */
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const oneOf = a => a[(Math.random()*a.length)|0];
const STILL = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const BULB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8a6.6 6.6 0 0 0-4.1 11.8c.8.7 1.2 1.400 1.2 2.4h5.800c0-1 .4-1.7 1.2-2.4A6.6 6.6 0 0 0 12 2.8z" fill="#ffe27a"/><path d="M9.6 19.4h4.800M10.4 21.6h3.200" stroke="#ffe27a" stroke-width="1.8" stroke-linecap="round"/></svg>';

/* ============================================================
   FRANCIS SUR SCÈNE — ce qu'il fait et dit selon la partie
   ============================================================ */
const PLACES = {screenMenu:'frMenu', screenModes:'frModes', screenGame:'frGame'};
function placeFrancis(id){
  const el=$(id); if(!el) return;
  Francis.mount(el); hideBubble();
  if(!el.querySelector('.fr-hit')){
    const b=document.createElement('button'); b.className='fr-hit'; b.setAttribute('aria-label','Francis');
    b.addEventListener('click', e=>{ e.stopPropagation(); poke(); }); el.appendChild(b);
  }
}
let bubbleT=null, lastSaid={};
function say(key, chance=1, ms=1500){
  if(Math.random()>chance) return;
  let l=PAROLES[lang][key]; if(!l) return;
  if(l.length>1) l=l.filter(s=>s!==lastSaid[key]);            // jamais deux fois la même de suite
  const s=lastSaid[key]=oneOf(l), b=$('bubble'), p=Francis.point(960,330); if(!p) return;
  b.firstElementChild.textContent=s; b.classList.remove('show'); b.style.maxWidth='';
  let lo=8, hi=innerWidth-8, x=p.x, y=p.y;
  if(current==='screenGame' && innerWidth/innerHeight<1.15){     // en portrait : entre les deux boutons du haut, jamais sur les compteurs
    const l=$('backGame').parentElement.getBoundingClientRect(), r=$('gameBadge').getBoundingClientRect();
    lo=l.right+7; hi=r.left-7; b.style.maxWidth=hi-lo+'px'; x=p.x-b.offsetWidth*.5; y=l.bottom+4-Math.max(0,(l.height-b.offsetHeight)/2);
  } else if(current==='screenGame'){                              // en paysage : au-dessus du béret, sans déborder sur les cartes
    hi=$('screenGame').querySelector('.stage').getBoundingClientRect().right-12; b.style.maxWidth=hi-lo+'px'; x=p.x-b.offsetWidth*.4; y=(Francis.point(800,90)||p).y;
  }
  const w=b.offsetWidth, h=b.offsetHeight, left=Math.max(lo,Math.min(hi-w,x));
  b.style.left=left+'px'; b.style.top=Math.max(6,y-h-4)+'px';
  b.style.setProperty('--tx',Math.max(10,Math.min(w-30,p.x-left-12))+'px');
  void b.offsetWidth; b.classList.add('show');
  clearTimeout(bubbleT); bubbleT=setTimeout(hideBubble,ms);
}
function hideBubble(){ clearTimeout(bubbleT); $('bubble').classList.remove('show'); }

/* l'attitude de fond, déduite de l'état de la partie */
function baseMood(){
  if(!G || G.over) return G&&G.over ? 'party' : 'calm';
  if(G.flipped.length===1) return 'curious';
  if(G.pairs-G.matched===1 && G.matched>0) return 'excited';
  if(G.missRun>=5) return 'sad';
  if(G.missRun>=3) return 'worried';
  if(G.combo>=2) return 'happy';
  return 'calm';
}
let lastTouch=performance.now();
function awake(){                                                // le joueur est là : fin de la sieste
  const was=Francis.getMood(); lastTouch=performance.now();
  if(was==='sleep'){ FX.clear(); Francis.mood(baseMood()); Francis.play('startle'); say('wake'); return true; }
  if(was==='bored') Francis.mood(baseMood());
  return false;
}
setInterval(()=>{
  if(!G || G.over || G.dealing || document.hidden || Francis.acting() || $('tutoOverlay').classList.contains('show') || $('overlay').classList.contains('show')) return;
  const idle=(performance.now()-lastTouch)/1000, m=Francis.getMood();
  if(idle>26 && m!=='sleep') Francis.mood('sleep');
  else if(idle>11 && idle<=26 && m!=='bored'){ Francis.mood('bored'); say('bored'); }
},1000);

let pokes=0;
function poke(){
  if(G && !G.over && awake()) return;
  if(Francis.acting()==='crow') return;
  pokes++; const a=pokes%5===0?'crow':oneOf(['joy','love','spin','startle','coin','wink']);
  Francis.play(a); if(a==='crow') crowFx(); else say('poke',.7);
  const p=Francis.point(600,900); if(p) FX.feathers(p.x,p.y,4);
}
function crowFx(){ const p=Francis.point(900,560); if(p) setTimeout(()=>FX.notes(p.x,p.y,6),420); }

/* larmes et ronflements viennent de la marionnette elle-même */
let fxClock=0;
Francis.on((kind,dt)=>{
  fxClock-=dt; if(fxClock>0) return;
  if(kind==='zzz'){ fxClock=.95; const p=Francis.point(1010,250); if(p) FX.zzz(p.x,p.y); }
  else { fxClock=.42; const p=Francis.point(Math.random()<.5?690:930,540); if(p) FX.tear(p.x,p.y,4); }
});

/* sa réaction à une paire : elle grandit avec la série */
function cheer(byHint){
  if(byHint){ Francis.play('shrug'); say('shrug',.8); return; }
  const n=G.combo, left=G.pairs-G.matched;
  const a = n>=4 ? ['crow','love','spin','beret'][(n-4)%4] : ['joy','joy','spin','beret'][n];
  Francis.play(a);
  const p=Francis.point(600,900);
  if(a==='crow'){ crowFx(); if(p) FX.text(p.x,Math.max(40,p.y-120),t('crow'),{s:lang==='fr'?24:19,delay:.35,life:1.5,vy:-8}); }
  else if(left===1) say('last'); else say(a, n>=2?.9:.6);
  if(p) FX.feathers(p.x,p.y,2+n*2);
}
function wince(){
  const r=G.missRun, a=(r===2||r===4||r>=6&&r%2===0)?'facepalm':'oops';
  Francis.play(a); if(r===3||r===6) say('tough'); else say(a,.55);
}

/* ---------- Changement de tableau : le rideau tombe, puis se rouvre ---------- */
let sceneBusy=false;
async function curtain(change, th){
  if(sceneBusy) return; sceneBusy=true;
  const r=$('rideau'), [a,b]=r.children;
  if(STILL){ change(); sceneBusy=false; return; }
  const keep=Decor.theme; Decor.theme=th||keep; Decor.curtain(a,-1); Decor.curtain(b,1); Decor.theme=keep;
  r.classList.add('actif'); r.style.setProperty('--t','.36s'); void r.offsetWidth; r.classList.add('ferme');
  await sleep(390); change(); await sleep(70);
  r.style.setProperty('--t','.52s'); r.classList.remove('ferme'); setTimeout(()=>{ r.classList.remove('actif'); sceneBusy=false; },540);
}

/* ---------- Écrans ---------- */
const SCREENS=['screenMenu','screenModes','screenGame'];
let current='screenMenu';
function show(id){
  SCREENS.forEach(s=>$(s).classList.toggle('hidden', s!==id)); current=id;
  document.body.classList.toggle('jeu-on', id==='screenGame');
  if(id==='screenModes'){ renderModeBests(); renderModeLocks(); }
  if(id!=='screenGame'){ stopTimer(); Decor.theme='violet'; Francis.mood('calm'); }
  FX.clear(); setScene();
  placeFrancis(PLACES[id]);
  if(id==='screenMenu'){ Francis.play('greet'); setTimeout(()=>{ if(current==='screenMenu') say('greet'); },500); }
  if(id==='screenModes'){ Francis.play('wink'); setTimeout(()=>{ if(current==='screenModes') say('rooms'); },300); }
}
function setScene(){
  const s=$(current); Decor.paint(s);
  document.body.style.setProperty('--stage-h', s.querySelector('.stage').offsetHeight+'px');
}
function toModes(){ show('screenModes'); }

/* ---------- Langue ---------- */
function setLang(l){
  lang=l; localStorage.setItem('cm_lang',l); document.documentElement.lang=l;
  $('flagFR').classList.toggle('active', l==='fr');
  $('flagEN').classList.toggle('active', l==='en');
  applyLang();
}
function applyLang(){
  const txt=(id,v)=>{ $(id).textContent=v; };
  txt('tagline',t('tagline')); txt('lblPlay',t('play')); txt('lblWallet',t('wallet'));
  for(const [m,k] of [['easy','Easy'],['normal','Normal'],['expert','Expert']]){
    txt('lblMode'+k,t('mode'+k)); txt('sub'+k,t('pairsSub')(MODES[m].pairs)); txt('lblBest'+k,t('bestScore')); txt('lblTime'+k,t('bestTime'));
  }
  txt('backModes',t('retour')); txt('backGame',t('menu')); txt('lblNew',t('newGame'));
  txt('hudTimeL',t('timeLbl')); txt('hudMovesL',t('movesLbl')); txt('hudScoreL',t('scoreLbl')); txt('hudPairsL',t('pairsLbl'));
  txt('tutoTitle',t('tutoTitle')); txt('tutoTap',t('tutoTap')); txt('tutoPair',t('tutoPair')); txt('tutoCombo',t('tutoCombo')); txt('tutoGo',t('tutoGo')); txt('tutoSkip',t('tutoSkip'));
  renderWalletStatus(); renderStatusBar(); renderModeLocks(); renderModeBests(); updateHintBtn();
  if(G){ updateBadge(); updateHUD(); }
}

/* ---------- Messages ---------- */
function showLockModal(kind){
  $('modal').innerHTML=`<img src="assets/francis-triste.webp" alt="">
    <h2>${t('lockedTitle')}</h2>
    <p>${kind==='hint'?t('lockedHint'):t('lockedMode')}</p>
    <button class="btn btn-wallet" onclick="goConnectWallet()">${t('btnConnect')}</button>
    <button class="btn btn-purple" onclick="closeModal()">${t('btnClose')}</button>`;
  $('overlay').classList.add('show');
}
function closeModal(){ $('overlay').classList.remove('show'); lastTouch=performance.now(); }
function toast(msg){
  const el=$('toast'); el.textContent=msg; el.classList.add('show');
  clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),2200);
}

/* ============================================================
   LA PARTIE
   ============================================================ */
const board = $('board');
let G = null;
let timerId = null;
let gameGen = 0;   // bumped every deal, so timers from an abandoned game do nothing
function stale(gen){ return !G || G.gen !== gen; }

const SCORE_MATCH = 100;      // per pair
const SCORE_COMBO = 20;       // per chained pair, capped
const COMBO_CAP   = 5;
const SCORE_MISS  = 8;        // per failed attempt
const FLIP_BACK_MS = 850;
const FLIP_MS = 330;          // la carte est lisible : les effets peuvent partir

function startGame(mode){
  const cfg = MODES[mode];
  if(!cfg) return;
  if(mode==='expert' && !isHolder){ showLockModal('mode'); return; }
  if(current!=='screenGame'){ curtain(()=>newGame(mode), cfg.theme); return; }
  newGame(mode);
}
function newGame(mode){
  const cfg = MODES[mode];
  const picked = pickCards(cfg.pairs);
  const cards = [];
  picked.forEach((c,i)=>{ cards.push({pair:i, ...c}, {pair:i, ...c}); });
  shuffle(cards);
  cards.forEach((c,i)=>{ c.id = i; });   // id === index in G.cards, set after the shuffle

  stopTimer();
  const gen = ++gameGen;
  G = {
    gen, mode, cols:cfg.cols, pairs:cfg.pairs, cards,
    flipped:[], matched:0, moves:0, score:0, combo:0, bestCombo:0, misses:0, missRun:0,
    hints:cfg.hints, hinted:new Set(), hintedScored:0,
    locked:true, dealing:true, over:false, startTime:null, elapsed:0
  };
  Decor.theme=cfg.theme; document.body.dataset.salle=cfg.theme;
  if(current!=='screenGame') show('screenGame'); else { FX.clear(); setScene(); placeFrancis('frGame'); }
  Francis.stop(); Francis.mood('calm'); lastTouch=performance.now(); shownScore=0;
  updateBadge();
  render();
  updateHUD();
  updateHintBtn();
  board.classList.add('dealing');
  board.style.visibility='hidden';
  preloadFaces(picked, cfg.theme).then(async()=>{
    if(stale(gen)) return;
    await dealCards(gen);
    if(stale(gen)) return;
    G.locked = false; G.dealing=false;
    board.classList.remove('dealing');
    Francis.mood(baseMood()); lastTouch=performance.now();
    maybeShowTutorial();
  });
}
/* Francis distribue : chaque carte part de son aile et vient se poser à sa place */
async function dealCards(gen){
  board.style.visibility='';
  const tiles=[...board.children]; if(STILL || !tiles.length) return;
  const from=Francis.wingTip()||{x:innerWidth/2,y:90}, st=Math.min(62,1050/tiles.length);
  Francis.mood('deal'); say('deal',1,1200);
  tiles.forEach((el,i)=>{
    const r=el.getBoundingClientRect(), dx=from.x-(r.left+r.width/2), dy=from.y-(r.top+r.height/2), a=(Math.random()<.5?-1:1)*(120+Math.random()*160);
    el.animate([
      {transform:`translate(${dx}px,${dy}px) rotate(${a}deg) scale(.22)`, opacity:0, easing:'cubic-bezier(.2,.75,.3,1)'},
      {opacity:1, offset:.12},
      {transform:'translate(0,0) rotate(0) scale(1.09)', offset:.8, easing:'ease-in'},
      {transform:'none', opacity:1}
    ],{duration:470, delay:i*st, fill:'backwards'});
  });
  await sleep(tiles.length*st+430);
}
function newDeal(){
  if(!G || G.over || sceneBusy) return;
  const mode=G.mode, gen=G.gen, to=Francis.point(600,900);
  if(STILL || !to || G.dealing){ startGame(mode); return; }
  G.locked=true; stopTimer(); G.dealing=true;
  [...board.children].forEach((el,i)=>{ const r=el.getBoundingClientRect(); el.animate([{transform:'none',opacity:1},{transform:`translate(${to.x-r.left-r.width/2}px,${to.y-r.top-r.height/2}px) rotate(${i%2?90:-90}deg) scale(.2)`,opacity:0}],{duration:260,delay:i*5,easing:'cubic-bezier(.5,0,.8,.5)',fill:'both'}); });
  setTimeout(()=>{ if(!stale(gen)) newGame(mode); },280+board.children.length*5);
}
function quitGame(){ if(sceneBusy) return; stopTimer(); G=null; gameGen++; curtain(()=>show('screenModes'),'violet'); }

function preloadFaces(picked, theme){
  const srcs = picked.map(c=>artSrc(c.rank, c.suit.key)).concat(`assets/cartes/dos-${theme}.webp`);
  const loads = srcs.map(s=>new Promise(res=>{
    const im = new Image();
    im.onload = ()=>{ (im.decode?im.decode():Promise.resolve()).then(res,res); }; im.onerror = ()=>res();
    im.src = s;
  }));
  // never block the player for more than 2.5s on a slow connection
  return Promise.race([Promise.all(loads), sleep(2500)]);
}

function updateBadge(){ $('gameBadge').textContent = t(MODES[G.mode].label); }

/* ---------- Timer ---------- */
function startTimer(){
  if(G && G.startTime===null){
    G.startTime=Date.now();
    timerId=setInterval(()=>{ if(G){ G.elapsed=Date.now()-G.startTime; $('hudTime').textContent=fmtTime(G.elapsed); } },500);
  }
}
function stopTimer(){ if(timerId){ clearInterval(timerId); timerId=null; } }

/* ---------- Render ---------- */
function render(){
  board.innerHTML = G.cards.map(c=>`
    <div class="tile" data-id="${c.id}">
      <div class="tile-inner">
        <div class="tile-back"></div>
        <div class="tile-face"><img src="${artSrc(c.rank,c.suit.key)}" alt="" decoding="async"></div>
      </div>
    </div>`).join('');
  $('ramp').className='ramp'; $('ramp').innerHTML='<b></b>'.repeat(G.pairs);
  layout();
}

/* Pick the column count that makes the cards as large as possible in the space
   we actually have — so the grid reflows on rotation instead of overflowing. */
function fitGrid(n, availW, availH){
  let best=null;
  for(let cols=2; cols<=n; cols++){
    const rows=Math.ceil(n/cols);
    const gap = cols>=6 ? 6 : (cols>=5 ? 6 : 9);
    let cw = Math.floor((availW - gap*(cols-1))/cols);
    const maxH = Math.floor((availH - gap*(rows-1))/rows);
    if(cw*1.4 > maxH) cw = Math.floor(maxH/1.4);
    if(cw < 22) continue;
    cw = Math.min(cw, 128);
    // slight preference for a grid with no ragged last row
    const score = cw * (cols*rows===n ? 1.06 : 1);
    if(!best || score > best.score) best={cols, gap, cw, score};
  }
  return best;
}

function layout(){
  if(!G || current!=='screenGame') return;
  const wrap=$('boardWrap');
  const availW = wrap.clientWidth  - 4;
  const availH = wrap.clientHeight - 6;
  if(availW<=0 || availH<=0){ requestAnimationFrame(layout); return; }
  const fit = fitGrid(G.cards.length, availW, availH)
           || {cols:G.cols, gap:4, cw:22};   // last resort on a very small screen
  G.cols = fit.cols;
  board.style.setProperty('--cols', fit.cols);
  board.style.setProperty('--cw', fit.cw+'px');
  board.style.setProperty('--ch', Math.round(fit.cw*1.4)+'px');
  board.style.setProperty('--gap', fit.gap+'px');
}
function relayout(){ hideBubble(); layout(); setScene(); Francis.resize(); }
window.addEventListener('resize', relayout);
window.addEventListener('orientationchange', ()=>setTimeout(relayout,120));

let shownScore=0, scoreRaf=0;
function setNum(id,v){ const el=$(id); if(el.textContent!==String(v)){ el.textContent=v; return true; } return false; }
function bump(id){ const el=$(id).parentElement; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function updateHUD(){
  setNum('hudTime',fmtTime(G.elapsed)); setNum('hudMoves',G.moves);
  if(setNum('hudPairs',`${G.matched}/${G.pairs}`) && G.matched) bump('hudPairs');
  if(shownScore!==G.score && G.score>shownScore) bump('hudScore');
  cancelAnimationFrame(scoreRaf);
  const roll=()=>{ if(!G) return; const d=G.score-shownScore; shownScore = Math.abs(d)<2||STILL ? G.score : shownScore+d*.2; $('hudScore').textContent=Math.round(shownScore); if(shownScore!==G.score) scoreRaf=requestAnimationFrame(roll); };
  roll();
}

function updateHintBtn(){
  const btn=$('hintBtn');
  if(!btn) return;
  if(!isHolder){
    btn.classList.add('locked');
    btn.innerHTML=`${lockSvg(false)}<span>${t('hint')}</span>`;
  } else {
    btn.classList.remove('locked');
    btn.innerHTML=`${BULB}<span>${t('hintsLeft')}</span><b class="nb">${G?G.hints:MODES.easy.hints}</b>`;
  }
}

/* ---------- Interaction ---------- */
function tileEl(id){ return board.querySelector(`.tile[data-id="${id}"]`); }
function centre(el){ const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2, r}; }

board.addEventListener('click', e=>{
  const el = e.target.closest('.tile');
  if(el) flip(+el.dataset.id);
});

function turnUp(el){ el.classList.remove('down','wrong'); el.classList.add('up'); }
function turnDown(el){ el.classList.remove('up','wrong'); el.classList.add('down'); }

function flip(id){
  if(!G || G.locked) return;
  const card = G.cards[id];
  if(!card || card.done) return;
  if(G.flipped.includes(id)) return;
  if(G.flipped.length >= 2) return;

  startTimer();
  const el=tileEl(id);
  turnUp(el);
  G.flipped.push(id);
  awake(); const c=centre(el); Francis.lookAt(c.x,c.y,3);
  if(G.flipped.length === 2) resolvePair(); else Francis.mood(baseMood());
}

function resolvePair(){
  const [a,b] = G.flipped, gen = G.gen;
  G.moves++;
  G.locked = true;

  if(G.cards[a].pair === G.cards[b].pair){
    // a pair a hint gave away scores nothing, and does not build the combo
    const byHint = G.hinted.has(G.cards[a].pair);
    let gain=0;
    if(byHint){
      G.hintedScored++;
    } else {
      gain = SCORE_MATCH + SCORE_COMBO * Math.min(G.combo, COMBO_CAP);
      G.score += gain;
      G.combo++;
      G.bestCombo = Math.max(G.bestCombo, G.combo);
    }
    G.matched++; G.missRun=0;
    G.cards[a].done = G.cards[b].done = true;
    G.flipped = [];
    const nth=G.matched, combo=G.combo, win=G.matched===G.pairs;
    // the cards need a moment to finish turning before the celebration starts
    setTimeout(()=>{ if(!stale(gen)) celebrate(a,b,{byHint,gain,nth,combo,win}); }, FLIP_MS);
    if(win){ onWin(); return; }
    G.locked = false;
  } else {
    G.combo = 0;
    G.misses++; G.missRun++;
    G.score = Math.max(0, G.score - SCORE_MISS);
    updateHUD();
    setTimeout(()=>{ if(stale(gen)) return; [a,b].forEach(i=>{ const el=tileEl(i); if(el&&el.classList.contains('up')) el.classList.add('wrong'); }); wince(); }, FLIP_MS);
    setTimeout(()=>{
      if(stale(gen)) return;
      [a,b].forEach(i=>{ const el=tileEl(i); if(el) turnDown(el); });
      G.flipped = [];
      G.locked = false;
      Francis.mood(baseMood());
    }, FLIP_BACK_MS);
  }
}

/* La fête d'une paire : éclats, comètes vers la rampe, et Francis qui réagit */
function celebrate(a,b,{byHint,gain,nth,combo,win}){
  const els=[tileEl(a),tileEl(b)], lamp=$('ramp').children[nth-1], col=byHint?['#fff','#d9d2f2','#a99be0']:FX.GOLD;
  els.forEach((el,k)=>{
    el.classList.add('matched'); if(byHint) el.classList.add('by-hint');
    const c=centre(el); FX.edge(c.r,{n:byHint?8:18+Math.min(combo,5)*4,col}); FX.ring(c.x,c.y,c.r.width*.8,col[1]);
    if(!STILL && lamp){ const l=centre(lamp); FX.comet(c,l,{delay:.12+k*.1,life:.55,s:byHint?5:9,col:col[2]}); }
  });
  setTimeout(()=>{ if(!lamp||!lamp.isConnected) return; lamp.classList.add('on'); if(byHint) lamp.classList.add('pale'); const l=centre(lamp); FX.burst(l.x,l.y,byHint?4:12,{v:130,s:5,col}); }, STILL?0:760);
  updateHUD();
  const c=centre(els[1]), y=c.r.top+c.r.height*.3;
  if(byHint) FX.text(c.x,y,t('hintNoPoints'),{s:24,grad:['#fff','#d9d2f2','#a99be0'],line:'#2b1a5e'});
  else {
    FX.text(c.x,y,'+'+gain,{s:28});
    /* sur le nez de scène, pour ne cacher aucune carte */
    if(combo>=2){ const st=$('screenGame').querySelector('.stage').getBoundingClientRect(); FX.text(st.left+st.width/2,st.bottom-10,t('comboLbl')(combo),{s:Math.min(44,28+combo*3),life:1.5,delay:.18,vy:-6}); }
  }
  if(win) finale(); else { Francis.mood(baseMood()); cheer(byHint); }
}

/* ---------- Hint ---------- */
function useHint(){
  if(!isHolder){ showLockModal('hint'); return; }
  if(!G || G.locked) return;
  if(G.hints <= 0){ toast(t('noHints')); return; }

  let targets, pairId;
  if(G.flipped.length === 1){
    // reveal the partner of the card already turned over
    const open = G.cards[G.flipped[0]];
    const mate = G.cards.find(c=>c.pair===open.pair && c.id!==open.id && !c.done);
    if(!mate) return;
    targets = [mate.id];
    pairId = open.pair;
  } else {
    const hidden = G.cards.filter(c=>!c.done);
    if(!hidden.length) return;
    const pick = hidden[(Math.random()*hidden.length)|0];
    targets = G.cards.filter(c=>c.pair===pick.pair && !c.done).map(c=>c.id);
    pairId = pick.pair;
  }

  G.hints--;
  G.hinted.add(pairId);   // this pair will score nothing when matched
  toast(t('hintWarn'));
  updateHintBtn();
  startTimer();
  G.locked = true;
  const gen = G.gen;
  /* tour de magie : l'aile se lève, les étincelles filent vers les cartes, qui se retournent */
  awake(); Francis.play('magic'); say('magic');
  const lead = STILL ? 0 : 620, w=Francis.point(250,560);
  targets.forEach((i,k)=>{ const el=tileEl(i); if(el&&w&&!STILL) FX.comet(w,centre(el),{delay:.22+k*.05,life:.42,s:10,col:'#7ff0ff'}); });
  setTimeout(()=>{ if(stale(gen)) return; targets.forEach(i=>{ const el=tileEl(i); if(el){ turnUp(el); el.classList.add('peek'); const c=centre(el); FX.edge(c.r,{n:14,col:['#fff','#bff6ff','#5fdcff']}); } }); const c=centre(tileEl(targets[0])); Francis.lookAt(c.x,c.y,1.6); }, lead);
  setTimeout(()=>{
    if(stale(gen)) return;
    targets.forEach(i=>{
      const el=tileEl(i);
      if(el && !G.cards[i].done && !G.flipped.includes(i)) turnDown(el);
      if(el) el.classList.remove('peek');
    });
    G.locked = false; Francis.mood(baseMood());
  }, lead+1400);
}

/* ---------- Tutorial ---------- */
function maybeShowTutorial(){
  if(localStorage.getItem('cm_tuto_seen')) return;
  $('tutoOverlay').classList.add('show');
}
function dismissTutorial(){
  localStorage.setItem('cm_tuto_seen','1');
  $('tutoOverlay').classList.remove('show'); lastTouch=performance.now();
  Francis.play('joy'); say('deal');
}

/* ---------- Win ---------- */
function onWin(){
  stopTimer();
  if(G.startTime!==null) G.elapsed = Date.now()-G.startTime;

  // end-of-game bonuses
  const secs = Math.floor(G.elapsed/1000);
  G.timeBonus = Math.max(0, G.pairs*10 - secs) * 10;
  G.hintBonus = G.hints * 40;
  G.perfect   = (G.misses === 0);
  G.score += G.timeBonus + G.hintBonus + (G.perfect ? G.pairs*25 : 0);

  const bs = getBest(G.mode,'score'), bt = getBest(G.mode,'time');
  G.record = (bs===null || G.score>bs) || (bt===null || G.elapsed<bt);
  if(bs===null || G.score>bs) setBest(G.mode,'score',G.score);
  if(bt===null || G.elapsed<bt) setBest(G.mode,'time',G.elapsed);

  G.over=true;
  const gen = G.gen;
  setTimeout(()=>{ if(!stale(gen)) showWin(); }, STILL?620:2350);
}
/* dernière paire : la rampe s'emballe et Francis chante avant le grand final */
function finale(){
  Francis.mood('party'); Francis.play('crow'); crowFx();
  const p=Francis.point(600,700); if(p){ FX.text(innerWidth/2,Math.max(70,p.y),t('crow'),{s:lang==='fr'?44:30,delay:.4,life:1.7,vy:-10}); FX.feathers(p.x,p.y,14); }
  setTimeout(()=>{ $('ramp').classList.add('fete'); },800); FX.confetti(70);
}

/* ---------- Fireworks ---------- */
const fwCanvas=$('fw');
const fwCtx=fwCanvas.getContext('2d');
let fwParticles=[], fwRunning=false, fwSpawnTimer=null, fwRaf=null, fwLast=0;
const FW_COLORS=['#FFD700','#c084fc','#4cc3f7','#a3e635','#ff5db1','#ff9a3d','#ffffff','#ff4d4d','#59f7c9'];
function fwResize(){ fwCanvas.width=window.innerWidth; fwCanvas.height=window.innerHeight; }
function fwBurst(x,y){
  const n=44+((Math.random()*30)|0), col=oneOf(FW_COLORS), two=Math.random()<0.5?oneOf(FW_COLORS):col, spd=3+Math.random()*3.4;
  for(let i=0;i<n;i++){
    const a=(i/n)*6.283+Math.random()*0.16, v=spd*(i%3?1:.55)*(.86+Math.random()*.28);
    fwParticles.push({x,y,px:x,py:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v, life:1, decay:0.010+Math.random()*0.010, col:i%3?col:two, size:1.5+Math.random()*1.7});
  }
}
function fwLoop(now){
  if(!fwRunning)return;
  const k=Math.min(3,(now-fwLast)/16.7)||1; fwLast=now;
  fwCtx.globalCompositeOperation='destination-out'; fwCtx.fillStyle=`rgba(0,0,0,${1-Math.pow(.84,k)})`; fwCtx.fillRect(0,0,fwCanvas.width,fwCanvas.height);
  fwCtx.globalCompositeOperation='lighter'; fwCtx.lineCap='round';
  for(let i=fwParticles.length-1;i>=0;i--){
    const p=fwParticles[i], f=Math.pow(.965,k);
    p.vy+=0.05*k; p.vx*=f; p.vy*=f; p.px=p.x; p.py=p.y; p.x+=p.vx*k; p.y+=p.vy*k; p.life-=p.decay*k;
    if(p.life<=0){ fwParticles.splice(i,1); continue; }
    fwCtx.globalAlpha=p.life<.35&&Math.random()<.4?p.life*.4:p.life; fwCtx.strokeStyle=p.col; fwCtx.lineWidth=p.size*(.5+p.life);
    fwCtx.beginPath(); fwCtx.moveTo(p.px,p.py); fwCtx.lineTo(p.x+.1,p.y); fwCtx.stroke();
  }
  fwCtx.globalAlpha=1;
  fwRaf=requestAnimationFrame(fwLoop);
}
function fwStart(){
  if(STILL) return;
  fwResize(); fwParticles=[]; fwRunning=true; fwLast=performance.now();
  fwRaf=requestAnimationFrame(fwLoop);
  const spawn=()=>{
    if(!fwRunning)return;
    fwBurst(fwCanvas.width*(0.08+Math.random()*0.84), fwCanvas.height*(0.07+Math.random()*0.42));
    fwSpawnTimer=setTimeout(spawn, 300+Math.random()*380);
  };
  for(let j=0;j<3;j++) fwBurst(fwCanvas.width*(0.18+j*.32), fwCanvas.height*(0.14+Math.random()*0.2));
  spawn();
}
function fwStop(){ fwRunning=false; if(fwSpawnTimer)clearTimeout(fwSpawnTimer); if(fwRaf)cancelAnimationFrame(fwRaf); fwParticles=[]; fwCtx.clearRect(0,0,fwCanvas.width,fwCanvas.height); }

/* ---------- Le jeu de cartes s'envole : une ronde autour de Francis, puis une gerbe ---------- */
const cascadeCanvas=$('cascade');
const ccx=cascadeCanvas.getContext('2d');
let ccCards=[], ccRunning=false, ccRaf=null, ccT0=0, ccBack=null;
const frontCanvas=$('cascadeFront'), ccf=frontCanvas.getContext('2d');   // les cartes qui passent devant Francis
const ccImgCache={};
function getImg(src){ if(!ccImgCache[src]){ const im=new Image(); im.src=src; ccImgCache[src]=im; } return ccImgCache[src]; }
function cascadeResize(){ const d=Math.min(devicePixelRatio||1,2); for(const [cv,x] of [[cascadeCanvas,ccx],[frontCanvas,ccf]]){ cv.width=innerWidth*d; cv.height=innerHeight*d; x.setTransform(d,0,0,d,0,0); } }
function cascadeStart(){
  if(STILL) return;
  cascadeResize(); ccBack=getImg(`assets/cartes/dos-${MODES[G.mode].theme}.webp`);
  const n=G.cards.length;
  ccCards=G.cards.map((card,i)=>{ const el=tileEl(card.id), c=el?centre(el):{x:innerWidth/2,y:innerHeight/2,r:{width:60}};
    return {img:getImg(artSrc(card.rank,card.suit.key)), sx:c.x, sy:c.y, sw:c.r.width, i, a0:i/n*Math.PI*2, spin:(Math.random()<.5?-1:1)*(2+Math.random()*3), out:2.5+Math.random()*.5, va:-Math.PI/2+(Math.random()-.5)*2.3, v:380+Math.random()*420}; });
  ccRunning=true; ccT0=performance.now(); ccRaf=requestAnimationFrame(cascadeLoop);
}
function cascadeLoop(now){
  if(!ccRunning)return;
  const W=innerWidth, H=innerHeight, time=(now-ccT0)/1000, cx=W/2, cy=H*.585, R=Math.min(W*.41,H*.36,340), w1=Math.max(40,Math.min(74,W*.15)); let alive=false;
  ccx.clearRect(0,0,W,H); ccf.clearRect(0,0,W,H);
  const list=ccCards.map(c=>{
    const u=Math.min(1,Math.max(0,(time-c.i*.018)/.7)), e=u*u*(3-2*u), a=c.a0+time*1.9, ox=cx+Math.cos(a)*R, oy=cy+Math.sin(a)*R*.42-Math.cos(time*3+c.a0*3)*10, depth=Math.sin(a);
    let x=c.sx+(ox-c.sx)*e, y=c.sy+(oy-c.sy)*e-Math.sin(u*Math.PI)*70, s=c.sw+(w1*(1+.28*depth)-c.sw)*e, rot=e*Math.cos(a)*.3, flip=e*(a-Math.PI/2), z=depth;
    if(time>c.out){ const q=time-c.out, a1=c.a0+c.out*1.9; x=cx+Math.cos(a1)*R+Math.cos(c.va)*c.v*q; y=cy+Math.sin(a1)*R*.42+Math.sin(c.va)*c.v*q+680*q*q; rot+=c.spin*q; flip+=c.spin*1.6*q; z=2; if(y>H+120) return null; }
    alive=true; return {c,x,y,s,rot,flip,z};
  }).filter(Boolean).sort((p,q)=>p.z-q.z);
  for(const o of list){ const k=Math.cos(o.flip), h=o.s*1.4, im=k>=0?o.c.img:ccBack, x=o.z>0?ccf:ccx; x.save(); x.translate(o.x,o.y); x.rotate(o.rot); x.scale(Math.max(.04,Math.abs(k)),1); if(im.complete&&im.naturalWidth) x.drawImage(im,-o.s/2,-h/2,o.s,h); x.restore(); }
  if(alive) ccRaf=requestAnimationFrame(cascadeLoop); else cascadeStop();
}
function cascadeStop(){ ccRunning=false; if(ccRaf){cancelAnimationFrame(ccRaf); ccRaf=null;} }
function cascadeClear(){ cascadeStop(); ccCards=[]; ccx.clearRect(0,0,innerWidth,innerHeight); ccf.clearRect(0,0,innerWidth,innerHeight); }
window.addEventListener('resize',()=>{ if(fwRunning)fwResize(); if(ccRunning)cascadeResize(); });

/* ---------- Win sequence: cards + fireworks -> 3s countdown -> Bravo box ---------- */
const WIN_COUNTDOWN_S=3;
const WIN_TAP_ARM_MS=600;   // ignore a tap still in flight from the winning move
let winCountTimer=null, winSkipHandler=null, winSkipArm=null, confTimer=null, countRaf=0;
function showWin(){
  const overlay=$('winOverlay'), content=$('winContent'), skip=$('winSkip');
  content.classList.add('hidden'); content.innerHTML='';
  cascadeStart(); board.style.visibility='hidden';
  overlay.classList.add('show');
  placeFrancis('frWin'); $('frWin').classList.remove('hidden'); Francis.mood('party');
  fwStart(); FX.confetti(60); clearInterval(confTimer); confTimer=setInterval(()=>FX.confetti(12),700);

  let left=WIN_COUNTDOWN_S;
  const paint=()=>{ skip.innerHTML=`${t('tapScore')} <b class="cd">${left}</b>`; };
  paint(); skip.classList.remove('hidden');
  winCountTimer=setInterval(()=>{
    left--;
    if(left<=0){ showBravo(); return; }
    paint();
  },1000);

  winSkipHandler=()=>showBravo();
  winSkipArm=setTimeout(()=>{
    overlay.addEventListener('click', winSkipHandler, {once:true});
  }, WIN_TAP_ARM_MS);
}
function clearWinTimers(){
  if(winCountTimer){ clearInterval(winCountTimer); winCountTimer=null; }
  if(winSkipArm){ clearTimeout(winSkipArm); winSkipArm=null; }
  if(winSkipHandler){ $('winOverlay').removeEventListener('click', winSkipHandler); winSkipHandler=null; }
}
function showBravo(){
  clearWinTimers();
  if(!G) return;
  $('winSkip').classList.add('hidden');
  const content=$('winContent'), mode=G.mode, tags=[];
  if(G.record) tags.push(`<span class="win-tag">${t('newRecord')}</span>`);
  if(G.perfect) tags.push(`<span class="win-tag vertt">${t('perfect')}</span>`);
  if(G.hintedScored) tags.push(`<span class="win-tag note">${t('hintedPairs')(G.hintedScored)}</span>`);
  content.innerHTML=`
    <div class="bravo-float">
      <div class="bravo-scene"><div class="fr" id="frBravo"></div></div>
      <div class="win-title">${t('bravo')}</div>
      ${tags.length?`<div class="win-tags">${tags.join('')}</div>`:''}
      <div class="win-score"><small>${t('scoreLbl')}</small><span id="winScore">0</span></div>
      <div class="win-stats">
        <div class="ws"><div class="l">${t('timeLbl')}</div><div class="v">${fmtTime(G.elapsed)}</div></div>
        <div class="ws"><div class="l">${t('movesLbl')}</div><div class="v">${G.moves}</div></div>
      </div>
      <button class="btn vert" onclick="replay('${mode}')">${t('replay')}</button>
      <button class="btn btn-purple" onclick="leaveWin()">${t('toMenu')}</button>
    </div>`;
  content.classList.remove('hidden'); $('frWin').classList.add('hidden');
  placeFrancis('frBravo'); Francis.mood('party'); if(G.record||G.perfect) Francis.play('beret');
  const total=G.score, t0=performance.now(), out=$('winScore');
  const roll=now=>{ const u=STILL?1:Math.min(1,(now-t0)/1100); out.textContent=Math.round(total*(1-Math.pow(1-u,3))); if(u<1) countRaf=requestAnimationFrame(roll); else { const c=centre(out); FX.edge(c.r,{n:20}); } };
  countRaf=requestAnimationFrame(roll);
}
function hideWin(){
  clearWinTimers(); clearInterval(confTimer); cancelAnimationFrame(countRaf);
  fwStop(); cascadeClear(); FX.clear(); board.style.visibility='';
  $('winSkip').classList.add('hidden');
  $('winContent').classList.add('hidden');
  $('winOverlay').classList.remove('show');
}
function replay(mode){ curtain(()=>{ hideWin(); newGame(mode); }, MODES[mode].theme); }
function leaveWin(){ curtain(()=>{ hideWin(); G=null; gameGen++; show('screenMenu'); },'violet'); }

/* ---------- Dev helpers (harmless) ---------- */
window.__dev={
  holder:(v=true)=>{isHolder=v;localStorage.setItem('flc_holder',JSON.stringify(v));renderWalletStatus();renderStatusBar();renderModeLocks();updateHintBtn();},
  win:()=>{ if(!G||G.over)return; G.cards.forEach(c=>{c.done=true; const el=tileEl(c.id); if(el){ turnUp(el); el.classList.add('matched'); }}); [...$('ramp').children].forEach(b=>b.classList.add('on')); G.matched=G.pairs; G.elapsed=45000; G.locked=true; onWin(); finale(); },
  tuto:()=>{ localStorage.removeItem('cm_tuto_seen'); }
};

/* ---------- Init ---------- */
/* les ampoules de l'enseigne, réparties sur son pourtour */
function lightSign(){
  const s=$('sign'); s.querySelectorAll('i').forEach(i=>i.remove());
  const w=s.offsetWidth, h=s.offsetHeight, n=Math.round((w+h)*2/23), P=2*(w+h);
  for(let k=0;k<n;k++){ let d=k/n*P, x, y; if(d<w){x=d;y=0;} else if((d-=w)<h){x=w;y=d;} else if((d-=h)<w){x=w-d;y=h;} else {x=0;y=h-(d-w);}
    const r=9; if((x<r||x>w-r)&&(y<r||y>h-r)){ x=x<r?4:w-4; y=y<r?4:h-4; }
    const i=document.createElement('i'); i.style.left=(x-2)+'px'; i.style.top=(y-2)+'px'; s.appendChild(i); }
}
function init(){
  if(tg){try{tg.ready();tg.expand();}catch(e){}}
  FX.init();
  setLang(lang);
  renderWalletStatus(); renderStatusBar(); renderModeLocks(); renderModeBests(); updateHintBtn();
  setScene(); lightSign();
  Francis.load().then(()=>{ if(current==='screenMenu') show('screenMenu'); });
  document.fonts?.ready.then(()=>{ lightSign(); if(G) layout(); });
  addEventListener('resize', lightSign);
  detectHolder();
}
init();
