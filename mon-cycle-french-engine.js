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

 // Extension locale 2026 : verbes fréquents, notions scolaires et mini-encyclopédie.
 Object.assign(irregular,{
  devoir:{present:['dois','dois','doit','devons','devez','doivent'],imparfait:['devais','devais','devait','devions','deviez','devaient'],futur:['devrai','devras','devra','devrons','devrez','devront'],participe:'dû'},
  recevoir:{present:['reçois','reçois','reçoit','recevons','recevez','reçoivent'],imparfait:['recevais','recevais','recevait','recevions','receviez','recevaient'],futur:['recevrai','recevras','recevra','recevrons','recevrez','recevront'],participe:'reçu'},
  écrire:{present:['écris','écris','écrit','écrivons','écrivez','écrivent'],imparfait:['écrivais','écrivais','écrivait','écrivions','écriviez','écrivaient'],futur:['écrirai','écriras','écrira','écrirons','écrirez','écriront'],participe:'écrit'},
  lire:{present:['lis','lis','lit','lisons','lisez','lisent'],imparfait:['lisais','lisais','lisait','lisions','lisiez','lisaient'],futur:['lirai','liras','lira','lirons','lirez','liront'],participe:'lu'},
  boire:{present:['bois','bois','boit','buvons','buvez','boivent'],imparfait:['buvais','buvais','buvait','buvions','buviez','buvaient'],futur:['boirai','boiras','boira','boirons','boirez','boiront'],participe:'bu'},
  croire:{present:['crois','crois','croit','croyons','croyez','croient'],imparfait:['croyais','croyais','croyait','croyions','croyiez','croyaient'],futur:['croirai','croiras','croira','croirons','croirez','croiront'],participe:'cru'},
  connaître:{present:['connais','connais','connaît','connaissons','connaissez','connaissent'],imparfait:['connaissais','connaissais','connaissait','connaissions','connaissiez','connaissaient'],futur:['connaîtrai','connaîtras','connaîtra','connaîtrons','connaîtrez','connaîtront'],participe:'connu'},
  mettre:{present:['mets','mets','met','mettons','mettez','mettent'],imparfait:['mettais','mettais','mettait','mettions','mettiez','mettaient'],futur:['mettrai','mettras','mettra','mettrons','mettrez','mettront'],participe:'mis'},
  partir:{present:['pars','pars','part','partons','partez','partent'],imparfait:['partais','partais','partait','partions','partiez','partaient'],futur:['partirai','partiras','partira','partirons','partirez','partiront'],participe:'parti'},
  sortir:{present:['sors','sors','sort','sortons','sortez','sortent'],imparfait:['sortais','sortais','sortait','sortions','sortiez','sortaient'],futur:['sortirai','sortiras','sortira','sortirons','sortirez','sortiront'],participe:'sorti'},
  dormir:{present:['dors','dors','dort','dormons','dormez','dorment'],imparfait:['dormais','dormais','dormait','dormions','dormiez','dormaient'],futur:['dormirai','dormiras','dormira','dormirons','dormirez','dormiront'],participe:'dormi'},
  servir:{present:['sers','sers','sert','servons','servez','servent'],imparfait:['servais','servais','servait','servions','serviez','servaient'],futur:['servirai','serviras','servira','servirons','servirez','serviront'],participe:'servi'},
  ouvrir:{present:['ouvre','ouvres','ouvre','ouvrons','ouvrez','ouvrent'],imparfait:['ouvrais','ouvrais','ouvrait','ouvrions','ouvriez','ouvraient'],futur:['ouvrirai','ouvriras','ouvrira','ouvrirons','ouvrirez','ouvriront'],participe:'ouvert'},
  offrir:{present:['offre','offres','offre','offrons','offrez','offrent'],imparfait:['offrais','offrais','offrait','offrions','offriez','offraient'],futur:['offrirai','offriras','offrira','offrirons','offrirez','offriront'],participe:'offert'},
  courir:{present:['cours','cours','court','courons','courez','courent'],imparfait:['courais','courais','courait','courions','couriez','couraient'],futur:['courrai','courras','courra','courrons','courrez','courront'],participe:'couru'},
  mourir:{present:['meurs','meurs','meurt','mourons','mourez','meurent'],imparfait:['mourais','mourais','mourait','mourions','mouriez','mouraient'],futur:['mourrai','mourras','mourra','mourrons','mourrez','mourront'],participe:'mort'},
  vivre:{present:['vis','vis','vit','vivons','vivez','vivent'],imparfait:['vivais','vivais','vivait','vivions','viviez','vivaient'],futur:['vivrai','vivras','vivra','vivrons','vivrez','vivront'],participe:'vécu'},
  suivre:{present:['suis','suis','suit','suivons','suivez','suivent'],imparfait:['suivais','suivais','suivait','suivions','suiviez','suivaient'],futur:['suivrai','suivras','suivra','suivrons','suivrez','suivront'],participe:'suivi'},
  tenir:{present:['tiens','tiens','tient','tenons','tenez','tiennent'],imparfait:['tenais','tenais','tenait','tenions','teniez','tenaient'],futur:['tiendrai','tiendras','tiendra','tiendrons','tiendrez','tiendront'],participe:'tenu'},
  apprendre:{present:['apprends','apprends','apprend','apprenons','apprenez','apprennent'],imparfait:['apprenais','apprenais','apprenait','apprenions','appreniez','apprenaient'],futur:['apprendrai','apprendras','apprendra','apprendrons','apprendrez','apprendront'],participe:'appris'},
  comprendre:{present:['comprends','comprends','comprend','comprenons','comprenez','comprennent'],imparfait:['comprenais','comprenais','comprenait','comprenions','compreniez','comprenaient'],futur:['comprendrai','comprendras','comprendra','comprendrons','comprendrez','comprendront'],participe:'compris'},
  conduire:{present:['conduis','conduis','conduit','conduisons','conduisez','conduisent'],imparfait:['conduisais','conduisais','conduisait','conduisions','conduisiez','conduisaient'],futur:['conduirai','conduiras','conduira','conduirons','conduirez','conduiront'],participe:'conduit'},
  construire:{present:['construis','construis','construit','construisons','construisez','construisent'],imparfait:['construisais','construisais','construisait','construisions','construisiez','construisaient'],futur:['construirai','construiras','construira','construirons','construirez','construiront'],participe:'construit'},
  naître:{present:['nais','nais','naît','naissons','naissez','naissent'],imparfait:['naissais','naissais','naissait','naissions','naissiez','naissaient'],futur:['naîtrai','naîtras','naîtra','naîtrons','naîtrez','naîtront'],participe:'né'},
  envoyer:{present:['envoie','envoies','envoie','envoyons','envoyez','envoient'],imparfait:['envoyais','envoyais','envoyait','envoyions','envoyiez','envoyaient'],futur:['enverrai','enverras','enverra','enverrons','enverrez','enverront'],participe:'envoyé'},
  payer:{present:['paie','paies','paie','payons','payez','paient'],imparfait:['payais','payais','payait','payions','payiez','payaient'],futur:['paierai','paieras','paiera','paierons','paierez','paieront'],participe:'payé'},
  appeler:{present:['appelle','appelles','appelle','appelons','appelez','appellent'],imparfait:['appelais','appelais','appelait','appelions','appeliez','appelaient'],futur:['appellerai','appelleras','appellera','appellerons','appellerez','appelleront'],participe:'appelé'},
  manger:{present:['mange','manges','mange','mangeons','mangez','mangent'],imparfait:['mangeais','mangeais','mangeait','mangions','mangiez','mangeaient'],futur:['mangerai','mangeras','mangera','mangerons','mangerez','mangeront'],participe:'mangé'},
  commencer:{present:['commence','commences','commence','commençons','commencez','commencent'],imparfait:['commençais','commençais','commençait','commencions','commenciez','commençaient'],futur:['commencerai','commenceras','commencera','commencerons','commencerez','commencèrent'],participe:'commencé'}
 });
 grammar.push(
  {keys:['complement circonstanciel','complement de phrase','cc'],a:'Le complément circonstanciel précise les circonstances de l’action : le lieu (où ?), le temps (quand ?), la manière (comment ?), la cause (pourquoi ?), le but ou le moyen. Exemple : « Demain, elle viendra en bus » : demain indique le temps et en bus le moyen.'},
  {keys:['attribut du sujet','attribut'],a:'L’attribut du sujet donne une caractéristique du sujet après un verbe d’état comme être, sembler, devenir, paraître ou rester. Exemple : « Cette fleur est belle » : belle est attribut du sujet fleur.'},
  {keys:['voix active','voix passive'],a:'À la voix active, le sujet fait l’action : « Le jardinier arrose les plantes ». À la voix passive, le sujet reçoit l’action : « Les plantes sont arrosées par le jardinier ». Le complément d’agent est souvent introduit par par ou de.'},
  {keys:['discours direct','discours indirect'],a:'Le discours direct rapporte les paroles telles qu’elles sont prononcées, souvent entre guillemets : Elle dit : « Je viens ». Le discours indirect les intègre à la phrase : Elle dit qu’elle vient. Les pronoms, temps et repères peuvent changer.'},
  {keys:['conditionnel','conditionnel present'],a:'Le conditionnel présent se forme généralement avec le radical du futur et les terminaisons de l’imparfait : je parlerais, tu finirais, nous prendrions. Il sert notamment à exprimer une hypothèse, une demande polie ou une information non confirmée.'},
  {keys:['subjonctif','subjonctif present'],a:'Le subjonctif présent apparaît notamment après certaines expressions de volonté, de doute, de nécessité ou d’émotion : « Il faut que tu viennes », « Je souhaite qu’elle réussisse ». Ses formes doivent être apprises pour les verbes irréguliers.'},
  {keys:['accord adjectif','accord des adjectifs'],a:'L’adjectif qualificatif s’accorde généralement en genre et en nombre avec le nom qu’il qualifie : un garçon heureux, une fille heureuse, des garçons heureux, des filles heureuses. Certains adjectifs sont invariables ou suivent des règles particulières.'},
  {keys:['determinant possessif','determinants','articles definis','articles indefinis'],a:'Le déterminant accompagne le nom. Les articles définis sont le, la, l’, les ; les indéfinis sont un, une, des. Les possessifs indiquent un lien de possession ou d’appartenance : mon, ma, mes, ton, ta, tes, son, sa, ses, notre, votre, leur.'}
 );
 encyclopedia.push(
  ['géographie','La géographie étudie les territoires, les paysages, les populations et les relations entre les sociétés et leurs environnements.'],
  ['république démocratique du congo','La République démocratique du Congo est un pays d’Afrique centrale. Sa capitale est Kinshasa. Elle est distincte de la République du Congo, dont la capitale est Brazzaville.'],
  ['océan atlantique','L’océan Atlantique sépare notamment les Amériques de l’Europe et de l’Afrique. Il communique avec les océans Arctique, Austral, Indien et Pacifique.'],
  ['équateur','L’équateur est une ligne imaginaire située à égale distance des pôles. Il partage la Terre en hémisphère Nord et hémisphère Sud.'],
  ['cellule','La cellule est l’unité de base structurale et fonctionnelle des êtres vivants. Certaines formes de vie sont constituées d’une seule cellule, d’autres de milliards de cellules spécialisées.'],
  ['bactérie','Une bactérie est un micro-organisme constitué d’une cellule sans noyau délimité. Beaucoup sont inoffensives ou utiles ; certaines peuvent provoquer des infections.'],
  ['virus','Un virus est un agent infectieux qui a besoin d’une cellule hôte pour se multiplier. Les virus ne sont pas des bactéries et les antibiotiques ne les éliminent pas.'],
  ['vaccin','Un vaccin entraîne le système immunitaire à reconnaître un agent infectieux ou une partie de celui-ci. Il réduit le risque de certaines maladies et de leurs formes graves, sans garantir une protection absolue.'],
  ['système immunitaire','Le système immunitaire regroupe des cellules, tissus et organes qui détectent et combattent des agents étrangers ou anormaux. Il comprend des défenses innées et adaptatives.'],
  ['coeur','Le cœur est un muscle qui pompe le sang à travers les vaisseaux. Il assure la circulation qui transporte notamment l’oxygène et les nutriments.'],
  ['poumons','Les poumons sont les organes principaux de la respiration. Ils permettent les échanges gazeux : l’oxygène passe dans le sang et le dioxyde de carbone est éliminé.'],
  ['digestion','La digestion transforme les aliments en molécules que l’organisme peut absorber. Elle implique notamment la bouche, l’estomac, l’intestin, le foie et le pancréas.'],
  ['protéine','Les protéines sont des molécules constituées d’acides aminés. Elles participent à la structure des tissus, aux enzymes, au transport de substances et à de nombreuses fonctions biologiques.'],
  ['glucide','Les glucides sont des nutriments qui comprennent notamment les sucres, l’amidon et les fibres. Ils constituent une source d’énergie importante, mais leurs effets dépendent de leur nature et de l’alimentation globale.'],
  ['lipide','Les lipides regroupent notamment les graisses et les huiles. Ils fournissent de l’énergie, participent aux membranes cellulaires et aident à absorber certaines vitamines.'],
  ['vitamine','Les vitamines sont des micronutriments nécessaires en petites quantités au fonctionnement de l’organisme. Les besoins varient et une supplémentation n’est pas systématiquement nécessaire.'],
  ['pression artérielle','La pression artérielle correspond à la force exercée par le sang sur la paroi des artères. Elle se mesure avec deux valeurs, systolique et diastolique. Une mesure isolée ne suffit pas toujours à établir un diagnostic.'],
  ['écosystème','Un écosystème associe les êtres vivants d’un milieu et les éléments physiques avec lesquels ils interagissent, comme l’eau, le sol, l’air et la lumière.'],
  ['énergie renouvelable','Une énergie renouvelable provient de sources qui se reconstituent naturellement à l’échelle humaine, comme le soleil, le vent, l’eau en mouvement et la géothermie. Leur exploitation a aussi des impacts qu’il faut évaluer.'],
  ['ordinateur','Un ordinateur est une machine programmable qui traite des données selon des instructions. Il comprend notamment un processeur, une mémoire et des dispositifs d’entrée et de sortie.'],
  ['algorithme','Un algorithme est une suite finie et ordonnée d’instructions permettant de résoudre un problème ou d’effectuer une tâche.'],
  ['programmation','La programmation consiste à écrire des instructions dans un langage informatique afin qu’un ordinateur réalise une tâche. Elle comprend aussi les tests, la correction et la maintenance du code.'],
  ['html','HTML est un langage de balisage qui décrit la structure et le contenu d’une page Web. Il n’est pas à lui seul un langage de programmation.'],
  ['css','CSS est un langage de feuilles de style qui contrôle la présentation visuelle des documents Web, comme les couleurs, les espacements et la disposition.'],
  ['javascript','JavaScript est un langage de programmation utilisé notamment pour rendre les pages Web interactives et développer des applications côté serveur.'],
  ['cybersécurité','La cybersécurité vise à protéger les appareils, réseaux, comptes et données contre les accès non autorisés, les attaques et les pertes. Utilise des mots de passe uniques, les mises à jour et la vérification en deux étapes quand elle est disponible.'],
  ['mot de passe','Un bon mot de passe est long, unique et difficile à deviner. Un gestionnaire de mots de passe aide à en créer et conserver. Ne partage jamais un code de validation ou un mot de passe.'],
  ['économie','L’économie étudie la production, la distribution et la consommation des biens et services, ainsi que les choix des ménages, entreprises et institutions.'],
  ['inflation','L’inflation est une hausse générale et durable du niveau des prix. Elle réduit le pouvoir d’achat lorsque les revenus n’augmentent pas au même rythme.'],
  ['budget','Un budget compare les revenus et les dépenses sur une période. Il aide à prévoir les paiements, distinguer les besoins des envies et constituer une épargne si possible.'],
  ['épargne','L’épargne est la part du revenu qui n’est pas dépensée immédiatement. Elle peut servir à faire face aux imprévus ou à financer un projet. Les placements comportent des risques variables.'],
  ['démocratie','La démocratie est un système politique dans lequel le pouvoir repose sur le peuple, directement ou par l’intermédiaire de représentants, avec des règles et des institutions. Ses formes et pratiques varient selon les pays.'],
  ['droits humains','Les droits humains sont des droits et libertés reconnus à toute personne. Ils comprennent notamment la dignité, l’égalité, la liberté et la protection contre les discriminations.'],
  ['communication','La communication consiste à transmettre et interpréter des informations. L’écoute active, la clarté, le respect et les questions de clarification facilitent les échanges.'],
  ['méthode scientifique','La méthode scientifique s’appuie sur l’observation, des questions, des hypothèses testables, des expériences ou analyses, puis une évaluation critique des résultats. Les conclusions évoluent avec les preuves.'],
  ['statistique','La statistique collecte, organise, analyse et interprète des données. Une moyenne résume un ensemble, mais peut masquer des différences ; il faut aussi examiner la dispersion et la qualité des données.'],
  ['probabilité','Une probabilité mesure la possibilité qu’un événement se produise, entre 0 (impossible dans le modèle) et 1 (certain dans le modèle). Une estimation dépend des hypothèses et des données.'],
  ['franc congolais','Le franc congolais est la monnaie de la République démocratique du Congo. Il ne faut pas le confondre avec le franc CFA utilisé en République du Congo.'],
  ['franc cfa','Le franc CFA d’Afrique centrale (XAF) est utilisé notamment en République du Congo. Il est distinct du franc congolais (CDF) utilisé en République démocratique du Congo.']
 );
 const definitions={
  'bienveillance':'Nom féminin. Attitude d’une personne qui cherche sincèrement le bien d’autrui, avec respect et attention.',
  'empathie':'Nom féminin. Capacité à comprendre ou à ressentir, en partie, ce qu’une autre personne éprouve, sans nécessairement vivre la même chose.',
  'résilience':'Nom féminin. Capacité à s’adapter et à se reconstruire après une difficulté ou une épreuve.',
  'persévérance':'Nom féminin. Effort soutenu pour poursuivre un objectif malgré les obstacles.',
  'respect':'Nom masculin. Considération accordée à une personne, à ses droits, à ses choix ou à une règle.',
  'responsabilité':'Nom féminin. Obligation d’assumer les conséquences de ses actes ou d’un rôle.',
  'confiance':'Nom féminin. Sentiment de sécurité ou de fiabilité envers une personne, une chose ou soi-même.',
  'motivation':'Nom féminin. Ensemble des raisons qui donnent envie d’agir ou de poursuivre un objectif.',
  'discipline':'Nom féminin. Capacité à suivre des règles ou des habitudes pour atteindre un objectif.',
  'créativité':'Nom féminin. Capacité à imaginer et produire des idées ou des solutions nouvelles.',
  'innovation':'Nom féminin. Introduction d’une nouveauté ou amélioration utile dans un produit, un service ou une méthode.',
  'développement durable':'Mode de développement qui cherche à répondre aux besoins actuels sans compromettre la capacité des générations futures à répondre aux leurs.',
  'intégrité':'Nom féminin. Qualité d’une personne qui agit avec honnêteté et cohérence avec ses principes.',
  'équité':'Nom féminin. Principe qui consiste à tenir compte des situations de chacun pour rechercher un traitement juste.'
 };
 function extraLocalAnswer(q){
  const calc=q.match(/(?:combien font|calcule|calculer)\s+(-?\d+(?:[.,]\d+)?)\s*(\+|plus|moins|-|\*|x|fois|\/|divise par)\s*(-?\d+(?:[.,]\d+)?)/);
  if(calc){const a=Number(calc[1].replace(',','.')),b=Number(calc[3].replace(',','.')),op=calc[2];let v=op==='+'||op==='plus'?a+b:op==='-'||op==='moins'?a-b:op==='*'||op==='x'||op==='fois'?a*b:b===0?null:a/b;return v===null?'La division par zéro est impossible.':'Résultat : '+Number(v.toFixed(8))+'.';}
  const d=q.match(/^(?:definition de|que signifie|que veut dire|explique le mot)\s+(.+?)\??$/);
  if(d){const key=d[1].trim();if(definitions[key])return '📖 '+key+' : '+definitions[key];}
  const grammarKeys=['cod','coi','accord sujet verbe','accord du participe passe','complement circonstanciel','attribut du sujet','voix passive','conditionnel','subjonctif','discours direct','accord adjectif'];
  if(grammarKeys.some(k=>q.includes(k)))return grammarAnswer(q);
  if(/(?:conjugue|conjugaison de|conjuguer)\s+/.test(q))return grammarAnswer(q);
  return null;
 }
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
  if(!/conjugue|conjugaison|conjuguer/.test(q))for(const g of grammar)if(g.keys.some(k=>q.includes(norm(k))))return g.a;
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
  const extra=extraLocalAnswer(q);if(extra)return {text:extra,src:'local-knowledge',support:true};
  const enc=encyclopediaAnswer(q);if(enc)return {text:enc,src:'local-encyclopedia',support:true};
  if(typeof previous==='function'){const result=await previous(raw);if(result&&result.text)return result;}
  return {text:'Je peux t’aider en français, en grammaire, en conjugaison et avec mes connaissances encyclopédiques hors ligne. Reformule ta question avec un peu plus de précision.',src:'local-learning',support:false};
 };
 window.MonCycleFrench={version:'1.1',offline:true,conjugate,grammar,encyclopediaCount:encyclopedia.length,memory:loadMemory};
 window.MonCycleLearning={version:'1.1',remember,clear:function(){return saveMemory({facts:[],words:[],corrections:[]})},stats:function(){const m=loadMemory();return {facts:m.facts.length,words:m.words.length,corrections:m.corrections.length}},topics:encyclopedia.length,verbs:Object.keys(irregular).length};
})();