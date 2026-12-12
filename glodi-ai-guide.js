/* Glodi AI — avatar-guide interactif et références du développeur. */
(function(){
'use strict';
const DEV={name:'Glodi Epeni',company:'Francis Glodi Company',role:'Créateur et développeur de Mon Cycle AI',project:'Mon Cycle AI',github:'https://github.com/glodiepeni-afk/Mon-cycle-ai',githubAccount:'https://github.com/glodiepeni-afk',app:'https://mon-cycle-v11.glodiepeni.workers.dev/',location:'33 Rue Saint Martin, Nkombo, Brazzaville, Congo'};
window.GlodiAIDeveloper=Object.freeze(Object.assign({},DEV));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\s.-]/g,' ').replace(/\s+/g,' ').trim();
const previousAsk=window.askAssistant;
if(typeof previousAsk==='function')window.askAssistant=async function(q){
const t=norm(q);
if(/^(qui es tu|qui est tu|tu es qui|c est qui|comment tu t appelles|quel est ton nom|presente toi|parle moi de toi)$/.test(t)||/^(toi tu es qui|au fait qui es tu)$/.test(t))
return {text:'Je suis Glodi AI, ton assistante intelligente intégrée à Mon Cycle AI. 🌸\n\nJe peux t’aider à comprendre ton cycle, utiliser les différentes rubriques de l’application, expliquer des mots, corriger le français, conjuguer des verbes, faire des calculs et répondre à de nombreuses questions grâce à mes connaissances intégrées. Je peux aussi retenir certaines préférences sur cet appareil lorsque la mémoire locale est disponible.\n\nJe suis conçue pour fonctionner même sans Internet avec mes modules hors ligne ; certaines réponses plus avancées peuvent toutefois nécessiter une connexion.\n\nMon rôle est de t’accompagner avec des réponses simples, utiles et respectueuses.',src:'local',support:false};
if(/qui (a cree|a developpe|est le developpeur)|createur de (mon cycle|glodi ai)|qui est glodi epeni|references du developpeur|informations sur le developpeur/.test(t))
return {text:'Glodi AI est intégré au projet Mon Cycle AI, créé et développé par Glodi Epeni au sein de Francis Glodi Company.\n\nRéférences du projet :\n• GitHub : '+DEV.github+'\n• Compte développeur : '+DEV.githubAccount+'\n• Application : '+DEV.app+'\n• Organisation : '+DEV.company+'\n• Adresse publiée dans l’application : '+DEV.location,src:'developer-profile',support:true};
return previousAsk(q);
};
const nativeFetch=window.fetch;
if(typeof nativeFetch==='function'&&!window.__glodiDeveloperContext){
window.__glodiDeveloperContext=true;
window.fetch=function(resource,init){
try{if(init&&typeof init.body==='string'){
const payload=JSON.parse(init.body);
if(payload&&typeof payload.question==='string'){
const guide=Object.assign({},payload.assistantGuidance||{});
guide.identity='Tu es Glodi AI, l’assistante intelligente intégrée à Mon Cycle AI. Adresse-toi à la personne par son prénom enregistré lorsqu’il est disponible.';
guide.developerKnowledge='Références du projet, à utiliser uniquement si la question porte sur le développeur ou le projet :\nDéveloppeur : '+DEV.name+'\nOrganisation : '+DEV.company+'\nRôle : '+DEV.role+'\nProjet : '+DEV.project+'\nDépôt : '+DEV.github+'\nCompte : '+DEV.githubAccount+'\nApplication : '+DEV.app+'\nAdresse publiée : '+DEV.location+'\nNe prétends pas que ces références ont été vérifiées en temps réel et ne les mentionne pas spontanément hors sujet.';
payload.assistantGuidance=guide;payload.developerProfile=DEV;
init=Object.assign({},init,{body:JSON.stringify(payload)});
}
}}catch(e){}
return nativeFetch.call(this,resource,init);
};
}
const css=[
"#glodiGuideLauncher{position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:40;width:60px;height:60px;border:0;border-radius:22px;background:linear-gradient(145deg,#493b72,#a94e83 65%,#e09ab9);color:white;box-shadow:0 12px 30px #4b2b553d;display:grid;place-items:center;cursor:pointer}",
"#glodiGuideLauncher .glodi-orb{width:42px;height:42px;border:1px solid #ffffff8a;border-radius:16px;background:#ffffff20;display:grid;place-items:center;font-size:25px}",
"#glodiGuideLauncher:after{content:'Aide';position:absolute;right:0;bottom:-17px;font-size:10px;font-weight:800;color:#78516b;background:#fff;padding:2px 7px;border-radius:99px}",
"#glodiGuideBackdrop{position:fixed;inset:0;z-index:45;background:#21172b70;backdrop-filter:blur(5px);display:none;align-items:flex-end;justify-content:center;padding:14px}",
"#glodiGuideBackdrop.open{display:flex}#glodiGuidePanel{width:min(100%,560px);max-height:min(82vh,760px);overflow:auto;background:#fff;border:1px solid #f0dce6;border-radius:26px;padding:18px;box-shadow:0 24px 70px #21172b55;color:#342735}",
".glodi-guide-top{display:flex;align-items:center;gap:12px;margin-bottom:12px}.glodi-guide-face{width:52px;height:52px;border-radius:18px;background:linear-gradient(145deg,#493b72,#bd5e91);display:grid;place-items:center;color:#fff;font-size:27px;flex:none}",
".glodi-guide-title{font-size:18px;font-weight:850}.glodi-guide-sub{font-size:12px;color:#806f7b;margin-top:3px}.glodi-guide-close{margin-left:auto;width:40px;height:40px;border:1px solid #f0dce6;border-radius:13px;background:#fff;color:#78516b;font-size:20px}",
".glodi-guide-intro{padding:13px;border-radius:17px;background:linear-gradient(120deg,#fff1f6,#f3efff);font-size:13px;line-height:1.5;margin:12px 0}",
".glodi-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.glodi-guide-option{border:1px solid #f0dce6;border-radius:17px;padding:12px;background:#fff;text-align:left;color:#342735;min-height:100px}",
".glodi-guide-option strong{display:block;font-size:13px;margin-bottom:5px}.glodi-guide-option span{display:block;font-size:11px;color:#806f7b;line-height:1.4}",
".glodi-guide-actions{display:flex;gap:8px;margin-top:12px}.glodi-guide-action{flex:1;border:0;border-radius:14px;padding:12px;background:#a94e83;color:white;font-weight:800;font-size:12px;min-height:46px}.glodi-guide-action.secondary{background:#f7eef4;color:#93446f}",
".glodi-guide-refs{margin-top:14px;padding-top:12px;border-top:1px solid #f0dce6;font-size:11px;line-height:1.65;color:#806f7b}.glodi-guide-refs a{color:#9b4777;overflow-wrap:anywhere}",
"@media(min-width:700px){#glodiGuideBackdrop{align-items:center}#glodiGuidePanel{max-height:85vh}}@media(prefers-reduced-motion:reduce){#glodiGuidePanel{animation:none}}"
].join("");
const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
const launcher=document.createElement('button');launcher.id='glodiGuideLauncher';launcher.type='button';launcher.setAttribute('aria-label','Ouvrir le guide de Glodi AI');launcher.title='Glodi AI — aide et explications';launcher.innerHTML='<span class="glodi-orb">✦</span>';
const backdrop=document.createElement('div');backdrop.id='glodiGuideBackdrop';backdrop.setAttribute('aria-hidden','true');
backdrop.innerHTML='<section id="glodiGuidePanel" role="dialog" aria-modal="true" aria-labelledby="glodiGuideTitle">'+
'<div class="glodi-guide-top"><div class="glodi-guide-face">✦</div><div><div class="glodi-guide-title" id="glodiGuideTitle">Bonjour, je suis Glodi AI</div><div class="glodi-guide-sub">Ton guide personnel dans Mon Cycle</div></div><button class="glodi-guide-close" type="button" aria-label="Fermer">×</button></div>'+
'<div class="glodi-guide-intro">Je peux t’expliquer les rubriques, t’indiquer où trouver une option et t’accompagner étape par étape. Choisis une rubrique ci-dessous.</div>'+
'<div class="glodi-guide-grid">'+
'<button class="glodi-guide-option" data-go="home"><strong>🏠 Accueil</strong><span>Résumé du cycle, prochaines dates et aperçu de ton espace.</span></button>'+
'<button class="glodi-guide-option" data-go="calendar"><strong>🗓️ Calendrier</strong><span>Consulter les jours du cycle et les estimations.</span></button>'+
'<button class="glodi-guide-option" data-go="log"><strong>📝 Journal</strong><span>Enregistrer les règles, symptômes et observations.</span></button>'+
'<button class="glodi-guide-option" data-go="insights"><strong>📊 Statistiques</strong><span>Voir les tendances et les données de suivi.</span></button>'+
'<button class="glodi-guide-option" data-go="private-hub"><strong>🔐 Espace privé</strong><span>Ouvrir le journal intime et les éléments protégés.</span></button>'+
'<button class="glodi-guide-option" data-go="profile"><strong>👤 Profil et réglages</strong><span>Gérer ton compte et les préférences de l’application.</span></button>'+
'<button class="glodi-guide-option" data-go="assistant"><strong>✧ Glodi AI</strong><span>Poser une question, discuter ou demander une explication.</span></button>'+
'<button class="glodi-guide-option" data-help="chat"><strong>⚙️ Options du chat</strong><span>IA légère, historique des discussions et effacement du chat.</span></button>'+
'</div><div class="glodi-guide-actions"><button class="glodi-guide-action" data-go="assistant">Parler à Glodi AI</button><button class="glodi-guide-action secondary" data-go="profile">Voir mon profil</button></div>'+
'<div class="glodi-guide-refs"><b>Développeur et références du projet</b><br>Créateur : '+DEV.name+' · '+DEV.company+'<br><a href="'+DEV.github+'" target="_blank" rel="noopener noreferrer">Dépôt GitHub</a> · <a href="'+DEV.githubAccount+'" target="_blank" rel="noopener noreferrer">Compte développeur</a> · <a href="'+DEV.app+'" target="_blank" rel="noopener noreferrer">Application</a></div></section>';
document.body.appendChild(launcher);document.body.appendChild(backdrop);
const close=()=>{backdrop.classList.remove('open');backdrop.setAttribute('aria-hidden','true');launcher.focus()};
const open=()=>{backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');const b=backdrop.querySelector('.glodi-guide-close');if(b)b.focus()};
launcher.addEventListener('click',open);
backdrop.addEventListener('click',e=>{if(e.target===backdrop||e.target.closest('.glodi-guide-close'))close()});
backdrop.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const v=b.getAttribute('data-go');close();if(typeof window.show==='function')window.show(v);else{const tab=document.querySelector('[data-view="'+v+'"]');if(tab)tab.click()}}));
backdrop.querySelectorAll('[data-help="chat"]').forEach(b=>b.addEventListener('click',()=>{close();if(typeof window.show==='function')window.show('assistant');setTimeout(()=>{const chat=document.getElementById('chat');if(chat){const msg=document.createElement('div');msg.className='assistant-msg bot';msg.textContent='Options du chat : ⚡ IA légère active le modèle local si disponible ; 🕘 Historique affiche les conversations archivées ; ⌫ Effacer la conversation vide le fil actuel. L’historique est conservé sur cet appareil.';chat.appendChild(msg);chat.scrollTop=chat.scrollHeight}},80)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop.classList.contains('open'))close()});
document.querySelectorAll('.tab[data-view="assistant"]').forEach(b=>{const n=Array.from(b.childNodes).find(x=>x.nodeType===3);if(n)n.textContent='Glodi AI'});
document.querySelectorAll('.chat-head-title').forEach(el=>el.textContent='Glodi AI');
document.querySelectorAll('.chat-status').forEach(el=>{el.innerHTML='<i class="status-dot"></i> Glodi AI · prête à discuter'});
})();