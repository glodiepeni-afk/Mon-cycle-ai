/* Mon Cycle AI — mémoire personnelle, préférences, habitudes et connaissances apprises.
   Stockage local par compte/appareil. Apprentissage limité aux déclarations explicites de l'utilisateur. */
(function(){
 'use strict';
 const KEY='mon-cycle-user-memory-v1';
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
 function accountKey(){try{return typeof currentUser==='function'&&currentUser()?String(currentUser()):'device'}catch(e){return 'device'}}
 function read(){try{const all=JSON.parse(localStorage.getItem(KEY)||'{}');const m=all[accountKey()]||{};return {preferences:Array.isArray(m.preferences)?m.preferences:[],habits:Array.isArray(m.habits)?m.habits:[],knowledge:Array.isArray(m.knowledge)?m.knowledge:[]}}catch(e){return {preferences:[],habits:[],knowledge:[]}}}
 function write(m){try{const all=JSON.parse(localStorage.getItem(KEY)||'{}');all[accountKey()]=m;localStorage.setItem(KEY,JSON.stringify(all));return true}catch(e){return false}}
 function uniquePush(list,item){const k=norm(item.text);const i=list.findIndex(x=>norm(x.text)===k);if(i>=0)list.splice(i,1);list.unshift(item);return list.slice(0,80)}
 function learn(text){
  const raw=String(text||'').trim();if(raw.length<4||raw.length>500)return null;
  const m=read(),stamp=new Date().toISOString();
  let type=null,value='';
  let x=raw.match(/^(?:je prefere|je prefererais|j aime mieux|je voudrais plutot)\s+(.{3,220})[.!?]*$/i);
  if(x){type='preferences';value='Préférence : '+x[1].trim()}
  if(!type){x=raw.match(/^j aime\\s+(.{3,220})[.!?]*$/i);if(x){type='preferences';value='Aime : '+x[1].trim()}}
  if(!type){x=raw.match(/^(?:je n aime pas|je deteste|je ne supporte pas|je prefere ne pas)\s+(.{3,220})[.!?]*$/i);if(x){type='preferences';value='À éviter : '+x[1].trim()}}
  if(!type){x=raw.match(/^(?:d habitude|habituellement|chaque matin|chaque soir|tous les matins|tous les soirs|tous les jours|chaque semaine|je me leve|je me couche|je fais .* chaque|je fais .* tous les)\s*(.{0,240})$/i);if(x){type='habits';value=raw}}
  if(!type){x=raw.match(/^(?:apprends que|retiens que|memorise que|souviens toi que|sache que|pour information|pour info)\s+(.{4,450})[.!?]*$/i);if(x){type='knowledge';value=x[1].trim()}}
  if(!type)return null;
  const item={text:value,createdAt:stamp,source:'chat-explicit'};
  m[type]=uniquePush(m[type],item);
  return write(m)?{type,text:value}:null;
 }
 function summary(){
  const m=read(),lines=[];
  if(m.preferences.length)lines.push('Préférences : '+m.preferences.slice(0,12).map(x=>x.text).join(' ; '));
  if(m.habits.length)lines.push('Habitudes : '+m.habits.slice(0,12).map(x=>x.text).join(' ; '));
  if(m.knowledge.length)lines.push('Connaissances apprises de l’utilisateur : '+m.knowledge.slice(0,16).map(x=>x.text).join(' ; '));
  return lines.join('\n');
 }
 function response(){
  const m=read(),count=m.preferences.length+m.habits.length+m.knowledge.length;
  if(!count)return 'Je n’ai pas encore enregistré de préférence, d’habitude ou de connaissance personnelle. Tu peux me dire « Je préfère les réponses courtes », « D’habitude je me couche vers 22 h » ou « Apprends que… ».';
  const fmt=(title,a)=>a.length?'\n'+title+'\n'+a.slice(0,15).map(x=>'• '+x.text).join('\n'):'';
  return 'Voici ce que j’ai retenu dans la mémoire locale de cet appareil :'+fmt('Préférences',m.preferences)+fmt('Habitudes',m.habits)+fmt('Connaissances que tu m’as enseignées',m.knowledge)+'\n\nTu peux me demander de corriger ou d’oublier une information.';
 }
 function forget(q){
  const m=read(),t=norm(q);
  if(/oublie tout|efface toute ma memoire|vide ma memoire|oublie tout ce que tu sais sur moi/.test(t)){write({preferences:[],habits:[],knowledge:[]});return 'J’ai effacé les préférences, habitudes et connaissances personnelles enregistrées dans cette mémoire locale.'}
  const match=String(q).match(/(?:oublie|efface|supprime)\s+(?:que\s+)?(.+)/i);
  if(match){const target=norm(match[1]);let removed=0;['preferences','habits','knowledge'].forEach(k=>{const before=m[k].length;m[k]=m[k].filter(x=>!norm(x.text).includes(target));removed+=before-m[k].length});if(removed){write(m);return 'J’ai supprimé l’information correspondante de ma mémoire locale.'}}
  return null;
 }
 function isMemoryQuestion(q){return /qu as tu retenu|que sais tu sur moi|mes preferences|mes habitudes|ce que tu as appris de moi|ma memoire personnelle/.test(norm(q))}
 function relevantMemory(q){
  const m=read(),tokens=norm(q).split(' ').filter(x=>x.length>3);
  const all=[...m.preferences,...m.habits,...m.knowledge];
  const found=all.filter(x=>tokens.some(t=>norm(x.text).includes(t))).slice(0,5);
  return found.map(x=>x.text);
 }
 function memoryPrompt(){
  const s=summary();return s?'MEMOIRE PERSONNELLE (informations déclarées explicitement par l’utilisateur, à utiliser seulement si pertinentes ; ne pas les présenter comme des faits vérifiés sur le monde) :\n'+s:'';
 }

 // Ajoute la mémoire au contexte envoyé au serveur IA, sans modifier le texte visible du message.
 const nativeFetch=window.fetch;
 if(typeof nativeFetch==='function'&&!window.__monCycleMemoryFetch){
  window.__monCycleMemoryFetch=true;
  window.fetch=function(resource,init){
   try{
    const url=typeof resource==='string'?resource:(resource&&resource.url)||'';
    if(init&&typeof init.body==='string'){
     const payload=JSON.parse(init.body);
     if(payload&&typeof payload.question==='string'&&Array.isArray(payload.messages)){
      const memory=memoryPrompt();
      if(memory){
      payload.userMemory=memory;
      payload.context=Object.assign({},payload.context||{},{userMemory:memory});
      payload.assistantGuidance=Object.assign({},payload.assistantGuidance||{},{personalMemory:'Utilise la mémoire personnelle ci-dessous uniquement lorsqu’elle est pertinente. Ce sont des déclarations de l’utilisateur, pas des vérités universelles. Respecte les demandes d’oubli.\\n'+memory});
      if(Array.isArray(payload.messages))payload.messages=[{role:'system',content:'Contexte personnel mémorisé, à utiliser avec discrétion :\\n'+memory},...payload.messages].slice(-26);
      init=Object.assign({},init,{body:JSON.stringify(payload)});
      }
     }
    }
   }catch(e){}
   return nativeFetch.call(this,resource,init);
  };
 }

 const previousAsk=window.askAssistant;
 if(typeof previousAsk==='function'){
  window.askAssistant=async function(q){
   const raw=String(q||'').trim(),t=norm(raw);
   if(/^(?:retiens|memorise|souviens toi|apprends|sache)\s+(?:que\s+)?/i.test(raw)){
    const learned=learn(raw);
    if(learned)return {text:'C’est retenu 🌸 J’ai ajouté cette information à ma mémoire locale, dans la catégorie '+(learned.type==='preferences'?'préférences':learned.type==='habits'?'habitudes':'connaissances apprises')+'.',src:'user-memory',support:true};
   }
   const forgotten=forget(raw);if(forgotten)return {text:forgotten,src:'user-memory',support:true};
   if(isMemoryQuestion(raw))return {text:response(),src:'user-memory',support:true};
   const learned=learn(raw);
   const result=await previousAsk(raw);
   if(learned&&result&&result.text)result.text+=' \n\n🌸 J’ai aussi retenu cette préférence ou habitude pour mieux adapter nos prochaines discussions.';
   return result;
  };
 }
 window.MonCycleUserMemory={
  version:'1.0',
  get:read,
  summary,
  remember:learn,
  forget:function(){return write({preferences:[],habits:[],knowledge:[]})},
  stats:function(){const m=read();return {preferences:m.preferences.length,habits:m.habits.length,knowledge:m.knowledge.length}},
  relevant:relevantMemory
 };
})();