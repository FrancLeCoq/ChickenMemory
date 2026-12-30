/* Fabrique les images de cartes : assets/cartes/<valeur>-<couleur>.webp et dos-<thème>.webp
   Usage : python3 -m http.server 8123  (à la racine du dépôt), puis
           node outils/fabrique.js http://localhost:8123/ [valeur…]                       */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
(async()=>{
  const url=process.argv[2]||'http://localhost:8123/', only=process.argv.slice(3), dst=path.join(__dirname,'../assets/cartes');
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}), p=await b.newPage();
  p.on('pageerror',e=>console.log('ERREUR',e.message));
  await p.goto(url+'outils/cartes.html'); await p.evaluate(()=>window.go);
  const save=async(name,js)=>{ const u=await p.evaluate(js); fs.writeFileSync(path.join(dst,name+'.webp'),Buffer.from(u.split(',')[1],'base64')); };
  for(const r of ['a','2','3','4','5','6','7','8','9','10','j','q','k']) if(!only.length||only.includes(r)) for(const s of ['spades','hearts','diamonds','clubs']) await save(`${r}-${s}`,`card('${r}','${s}').then(c=>c.toDataURL('image/webp',.84))`);
  for(const t of ['violet','emeraude','pourpre']) if(!only.length||only.includes('dos')) await save('dos-'+t,`back('${t}').then(c=>c.toDataURL('image/webp',.88))`);
  if(!only.length||only.includes('francis')){
    await save('../francis',`portrait('calm',{ey:.1,ex:.2}).toDataURL('image/webp',.9)`);
    await save('../francis-triste',`portrait('sad',{ey:.5}).toDataURL('image/webp',.9)`);
  }
  await b.close();
})();
