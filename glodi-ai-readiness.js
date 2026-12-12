/* Glodi AI — diagnostics locaux, vérifications et auto-tests non destructifs. */
(function(){
 'use strict';
 const VERSION='1.2.0';
 function check(){
  const french=window.MonCycleFrench,health=window.MonCycleHealthKnowledge,memory=window.MonCycleUserMemory,reasoning=window.GlodiReasoning,developer=window.GlodiAIDeveloper;
  const referenceLibrary=window.GlodiReferenceLibrary,conversationCorpus=window.GlodiConversationCorpus;
  const checks=[
   {name:'Moteur de français',ok:!!(french&&typeof french.conjugate==='function'),detail:french?'chargé · '+(french.encyclopediaCount||0)+' entrées encyclopédiques':'absent'},
   {name:'Base santé hors ligne',ok:!!health,detail:health?'chargée · '+health.topics+' fiches':'absente'},
   {name:'Corpus conversationnel',ok:!!conversationCorpus,detail:conversationCorpus?'module chargé · '+(conversationCorpus.status().state||'en attente')+' · '+(conversationCorpus.status().pairs||0)+' paires françaises':'module absent'},
   {name:'Mémoire utilisateur',ok:!!(memory&&typeof memory.get==='function'&&typeof memory.remember==='function'),detail:memory?'chargée · lecture et apprentissage disponibles':'absente'},
   {name:'Moteur de raisonnement',ok:!!(reasoning&&typeof reasoning.explain==='function'),detail:reasoning?'chargé · '+(reasoning.stats().topics||0)+' domaines':'absent'},
   {name:'Profil développeur',ok:!!(developer&&developer.name&&developer.company),detail:developer?'chargé':'absent'},
    {name:'Salutations sur demande uniquement',ok:!!(window.GlodiAIConversation&&typeof window.GlodiAIConversation.isGreeting==='function'),detail:window.GlodiAIConversation?'règle active · aucune salutation spontanée':'module de conversation absent'},
   {name:'Service Worker',ok:'serviceWorker' in navigator,detail:('serviceWorker' in navigator)?'pris en charge par ce navigateur':'non pris en charge'},
   {name:'Application contrôlée hors ligne',ok:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),detail:navigator.serviceWorker&&navigator.serviceWorker.controller?'service worker actif sur cette page':'pas encore actif · recharge après la première ouverture en ligne'}
  ];
  let storage=false;
  try{const k='glodi-ai-healthcheck';localStorage.setItem(k,'ok');storage=localStorage.getItem(k)==='ok';localStorage.removeItem(k)}catch(e){}
  checks.push({name:'Stockage local',ok:storage,detail:storage?'écriture et lecture disponibles':'stockage bloqué ou saturé'});
  let memoryStats=null;
  try{memoryStats=memory&&memory.stats?memory.stats():null}catch(e){}
  return {version:VERSION,offline:true,ready:checks.every(x=>x.ok),checks,modules:{french:french&&french.version||null,health:health&&health.version||null,memory:memory&&memory.version||null,reasoning:reasoning&&reasoning.version||null,referenceLibrary:referenceLibrary&&referenceLibrary.status?referenceLibrary.status():{state:'module absent'},conversationCorpus:conversationCorpus&&conversationCorpus.status?conversationCorpus.status():{state:'module absent'}},memory:memoryStats,reasoning:reasoning&&reasoning.stats?reasoning.stats():null};
 }
 async function selfTest(){
  const tests=[];
  const ask=typeof window.askAssistant==='function'?window.askAssistant:null;
  if(!ask)return {passed:false,tests:[{name:'Interface de dialogue',ok:false,detail:'askAssistant absent'}]};
  async function run(name,fn){
   try{const result=await fn();tests.push({name,ok:!!result.ok,detail:result.detail||''})}
   catch(e){tests.push({name,ok:false,detail:String(e&&e.message||e)})}
  }
  await run('Réponse de français hors ligne',async()=>{
   const r=await ask('Que veut dire bienveillance ?');
   return {ok:!!(r&&r.text&&r.text.length>20),detail:r&&r.src||'aucune source indiquée'};
  });
  await run('Salutations uniquement sur demande',async()=>{
   const policy=window.GlodiAIConversation;
   const ok=!!(policy&&policy.isGreeting('Salut !')&&!policy.isGreeting('Peux-tu m’aider ?'));
   return {ok,detail:ok?'salutation reconnue uniquement si elle vient de l’utilisateur':'règle de salutation absente ou incorrecte'};
  });
  await run('Base de connaissances enrichie',async()=>{
   const count=window.GlodiAIConversation&&window.GlodiAIConversation.knowledgeAdded||0;
   return {ok:count>=10,detail:count+' nouvelles fiches locales disponibles'};
  });
  await run('Conjugaison française',async()=>{
   const forms=window.MonCycleFrench&&window.MonCycleFrench.conjugate('être','present');
   return {ok:Array.isArray(forms)&&forms.length===6&&forms[0]==='suis'&&forms[5]==='sont',detail:Array.isArray(forms)?forms.join(' · '):'moteur de conjugaison indisponible'};
  });
  await run('Calcul hors ligne',async()=>{
   const r=await ask('Combien font 17 plus 25 ?');
   return {ok:!!(r&&r.text&&/42/.test(r.text)),detail:r&&r.src||'aucune source indiquée'};
  });
  await run('Raisonnement général',async()=>{
   const r=window.GlodiReasoning&&window.GlodiReasoning.explain('Comment fonctionne un algorithme ?');
   return {ok:!!(r&&/algorithme|instructions|etapes/i.test(r)),detail:r?'explication locale produite':'aucune explication produite'};
  });
  await run('Priorité aux connaissances santé',async()=>{
   const r=await ask('Pourquoi les règles peuvent-elles être douloureuses ?');
   return {ok:!!(r&&r.text&&r.text.length>35),detail:r&&r.src||'aucune source indiquée'};
  });
  await run('Identité du développeur',async()=>{
   const d=window.GlodiAIDeveloper;
   return {ok:!!(d&&d.name&&d.company&&d.github),detail:d?d.name+' · '+d.company:'profil développeur absent'};
  });
  return {passed:tests.every(x=>x.ok),tests};
 }
 window.GlodiAIStatus={version:VERSION,check,selfTest};
})();