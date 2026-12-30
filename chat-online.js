/* Gruppenchat und Einzelchats ueber Firebase */
(()=>{
const CONFIG={apiKey:"AIzaSyCQNl4K2yfHEVxHsQn8rAhr65hmzuw9srY",authDomain:"einkaufsapp-4fbe4.firebaseapp.com",projectId:"einkaufsapp-4fbe4",storageBucket:"einkaufsapp-4fbe4.firebasestorage.app",messagingSenderId:"544151513686",appId:"1:544151513686:web:191290e1ae0b164a84e9f7"};
const V="https://www.gstatic.com/firebasejs/13.4.0/";
const CKEY="einkaufszettel-v1-chats",AKEY="einkaufszettel-v1-group",SKEY="einkaufszettel-v1-seen",RKEY="einkaufszettel-v1-readat";
const box=document.getElementById("chat"),hint=document.getElementById("chatHint");
if(!box)return;
const read=k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}};
const write=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const json=(k,d)=>{try{return JSON.parse(read(k))||d}catch(e){return d}};

let chats=json(CKEY,null),active=read(AKEY),seen={},readAt=json(RKEY,{});
if(!Array.isArray(chats)){
  /* bisherige Gruppe uebernehmen */
  chats=active?[{id:active,kind:"group",title:"Gruppe"}]:[];
  if(active){seen[active]=Number(read(SKEY))||0;readAt[active]=seen[active]}
}else seen=json(SKEY,{});
if(!chats.some(c=>c.id===active))active=chats.length?chats[0].id:"";
const save=()=>{write(CKEY,JSON.stringify(chats));write(AKEY,active);write(SKEY,JSON.stringify(seen));write(RKEY,JSON.stringify(readAt))};
save();

const bar=document.createElement("div");bar.id="group";
bar.innerHTML='<div id="gHead"><button type="button" id="gBack" aria-label="Zurück">←</button><i id="gFace"></i><div id="gName2"><b></b><small></small></div><button type="button" id="gPlus" aria-label="Neuer Chat">＋</button><button type="button" id="gDots" aria-label="Mehr">⋮</button></div>'+
 '<div id="gMenu" hidden><button type="button" id="gEdit">✏️ Bearbeiten</button><button type="button" id="gWho">👥 Mitglieder</button><button type="button" id="gInvite">🔗 Einladen</button><button type="button" id="gNotify">🔔 Benachrichtigen</button><button type="button" id="gLeave">🚪 Chat verlassen</button></div>'+
 '<button type="button" id="gAsk2" hidden>🔗 Jemanden einladen</button>'+
 '<div id="gList"></div>'+
 '<div id="gPeople"></div>'+
 '<form id="gForm"><i id="gPic"></i><div class="row"><button type="button" id="gPick">Bild wählen</button><button type="button" id="gNoPic">Bild entfernen</button></div><input type="file" id="gFile" accept="image/*" hidden><label for="gTitle">Name der Gruppe</label><input id="gTitle" maxlength="30" autocomplete="off"><button id="gSave">Speichern</button></form>'+
 '<div id="gAdd"><button type="button" id="gDirect">👤 Neuer Einzelchat</button>'+
 '<form class="row" id="gMake"><input id="gName" maxlength="30" placeholder="Name der Gruppe" aria-label="Name der Gruppe" autocomplete="off"><button>👥 Erstellen</button></form>'+
 '<form class="row" id="gJoin"><input id="gCode" placeholder="Code eingeben" aria-label="Code eingeben" autocomplete="off"><button>Beitreten</button></form></div>';
hint.after(bar);
bar.querySelector("#gHead").after(hint);
const style=document.createElement("style");
style.textContent="#chat{height:min(76vh,640px);gap:8px}#chat>h2{display:none}#chatHint:empty{display:none}#chat [hidden]{display:none!important}"+
 "#group{display:flex;flex-direction:column;gap:8px;flex:none;min-height:0;position:relative}#group.full{flex:1}#group .row{display:flex;gap:6px}"+
 "#gHead{display:flex;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid var(--line)}"+
 "#gHead button{flex:none;width:40px;height:40px;min-height:0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--ink);font-size:22px;box-shadow:none}"+
 "#gHead #gPlus{background:var(--accent);color:var(--on-accent)}#gName2{flex:1;min-width:0;cursor:pointer}#gName2 b,#gName2 small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gName2 b{font-size:18px}#gName2 small{color:var(--mute);font-size:12px}"+
 "#gFace,.gRow i{flex:none;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,var(--ink) 10%,var(--bg)) center/cover no-repeat;display:grid;place-items:center;font-style:normal;font-size:20px}"+
 "#gMenu{position:absolute;right:0;top:46px;z-index:3;display:flex;flex-direction:column;min-width:200px;padding:6px;border:1px solid var(--line);border-radius:16px;background:var(--paper);box-shadow:0 8px 24px rgba(0,0,0,.3)}"+
 "#group #gMenu button{min-height:42px;padding:0 12px;border:0;background:transparent;color:var(--ink);text-align:left;font-size:15px;box-shadow:none}"+
 "#gAsk2{min-height:42px;flex:none}"+
 "#gList{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column}#gList p{margin:auto;padding:20px;text-align:center;color:var(--mute);font-size:14px}"+
 "#group .gRow{display:flex;flex:none;align-items:center;gap:12px;width:100%;min-height:64px;padding:8px 2px;border:0;border-bottom:1px solid var(--line);border-radius:0!important;background:transparent;color:var(--ink);text-align:left;font:inherit;box-shadow:none}"+
 ".gRow i{width:48px;height:48px;font-size:24px}.gRow span{flex:1;min-width:0}.gRow b,.gRow small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gRow b{font-size:16px}.gRow small{font-size:14px;color:var(--mute);font-weight:400}"+
 ".gRow em{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-style:normal;font-size:12px;color:var(--mute)}.gRow u{min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#1f8a4c;color:#fff;text-decoration:none;font-weight:700;line-height:22px;text-align:center}"+
 "#gPeople{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:6px}.gP{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}.gP img,.gP i{width:32px;height:32px;border-radius:50%;object-fit:cover;font-style:normal;display:grid;place-items:center}.gP span{flex:1 1 calc(100% - 40px);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}.gP button{flex:1 1 40%;min-height:34px;padding:0 9px;font-size:13px}"+
 "#gAdd{display:flex;flex-direction:column;gap:8px}#gAdd input{flex:1;min-width:0}#gAdd button{min-height:44px;font-size:14px}"+
 "#chat .msg.mine>i{display:none}"+
 "#gForm{display:flex;flex-direction:column;gap:10px;overflow-y:auto;min-height:0;padding:0 4px 4px}#gForm .row button{flex:1;min-height:40px;font-size:14px}#gForm label{font-size:13px;color:var(--mute)}#gForm input,#gSave{min-height:44px;flex:none}#gSave{background:var(--accent);color:var(--on-accent);font-weight:700}"+
 "#gPic{align-self:center;flex:none;width:112px;height:112px;border-radius:50%;background:color-mix(in srgb,var(--ink) 10%,var(--bg)) center/cover no-repeat;display:grid;place-items:center;font-style:normal;font-size:52px}";
document.head.append(style);
const q=s=>bar.querySelector(s);
const say=t=>hint.textContent=t;
let api=null,me="",view="list",menu=false,sure="",draft="";
const live={}; /* je Chat: stops, members, raw, sent */

const state=id=>live[id]||(live[id]={stops:[],members:{},known:{},raw:[],info:{},sent:""});
const chat=()=>chats.find(c=>c.id===active);
const other=id=>{const m=state(id).members;const k=Object.keys(m).find(u=>u!==me);return k?String(m[k].name||"Gast"):""};
const title=c=>c.kind==="direct"?"👤 "+(other(c.id)||c.title||"Einzelchat"):"👥 "+(c.title||"Gruppe");
const unread=id=>state(id).raw.filter(m=>m.uid!==me&&m.time>(readAt[id]||0)).length;

function markRead(){
  if(!active||view!=="chat"||!box.classList.contains("open"))return;
  const last=state(active).raw.reduce((a,m)=>Math.max(a,m.time),readAt[active]||0);
  if(last!==readAt[active]){readAt[active]=last;save()}
}
const lastOf=id=>{const r=state(id).raw;return r[r.length-1]};
const when=t=>{const d=new Date(t);return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString("de",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("de",{day:"2-digit",month:"2-digit"})};
const plain=c=>title(c).replace(/^\S+ /,"");
const isMod=id=>{const i=state(id).info;return i.owner===me||(i.admins||[]).includes(me)};
function preview(){
  const el=q("#gPic");el.style.backgroundImage=draft?"url("+draft+")":"";el.textContent=draft?"":"👥";q("#gNoPic").hidden=!draft;
}
function face(el,c){
  const m=state(c.id).members,u=Object.keys(m).find(k=>k!==me),img=c.kind==="direct"?(u?safe(m[u].img):""):safe(state(c.id).info.img);
  el.style.backgroundImage=img?"url("+img+")":"";el.textContent=img?"":c.kind==="direct"?"👤":"👥";
}
function go(to){
  view=to;menu=false;sure="";say("");
  if(to==="edit"){const c=chat();draft=safe(state(c.id).info.img);q("#gTitle").value=plain(c);preview()}
  ui();status();if(to==="chat")show(0)
}
function rows(){
  const sorted=[...chats].reverse().sort((a,b)=>((lastOf(b.id)||{}).time||0)-((lastOf(a.id)||{}).time||0));
  const list=sorted.map(c=>{
    const row=document.createElement("button"),pic=document.createElement("i"),mid=document.createElement("span"),name=document.createElement("b"),text=document.createElement("small"),side=document.createElement("em");
    row.type="button";row.className="gRow";face(pic,c);name.textContent=plain(c);
    const m=lastOf(c.id);
    if(m){
      const from=m.uid===me?"Du: ":c.kind==="group"?((state(c.id).known[m.uid]||{}).name||"Gast")+": ":"";
      text.textContent=from+m.text;const t=document.createElement("span");t.textContent=when(m.time);side.append(t);
    }else text.textContent="Noch keine Nachrichten";
    const n=unread(c.id);if(n){const u=document.createElement("u");u.textContent=n;side.append(u)}
    mid.append(name,text);row.append(pic,mid,side);
    row.onclick=()=>{active=c.id;save();go("chat")};
    return row;
  });
  if(!list.length){const p=document.createElement("p");p.textContent="Noch keine Chats. Tippe oben auf ＋.";list.push(p)}
  q("#gList").replaceChildren(...list);
}
function ui(){
  markRead();
  const c=chat();
  if((view==="chat"||view==="members"||view==="edit")&&!c)view="list";
  if(view==="edit"&&(c.kind!=="group"||!isMod(c.id)))view="chat";
  if(view==="members"&&c.kind!=="group")view="chat";
  const inChat=view==="chat",info=c?state(c.id).info:{},count=c?Object.keys(state(c.id).members).length:0;
  q("#gBack").hidden=view==="list";
  q("#gFace").hidden=!inChat;if(inChat)face(q("#gFace"),c);
  q("#gPlus").hidden=view!=="list";
  q("#gDots").hidden=!inChat;
  q("#gName2 b").textContent=inChat?plain(c):view==="new"?"Neuer Chat":view==="members"?"Mitglieder":view==="edit"?"Gruppe bearbeiten":"Chats";
  q("#gName2 small").textContent=inChat?(c.kind==="group"?(count>1?count+" Mitglieder":"1 Mitglied"):statusOf(Object.entries(state(c.id).members).find(([u])=>u!==me)?.[1]||{})||"Einzelchat"):view==="members"?plain(c):"";
  q("#gMenu").hidden=!(inChat&&menu);
  q("#gWho").hidden=!inChat||c.kind!=="group";
  q("#gEdit").hidden=!inChat||c.kind!=="group"||!isMod(c.id);
  q("#gForm").hidden=view!=="edit";
  const full=inChat&&c.kind==="direct"&&!!other(c.id);
  q("#gInvite").hidden=false;q("#gInvite").textContent=full?"🛒 Listen & Einladen":"🔗 Einladen";
  q("#gAsk2").hidden=!(inChat&&count<2&&!full);
  q("#gNotify").hidden=!("Notification" in window)||Notification.permission!=="default";
  q("#gList").hidden=view!=="list";if(view==="list")rows();
  q("#gAdd").hidden=view!=="new";
  q("#gPeople").hidden=view!=="members";if(view==="members")people(c.id);
  bar.classList.toggle("full",!inChat);
  box.querySelector("#msgs").style.display=inChat?"":"none";
  box.querySelector("#chatForm").hidden=!inChat||(info.muted||[]).includes(me);
}
function button(text,key,run,confirm){
  const b=document.createElement("button");b.type="button";
  b.textContent=sure===key?"Sicher?":text;
  b.onclick=()=>{
    if(confirm&&sure!==key){sure=key;ui();setTimeout(()=>{if(sure===key){sure="";ui()}},4000);return}
    sure="";run().catch(problem);
  };
  return b;
}
/* Rückfrage als Popup; liegt im Chatfenster, damit dieses offen bleibt */
const popup=document.createElement("dialog");popup.id="gAsk";
popup.innerHTML='<h3></h3><p></p><div><button type="button" data-no>Abbrechen</button><button type="button" data-yes></button></div>';
box.append(popup);
let confirmed=null;
popup.querySelector("[data-no]").onclick=()=>popup.close();
popup.querySelector("[data-yes]").onclick=()=>{popup.close();if(confirmed)confirmed().catch(problem)};
popup.addEventListener("click",e=>{if(e.target===popup)popup.close()});
style.textContent+=".gP small{display:block;color:var(--mute);font-size:13px;font-weight:400;overflow-wrap:anywhere}#gAsk{width:min(320px,calc(100vw - 40px));padding:0;border:1px solid var(--line);border-radius:22px;background:var(--paper);color:var(--ink);box-shadow:0 10px 30px rgba(0,0,0,.35)}"+
 "#gAsk::backdrop{background:rgba(0,0,0,.45)}#gAsk h3,#gAsk p{margin:0;padding:18px 18px 0;overflow-wrap:anywhere}#gAsk h3{font-size:18px}#gAsk p{padding-top:8px;color:var(--mute);font-size:14px;white-space:pre-line}"+
 "#gAsk div{display:flex;gap:8px;padding:18px}#gAsk button{flex:1;min-height:42px}#gAsk [data-yes]{background:var(--accent);color:var(--on-accent);font-weight:700}";
function ask(head,text,yes,run){
  popup.querySelector("h3").textContent=head;popup.querySelector("p").textContent=text;
  popup.querySelector("[data-yes]").textContent=yes;confirmed=run;popup.showModal();
}
/* Teilnehmerliste; Stumm, Kicken und Bannen nur für den Ersteller */
function people(id){
  const st=state(id),info=st.info,owner=info.owner===me,admins=info.admins||[],mod=owner||admins.includes(me),muted=info.muted||[],banned=info.banned||{};
  const without=(a,u)=>a.filter(x=>x!==u);
  const groupRef=()=>api.fs.doc(api.db,"groups",id),memberRef=u=>api.fs.doc(api.db,"groups",id,"members",u);
  const row=(name,img,label,buttons,status)=>{
    const d=document.createElement("div"),face=document.createElement(img?"img":"i"),n=document.createElement("span");
    d.className="gP";if(img){face.src=img;face.alt=""}else face.textContent="👤";
    n.textContent=name+label;
    if(status){const s=document.createElement("small");s.textContent=status;n.append(s)}
    d.append(face,n,...buttons);return d;
  };
  const rows=Object.entries(st.members).map(([u,m])=>{
    const name=String(m.name||"Gast"),quiet=muted.includes(u);
    const isOwner=u===info.owner,isAdmin=admins.includes(u);
    const label=(u===me?" (du)":"")+(isOwner?" · Ersteller":isAdmin?" · Admin":"")+(quiet?" · stumm":"");
    /* Der Ersteller ist unantastbar; andere Admins kann nur er verwalten */
    const may=mod&&u!==me&&!isOwner&&(owner||!isAdmin);
    const buttons=may?[
      button(quiet?"Laut":"Stumm",u+"m",async()=>{
        const set=()=>{const now=without(st.info.muted||[],u);return api.fs.updateDoc(groupRef(),{muted:quiet?now:[...now,u]})};
        if(quiet)return set();
        ask(name+" stummschalten?","Die Person kann mitlesen, aber nichts mehr schreiben.","Ja, stumm",set)}),
      button("Kicken",u+"k",async()=>ask(name+" kicken?","Die Person fliegt raus, kann mit dem Link aber wieder beitreten.","Ja, kicken",async()=>{
        const now=st.info.admins||[];
        if(now.includes(u))await api.fs.updateDoc(groupRef(),{admins:without(now,u)});
        await api.fs.deleteDoc(memberRef(u))})),
      button("Bannen",u+"b",async()=>ask(name+" bannen?","Die Person fliegt raus und kommt nicht wieder rein, bis sie entbannt wird.","Ja, bannen",async()=>{
        const now=st.info.admins||[],change={banned:{...st.info.banned,[u]:name}};
        if(now.includes(u))change.admins=without(now,u);
        await api.fs.updateDoc(groupRef(),change);await api.fs.deleteDoc(memberRef(u))}))
    ]:[];
    if(owner&&u!==me)buttons.push(isAdmin
      ?button("Admin entziehen",u+"a",()=>api.fs.updateDoc(groupRef(),{admins:without(admins,u)}))
      :button("Zum Admin machen",u+"a",async()=>ask(name+" zum Admin machen?","Admins können Mitglieder stummschalten, kicken und bannen.","Ja, machen",()=>
        api.fs.updateDoc(groupRef(),{admins:[...without(st.info.admins||[],u),u],muted:without(st.info.muted||[],u)}))));
    return row(name,safe(m.img),label,buttons,statusOf(m));
  });
  if(mod)for(const [u,name] of Object.entries(banned))rows.push(row(String(name),""," · gebannt",[
    button("Entbannen",u+"u",()=>{const rest={...banned};delete rest[u];return api.fs.updateDoc(groupRef(),{banned:rest})})
  ]));
  q("#gPeople").replaceChildren(...rows);
}
function status(){
  const c=chat();
  if(view!=="chat"||!c)return;
  if((state(c.id).info.muted||[]).includes(me))say("Du wurdest in dieser Gruppe stummgeschaltet.");
  else say("");
}
function problem(err){
  const c=String(err&&err.code||"");
  if(/operation-not-allowed|configuration-not-found|admin-restricted/.test(c))say("Die anonyme Anmeldung ist in Firebase noch nicht aktiviert.");
  else if(/permission-denied/.test(c))say("Kein Zugriff. Sind die neuen Zugriffsregeln in Firebase veröffentlicht?");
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
  const p=json("einkaufszettel-v1-profile",{});
  let status="";try{status=localStorage.getItem("einkaufszettel-v1-status")||""}catch(e){}
  return {name:(p.name||"Gast").slice(0,30),img:safe(p.img),status:status.trim().slice(0,60)};
}
const statusOf=m=>typeof m.status==="string"?m.status.slice(0,60):"";
/* nur eingebettete JPEG-Bilder annehmen, keine fremden Adressen */
const safe=img=>typeof img==="string"&&img.length<60000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(img)?img:"";
/* Anlegen nur beim Beitreten, danach nur aktualisieren: sonst käme man nach dem Kicken von selbst zurück */
async function sendProfile(id,joining){
  if(!api)return;
  const p=profile(),s=JSON.stringify(p),st=state(id);
  if(s===st.sent)return;
  const write=data=>(joining?api.fs.setDoc:api.fs.updateDoc)(api.fs.doc(api.db,"groups",id,"members",me),data);
  try{await write(p)}
  catch(e){
    /* alte Firebase-Regeln kennen den Status noch nicht: dann ohne ihn */
    if(!String(e&&e.code).includes("permission-denied"))throw e;
    await write({name:p.name,img:p.img});
  }
  st.sent=s;
}
function show(fresh){
  const st=active?state(active):{raw:[],members:{}};
  const msgs=st.raw.map(m=>{const p=st.members[m.uid]||(st.known||{})[m.uid]||{};return {text:String(m.text),time:m.time,mine:m.uid===me,from:{name:String(p.name||"Gast"),img:safe(p.img)}}});
  dispatchEvent(new CustomEvent("chat-set",{detail:{msgs,fresh}}));
}
function refresh(){ui();status();show(0)}
async function notify(text,name){
  if(!document.hidden||!("Notification" in window)||Notification.permission!=="granted")return;
  try{const reg=await navigator.serviceWorker.ready;reg.showNotification(name,{body:text,icon:"icon-192.png",tag:"chat"})}catch(e){}
}
function unwatch(id){if(live[id])live[id].stops.forEach(f=>f());delete live[id]}
function removed(id){
  const c=chats.find(o=>o.id===id);if(!c)return;
  const name=c.title||"dem Chat";
  unwatch(id);chats=chats.filter(o=>o.id!==id);delete seen[id];delete readAt[id];
  if(active===id){active=chats.length?chats[0].id:"";view="list";menu=false}
  save();refresh();say("Du wurdest aus "+name+" entfernt.");
}
async function watch(id,joining){
  unwatch(id);
  const st=state(id);
  try{
    const {fs,db}=await connect();
    if(joining)await sendProfile(id,true);else sendProfile(id).catch(()=>{});
    st.stops.push(fs.onSnapshot(fs.doc(db,"groups",id,"members",me),snap=>{
      if(!snap.exists()&&!(snap.metadata&&snap.metadata.fromCache))removed(id);
    },()=>{}));
    st.stops.push(fs.onSnapshot(fs.doc(db,"groups",id),snap=>{
      st.info=snap.data()||{};
      const c=chats.find(o=>o.id===id);
      if(c&&c.kind==="group"&&st.info.title){c.title=String(st.info.title).slice(0,30);save()}
      ui();if(id===active)status();
    },problem));
    st.stops.push(fs.onSnapshot(fs.collection(db,"groups",id,"members"),snap=>{
      st.members={};snap.forEach(d=>st.members[d.id]=st.known[d.id]=d.data());
      const c=chats.find(o=>o.id===id);
      if(c&&c.kind==="direct"&&other(id)){c.title=other(id);save()}
      ui();if(id===active){status();show(0)}
    },problem));
    st.stops.push(fs.onSnapshot(fs.query(fs.collection(db,"groups",id,"messages"),fs.orderBy("time"),fs.limitToLast(100)),snap=>{
      st.raw=snap.docs.map(d=>d.data());
      let fresh=0,last=null;
      for(const m of st.raw){if(m.time>(seen[id]||0)&&m.uid!==me){fresh++;last=m}}
      for(const m of st.raw)seen[id]=Math.max(seen[id]||0,m.time);
      save();ui();
      if(id===active)show(fresh);
      else if(fresh&&!box.classList.contains("open"))show(fresh);
      if(last)notify(String(last.text),String((st.members[last.uid]||{}).name||"Chat"));
    },problem));
  }catch(err){problem(err)}
}
function askNotify(){
  if("Notification" in window&&Notification.permission==="default")Notification.requestPermission().then(ui,()=>{});
}
function open(entry){
  if(!chats.some(c=>c.id===entry.id))chats.push(entry);
  active=entry.id;save();go("chat");watch(entry.id,true);
}
const randomCode=n=>{const abc="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";return [...crypto.getRandomValues(new Uint8Array(n))].map(x=>abc[x%abc.length]).join("")};
function create(kind,name){
  askNotify();
  const abc="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const id=[...crypto.getRandomValues(new Uint8Array(24))].map(n=>abc[n%abc.length]).join("");
  say("Verbinde …");
  connect().then(async({fs,db})=>{
    const data={owner:me,created:Date.now(),kind};
    if(kind==="group")data.title=name;
    await fs.setDoc(fs.doc(db,"groups",id),data);
    open({id,kind,title:kind==="group"?name:""});
  }).catch(problem);
}
async function join(id){
  if(chats.some(c=>c.id===id)){active=id;save();go("chat");return true}
  say("Verbinde …");
  try{
    const {fs,db}=await connect();
    const ref=fs.doc(db,"groups",id),snap=await fs.getDoc(ref);
    if(!snap.exists()){say("Diesen Chat gibt es nicht. Prüfe den Link.");return false}
    const d=snap.data(),kind=d.kind==="direct"?"direct":"group";
    if(d.banned&&d.banned[me]){say("Du wurdest aus diesem Chat gebannt.");return false}
    if(kind==="direct"&&d.owner!==me&&d.guest!==me){
      if(d.guest){say("Dieser Einzelchat ist schon belegt.");return false}
      await fs.updateDoc(ref,{guest:me});
    }
    open({id,kind,title:kind==="group"?String(d.title||"Gruppe").slice(0,30):""});
    return true;
  }catch(err){problem(err);return false}
}
const link=()=>location.origin+location.pathname+"#g="+active;
const codeFrom=t=>{const m=String(t).match(/#g=([A-Za-z0-9]{20,40})/)||String(t).trim().match(/^([A-Za-z0-9]{20,40})$/);return m?m[1]:""};
q("#gDirect").onclick=()=>create("direct","");
q("#gMake").onsubmit=e=>{
  e.preventDefault();
  const name=q("#gName").value.trim().slice(0,30);
  if(!name){say("Gib der Gruppe zuerst einen Namen.");q("#gName").focus();return}
  q("#gName").value="";create("group",name);
};
q("#gJoin").onsubmit=async e=>{
  e.preventDefault();
  const short=q("#gCode").value.replace(/\s/g,"");
  if(/^[A-Za-z0-9]{6}$/.test(short)){askNotify();q("#gCode").value="";dispatchEvent(new CustomEvent("code-redeem",{detail:{code:short}}));return}
  const id=codeFrom(q("#gCode").value);
  if(!id){say("Das ist kein gültiger Code.");return}
  askNotify();
  if(await join(id))q("#gCode").value="";
};
q("#gBack").onclick=()=>go(view==="members"||view==="edit"?"chat":"list");
q("#gPlus").onclick=()=>go("new");
q("#gDots").onclick=()=>{menu=!menu;ui()};
q("#gName2").onclick=()=>{if(view==="chat"&&chat().kind==="group")go("members")};
/* Einladen läuft über konto-online.js: erst wählen wofür, dann Code */
const invite=()=>{menu=false;ui();dispatchEvent(new CustomEvent("invite-open",{detail:{chat:active,full:chat().kind==="direct"&&!!other(active)}}))};
addEventListener("chat-info",e=>{e.detail.chats=chats.map(c=>({id:c.id,title:plain(c),kind:c.kind,mod:c.kind==="direct"||isMod(c.id),free:c.kind==="direct"&&state(c.id).info.owner===me&&!state(c.id).info.guest&&!other(c.id)}))});
addEventListener("chat-new",e=>{
  e.detail.done=(async()=>{
    const {fs,db}=await connect(),id=randomCode(24),{kind,name}=e.detail;
    const data={owner:me,created:Date.now(),kind};
    if(kind==="group")data.title=name;
    await fs.setDoc(fs.doc(db,"groups",id),data);
    open({id,kind,title:kind==="group"?name:""});return id;
  })();
});
addEventListener("chat-join",e=>{
  if(!box.classList.contains("open"))document.getElementById("chatBtn").click();
  e.detail.done=join(e.detail.id);
});
q("#gInvite").onclick=q("#gAsk2").onclick=invite;
q("#gNotify").onclick=()=>{menu=false;ui();askNotify()};
q("#gWho").onclick=()=>go("members");
q("#gEdit").onclick=()=>go("edit");
q("#gPick").onclick=()=>q("#gFile").click();
q("#gNoPic").onclick=()=>{draft="";preview()};
q("#gFile").onchange=()=>{
  const file=q("#gFile").files[0];if(!file)return;
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{
    /* quadratisch zuschneiden und klein speichern */
    const c=document.createElement("canvas"),side=Math.min(img.width,img.height);c.width=c.height=160;
    c.getContext("2d").drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,160,160);
    draft=c.toDataURL("image/jpeg",.8);URL.revokeObjectURL(url);preview();
  };
  img.onerror=()=>{URL.revokeObjectURL(url);say("Dieses Bild kann ich nicht lesen.")};
  img.src=url;q("#gFile").value="";
};
q("#gForm").onsubmit=async e=>{
  e.preventDefault();
  const name=q("#gTitle").value.trim().slice(0,30),id=active;
  if(!name){say("Gib der Gruppe einen Namen.");return}
  say("Speichere …");
  try{const {fs,db}=await connect();await fs.updateDoc(fs.doc(db,"groups",id),{title:name,img:draft});go("chat")}
  catch(err){problem(err)}
};
q("#gLeave").onclick=()=>{
  menu=false;ui();
  const old=active;
  ask("Chat verlassen?","Er verschwindet aus deiner Liste. Zurück kommst du nur mit dem Einladungslink.","Ja, verlassen",async()=>{
    unwatch(old);chats=chats.filter(c=>c.id!==old);delete seen[old];delete readAt[old];
    active=chats.length?chats[0].id:"";save();go("list");
    try{const {fs,db}=await connect();await fs.deleteDoc(fs.doc(db,"groups",old,"members",me))}catch(e){}
  });
};
addEventListener("chat-out",e=>{
  const id=active;
  if(!id)return;
  e.detail.handled=true;
  const text=e.detail.text.slice(0,500);
  connect().then(({fs,db})=>fs.addDoc(fs.collection(db,"groups",id,"messages"),{uid:me,text,time:Date.now()})).catch(problem);
});
new MutationObserver(()=>{if(box.classList.contains("open"))ui();else if(view!=="list"){view="list";menu=false;say("")}}).observe(box,{attributes:true,attributeFilter:["class"]});
setInterval(()=>chats.forEach(c=>sendProfile(c.id).catch(()=>{})),3000);
const invited=(location.hash.match(/^#g=([A-Za-z0-9]{20,40})$/)||[])[1];
refresh();
/* nach dem Anmelden mit anderem Konto den bisherigen Chats wieder beitreten */
const rejoin=read("einkaufszettel-v1-rejoin");write("einkaufszettel-v1-rejoin","");
Promise.all(chats.map(c=>watch(c.id,!!rejoin))).then(()=>{
  if(!invited||chats.some(c=>c.id===invited))return;
  history.replaceState(null,"",location.pathname);
  document.getElementById("chatBtn").click();
  go("new");
  q("#gCode").value=location.origin+location.pathname+"#g="+invited;
  say("Du wurdest eingeladen. Tippe auf „Beitreten“. Vorher kannst du oben Name und Bild wählen."+
    (matchMedia("(display-mode: standalone)").matches?"":" Nutzt du die App vom Home-Bildschirm? Dann kopier den Link und füg ihn dort im Chat unter ＋ ein."));
});
})();
