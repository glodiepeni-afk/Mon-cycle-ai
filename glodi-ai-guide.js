/* Glodi AI — avatar-guide interactif et références du développeur. */
(function(){
'use strict';
const DEV={name:'Glodi Epeni',company:'Francis Glodi Company',role:'Créateur et développeur de Mon Cycle AI',project:'Mon Cycle AI',github:'https://github.com/glodiepeni-afk/Mon-cycle-ai',githubAccount:'https://github.com/glodiepeni-afk',app:'https://mon-cycle-v11.glodiepeni.workers.dev/',location:'33 Rue Saint Martin, Nkombo, Brazzaville, Congo'};
window.GlodiAIDeveloper=Object.freeze(Object.assign({},DEV));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9\s.-]/g,' ').replace(/\s+/g,' ').trim();
const previousAsk=window.askAssistant;
if(typeof previousAsk==='function')window.askAssistant=async function(q){
const t=norm(q);
if(/\b(blague|fais moi rire|histoire drole|une devinette)\b/.test(t))
return {text:'Avec plaisir 😄 Pourquoi les plongeurs plongent-ils toujours en arrière ? Parce que sinon ils tombent dans le bateau ! 🤿\n\nJe peux t’en raconter une autre si tu veux.',src:'local',support:false};
if(/^(comment ca va|comment vas tu|tu vas bien)$/.test(t))
return {text:'Je vais très bien : mes circuits sont au chaud et mon humour est en cours de chargement… 99 % 😄 Et toi, comment ça va ?',src:'local',support:false};
if(/^(tu es drole|tu me fais rire|raconte une blague)$/.test(t))
return {text:'Je fais de mon mieux ! Mon développeur m’a demandé d’être intelligente… j’ai ajouté une petite dose de malice en bonus. 😄',src:'local',support:false};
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

/* Personnalisation de l'avatar Glodi AI et animation de messagerie */
(function(){
'use strict';
const KEY='glodi-ai-avatar-preferences-v1';
const faces=Array.from({length:24},(_,i)=>'portrait-'+String(i+1).padStart(2,'0'));
const sprite='./avatars/glodi-avatars.webp';
function facePosition(i){return {x:(i%6)*20,y:Math.floor(i/6)*(100/3)}}
function paintFace(el,i){const p=facePosition(i);el.textContent='';el.style.backgroundImage='url("'+sprite+'")';el.style.backgroundSize='600% 400%';el.style.backgroundPosition=p.x+'% '+p.y+'%';el.style.backgroundRepeat='no-repeat';el.style.backgroundColor='#24172b';el.style.color='transparent';}
const themes=[
 {name:'Rose',a:'#bd5c8b',b:'#e6a0bd'},
 {name:'Violet',a:'#6653a6',b:'#a99ae8'},
 {name:'Océan',a:'#287f91',b:'#75c7d0'},
 {name:'Menthe',a:'#398b72',b:'#91d2ae'},
 {name:'Soleil',a:'#c47a32',b:'#f0bd70'},
 {name:'Nuit',a:'#39445f',b:'#8999bd'}
];
const WALL_KEY='glodi-ai-chat-wallpaper-v1';
const wallpapers=[
 {name:'Clair',value:'linear-gradient(145deg,#fcfbfe,#f7f1f8)'},
 {name:'Rose',value:'linear-gradient(145deg,#fff0f6,#f8dce9)'},
 {name:'Lavande',value:'linear-gradient(145deg,#f4f0ff,#e5def8)'},
 {name:'Océan',value:'linear-gradient(145deg,#eaf8fa,#d9edf2)'},
 {name:'Menthe',value:'linear-gradient(145deg,#effaf3,#dcefe4)'},
 {name:'Nuit',value:'linear-gradient(145deg,#242638,#343b55)'}
];
let pref={face:'portrait-01',theme:0};
let wallpaper={index:0,image:''};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&themes[saved.theme])pref={face:faces.includes(saved.face)?saved.face:'portrait-01',theme:saved.theme}}catch(e){}
try{const saved=JSON.parse(localStorage.getItem(WALL_KEY)||'null');if(saved&&Number.isInteger(saved.index)&&wallpapers[saved.index])wallpaper=saved}catch(e){}
const css=document.createElement('style');
css.textContent=`
.bot-avatar,.typing-avatar{background:linear-gradient(135deg,var(--glodi-avatar-a,#bd5c8b),var(--glodi-avatar-b,#e6a0bd'))!important}
.bot-avatar{font-size:25px!important;transition:transform .25s,background .25s}
.assistant-msg.bot::before{content:var(--glodi-avatar,'✿')!important;background:linear-gradient(135deg,var(--glodi-avatar-a,#bd5c8b),var(--glodi-avatar-b,#e6a0bd'))!important}
.typing-avatar{font-size:17px!important}
#glodiAvatarCustomize{width:38px;height:38px;min-height:38px;flex:none;border:1px solid #efd9e4;border-radius:13px;background:#fff;color:#9b4777;font-size:19px;cursor:pointer}
#glodiAvatarModal{position:fixed;inset:0;z-index:120;background:#24172b99;backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:16px}
#glodiAvatarModal.open{display:flex}
#glodiAvatarModal .ga-panel{width:min(100%,480px);max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;background:#fff;border:1px solid #f0dce6;border-radius:26px;padding:20px;box-shadow:0 25px 80px #21172b55;animation:gaUp .28s cubic-bezier(.2,.8,.2,1)}
@keyframes gaUp{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
#glodiAvatarModal .ga-title{font-size:18px;font-weight:850;color:#342735}
#glodiAvatarModal .ga-sub{font-size:12px;color:#806f7b;margin:5px 0 16px}
#glodiAvatarModal .ga-preview{width:96px;height:96px;margin:0 auto 16px;border-radius:25px;display:grid;place-items:center;color:transparent;font-size:0;box-shadow:0 10px 24px #7c3b5b25;background-size:600% 400%;background-repeat:no-repeat;border:3px solid #fff}
#glodiAvatarModal .ga-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
#glodiAvatarModal .ga-face{height:auto;min-height:0;aspect-ratio:1;border:2px solid #fff;border-radius:14px;background-color:#24172b;background-size:600% 400%;background-repeat:no-repeat;box-shadow:0 0 0 1px #e7dbe4}
#glodiAvatarModal .ga-face.selected{border:2px solid #a94e83;background:#fff0f6}
#glodiAvatarModal .ga-colors{display:flex;gap:12px;flex-wrap:wrap;margin:10px 0 18px}
#glodiAvatarModal .ga-color{width:38px;height:38px;min-height:38px;border:3px solid white;border-radius:50%;box-shadow:0 0 0 1px #e7dbe4}
#glodiAvatarModal .ga-color.selected{box-shadow:0 0 0 3px #a94e83}
#glodiAvatarModal .ga-actions{display:flex;gap:9px}
#glodiAvatarModal .ga-actions button{flex:1;min-height:46px;border:0;border-radius:14px;background:#a94e83;color:#fff;font-weight:800}
#glodiAvatarModal .ga-actions button.secondary{background:#f7eef4;color:#93446f}
#glodiAvatarModal .ga-wallpapers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:10px 0 14px}
#glodiAvatarModal .ga-wallpaper{height:62px;min-height:62px;border:2px solid #fff;border-radius:13px;box-shadow:0 0 0 1px #e7dbe4;position:relative;overflow:hidden}
#glodiAvatarModal .ga-wallpaper.selected{box-shadow:0 0 0 3px #a94e83}
#glodiAvatarModal .ga-wallpaper span{position:absolute;left:5px;bottom:4px;padding:2px 5px;border-radius:6px;background:#ffffffd9;color:#342735;font-size:10px;font-weight:750}
#glodiAvatarModal .ga-upload{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;border:1px dashed #c9a8ba;border-radius:13px;background:#fff8fb;color:#93446f;font-size:12px;font-weight:750;margin:8px 0 16px}
#glodiAvatarModal .ga-upload input{max-width:190px;font-size:11px}
.assistant-msg.bot{animation:gaMessageIn .34s cubic-bezier(.18,.78,.25,1) both}
.assistant-msg.user{animation:gaUserIn .25s ease-out both}
@keyframes gaMessageIn{from{opacity:0;transform:translate3d(-12px,12px,0) scale(.975);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
@keyframes gaUserIn{from{opacity:0;transform:translate3d(12px,8px,0) scale(.98)}to{opacity:1;transform:none}}
.typing-bubble{animation:gaPulse 1.8s ease-in-out infinite}
@keyframes gaPulse{0%,100%{box-shadow:0 5px 15px #7c3b5b0b}50%{box-shadow:0 10px 26px #7c3b5b22}}
@media(prefers-reduced-motion:reduce){.assistant-msg.bot,.assistant-msg.user,#glodiAvatarModal .ga-panel,.typing-bubble{animation:none!important}}
@media(min-width:600px){#glodiAvatarModal{align-items:center}}
`;
document.head.appendChild(css);
function apply(){
 const t=themes[pref.theme];
 document.documentElement.style.setProperty('--glodi-avatar',"'"+pref.face+"'");
 document.documentElement.style.setProperty('--glodi-avatar-a',t.a);
 document.documentElement.style.setProperty('--glodi-avatar-b',t.b);
 const faceIndex=Math.max(0,faces.indexOf(pref.face));document.querySelectorAll('.bot-avatar,.typing-avatar').forEach(el=>{paintFace(el,faceIndex);el.setAttribute('aria-label','Avatar de Glodi AI')});
 document.querySelectorAll('#glodiAvatarCustomize').forEach(el=>el.textContent='✦');
 try{localStorage.setItem(KEY,JSON.stringify(pref))}catch(e){}
}
function applyWallpaper(){
 const target=document.querySelector('#chatShell .chat-window')||document.getElementById('chat');
 if(target){
  if(wallpaper.image){target.style.backgroundImage='linear-gradient(#ffffff18,#ffffff18),url("'+wallpaper.image+'")';target.style.backgroundSize='cover';target.style.backgroundPosition='center';target.style.backgroundRepeat='no-repeat'}
  else{target.style.backgroundImage=wallpapers[wallpaper.index].value;target.style.backgroundSize='cover';target.style.backgroundPosition='center';target.style.backgroundRepeat='no-repeat'}
 }
 try{localStorage.setItem(WALL_KEY,JSON.stringify(wallpaper))}catch(e){}
}
function open(){
 let modal=document.getElementById('glodiAvatarModal');
 if(!modal){
  modal=document.createElement('div');modal.id='glodiAvatarModal';
  modal.innerHTML='<section class="ga-panel" role="dialog" aria-modal="true" aria-labelledby="gaTitle"><div class="ga-title" id="gaTitle">Personnaliser Glodi AI</div><div class="ga-sub">Choisis son visage et ses couleurs. Ton choix sera gardé sur cet appareil.</div><div class="ga-preview" id="gaPreview">✿</div><div class="ga-sub">Choisir un avatar</div><div class="ga-grid" id="gaFaces"></div><div class="ga-sub" style="margin-top:18px">Choisir une ambiance</div><div class="ga-colors" id="gaColors"></div><div class="ga-sub" style="margin-top:8px">Fond d’écran du chat</div><div class="ga-wallpapers" id="gaWallpapers"></div><label class="ga-upload">＋ Importer une photo <input id="gaWallpaperFile" type="file" accept="image/*"></label><div class="ga-actions"><button type="button" class="secondary" data-close>Fermer</button><button type="button" data-save>Enregistrer</button></div></section>';
  document.body.appendChild(modal);
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))modal.classList.remove('open');if(e.target.closest('[data-save]')){apply();applyWallpaper();modal.classList.remove('open');try{toast('Personnalisation du chat enregistrée ✨')}catch(e){}}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.classList.remove('open')});
 }
 const preview=modal.querySelector('#gaPreview');
 const draw=()=>{const fi=Math.max(0,faces.indexOf(pref.face));paintFace(preview,fi);const t=themes[pref.theme];preview.style.backgroundColor=t.a;modal.querySelectorAll('.ga-face').forEach(b=>b.classList.toggle('selected',b.dataset.face===pref.face));modal.querySelectorAll('.ga-color').forEach(b=>b.classList.toggle('selected',Number(b.dataset.theme)===pref.theme));modal.querySelectorAll('.ga-wallpaper').forEach(b=>b.classList.toggle('selected',!wallpaper.image&&Number(b.dataset.wallpaper)===wallpaper.index))};
 const fg=modal.querySelector('#gaFaces');fg.innerHTML=faces.map((x,i)=>'<button type="button" class="ga-face" data-face="'+x+'" aria-label="Portrait '+(i+1)+'" title="Portrait '+(i+1)+'" style="background-image:url(\''+sprite+'\');background-position:'+facePosition(i).x+'% '+facePosition(i).y+'%"></button>').join('');
 fg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{pref.face=b.dataset.face;draw()}));
 const cg=modal.querySelector('#gaColors');cg.innerHTML=themes.map((x,i)=>'<button type="button" class="ga-color" data-theme="'+i+'" aria-label="Couleur '+x.name+'" title="'+x.name+'" style="background:linear-gradient(135deg,'+x.a+','+x.b+')"></button>').join('');
 cg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{pref.theme=Number(b.dataset.theme);draw()}));
 const wg=modal.querySelector('#gaWallpapers');
 wg.innerHTML=wallpapers.map((x,i)=>'<button type="button" class="ga-wallpaper" data-wallpaper="'+i+'" style="background:'+x.value+'"><span>'+x.name+'</span></button>').join('');
 wg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{wallpaper={index:Number(b.dataset.wallpaper),image:''};draw()}));
 const upload=modal.querySelector('#gaWallpaperFile');
 upload.onchange=()=>{const file=upload.files&&upload.files[0];if(!file)return;if(!file.type.startsWith('image/')){try{toast('Choisis un fichier image.')}catch(e){}return}if(file.size>8*1024*1024){try{toast('Image trop volumineuse : 8 Mo maximum.')}catch(e){}upload.value='';return}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');const scale=Math.min(1,1200/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);wallpaper={index:0,image:canvas.toDataURL('image/jpeg',.78)};draw()};img.src=reader.result};reader.readAsDataURL(file)};
 draw();modal.classList.add('open');
}
function install(){
 const head=document.querySelector('#chatShell .chat-head');
 if(head&&!document.getElementById('glodiAvatarCustomize')){
  const b=document.createElement('button');b.id='glodiAvatarCustomize';b.type='button';b.title='Personnaliser le chat';b.setAttribute('aria-label','Personnaliser le fond et l’avatar du chat');b.addEventListener('click',open);
  const tools=head.querySelector('.chat-tools');if(tools)head.insertBefore(b,tools);else head.appendChild(b);
 }
 apply();applyWallpaper();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();

})();