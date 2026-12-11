/* Mon Cycle — connaissances approfondies santé menstruelle et dialogue adaptatif.
   Fonctionne sans réseau : réponses éducatives, contexte de cycle facultatif et triage prudent. */
(function(){
 'use strict';
 const bank=[
  ['cycle-definition',['c est quoi le cycle menstruel','explique le cycle menstruel','comment fonctionne le cycle','les etapes du cycle'],"Le cycle menstruel est une suite de changements hormonaux qui prépare le corps à une éventuelle grossesse. Le jour 1 est le premier jour des règles. On distingue généralement la phase menstruelle, la phase folliculaire, l’ovulation puis la phase lutéale. Leur durée varie d’une personne à l’autre et d’un mois à l’autre."],
  ['hormones',['quelles hormones controlent le cycle','role des hormones dans les regles','oestrogene progesterone fsh lh'],"Plusieurs hormones coordonnent le cycle : la FSH aide un follicule ovarien à mûrir, les œstrogènes épaississent la muqueuse de l’utérus, un pic de LH déclenche généralement l’ovulation, puis la progestérone prépare et soutient la muqueuse. Si aucune grossesse ne débute, les taux hormonaux baissent et les règles surviennent."],
  ['phases',['phase folliculaire luteale menstruelle','que se passe t il apres les regles','phase luteale explication'],"La phase menstruelle correspond aux saignements. Pendant la phase folliculaire, un follicule mûrit et les œstrogènes augmentent. L’ovulation libère un ovocyte. Pendant la phase lutéale, la progestérone augmente puis diminue si aucune grossesse ne débute. Les phases ne durent pas exactement le même nombre de jours chez tout le monde."],
  ['cycle-length',['duree normale cycle adulte','cycle de 21 a 35 jours','mon cycle est il normal'],"Chez beaucoup d’adultes, un cycle se situe autour de 21 à 35 jours, mais le rythme personnel compte aussi. Un cycle isolé différent n’indique pas automatiquement une maladie. Note les dates sur plusieurs mois et demande un avis si le changement persiste, devient important ou s’accompagne d’autres symptômes."],
  ['irregular-causes',['pourquoi mon cycle est irregulier','causes des regles irregulieres','qu est ce qui deregle le cycle'],"Un cycle peut être modifié par le stress, un manque de sommeil, une maladie récente, un voyage, une perte ou prise de poids importante, une alimentation insuffisante, un entraînement très intense, l’allaitement, une contraception hormonale ou des changements hormonaux. Des troubles de la thyroïde, un SOPK ou d’autres causes médicales sont aussi possibles. On ne peut pas déterminer la cause avec un seul symptôme."],
  ['late-period',['pourquoi mes regles sont en retard','retard de regles que faire','regles ne viennent pas'],"Un retard peut être lié à une ovulation plus tardive, au stress, à une maladie, à un changement de poids ou d’activité, à une contraception, à l’allaitement ou à une grossesse. Si une grossesse est possible, fais un test en suivant sa notice. Si les règles restent absentes plusieurs cycles, si cela se répète ou si tu as une douleur importante, consulte."],
  ['amenorrhea',['absence de regles depuis plusieurs mois','je n ai plus mes regles','amenorrhee causes'],"L’absence de règles peut avoir plusieurs causes : grossesse, allaitement, stress important, apport alimentaire insuffisant, exercice intense, variation de poids, contraception, SOPK, trouble thyroïdien ou autre déséquilibre hormonal. Si tu n’as pas eu de règles pendant environ trois mois alors que tu en avais auparavant, prends rendez-vous avec un professionnel, plus tôt si tu as des symptômes inquiétants."],
  ['ovulation',['comment se passe ovulation','quand ovule t on','signes de l ovulation'],"L’ovulation est la libération d’un ovocyte par un ovaire. Elle survient souvent environ 12 à 16 jours avant les prochaines règles, mais le jour varie. Une glaire cervicale plus claire et élastique, une légère gêne d’un côté ou une hausse durable de la température basale peuvent donner des indices, sans confirmer à eux seuls l’ovulation."],
  ['fertile-window',['periode fertile combien de jours','quand peut on tomber enceinte','jours fertiles calcul'],"La période fertile comprend approximativement les cinq jours avant l’ovulation et le jour de l’ovulation, car les spermatozoïdes peuvent survivre plusieurs jours. La date d’ovulation peut changer même avec des cycles habituels. Le calendrier d’une application ne permet donc pas d’éviter sûrement une grossesse."],
  ['cervical-mucus',['glaire cervicale transparente','pertes blanches pendant ovulation','glaire filante comme blanc oeuf'],"Une glaire transparente, glissante et étirable peut apparaître à l’approche de l’ovulation sous l’effet des œstrogènes. Les pertes peuvent varier naturellement pendant le cycle. Une odeur forte, des démangeaisons, des brûlures, une douleur ou une couleur inhabituelle justifient un avis médical."],
  ['spotting',['petites pertes de sang hors regles','spotting entre les regles','saignement apres rapport'],"De petites pertes de sang peuvent être liées à l’ovulation, à une contraception hormonale ou à d’autres causes. Un saignement répété entre les règles, après un rapport, pendant une grossesse possible ou après la ménopause doit être évalué par un professionnel. Une douleur forte, un malaise ou un saignement important nécessite une aide urgente."],
  ['cramps-cause',['pourquoi les regles font mal','cause des crampes menstruelles','prostaglandines douleurs regles'],"Pendant les règles, l’utérus se contracte pour évacuer sa muqueuse. Des substances appelées prostaglandines favorisent ces contractions et peuvent provoquer des crampes. Une douleur légère à modérée est fréquente, mais une douleur intense, nouvelle, qui s’aggrave ou empêche les activités ne doit pas être banalisée."],
  ['cramps-relief',['que faire contre les douleurs de regles','soulager crampes menstruelles naturellement','bouillotte regles'],"Tu peux essayer une bouillotte tiède protégée par un tissu, une douche chaude, du repos, une marche douce ou des étirements si cela te soulage. Certains médicaments peuvent aider, mais leur choix dépend notamment d’une grossesse possible, de l’estomac, des reins, de l’asthme et des autres traitements : demande conseil à un pharmacien ou un professionnel. Consulte si la douleur est forte ou inhabituelle."],
  ['endometriosis',['symptomes endometriose','qu est ce que endometriose','douleur pendant rapport regles endometriose'],"L’endométriose est une maladie inflammatoire chronique dans laquelle un tissu semblable à la muqueuse utérine se trouve hors de l’utérus. Elle peut provoquer des règles très douloureuses, des douleurs pelviennes en dehors des règles, des douleurs pendant les rapports ou à la selle, et parfois des difficultés de fertilité. Les symptômes varient et le diagnostic nécessite une évaluation médicale."],
  ['adenomyosis',['adenomyose c est quoi','regles abondantes et douloureuses adenomyose'],"L’adénomyose correspond à la présence de tissu semblable à la muqueuse utérine dans le muscle de l’utérus. Elle peut être associée à des règles abondantes, longues ou douloureuses, mais ces signes ont d’autres causes possibles. Un professionnel peut proposer un examen et une échographie selon la situation."],
  ['pcos',['sopk symptomes causes','syndrome ovaires polykystiques','acne poils cycles irreguliers'],"Le syndrome des ovaires polykystiques (SOPK) est un trouble hormonal et métabolique pouvant associer ovulation irrégulière, acné, pilosité plus importante et parfois résistance à l’insuline. Toutes les personnes n’ont pas les mêmes signes. Une échographie seule ne suffit pas toujours au diagnostic : un professionnel évalue les symptômes et les examens nécessaires."],
  ['thyroid',['thyroide et regles irregulieres','hypothyroidie cycle menstruel','hyperthyroidie regles'],"La thyroïde produit des hormones qui influencent le métabolisme et peuvent aussi agir sur le cycle. Une thyroïde trop lente ou trop active peut contribuer à des règles irrégulières, absentes ou différentes, parfois avec fatigue, variation de poids ou palpitations. Une prise de sang peut être proposée par un professionnel."],
  ['fibroids',['fibrome uterin symptomes','fibromes et regles abondantes'],"Les fibromes sont des tumeurs bénignes du muscle de l’utérus. Ils peuvent ne provoquer aucun symptôme ou être associés à des règles abondantes ou longues, une pression pelvienne ou des envies fréquentes d’uriner. Leur prise en charge dépend de leur taille, de leur emplacement et des symptômes."],
  ['heavy-bleeding',['regles tres abondantes que faire','je remplis une serviette rapidement','menorragie signes'],"Des règles qui traversent régulièrement les protections, imposent de les changer très souvent, durent plus de sept jours ou perturbent la vie quotidienne méritent un bilan. Note la fréquence des changements, la durée, les caillots et les symptômes. Si tu remplis une protection par heure pendant plusieurs heures, surtout avec faiblesse, essoufflement ou vertiges, cherche une aide médicale urgente."],
  ['anemia',['fatigue pendant les regles manque de fer','anemie menstruations symptomes','perte de sang fatigue essoufflement'],"Des pertes de sang importantes peuvent réduire les réserves de fer et provoquer une anémie. La fatigue persistante, la pâleur, les vertiges, les palpitations ou l’essoufflement à l’effort méritent un avis médical et parfois une prise de sang. Ne commence pas un supplément de fer sans conseil adapté."],
  ['pms',['syndrome premenstruel symptomes','pourquoi je suis irritable avant les regles','seins douloureux avant regles'],"Le syndrome prémenstruel peut associer ballonnements, seins sensibles, maux de tête, fatigue, fringales, irritabilité ou tristesse dans les jours ou les deux semaines avant les règles. Les symptômes diminuent généralement au début des règles. Un journal sur deux ou trois cycles aide à repérer le lien temporel."],
  ['pmdd',['trouble dysphorique premenstruel','depression tres forte avant les regles','idees noires avant menstruations'],"Le trouble dysphorique prémenstruel est une forme sévère de symptômes prémenstruels pouvant entraîner une détresse émotionnelle importante et gêner fortement la vie quotidienne. Ce n’est pas un manque de volonté. Un professionnel peut aider à l’identifier et à proposer une prise en charge. Si tu risques de te faire du mal ou ne te sens pas en sécurité, contacte immédiatement une personne de confiance et les urgences locales."],
  ['mood-cycle',['humeur change selon cycle hormones','pourquoi je pleure avant mes regles','anxiete pendant cycle'],"Les variations hormonales peuvent influencer l’humeur chez certaines personnes, mais le stress, le sommeil, la santé et les événements de vie comptent aussi. Le cycle n’explique pas automatiquement toute émotion. Noter l’humeur, le sommeil et les événements sur plusieurs cycles peut aider à comprendre les tendances."],
  ['vaginal-discharge',['pertes vaginales normales couleur odeur','pertes blanches jaunes vertes','demangeaisons pertes vaginales'],"Les pertes vaginales sont souvent normales : leur quantité et leur texture varient au cours du cycle. Des pertes avec odeur forte, démangeaisons, brûlures, douleur pelvienne, fièvre ou couleur inhabituelle peuvent évoquer une infection ou une autre cause et nécessitent un avis médical. Évite les douches vaginales et les produits parfumés."],
  ['vaginal-hygiene',['comment laver vagin vulve','hygiene intime regles','douche vaginale'],"Lave doucement la vulve, c’est-à-dire la partie externe, avec de l’eau et éventuellement un produit doux non parfumé. Le vagin se nettoie naturellement : ne fais pas de douche vaginale et n’introduis pas de savon ou de parfum. Change régulièrement les protections et lave-toi les mains avant et après leur manipulation."],
  ['infection',['infection vaginale signes ist','brulure en urinant pertes odeur','ist sans symptomes'],"Une infection vaginale ou sexuellement transmissible peut provoquer des pertes inhabituelles, une odeur, des démangeaisons, des brûlures, des douleurs en urinant ou parfois aucun symptôme. Seul un examen ou un test adapté peut identifier la cause. Évite de prendre un antibiotique ou un ovule au hasard et demande conseil à un professionnel."],
  ['pregnancy-test',['quand faire test grossesse retard regles','test grossesse apres rapport','test urinaire fiable'],"Suis la notice du test. La plupart des tests urinaires peuvent être faits à partir du premier jour de retard des règles. Si tu ne sais pas quand elles étaient attendues, fais le test au moins 21 jours après le rapport non protégé. Si le résultat est négatif mais que les règles ne viennent pas, répète-le quelques jours plus tard ou demande conseil."],
  ['pregnancy-risk',['peut on tomber enceinte pendant les regles','rapport non protege risque grossesse','enceinte hors periode fertile'],"Une grossesse est possible après un rapport vaginal non protégé, même si le rapport a eu lieu pendant les règles ou à une date supposée peu fertile : l’ovulation peut varier et les spermatozoïdes survivent plusieurs jours. Si le rapport est récent et qu’une grossesse n’est pas souhaitée, demande rapidement conseil sur la contraception d’urgence."],
  ['emergency-contraception',['contraception urgence rapport non protege','pilule du lendemain delai','preservatif craque'],"Après un rapport non protégé ou un préservatif déchiré, une contraception d’urgence peut réduire le risque de grossesse. Les options et délais dépendent de la méthode et de la situation : contacte une pharmacie ou un professionnel de santé le plus vite possible. Un test de grossesse au moment approprié reste nécessaire."],
  ['contraception',['quelle contraception choisir pilule implant sterilet','methode contraceptive hormones','contraception et cycle'],"Les méthodes comprennent notamment préservatifs, pilule, implant, injection et dispositif intra-utérin (DIU), hormonal ou au cuivre. Elles diffèrent par leur efficacité, leurs effets sur les règles, leurs contre-indications et leur protection contre les IST. Le préservatif aide à réduire le risque d’IST. Un professionnel peut aider à choisir selon tes besoins."],
  ['missed-pill',['oubli pilule que faire','j ai oublie ma contraception','pilule en retard'],"La conduite à tenir dépend du type de pilule, du nombre d’heures de retard et du moment de la plaquette. Consulte la notice exacte de ta pilule et contacte rapidement un pharmacien ou un professionnel. N’applique pas une règle générale à toutes les pilules."],
  ['puberty',['premieres regles quel age','regles adolescentes irregulieres','puberte menstruation'],"Les premières règles arrivent souvent au début de l’adolescence, mais l’âge varie. Pendant les premières années, les cycles peuvent être irréguliers car le système hormonal mûrit. Une absence de premières règles vers 15 ans, ou des douleurs ou saignements très importants, justifie un avis médical."],
  ['menopause',['perimenopause symptomes regles irregulieres','menopause age signes','bouffees chaleur regles'],"La périménopause est la période de transition avant la ménopause. Les cycles peuvent devenir irréguliers et s’accompagner de bouffées de chaleur, sueurs nocturnes, sommeil perturbé ou sécheresse vaginale. La ménopause est confirmée après douze mois consécutifs sans règles, en l’absence d’une autre cause. Tout saignement après cette période doit être examiné."],
  ['postpartum',['retour de couches apres accouchement','regles allaitement absence','cycle apres grossesse'],"Après un accouchement, le retour des règles varie beaucoup. L’allaitement peut retarder le retour des règles, mais n’empêche pas toujours une ovulation ni une grossesse. Demande conseil sur une contraception compatible avec l’allaitement et consulte en cas de fièvre, douleur importante ou saignement anormal."],
  ['exercise',['sport pendant les regles exercices','faire du sport avec crampes','entrainement cycle menstruel'],"Tu peux faire du sport pendant les règles si tu te sens bien. Marche, mobilité, yoga ou entraînement habituel peuvent convenir. Réduis l’intensité si tu es fatiguée ou douloureuse et arrête en cas de vertige, malaise ou douleur inhabituelle. Il n’existe pas une séance obligatoire pour chaque phase du cycle."],
  ['nutrition',['alimentation pendant les regles quoi manger','fer aliments menstruations','crampes alimentation'],"Une alimentation variée aide la santé générale : légumes, fruits, légumineuses, céréales complètes, protéines et sources de fer. Associer des aliments riches en fer végétal à une source de vitamine C peut améliorer son absorption. Aucun aliment ne fait disparaître à lui seul les règles ou une maladie."],
  ['sleep-stress',['stress sommeil cycle retarder regles','manque sommeil menstruations','voyage maladie cycle'],"Un stress durable, un sommeil perturbé, un voyage, une maladie ou un changement de rythme peuvent influencer les signaux hormonaux qui coordonnent l’ovulation. Cela peut décaler les règles. Essaie de retrouver progressivement des horaires de sommeil et des repas réguliers, sans te culpabiliser. Si le changement persiste, demande un avis."],
  ['cycle-app-limit',['application predit ovulation fiabilite','mon cycle peut il prevenir grossesse','prediction regles exacte'],"Mon Cycle estime les dates à partir des informations enregistrées. Plus les données sont nombreuses et régulières, plus l’estimation peut être utile, mais elle reste une prévision. L’application ne mesure pas directement les hormones, ne confirme pas l’ovulation et ne remplace ni un test de grossesse ni une contraception."],
  ['urgent-pain',['douleur pelvienne brutale intense malaise','douleur un seul cote etourdissement','forte douleur enceinte saignement'],"Une douleur pelvienne brutale ou très intense, surtout d’un seul côté, ou associée à un malaise, un évanouissement, une fièvre importante, des vomissements persistants ou une grossesse possible avec saignement, nécessite une évaluation médicale urgente. N’attends pas une réponse de l’application : contacte les urgences locales ou rends-toi dans un service de soins."],
  ['urgent-bleeding',['saignement tres abondant vertiges urgence','serviette pleine chaque heure','perte de sang malaise'],"Si tu remplis une protection par heure pendant plusieurs heures, ou si le saignement s’accompagne de vertiges, faiblesse importante, essoufflement ou évanouissement, cherche une aide médicale urgente. Si tu te sens stable mais que les règles sont régulièrement très abondantes ou longues, prends rendez-vous pour un bilan."],
  ['health-appointment',['que dire au gynecologue pour mes regles','preparer consultation cycle menstruel','quelles informations noter medecin'],"Pour préparer une consultation, note les dates de début et de fin des règles, la durée des cycles, l’abondance des saignements, les douleurs et leur intensité, les pertes, les médicaments ou contraceptifs utilisés et les changements récents. Tu peux aussi noter l’impact sur le sommeil, l’école, le travail ou les activités. Tu n’as pas besoin de tout savoir avant de consulter."],
  ['privacy-health',['mes donnees sante assistant local confidentialite','qui voit mon journal cycle'],"Tu peux choisir les informations que tu partages dans la conversation. Pour une question générale, je n’ai pas besoin de ton nom, de ton adresse ni de détails intimes. Les réponses éducatives ne remplacent pas un professionnel et tes symptômes ne permettent pas à eux seuls de poser un diagnostic."]
 ];
 const normText=v=>{try{return (typeof norm==='function'?norm(v):String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim())}catch(e){return String(v||'').toLowerCase()}};
 const entries=bank.map(([id,qs,answer])=>({id:'health-deep-'+id,questions:qs,answer,source:'Base éducative santé menstruelle Mon Cycle — synthèse OMS, NHS et NICHD'}));
 try{if(Array.isArray(window.GENERAL_KNOWLEDGE)){const ids=new Set(GENERAL_KNOWLEDGE.map(x=>x&&x.id));entries.forEach(e=>{if(!ids.has(e.id))GENERAL_KNOWLEDGE.push(e)});}}catch(e){}
 function profileHint(t){
  try{
   if(typeof assistantContext!=='function')return '';
   const c=assistantContext();
   if(/retard|irregulier|cycle|prochaine regle/.test(t)&&c&&c.averageCycle&&c.recordedCycles>=2){
    return `\n\nRepère issu du suivi enregistré : la moyenne calculée est d’environ ${c.averageCycle} jours sur ${c.recordedCycles} intervalle(s) exploitable(s). C’est une estimation fondée sur les entrées de l’application, pas une norme médicale ni une certitude.`;
   }
  }catch(e){}
  return '';
 }
 function directAnswer(raw){
  const t=normText(raw);if(!t)return null;
  if(/^(bonjour|salut|coucou|bonsoir|hello|hey)$/.test(t))return 'Bonjour 🌸 Je suis là pour discuter avec toi, répondre à tes questions sur le cycle et la santé féminine, ou t’aider à comprendre ce que tu ressens. Tu peux me parler librement, avec tes propres mots.';
  if(/^(merci|merci beaucoup)$/.test(t))return 'Avec plaisir 💗 Tu peux continuer, je t’écoute.';
  if(/^(explique|developpe|continue|vas y|dis m en plus)$/.test(t))return 'Bien sûr. Je peux approfondir. Dis-moi simplement quelle partie tu veux mieux comprendre, ou reprends le dernier point qui t’intéresse.';
  if(/(douleur.*brutale|douleur.*insupportable|evanoui|perte de connaissance|saignement.*abondant.*vertige|enceinte.*douleur.*saignement)/.test(t))return bank.find(x=>x[0]==='urgent-pain')[2];
  if(/(remplis.*(serviette|tampon|protection).*(heure|rapid)|saigne.*beaucoup.*vertige|hemorrag)/.test(t))return bank.find(x=>x[0]==='urgent-bleeding')[2];
  return null;
 }

 // Exemples de formulations naturelles, familières et indirectes pour mieux comprendre les demandes.
 const examples={
 'cycle-definition':['explique moi comment marchent les regles','c est quoi exactement un cycle','pourquoi le corps fait les regles'],
 'hormones':['les hormones font quoi pendant le mois','quelle hormone provoque les regles','est ce que les hormones jouent sur mon corps'],
 'phases':['que se passe t il apres mes regles','quelles sont les etapes du cycle','que devient le corps avant les prochaines regles'],
 'cycle-length':['combien de jours doit durer mon cycle','mes regles reviennent tous les 24 jours est ce normal','mon cycle a change de duree'],
 'irregular-causes':['pourquoi mes dates changent chaque mois','un mois tot un mois tard','qu est ce qui perturbe mes menstruations'],
 'late-period':['mes regles auraient deja du arriver','je devais etre reglee mais rien','pourquoi je suis en retard de quelques jours'],
 'amenorrhea':['cela fait longtemps que je ne suis plus reglee','plusieurs mois sans menstruations','mes regles ont completement disparu'],
 'ovulation':['comment savoir si mon ovule est sorti','comment reconnaitre le moment ou j ovule','est ce que je peux sentir mon ovulation'],
 'fertile-window':['quels jours le risque de grossesse est eleve','a quel moment suis je fertile','peut on tomber enceinte juste avant les regles'],
 'cervical-mucus':['j ai des pertes comme du blanc d oeuf','mes pertes sont gluantes et transparentes','pourquoi mes pertes changent de texture'],
 'spotting':['quelques gouttes de sang entre deux cycles','je saigne alors que je ne suis pas reglee','pourquoi je vois du sang apres un rapport'],
 'cramps-cause':['pourquoi mon ventre se contracte quand je suis reglee','mal au bas ventre pendant mes menstruations','d ou viennent les spasmes du ventre'],
 'cramps-relief':['comment calmer le mal de ventre des regles','que puis je faire pour avoir moins mal','une astuce pour les crampes menstruelles'],
 'endometriosis':['mes regles sont si douloureuses que je ne peux rien faire','mal pendant les rapports','j ai mal au bassin meme hors des regles'],
 'adenomyosis':['on m a parle d adenomyose c est quoi','mes regles sont longues et tres douloureuses'],
 'pcos':['cycles espaces et beaucoup de boutons','pourquoi j ai des poils et mes regles sont irregulieres','comment savoir si jai le sopk'],
 'thyroid':['un probleme de thyroide peut il decaler mes regles','fatigue et cycle irregulier est ce lie'],
 'fibroids':['est ce qu un fibrome peut faire saigner beaucoup','on a trouve un fibrome dans mon uterus'],
 'heavy-bleeding':['je change de serviette tout le temps','mes protections debordent rapidement','je perds beaucoup trop de sang'],
 'anemia':['je suis tres fatiguee apres mes regles','perdre du sang peut donner des vertiges','comment savoir si jai une anemie'],
 'pms':['je deviens irritable avant mes regles','mes seins gonflent avant les menstruations','je suis fatiguee quelques jours avant'],
 'pmdd':['avant mes regles je me sens vraiment au plus mal','mes emotions deviennent ingerables avant les menstruations'],
 'mood-cycle':['pourquoi mon humeur change selon le mois','je pleure facilement avant mes regles','le cycle peut il jouer sur mes emotions'],
 'vaginal-discharge':['mes pertes sentent mauvais','mes pertes ont une couleur inhabituelle','mes pertes me grattent'],
 'vaginal-hygiene':['faut il laver l interieur du vagin','comment faire sa toilette intime','quel produit utiliser pour la partie intime'],
 'infection':['ca me brule quand je fais pipi et j ai des pertes','comment savoir si jai une infection intime','peut on avoir une ist sans symptome'],
 'pregnancy-test':['au bout de combien de temps le test detecte une grossesse','mon test est negatif mais je suis en retard','quand faire un test apres un rapport'],
 'pregnancy-risk':['peut on tomber enceinte pendant les regles','le rapport etait sans protection dois je m inquieter','est ce possible de tomber enceinte hors periode fertile'],
 'emergency-contraception':['le preservatif a craque hier que faire','j ai eu un rapport non protege hier','comment eviter une grossesse apres un rapport'],
 'contraception':['quelle methode pour ne pas tomber enceinte','est ce que le sterilet change les regles','quelle contraception protege aussi des infections'],
 'missed-pill':['j ai pris ma pilule en retard','j ai oublie un comprime hier','suis je protegee apres un oubli de pilule'],
 'puberty':['a quel age arrivent les premieres menstruations','je viens d avoir mes premieres regles','pourquoi mes cycles sont irreguliers depuis mes premieres regles'],
 'menopause':['mes regles deviennent irregulieres avec l age','pourquoi jai des bouffees de chaleur','comment savoir si je commence la menopause'],
 'postpartum':['quand les regles reviennent apres bebe','j allaite et je ne suis pas reglee','peut on ovuler avant le retour des regles'],
 'exercise':['est ce mauvais de faire du sport quand on est reglee','quel exercice faire avec des crampes'],
 'nutrition':['que manger quand on perd beaucoup de sang','quels aliments apportent du fer'],
 'sleep-stress':['j ai eu beaucoup de stress et mes regles sont en retard','le manque de sommeil peut il perturber le cycle'],
 'cycle-app-limit':['est ce que l application sait exactement quand j ovule','puis je me fier aux dates fertiles affichees'],
 'urgent-pain':['douleur tres forte d un cote du bas ventre','je vais tomber dans les pommes et jai mal au ventre','douleur soudaine et grossesse possible'],
 'urgent-bleeding':['je remplis une serviette en moins d une heure','je saigne beaucoup et jai la tete qui tourne'],
 'health-appointment':['que dire au gynecologue','comment expliquer mes douleurs au medecin','que noter avant une consultation'],
 'privacy-health':['est ce que je dois donner mon nom pour poser une question','puis je parler sans donner mes informations personnelles']
 };

 // Enrichissement lexical : synonymes, expressions courantes et français conversationnel.
 const vocabulary={
  'cycle-definition':['menstruations','menstruation','règles','retour de règles','période menstruelle','cycle des règles','calendrier menstruel'],
  'hormones':['bouleversement hormonal','variation hormonale','œstrogènes','progestérone','hormones ovariennes'],
  'phases':['début du cycle','fin du cycle','après les menstruations','avant les prochaines règles'],
  'cycle-length':['cycle long','cycle court','rythme menstruel','intervalle entre les règles'],
  'irregular-causes':['dérèglement hormonal','cycle décalé','dates imprévisibles','règles qui ne sont pas régulières'],
  'late-period':['retard menstruel','règles en retard','menstruations tardives','date dépassée'],
  'ovulation':['libération de l ovocyte','période ovulatoire','pic ovulatoire'],
  'fertile-window':['fenêtre de fertilité','période de fécondité','jours à risque de grossesse'],
  'cervical-mucus':['sécrétions cervicales','pertes filantes','pertes glissantes'],
  'spotting':['métrorragies','saignements intermenstruels','traces rosées','traces brunâtres'],
  'cramps-cause':['spasmes utérins','contractions de l utérus','douleurs menstruelles','dysménorrhée'],
  'cramps-relief':['apaiser les crampes','atténuer les douleurs','calmer les spasmes'],
  'endometriosis':['endométriose','douleurs pelviennes chroniques'],
  'adenomyosis':['adénomyose','douleurs utérines'],
  'pcos':['syndrome des ovaires polykystiques','ovaires polykystiques','trouble ovulatoire'],
  'thyroid':['glande thyroïde','dérèglement thyroïdien'],
  'fibroids':['fibrome utérin','myome','tumeur bénigne de l utérus'],
  'heavy-bleeding':['règles hémorragiques','flux menstruel abondant','pertes sanguines importantes','ménorragies'],
  'anemia':['carence en fer','déficit en fer','anémie ferriprive'],
  'pms':['syndrome prémenstruel','symptômes avant les règles','tension prémenstruelle'],
  'pmdd':['trouble dysphorique prémenstruel','syndrome prémenstruel sévère'],
  'vaginal-discharge':['sécrétions vaginales','leucorrhées','pertes intimes'],
  'vaginal-hygiene':['hygiène de la vulve','toilette intime externe'],
  'infection':['mycose vaginale','vaginose','infection sexuellement transmissible','IST'],
  'pregnancy-test':['dépistage de grossesse','test urinaire','bêta hcg'],
  'pregnancy-risk':['rapport à risque','rapport sans protection','risque de conception'],
  'emergency-contraception':['contraception post-coïtale','pilule du lendemain','urgence contraceptive'],
  'contraception':['prévention d une grossesse','méthode contraceptive','protection contraceptive'],
  'puberty':['adolescence','premières menstruations','ménarche'],
  'menopause':['transition ménopausique','périménopause','arrêt définitif des règles'],
  'postpartum':['post-partum','retour de couches','allaitement maternel'],
  'exercise':['activité physique','entraînement','effort sportif'],
  'nutrition':['apports nutritionnels','alimentation équilibrée','apport en fer'],
  'sleep-stress':['charge mentale','tension nerveuse','rythme de sommeil'],
  'health-appointment':['consultation gynécologique','sage-femme','professionnel de santé']
 };
 const conversationalExamples={
  'late-period':['ça tarde à venir','je les attends toujours','mon calendrier est dépassé'],
  'cramps-cause':['j ai des tiraillements dans le bas ventre','ça me lance dans le ventre','j ai des spasmes'],
  'heavy-bleeding':['mon flux est vraiment très fort','je dois me changer sans arrêt','j ai beaucoup de caillots'],
  'vaginal-discharge':['j ai des sécrétions inhabituelles','ça sent différent au niveau intime','mes pertes ont changé'],
  'mood-cycle':['je ne me reconnais pas avant mes règles','je suis à fleur de peau','je me sens plus sensible'],
  'pregnancy-risk':['j ai peur d être enceinte','il y a eu un accident avec le préservatif','on n était pas protégés'],
  'ovulation':['je voudrais repérer ma période d ovulation','comment reconnaître ma fenêtre fertile'],
  'health-appointment':['comment raconter tout ça à la sage-femme','je ne sais pas quoi expliquer au médecin']
 };
 for(const [id,phrases] of Object.entries(conversationalExamples)){if(examples[id])examples[id].push(...phrases);}
 function exampleMatch(t){
  const words=s=>normText(s).split(' ').filter(w=>w.length>2);
  const input=words(t); if(input.length<2)return null;
  let best=null,bestScore=0;
  for(const [id,phrases] of Object.entries(examples))for(const phrase of phrases){
   const p=words(phrase),hits=p.filter(w=>input.includes(w)).length;
   const score=hits/Math.max(2,Math.min(input.length,p.length));
   if(hits>=2&&score>bestScore){bestScore=score;best=id;}
  }
  return bestScore>=0.48?best:null;
 }
 function lookup(raw){
  const t=normText(raw);if(!t)return null;
  try{
   if(typeof retrieveKnowledge==='function'){
    const found=retrieveKnowledge(t,5)||[];
    const best=found.find(x=>x&&x.id&&String(x.id).startsWith('health-deep-'));
    if(best&&best.answer)return best.answer+profileHint(t);
   }
  }catch(e){}
  const exampleId=exampleMatch(t);\n  if(exampleId){const matched=bank.find(x=>x[0]===exampleId);if(matched)return matched[2]+profileHint(t)}\n  // Repli lexical explicite : couvre aussi les formulations courtes et les fautes courantes.
  const rules=[
   [/sopk|polykyst|ovaires polykyst/, 'pcos'],[/endometriose/, 'endometriosis'],[/adenomyose/, 'adenomyosis'],[/fibrome/, 'fibroids'],[/thyroide/, 'thyroid'],[/menopause|perimenopause|bouffee de chaleur/, 'menopause'],[/premiere regle|premieres regles|adolescente|puberte/, 'puberty'],[/ovulation|ovule|glaire cervicale|glaire transparente/, 'ovulation'],[/periode fertile|jours fertiles|tomber enceinte/, 'fertile-window'],[/retard.*regle|regle.*retard/, 'late-period'],[/irregulier|irreguliere|cycle decale|cycle deregle/, 'irregular-causes'],[/douleur.*regle|crampe/, 'cramps-cause'],[/perte.*blanche|perte vaginale|demangeaison|brulure vaginale/, 'vaginal-discharge'],[/test.*grossesse|grossesse.*test/, 'pregnancy-test'],[/contraception|pilule|sterilet|implant/, 'contraception'],[/sport.*regle|regle.*sport|exercice.*cycle/, 'exercise'],[/stress.*cycle|sommeil.*regle/, 'sleep-stress']
  ];
  for(const [re,id] of rules){if(re.test(t)){const e=bank.find(x=>x[0]===id);if(e)return e[2]+profileHint(t)}}
  return null;
 }
 const previous=window.askAssistant;
 window.askAssistant=async function(q){
  const raw=String(q||'').trim();
  const urgent=directAnswer(raw);if(urgent)return {text:urgent,src:'local-health',support:true};
  const answer=lookup(raw);if(answer)return {text:answer,src:'local-health',support:false};
  if(typeof previous==='function'){
   const result=await previous(raw);
   if(result&&result.text)return result;
  }
  return {text:'Je veux bien t’aider. Peux-tu me décrire ce que tu veux comprendre, depuis quand cela se produit et ce que tu ressens ? Tu peux rester générale et ne partager que ce qui te met à l’aise. Je ne poserai pas de diagnostic, mais je peux t’expliquer les causes possibles et les prochaines étapes.',src:'local-health',support:false};
 };
 window.MonCycleHealthKnowledge={version:'3.2',topics:bank.length,vocabularyGroups:Object.keys(vocabulary).length,offline:true,examplePhrases:Object.values(examples).reduce((n,a)=>n+a.length,0),offline:true,domains:['cycle','hormones','ovulation','fertilite','douleurs','SOPK','endometriose','saignements','sante vaginale','contraception','grossesse','menopause','bien-etre'],sourceBasis:['OMS','NHS','NICHD']};
})();
