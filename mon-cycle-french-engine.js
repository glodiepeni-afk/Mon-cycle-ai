/* Mon Cycle AI — moteur de français, apprentissage local et mini-encyclopédie hors ligne.
   Pédagogique et déterministe : ne prétend pas remplacer un modèle génératif ni Wikipédia complet. */
(function(){
 'use strict';
 const STORE='moncycle-learning-memory-v1';
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
 const irregular={
  etre:{present:['suis','es','est','sommes','etes','sont'],imparfait:['etais','etais','etait','etions','etiez','etaient'],futur:['serai','seras','sera','serons','serez','seront'],participe:'ete'},
  avoir:{present:['ai','as','a','avons','avez','ont'],imparfait:['avais','avais','avait','avions','aviez','avaient'],futur:['aurai','auras','aura','aurons','aurez','auront'],participe:'eu'},
  aller:{present:['vais','vas','va','allons','allez','vont'],imparfait:['allais','allais','allait','allions','alliez','allaient'],futur:['irai','iras','ira','irons','irez','iront'],participe:'alle'},
  faire:{present:['fais','fais','fait','faisons','faites','font'],imparfait:['faisais','faisais','faisait','faisions','faisiez','faisaient'],futur:['ferai','feras','fera','ferons','ferez','feront'],participe:'fait'},
  pouvoir:{present:['peux','peux','peut','pouvons','pouvez','peuvent'],imparfait:['pouvais','pouvais','pouvait','pouvions','pouviez','pouvaient'],futur:['pourrai','pourras','pourra','pourrons','pourrez','pourront'],participe:'pu'},
  vouloir:{present:['veux','veux','veut','voulons','voulez','veulent'],imparfait:['voulais','voulais','voulait','voulions','vouliez','voulaient'],futur:['voudrai','voudras','voudra','voudrons','voudrez','voudront'],participe:'voulu'},
  venir:{present:['viens','viens','vient','venons','venez','viennent'],imparfait:['venais','venais','venait','venions','veniez','venaient'],futur:['viendrai','viendras','viendra','viendrons','viendrez','viendront'],participe:'venu'},
  prendre:{present:['prends','prends','prend','prenons','prenez','prennent'],imparfait:['prenais','prenais','prenait','prenions','preniez','prenaient'],futur:['prendrai','prendras','prendra','prendrons','prendrez','prendront'],participe:'pris'},
  dire:{present:['dis','dis','dit','disons','dites','disent'],imparfait:['disais','disais','disait','disions','disiez','disaient'],futur:['dirai','diras','dira','dirons','direz','diront'],participe:'dit'},
  voir:{present:['vois','vois','voit','voyons','voyez','voient'],imparfait:['voyais','voyais','voyait','voyions','voyiez','voyaient'],futur:['verrai','verras','verra','verrons','verrez','verront'],participe:'vu'},
  savoir:{present:['sais','sais','sait','savons','savez','savent'],imparfait:['savais','savais','savait','savions','saviez','savaient'],futur:['saurai','sauras','saura','saurons','saurez','sauront'],participe:'su'}
 };
 const persons=['je','tu','il/elle/on','nous','vous','ils/elles'];
 const endings={
  er:{present:['e','es','e','ons','ez','ent'],imparfait:['ais','ais','ait','ions','iez','aient'],futur:['ai','as','a','ons','ez','ont']},
  ir:{present:['is','is','it','issons','issez','issent'],imparfait:['issais','issais','issait','issions','issiez','issaient'],futur:['ai','as','a','ons','ez','ont']},
  re:{present:['s','s','','ons','ez','ent'],imparfait:['ais','ais','ait','ions','iez','aient'],futur:['ai','as','a','ons','ez','ont']}
 };
 function conjugate(verb,tense){
  let v=norm(verb).replace(/\s+/g,''); if(!v)return null;
  if(irregular[v]&&irregular[v][tense])return irregular[v][tense];
  let group=v.endsWith('er')?'er':v.endsWith('ir')?'ir':v.endsWith('re')?'re':null;if(!group)return null;
  let stem=v.slice(0,-2), e=endings[group][tense];
  if(tense==='futur')stem=v;
  if(group==='ir'&&tense==='present')stem+='iss';
  return e.map(x=>stem+x);
 }
 const grammar=[
  {keys:['nom','verbe','adjectif','adverbe','pronom','determinant'],a:'Les classes grammaticales indiquent la nature des mots. Le nom désigne une personne, un lieu ou une chose ; le verbe exprime une action ou un état ; l’adjectif précise un nom ; l’adverbe modifie notamment un verbe, un adjectif ou un autre adverbe ; le pronom remplace un nom ou un groupe nominal ; le déterminant accompagne le nom.'},
  {keys:['sujet','complement','cod','coi'],a:'Dans une phrase, le sujet indique qui fait l’action ou de qui l’on parle. Le COD complète directement le verbe, sans préposition : « Elle lit un livre » (un livre). Le COI est introduit par une préposition : « Elle parle à sa sœur » (à sa sœur).'},
  {keys:['accord sujet verbe','accord du verbe'],a:'Le verbe s’accorde avec son sujet en personne et en nombre : « je parle », « nous parlons », « elles parlent ». Pour trouver le sujet, demande qui est-ce qui fait l’action ? Attention : le sujet peut être éloigné du verbe.'},
  {keys:['accord participe passe','participe passe'],a:'Avec « être », le participe passé s’accorde généralement avec le sujet : « elles sont parties ». Avec « avoir », il ne s’accorde généralement pas avec le sujet : « elles ont mangé ». Il s’accorde avec le COD lorsque celui-ci est placé avant le verbe : « les pommes que j’ai mangées ». Il existe des cas particuliers.'},
  {keys:['a ou a','a et a','ou ou ou','et ou est','son ou sont','ces ou ses','sa ou ca','ce se'],a:'Pour choisir entre des homophones, remplace le mot : « a » peut souvent devenir « avait » ; « est » peut devenir « était » ; « son » peut devenir « mon » ; « sont » peut devenir « étaient » ; « ou » peut devenir « ou bien » ; « où » indique généralement un lieu ou un moment. « Ça » signifie cela, tandis que « sa » exprime la possession.'},
  {keys:['ponctuation','virgule','point virgule'],a:'Le point termine une phrase déclarative. La virgule marque une pause ou sépare des éléments, mais ne sépare normalement pas le sujet de son verbe. Le point-virgule sépare deux propositions liées. Le point d’interrogation termine une question directe et le point d’exclamation marque une émotion ou une injonction.'},
  {keys:['phrase simple','phrase complexe','proposition'],a:'Une phrase simple contient généralement une seule proposition. Une phrase complexe en contient plusieurs, reliées par juxtaposition, coordination ou subordination. Exemple : « Je lis et tu écris » (coordination) ; « Je pense que tu as raison » (subordination).'},
  {keys:['futur simple','imparfait','passe compose','present'],a:'Le présent exprime notamment ce qui se passe maintenant ou une vérité générale. L’imparfait décrit une habitude ou un contexte passé. Le passé composé présente un fait passé considéré comme accompli. Le futur simple exprime un fait à venir.'}
 ];
 const encyclopedia=[
  ['français','Le français est une langue romane issue du latin, parlée sur plusieurs continents. Son orthographe et sa grammaire ont évolué au fil des siècles.'],
  ['terre','La Terre est une planète du système solaire. Elle possède une atmosphère, de l’eau liquide en surface et une grande diversité de milieux vivants.'],
  ['système solaire','Le système solaire comprend le Soleil, huit planètes reconnues, leurs satellites, des planètes naines, des astéroïdes et des comètes.'],
  ['soleil','Le Soleil est une étoile au centre du système solaire. Son énergie provient principalement de la fusion de noyaux d’hydrogène en hélium.'],
  ['eau','L’eau est une molécule composée de deux atomes d’hydrogène et d’un atome d’oxygène (H₂O). Elle est essentielle aux formes de vie connues.'],
  ['photosynthèse','La photosynthèse permet à de nombreux végétaux, algues et bactéries de convertir l’énergie lumineuse en énergie chimique. Elle utilise notamment de l’eau et du dioxyde de carbone et libère souvent de l’oxygène.'],
  ['corps humain','Le corps humain est constitué de systèmes qui coopèrent : nerveux, cardiovasculaire, respiratoire, digestif, musculaire, osseux, immunitaire et reproducteur, entre autres.'],
  ['cerveau','Le cerveau est un organe du système nerveux central. Il participe à la perception, au mouvement, au langage, à la mémoire, aux émotions et à de nombreuses fonctions vitales.'],
  ['adn','L’ADN est une molécule qui porte l’information génétique des êtres vivants. Ses séquences contribuent au développement et au fonctionnement des organismes.'],
  ['gravité','La gravitation est une interaction qui attire les objets ayant une masse. À la surface de la Terre, elle donne notamment leur poids aux objets.'],
  ['électricité','L’électricité regroupe des phénomènes liés aux charges électriques. Le courant électrique correspond à un déplacement ordonné de charges dans un matériau conducteur.'],
  ['internet','Internet est un réseau mondial de réseaux informatiques qui communiquent grâce à des protocoles communs, notamment TCP/IP. Le Web est un service qui fonctionne sur Internet.'],
  ['intelligence artificielle','L’intelligence artificielle désigne des méthodes informatiques capables d’effectuer des tâches associées à certaines capacités humaines, comme la classification, la prédiction ou la génération de texte.'],
  ['wikipedia','Wikipédia est une encyclopédie collaborative en ligne. Cette base locale de Mon Cycle n’est pas Wikipédia et ne contient qu’une sélection de résumés éducatifs hors ligne.'],
  ['afrique','L’Afrique est un continent composé de nombreux pays, peuples, langues, écosystèmes et histoires. Il ne faut pas la réduire à une seule culture ou à une seule réalité.'],
  ['congo','La République du Congo est un pays d’Afrique centrale dont la capitale est Brazzaville. Elle est distincte de la République démocratique du Congo, dont la capitale est Kinshasa.'],
  ['brazzaville','Brazzaville est la capitale de la République du Congo, située sur la rive nord du fleuve Congo, en face de Kinshasa.'],
  ['histoire','L’histoire étudie les sociétés humaines du passé à partir de sources, comme des textes, des objets, des archives et des témoignages. Les interprétations doivent être confrontées aux preuves disponibles.'],
  ['mathématiques','Les mathématiques étudient notamment les nombres, les structures, les formes, les changements et les raisonnements. Elles utilisent des définitions, des démonstrations et des modèles.'],
  ['climat','Le climat décrit les statistiques des conditions météorologiques d’une région sur une longue période. La météo décrit plutôt les conditions à court terme.'],
  ['biodiversité','La biodiversité désigne la variété du vivant : diversité génétique, diversité des espèces et diversité des écosystèmes. Elle soutient de nombreux services écologiques.'],
  ['nutrition','La nutrition étudie les aliments et la manière dont l’organisme utilise les nutriments. Les besoins varient selon l’âge, l’activité, l’état de santé et d’autres facteurs.'],
  ['sommeil','Le sommeil est un état biologique récurrent important pour la mémoire, la régulation émotionnelle, le métabolisme et la récupération. Les besoins diffèrent selon les personnes et les âges.'],
  ['cycle menstruel','Le cycle menstruel est coordonné par des hormones et prépare l’organisme à une éventuelle grossesse. Sa durée varie ; une application ne peut pas diagnostiquer une cause médicale.']
 ];
 function loadMemory(){try{const x=JSON.parse(localStorage.getItem(STORE)||'{}');return {facts:Array.isArray(x.facts)?x.facts:[],words:Array.isArray(x.words)?x.words:[],corrections:Array.isArray(x.corrections)?x.corrections:[]}}catch(e){return {facts:[],words:[],corrections:[]}}}
 function saveMemory(m){try{localStorage.setItem(STORE,JSON.stringify(m));return true}catch(e){return false}}
 function remember(q){
  const m=loadMemory(),s=String(q).replace(/^(retiens que|memorise que|souviens toi que|apprends que)\s*/i,'').trim();
  if(s.length<3)return 'Dis-moi précisément quelle information tu veux que je retienne.';
  m.facts.unshift({text:s,date:new Date().toISOString()});m.facts=m.facts.slice(0,100);
  return saveMemory(m)?'C’est noté. Je garderai cette information dans la mémoire locale de cet appareil.':'Je n’ai pas pu enregistrer cette information : le stockage de cet appareil est peut-être plein.';
 }
 function memoryAnswer(q){
  const m=loadMemory();
  if(/qu as tu retenu|que sais tu sur moi|ma memoire|mes informations memorisees/.test(q)){
   if(!m.facts.length)return 'Je n’ai pas encore d’information personnelle enregistrée dans ma mémoire locale.';
   return 'Voici les informations que tu m’as demandé de retenir :\n'+m.facts.slice(0,12).map((x,i)=>(i+1)+'. '+x.text).join('\n');
  }
  if(/oublie mes informations|efface ma memoire locale|vide ma memoire/.test(q)){saveMemory({facts:[],words:[],corrections:[]});return 'La mémoire locale de cet assistant a été vidée sur cet appareil.'}
  return null;
 }
 function grammarAnswer(q){
  for(const g of grammar)if(g.keys.some(k=>q.includes(norm(k))))return g.a;
  const tense=q.includes('imparfait')?'imparfait':q.includes('futur')?'futur':q.includes('passe compose')?'passe compose':'present';
  const match=q.match(/(?:conjugue|conjugaison de|conjuguer)\s+(?:le verbe\s+)?([a-zà-ÿ-]+)/i);
  if(match){
   const v=match[1];
   if(tense==='passe compose'){
    const base=norm(v),part=irregular[base]?.participe||(base.endsWith('er')?base.slice(0,-2)+'e':base.endsWith('ir')?base.slice(0,-2)+'i':base.endsWith('re')?base.slice(0,-2)+'u':null);
    if(!part)return 'Je ne reconnais pas encore le participe passé de ce verbe. Essaie avec un verbe courant comme « parler », « finir » ou « vendre ».';
    return 'Au passé composé, on utilise un auxiliaire (avoir ou être) au présent suivi du participe passé. Pour « '+v+' », le participe passé est « '+part+' ». Exemple : « j’ai '+part+' ». Certains verbes se construisent avec être et l’accord dépend de la phrase.';
   }
   const forms=conjugate(v,tense);
   if(!forms)return 'Je ne reconnais pas encore ce modèle de conjugaison. Donne-moi un infinitif français, par exemple « parler », « finir » ou « vendre ».';
   return 'Conjugaison de « '+v+' » au '+(tense==='present'?'présent':tense==='futur'?'futur simple':'imparfait')+' :\n'+persons.map((p,i)=>p+' '+forms[i]).join('\n')+'.';
  }
  if(/conjugaison|conjugue|conjuguer/.test(q))return 'Je peux conjuguer de nombreux verbes réguliers et plusieurs verbes irréguliers au présent, à l’imparfait et au futur simple. Écris par exemple : « conjugue finir au présent ».';
  if(/grammaire|orthographe|accord|homophone|nature des mots|analyse grammaticale/.test(q))return 'Je peux t’expliquer les règles de grammaire, les accords, les classes de mots, les homophones et la ponctuation. Pose une question précise ou donne-moi une phrase à analyser.';
  return null;
 }
 function encyclopediaAnswer(q){
  const m=encyclopedia.find(([k])=>q===norm(k)||q.includes('definition de '+norm(k))||q.includes('qui est '+norm(k))||q.includes('qu est ce que '+norm(k))||q.includes('parle moi de '+norm(k)));
  return m?'📚 '+m[0].toUpperCase()+' : '+m[1]:null;
 }
 const previous=window.askAssistant;
 window.askAssistant=async function(input){
  const raw=String(input||'').trim(),q=norm(raw);
  if(/^(retiens que|memorise que|souviens toi que|apprends que)\s/i.test(raw))return {text:remember(raw),src:'local-learning',support:true};
  const mem=memoryAnswer(q);if(mem)return {text:mem,src:'local-memory',support:true};
  const gr=grammarAnswer(q);if(gr)return {text:gr,src:'local-french',support:true};
  const enc=encyclopediaAnswer(q);if(enc)return {text:enc,src:'local-encyclopedia',support:true};
  if(typeof previous==='function'){const result=await previous(raw);if(result&&result.text)return result;}
  return {text:'Je peux t’aider en français, en grammaire, en conjugaison et avec mes connaissances encyclopédiques hors ligne. Reformule ta question avec un peu plus de précision.',src:'local-learning',support:false};
 };
 window.MonCycleFrench={version:'1.0',offline:true,conjugate,grammar,encyclopediaCount:encyclopedia.length,memory:loadMemory};
 window.MonCycleLearning={remember,clear:function(){return saveMemory({facts:[],words:[],corrections:[]})},stats:function(){const m=loadMemory();return {facts:m.facts.length,words:m.words.length,corrections:m.corrections.length}}};
})();