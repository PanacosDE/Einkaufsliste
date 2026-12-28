/* Gruppenchat ueber Firebase */
(()=>{
const CONFIG={apiKey:"AIzaSyCQNl4K2yfHEVxHsQn8rAhr65hmzuw9srY",authDomain:"einkaufsapp-4fbe4.firebaseapp.com",projectId:"einkaufsapp-4fbe4",storageBucket:"einkaufsapp-4fbe4.firebasestorage.app",messagingSenderId:"544151513686",appId:"1:544151513686:web:191290e1ae0b164a84e9f7"};
const V="https://www.gstatic.com/firebasejs/13.4.0/";
const GKEY="einkaufszettel-v1-group",SKEY="einkaufszettel-v1-seen";
const box=document.getElementById("chat"),hint=document.getElementById("chatHint");
if(!box)return;
const read=k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}};
const write=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const bar=document.createElement("div");bar.id="group";
bar.innerHTML='<div class="row" data-on><button type="button" id="gInvite">Einladen</button><button type="button" id="gNotify">Benachrichtigen</button><button type="button" id="gLeave">Verlassen</button></div><div data-off><button type="button" id="gNew">Neue Gruppe erstellen</button><form class="row" id="gJoin"><input id="gCode" placeholder="Einladungslink einfügen" aria-label="Einladungslink einfügen" autocomplete="off"><button>Beitreten</button></form></div>';
hint.after(bar);
const style=document.createElement("style");
style.textContent="#group .row{gap:6px}#group [data-on] button{flex:1;padding:0 6px;font-size:14px;min-height:36px}#group [data-off]{display:flex;flex-direction:column;gap:6px}#gJoin input{flex:1;min-width:0}";
document.head.append(style);
const q=s=>bar.querySelector(s);
const say=t=>hint.textContent=t;
let gid=read(GKEY),api=null,stops=[],members={},raw=[],me="",profileSent="";

function ui(){
  bar.querySelector("[data-on]").hidden=!gid;
  bar.querySelector("[data-off]").hidden=!!gid;
  q("#gNotify").hidden=!("Notification" in window)||Notification.permission!=="default";
  box.querySelector("#chatForm").hidden=!gid;
}
function problem(err){
  const c=String(err&&err.code||"");
  if(/operation-not-allowed|configuration-not-found|admin-restricted/.test(c))say("Die anonyme Anmeldung ist in Firebase noch nicht aktiviert.");
  else if(/permission-denied/.test(c))say("Kein Zugriff. Sind die Zugriffsregeln in Firebase veröffentlicht?");
  else if(/not-found|failed-precondition/.test(c))say("Die Datenbank in Firebase fehlt noch.");
  else say("Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.");
}
async function connect(){
  if(api)return api;
  const [a,au,fs]=await Promise.all([import(V+"firebase-app.js"),import(V+"firebase-auth.js"),import(V+"firebase-firestore.js")]);
  const app=a.getApps().length?a.getApp():a.initializeApp(CONFIG);
  const auth=au.getAuth(app);
  await auth.authStateReady();
  if(!auth.currentUser)await au.signInAnonymously(auth);
  me=auth.currentUser.uid;
  api={fs,db:fs.getFirestore(app)};
  return api;
}
function profile(){
  let p={};try{p=JSON.parse(read("einkaufszettel-v1-profile"))||{}}catch(e){}
  return {name:(p.name||"Gast").slice(0,30),img:safe(p.img)};
}
/* nur eingebettete JPEG-Bilder annehmen, keine fremden Adressen */
const safe=img=>typeof img==="string"&&img.length<60000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(img)?img:"";
async function sendProfile(){
  if(!gid||!api)return;
  const p=profile(),s=JSON.stringify(p);
  if(s===profileSent)return;
  await api.fs.setDoc(api.fs.doc(api.db,"groups",gid,"members",me),p);
  profileSent=s;
}
function show(fresh){
  const msgs=raw.map(m=>{const p=members[m.uid]||{};return {text:String(m.text),time:m.time,mine:m.uid===me,from:{name:String(p.name||"Gast"),img:safe(p.img)}}});
  dispatchEvent(new CustomEvent("chat-set",{detail:{msgs,fresh}}));
}
async function notify(text,name){
  if(!document.hidden||!("Notification" in window)||Notification.permission!=="granted")return;
  try{const reg=await navigator.serviceWorker.ready;reg.showNotification(name,{body:text,icon:"icon-192.png",tag:"chat"})}catch(e){}
}
function stop(){stops.forEach(f=>f());stops=[];members={};raw=[];profileSent=""}
async function start(){
  stop();ui();
  if(!gid){say("Erstelle eine Gruppe oder tritt mit einem Einladungslink bei.");show(0);return}
  say("Verbinde …");
  try{
    const {fs,db}=await connect();
    await sendProfile();
    stops.push(fs.onSnapshot(fs.collection(db,"groups",gid,"members"),snap=>{
      members={};snap.forEach(d=>members[d.id]=d.data());
      say("Gruppe verbunden · Mitglieder: "+snap.size);show(0);
    },problem));
    stops.push(fs.onSnapshot(fs.query(fs.collection(db,"groups",gid,"messages"),fs.orderBy("time"),fs.limitToLast(100)),snap=>{
      raw=snap.docs.map(d=>d.data());
      let seen=Number(read(SKEY))||0,fresh=0,last=null;
      for(const m of raw){if(m.time>seen&&m.uid!==me){fresh++;last=m}}
      for(const m of raw)seen=Math.max(seen,m.time);
      write(SKEY,String(seen));
      show(fresh);
      if(last)notify(String(last.text),String((members[last.uid]||{}).name||"Chat"));
    },problem));
  }catch(err){problem(err)}
}
function askNotify(){
  if("Notification" in window&&Notification.permission==="default")Notification.requestPermission().then(ui,()=>{});
}
async function join(id,create){
  say("Verbinde …");
  try{
    const {fs,db}=await connect();
    const ref=fs.doc(db,"groups",id);
    if(create)await fs.setDoc(ref,{owner:me,created:Date.now()});
    else if(!(await fs.getDoc(ref)).exists()){say("Diese Gruppe gibt es nicht. Prüfe den Link.");return}
    gid=id;write(GKEY,id);write(SKEY,"");
    await start();
  }catch(err){problem(err)}
}
const link=()=>location.origin+location.pathname+"#g="+gid;
const codeFrom=t=>{const m=String(t).trim().match(/(?:#g=)?([A-Za-z0-9]{20,40})$/);return m?m[1]:""};
q("#gNew").onclick=()=>{
  askNotify();
  const abc="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  join([...crypto.getRandomValues(new Uint8Array(24))].map(n=>abc[n%abc.length]).join(""),true);
};
q("#gJoin").onsubmit=e=>{
  e.preventDefault();
  const id=codeFrom(q("#gCode").value);
  if(!id){say("Das ist kein gültiger Einladungslink.");return}
  askNotify();q("#gCode").value="";join(id,false);
};
q("#gInvite").onclick=async()=>{
  try{
    if(navigator.share)await navigator.share({title:"Einladung zum Chat",text:"Komm in meinen Chat:",url:link()});
    else{await navigator.clipboard.writeText(link());say("Link kopiert. Schick ihn weiter.")}
  }catch(e){if(e&&e.name!=="AbortError")prompt("Diesen Link kopieren:",link())}
};
q("#gNotify").onclick=askNotify;
q("#gLeave").onclick=async()=>{
  const b=q("#gLeave");
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Wirklich?";setTimeout(()=>{delete b.dataset.sure;b.textContent="Verlassen"},4000);return}
  delete b.dataset.sure;b.textContent="Verlassen";
  const old=gid;stop();gid="";write(GKEY,"");write(SKEY,"");start();
  try{const {fs,db}=await connect();await fs.deleteDoc(fs.doc(db,"groups",old,"members",me))}catch(e){}
};
addEventListener("chat-out",e=>{
  if(!gid)return;
  e.detail.handled=true;
  const text=e.detail.text.slice(0,500);
  connect().then(({fs,db})=>fs.addDoc(fs.collection(db,"groups",gid,"messages"),{uid:me,text,time:Date.now()})).catch(problem);
});
setInterval(()=>sendProfile().catch(()=>{}),3000);
const invited=(location.hash.match(/^#g=([A-Za-z0-9]{20,40})$/)||[])[1];
start().then(()=>{
  if(!invited||invited===gid)return;
  history.replaceState(null,"",location.pathname);
  document.getElementById("chatBtn").click();
  if(!gid){q("#gCode").value=link().split("#")[0]+"#g="+invited;say("Du wurdest eingeladen. Tippe auf „Beitreten“. Vorher kannst du oben Name und Bild wählen.")}
  else say("Du bist schon in einer Gruppe. Verlasse sie erst, um der neuen beizutreten.");
});
})();
