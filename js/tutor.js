/* ===================== the teacher: daily plan, placement, homework, exams, listening, speaking ===================== */
const DAY_MS=86400000;
function parseDay(s){const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)}
function daysUntil(day){return Math.round((parseDay(day)-parseDay(today()))/DAY_MS)}
const fmtDay=s=>{const d=parseDay(s);return ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"][d.getDay()]+" "+d.getDate()+"."+(d.getMonth()+1)};
const fmtDue=iso=>{const d=new Date(iso);return fmtDay(dkey(d))+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---- items for special rounds ---- */
function topicsItems(topics,n){
  topics=topics.filter(k=>topicById(k));if(!topics.length)return mixedItems(n);
  const per=Math.ceil(n/topics.length)+1,out=[],seen=new Set();
  topics.forEach(k=>itemsFor(k,per).forEach(it=>{if(!seen.has(it.id)){seen.add(it.id);out.push(it)}}));
  return shuffle(out).slice(0,n);
}
function examItems(id,n){const ex=(state.exams||[]).find(e=>e.id===id);return topicsItems(ex?ex.topics:GRAMMAR,n)}
function placementItems(){
  const out=[];
  GRAMMAR.forEach((k,i)=>{const its=itemsFor(k,i<9?1:2);its.forEach(it=>{it.noSrs=1;out.push(it)})});
  return out;
}
function listenItems(n){
  const pool=GRAMMAR.filter(k=>GEN[k]),out=[],seen=new Set();let g=0;
  while(out.length<n&&g++<300){const it=normItem(GEN[pick(pool)]());if(it.t==="fill"&&!seen.has(it.id)){seen.add(it.id);it.aud=1;out.push(it)}}
  return out;
}
function speakItems(n){
  const ex=[];TOPICS.forEach(t=>(t.lesson.ex||[]).forEach(([en,he])=>{if(en.split(" ").length<=12)ex.push([en,he,t.id])}));
  const prefer=ex.filter(x=>(mastery(x[2]).n||0)>0);
  const src=shuffle(prefer.length>=n?prefer:ex).slice(0,n);
  return src.map(([en,he])=>({k:"speak",t:"say",say:en,he,id:"s"+hashId({k:"speak",t:"say",q:en}),noSrs:1,ex:`${E(en)} = ${esc(he)}`}));
}

/* ---- speech recognition (optional; Chrome on Android sends audio to Google's service) ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const canListen=!!SR;
function sayScore(target,heard){
  const tw=norm(target).replace(/[^a-z' ]/g,"").split(" ").filter(Boolean),hw=norm(heard||"").replace(/[^a-z' ]/g,"").split(" ").filter(Boolean);
  if(!tw.length)return 0;let m=0;const used=new Array(hw.length).fill(false);
  tw.forEach(w=>{const j=hw.findIndex((h,i)=>!used[i]&&(h===w||(w.length>3&&lev(h,w)<=1)));if(j>=0){used[j]=true;m++}});
  return m/tw.length;
}
function listenOnce(cb){
  if(!SR)return;const q=quiz,i=q.i,it=q.items[i];
  /* a late result must not be scored against the next sentence, or pull her back to a screen she left */
  const still=()=>quiz===q&&q.i===i&&!q.done&&view.name==="quiz";
  try{
    const r=new SR();r.lang="en-US";r.interimResults=false;r.maxAlternatives=4;
    r.onresult=e=>{if(!still())return;const alts=[...e.results[0]].map(a=>a.transcript);const best=alts.sort((a,b)=>sayScore(it.say,b)-sayScore(it.say,a))[0]||"";q.listening=false;cb(best)};
    r.onerror=e=>{q.listening=false;if(!still())return;toast(e.error==="not-allowed"?"צריך לאשר גישה למיקרופון":"לא שמעתי. נסי שוב");renderQuiz()};
    r.onend=()=>{if(q.listening){q.listening=false;if(still())renderQuiz()}};
    q.listening=true;renderQuiz();r.start();
  }catch(e){quiz.listening=false;toast("זיהוי הדיבור לא זמין כרגע")}
}

/* ---- homework ---- */
const openHw=()=>(state.hw||[]).filter(h=>!h.done&&!h.deleted).sort((a,b)=>a.due<b.due?-1:1);
function startHw(id){
  const h=state.hw.find(x=>x.id===id);if(!h)return;
  if(h.k==="review"){if(state.mistakes.length)startReview({hw:id,n:h.n});else{h.done=1;h.best=100;h.doneAt=Date.now();touch();cloudHw(h);toast("אין טעויות לחזור עליהן, המשימה סומנה כבוצעה");render()}return}
  startQuiz(h.k,{hw:id,n:h.n});quiz.hwN=h.n;
}
/* ---- exams: plan backwards from the exam date ---- */
const nextExam=()=>(state.exams||[]).filter(e=>!e.deleted&&daysUntil(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1)[0];
function examSchedule(ex){
  const left=daysUntil(ex.date);if(left<0)return [];
  if(left===0)return [{day:ex.date,kind:"today"}];
  const topics=ex.topics.slice().sort((a,b)=>(mastery(a).mastered?1:0)-(mastery(b).mastered?1:0)||mastery(a).acc-mastery(b).acc);
  const out=[];
  for(let i=0;i<left;i++){
    const d=new Date(parseDay(today()).getTime()+i*DAY_MS),day=dkey(d);
    if(i===left-1&&left>1)out.push({day,kind:"mock"});
    else out.push({day,kind:"topic",k:topics[i%topics.length]});
  }
  return out;
}

/* ---- the lesson of the day ---- */
function planSteps(){
  if(state.plan.date!==today())state.plan={date:today(),done:[]};
  const steps=[];
  if(!state.placed)steps.push({key:"placement",icon:"🧭",label:"מבחן מיון קצר",sub:"כ־10 דקות, כדי שאדע מה כבר יודעים",run:()=>startQuiz("placement",{step:"placement"})});
  const hw=openHw()[0];
  if(hw)steps.push({key:"hw:"+hw.id,icon:"📝",label:"שיעורי בית: "+hw.title,sub:"עד "+fmtDue(hw.due),run:()=>startHw(hw.id)});
  const due=state.mistakes.filter(isDue).length;
  if(due)steps.push({key:"review",icon:"🔁",label:`חזרה על ${Math.min(8,due)} טעויות`,sub:"כדי שלא יישכחו",run:()=>startReview({n:8,step:"review"})});
  const ex=nextExam();
  if(ex&&daysUntil(ex.date)<=21){const s=examSchedule(ex)[0];
    if(s&&s.kind==="topic")steps.push({key:"exam:"+ex.id,icon:"📅",label:`הכנה ל${ex.title}: ${topicById(s.k).he}`,sub:`עוד ${daysUntil(ex.date)} ימים למבחן`,run:()=>go("topic",{k:s.k,step:"exam:"+ex.id})});
    if(s&&s.kind==="mock")steps.push({key:"exam:"+ex.id,icon:"📅",label:`מבחן דמה: ${ex.title}`,sub:"המבחן מחר! סימולציה מלאה",run:()=>startQuiz("exam:"+ex.id,{n:20,step:"exam:"+ex.id})});
  }
  /* the topic of the day is picked once, so finishing it completes the lesson */
  if(!state.plan.learn||!topicById(state.plan.learn))state.plan.learn=recommended();
  const k=state.plan.learn;
  if(k!=="voc"){const m=mastery(k);steps.push({key:"learn:"+k,icon:"👑",label:(m.n?"ממשיכים: ":"נושא חדש: ")+topicById(k).he,sub:m.days?"ממשיכים להוכיח שהבנת":"הסבר, דוגמאות ותרגול",run:()=>go("topic",{k,step:"learn:"+k})})}
  /* speaking every day; writing and words take turns */
  const ms=missionOfTheDay();
  steps.push({key:"talk",icon:"🦊",label:"לדבר עם מילו",sub:ms.title+" · כ־3 דקות",run:()=>startTalk(ms,"talk")});
  if(parseDay(today()).getDate()%2)steps.push({key:"write",icon:"✍️",label:"לכתוב כמה משפטים",sub:"בדיקה, תיקון ושיפור",run:()=>startWriting("write")});
  else if(PROFILE.level==="A")steps.push({key:"phon",icon:"🔤",label:"צלילים ואיות",sub:"8 מילים",run:()=>startQuiz("phon",{n:8,step:"phon"})});
  else steps.push({key:"voc",icon:"✨",label:"מילים: חדשות וחזרה",sub:"8 שאלות",run:()=>startQuiz("voc",{n:8,step:"voc"})});
  return steps;
}
function homeTeacher(){
  const steps=planSteps(),done=steps.filter(s=>state.plan.done.includes(s.key)).length,nx=steps.find(s=>!state.plan.done.includes(s.key));
  return `<div class="card teacher stack" style="gap:10px">
    <div class="row" style="justify-content:space-between"><b style="font-size:18px">השיעור של היום</b><span class="pill"><span class="ltr">${done}/${steps.length}</span></span></div>
    <div class="steps">${steps.map(s=>{const d=state.plan.done.includes(s.key);return `<button class="step${d?" done":""}${s===nx?" next":""}" data-step="${esc(s.key)}"><span class="ic">${d?"✓":s.icon}</span><span class="tx"><b>${bidi(s.label)}</b><small>${bidi(s.sub||"")}</small></span></button>`}).join("")}</div>
    ${nx?`<button class="btn wide" id="nextstep">${nx.icon} ${bidi(nx.label)}</button>`:`<div class="done-all">כל הכבוד ${NAME}! השיעור של היום הושלם 👑<br><small class="muted">רוצה עוד? אתגר מהירות או תרגול חופשי למטה.</small></div>`}
  </div>`;
}
function bindTeacher(){
  const steps=planSteps();
  const b=document.getElementById("nextstep");if(b)b.onclick=()=>{const nx=steps.find(s=>!state.plan.done.includes(s.key));if(nx)nx.run()};
  app.querySelectorAll("[data-step]").forEach(el=>el.onclick=()=>{const s=steps.find(x=>x.key===el.dataset.step);if(s)s.run()});
}
function markStep(key){
  if(!key)return;if(state.plan.date!==today())state.plan={date:today(),done:[]};
  if(!state.plan.done.includes(key)){state.plan.done.push(key);
    const steps=planSteps();if(steps.every(s=>state.plan.done.includes(s.key))){queueOverlay(()=>chestOverlay("השיעור של היום הושלם!","תיבת מורה 👑"));
      /* after the activity's own report and the progress itself, so the parents' daily summary includes them */
      setTimeout(async()=>{await pushState();sendEvent({type:"plan_done"})},50)}}
}

/* ---- after every round ---- */
function roundHooks(q){
  const scored=q.res.filter(r=>!r.item.retry&&!r.skip),n=scored.length,c=scored.filter(r=>r.ok).length,pct=q.pct;
  if(q.place){
    const by={};scored.forEach(r=>{const k=r.item.k;(by[k]=by[k]||[0,0])[1]++;if(r.ok)by[k][0]++});
    Object.entries(by).forEach(([k,[cc,nn]])=>state.place[k]=cc/nn);state.placed=1;
  }
  if(q.hw){const h=state.hw.find(x=>x.id===q.hw);if(h){h.tries=(h.tries||0)+1;h.best=Math.max(h.best||0,pct);h.last=pct;
    if(pct>=h.min&&!h.done){h.done=1;h.doneAt=Date.now();q.hwDone=true;markStep("hw:"+h.id)}cloudHw(h)}}
  if(q.step&&!q.hw){
    if(q.step.startsWith("learn:")||q.step.startsWith("exam:")){if(pct>=60||n>=10)markStep(q.step)}else markStep(q.step);
  }
  const mins=Math.max(1,Math.round((Date.now()-q.t0)/60000));
  sendEvent({type:"round",k:q.k,label:roundLabel(q),n,c,pct,mins,fast:q.fast||0,hw:q.hw||null,hwDone:!!q.hwDone,hints:q.usedHint||0});
}
function roundLabel(q){return q.k==="phon"?"צלילים ואיות":q.k==="review"?"חזרה על טעויות":q.k==="mixed"?"תרגול מעורב":q.k==="placement"?"מבחן מיון":q.k==="listen"?"הקשבה":q.k==="speak"?"דיבור":q.k.startsWith("exam:")?"הכנה למבחן":(topicById(q.k)||{he:q.k}).he}
function resultsNote(q,pct){
  let h="";
  if(q.hw){const hw=state.hw.find(x=>x.id===q.hw);
    if(hw&&hw.done)h=`<div class="card" style="border:2px solid var(--good)"><b>📝 שיעורי הבית הושלמו!</b><br><span class="muted">${esc(hw.title)} · <span class="ltr">${pct}%</span></span></div>`;
    else if(hw)h=`<div class="card" style="border:2px solid var(--warn)"><b>📝 עוד לא עברת את הרף (${hw.min}%)</b><br><span class="muted">קיבלת <span class="ltr">${pct}%</span>. הטעויות נכנסו לחזרה. עוד סבב, ואת שם!</span></div>`;}
  if(q.place){
    const weak=GRAMMAR.filter(k=>state.place[k]!=null&&state.place[k]<.5).map(k=>topicById(k).he);
    h+=`<div class="card"><b>🧭 מבחן המיון הושלם</b><br><span class="muted">${weak.length?`נתחיל מהנושאים שצריכים חיזוק: ${esc(weak.slice(0,4).join(", "))}`:"מצוין! נתקדם מהר בנושאים המוכרים."}</span></div>`;}
  if(q.fast>=3)h+=`<div class="card" style="font-size:15px">⏱️ ענית על ${q.fast} שאלות ממש מהר. כדאי לקרוא את כל המשפט לפני שעונים.</div>`;
  return h;
}
function masteredOverlay(k){
  const t=topicById(k);sfx("lvl");confetti(160,.4);sendEvent({type:"mastered",k,label:t.he});
  modal(`${CROWN.replace('class="crown"','style="width:96px;height:96px"')}<h2>כתר חדש!</h2><p style="font-size:19px;font-weight:700;color:var(--accent)">שלטת ב${esc(t.he)}</p><p class="muted">85% ומעלה בשני ימים שונים. הנושא יחזור מדי פעם בחזרות כדי שלא יישכח.</p><button class="btn wide" id="okm">יש!</button>`,
    l=>l.querySelector("#okm").onclick=nextOverlay);
}

/* ---- screens: homework & exams (shared by Lily and parents) ---- */
const TOPIC_OPTS=()=>[...GRAMMAR,"voc","read","mixed","review"].map(k=>[k,k==="mixed"?"תרגול מעורב":k==="review"?"חזרה על טעויות":topicById(k).he]);
function topicSelect(id,val){return `<select id="${id}" class="inp">${TOPIC_OPTS().map(([k,he])=>`<option value="${k}"${k===val?" selected":""}>${esc(he)}</option>`).join("")}</select>`}
function renderHomework(){
  const parent=isParentDevice(),open=openHw(),done=(state.hw||[]).filter(h=>h.done&&!h.deleted).slice(-8).reverse();
  const def=new Date(Date.now()+2*DAY_MS);def.setHours(18,0,0,0);
  app.innerHTML=`
  <div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button><h1>שיעורי בית</h1><span></span></div>
  <div class="stack">
    ${open.length?open.map(h=>{const late=new Date(h.due)<new Date();return `<div class="card hwc${late?" late":""}"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>${esc(h.title)}</b><br><small class="muted">${esc((TOPIC_OPTS().find(x=>x[0]===h.k)||[0,h.k])[1])} · ${h.n} שאלות · רף ${h.min}%</small><br><small class="${late?"bad":"muted"}">${late?"עבר המועד: ":"עד "}${fmtDue(h.due)}</small>${h.best?`<br><small>הכי טוב עד עכשיו: <span class="ltr">${h.best}%</span></small>`:""}</div>
      <div class="stack" style="gap:6px">${parent?"":`<button class="btn" data-hw="${h.id}" style="min-height:42px;padding:6px 14px">התחילי</button>`}<button class="linkbtn" data-del="${h.id}">מחיקה</button></div></div></div>`}).join(""):`<div class="card" style="text-align:center">אין שיעורי בית פתוחים 🎉</div>`}
    <details class="card"${open.length?"":" open"}><summary><b>${parent?"הוספת שיעורי בית ל"+esc(NAME):"הוספת שיעורי בית מבית הספר"}</b></summary>
      <div class="form">
        <label>מה צריך לעשות<input id="ht" class="inp" placeholder="למשל: תרגול Present Perfect" maxlength="60"></label>
        <label>נושא${topicSelect("hk","pf")}</label>
        <div class="row" style="gap:8px"><label style="flex:1">מספר שאלות<input id="hn" class="inp" type="number" min="5" max="40" value="15"></label><label style="flex:1">רף מעבר %<input id="hm" class="inp" type="number" min="50" max="100" value="85"></label></div>
        <label>עד מתי<input id="hd" class="inp" type="datetime-local" value="${dkey(def)}T18:00"></label>
        <button class="btn" id="hadd">הוספה</button>
      </div></details>
    ${done.length?`<h3>הושלמו</h3>${done.map(h=>`<div class="mitem"><b>✓ ${esc(h.title)}</b> <small class="muted">${h.best}%</small></div>`).join("")}`:""}
  </div>`;
  document.getElementById("back").onclick=()=>go(parent?"pdash":"home");
  app.querySelectorAll("[data-hw]").forEach(b=>b.onclick=()=>startHw(b.dataset.hw));
  app.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const h=state.hw.find(x=>x.id===b.dataset.del);if(h&&confirm("למחוק את המשימה?")){h.deleted=1;touch();cloudHw(h);renderHomework()}});
  document.getElementById("hadd").onclick=()=>{
    const title=document.getElementById("ht").value.trim(),k=document.getElementById("hk").value,n=Math.max(5,Math.min(40,+document.getElementById("hn").value||15)),min=Math.max(50,Math.min(100,+document.getElementById("hm").value||85)),dv=document.getElementById("hd").value;
    if(!dv){toast("בחרי תאריך ושעה");return}
    const h={id:uid(),title:title||(TOPIC_OPTS().find(x=>x[0]===k)||[0,k])[1],k,n,min,due:new Date(dv).toISOString(),by:parent?"parent":"lily",created:Date.now(),done:0,best:0};
    state.hw.push(h);touch();cloudHw(h);toast("המשימה נוספה");renderHomework();
  };
}
function renderExams(){
  const parent=isParentDevice(),list=(state.exams||[]).filter(e=>!e.deleted&&daysUntil(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1);
  app.innerHTML=`
  <div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button><h1>מבחנים</h1><span></span></div>
  <div class="stack">
    <p class="muted">מכניסים תאריך ונושאים, והאפליקציה בונה תוכנית יום אחרי יום עד המבחן: כל יום נושא אחר (מהחלש לחזק), ויום לפני — מבחן דמה.</p>
    ${list.map(ex=>{const sc=examSchedule(ex);return `<div class="card stack" style="gap:8px"><div class="row" style="justify-content:space-between"><b>📅 ${esc(ex.title)}</b><small>${fmtDay(ex.date)} · ${daysUntil(ex.date)===0?"היום!":`עוד ${daysUntil(ex.date)} ימים`}</small></div>
      <div class="sched">${sc.map(s=>`<div class="srow${s.day===today()?" now":""}"><span>${fmtDay(s.day)}</span><span>${s.kind==="today"?"בהצלחה במבחן! 🍀":s.kind==="mock"?"מבחן דמה (20 שאלות)":esc(topicById(s.k).he)}</span></div>`).join("")}</div>
      <div class="row" style="gap:8px">${parent?"":`<button class="btn" data-mock="${ex.id}" style="min-height:42px">מבחן דמה עכשיו</button>`}<button class="linkbtn" data-dex="${ex.id}">מחיקה</button></div></div>`}).join("")}
    <details class="card"${list.length?"":" open"}><summary><b>הוספת מבחן</b></summary>
      <div class="form">
        <label>שם המבחן<input id="et" class="inp" placeholder="למשל: מבחן באנגלית יחידה 3" maxlength="50"></label>
        <label>תאריך<input id="ed" class="inp" type="date" min="${today()}"></label>
        <b>על מה המבחן?</b>
        <div class="checks">${[...GRAMMAR,"voc","read"].map(k=>`<label class="chk"><input type="checkbox" value="${k}">${esc(topicById(k).he)}</label>`).join("")}</div>
        <button class="btn" id="eadd">בניית תוכנית</button>
      </div></details>
  </div>`;
  document.getElementById("back").onclick=()=>go(parent?"pdash":"home");
  app.querySelectorAll("[data-mock]").forEach(b=>b.onclick=()=>startQuiz("exam:"+b.dataset.mock,{n:20}));
  app.querySelectorAll("[data-dex]").forEach(b=>b.onclick=()=>{const e=state.exams.find(x=>x.id===b.dataset.dex);if(e&&confirm("למחוק את המבחן?")){e.deleted=1;touch();cloudExam(e);renderExams()}});
  document.getElementById("eadd").onclick=()=>{
    const title=document.getElementById("et").value.trim()||"מבחן באנגלית",date=document.getElementById("ed").value,topics=[...app.querySelectorAll(".checks input:checked")].map(x=>x.value);
    if(!date||daysUntil(date)<0){toast("בחרי תאריך עתידי");return}
    if(!topics.length){toast("סמני לפחות נושא אחד");return}
    const e={id:uid(),title,date,topics,by:parent?"parent":"lily",created:Date.now()};
    state.exams.push(e);touch();cloudExam(e);toast("התוכנית נבנתה!");renderExams();
  };
}
