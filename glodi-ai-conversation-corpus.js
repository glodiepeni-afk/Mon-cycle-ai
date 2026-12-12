/* Glodi AI — corpus conversationnel OpenAssistant (OASST1).
   Corpus multilingue Apache-2.0. Le flux compressé est décompressé progressivement;
   seules les paires prompt/réponse françaises validées sont conservées en mémoire. */
(function(){
 'use strict';
 const VERSION='1.0.0';
 const NATIVE=!!(window.MCNative&&window.MCNative.Capacitor&&window.MCNative.Capacitor.isNativePlatform&&window.MCNative.Capacitor.isNativePlatform())||location.protocol==='capacitor:'||location.protocol==='file:';
 const ENDPOINT=NATIVE?'./data/conversations.jsonl.gz':'/api/knowledge/conversations';
 let pairs=[],state='not-downloaded',loadPromise=null;
 const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
 const stop=new Set('avec dans pour mais donc alors quand quoi comment pourquoi parce cette cela comme plus moins être avoir faire peux peut vous nous elle elles ils leur une des les est sont suis ton mon ma mes tes ses aux sur par pas qui que quoi'.split(' '));
 function tokens(s){return [...new Set(normalize(s).split(' ').filter(x=>x.length>2&&!stop.has(x)))];}
 async function load(){
  if(pairs.length)return pairs;
  if(loadPromise)return loadPromise;
  if(navigator.onLine===false)throw new Error('Connexion Internet requise pour télécharger le corpus conversationnel.');
  if(typeof DecompressionStream!=='function')throw new Error('Décompression gzip non prise en charge sur cet appareil.');
  state='downloading';
  loadPromise=(async()=>{
   const r=await fetch(ENDPOINT,{cache:'force-cache',credentials:'omit'});
   if(!r.ok)throw new Error('Corpus conversationnel indisponible (HTTP '+r.status+').');
   const stream=r.body.pipeThrough(new DecompressionStream('gzip'));
   const reader=stream.getReader(),decoder=new TextDecoder();
   let pending='',prompts=new Map(),found=[],bytes=0;
   function consume(line){
    if(!line.trim())return;
    let m;try{m=JSON.parse(line)}catch(e){return}
    if(m.deleted||m.review_result===false||m.lang!=='fr'||!m.text)return;
    const text=String(m.text).trim().slice(0,3500);
    if(m.role==='prompter')prompts.set(m.message_id,text);
    else if(m.role==='assistant'&&m.parent_id&&prompts.has(m.parent_id)){
     const prompt=prompts.get(m.parent_id);
     if(prompt.length>8&&text.length>15)found.push({q:prompt,a:text});
     prompts.delete(m.parent_id);
    }
   }
   state='indexing';
   while(true){
    const {value,done}=await reader.read();
    if(done)break;
    bytes+=value.byteLength;
    pending+=decoder.decode(value,{stream:true});
    const lines=pending.split('\n');pending=lines.pop()||'';
    for(const line of lines)consume(line);
   }
   pending+=decoder.decode();consume(pending);
   if(found.length<30)throw new Error('Le corpus a été téléchargé, mais trop peu de dialogues français validés ont été trouvés.');
   pairs=found;state='ready';
   window.dispatchEvent(new CustomEvent('glodi-conversation-corpus-ready',{detail:{pairs:pairs.length,bytes}}));
   return pairs;
  })().catch(e=>{state='error';throw e}).finally(()=>{loadPromise=null});
  return loadPromise;
 }
 function search(question,limit=2){
  if(!pairs.length)return [];
  const query=tokens(question);
  if(!query.length)return [];
  return pairs.map(p=>{
   const words=tokens(p.q);
   let score=0;for(const t of query)if(words.includes(t))score+=1;
   return {p,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.p);
 }
 const nativeFetch=window.fetch.bind(window);
 window.fetch=function(resource,init){
  let url='';try{url=typeof resource==='string'?resource:(resource&&resource.url)||String(resource||'')}catch(e){}
  const method=String(init&&init.method||'GET').toUpperCase();
  if(method==='POST'&&url.includes('/api/assistant')&&init&&typeof init.body==='string'){
   try{
    const payload=JSON.parse(init.body);
    if(payload&&typeof payload.question==='string'&&pairs.length){
     const examples=search(payload.question,2);
     if(examples.length){
      const refs=examples.map((p,i)=>'Exemple de dialogue '+(i+1)+' (corpus OpenAssistant, français). Utilisateur : '+p.q.slice(0,700)+' Assistant : '+p.a.slice(0,1000));
      payload.knowledge=[...(Array.isArray(payload.knowledge)?payload.knowledge:[]),...refs].slice(-14);
      payload.assistantGuidance=Object.assign({},payload.assistantGuidance||{},{
       conversationCorpus:'Utilise les exemples comme indications de ton et de structure uniquement. Ne copie pas leurs réponses aveuglément; réponds à la demande actuelle, en français naturel, avec empathie et précision.'
      });
      init=Object.assign({},init,{body:JSON.stringify(payload)});
     }
    }
   }catch(e){}
  }
  return nativeFetch(resource,init);
 };
 window.GlodiConversationCorpus={version:VERSION,source:'OpenAssistant OASST1 · Apache-2.0',status:()=>({state,pairs:pairs.length,offlineReady:pairs.length>0}),load,search};
 const previousAsk=window.askAssistant;
 if(typeof previousAsk==='function'){
  window.askAssistant=async function(question){
   if(!pairs.length&&navigator.onLine!==false){
    // Ne bloque pas indéfiniment le premier message; le téléchargement continue pour les suivants.
    const pendingLoad=load().catch(()=>{});
    await Promise.race([pendingLoad,new Promise(resolve=>setTimeout(resolve,12000))]);
   }
   return previousAsk(question);
  };
 }
})();
