/* Glodi AI — conversation guardrails et extension de connaissances locales. */
(function(){
 'use strict';
 const VERSION='1.0.0';
 const GREETING=/^(bonjour|bonsoir|salut|coucou|hello|hey|yo|cc)(\\b|\\s|[!.?])/i;
 const KNOWLEDGE=[
  {id:'glodi-fr-accord-sujet-verbe',questions:['comment accorder le verbe avec le sujet','accord sujet verbe','regle accord verbe sujet'],answer:'Pour accorder un verbe, repère d’abord son sujet : le verbe prend la personne et le nombre du sujet. Exemple : « Les enfants jouent » (sujet pluriel) ; « L’enfant joue » (sujet singulier). Attention : le sujet peut être éloigné du verbe ou placé après lui.',source:'Glodi AI · français'},
  {id:'glodi-fr-accord-participe',questions:['comment accorder le participe passe','accord du participe passé','participe passé avec avoir et etre'],answer:'Avec « être », le participe passé s’accorde généralement avec le sujet : « Elles sont arrivées ». Avec « avoir », il ne s’accorde généralement pas avec le sujet : « Elles ont mangé ». Il s’accorde avec le complément d’objet direct lorsque celui-ci est placé avant le verbe : « Les pommes que j’ai mangées ». Il existe des cas particuliers.',source:'Glodi AI · français'},
  {id:'glodi-fr-imparfait-passe-compose',questions:['difference entre imparfait et passe compose','quand utiliser imparfait','quand utiliser passé composé'],answer:'L’imparfait présente souvent une habitude, une description ou une action en cours dans le passé : « Quand j’étais petit, je jouais dehors ». Le passé composé présente généralement une action passée considérée comme achevée : « Hier, j’ai joué au football ». Les deux temps peuvent se compléter dans un récit.',source:'Glodi AI · français'},
  {id:'glodi-fr-futur-simple',questions:['comment conjuguer au futur simple','terminaisons futur simple','conjugaison futur'],answer:'Au futur simple, on utilise généralement l’infinitif du verbe, puis les terminaisons -ai, -as, -a, -ons, -ez, -ont. Exemple avec « finir » : je finirai, tu finiras, il finira, nous finirons, vous finirez, ils finiront. Certains verbes ont un radical irrégulier, comme « être » → ser- et « avoir » → aur-.',source:'Glodi AI · français'},
  {id:'glodi-fr-ponctuation',questions:['comment utiliser la ponctuation','virgule point deux points ponctuation','regles de ponctuation française'],answer:'Le point termine une phrase déclarative. La virgule sépare des éléments ou marque une pause courte, mais ne sépare normalement pas le sujet de son verbe. Les deux-points annoncent une explication, une liste ou une citation. Le point-virgule sépare deux propositions liées. En typographie française, on met généralement une espace avant ; : ? ! et une espace après.',source:'Glodi AI · français'},
  {id:'glodi-fr-nature-phrase',questions:['comment reconnaitre une phrase simple et complexe','phrase simple phrase complexe','proposition principale subordonnee'],answer:'Une phrase simple contient généralement un seul verbe conjugué et une seule proposition. Une phrase complexe contient plusieurs propositions, souvent organisées autour de plusieurs verbes conjugués. Exemple : « Je lis » est simple ; « Je lis parce que j’aime apprendre » est complexe.',source:'Glodi AI · français'},
  {id:'glodi-maths-pourcentage',questions:['comment calculer un pourcentage','calculer pourcentage d un nombre','formule pourcentage'],answer:'Pour calculer x % d’un nombre, multiplie ce nombre par x puis divise par 100. Exemple : 20 % de 5 000 = 5 000 × 20 ÷ 100 = 1 000. Pour trouver le pourcentage représenté par une partie, fais partie ÷ total × 100.',source:'Glodi AI · mathématiques'},
  {id:'glodi-maths-proportion',questions:['comment faire un produit en croix','regle de trois proportionnalite','calcul proportionnel'],answer:'Dans une proportion a/b = c/d, le produit en croix donne a × d = b × c. Pour une règle de trois, identifie les deux grandeurs proportionnelles, aligne les valeurs correspondantes, puis calcule la valeur manquante. Vérifie ensuite si le résultat est cohérent avec la situation.',source:'Glodi AI · mathématiques'},
  {id:'glodi-methode-apprentissage',questions:['comment mieux apprendre et retenir','techniques de memorisation','comment reviser efficacement'],answer:'Pour mieux retenir, étudie par petites séances espacées, ferme tes notes et essaie de restituer l’information de mémoire. Alterne les exercices, explique la notion avec tes propres mots et reviens dessus après un jour, quelques jours puis une semaine. Le sommeil et les pauses aident aussi la mémorisation.',source:'Glodi AI · apprentissage'},
  {id:'glodi-redaction-texte',questions:['comment bien rediger un texte','structure introduction developpement conclusion','comment organiser une redaction'],answer:'Pour rédiger clairement, définis d’abord l’objectif et le lecteur. Organise ensuite le texte en introduction (sujet et objectif), développement (idées ordonnées avec exemples) et conclusion (bilan ou réponse). Fais une relecture dédiée au sens, puis une autre pour l’orthographe, les accords et la ponctuation.',source:'Glodi AI · expression écrite'},
  {id:'glodi-numerique-fichiers',questions:['comment organiser mes fichiers sur telephone','gerer fichiers android','ranger documents photos telephone'],answer:'Crée quelques dossiers simples par usage (Documents, Photos, Travail, Personnel), utilise des noms explicites avec une date au format AAAA-MM-JJ et supprime les doublons après vérification. Avant d’effacer un fichier important, vérifie qu’une copie de sauvegarde existe et qu’elle peut être ouverte.',source:'Glodi AI · numérique'},
  {id:'glodi-securite-double-authentification',questions:['a quoi sert la double authentification','activer authentification a deux facteurs','securiser compte en ligne'],answer:'La double authentification ajoute une deuxième preuve d’identité après le mot de passe. Active-la dans les paramètres de sécurité du service, privilégie une application d’authentification ou une clé de sécurité quand c’est possible, et conserve les codes de récupération dans un endroit sûr. Ne communique jamais un code de validation à quelqu’un.',source:'Glodi AI · sécurité numérique'},
  {id:'glodi-esprit-critique-sources',questions:['comment evaluer la fiabilite d une source','verifier une information','reconnaitre une fausse information'],answer:'Vérifie qui publie l’information, la date, les preuves fournies et les liens vers les sources originales. Cherche une confirmation auprès de plusieurs sources indépendantes, distingue faits et opinions, et lis au-delà du titre. Si la preuve manque, présente l’affirmation comme incertaine plutôt que comme un fait.',source:'Glodi AI · esprit critique'}
 ];
 try{
  if(Array.isArray(window.GENERAL_KNOWLEDGE)){
   const ids=new Set(window.GENERAL_KNOWLEDGE.map(x=>x&&x.id));
   KNOWLEDGE.forEach(item=>{if(!ids.has(item.id))window.GENERAL_KNOWLEDGE.push(item)});
  }
 }catch(e){}
 /* Garde-fou : aucune réponse d’assistant ne peut être ajoutée avant un message utilisateur. */
 try{
  const originalAdd=window.addChat;
  if(typeof originalAdd==='function'&&!originalAdd.__glodiGreetingGuard){
   const guarded=function(message,role,persist){
    const chat=document.getElementById('chat');
    if(role!=='user'&&chat&&!chat.querySelector('.assistant-msg.user'))return false;
    return originalAdd.apply(this,arguments);
   };
   guarded.__glodiGreetingGuard=true;
   window.addChat=guarded;
  }
 }catch(e){}
 /* Retire les anciens textes d’accueil de la messagerie, sans toucher à l’historique. */
 function neutralizeIntro(){
  document.querySelectorAll('#chatShell .chat-intro,[data-glodi-auto-greeting]').forEach(el=>el.remove());
  const chat=document.getElementById('chat');
  if(chat&&!chat.querySelector('.assistant-msg.user')){
   chat.querySelectorAll('.assistant-msg.bot,.assistant-msg.assistant,[data-role="assistant"]').forEach(el=>el.remove());
  }
  const greeting=document.getElementById('homeProfileGreeting');
  if(greeting)greeting.textContent='';
  const sub=document.getElementById('homeProfileSub');
  if(sub)sub.textContent='Tes informations et tes outils, au même endroit.';
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',neutralizeIntro,{once:true});
 else neutralizeIntro();
 /* Un message qui n’est pas une salutation reçoit une réponse directe, sans formule de bienvenue. */
 window.GlodiAIConversation={
  version:VERSION,
  greetingPolicy:'Glodi AI ne salue jamais spontanément. Elle ne commence par une salutation que si le message utilisateur est lui-même une salutation. Sinon, elle répond directement.',
  isGreeting:function(text){return GREETING.test(String(text||'').trim())},
  knowledgeAdded:KNOWLEDGE.length,
  enforce:neutralizeIntro
 };
})();