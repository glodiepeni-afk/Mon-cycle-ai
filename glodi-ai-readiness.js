/* Glodi AI — diagnostics locaux, vérifications et auto-tests non destructifs. */
(function(){
 'use strict';
 const VERSION='1.0.0';
 function check(){
  const checks=[
   {name:'Moteur de français',ok:!!window.MonCycleFrench,detail:window.MonCycleFrench?'chargé':'absent'},
   {name:'Base santé hors ligne',ok:!!window.MonCycleHealthKnowledge,detail:window.MonCycleHealthKnowledge?'chargée':'absente'},
   {name:'Mémoire utilisateur',ok:!!window.MonCycleUserMemory,detail:window.MonCycleUserMemory?'chargée':'absente'},
   {name:'Moteur de raisonnement',ok:!!window.GlodiReasoning,detail:window.GlodiReasoning?'chargé':'absent'},
   {name:'Profil développeur',ok:!!window.GlodiAIDeveloper,detail:window.GlodiAIDeveloper?'chargé':'absent'},
   {name:'Service Worker',ok:'serviceWorker' in navigator,detail:('serviceWorker' in navigator)?'pris en charge par ce navigateur':'non pris en charge'}
  ];
  let storage=false;
  try{const k='glodi-ai-healthcheck';localStorage.setItem(k,'ok');storage=localStorage.getItem(k)==='ok';localStorage.removeItem(k)}catch(e){}
  checks.push({name:'Stockage local',ok:storage,detail:storage?'écriture et lecture disponibles':'stockage bloqué ou saturé'});
  return {version:VERSION,offline:true,ready:checks.every(x=>x.ok),checks,reasoning:window.GlodiReasoning&&window.GlodiReasoning.stats?window.GlodiReasoning.stats():null,health:window.MonCycleHealthKnowledge?{topics:window.MonCycleHealthKnowledge.topics}:null,french:window.MonCycleFrench?{topics:window.MonCycleFrench.encyclopediaCount}:null};
 }
 async function selfTest(){
  const tests=[];
  const ask=typeof window.askAssistant==='function'?window.askAssistant:null;
  if(!ask)return {passed:false,tests:[{name:'Interface de dialogue',ok:false,detail:'askAssistant absent'}]};
  const cases=[
   {name:'Réponse de français hors ligne',question:'Que veut dire bienveillance ?',check:r=>!!(r&&r.text&&r.text.length>20)},
   {name:'Raisonnement général',question:'Comment fonctionne un algorithme ?',check:r=>!!(r&&r.text&&/algorithme|instructions|etapes/i.test(r.text))},
   {name:'Priorité aux connaissances santé',question:'Pourquoi les règles peuvent-elles être douloureuses ?',check:r=>!!(r&&r.text&&r.text.length>35)}
  ];
  for(const test of cases){
   try{const result=await ask(test.question);tests.push({name:test.name,ok:!!test.check(result),detail:result&&result.src?result.src:'aucune source indiquée'})}
   catch(e){tests.push({name:test.name,ok:false,detail:String(e&&e.message||e)})}
  }
  return {passed:tests.every(x=>x.ok),tests};
 }
 window.GlodiAIStatus={version:VERSION,check,selfTest};
})();
