/* ===================== cloud: family pairing, sync, push notifications, parent dashboard ===================== */
const API_BASE=(()=>{try{return localStorage.getItem("lily-api")||window.LILY_API||""}catch(e){return window.LILY_API||""}})();
const CK="lily-cloud";
let cloud={};try{cloud=JSON.parse(localStorage.getItem(CK)||"{}")||{}}catch(e){cloud={}}
let cloudInfo=null,cloudStatus=API_BASE?"idle":"off",stTimer=0;
const saveCloud=()=>{try{localStorage.setItem(CK,JSON.stringify(cloud))}catch(e){}};
const isParentDevice=()=>cloud.role==="parent";
const paired=()=>!!(API_BASE&&cloud.token);

async function call(path,method,body){
  const r=await fetch(API_BASE+path,{method:method||"GET",headers:{"content-type":"application/json",...(cloud.token?{authorization:"Bearer "+cloud.token}:{})},body:body?JSON.stringify(body):undefined});
  const j=await r.json().catch(()=>({}));
  if(r.status===401){cloud={};saveCloud();cloudStatus="off"}
  if(!r.ok)throw Object.assign(new Error(j.error||"http"),{status:r.status,body:j});
  return j;
}

/* ---- compact summary for the server's scheduled reminders and reports ---- */
function summary(){
  const days={};Object.keys(state.days).sort().slice(-21).forEach(d=>days[d]=state.days[d]);
  const mast={};Object.entries(state.mast||{}).forEach(([k,m])=>{if(m.at)mast[k]={at:m.at}});
  const topics={};Object.entries(state.topics||{}).forEach(([k,t])=>topics[k]={hist:t.hist});
  return {days,mast,topics,mistakes:new Array(Math.min(state.mistakes.length,200)).fill(0)};
}
function cloudQueue(){if(!paired()||isParentDevice())return;clearTimeout(stTimer);stTimer=setTimeout(pushState,2500)}
async function pushState(){
  if(!paired()||isParentDevice())return;
  try{await call("/api/state","PUT",{state,summary:summary()});cloudStatus="ok";cloud.last=Date.now();saveCloud();flushEvents()}catch(e){cloudStatus="warn"}
}
function mergeList(local,remote){
  const by={};(local||[]).forEach(x=>by[x.id]=x);
  (remote||[]).forEach(r=>{const l=by[r.id];by[r.id]=l?{...l,...r,done:l.done||r.done,deleted:l.deleted||r.deleted,best:Math.max(l.best||0,r.best||0)}:r});
  return Object.values(by).map(x=>{const y={...x};delete y.kind;return y});
}
async function cloudPull(){
  if(!paired())return false;
  try{
    const j=await call("/api/sync");cloudInfo=j;cloudStatus="ok";
    let changed=false;
    const rs=j.stateRaw?JSON.parse(j.stateRaw):null;
    if(isParentDevice()){ if(rs){state=Object.assign(fresh(),rs);changed=true} }
    else if(rs&&(rs.updatedAt||0)>(state.updatedAt||0)){state=Object.assign(fresh(),rs);saveLocal();applySkin();changed=true}
    const hw=mergeList(state.hw,j.hw),ex=mergeList(state.exams,j.exams);
    if(JSON.stringify(hw)!==JSON.stringify(state.hw)||JSON.stringify(ex)!==JSON.stringify(state.exams)){state.hw=hw;state.exams=ex;changed=true;if(!isParentDevice())saveLocal()}
    if(!isParentDevice()){
      (state.hw||[]).filter(h=>!(j.hw||[]).some(r=>r.id===h.id)).forEach(cloudHw);
      (state.exams||[]).filter(e=>!(j.exams||[]).some(r=>r.id===e.id)).forEach(cloudExam);
      if(!rs||(state.updatedAt||0)>(rs.updatedAt||0))pushState();
    }
    return changed;
  }catch(e){cloudStatus="warn";return false}
}
async function cloudHw(h){if(paired())try{const j=await call("/api/item","POST",{kind:"hw",item:h});Object.assign(h,j.item);delete h.kind}catch(e){}}
async function cloudExam(e){if(paired())try{await call("/api/item","POST",{kind:"exam",item:e})}catch(err){}}
function sendEvent(ev){
  if(!paired()||isParentDevice())return;
  try{const q=JSON.parse(localStorage.getItem("lily-ev")||"[]");q.push(ev);localStorage.setItem("lily-ev",JSON.stringify(q.slice(-30)))}catch(e){}
  flushEvents();
}
let flushing=false;
async function flushEvents(){
  if(flushing||!paired())return;flushing=true;
  try{let q=JSON.parse(localStorage.getItem("lily-ev")||"[]");
    while(q.length){await call("/api/event","POST",q[0]);q.shift();localStorage.setItem("lily-ev",JSON.stringify(q))}}catch(e){}
  flushing=false;
}

/* ---- push notifications ---- */
const canPush=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const b64ToU8=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");const raw=atob(s+"===".slice((s.length+3)%4));return Uint8Array.from(raw,c=>c.charCodeAt(0))};
async function shareAuthWithSW(){try{const c=await caches.open("lily-auth");await c.put("/__auth",new Response(JSON.stringify({token:cloud.token,api:API_BASE})))}catch(e){}}
async function enablePush(){
  if(!canPush()){toast("הדפדפן הזה לא תומך בהתראות");return false}
  if(!paired()){toast("קודם צריך לחבר את המכשיר למשפחה");return false}
  const perm=await Notification.requestPermission();
  if(perm!=="granted"){toast("ההתראות נחסמו. אפשר לאשר בהגדרות הדפדפן");return false}
  try{
    const reg=await navigator.serviceWorker.ready,{key}=await call("/api/vapid");
    let sub=await reg.pushManager.getSubscription();
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(key)});
    await shareAuthWithSW();await call("/api/push","POST",{sub:sub.toJSON()});
    cloud.push=1;saveCloud();toast("ההתראות הופעלו 🔔");return true;
  }catch(e){toast("לא הצלחתי להפעיל התראות");return false}
}
async function testPush(){try{const j=await call("/api/test-push","POST",{});toast(j.ok?"נשלחה התראת בדיקה":"השליחה נכשלה. נסו להפעיל שוב")}catch(e){toast("אין חיבור לשרת")}}

/* ---- pairing ---- */
function pairOverlay(mode){
  if(!API_BASE){toast("השרת עוד לא מחובר");return}
  if(mode==="create") modal(`<h2>חיבור משפחתי</h2><p class="muted">יוצרים חשבון משפחה. הטלפון הזה יהיה טלפון של הורה.</p>
    <div class="form" style="text-align:right"><label>שם הילדה<input id="pk" class="inp" value="${esc(NAME)}" maxlength="20"></label>
    <label>קוד הורה (4–8 ספרות, לכניסת הורה נוסף)<input id="pp" class="inp" inputmode="numeric" maxlength="8" autocomplete="new-password"></label>
    <label>מיילים לדוח השבועי (מופרדים בפסיק, לא חובה)<input id="pe" class="inp ltr-in" dir="ltr" placeholder="name@gmail.com, name2@gmail.com"></label>
    <button class="btn wide" id="pgo">יצירה</button><button class="btn ghost wide" id="px">ביטול</button></div>`,l=>{
      l.querySelector("#px").onclick=nextOverlay;
      l.querySelector("#pgo").onclick=async()=>{const pin=l.querySelector("#pp").value.trim();if(!/^\d{4,8}$/.test(pin)){toast("קוד הורה: 4–8 ספרות");return}
        try{const j=await call("/api/family","POST",{kid:l.querySelector("#pk").value.trim(),pin,emails:l.querySelector("#pe").value.split(/[,\s]+/).filter(Boolean)});
          cloud={token:j.token,role:"parent",code:j.code};saveCloud();await cloudPull();
          l.querySelector(".modal").innerHTML=`<h2>החשבון נוצר ✓</h2><p>בטלפון של ${esc(NAME)}: פותחים את האפליקציה ← לשונית "להורה" ← "חיבור עם קוד", ומקלידים:</p><div class="code ltr">${esc(j.code)}</div><button class="btn wide" id="pok">מעולה</button>`;
          l.querySelector("#pok").onclick=()=>{nextOverlay();go("pdash")};
        }catch(e){toast("היצירה נכשלה. בדקו חיבור לאינטרנט")}};
    });
  else modal(`<h2>חיבור עם קוד</h2><div class="form" style="text-align:right"><label>קוד המשפחה<input id="pc" class="inp ltr-in" dir="ltr" maxlength="12" autocapitalize="characters"></label>
    <div class="row" style="gap:8px"><label class="chk"><input type="radio" name="pr" value="kid" checked>אני ${esc(NAME)}</label><label class="chk"><input type="radio" name="pr" value="parent">אני הורה</label></div>
    <label id="ppl" hidden>קוד הורה<input id="pp" class="inp" inputmode="numeric" maxlength="8" autocomplete="off"></label>
    <button class="btn wide" id="pgo">חיבור</button><button class="btn ghost wide" id="px">ביטול</button></div>`,l=>{
      l.querySelector("#px").onclick=nextOverlay;
      l.querySelectorAll("[name=pr]").forEach(r=>r.onchange=()=>l.querySelector("#ppl").hidden=l.querySelector("[name=pr]:checked").value!=="parent");
      l.querySelector("#pgo").onclick=async()=>{const role=l.querySelector("[name=pr]:checked").value;
        try{const j=await call("/api/join","POST",{code:l.querySelector("#pc").value,role,pin:l.querySelector("#pp").value});
          cloud={token:j.token,role:j.role};saveCloud();
          if(j.role==="kid"){const local=state;await cloudPull();if((local.updatedAt||0)>=(state.updatedAt||0)){state=local;pushState()}}
          else await cloudPull();
          nextOverlay();toast("מחובר ✓");if(j.role==="kid")setTimeout(()=>askPush(),400);render();
        }catch(e){toast(e.status===404?"הקוד לא נמצא":e.status===403?"קוד הורה שגוי":"החיבור נכשל")}};
    });
}
function askPush(){
  if(!canPush()||cloud.push||Notification.permission==="denied")return;
  queueOverlay(()=>modal(`<h2>🔔 להפעיל התראות?</h2><p class="muted">תזכורת לתרגול, שיעורי בית ומבחנים. לכל היותר 3 ביום, ולא בשעות השקט.</p><button class="btn wide" id="py">כן, להפעיל</button><button class="btn ghost wide" id="pn">אחר כך</button>`,
    l=>{l.querySelector("#py").onclick=async()=>{await enablePush();nextOverlay();render()};l.querySelector("#pn").onclick=nextOverlay}));
}

/* ---- the kid-side "parents" tab gets a connection card on top ---- */
function cloudCard(){
  if(!API_BASE)return "";
  if(!paired())return `<div class="card stack" style="gap:8px"><b>🔗 חיבור להורים</b><p class="muted" style="margin:0">כשמחברים, ההורים מקבלים דיווח, ואפשר לקבל שיעורי בית ותזכורות.</p>
    <div class="row wrap" style="gap:8px"><button class="btn" id="cjoin">חיבור עם קוד</button><button class="btn ghost" id="cnew">אני הורה: יצירת חשבון</button></div></div>`;
  const pushOn=cloud.push&&Notification.permission==="granted";
  return `<div class="card stack" style="gap:8px"><b>🔗 מחובר להורים</b><small class="muted">סנכרון אחרון: ${cloud.last?new Date(cloud.last).toLocaleString("he-IL"):"עוד לא"}</small>
    <div class="row wrap" style="gap:8px">${pushOn?`<span class="pill">🔔 התראות פועלות</span><button class="btn ghost" id="ctest" style="min-height:40px">בדיקה</button>`:`<button class="btn" id="cpush">🔔 הפעלת התראות</button>`}<button class="btn ghost" id="cset" style="min-height:40px">שעות תזכורת</button></div></div>`;
}
function bindCloudCard(){
  const b=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
  b("cjoin",()=>pairOverlay("join"));b("cnew",()=>pairOverlay("create"));b("cpush",async()=>{await enablePush();render()});b("ctest",testPush);b("cset",()=>go("settings"));
}

/* ---- parent dashboard (parent phones) ---- */
function renderParentDash(){
  const s=(cloudInfo&&cloudInfo.settings)||{},kidDev=((cloudInfo&&cloudInfo.devices)||[]).filter(d=>d.role==="kid");
  const lastSeen=kidDev.length?Math.max(...kidDev.map(d=>d.seen||0)):0,kidPush=kidDev.some(d=>d.push_ok);
  const ev=((cloudInfo&&cloudInfo.events)||[]).filter(e=>e.type==="round").slice(0,8);
  const open=openHw(),ex=nextExam(),lp=Object.keys(state.days).filter(d=>state.days[d].q).sort().pop();
  renderParent();
  const st=app.querySelector(".stack");
  const top=document.createElement("div");top.className="stack";
  top.innerHTML=`
    <div class="card stack" style="gap:6px"><b style="font-size:18px">לוח הורה: ${esc(s.kidName||NAME)}</b>
      <small>${kidDev.length?`הטלפון של ${esc(s.kidName||NAME)} מחובר · נראה לאחרונה ${lastSeen?new Date(lastSeen).toLocaleString("he-IL"):"—"}`:`<span class="bad">הטלפון של ${esc(s.kidName||NAME)} עוד לא מחובר.</span> קוד המשפחה: <b class="ltr">${esc(cloudInfo&&cloudInfo.code||cloud.code||"")}</b>`}</small>
      ${kidDev.length?`<small>${kidPush?"🔔 ההתראות אצלה פועלות":"<span class='bad'>🔕 ההתראות אצלה כבויות. תזכורות לא יגיעו אליה.</span>"}</small>`:""}
      <small>תרגול אחרון: ${lp?fmtDay(lp):"עוד אין"}</small></div>
    <div class="row wrap" style="gap:8px"><button class="btn" id="dhw">📝 שיעורי בית (${open.length})</button><button class="btn" id="dex" style="--c:var(--gold-deep)">📅 מבחנים</button><button class="btn ghost" id="dset">⚙️ הגדרות</button></div>
    ${ex?`<div class="card">📅 <b>${esc(ex.title)}</b> · ${fmtDay(ex.date)} (עוד ${daysUntil(ex.date)} ימים)</div>`:""}
    ${ev.length?`<div class="card stack" style="gap:4px"><h3>פעילות אחרונה</h3>${ev.map(e=>`<div class="row" style="justify-content:space-between;font-size:15px"><span>${esc(e.label||"")}${e.hwDone?" 📝":""}${e.fast>=3?" ⚠️":""}</span><span class="ltr">${e.c}/${e.n} · ${e.mins}′</span></div><small class="muted">${new Date(e.ts).toLocaleString("he-IL")}</small>`).join("")}</div>`:""}
    <div class="row wrap" style="gap:8px">${cloud.push&&"Notification" in window&&Notification.permission==="granted"?`<button class="btn ghost" id="dtest">🔔 בדיקת התראה</button>`:`<button class="btn" id="dpush">🔔 התראות בטלפון שלי</button>`}<button class="btn ghost" id="drep">שליחת דוח שבועי עכשיו</button><button class="btn ghost" id="dsync">רענון</button></div>`;
  st.prepend(top);
  const rs=document.getElementById("reset");if(rs)rs.remove();
  const h=app.querySelector(".top h1");if(h)h.textContent="דוח מלא";
  const b=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
  b("dhw",()=>go("homework"));b("dex",()=>go("exams"));b("dset",()=>go("settings"));b("dpush",async()=>{await enablePush();render()});b("dtest",testPush);
  b("drep",async()=>{try{const j=await call("/api/report-now","POST",{});toast(j.email?"הדוח נשלח (התראה + מייל)":"הדוח נשלח כהתראה")}catch(e){toast("השליחה נכשלה")}});
  b("dsync",async()=>{await cloudPull();renderParentDash();toast("עודכן")});
  const rf=document.getElementById("refresh");if(rf)rf.onclick=async()=>{await cloudPull();renderParentDash();toast("עודכן")};
}

/* ---- settings ---- */
function renderSettings(){
  const s={remind1:"17:00",remind2:"20:00",quietFrom:"21:30",quietTo:"07:00",maxDay:3,noShabbat:false,emails:[],weeklyDay:5,weeklyHour:"12:00",...((cloudInfo&&cloudInfo.settings)||{})},parent=isParentDevice();
  const days=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
  app.innerHTML=`
  <div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button><h1>הגדרות</h1><span></span></div>
  <div class="stack"><div class="card form">
    <b>תזכורת תרגול יומית</b>
    <div class="row" style="gap:8px"><label style="flex:1">ראשונה<input id="s1" class="inp" type="time" value="${s.remind1}"></label><label style="flex:1">שנייה (אם עוד לא תרגלה)<input id="s2" class="inp" type="time" value="${s.remind2}"></label></div>
    ${parent?`<b>שעות שקט</b><div class="row" style="gap:8px"><label style="flex:1">מ־<input id="q1" class="inp" type="time" value="${s.quietFrom}"></label><label style="flex:1">עד<input id="q2" class="inp" type="time" value="${s.quietTo}"></label></div>
    <label>מקסימום התראות ביום ללילי<input id="mx" class="inp" type="number" min="1" max="5" value="${s.maxDay}"></label>
    <label class="chk"><input type="checkbox" id="sh"${s.noShabbat?" checked":""}>בלי התראות בשבת</label>
    <b>דוח שבועי</b><div class="row" style="gap:8px"><label style="flex:1">יום<select id="wd" class="inp">${days.map((d,i)=>`<option value="${i}"${i===+s.weeklyDay?" selected":""}>${d}</option>`).join("")}</select></label><label style="flex:1">שעה<input id="wh" class="inp" type="time" value="${s.weeklyHour}"></label></div>
    <label>מיילים לדוח<input id="em" class="inp ltr-in" dir="ltr" value="${esc((s.emails||[]).join(", "))}"></label>`:""}
    <button class="btn" id="ssave">שמירה</button></div>
    ${parent?`<div class="card"><small>קוד המשפחה (לחיבור מכשיר נוסף): <b class="ltr">${esc(cloudInfo&&cloudInfo.code||cloud.code||"")}</b></small></div>`:""}
    <div class="card"><button class="linkbtn" id="unpair">ניתוק המכשיר הזה מהמשפחה</button></div>
  </div>`;
  document.getElementById("back").onclick=()=>go(parent?"pdash":"parent");
  document.getElementById("ssave").onclick=async()=>{
    const v=id=>document.getElementById(id).value;
    try{
      const j=parent?await call("/api/settings","POST",{remind1:v("s1"),remind2:v("s2"),quietFrom:v("q1"),quietTo:v("q2"),maxDay:+v("mx"),noShabbat:document.getElementById("sh").checked,weeklyDay:+v("wd"),weeklyHour:v("wh"),emails:v("em").split(/[,\s]+/).filter(Boolean)})
        :await call("/api/kid-settings","POST",{remind1:v("s1"),remind2:v("s2")});
      if(cloudInfo)cloudInfo.settings=j.settings;toast("נשמר ✓");
    }catch(e){toast("השמירה נכשלה")}
  };
  document.getElementById("unpair").onclick=async()=>{if(!confirm("לנתק את המכשיר? ההתקדמות נשארת בטלפון."))return;try{await call("/api/push-off","POST",{})}catch(e){}cloud={};saveCloud();cloudInfo=null;toast("נותק");go("home")};
}
