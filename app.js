const API="https://api.midvash.com/v1/lsg";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const BOOKS_URL="books.json";
let books=[], testament="old", currentBook=null, currentChapter=1, deferredInstall=null;
const themes=[
 {name:"Foi",tag:"CONFIANCE",refs:["Hébreux 11:1","Proverbes 3:5-6","Marc 11:22"]},
 {name:"Amour",tag:"AIMER ET ÊTRE AIMÉ",refs:["1 Corinthiens 13:4-7","Jean 3:16","1 Jean 4:19"]},
 {name:"Paix",tag:"CALME INTÉRIEUR",refs:["Jean 14:27","Philippiens 4:6-7","Psaumes 46:2"]},
 {name:"Espérance",tag:"REGARDER DEVANT",refs:["Romains 15:13","Jérémie 29:11","Psaumes 42:12"]},
 {name:"Pardon",tag:"GRÂCE ET MISÉRICORDE",refs:["Éphésiens 4:32","Colossiens 3:13","1 Jean 1:9"]},
 {name:"Courage",tag:"FORCE AU QUOTIDIEN",refs:["Josué 1:9","Psaumes 27:1","Ésaïe 41:10"]},
 {name:"Solitude",tag:"NE PAS SE SENTIR SEUL",refs:["Matthieu 28:20","Psaumes 23:4","Deutéronome 31:8"]},
 {name:"Gratitude",tag:"DIRE MERCI",refs:["1 Thessaloniciens 5:18","Psaumes 107:1","Colossiens 3:17"]}
];
const refMap={"Hébreux":"hebrews","Proverbes":"proverbs","Marc":"mark","1 Corinthiens":"1-corinthians","Jean":"john","1 Jean":"1-john","Philippiens":"philippians","Psaumes":"psalms","Romains":"romans","Jérémie":"jeremiah","Éphésiens":"ephesians","Colossiens":"colossians","Josué":"joshua","Ésaïe":"isaiah","Matthieu":"matthew","Deutéronome":"deuteronomy","1 Thessaloniciens":"1-thessalonians"};
const storage={get(k,d){try{return JSON.parse(localStorage.getItem("verbum_"+k))??d}catch{return d}},set(k,v){localStorage.setItem("verbum_"+k,JSON.stringify(v))}};
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function showTab(tab){$$(".screen").forEach(x=>x.classList.toggle("active",x.id===tab));$$(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));if(tab==="favorites")renderFavorites();if(tab==="prayer")renderPrayers();if(tab==="bible"){renderBooks()}window.scrollTo(0,0)}
document.addEventListener("click",e=>{let b=e.target.closest("[data-tab]");if(b){e.preventDefault();showTab(b.dataset.tab)}});
async function api(url){const r=await fetch(url);if(!r.ok)throw Error("Réseau indisponible");return r.json()}
function normalizeVerses(d){let v=d?.data?.verses||d?.data?.verses_text||d?.data?.chapter?.verses||[];if(Array.isArray(v))return v.map((x,i)=>typeof x==="string"?{n:i+1,text:x}:{n:x.verse||x.number||i+1,text:x.text||x.content||""});if(d?.data?.text)return [{n:d.data.verse||1,text:d.data.text}];return []}
async function loadChapter(book,chapter){
 const key=`${book.slug}_${chapter}`;
 const cached=await getCached(key);if(cached){renderVerses(cached,book,chapter);return}
 $("#verseList").innerHTML='<p class="muted">Chargement du chapitre…</p>';
 try{let d=await api(`${API}/${book.slug}/${chapter}`);let verses=normalizeVerses(d);if(!verses.length)throw Error("Format de réponse inattendu");await putCached(key,verses);renderVerses(verses,book,chapter)}
 catch(err){$("#verseList").innerHTML='<p class="muted">Ce chapitre n’est pas disponible hors ligne. Connectez-vous à Internet pour le télécharger.</p>';toast("Impossible de charger ce chapitre.")}
}
function renderVerses(verses,book,chapter){$("#verseList").innerHTML=verses.map(v=>`<div class="verse" data-ref="${esc(book.name)} ${chapter}:${v.n}"><sup>${v.n}</sup>${esc(v.text)}<span class="verse-actions"><button title="Favori" data-fav="${esc(book.name)}|${chapter}|${v.n}|${encodeURIComponent(v.text)}">♡</button></span></div>`).join("")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderBooks(){let q=$("#bookSearch").value.toLocaleLowerCase("fr");$("#bookList").innerHTML=books.filter(b=>b.testament===testament&&b.name.toLocaleLowerCase("fr").includes(q)).map(b=>`<button class="book-btn" data-book="${b.slug}">${b.name}<span>${b.chapters} ch.</span></button>`).join("")}
function openBook(book){currentBook=book;currentChapter=1;$("#reader").hidden=false;$("#bookList").hidden=true;$(".testament-tabs").hidden=true;$("#bookSearch").hidden=true;$("#readerTitle").textContent=book.name;$("#readerTestament").textContent=book.testament==="old"?"ANCIEN TESTAMENT":"NOUVEAU TESTAMENT";loadChapter(book,1);$("#reader").scrollIntoView({behavior:"smooth",block:"start"})}
$("#bookList").addEventListener("click",e=>{let b=e.target.closest("[data-book]");if(b)openBook(books.find(x=>x.slug===b.dataset.book))});
$("#backBooks").onclick=()=>{$("#reader").hidden=true;$("#bookList").hidden=false;$(".testament-tabs").hidden=false;$("#bookSearch").hidden=false};
$("#prevChapter").onclick=()=>{if(currentChapter>1){currentChapter--;updateChapter()}};
$("#nextChapter").onclick=()=>{if(currentChapter<currentBook.chapters){currentChapter++;updateChapter()}};
function updateChapter(){$("#chapterNum").textContent=currentChapter;loadChapter(currentBook,currentChapter);$("#reader").scrollIntoView({behavior:"smooth"})}
$("#bookSearch").oninput=renderBooks;$$("[data-testament]").forEach(b=>b.onclick=()=>{testament=b.dataset.testament;$$("[data-testament]").forEach(x=>x.classList.toggle("selected",x===b));renderBooks()});
async function getCached(key){return new Promise(resolve=>{let req=indexedDB.open("verbum-db",1);req.onupgradeneeded=()=>req.result.createObjectStore("chapters");req.onsuccess=()=>{let tx=req.result.transaction("chapters","readonly");let r=tx.objectStore("chapters").get(key);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null)};req.onerror=()=>resolve(null)})}
async function putCached(key,val){return new Promise(resolve=>{let req=indexedDB.open("verbum-db",1);req.onupgradeneeded=()=>req.result.createObjectStore("chapters");req.onsuccess=()=>{let tx=req.result.transaction("chapters","readwrite");tx.objectStore("chapters").put(val,key);tx.oncomplete=resolve;tx.onerror=resolve};req.onerror=resolve})}
function favoriteList(){return storage.get("favorites",[])}
function addFavorite(book,chapter,verse,text){let f=favoriteList(),ref=`${book} ${chapter}:${verse}`;if(f.some(x=>x.ref===ref)){toast("Déjà dans vos favoris");return}f.unshift({ref,text});storage.set("favorites",f);toast("Verset ajouté aux favoris")}
document.addEventListener("click",e=>{let b=e.target.closest("[data-fav]");if(b){let [book,ch,v,text]=b.dataset.fav.split("|");addFavorite(book,ch,v,decodeURIComponent(text))}});
function renderFavorites(){let f=favoriteList();$("#favoritesList").innerHTML=f.length?f.map((x,i)=>`<article class="saved-item"><button data-remove-fav="${i}">✕</button><p>${esc(x.text)}</p><small>${esc(x.ref)}</small></article>`).join(""):'<p class="muted">Aucun favori pour le moment. Dans la Bible, touchez ♡ près d’un verset pour le garder ici.</p>'}
$("#favoritesList").addEventListener("click",e=>{let b=e.target.closest("[data-remove-fav]");if(b){let f=favoriteList();f.splice(+b.dataset.removeFav,1);storage.set("favorites",f);renderFavorites()}});
function renderThemes(){$("#themeGrid").innerHTML=themes.map((t,i)=>`<button class="theme-btn" data-theme="${i}">${t.name}<small>${t.tag}</small></button>`).join("")}
$("#themeGrid").addEventListener("click",async e=>{let b=e.target.closest("[data-theme]");if(!b)return;let t=themes[+b.dataset.theme];$("#themeResults").hidden=false;$("#themeResults").innerHTML=`<h2>${t.name}</h2><p class="eyebrow">${t.tag}</p><p class="muted">Chargement des passages…</p>`;let cards=[];for(let ref of t.refs){let m=ref.match(/^(.*?)\s+(\d+):(\d+)(?:-(\d+))?$/);if(!m)continue;let book=refMap[m[1]];if(!book)continue;try{let d=await api(`${API}/${book}/${m[2]}/${m[3]}${m[4]?"-"+m[4]:""}`);cards.push({ref,text:d.data?.text||d.data?.verses?.join(" ")||""})}catch{}}$("#themeResults").innerHTML=`<h2>${t.name}</h2>`+(cards.length?cards.map(c=>`<article class="theme-verse"><p>${esc(c.text)}</p><small>${esc(c.ref)}</small></article>`).join(""):'<p class="muted">Connectez-vous pour charger les passages de ce thème.</p>')});
function renderPrayers(){let p=storage.get("prayers",[]);$("#prayerList").innerHTML=p.length?p.map((x,i)=>`<article class="saved-item"><button data-remove-prayer="${i}">✕</button><p>${esc(x.text)}</p><small>${new Date(x.date).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}</small></article>`).join(""):'<p class="muted">Votre carnet est encore vide.</p>'}
$("#savePrayer").onclick=()=>{let text=$("#prayerInput").value.trim();if(!text){toast("Écrivez quelques mots avant d’enregistrer.");return}let p=storage.get("prayers",[]);p.unshift({text,date:Date.now()});storage.set("prayers",p);$("#prayerInput").value="";renderPrayers();toast("Votre note a été enregistrée.")};
$("#prayerList").addEventListener("click",e=>{let b=e.target.closest("[data-remove-prayer]");if(b){let p=storage.get("prayers",[]);p.splice(+b.dataset.removePrayer,1);storage.set("prayers",p);renderPrayers()}});
$("#dailyFav").onclick=()=>addFavorite(daily.refBook||"Jean",daily.chapter||3,daily.verse||16,daily.text||"Car Dieu a tant aimé le monde…");
let daily={};
async function loadDaily(){let d;try{d=await api("https://api.midvash.com/v1/votd?language=fr&version=lsg");daily={text:d.text,refBook:d.book_slug,chapter:d.chapter,verse:d.verse_start};$("#dailyText").textContent=d.text;$("#dailyRef").textContent=d.reference||"Louis Segond 1910"}catch{$("#dailyText").textContent="Car Dieu a tant aimé le monde, qu'il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu'il ait la vie éternelle." ;$("#dailyRef").textContent="Jean 3:16";daily={text:$("#dailyText").textContent,refBook:"Jean",chapter:3,verse:16}}}
$("#downloadBible").onclick=async()=>{if(!navigator.onLine){toast("Une connexion Internet est nécessaire pour le premier téléchargement.");return}let total=books.reduce((a,b)=>a+b.chapters,0),done=0,button=$("#downloadBible");button.disabled=true;$("#downloadStatus").textContent="Préparation…";for(let book of books){for(let ch=1;ch<=book.chapters;ch++){let key=`${book.slug}_${ch}`;if(!await getCached(key)){try{let d=await api(`${API}/${book.slug}/${ch}`);let verses=normalizeVerses(d);if(verses.length)await putCached(key,verses)}catch{}}done++;$("#downloadProgress").style.width=(done/total*100)+"%";$("#downloadStatus").textContent=`${done} / ${total} chapitres`}}button.disabled=false;$("#downloadStatus").textContent="Téléchargement terminé. La Bible est disponible hors connexion.";toast("Bible téléchargée sur cet appareil.")};
$("#clearData").onclick=()=>{if(confirm("Effacer les favoris et les prières enregistrés sur cet appareil ?")){storage.set("favorites",[]);storage.set("prayers",[]);renderFavorites();renderPrayers();toast("Données personnelles effacées.")}};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(deferredInstall){deferredInstall.prompt();deferredInstall=null}else toast("Sur iPhone : Partager → Sur l’écran d’accueil.")};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
async function init(){books=await fetch(BOOKS_URL).then(r=>r.json());renderBooks();renderThemes();loadDaily();$("#todayLabel").textContent=new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();if(!navigator.onLine)$("#offlineInfo").textContent="Mode hors ligne : les chapitres déjà consultés restent accessibles."}
init();

// VERBUM — profil de bienvenue et rappels personnalisables
const faithLabels={
  practicing:"chrétien(ne) pratiquant(e)", nonpracticing:"chrétien(ne) non pratiquant(e)",
  returning:"souhaite approfondir sa foi", discovering:"découvre le christianisme",
  curious:"curieux(se) et souhaite apprendre", questioning:"en questionnement",
  prefer:"préfère ne pas répondre"
};
const traditionLabels={
  unsure:"en découverte", catholic:"catholique romain",
  eastern_orthodox:"orthodoxe byzantin", oriental_orthodox:"orthodoxe oriental",
  protestant:"protestant", lutheran:"luthérien", reformed:"réformé / calviniste",
  baptist:"baptiste", methodist:"méthodiste", anglican:"anglican / épiscopalien",
  evangelical:"évangélique", pentecostal:"pentecôtiste / charismatique",
  adventist:"adventiste du septième jour", coptic_catholic:"catholique oriental",
  non_denominational:"chrétien sans dénomination précise", other:"autre tradition",
  none:"préfère ne pas répondre"
};
const goalLabels={
  know_jesus:"connaître Jésus",understand_bible:"comprendre la Bible",
  prayer:"apprendre à prier",faith:"approfondir ou retrouver la foi",
  peace:"trouver du réconfort et de la paix",history:"découvrir l'histoire du christianisme",
  questions:"trouver des réponses à ses questions"
};
function profileData(){return storage.get("profile",null)}
function fillProfileForm(p={}){
  $("#profileName").value=p.name||"";
  $("#faithStatus").value=p.status||"practicing";
  $("#faithTradition").value=p.tradition||"unsure";
  $("#faithLevel").value=p.level||"beginner";
  $$('input[name="goals"]').forEach(x=>x.checked=(p.goals||[]).includes(x.value));
}
function updateProfileSummary(){
  const p=profileData();
  if(!p){$("#profileSummary").textContent="Votre profil n'est pas encore renseigné.";return}
  const name=p.name?`${p.name} · `:"";
  $("#profileSummary").textContent=`${name}${faithLabels[p.status]||"profil personnalisé"} · ${traditionLabels[p.tradition]||"tradition non précisée"}.`;
}
function openOnboarding(){fillProfileForm(profileData()||{});$("#onboarding").hidden=false}
function closeOnboarding(){ $("#onboarding").hidden=true; updateProfileSummary(); }
$("#onboardingForm").addEventListener("submit",e=>{
  e.preventDefault();
  const p={
    name:$("#profileName").value.trim(),
    status:$("#faithStatus").value,
    tradition:$("#faithTradition").value,
    level:$("#faithLevel").value,
    goals:$$('input[name="goals"]:checked').map(x=>x.value)
  };
  storage.set("profile",p);storage.set("onboardingDone",true);
  closeOnboarding();toast("Votre expérience VERBUM est personnalisée.");
});
$("#skipOnboarding").onclick=()=>{storage.set("onboardingDone",true);closeOnboarding()};
$("#editProfile").onclick=openOnboarding;

function reminderSettings(){
 return storage.get("reminders",{
  morning:{on:false,time:"08:00",label:"Un moment avec la Parole"},
  noon:{on:false,time:"12:00",label:"Votre verset du jour"},
  evening:{on:false,time:"21:00",label:"Un temps de réflexion"}
 });
}
function loadReminderForm(){
 const r=reminderSettings();
 for(const [key,prefix] of [["morning","Morning"],["noon","Noon"],["evening","Evening"]]){
  $("#reminder"+prefix+"On").checked=!!r[key].on;
  $("#reminder"+prefix+"Time").value=r[key].time||"08:00";
 }
}
$("#saveReminders").onclick=async()=>{
 const r={
  morning:{on:$("#reminderMorningOn").checked,time:$("#reminderMorningTime").value,label:"Un moment avec la Parole"},
  noon:{on:$("#reminderNoonOn").checked,time:$("#reminderNoonTime").value,label:"Votre verset du jour"},
  evening:{on:$("#reminderEveningOn").checked,time:$("#reminderEveningTime").value,label:"Un temps de réflexion"}
 };
 storage.set("reminders",r);
 if("Notification" in window && Notification.permission==="default"){
  try{await Notification.requestPermission()}catch{}
 }
 toast("Vos rappels sont enregistrés.");
};
function checkReminders(){
 if(!("Notification" in window)||Notification.permission!=="granted")return;
 const now=new Date(),hh=String(now.getHours()).padStart(2,"0"),mm=String(now.getMinutes()).padStart(2,"0");
 const r=reminderSettings(),day=now.toISOString().slice(0,10);
 for(const [key,item] of Object.entries(r)){
  if(item.on && item.time===`${hh}:${mm}`){
   const sent=storage.get("reminderSent",{}),stamp=`${day}-${key}-${item.time}`;
   if(sent[stamp])continue;
   try{new Notification("VERBUM",{body:item.label,icon:"icon.svg",tag:stamp})}catch{}
   sent[stamp]=true;storage.set("reminderSent",sent);
  }
 }
}
setInterval(checkReminders,30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkReminders()});
updateProfileSummary();loadReminderForm();
if(!storage.get("onboardingDone",false)){
  // Le questionnaire apparaît après le premier affichage, sans bloquer le choix de langue.
  setTimeout(()=>{if($("#languageWelcome").hidden)openOnboarding();},500);
}
