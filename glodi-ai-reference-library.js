/* Glodi AI — bibliothèque de référence médicale MedlinePlus.
   Le fichier source (>24 Mo) est téléchargé une fois à la première question de santé,
   puis conservé par le Service Worker. Le contenu anglais/espagnol sert de référence
   au moteur distant ; la base française embarquée reste prioritaire hors ligne. */
(function(){
 'use strict';
 const VERSION='1.0.0';
 const APP_ORIGIN='https://mon-cycle-v11.glodiepeni.workers.dev';
 const ENDPOINT=(location.protocol==='capacitor:'||location.protocol==='file:')?APP_ORIGIN+'/api/knowledge/medlineplus':'/api/knowledge/medlineplus';
 const MIN_BYTES=24*1024*1024;
 let records=[];
 let state='not-downloaded';
 let loadPromise=null;
 const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\\s-]/g,' ').replace(/\\s+/g,' ').trim();
 const translations=[
  [/regles?|menstruation|menstruel|cycle menstruel/g,'menstruation menstrual period menstruation menstruacion regla ciclo menstrual'],
  [/ovulation|ovuler|ovulatoire/g,'ovulation ovulate ovulacion'],
  [/grossesse|enceinte|gestation/g,'pregnancy pregnant embarazo'],
  [/fertilite|fertile|fecondite/g,'fertility fertile fertilidad'],
  [/douleur|crampe|pelvien|pelvienne/g,'pain cramp pelvic dolor calambre pelvico'],
  [/contraception|contraceptif|pilule/g,'contraception birth control contraceptive anticoncepcion'],
  [/endometriose/g,'endometriosis endometriosis'],
  [/sopk|ovaires polykystiques/g,'pcos polycystic ovary syndrome ovario poliquistico'],
  [/infection|infectieux|infectieuse/g,'infection infectious infeccion'],
  [/anemie|fer|fatigue/g,'anemia iron fatigue anemia hierro cansancio'],
  [/sommeil|insomnie/g,'sleep insomnia sueno insomnio'],
  [/nutrition|alimentation|alimentaire/g,'nutrition diet food nutricion alimentacion'],
  [/diabete/g,'diabetes diabetes'],
  [/tension arterielle|hypertension/g,'blood pressure hypertension presion arterial'],
  [/cancer|tumeur/g,'cancer tumor cancer tumor'],
  [/menopause/g,'menopause menopause'],
  [/allaitement/g,'breastfeeding lactancia'],
  [/vagin|vaginal|vulve/g,'vagina vaginal vulva vagina vulva'],
  [/uterus|uterin|endometre/g,'uterus uterine endometrium utero endometrio']
 ];
 function expand(q){
  let out=normalize(q);
  for(const [re,words] of translations)if(re.test(out))out+=' '+words;
  return [...new Set(out.split(' ').filter(x=>x.length>2))];
 }
 function decode(s){
  return String(s||'').replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g,'$1')
   .replace(/<[^>]*>/g,' ')
   .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
   .replace(/&quot;/g,'"').replace(/&apos;/g,"'")
   .replace(/&#(\\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
   .replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)))
   .replace(/\\s+/g,' ').trim();
 }
 function field(record,tag){
  const re=new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+tag+'>','i');
  const m=record.match(re);return m?decode(m[1]):'';
 }
 function parse(xml){
  const found=[];
  const re=/<health-topic\\b[\\s\\S]*?<\\/health-topic>/gi;
  let m;
  while((m=re.exec(xml))!==null){
   const block=m[0];
   const title=field(block,'title');
   const summary=field(block,'full-summary')||field(block,'summary');
   if(!title||!summary)continue;
   const language=field(block,'language')||((block.match(/language=["']([^"']+)/i)||[])[1]||'English');
   const url=field(block,'url');
   const aliases=[...block.matchAll(/<also-called[^>]*>([\\s\\S]*?)<\\/also-called>/gi)].map(x=>decode(x[1])).filter(Boolean).slice(0,8);
   found.push({title,summary:summary.slice(0,5000),language,url,aliases});
  }
  return found;
 }
 async function load(){
  if(records.length)return records;
  if(loadPromise)return loadPromise;
  if(navigator.onLine===false)throw new Error('Connexion Internet requise pour télécharger la bibliothèque de référence.');
  state='downloading';
  loadPromise=(async()=>{
   const response=await fetch(ENDPOINT,{cache:'force-cache',credentials:'omit'});
   if(!response.ok)throw new Error('Téléchargement de la bibliothèque impossible (HTTP '+response.status+').');
   const declared=Number(response.headers.get('content-length')||0);
   const xml=await response.text();
   const actual=new TextEncoder().encode(xml).byteLength;
   if((declared&&declared<MIN_BYTES)||actual<MIN_BYTES)throw new Error('Le fichier de référence reçu est incomplet ou inférieur à 24 Mo.');
   state='indexing';
   const parsed=parse(xml);
   if(!parsed.length)throw new Error('Le fichier MedlinePlus ne contient aucune fiche exploitable.');
   records=parsed;
   state='ready';
   window.dispatchEvent(new CustomEvent('glodi-library-ready',{detail:{records:records.length,bytes:actual}}));
   return records;
  })().catch(error=>{state='error';throw error}).finally(()=>{loadPromise=null});
  return loadPromise;
 }
 function search(question,limit=4){
  if(!records.length)return [];
  const tokens=expand(question);
  return records.map(item=>{
   const title=normalize(item.title),aliases=normalize(item.aliases.join(' ')),summary=normalize(item.summary);
   let score=0;
   for(const token of tokens){
    if(title.includes(token))score+=5;
    if(aliases.includes(token))score+=3;
    if(summary.includes(token))score+=1;
   }
   return {item,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.item);
 }
 function isHealthQuestion(q){
  return /sante|medical|maladie|sympt|douleur|regle|menstru|cycle|ovul|grossesse|enceinte|fertil|contracept|pilule|vagin|uter|infection|medicament|traitement|nutrition|sommeil|anemie|diabete|menopause|endometriose|sopk|saign|perte|allait|cancer|tension|coeur|respir|virus|bacterie/i.test(normalize(q));
 }
 const nativeFetch=window.fetch.bind(window);
 window.fetch=function(resource,init){
  const method=String(init&&init.method||'GET').toUpperCase();
  let url='';
  try{url=typeof resource==='string'?resource:(resource&&resource.url)||String(resource||'')}catch(e){}
  if(method==='POST'&&url.includes('/api/assistant')&&init&&typeof init.body==='string'){
   try{
    const payload=JSON.parse(init.body);
    if(payload&&typeof payload.question==='string'&&isHealthQuestion(payload.question)){
     if(records.length){
      const refs=search(payload.question,4).map(x=>'Source: MedlinePlus / National Library of Medicine. Sujet: '+x.title+'. Langue originale: '+x.language+'. Résumé de référence: '+x.summary.slice(0,2400)+'. URL: '+x.url);
      if(refs.length){
       payload.knowledge=[...(Array.isArray(payload.knowledge)?payload.knowledge:[]),...refs].slice(-12);
       payload.assistantGuidance=Object.assign({},payload.assistantGuidance||{},{
        referenceLibrary:'Tu disposes de références MedlinePlus de la National Library of Medicine, en anglais ou espagnol. Réponds toujours en français clair, reformule sans inventer, distingue information générale et diagnostic, signale les limites et cite MedlinePlus lorsque pertinent. Ne présente jamais ces résumés comme un diagnostic personnel.'
       });
       init=Object.assign({},init,{body:JSON.stringify(payload)});
      }
     }else if(state==='not-downloaded'||state==='error'){
      load().catch(()=>{});
     }
    }
   }catch(e){}
  }
  return nativeFetch(resource,init);
 };
 window.GlodiReferenceLibrary={
  version:VERSION,
  source:'MedlinePlus · U.S. National Library of Medicine',
  minSourceSizeBytes:MIN_BYTES,
  status:()=>({state,records:records.length,offlineReady:records.length>0}),
  load,
  search,
  isHealthQuestion
 };
})();