/* Glodi AI — moteur de raisonnement local hors ligne.
   Relie des notions connues, construit des explications et guide la résolution de problèmes.
   Les réponses restent limitées aux connaissances embarquées : pas de génération illimitée. */
(function(){
 'use strict';
 const VERSION='1.0.0';
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
 const topics=[
  {id:'cycle',keys:['cycle menstruel','regles','menstruation'],name:'cycle menstruel',fact:'Le cycle menstruel est régulé par des hormones et comporte des variations au cours du temps.',cause:'Les variations hormonales pilotent notamment la maturation folliculaire, l’ovulation et les changements de l’endomètre.',links:['hormones','ovulation','uterus'],caution:'La durée et les symptômes varient d’une personne à l’autre ; un calendrier ne permet pas à lui seul de poser un diagnostic.'},
  {id:'hormones',keys:['hormone','oestrogene','progesterone'],name:'hormones',fact:'Les hormones sont des messagers chimiques qui coordonnent différentes fonctions du corps.',cause:'Elles sont produites par des organes et circulent pour agir sur des tissus qui possèdent les récepteurs adaptés.',links:['cycle','ovulation','sommeil']},
  {id:'ovulation',keys:['ovulation','ovuler','ovule'],name:'ovulation',fact:'L’ovulation correspond à la libération d’un ovocyte par un ovaire.',cause:'Elle est liée à des signaux hormonaux, notamment une hausse de LH.',links:['cycle','hormones','fertilite'],caution:'La date estimée par une application peut être décalée et ne constitue pas une méthode contraceptive.'},
  {id:'fertilite',keys:['fertilite','fecondation','grossesse'],name:'fertilité et grossesse',fact:'Une grossesse peut commencer lorsqu’un spermatozoïde féconde un ovocyte et que l’embryon s’implante dans l’utérus.',cause:'La probabilité dépend notamment du moment des rapports par rapport à l’ovulation et de nombreux facteurs individuels.',links:['ovulation','cycle'],caution:'Une estimation de période fertile n’est pas une garantie. Un test de grossesse et un professionnel de santé peuvent aider selon la situation.'},
  {id:'uterus',keys:['uterus','endometre'],name:'utérus et endomètre',fact:'L’utérus est un organe musculaire ; son revêtement interne, l’endomètre, évolue au cours du cycle.',cause:'Sous l’influence hormonale, l’endomètre se développe puis une partie est éliminée pendant les règles en l’absence de grossesse.',links:['cycle','hormones']},
  {id:'douleur',keys:['douleur menstruelle','crampe','dysmenorrhee','douleur regles'],name:'douleurs menstruelles',fact:'Les douleurs de règles peuvent être liées aux contractions de l’utérus et à des substances appelées prostaglandines.',cause:'Les prostaglandines favorisent les contractions ; d’autres causes, comme l’endométriose, peuvent aussi expliquer des douleurs importantes.',links:['cycle','endometriose'],caution:'Une douleur intense, nouvelle, qui s’aggrave ou perturbe la vie quotidienne mérite une évaluation médicale. Douleur brutale avec malaise, fièvre ou saignement très abondant : rechercher une aide urgente.'},
  {id:'endometriose',keys:['endometriose'],name:'endométriose',fact:'L’endométriose est une maladie dans laquelle des tissus semblables à l’endomètre se développent hors de l’utérus.',cause:'Ces tissus peuvent provoquer inflammation, douleurs et parfois des adhérences ; les mécanismes sont complexes et encore étudiés.',links:['douleur','cycle'],caution:'Seul un professionnel de santé peut évaluer les symptômes et proposer les examens adaptés.'},
  {id:'sommeil',keys:['sommeil','insomnie','fatigue'],name:'sommeil et fatigue',fact:'Le sommeil participe à la récupération, à la mémoire, à la régulation émotionnelle et au fonctionnement métabolique.',cause:'Le rythme circadien, les habitudes, le stress, l’environnement et l’état de santé influencent le sommeil.',links:['stress','sante']},
  {id:'stress',keys:['stress','anxiete','anxieux'],name:'stress',fact:'Le stress est une réponse du corps et de l’esprit face à une demande ou une menace perçue.',cause:'Le système nerveux et des hormones comme le cortisol participent à cette réponse ; un stress prolongé peut affecter le sommeil et le bien-être.',links:['sommeil','sante']},
  {id:'immunite',keys:['systeme immunitaire','immunite','anticorps'],name:'système immunitaire',fact:'Le système immunitaire regroupe des cellules, tissus et molécules qui défendent l’organisme contre des agents infectieux et d’autres menaces.',cause:'Il reconnaît des signaux, coordonne une réponse et peut développer une mémoire immunitaire.',links:['vaccin','infection']},
  {id:'vaccin',keys:['vaccin','vaccination'],name:'vaccination',fact:'Un vaccin entraîne le système immunitaire à reconnaître un agent infectieux ou une partie de celui-ci.',cause:'Il stimule une réponse immunitaire et une mémoire qui peuvent réduire le risque de maladie grave.',links:['immunite','infection'],caution:'Les recommandations dépendent de l’âge, du pays et de la situation médicale.'},
  {id:'infection',keys:['infection','virus','bacterie'],name:'infections',fact:'Une infection survient lorsqu’un agent pathogène, comme un virus ou une bactérie, se multiplie dans l’organisme.',cause:'La transmission peut se faire par différentes voies selon le micro-organisme : air, contact, aliments, eau ou fluides biologiques.',links:['immunite','vaccin'],caution:'Les traitements diffèrent selon la cause ; les antibiotiques agissent contre certaines bactéries, pas contre les virus.'},
  {id:'nutrition',keys:['nutrition','alimentation','nutriment'],name:'nutrition',fact:'La nutrition apporte l’énergie et les nutriments nécessaires au fonctionnement du corps.',cause:'Les glucides, lipides, protéines, vitamines, minéraux et l’eau remplissent des rôles complémentaires.',links:['energie','sante']},
  {id:'energie',keys:['energie','calorie','metabolisme'],name:'énergie et métabolisme',fact:'Le métabolisme regroupe les réactions qui permettent au corps de transformer et utiliser la matière et l’énergie.',cause:'Les cellules utilisent notamment les nutriments et l’oxygène pour produire l’énergie nécessaire à leurs activités.',links:['nutrition','activite']},
  {id:'activite',keys:['activite physique','sport','exercice'],name:'activité physique',fact:'L’activité physique comprend les mouvements du corps qui mobilisent les muscles et dépensent de l’énergie.',cause:'Une pratique adaptée peut soutenir la santé cardiovasculaire, musculaire, osseuse et le bien-être.',links:['energie','sommeil'],caution:'L’intensité doit être adaptée à l’âge, à la condition physique et à l’état de santé. En cas de douleur ou de symptôme inhabituel, arrêter et demander conseil.'},
  {id:'coeur',keys:['coeur','cardiaque','circulation sanguine'],name:'cœur et circulation',fact:'Le cœur propulse le sang dans les vaisseaux pour transporter l’oxygène et les nutriments.',cause:'Les contractions cardiaques créent une pression qui fait circuler le sang dans les artères, capillaires et veines.',links:['poumons','oxygene']},
  {id:'poumons',keys:['poumon','respiration'],name:'poumons et respiration',fact:'Les poumons permettent les échanges de gaz entre l’air et le sang.',cause:'L’oxygène passe dans le sang et le dioxyde de carbone est éliminé lors de l’expiration.',links:['coeur','oxygene']},
  {id:'ordinateur',keys:['ordinateur','processeur','memoire informatique'],name:'ordinateur',fact:'Un ordinateur exécute des instructions en traitant des données à l’aide de composants matériels et logiciels.',cause:'Le processeur exécute les instructions, la mémoire conserve temporairement des données et le stockage conserve les fichiers.',links:['algorithme','programmation']},
  {id:'algorithme',keys:['algorithme','logique informatique'],name:'algorithme',fact:'Un algorithme est une suite finie d’étapes précises permettant de résoudre un problème.',cause:'On décompose un objectif en entrées, opérations, décisions et résultats, puis on vérifie les cas limites.',links:['programmation','ordinateur']},
  {id:'programmation',keys:['programmation','javascript','html','css','code'],name:'programmation',fact:'Programmer consiste à décrire des instructions qu’un ordinateur peut exécuter.',cause:'On analyse le besoin, choisit une structure, écrit le code, teste les cas normaux et limites, puis corrige les erreurs.',links:['algorithme','ordinateur']},
  {id:'internet',keys:['internet','web','reseau informatique'],name:'Internet et Web',fact:'Internet est une infrastructure mondiale de réseaux ; le Web est un service qui utilise cette infrastructure.',cause:'Des protocoles définissent comment les appareils adressent, transmettent et reçoivent les données.',links:['cybersecurite','programmation']},
  {id:'cybersecurite',keys:['cybersecurite','piratage','mot de passe','hameconnage'],name:'cybersécurité',fact:'La cybersécurité protège les comptes, appareils et données contre les accès non autorisés et les attaques.',cause:'Les risques viennent notamment des mots de passe réutilisés, des logiciels non mis à jour et des messages frauduleux.',links:['internet'],caution:'Ne communique jamais un mot de passe ni un code de validation à une personne qui te le demande.'},
  {id:'economie',keys:['economie','inflation','budget','epargne'],name:'économie personnelle',fact:'Un budget compare les revenus et les dépenses afin d’organiser les ressources disponibles.',cause:'Suivre les dépenses aide à repérer les coûts fixes, les dépenses variables et une éventuelle marge d’épargne.',links:['mathematiques']},
  {id:'climat',keys:['climat','rechauffement climatique','effet de serre'],name:'climat',fact:'Le climat décrit les tendances météorologiques d’une région sur de longues périodes.',cause:'Les gaz à effet de serre retiennent une partie de la chaleur ; l’augmentation de leur concentration réchauffe le système climatique.',links:['energie','biodiversite']},
  {id:'mathematiques',keys:['mathematiques','probabilite','statistique'],name:'mathématiques',fact:'Les mathématiques fournissent des outils pour représenter des quantités, des formes, des relations et des incertitudes.',cause:'Un problème se résout en définissant les données, choisissant une méthode, effectuant les calculs et vérifiant le résultat.',links:['economie']}
 ];
 const byId=Object.fromEntries(topics.map(t=>[t.id,t]));
 function matchTopics(q){return topics.filter(t=>t.keys.some(k=>q.includes(norm(k))));}
 function answer(q,raw){
  const found=matchTopics(q);
  if(!found.length)return null;
  const why=/pourquoi|cause|raison|a cause de|qu est ce qui provoque/.test(q);
  const how=/comment|de quelle facon|mecanisme|fonctionne/.test(q);
  const compare=/difference|comparer|compare|contrairement|lien entre/.test(q);
  const consequences=/consequence|impact|effet|influence|provoque/.test(q);
  const steps=/que faire|comment resoudre|comment ameliorer|etapes|solution/.test(q);
  if(found.length===1&&!why&&!how&&!compare&&!consequences&&!steps)return null;
  const lines=[];
  if(compare&&found.length>1){
   lines.push('Comparaison :');
   found.forEach(t=>lines.push('• '+t.name+' : '+t.fact));
   lines.push('Lien : ces notions sont liées, mais elles ne désignent pas la même chose. Leur relation dépend du contexte décrit.');
  } else {
   lines.push('Voici le raisonnement à partir des connaissances locales :');
   found.forEach(t=>lines.push('• '+t.name+' : '+(why&&t.cause?t.cause:t.fact)));
   if(found.length>1)lines.push('Mise en relation : '+found.map(t=>t.name).join(' → ')+'. Ces notions peuvent agir ensemble ; une association ne prouve toutefois pas à elle seule une causalité.');
  }
  if(consequences)lines.push('Conséquences possibles : elles dépendent de l’intensité, de la durée et du contexte. Il faut distinguer un effet bien établi d’une simple possibilité.');
  if(steps)lines.push('Méthode : 1) précise le problème et depuis quand il existe ; 2) relève les faits observables ; 3) vérifie les facteurs qui peuvent intervenir ; 4) choisis une action adaptée et sans risque ; 5) évalue le résultat et demande une aide qualifiée si nécessaire.');
  found.filter(t=>t.caution).forEach(t=>lines.push('Prudence — '+t.caution));
  lines.push('Limite : je construis cette réponse à partir de ma base hors ligne. Elle peut être incomplète ; donne-moi le contexte ou les détails utiles pour affiner l’explication.');
  return lines.join('\n');
 }
 const previous=window.askAssistant;
 window.askAssistant=async function(input){
  const raw=String(input||'').trim(),q=norm(raw);
  const reasoning=answer(q,raw);
  const healthIds=new Set(['cycle','hormones','ovulation','fertilite','uterus','douleur','endometriose','sommeil','stress','immunite','vaccin','infection','nutrition','energie','activite','coeur','poumons']);
  const healthQuestion=matchTopics(q).some(t=>healthIds.has(t.id));
  // Les réponses médicales détaillées et le triage de sécurité ont priorité sur le raisonnement général.
  if(healthQuestion&&typeof previous==='function'){
   const healthResult=await previous(raw);
   if(healthResult&&healthResult.text&&!/^Je veux bien t’aider\./.test(healthResult.text))return healthResult;
  }
  // Les connaissances enseignées explicitement peuvent enrichir les réponses locales.
  try{
   const memory=window.MonCycleUserMemory&&window.MonCycleUserMemory.get?window.MonCycleUserMemory.get():null;
   const learned=memory&&Array.isArray(memory.knowledge)?memory.knowledge:[];
   const tokens=q.split(' ').filter(w=>w.length>3);
   const relevant=learned.map(x=>({text:String(x.text||''),score:tokens.filter(t=>norm(x.text||'').includes(t)).length})).filter(x=>x.text&&x.score>=2).sort((a,b)=>b.score-a.score)[0];
   if(relevant)return {text:'D’après une information que tu m’as explicitement enseignée : '+relevant.text+'\\n\\nJe la traite comme une information personnelle fournie par toi, et non comme une vérité générale vérifiée.',src:'local-learned-knowledge',support:true};
  }catch(e){}
  if(reasoning)return {text:reasoning,src:'glodi-local-reasoning',support:true};
  if(typeof previous==='function')return await previous(raw);
  return {text:'Je peux raisonner à partir des connaissances enregistrées localement. Reformule ta question avec un sujet précis.',src:'glodi-local-reasoning',support:false};
 };
 window.GlodiReasoning={
  version:VERSION,offline:true,
  explain:function(question){return answer(norm(question),question)||null;},
  topics:function(){return topics.map(t=>t.name);},
  stats:function(){return {topics:topics.length,reasoningModes:['explication causale','comparaison','mise en relation','conséquences','méthode par étapes']};}
 };
})();