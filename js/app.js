/* ===================== DATA: verbs & contexts ===================== */
const VRAW = `play|plays|playing|played|played
study|studies|studying|studied|studied
watch|watches|watching|watched|watched
cook|cooks|cooking|cooked|cooked
swim|swims|swimming|swam|swum
run|runs|running|ran|run
write|writes|writing|wrote|written
read|reads|reading|read|read
eat|eats|eating|ate|eaten
go|goes|going|went|gone
make|makes|making|made|made
clean|cleans|cleaning|cleaned|cleaned
help|helps|helping|helped|helped
visit|visits|visiting|visited|visited
plan|plans|planning|planned|planned
drive|drives|driving|drove|driven
buy|buys|buying|bought|bought
fix|fixes|fixing|fixed|fixed
dance|dances|dancing|danced|danced
speak|speaks|speaking|spoke|spoken
sit|sits|sitting|sat|sat
take|takes|taking|took|taken
practice|practices|practicing|practiced|practiced
carry|carries|carrying|carried|carried
do|does|doing|did|done
draw|draws|drawing|drew|drawn
sing|sings|singing|sang|sung
cry|cries|crying|cried|cried`;
const V = {};
VRAW.split("\n").forEach(l=>{const [b,s,ing,past,pp]=l.trim().split("|");V[b]={b,s,ing,past,pp}});

const ACT = [["play","basketball"],["play","the piano"],["study","for the test"],["watch","a movie"],["watch","TV"],["cook","dinner"],
 ["swim","in the pool"],["run","in the park"],["write","a story"],["read","a book"],["eat","pizza"],["go","to the mall"],["make","a cake"],
 ["clean","the kitchen"],["help","the new student"],["visit","grandma"],["drive","to work"],["buy","new shoes"],["fix","the bike"],
 ["dance","at the party"],["speak","English"],["sit","in the garden"],["take","photos"],["practice","the guitar"],["carry","heavy bags"],
 ["do","homework"],["draw","pictures"],["sing","in the choir"],["plan","a trip"]];

const SUBJ = [{t:"I",p:"1s"},{t:"You",p:"2"},{t:"He",p:"3s"},{t:"She",p:"3s"},{t:"We",p:"1p"},{t:"They",p:"3p"},
 {t:"My sister",p:"3s"},{t:"My brother",p:"3s"},{t:"Dan and Noa",p:"3p",name:1},{t:"Our teacher",p:"3s"},{t:"My friends",p:"3p"},
 {t:"My parents",p:"3p"},{t:"Tom",p:"3s",name:1}];

/* ===================== helpers ===================== */
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const low=S=>(S.name||S.t==="I")?S.t:S.t[0].toLowerCase()+S.t.slice(1);
const be=p=>p==="1s"?"am":p==="3s"?"is":"are";
const was=p=>(p==="1s"||p==="3s")?"was":"were";
const doo=p=>p==="3s"?"does":"do";
const hav=p=>p==="3s"?"has":"have";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const E=s=>`<bdi class="en">${esc(s)}</bdi>`;
/* isolate every Latin run inside Hebrew text so punctuation stays with its English words */
/* English runs inside Hebrew text are isolated. The split happens on the raw text, before escaping. */
const bidi=s=>String(s).split(/([A-Za-z](?:[A-Za-z0-9 '’.,!?\/+\-–()&;:…_]*[A-Za-z0-9.!?)])?)/).map((p,i)=>{
  if(!(i%2))return esc(p);
  /* punctuation after a single word, or a closing bracket opened in Hebrew, belongs to the Hebrew sentence */
  const m=p.match(/[.!?)]+$/);let tail="";
  if(m&&(!p.includes(" ")||(m[0].includes(")")&&!p.includes("(")))){tail=m[0];p=p.slice(0,-tail.length)}
  return `<bdi dir="ltr"${p.length<26?' class="nw"':""}>${esc(p)}</bdi>${tail}`;
}).join("");
const notOf=x=>({am:"am not",is:"isn't",are:"aren't",was:"wasn't",were:"weren't",do:"don't",does:"doesn't",did:"didn't",has:"hasn't",have:"haven't",will:"won't"})[x];

function subjNote(S){
  if(S.p==="3s") return `${E(S.t)} = גוף שלישי יחיד (he / she / it)`;
  if(S.p==="1s") return `${E("I")} = אני`;
  if(S.p==="2") return `${E("You")} = אתה/את/אתם`;
  return `${E(S.t)} = רבים (we / they)`;
}
function ingNote(v){
  if(v.b==="cry"||v.b==="carry"||v.b==="study"||v.b==="play") return "";
  if(v.ing===v.b+v.b.slice(-1)+"ing") return `איות: ${E(v.b)} ← ${E(v.ing)} — עיצור־תנועה־עיצור בסוף מילה קצרה, לכן מכפילים את האות האחרונה.`;
  if(v.b.endsWith("e")&&v.ing===v.b.slice(0,-1)+"ing") return `איות: ${E(v.b)} ← ${E(v.ing)} — מורידים את ה־${E("e")} לפני ${E("ing")}.`;
  return "";
}
function sNote(v){
  if(v.b==="do") return `${E("do")} ← ${E("does")}.`;
  if(v.s.endsWith("ies")) return `איות: ${E("y")} אחרי עיצור ← ${E("ies")}: ${E(v.s)}.`;
  if(v.s===v.b+"es") return `איות: אחרי ${E("s / sh / ch / x / o")} מוסיפים ${E("es")}: ${E(v.s)}.`;
  return "";
}
function regularPast(v){
  const b=v.b,p=v.past;
  return p===b+"ed"||p===b+"d"||p===b.slice(0,-1)+"ied"||p===b+b.slice(-1)+"ed";
}
function pastNote(v){
  if(!regularPast(v)) return `${E(v.b)} הוא פועל <b>לא סדיר</b>: ${E(v.b)} ← ${E(v.past)}. את הצורה הזו צריך לזכור בעל־פה.`;
  if(v.past===v.b+v.b.slice(-1)+"ed") return `פועל סדיר, עם הכפלה: ${E(v.b)} ← ${E(v.past)}.`;
  if(v.past.endsWith("ied")) return `פועל סדיר: ${E("y")} אחרי עיצור ← ${E("ied")}: ${E(v.past)}.`;
  return `פועל סדיר: מוסיפים ${E("-ed")}: ${E(v.past)}.`;
}
function ppNote(v){
  if(v.pp===v.past&&regularPast(v)) return `פועל סדיר: צורה 3 זהה לעבר — ${E(v.pp)}.`;
  return `צורה 3 של ${E(v.b)} היא ${E(v.pp)} (${E(v.b+" – "+v.past+" – "+v.pp)}).`;
}
function hashId(o){const s=[o.k,o.t,o.q,o.h||"",(o.chips||[]).join("|")].join("~");let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return "i"+(h>>>0).toString(36)}

/* ===================== generators ===================== */
const PS_END=["every day","every morning","every weekend","on Sundays","after school","twice a week"];
const PS_ADV=["usually","always","often","sometimes"];
const PP_END=["right now","now","at the moment"];
const PP_FRONT=["Look!","Listen!"];
const PA_END=["yesterday","last night","last week","two days ago","last summer"];
const NF_END=["tomorrow","next week","tonight","this weekend"];
const PF_END=["many times","twice this week","three times this month"];

function act(){const [b,obj]=pick(ACT);return {v:V[b],obj}}
function subj(filter){let s=pick(SUBJ);if(filter)while(!filter(s))s=pick(SUBJ);return s}

const GEN = {
ps(){
  const {v,obj}=act(),S=subj(),r=Math.random(),three=S.p==="3s";
  if(r<.5){
    const adv=Math.random()<.5;const sig=adv?pick(PS_ADV):pick(PS_END);
    const q=adv?`${S.t} [[${sig}]] ___ ${obj}.`:`${S.t} ___ ${obj} [[${sig}]].`;
    return {k:"ps",t:"fill",q,h:v.b,a:[three?v.s:v.b],subj:S.t,
      ex:`${E(sig)} = שגרה / הרגל ← <b>Present Simple</b>. ${subjNote(S)} ← ${three?`מוסיפים ${E("-s")}: ${E(v.s)}. ${sNote(v)}`:`פועל בסיס בלי ${E("-s")}: ${E(v.b)}.`}`};
  }
  if(r<.78){
    const sig=pick(PS_END),d=doo(S.p);
    return {k:"ps",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:"not "+v.b,a:[`${d} not ${v.b}`],subj:S.t,
      ex:`שלילה ב־<b>Present Simple</b>: ${E(notOf(d))} + פועל בסיס. ${subjNote(S)} ← ${E(notOf(d))}. אחרי ${E("doesn't")} הפועל חוזר לבסיס: ${E("doesn't "+v.b)} ולא ${E("doesn't "+v.s)}.`};
  }
  const sig=pick(PS_END),d=cap(doo(S.p));
  return {k:"ps",t:"mc",q:`___ ${low(S)} ${v.b} ${obj} [[${sig}]]?`,o:[d,d==="Does"?"Do":"Does",S.p==="3s"?"Is":"Are","Did"],
    ex:`שאלה ב־<b>Present Simple</b>: ${E("Do / Does")} + נושא + פועל בסיס. ${subjNote(S)} ← ${E(d)}. ${E("Did")} שייך לעבר.`};
},
pp(){
  const {v,obj}=act(),r=Math.random();
  if(r<.6){
    const front=Math.random()<.35;const S=front?subj(s=>s.p!=="1s"&&s.p!=="2"):subj();
    const sig=front?pick(PP_FRONT):pick(PP_END);const b=be(S.p);
    const q=front?`[[${sig}]] ${S.t} ___ ${obj}.`:`${S.t} ___ ${obj} [[${sig}]].`;
    return {k:"pp",t:"fill",q,h:v.b,a:[`${b} ${v.ing}`],subj:S.t,
      ex:`${E(sig)} = קורה עכשיו ← <b>Present Progressive</b>: ${E("am / is / are + V-ing")}. ${subjNote(S)} ← ${E(b)}. ${ingNote(v)}`};
  }
  if(r<.85){
    const S=subj(),sig=pick(PP_END),b=be(S.p);
    return {k:"pp",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:"not "+v.b,a:[`${b} not ${v.ing}`],subj:S.t,
      ex:`שלילה ב־<b>Present Progressive</b>: ${E("am not / isn't / aren't + V-ing")}. ${subjNote(S)} ← ${E(b+" not "+v.ing)}. ${ingNote(v)}`};
  }
  const S=subj(s=>s.p==="3s"),sig=pick(PP_END);
  return {k:"pp",t:"mc",q:`${S.t} ___ ${obj} [[${sig}]].`,o:[`is ${v.ing}`,v.s,`is ${v.b}`,v.ing],
    ex:`${E(sig)} ← <b>Present Progressive</b> צריך שני חלקים: ${E("is")} וגם ${E(v.ing)}. בלי ${E("is")} או בלי ${E("ing")} — זו טעות.`};
},
qn(){
  const r=Math.random();
  if(r<.3){ // PP yes/no
    const {v,obj}=act(),S=subj(s=>s.t!=="I"),sig=pick(PP_END),b=be(S.p);
    return {k:"qn",t:"order",chips:[cap(b),low(S),v.ing,obj,sig],end:"?",
      ex:`שאלת כן/לא ב־<b>Present Progressive</b>: ${E("Am/Is/Are + Subject + V-ing ?")} — הפועל העוזר ${E(b)} עובר לפני הנושא.`};
  }
  if(r<.55){ // PS yes/no
    const {v,obj}=act(),S=subj(s=>s.t!=="I"),sig=pick(PS_END),d=doo(S.p);
    return {k:"qn",t:"order",chips:[cap(d),low(S),v.b,obj,sig],end:"?",
      ex:`שאלת כן/לא ב־<b>Present Simple</b>: ${E("Do/Does + Subject + V ?")}. ${subjNote(S)} ← ${E(cap(d))}, והפועל נשאר בבסיס: ${E(v.b)}.`};
  }
  if(r<.8){ // WH
    const W=pick([["Where","go","after school","ps"],["What","eat","for breakfast","ps"],["What time","go","to bed","ps"],["How often","visit","grandma","ps"],
      ["Why","study","English","ps"],["What","cook","right now","pp"],["Where","go","now","pp"],["Why","cry","right now","pp"],["What","draw","at the moment","pp"],["Who","help","right now","pp"]]);
    const [wh,vb,tail,tense]=W,v=V[vb],S=subj(s=>s.t!=="I");
    if(tense==="ps"){const d=doo(S.p);
      return {k:"qn",t:"order",chips:[wh,d,low(S),v.b,tail],end:"?",
        ex:`שאלת WH ב־<b>Present Simple</b>: ${E("Wh-word + do/does + Subject + V ?")}. ${subjNote(S)} ← ${E(d)}.`};}
    const b=be(S.p);
    return {k:"qn",t:"order",chips:[wh,b,low(S),v.ing,tail],end:"?",
      ex:`שאלת WH ב־<b>Present Progressive</b>: ${E("Wh-word + am/is/are + Subject + V-ing ?")}. ${subjNote(S)} ← ${E(b)}.`};
  }
  const {v,obj}=act(),S=subj(s=>s.t!=="I");
  if(Math.random()<.5){const sig=pick(PP_END),b=cap(be(S.p));
    return {k:"qn",t:"mc",q:`___ ${low(S)} ${v.ing} ${obj} [[${sig}]]?`,o:[b,b==="Is"?"Are":"Is",cap(doo(S.p)),b==="Is"?"Does":"Do"].filter((x,i,a)=>a.indexOf(x)===i),
      ex:`יש ${E(v.ing)} ← שואלים עם ${E("Am/Is/Are")}. ${subjNote(S)} ← ${E(b)}.`};}
  const sig=pick(PS_END),d=cap(doo(S.p));
  return {k:"qn",t:"mc",q:`___ ${low(S)} ${v.b} ${obj} [[${sig}]]?`,o:[d,d==="Does"?"Do":"Does",cap(be(S.p)),"Did"],
    ex:`הפועל בבסיס (${E(v.b)}) ומילת הסימן ${E(sig)} ← שגרה ← ${E("Do/Does")}. ${subjNote(S)} ← ${E(d)}.`};
},
nf(){
  const {v,obj}=act(),S=subj(),sig=pick(NF_END),b=be(S.p);
  if(Math.random()<.7) return {k:"nf",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:v.b,a:[`${b} going to ${v.b}`,`${b} ${v.ing}`],subj:S.t,
    ex:`${E(sig)} = עתיד קרוב ← <b>Near Future</b>. אפשר ${E(b+" going to "+v.b)} (תכנון) או ${E(b+" "+v.ing)} (סידור קבוע). ${subjNote(S)} ← ${E(b)}.`};
  const S3=subj(s=>s.p==="3s");
  return {k:"nf",t:"mc",q:`${S3.t} ___ ${obj} [[${sig}]].`,o:[`is going to ${v.b}`,`is going to ${v.s}`,`going to ${v.b}`,`are going to ${v.b}`],
    ex:`${E("be going to + V")}: צריך ${E("is")} (בגלל ${E(S3.t)}), ואחרי ${E("to")} פועל בסיס בלי ${E("s")}.`};
},
pa(){
  const {v,obj}=act(),S=subj(),r=Math.random(),sig=pick(PA_END);
  if(r<.55) return {k:"pa",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:v.b,a:[v.past],subj:S.t,
    ex:`${E(sig)} = עבר ← <b>Past Simple</b>. ${pastNote(v)} בעבר אין הבדל בין הגופים.`};
  if(r<.8) return {k:"pa",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:"not "+v.b,a:[`did not ${v.b}`],subj:S.t,
    ex:`שלילה ב־<b>Past Simple</b>: ${E("didn't + V")} בסיס. ה־${E("did")} כבר "לוקח" את העבר, לכן ${E("didn't "+v.b)} ולא ${E("didn't "+v.past)}.`};
  return {k:"pa",t:"mc",q:`___ ${low(S)} ${v.b} ${obj} [[${sig}]]?`,o:["Did",cap(doo(S.p)),S.p==="1s"||S.p==="3s"?"Was":"Were",cap(be(S.p))],
    ex:`${E(sig)} ← עבר. שאלה ב־<b>Past Simple</b>: ${E("Did + Subject + V ?")} — לכל הגופים.`};
},
pg(){
  const {v,obj}=act(),r=Math.random();
  if(r<.45){const S=subj(),w=was(S.p);
    return {k:"pg",t:"fill",q:`[[At 8 o'clock last night]], ${low(S)} ___ ${obj}.`,h:v.b,a:[`${w} ${v.ing}`],subj:S.t,
      ex:`שעה מסוימת בעבר ← <b>Past Progressive</b>: ${E("was / were + V-ing")}. ${subjNote(S)} ← ${E(w)}. ${ingNote(v)}`};}
  if(r<.8){const S=subj(s=>s.t!=="I"),w=was(S.p);
    return {k:"pg",t:"fill",q:`${S.t} ___ ${obj} [[when the phone rang]].`,h:v.b,a:[`${w} ${v.ing}`],subj:S.t,
      ex:`פעולה ארוכה שנקטעה (${E("when the phone rang")}) ← <b>Past Progressive</b>: ${E(w+" "+v.ing)}. הקטיעה עצמה (${E("rang")}) ב־Past Simple.`};}
  const S=subj(),w=was(S.p);
  return {k:"pg",t:"mc",q:`[[At that moment]], ${low(S)} ___ ${obj}.`,o:[`${w} ${v.ing}`,`${w==="was"?"were":"was"} ${v.ing}`,`${be(S.p)} ${v.ing}`,`${w} ${v.b}`],
    ex:`${subjNote(S)} ← ${E(w)}. ${E("I / He / She / It")} ← ${E("was")}; ${E("You / We / They")} ← ${E("were")}. ואחריו תמיד ${E("V-ing")}.`};
},
pf(){
  const {v,obj}=act(),r=Math.random();
  if(r<.45){const S=subj(),h=hav(S.p),sig=pick(PF_END);
    return {k:"pf",t:"fill",q:`${S.t} ___ ${obj} [[${sig}]].`,h:v.b,a:[`${h} ${v.pp}`],subj:S.t,
      ex:`ניסיון / כמות עד עכשיו (${E(sig)}) ← <b>Present Perfect</b>: ${E("have / has + V3")}. ${subjNote(S)} ← ${E(h)}. ${ppNote(v)}`};}
  if(r<.75){const S=subj(),h=hav(S.p);
    return {k:"pf",t:"fill",q:`${S.t} ___ ${obj} [[yet]].`,h:"not "+v.b,a:[`${h} not ${v.pp}`],subj:S.t,
      ex:`${E("yet")} בסוף משפט שלילי ← <b>Present Perfect</b>: ${E(notOf(h)+" + V3")}. ${ppNote(v)}`};}
  const S=subj(s=>s.t!=="I"),h=cap(hav(S.p));
  return {k:"pf",t:"fill",q:`${h} ${low(S)} [[ever]] ___ ${obj}?`,h:v.b,a:[v.pp],
    ex:`${E("ever")} = אי פעם ← <b>Present Perfect</b>. אחרי ${E(h)} באה צורה 3: ${ppNote(v)}`};
},
};

/* ===================== hand-written items ===================== */
// mc: first option is the correct one (shuffled at display)
const HAND = [
// ---- Worksheet 4 & 5 (from class) ----
{k:"ws",t:"order",ask:"דף 4, תרגיל 1: בני שאלת כן/לא",chips:["Is","the plane","landing","right now"],end:"?",ex:`${E("Am/Is/Are + Subject + V-ing ?")} ← ${E("the plane")} יחיד ← ${E("Is")}. מתחילים ב־${E("Is")} ורק אחריו הנושא.`},
{k:"ws",t:"mc",ask:"דף 4, תרגיל 1: בחרי את התרגום",q:"Is the plane landing right now?",heOpts:1,o:["האם המטוס נוחת עכשיו?","האם המטוס נחת עכשיו?","המטוס נוחת עכשיו.","מתי המטוס נוחת?"],ex:`${E("Is ... landing")} ← הווה ושאלה ← "האם ... נוחת". ${E("right now")} = עכשיו.`},
{k:"ws",t:"order",ask:"דף 4, תרגיל 2: בני שאלת WH",chips:["Why","are","they","creating","an illegal factory"],end:"?",ex:`${E("Wh-word + am/is/are + Subject + V-ing ?")} ← ${E("Why are they creating")}. ${E("create")} ← ${E("creating")} (מורידים את ה־${E("e")}).`},
{k:"ws",t:"mc",ask:"דף 4, תרגיל 2: בחרי את התרגום",q:"Why are they creating an illegal factory?",heOpts:1,o:["למה הם מקימים מפעל לא חוקי?","למה הם הקימו מפעל לא חוקי?","הם מקימים מפעל לא חוקי.","איפה הם מקימים מפעל לא חוקי?"],ex:`${E("Why")} = למה. ${E("illegal")} = לא חוקי. ${E("are creating")} = הווה (מקימים/יוצרים).`},
{k:"ws",t:"order",ask:"דף 4, תרגיל 3: בני שאלת כן/לא",chips:["Is","your cousin","cooking","delicious food"],end:"?",ex:`${E("your cousin")} יחיד ← ${E("Is")}. ${E("Is + your cousin + cooking ...?")}`},
{k:"ws",t:"mc",ask:"דף 4, תרגיל 3: בחרי את התרגום",q:"Is your cousin cooking delicious food?",heOpts:1,o:["האם בן הדוד שלך מבשל אוכל טעים?","האם בן הדוד שלך בישל אוכל טעים?","בן הדוד שלך מבשל אוכל טעים.","למה בן הדוד שלך מבשל אוכל טעים?"],ex:`${E("cousin")} = בן דוד / בת דודה. ${E("delicious")} = טעים מאוד.`},
{k:"ws",t:"fill",ask:"דף 4, תרגיל 4",q:"[[Right now]], my cousin ___ to buy shoes on sale.",h:"want",a:["wants"],ex:`מלכודת! יש ${E("right now")}, אבל ${E("want")} הוא <b>פועל מצב</b> (רצון/רגש) ← לא מקבל ${E("ing")}. ${E("my cousin")} = הוא ← ${E("wants")}.`},
{k:"ws",t:"mc",ask:"דף 4, תרגיל 4: בחרי את התרגום",q:"Right now, my cousin wants to buy shoes on sale.",heOpts:1,o:["כרגע בן הדוד שלי רוצה לקנות נעליים במבצע.","כרגע בן הדוד שלי קנה נעליים במבצע.","בן הדוד שלי תמיד קונה נעליים במבצע.","כרגע בן הדוד שלי מוכר נעליים."],ex:`${E("on sale")} = במבצע. ${E("wants to buy")} = רוצה לקנות.`},
{k:"ws",t:"fill",ask:"דף 4, תרגיל 5 (חלק א')",q:"[[Look!]] The chef ___ the soup, but it tastes unpleasant.",h:"taste",a:["is tasting"],ex:`כאן ${E("taste")} = <b>פעולה</b> (השף טועם עם הכף, עכשיו) ← ${E("is tasting")}.`},
{k:"ws",t:"fill",ask:"דף 4, תרגיל 5 (חלק ב')",q:"Look! The chef is tasting the soup, but it ___ unpleasant.",h:"taste",a:["tastes"],ex:`כאן ${E("taste")} = <b>תחושה</b> (איזה טעם יש למרק) ← פועל מצב ← ${E("tastes")}. ${E("it")} ← מוסיפים ${E("s")}.`},
{k:"ws",t:"fill",ask:"דף 4, תרגיל 6",q:"We ___ that adjusting to a new school takes time.",h:"understand",a:["understand"],ex:`${E("understand")} = מחשבה ← פועל מצב ← Present Simple. ${E("We")} ← בלי ${E("s")}: ${E("understand")}.`},
{k:"ws",t:"mc",ask:"דף 4, תרגיל 6: בחרי את התרגום",q:"We understand that adjusting to a new school takes time.",heOpts:1,o:["אנחנו מבינים שהסתגלות לבית ספר חדש לוקחת זמן.","הבנו שמעבר לבית ספר חדש היה קשה.","אנחנו מסתגלים מהר לבית ספר חדש.","אנחנו לא מבינים למה עברנו בית ספר."],ex:`${E("adjusting to")} = הסתגלות ל־. ${E("takes time")} = לוקח זמן.`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 1",q:"I ___ a new habit of studying every afternoon.",h:"develop",a:["am developing"],ex:`תהליך שקורה בתקופה הזו (אני בתהליך של פיתוח הרגל) ← ${E("am developing")}. ${E("every afternoon")} מתאר את הלימוד, לא את ה"פיתוח".`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 2",q:"[[Look!]] The police ___ the cars near the illegal factory.",h:"stop",a:["are stopping"],ex:`${E("Look!")} ← עכשיו. ${E("the police")} באנגלית תמיד <b>רבים</b> ← ${E("are")}. איות: ${E("stop")} ← ${E("stopping")} (מכפילים ${E("p")}).`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 3",q:"She ___ the noise because the market is too crowded.",h:"not enjoy",a:["does not enjoy"],ex:`${E("enjoy")} = רגש/טעם אישי ← Present Simple. ${E("She")} ← ${E("doesn't enjoy")} (אחרי ${E("doesn't")} בלי ${E("s")}).`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 4",q:"___ to get together with your family [[tomorrow]]?",h:"you / plan",a:["are you planning"],ex:`${E("tomorrow")} + תכנון ← Near Future בשאלה: ${E("Are you planning")}. איות: ${E("plan")} ← ${E("planning")}.`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 5",q:"He ___ all the vocabulary words for the quiz.",h:"know",a:["knows"],ex:`${E("know")} = מחשבה/ידיעה ← פועל מצב ← ${E("knows")} (אף פעם לא ${E("knowing")}).`},
{k:"ws",t:"fill",ask:"דף 5, תרגיל 6",q:"[[Tomorrow]], my team and I ___ in the district tournament.",h:"compete",a:["are competing","are going to compete"],ex:`${E("Tomorrow")} + אירוע מתוכנן ← Near Future. ${E("my team and I")} = אנחנו ← ${E("are competing")}. איות: ${E("compete")} ← ${E("competing")}.`},
{k:"ws",t:"mc",ask:"דף 5, תרגיל 6: בחרי את התרגום",q:"Tomorrow, my team and I are competing in the district tournament.",heOpts:1,o:["מחר אני והקבוצה שלי מתחרים בטורניר המחוזי.","אתמול אני והקבוצה שלי התחרינו בטורניר.","אני והקבוצה שלי מתחרים בכל יום.","מחר הקבוצה שלי תצפה בטורניר המחוזי."],ex:`${E("are competing")} + ${E("Tomorrow")} = עתיד קרוב. ${E("district tournament")} = טורניר מחוזי.`},

// ---- Present simple ----
{k:"ps",t:"mc",ask:"בחרי את התרגום",q:"She plays tennis every Sunday.",heOpts:1,o:["היא משחקת טניס בכל יום ראשון.","היא משחקת טניס עכשיו.","היא שיחקה טניס ביום ראשון.","היא תשחק טניס ביום ראשון."],ex:`${E("every Sunday")} = שגרה. ${E("plays")} = משחקת (באופן קבוע).`},
{k:"ps",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"האם היא גרה בחיפה?",o:["Does she live in Haifa?","Is she live in Haifa?","Do she live in Haifa?","Does she lives in Haifa?"],ex:`${E("Does + she + live")} — אחרי ${E("does")} הפועל בלי ${E("s")}.`},
{k:"ps",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"אנחנו לא אוהבים רעש.",o:["We don't like noise.","We aren't liking noise.","We doesn't like noise.","We not like noise."],ex:`${E("like")} פועל מצב ← Present Simple. ${E("We")} ← ${E("don't")}.`},
{k:"ps",t:"mc",ask:"איזה משפט נכון?",q:"",o:["My brother watches TV every evening.","My brother watch TV every evening.","My brother is watch TV every evening.","My brother watchs TV every evening."],ex:`${E("My brother")} = הוא ← ${E("watches")} (אחרי ${E("ch")} מוסיפים ${E("es")}).`},

// ---- Present progressive ----
{k:"pp",t:"mc",ask:"בחרי את התרגום",q:"He is reading a book right now.",heOpts:1,o:["הוא קורא ספר עכשיו.","הוא קורא ספרים כל יום.","הוא קרא ספר.","הוא יקרא ספר."],ex:`${E("is reading")} + ${E("right now")} = קורה עכשיו.`},
{k:"pp",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"מה אתם עושים עכשיו?",o:["What are you doing now?","What do you do now?","What you are doing now?","What are you do now?"],ex:`${E("Wh + are + you + doing")} — הפועל העוזר לפני הנושא, והפועל עם ${E("ing")}.`},
{k:"pp",t:"mc",ask:"איזה משפט נכון?",q:"",o:["Listen! The baby is crying.","Listen! The baby crys.","Listen! The baby is cry.","Listen! The baby crying."],ex:`${E("Listen!")} ← עכשיו ← ${E("is crying")}. שני החלקים חובה.`},
{k:"pp",t:"mc",ask:"מה האיות הנכון?",q:"She is ___ a letter. (write)",o:["writing","writeing","writting","writing's"],ex:`${E("write")} נגמר ב־${E("e")} ← מורידים: ${E("writing")}.`},
{k:"pp",t:"mc",ask:"מה האיות הנכון?",q:"They are ___ in the sea. (swim)",o:["swimming","swiming","swimmming","swimeing"],ex:`${E("swim")}: עיצור־תנועה־עיצור ← מכפילים ${E("m")}: ${E("swimming")}.`},

// ---- Questions & negatives ----
{k:"qn",t:"mc",ask:"מה התשובה הקצרה הנכונה?",q:"Is your sister studying now? — Yes, ___.",o:["she is","she does","she studying","is she"],ex:`שאלו עם ${E("Is")} ← עונים עם ${E("is")}: ${E("Yes, she is.")}`},
{k:"qn",t:"mc",ask:"מה התשובה הקצרה הנכונה?",q:"Do they live near the school? — No, ___.",o:["they don't","they aren't","they doesn't","don't they"],ex:`שאלו עם ${E("Do")} ← עונים עם ${E("don't")}: ${E("No, they don't.")}`},
{k:"qn",t:"mc",ask:"איזו שאלה נכונה?",q:"",o:["Where does your father work?","Where your father works?","Where does your father works?","Where is your father work?"],ex:`${E("Wh + does + Subject + V")} — הפועל בבסיס: ${E("work")}.`},
{k:"qn",t:"order",ask:"בני שאלה",chips:["What","are","you","planning","for the weekend"],end:"?",ex:`${E("Wh + are + you + V-ing ?")}`},
{k:"qn",t:"order",ask:"בני משפט שלילה",chips:["My cousin","doesn't","want","to buy","new shoes"],end:".",ex:`שלילה: נושא + ${E("doesn't")} + פועל בסיס.`},

// ---- Stative ----
{k:"st",t:"fill",q:"I ___ a new phone. Mine is broken.",h:"need",a:["need"],ex:`${E("need")} = צורך ← פועל מצב ← Present Simple: ${E("I need")}.`},
{k:"st",t:"fill",q:"She ___ the answer to question 5.",h:"know",a:["knows"],ex:`${E("know")} = ידיעה ← פועל מצב. ${E("She")} ← ${E("knows")}.`},
{k:"st",t:"fill",q:"This bag ___ to Maya.",h:"belong",a:["belongs"],ex:`${E("belong")} = שייכות ← פועל מצב ← ${E("belongs")}.`},
{k:"st",t:"fill",q:"[[Listen!]] Someone ___ on the door.",h:"knock",a:["is knocking"],ex:`${E("knock")} = פעולה (דפיקה), לא מצב ← ${E("Listen!")} ← ${E("is knocking")}.`},
{k:"st",t:"fill",q:"I ___ this question. Can you help me?",h:"not understand",a:["do not understand"],ex:`${E("understand")} = מחשבה ← פועל מצב ← ${E("I don't understand")}.`},
{k:"st",t:"fill",q:"He ___ two brothers and a sister.",h:"have",a:["has"],ex:`${E("have")} = יש לו (שייכות) ← פועל מצב ← ${E("has")}.`},
{k:"st",t:"fill",q:"They ___ lunch in the cafeteria [[right now]].",h:"have",a:["are having"],ex:`כאן ${E("have lunch")} = אוכלים ארוחה ← פעולה ← ${E("are having")}.`},
{k:"st",t:"fill",q:"This cake ___ amazing!",h:"taste",a:["tastes"],ex:`${E("taste")} כתחושה (איזה טעם יש לעוגה) ← פועל מצב ← ${E("tastes")}.`},
{k:"st",t:"fill",q:"I ___ English is easier than math.",h:"think",a:["think"],ex:`${E("think")} = דעה ("אני סבורה ש...") ← פועל מצב ← ${E("I think")}.`},
{k:"st",t:"fill",q:"Be quiet, please. I ___ about my answer.",h:"think",a:["am thinking"],ex:`${E("think about")} = תהליך חשיבה שקורה עכשיו ← פעולה ← ${E("am thinking")}.`},
{k:"st",t:"fill",q:"[[At the moment]], Dana ___ the blue dress.",h:"prefer",a:["prefers"],ex:`${E("prefer")} = העדפה ← פועל מצב, גם עם ${E("at the moment")} ← ${E("prefers")}.`},
{k:"st",t:"fill",q:"My brother ___ waiting in long lines.",h:"hate",a:["hates"],ex:`${E("hate")} = רגש ← פועל מצב ← ${E("hates")}.`},
{k:"st",t:"mc",q:"",ask:"איזה משפט נכון?",o:["I want pizza now.","I am wanting pizza now.","I wanting pizza now.","I wants pizza now."],ex:`${E("want")} פועל מצב ← לעולם לא ${E("wanting")}, גם עם ${E("now")}.`},
{k:"st",t:"mc",q:"",ask:"איזה משפט נכון?",o:["Do you remember my name?","Are you remembering my name?","Do you remembering my name?","Does you remember my name?"],ex:`${E("remember")} = זיכרון ← פועל מצב ← שאלה עם ${E("Do")}.`},
{k:"st",t:"mc",q:"Why ___ the milk? Is it bad?",o:["are you smelling","do you smell","you smell","are you smell"],ex:`כאן ${E("smell")} = פעולה (מקרבים את האף לחלב) ← ${E("are you smelling")}.`},
{k:"st",t:"mc",q:"Mmm! The cookies ___ wonderful.",o:["smell","are smelling","smells","smelling"],ex:`${E("smell")} כתחושה (איזה ריח יש) ← פועל מצב. ${E("The cookies")} רבים ← ${E("smell")}.`},
{k:"st",t:"mc",ask:"בחרי את התרגום",q:"I think you are right.",heOpts:1,o:["אני חושבת שאת צודקת.","אני חושבת עלייך עכשיו.","חשבתי שאת צודקת.","אני אחשוב אם את צודקת."],ex:`${E("I think")} = דעה. ${E("you are right")} = את/ה צודק/ת.`},
{k:"st",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"אני לא מאמינה לו.",o:["I don't believe him.","I am not believing him.","I not believe him.","I doesn't believe him."],ex:`${E("believe")} פועל מצב ← ${E("I don't believe")}.`},

// ---- Near future ----
{k:"nf",t:"mc",ask:"בחרי את התרגום",q:"Tomorrow we are playing a game against Ramat Gan.",heOpts:1,o:["מחר אנחנו משחקים משחק נגד רמת גן.","עכשיו אנחנו משחקים נגד רמת גן.","אתמול שיחקנו נגד רמת גן.","אנחנו משחקים נגד רמת גן כל שבוע."],ex:`${E("are playing")} + ${E("Tomorrow")} = עתיד מתוכנן, למרות שזה נראה כמו הווה.`},
{k:"nf",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"אני הולכת לבקר את סבתא מחר.",o:["I am going to visit grandma tomorrow.","I going to visit grandma tomorrow.","I am going to visiting grandma tomorrow.","I visit grandma yesterday."],ex:`${E("am going to + V")} בסיס: ${E("visit")}.`},
{k:"nf",t:"mc",ask:"מתי המשפט מתאר עתיד?",q:"",o:["She is flying to Paris next Monday.","She is flying to Paris right now.","She flies to Paris every summer.","She flew to Paris last Monday."],ex:`רק ${E("next Monday")} הופך את ${E("is flying")} לעתיד. עם ${E("right now")} זה הווה.`},

// ---- Past simple ----
{k:"pa",t:"mc",ask:"איך אומרים באנגלית?",qHe:1,q:"אתמול הלכנו לים.",o:["Yesterday we went to the beach.","Yesterday we go to the beach.","Yesterday we goed to the beach.","Yesterday we are going to the beach."],ex:`${E("go")} לא סדיר ← ${E("went")}.`},
{k:"pa",t:"mc",q:"She didn't ___ to school yesterday.",o:["go","went","goes","going"],ex:`אחרי ${E("didn't")} תמיד פועל בסיס: ${E("go")}.`},
{k:"pa",t:"mc",q:"___ you see the game last night?",o:["Did","Do","Were","Was"],ex:`${E("last night")} + פועל בסיס ${E("see")} ← ${E("Did")}.`},
{k:"pa",t:"fill",q:"We ___ a lot of photos on our trip [[last summer]].",h:"take",a:["took"],ex:`${E("take")} לא סדיר ← ${E("took")}.`},
{k:"pa",t:"fill",q:"The police ___ the thief [[two hours ago]].",h:"catch",a:["caught"],ex:`${E("catch")} לא סדיר ← ${E("caught")}.`},
{k:"pa",t:"mc",ask:"בחרי את התרגום",q:"I bought a new bag last week.",heOpts:1,o:["קניתי תיק חדש בשבוע שעבר.","אני קונה תיק חדש השבוע.","אקנה תיק חדש בשבוע הבא.","מכרתי תיק חדש בשבוע שעבר."],ex:`${E("bought")} = עבר של ${E("buy")} = קניתי.`},

// ---- Past progressive ----
{k:"pg",t:"fill",q:"[[While]] I ___ home, it started to rain.",h:"walk",a:["was walking"],ex:`${E("While")} + פעולה ארוכה ← ${E("was walking")}. הגשם (${E("started")}) קטע אותה.`},
{k:"pg",t:"mc",q:"What ___ you doing at 9 o'clock last night?",o:["were","was","did","are"],ex:`${E("you")} ← ${E("were")}. ${E("last night")} ← עבר.`},
{k:"pg",t:"mc",q:"I ___ dinner when the lights ___ out.",o:["was cooking / went","cooked / were going","was cooking / was going","cook / went"],ex:`הפעולה הארוכה ← ${E("was cooking")}; הקטיעה הקצרה ← ${E("went")} (Past Simple).`},
{k:"pg",t:"mc",ask:"בחרי את התרגום",q:"I was sleeping when you called.",heOpts:1,o:["ישנתי כשהתקשרת.","אני ישנה כשאתה מתקשר.","אישן כשתתקשר.","הלכתי לישון כי התקשרת."],ex:`${E("was sleeping")} = הייתי באמצע לישון (עבר). ${E("when you called")} = כשהתקשרת.`},

// ---- will vs going to ----
{k:"fw",t:"mc",q:"Look at those dark clouds! It ___ rain.",o:["is going to","will","is","goes to"],ex:`יש הוכחה שרואים עכשיו (עננים) ← ${E("going to")}.`},
{k:"fw",t:"mc",q:"I think robots ___ do our homework in the future.",o:["will","are going","are","do"],ex:`${E("I think")} + ניחוש על העתיד ← ${E("will")}.`},
{k:"fw",t:"mc",q:"A: The phone is ringing!  B: OK, I ___ answer it.",o:["'ll","am going to","answer","am"],ex:`החלטה של הרגע ← ${E("will")} (${E("I'll")}).`},
{k:"fw",t:"mc",q:"We bought the tickets. We ___ fly to Rome next month.",o:["are going to","will","going to","are go to"],ex:`תכנון שכבר נעשה (קנינו כרטיסים) ← ${E("are going to")}.`},
{k:"fw",t:"mc",q:"Don't worry. I ___ tell anyone your secret.",o:["won't","am not going","don't","willn't"],ex:`הבטחה ← ${E("will")}. בשלילה: ${E("won't")} = ${E("will not")}.`},
{k:"fw",t:"mc",q:"Maybe she ___ come to the party.",o:["will","is going","comes","is"],ex:`${E("Maybe")} = ניחוש ← ${E("will")}.`},
{k:"fw",t:"mc",q:"It's cold in here. I ___ close the window.",o:["'ll","am closing yesterday","closed","was"],ex:`החלטה ספונטנית ← ${E("I'll")}.`},
{k:"fw",t:"mc",q:"Be careful! You ___ fall!",o:["are going to","will be","fall","are"],ex:`רואים עכשיו שזה עומד לקרות ← ${E("are going to")}.`},
{k:"fw",t:"fill",q:"I promise I ___ you tonight.",h:"call",a:["will call"],ex:`הבטחה ← ${E("will + V")}: ${E("will call")}.`},
{k:"fw",t:"fill",q:"I think it ___ tomorrow. The sky is clear.",h:"not rain",a:["will not rain"],ex:`${E("I think")} ← ${E("will")}. שלילה: ${E("won't rain")}.`},
{k:"fw",t:"fill",q:"She ___ medicine next year. She has already registered.",h:"study",a:["is going to study"],ex:`תכנון קיים (כבר נרשמה) ← ${E("is going to study")}.`},
{k:"fw",t:"mc",ask:"בחרי את התרגום",q:"I will help you.",heOpts:1,o:["אני אעזור לך.","עזרתי לך.","אני עוזרת לך עכשיו.","אני צריכה עזרה."],ex:`${E("will help")} = אעזור (עתיד).`},

// ---- Present perfect ----
{k:"pf",t:"fill",q:"I ___ this movie three times.",h:"see",a:["have seen"],ex:`ניסיון/כמות עד עכשיו ← ${E("have seen")} (${E("see – saw – seen")}).`},
{k:"pf",t:"mc",q:"She ___ her homework. Now she can go out.",o:["has just finished","just finished yesterday","is just finish","have just finished"],ex:`${E("just")} = זה עתה ← ${E("has just finished")}.`},
{k:"pf",t:"fill",q:"Have you ever ___ to London?",h:"be",a:["been"],ex:`${E("be – was/were – been")}. ${E("Have you ever been...?")} = היית פעם...?`},
{k:"pf",t:"fill",q:"We ___ here [[since]] 2015.",h:"live",a:["have lived"],ex:`${E("since")} + נקודת זמן ← מצב שהתחיל בעבר ונמשך ← ${E("have lived")}.`},
{k:"pf",t:"mc",q:"I have had this phone ___ two years.",o:["for","since","ago","from"],ex:`${E("for")} + משך זמן (שנתיים). ${E("since")} + נקודת התחלה (${E("since 2023")}).`},
{k:"pf",t:"mc",q:"My cousin has lived in Eilat ___ 2020.",o:["since","for","ago","in"],ex:`${E("2020")} = נקודת התחלה ← ${E("since")}.`},
{k:"pf",t:"mc",q:"I ___ Tel Aviv [[last summer]].",o:["visited","have visited","has visited","visit"],ex:`${E("last summer")} = זמן מוגדר בעבר ← Past Simple, לא Present Perfect.`},
{k:"pf",t:"mc",q:"I ___ sushi. I want to try it!",o:["have never eaten","never ate yesterday","have never ate","am never eating"],ex:`חוויה בחיים ← ${E("have never eaten")} (צורה 3: ${E("eaten")}).`},
{k:"pf",t:"mc",ask:"בחרי את התרגום",q:"I have never been to London.",heOpts:1,o:["אף פעם לא הייתי בלונדון.","לא הייתי בלונדון בשנה שעברה.","אני לא נוסעת ללונדון.","אני אף פעם לא אסע ללונדון."],ex:`${E("have never been")} = אף פעם (בכל החיים) לא הייתי.`},
];

/* ===================== vocabulary ===================== */
const VOCAB = [
["illegal","לא חוקי","It is ___ to drive without a license."],["factory","מפעל","My uncle works in a car ___."],
["delicious","טעים מאוד","Grandma's soup is ___!"],["unpleasant","לא נעים","The smell in the room was ___."],
["adjust","להסתגל","It takes time to ___ to a new school."],["habit","הרגל","Reading before bed is a good ___."],
["crowded","צפוף, מלא אנשים","The market is too ___ on Fridays."],["vocabulary","אוצר מילים","Reading helps you learn new ___."],
["tournament","טורניר","Our team won the basketball ___."],["district","מחוז","She lives in the northern ___."],
["compete","להתחרות","Ten schools ___ in the science fair."],["develop","לפתח","Scientists ___ new medicines."],
["enjoy","ליהנות","I really ___ swimming in the summer."],["noise","רעש","Please stop making so much ___!"],
["sale","מבצע","These shoes are on ___. Only 50 shekels!"],["cousin","בן דוד / בת דודה","My ___ is my uncle's daughter."],
["get together","להיפגש","Let's ___ after school."],["create","ליצור","Artists ___ beautiful things."],
["understand","להבין","I don't ___ this word."],["believe","להאמין","I ___ you are telling the truth."],
["prefer","להעדיף","I ___ tea to coffee."],["belong","להשתייך","This bag doesn't ___ to me."],
["remember","לזכור","Do you ___ my phone number?"],["borrow","לשאול (חפץ ממישהו)","Can I ___ your pencil?"],
["lend","להשאיל (למישהו)","Can you ___ me your bike?"],["explain","להסביר","The teacher will ___ the rule again."],
["improve","לשפר","Practice will ___ your English."],["achieve","להשיג","She worked hard to ___ her goal."],
["although","למרות ש...","___ it was raining, we went out."],["however","אולם, עם זאת","The test was hard. ___, I passed."],
["environment","סביבה","We must protect the ___."],["pollution","זיהום","Cars cause air ___."],
["neighbor","שכן","Our ___ has a big dog."],["argue","להתווכח","My brothers always ___ about the TV."],
["decide","להחליט","I can't ___ what to wear."],["opinion","דעה","In my ___, this movie is great."],
["suddenly","פתאום","___, the lights went out."],["afraid","מפחד","My sister is ___ of spiders."],
["proud","גאה","My parents are ___ of me."],["lonely","בודד","He felt ___ in the new city."],
["healthy","בריא","Fruit is ___ food."],["dangerous","מסוכן","Swimming here is ___."],
["expensive","יקר","This phone is too ___."],["discover","לגלות","Scientists ___ new animals every year."],
["prepare","להתכונן, להכין","I need to ___ for the exam."],["complain","להתלונן","The neighbors ___ about the noise."],
["arrest","לעצור (משטרה)","The police wanted to ___ the thief."],["avoid","להימנע מ...","Try to ___ junk food."],
["several","כמה, מספר","I have ___ friends in my class."],["probably","כנראה","It will ___ rain tomorrow."],
["immediately","מיד","Come here ___!"],["license","רישיון","You need a ___ to drive a car."]];

function genVocab(){
  const w=pickWord(),others=shuffle(VOCAB.filter(x=>x!==w)).slice(0,3),r=Math.random();
  return Object.assign(genVocabItem(w,others,r),{w:w[0]});
}
/* word choice: words due for review first, then new words in list order, then random */
function pickWord(){
  const W=state.words||{},r=Math.random();
  const due=VOCAB.filter(x=>W[x[0]]&&W[x[0]].due<=today()&&W[x[0]].box<5);
  if(due.length&&r<.6)return pick(due);
  const neu=VOCAB.filter(x=>!W[x[0]]);
  if(neu.length&&r<.9)return pick(neu.slice(0,12));
  return pick(VOCAB);
}
function genVocabItem(w,others,r){
  const pic=(typeof WORD_PIC!=="undefined"&&WORD_PIC[w[0]])?WORD_PIC[w[0]]+" ":"";
  if(r<.35) return {k:"voc",t:"mc",ask:pic+"מה פירוש המילה?",q:w[0],heOpts:1,o:[w[1],...others.map(x=>x[1])],ex:`${E(w[0])} = ${w[1]}. לדוגמה: ${E(w[2].replace("___",w[0]))}`};
  if(r<.6) return {k:"voc",t:"mc",ask:pic+"איך אומרים באנגלית?",qHe:1,q:w[1],o:[w[0],...others.map(x=>x[0])],ex:`${w[1]} = ${E(w[0])}. לדוגמה: ${E(w[2].replace("___",w[0]))}`};
  return {k:"voc",t:"mc",ask:pic+"איזו מילה משלימה את המשפט?",q:w[2],o:[w[0],...others.map(x=>x[0])],ex:`${E(w[0])} = ${w[1]}. משפטים אחרים: ${others.map(x=>E(x[0])+" = "+x[1]).join(" · ")}`};
}

/* ===================== reading ===================== */
const PASSAGES=[
{title:"A New Start",text:"Maya is thirteen years old. This year, her family moved from Haifa to Be'er Sheva, and now she is going to a new school. At first, everything felt strange. She didn't know anyone, and the classes were very big. Now things are getting better. Every morning, Maya walks to school with her neighbor, Lior. They usually talk about music and movies. Maya still misses her old friends, but she calls them every weekend. Her mother says that adjusting to a new place takes time. Maya agrees. Right now, she is preparing for the school talent show. She is going to sing a song in English!",
 qs:[["Why is Maya going to a new school?",["Her family moved to a new city.","She didn't like her old school.","Lior asked her to come.","She wanted bigger classes."],"בטקסט: her family moved from Haifa to Be'er Sheva."],
     ["What does Maya do every morning?",["She walks to school with Lior.","She calls her old friends.","She sings in English.","She talks to her mother."],"Every morning, Maya walks to school with her neighbor, Lior. (שיחות עם החברים הישנים — every weekend.)"],
     ["\"Now things are getting better\" means that...",["Maya feels better at school now.","Maya feels worse at school now.","Maya is sick.","The classes are smaller now."],"getting better = משתפר."],
     ["What is Maya doing right now?",["Preparing for the talent show.","Moving to Haifa.","Watching a movie with Lior.","Calling her old friends."],"Right now, she is preparing... — Present Progressive עם right now."]]},
{title:"The Factory on Oak Street",text:"Last month, people on Oak Street started to complain. Every night, they heard loud noise from an old building at the end of the street. The air also had an unpleasant smell. One neighbor, Mr. Cohen, decided to call the police. The police discovered that someone was running an illegal factory in the building. The workers were making cheap plastic toys without a license. The police arrested the owner and closed the factory. Now the street is quiet again, and the neighbors are happy. \"We can finally sleep,\" says Mr. Cohen.",
 qs:[["What problem did the neighbors have?",["Loud noise and a bad smell.","No electricity.","Too many cars.","The police were rude."],"loud noise + an unpleasant smell."],
     ["Who called the police?",["Mr. Cohen.","The factory owner.","The workers.","The children."],"One neighbor, Mr. Cohen, decided to call the police."],
     ["Why was the factory illegal?",["It worked without a license.","It was too old.","It made toys.","It was on Oak Street."],"without a license = בלי רישיון — זו הסיבה שהמפעל לא חוקי."],
     ["Which sentence is TRUE?",["The street is quiet now.","The factory is still open.","The workers arrested the owner.","The neighbors are angry now."],"Now the street is quiet again. המשטרה (לא העובדים) עצרה את הבעלים."]]},
{title:"The Big Tournament",text:"Tomorrow is a big day for Noam. His basketball team is competing in the district tournament. They have practiced every afternoon for two months. Noam is the youngest player on the team, but he is also one of the fastest. \"I think we will win,\" he tells his little sister. \"But if we lose, I won't be sad. We worked hard.\" Noam's parents are going to watch the game, and his grandfather is going to drive from Tel Aviv. Right now, Noam is packing his bag. He needs his shoes, a towel and a big bottle of water.",
 qs:[["When is the tournament?",["Tomorrow.","Today.","Two months ago.","Next year."],"Tomorrow is a big day... is competing = עתיד קרוב."],
     ["How long has the team practiced?",["For two months.","For two days.","Since yesterday.","For one year."],"They have practiced every afternoon for two months — Present Perfect + for."],
     ["\"I won't be sad\" means...",["I will not be sad.","I wasn't sad.","I want to be sad.","I am sad now."],"won't = will not."],
     ["Who is going to drive from Tel Aviv?",["Noam's grandfather.","Noam's father.","The coach.","Noam's sister."],"his grandfather is going to drive from Tel Aviv."]]},
{title:"A Better Habit",text:"Two months ago, Dana had a bad habit. She used her phone until midnight every night, and in the morning she was always tired. Her grades were getting worse. Then her English teacher gave the class a challenge: \"Read for twenty minutes every evening, without your phone.\" At first, Dana didn't want to do it. But she tried. Since then, she has read four books. She has also learned a lot of new vocabulary. She sleeps better, and her grades have improved. \"I'm not perfect,\" she says, \"but I'm developing a new habit, and I feel great.\"",
 qs:[["What was Dana's bad habit?",["Using her phone until late at night.","Reading too much.","Eating junk food.","Coming late to school."],"She used her phone until midnight every night."],
     ["Who gave the class the challenge?",["Her English teacher.","Her mother.","Her best friend.","The principal."],"her English teacher gave the class a challenge."],
     ["How many books has Dana read since the challenge?",["Four.","Two.","Twenty.","None."],"Since then, she has read four books. (twenty = עשרים דקות)"],
     ["Which sentence is NOT true about Dana now?",["She is always tired in the morning.","She sleeps better.","Her grades have improved.","She knows more vocabulary."],"העייפות הייתה לפני האתגר (was always tired). עכשיו She sleeps better."]]},
];
function readingRound(){
  const ps=shuffle(PASSAGES.map((p,i)=>i)).slice(0,2);const out=[];
  ps.forEach(pi=>PASSAGES[pi].qs.forEach(([q,o,ex])=>out.push({k:"read",t:"mc",passage:pi,q,o,ask:"קראי את הקטע וענִי",ex:esc(ex)})));
  return out;
}

/* ===================== topics & lessons ===================== */
const TOPICS=[
{id:"ws",he:"דפי העבודה מהכיתה",en:"Worksheets 4–5",lesson:{
  when:"כל התרגילים מדפי העבודה 4 ו־5, עם בדיקה והסבר לכל אחד. מומלץ לעבור קודם על הנושאים 1–4.",
  f:[["?","Am / Is / Are + Subject + V-ing ?"],["WH","Wh-word + am/is/are + Subject + V-ing ?"],["!","Feelings, thoughts, senses, possession → no -ing"]],
  sig:["right now","Look!","tomorrow"],
  rules:["פעלי מצב (want, know, understand, taste כתחושה) — Present Simple גם כשיש right now.","the police = רבים ← are.","tomorrow + V-ing = עתיד קרוב."],
  ex:[["Is the plane landing right now?","האם המטוס נוחת עכשיו?"]]}},
{id:"ps",he:"הווה פשוט",en:"Present Simple",lesson:{
  when:"הרגלים, שגרה ועובדות קבועות — מה שקורה בדרך כלל.",
  f:[["+","I / You / We / They + V   ·   He / She / It + V-s"],["−","don't / doesn't + V"],["?","Do / Does + Subject + V ?"]],
  sig:["every day","usually","always","often","sometimes","never","on Sundays"],
  rules:["he / she / it ← מוסיפים s: plays","אחרי s, sh, ch, x, o ← es: watches, goes","y אחרי עיצור ← ies: studies","אחרי does / doesn't הפועל חוזר לבסיס: Does she play?"],
  ex:[["She plays tennis every Sunday.","היא משחקת טניס בכל יום ראשון."],["They don't eat meat.","הם לא אוכלים בשר."]]}},
{id:"pp",he:"הווה מתמשך",en:"Present Progressive",lesson:{
  when:"משהו שקורה ממש עכשיו, ברגע זה.",
  f:[["+","am / is / are + V-ing"],["−","am not / isn't / aren't + V-ing"],["?","Am / Is / Are + Subject + V-ing ?"]],
  sig:["now","right now","at the moment","Look!","Listen!"],
  rules:["I ← am · he / she / it ← is · you / we / they ← are","מורידים e: write ← writing","עיצור־תנועה־עיצור ← מכפילים: swim ← swimming, stop ← stopping","תמיד שני חלקים: is + playing. לא is play ולא playing לבד."],
  ex:[["Look! The chef is tasting the soup.","תראה! השף טועם את המרק."],["I'm not sleeping, I'm reading.","אני לא ישנה, אני קוראת."]]}},
{id:"qn",he:"שאלות ושלילה",en:"Questions & Negatives",lesson:{
  when:"בשאלה באנגלית הפועל העוזר עובר <b>לפני</b> הנושא. בעברית אומרים \"למה הם בונים?\" — באנגלית: Why <b>are</b> they building?",
  f:[["?","Am/Is/Are + Subject + V-ing ?   ·   Do/Does + Subject + V ?"],["WH","Wh-word + am/is/are + Subject + V-ing ?"],["WH","Wh-word + do/does + Subject + V ?"]],
  sig:["What","Where","Why","When","Who","How often"],
  rules:["שואלים עם is ← עונים עם is: Yes, she is.","שואלים עם do/does ← עונים עם do/does: No, he doesn't.","יש V-ing ← שאלה עם am/is/are. פועל בסיס ← שאלה עם do/does."],
  ex:[["Why are they creating an illegal factory?","למה הם מקימים מפעל לא חוקי?"],["Where does your father work?","איפה אבא שלך עובד?"]]}},
{id:"st",he:"פשוט מול מתמשך + פעלי מצב",en:"Stative Verbs",lesson:{
  when:"פעלי מצב מתארים רגש, מחשבה, חוש או שייכות. הם <b>לא מקבלים ing</b> — גם כשיש right now.",
  f:[["♥","like, love, hate, want, need, prefer, enjoy"],["?!","know, understand, believe, remember, think (= סבורה)"],["◉","see, hear, smell, taste (כתחושה)"],["⊂","have (= יש לי), own, belong"]],
  sig:["right now","at the moment"],
  rules:["Right now, my cousin wants... — לא wanting!","מלכודת: אותו פועל יכול להיות פעולה: The chef is tasting the soup (טועם) ↔ It tastes bad (יש לו טעם).","I'm thinking about you (חושבת על) ↔ I think it's good (דעה).","We are having lunch (אוכלים) ↔ We have a dog (שייכות)."],
  ex:[["Right now, my cousin wants to buy shoes.","כרגע בן דודי רוצה לקנות נעליים."],["We understand that it takes time.","אנחנו מבינים שזה לוקח זמן."]]}},
{id:"nf",he:"עתיד קרוב",en:"Near Future",lesson:{
  when:"דברים שתכננו לעתיד הקרוב. שתי דרכים:",
  f:[["1","am / is / are + going to + V  (תכנון, כוונה)"],["2","am / is / are + V-ing + מילת זמן עתידית (סידור קבוע)"]],
  sig:["tomorrow","tonight","next week","this weekend"],
  rules:["אחרי going to ← פועל בסיס: going to visit (לא visits).","בלי מילת זמן עתידית, V-ing הוא הווה! I'm playing now ↔ I'm playing tomorrow."],
  ex:[["Tomorrow, my team and I are competing in the tournament.","מחר אני והקבוצה שלי מתחרים בטורניר."],["I'm going to visit grandma.","אני הולכת לבקר את סבתא."]]}},
{id:"pa",he:"עבר פשוט",en:"Past Simple",lesson:{
  when:"פעולה שהתחילה ונגמרה בעבר, בזמן מוגדר.",
  f:[["+","V-ed  /  צורה 2 של פועל לא סדיר"],["−","didn't + V"],["?","Did + Subject + V ?"]],
  sig:["yesterday","last week","last night","two days ago","in 2020"],
  rules:["איות: stop ← stopped · study ← studied · dance ← danced","לא סדירים חשובים: go–went · eat–ate · buy–bought · see–saw · take–took · write–wrote · make–made · do–did · swim–swam · run–ran","אחרי did / didn't ← פועל בסיס: Did you go? (לא went)"],
  ex:[["Yesterday we went to the beach.","אתמול הלכנו לים."],["She didn't call me.","היא לא התקשרה אליי."]]}},
{id:"pg",he:"עבר מתמשך",en:"Past Progressive",lesson:{
  when:"פעולה שהייתה \"באמצע\" ברגע מסוים בעבר, או פעולה ארוכה שמשהו קטע.",
  f:[["+","was / were + V-ing"],["−","wasn't / weren't + V-ing"],["?","Was / Were + Subject + V-ing ?"]],
  sig:["at 8 o'clock last night","while","when"],
  rules:["I / he / she / it ← was · you / we / they ← were","פעולה ארוכה ← Past Progressive; הקטיעה הקצרה ← Past Simple: I was cooking when the lights went out."],
  ex:[["I was sleeping when you called.","ישנתי כשהתקשרת."]]}},
{id:"fw",he:"עתיד: will מול going to",en:"Future: will / going to",lesson:{
  when:"שתי דרכים לעתיד, ולכל אחת תפקיד.",
  f:[["will","החלטה של הרגע · הבטחה · ניחוש / דעה (I think, maybe, probably)"],["going to","תכנון מראש · הוכחה שרואים עכשיו (Look at the clouds!)"],["−","won't = will not"]],
  sig:["I think","maybe","probably","Look!","next month"],
  rules:["אחרי will ← פועל בסיס: will call (לא will calls / will to call).","יש ראיה מול העיניים? going to. סתם דעה? will."],
  ex:[["The phone is ringing. I'll answer it!","הטלפון מצלצל. אני אענה!"],["Look at those clouds! It's going to rain.","תראי את העננים! עומד לרדת גשם."]]}},
{id:"pf",he:"הווה מושלם",en:"Present Perfect",lesson:{
  when:"קשר בין עבר להווה: חוויה בחיים, משהו שזה עתה הסתיים, או מצב שהתחיל בעבר ועדיין נמשך.",
  f:[["+","have / has + V3"],["−","haven't / hasn't + V3"],["?","Have / Has + Subject + V3 ?"]],
  sig:["ever","never","just","already","yet","since","for"],
  rules:["since + נקודת התחלה (since 2020) · for + משך (for two years)","V3: see–saw–seen · eat–ate–eaten · go–went–gone · be–was–been · write–wrote–written","עם yesterday / last / ago ← Past Simple, לא Present Perfect."],
  ex:[["I have never been to London.","אף פעם לא הייתי בלונדון."],["We have lived here since 2015.","אנחנו גרים כאן מאז 2015."]]}},
{id:"voc",he:"אוצר מילים",en:"Vocabulary",lesson:{
  when:"מילים מהחומר של כיתה ח' ומדפי העבודה. כל מילה מופיעה גם בתוך משפט.",
  f:[["1","קראי את כל המשפט לפני שאת בוחרת"],["2","חפשי רמזים: מילים לפניה ואחריה"],["3","מילה שטעית בה תחזור במסך הטעויות"]],
  sig:[],rules:[],ex:[["The market is too crowded.","השוק צפוף מדי."]]}},
{id:"read",he:"הבנת הנקרא",en:"Reading",lesson:{
  when:"קטעים קצרים ברמת כיתה ח', עם שאלות בחירה.",
  f:[["1","קראי את השאלה קודם"],["2","חפשי בקטע את מילת המפתח מהשאלה"],["3","התשובה חייבת להופיע בקטע, לא רק \"להישמע הגיונית\""]],
  sig:[],rules:[],ex:[]}},
];
const GRAMMAR=["ps","pp","qn","st","nf","pa","pg","fw","pf"];
/* review cards that come out of a talk belong to no topic of the path */
const TALK_TOPIC={id:"talk",he:"מהשיחה עם מילו",lesson:{f:[],ex:[]}};
const topicById=id=>TOPICS.find(t=>t.id===id)||(id==="talk"?TALK_TOPIC:undefined);

/* ===================== round building ===================== */
function normItem(it){
  const o={...it};
  if(o.t==="mc") o.o=o.o.slice();
  if(o.t==="order") o.a=[o.chips.join(" ")];
  o.id=hashId(o);return o;
}
function itemsFor(k,n){
  if(k==="read") return readingRound().map(normItem);
  const hand=HAND.filter(h=>h.k===k);
  if(k==="ws") return hand.map(normItem); // full worksheet in class order
  const out=[],seen=new Set();
  const add=it=>{it=normItem(it);if(!seen.has(it.id)){seen.add(it.id);out.push(it);return true}return false};
  const handN=k==="st"||k==="fw"?n:Math.min(hand.length,Math.round(n*.35));
  shuffle(hand).slice(0,handN).forEach(add);
  let guard=0;
  while(out.length<n&&guard++<200){
    if(k==="voc") add(genVocab());
    else if(GEN[k]) add(GEN[k]());
    else { const h=pick(hand); if(h) add(h); else break; }
  }
  return shuffle(out).slice(0,n);
}
function mixedItems(n){
  const out=[],seen=new Set();let g=0;
  while(out.length<n&&g++<200){const k=pick([...GRAMMAR,"voc"]);const it=itemsFor(k,1)[0];if(it&&!seen.has(it.id)){seen.add(it.id);out.push(it)}}
  return out;
}

/* ===================== answer checking ===================== */
function norm(s){
  s=String(s).toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.!?,;:"]/g," ").replace(/\s+/g," ").trim();
  s=s.replace(/\bwon'?t\b/g,"will not").replace(/\bcan'?t\b|\bcannot\b/g,"can not")
     .replace(/\b(is|are|was|were|do|does|did|has|have)n'?t\b/g,"$1 not").replace(/\bain't\b/g,"am not")
     .replace(/'m\b/g," am").replace(/'re\b/g," are").replace(/'ll\b/g," will").replace(/'ve\b/g," have");
  return s.replace(/\s+/g," ").trim();
}
function lev(a,b){const m=a.length,n=b.length;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function checkFill(item,input){
  const x=norm(input);if(!x) return {ok:false,empty:true};
  for(const a of item.a){const na=norm(a);
    if(x===na) return {ok:true};
    if(item.subj&&x===norm(item.subj+" "+a)) return {ok:true};
    if(item.subj&&x===norm(item.subj).toLowerCase()+" "+na) return {ok:true};
  }
  const close=item.a.some(a=>lev(x,norm(a))<=2&&norm(a).split(" ").length===x.split(" ").length);
  return {ok:false,close};
}

/* ===================== state & persistence ===================== */
const NAME=PROFILE.name;
const LS_KEY=PROFILE.key;
const dkey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>dkey(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dkey(d)};
const SRS_INT=[1,3,7,14];
const isDue=m=>!m.due||m.due<=today();
const fresh=()=>({v:1,xp:0,goal:60,days:{},topics:{},mistakes:[],log:[],updatedAt:0,
  gems:0,skin:PROFILE.skin,skins:[PROFILE.skin],writings:[],coach:{done:{},hat:"none",hats:["none"],talks:[],words:{}},badges:{},quests:{date:"",ids:[],prog:{},claimed:[],bonus:false},
  best:{speed:0,combo:0},cleared:0,rounds:0,flags:{},
  mast:{},place:{},placed:0,words:{},hw:[],exams:[],plan:{date:"",done:[]},cfg:{}});
let state=fresh();
try{const raw=localStorage.getItem(LS_KEY);if(raw){const s=JSON.parse(raw);if(s&&s.v===1)state=Object.assign(fresh(),s)}}catch(e){}
let DB=null,REF=null,sync="local",saving=false,dirty=false,saveTimer=null;

function saveLocal(){try{localStorage.setItem(LS_KEY,JSON.stringify(state))}catch(e){}}
function touch(){if(typeof isParentDevice==="function"&&isParentDevice()){return}state.updatedAt=Date.now();saveLocal();queueSave();if(typeof cloudQueue==="function")cloudQueue()}
function queueSave(){if(!REF)return;dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(flush,1500)}
async function flush(){
  if(!REF||saving||!dirty)return;saving=true;dirty=false;
  try{await REF.set({state:JSON.parse(JSON.stringify(state)),savedAt:Date.now()});sync="ok"}
  catch(e){sync=e&&e.code==="invalid_argument"?"readonly":"warn";if(e&&e.code==="unavailable"){dirty=true;setTimeout(flush,2500+Math.random()*2000)}}
  saving=false;if(dirty)flush();
  const s=document.getElementById("syncline");if(s)s.outerHTML=syncLine();
}
async function pullRemote(){
  if(!REF)return false;
  try{
    const snap=await Promise.race([REF.get(),new Promise((_,r)=>setTimeout(()=>r({code:"timeout"}),10000))]);
    sync="ok";
    if(snap.exists){const d=snap.data();const rs=d&&d.state;
      if(rs&&rs.v===1&&(rs.updatedAt||0)>(state.updatedAt||0)){state=Object.assign(fresh(),JSON.parse(JSON.stringify(rs)));saveLocal();applySkin();return true}
      if((state.updatedAt||0)>((rs&&rs.updatedAt)||0))queueSave();
    } else if(state.updatedAt) queueSave();
  }catch(e){sync="warn"}
  return false;
}
async function initDb(){
  try{
    if(!window.claude||typeof window.claude.use!=="function")return;
    const db=await window.claude.use("db");if(!db)return;
    DB=db;REF=db.doc("progress/main");
    const changed=await pullRemote();
    if(changed||view.name==="home"||view.name==="parent"||view.name==="awards")render();
  }catch(e){sync="local"}
}

function tstat(k){return state.topics[k]||(state.topics[k]={hist:[],total:0,correct:0})}
function dayRec(){const d=today();return state.days[d]||(state.days[d]={q:0,c:0,xp:0})}
/* mastery = at least 8 answers with 85%+ accuracy on two different days */
function mastDays(k){const m=state.mast[k];if(!m)return 0;return Object.values(m.d||{}).filter(x=>x.q>=8&&x.c/x.q>=.85).length}
/* proof of understanding, four kinds of evidence: alone (no hint, first try) on two good days,
   in two different question forms, "how did you know?" answered, and still right 3+ days later.
   A crown that was already earned stays. */
function evidence(k){
  const m=state.mast[k]||{},good=Object.entries(m.d||{}).filter(([,x])=>x.q>=8&&x.c/x.q>=.85).map(([d])=>d).sort();
  const span=good.length>1?(new Date(good[good.length-1])-new Date(good[0]))/864e5:0;
  return {alone:good.length>=2,form:Object.keys(m.f||{}).length>=formsNeeded(k),why:!WHY[k]||(m.why||0)>0,later:span>=3};
}
/* some topics only have one kind of question; asking for two would make their crown impossible */
const FORMS={};
function formsNeeded(k){
  if(!FORMS[k]){const seen=new Set();if(GEN[k])for(let i=0;i<60;i++)seen.add(GEN[k]().t);(typeof HAND!=="undefined"?HAND:[]).forEach(it=>{if(it.k===k&&it.t!=="teach")seen.add(it.t)});FORMS[k]=Math.min(2,seen.size||2)}
  return FORMS[k];
}
function isMastered(k){if((state.mast[k]||{}).at)return true;const e=evidence(k);return e.alone&&e.form&&e.why&&e.later}
const EVIDENCE_HE={alone:"לבד, בשני ימים שונים",form:"בשני סוגי שאלות",why:"להסביר איך ידעת",later:"גם אחרי 3 ימים"};
const minutesToday=()=>Math.floor(((state.days[today()]||{}).sec||0)/60);
const GOAL_MIN=10,MAX_MIN=15;
function mastery(k){const t=state.topics[k];const h=t?t.hist:[];const ms=isMastered(k);if(!h.length)return {acc:0,n:0,stars:0,mastered:ms,days:mastDays(k)};const acc=h.reduce((a,b)=>a+b,0)/h.length;
  const stars=ms?3:h.length<8?0:acc>=.75?2:acc>=.5?1:0;return {acc,n:h.length,stars,mastered:ms,days:mastDays(k)}}
function streakDays(){let n=0;const d=new Date();if(!(state.days[today()]||{}).q)d.setDate(d.getDate()-1);
  for(;;){if((state.days[dkey(d)]||{}).q){n++;d.setDate(d.getDate()-1)}else break}return n}
/* passed today, or waiting for the "3 days later" check: move on meanwhile instead of repeating it daily */
function resting(k){
  const good=Object.entries((state.mast[k]||{}).d||{}).filter(([,x])=>x.q>=8&&x.c/x.q>=.85).map(([d])=>d).sort();
  return good.includes(today())||(good.length>=2&&(new Date(today())-new Date(good[0]))/864e5<3);
}
function recommended(){
  let open=GRAMMAR.filter(k=>!isMastered(k));if(!open.length)return "voc";
  const awake=open.filter(k=>!resting(k));if(awake.length)open=awake;
  const weak=open.filter(k=>!(state.place[k]>=.85));return (weak[0]||open[0]);
}
const totalCorrect=()=>Object.values(state.topics).reduce((a,t)=>a+(t.correct||0),0);
const totalAnswers=()=>Object.values(state.topics).reduce((a,t)=>a+(t.total||0),0);

/* ---- levels ---- */
const TITLES=PROFILE.titles;
const need=n=>50*(n-1)*n;
function levelInfo(xp){xp=xp==null?state.xp:xp;let l=1;while(xp>=need(l+1))l++;return {lvl:l,cur:xp-need(l),span:need(l+1)-need(l),title:TITLES[Math.min(l-1,TITLES.length-1)]}}

/* ---- daily quests ---- */
const QDEF={
  q20:{he:"עני על 20 שאלות",goal:20,key:"answers"},
  combo5:{he:"רצף של 5 תשובות נכונות",goal:5,key:"combo"},
  round80:{he:"סיימי סבב עם 80% ומעלה",goal:1,key:"round80"},
  xp80:{he:"צברי 80 XP היום",goal:80,key:"xp"},
  speed:{he:"שחקי באתגר המהירות",goal:1,key:"speed"},
  review3:{he:"תקני 3 טעויות",goal:3,key:"fixed"},
  voc10:{he:"10 תשובות נכונות באוצר מילים",goal:10,key:"voc"}};
const QREWARD=15;
function ensureQuests(){
  const d=today();if(state.quests&&state.quests.date===d)return;
  const pool=Object.keys(QDEF).filter(k=>k!=="review3"||state.mistakes.length>=3);
  let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;
  const ids=[];const p=pool.slice();while(ids.length<3&&p.length){h=(h*1103515245+12345)>>>0;ids.push(p.splice(h%p.length,1)[0])}
  state.quests={date:d,ids,prog:{},claimed:[],bonus:false};
}
const qprog=id=>Math.min(QDEF[id].goal,(state.quests.prog[QDEF[id].key]||0));
function bump(key,val,mode){
  ensureQuests();const p=state.quests.prog;
  p[key]=mode==="max"?Math.max(p[key]||0,val):(p[key]||0)+val;
  for(const id of state.quests.ids){
    if(!state.quests.claimed.includes(id)&&qprog(id)>=QDEF[id].goal){
      state.quests.claimed.push(id);state.gems+=QREWARD;
      toast(`משימה הושלמה: ${QDEF[id].he}  +${QREWARD}`,GEM);sfx("quest");
    }
  }
  if(!state.quests.bonus&&state.quests.ids.length&&state.quests.claimed.length===state.quests.ids.length){
    state.quests.bonus=true;queueOverlay(()=>chestOverlay("כל המשימות של היום הושלמו!","תיבת בונוס"));
  }
}

/* ---- badges ---- */
const BADGES=[
  {id:"first",he:"צעד ראשון",d:"התשובה הראשונה",c:"var(--mint)",test:()=>totalAnswers()>=1},
  {id:"r100",he:"100 נכונות",d:"100 תשובות נכונות",c:"var(--accent)",test:()=>totalCorrect()>=100},
  {id:"r500",he:"500 נכונות",d:"500 תשובות נכונות",c:"var(--accent-2)",test:()=>totalCorrect()>=500},
  {id:"combo10",he:"בלתי עצירה",d:"רצף של 10",c:"var(--flame)",test:()=>state.best.combo>=10},
  {id:"perfect",he:"מושלמת",d:"סבב בלי טעות",c:"var(--gold)",test:()=>!!state.flags.perfect},
  {id:"streak3",he:"3 ימים ברצף",d:"תרגול 3 ימים",c:"var(--flame)",test:()=>streakDays()>=3},
  {id:"streak7",he:"שבוע ברצף",d:"תרגול 7 ימים",c:"var(--flame)",test:()=>streakDays()>=7},
  {id:"fixer",he:"מתקנת",d:"תיקנת 10 טעויות",c:"var(--mint)",test:()=>state.cleared>=10},
  {id:"flash",he:"ברק",d:"15+ באתגר מהירות",c:"var(--gold)",test:()=>state.best.speed>=15},
  {id:"star3",he:"שליטה מלאה",d:"3 כוכבים בנושא",c:"var(--gold)",test:()=>TOPICS.some(t=>mastery(t.id).stars===3)},
  {id:"reader",he:"תולעת ספרים",d:"סבב הבנת הנקרא",c:"var(--accent-2)",test:()=>!!state.flags.read},
  {id:"ws",he:"סגרתי את הדף",d:"פתרת את דפי העבודה",c:"var(--mint)",test:()=>!!state.flags.ws},
  {id:"style",he:"סטייליסטית",d:"פתחת ערכת צבעים",c:"var(--accent)",test:()=>state.skins.length>1},
  {id:"queen",he:TITLES[6],d:"הגעת לרמה 7",c:"var(--gold)",test:()=>levelInfo().lvl>=7},
  {id:"talk1",he:"מדברת!",d:"שיחה ראשונה עם מילו",c:"var(--flame)",test:()=>((state.coach||{}).talks||[]).length>=1},
  {id:"talk10",he:"פטפטנית באנגלית",d:"10 שיחות עם מילו",c:"var(--accent-2)",test:()=>((state.coach||{}).talks||[]).length>=10},
  {id:"writer",he:"סופרת",d:"5 טקסטים שכתבת",c:"var(--mint)",test:()=>(state.writings||[]).length>=5},
];
function checkBadges(){
  for(const b of BADGES){if(!state.badges[b.id]&&b.test()){state.badges[b.id]=today();toast(`פרס חדש: ${b.he}`,MEDAL(b.c));sfx("badge")}}
}

/* ---- skins ---- */
const SKINS=[{id:"bubblegum",he:"מסטיק",price:0,c:["#FF4FA0","#7C5CFF"]},{id:"ocean",he:"אוקיינוס",price:60,c:["#1E9BFF","#14C3B0"]},
  {id:"sunset",he:"שקיעה",price:80,c:["#FF6A3D","#FF3D8B"]},{id:"mint",he:"מנטה",price:80,c:["#10B98A","#7C5CFF"]},
  {id:"galaxy",he:"גלקסיה",price:120,c:["#6C4BFF","#1B1060"]},{id:"gold",he:"זהב מלכותי",price:200,c:["#FFC53D","#FF4FA0"]}];
function applySkin(){document.body.dataset.skin=state.skin||"bubblegum"}

function record(item,ok,xp,given,isReview){
  const before=levelInfo().lvl;
  const k=item.k,ts=tstat(k);ts.hist.push(ok?1:0);if(ts.hist.length>30)ts.hist.shift();ts.total++;if(ok)ts.correct++;
  const d=dayRec();d.q++;if(ok)d.c++;d.xp+=xp;state.xp+=xp;
  if(GRAMMAR.includes(k)){const m=state.mast[k]||(state.mast[k]={d:{}});const md=m.d[today()]||(m.d[today()]={q:0,c:0});const helped=ok&&quiz&&quiz.hint;
    if(item.why){if(ok)m.why=(m.why||0)+1}else if(!helped){md.q++;if(ok){md.c++;(m.f||(m.f={}))[item.t]=1}}
    if(!m.at&&isMastered(k)){m.at=today();queueOverlay(()=>masteredOverlay(k))}
    const ks=Object.keys(m.d).sort();while(ks.length>20)delete m.d[ks.shift()];}
  if(item.w){const w=state.words[item.w]||(state.words[item.w]={box:0,due:today()});w.seen=1;
    if(ok){w.box=Math.min(5,w.box+1);w.due=addDays(SRS_INT[Math.min(w.box,SRS_INT.length-1)])}else{w.box=0;w.due=addDays(1)}}
  /* spaced repetition of mistakes: due again after 1, 3, 7, 14 days; cleared after the 14-day check */
  const mi=state.mistakes.findIndex(m=>m.item.id===item.id);
  if(mi>=0){const m=state.mistakes[mi];
    if(ok){m.n=(m.n||0)+1;m.box=(m.box||0)+1;if(m.box>=SRS_INT.length){state.mistakes.splice(mi,1);state.cleared=(state.cleared||0)+1;bump("fixed",1)}else m.due=addDays(SRS_INT[m.box])}
    else{m.n=0;m.box=0;m.due=addDays(1);m.given=given;m.ts=Date.now()}}
  else if(!ok&&!isReview&&!item.noSrs){const store={...item};delete store.retry;state.mistakes.push({item:store,given,n:0,box:0,due:addDays(1),ts:Date.now()});if(state.mistakes.length>120)state.mistakes.shift()}
  bump("answers",1);if(xp)bump("xp",xp);if(ok&&k==="voc")bump("voc",1);
  const after=levelInfo().lvl;if(after>before)pendingLevel=after;
  checkBadges();
  touch();
}

/* ===================== effects: sound + confetti ===================== */
let soundOn=true;try{soundOn=localStorage.getItem("lily-sound")!=="0"}catch(e){}
let AC=null;
const SFX={ok:[[660,.11,0],[990,.16,.09]],no:[[196,.22,0,"triangle"],[165,.25,.12,"triangle"]],combo:[[660,.08,0],[880,.08,.07],[1175,.18,.14]],
  quest:[[784,.1,0],[1046,.2,.1]],badge:[[523,.1,0],[784,.1,.1],[1046,.25,.2]],chest:[[523,.09,0],[659,.09,.08],[784,.09,.16],[1046,.09,.24],[1318,.35,.32]],
  lvl:[[392,.12,0],[523,.12,.12],[659,.12,.24],[784,.4,.36]],tick:[[880,.05,0]]};
function sfx(name){
  if(!soundOn)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t0=AC.currentTime;
    for(const [f,d,st,type] of SFX[name]){const o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t0+st);g.gain.exponentialRampToValueAtTime(.16,t0+st+.012);g.gain.exponentialRampToValueAtTime(.0001,t0+st+d);
      o.connect(g);g.connect(AC.destination);o.start(t0+st);o.stop(t0+st+d+.03)}}catch(e){}
}
const reduced=(()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}})();
const fx=document.getElementById("fx"),fxc=fx.getContext("2d");let parts=[],raf=0;
function confetti(n,y){
  if(reduced)return;
  const W=fx.width=innerWidth*devicePixelRatio,H=fx.height=innerHeight*devicePixelRatio;
  const cs=getComputedStyle(document.body);const cols=["--accent","--accent-2","--gold","--mint","--flame"].map(v=>cs.getPropertyValue(v).trim()||"#FF4FA0");
  const oy=(y==null?.35:y)*H;
  for(let i=0;i<n;i++)parts.push({x:W/2+(Math.random()-.5)*W*.3,y:oy,vx:(Math.random()-.5)*16*devicePixelRatio,vy:(-Math.random()*14-6)*devicePixelRatio,
    s:(5+Math.random()*6)*devicePixelRatio,c:cols[i%cols.length],r:Math.random()*6,vr:(Math.random()-.5)*.4,l:0});
  if(!raf)raf=requestAnimationFrame(tickFx);
}
function tickFx(){
  const W=fx.width,H=fx.height;fxc.clearRect(0,0,W,H);
  parts=parts.filter(p=>p.y<H+40&&p.l<150);
  for(const p of parts){p.l++;p.vy+=.45*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
    fxc.save();fxc.translate(p.x,p.y);fxc.rotate(p.r);fxc.fillStyle=p.c;fxc.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);fxc.restore()}
  raf=parts.length?requestAnimationFrame(tickFx):0;if(!raf)fxc.clearRect(0,0,W,H);
}

/* ===================== icons ===================== */
const CROWN=`<svg class="crown" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 22l12 10 12-18 12 18 12-10-5 28H13z" fill="var(--gold)" stroke="var(--gold-deep)" stroke-width="3" stroke-linejoin="round"/><rect x="12" y="46" width="40" height="8" rx="3" fill="var(--gold-deep)"/><circle cx="8" cy="20" r="4.5" fill="var(--accent)"/><circle cx="32" cy="11" r="5" fill="var(--accent-2)"/><circle cx="56" cy="20" r="4.5" fill="var(--accent)"/><circle cx="25" cy="35" r="2.8" fill="#2A1640"/><circle cx="39" cy="35" r="2.8" fill="#2A1640"/><circle cx="26" cy="34" r="1" fill="#fff"/><circle cx="40" cy="34" r="1" fill="#fff"/><path d="M27 40q5 4.5 10 0" stroke="#2A1640" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="20.5" cy="40" r="3" fill="#FF7FB0" opacity=".75"/><circle cx="43.5" cy="40" r="3" fill="#FF7FB0" opacity=".75"/></svg>`;
const GEM=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="var(--accent-2)"/><path d="M6 3l3 6h6l3-6M2 9h20M12 21L9 9M12 21l3-12" stroke="rgba(255,255,255,.6)" stroke-width="1.1" fill="none" stroke-linejoin="round"/></svg>`;
const FLAME=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6.5 6 6.5 12.2A6.5 6.5 0 0 1 5.5 14.2c0-3.1 2-5.2 3.2-6.2 0 2.2 1.1 3.3 2.2 3.3 0-3.2-1-6.3 1.1-9.3z" fill="var(--flame)"/><path d="M12 12.5c1.2 1.6 3.2 2.7 3.2 5.2a3.2 3.2 0 0 1-6.4 0c0-1.6 1.1-2.7 3.2-5.2z" fill="var(--gold)"/></svg>`;
const BOLT=`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>`;
const BOOK=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/></svg>`;
const MIX=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>`;
const REDO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;
const MEDAL=c=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 4h7l4 12h-7zM33 4h-7l-4 12h7z" fill="var(--accent-2)" opacity=".8"/><circle cx="24" cy="29" r="14" fill="${c}"/><circle cx="24" cy="29" r="10" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/><path d="M24 22l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#fff"/></svg>`;
const CHEST=open=>`<svg viewBox="0 0 150 130" aria-hidden="true">${open?`<g opacity=".9"><circle cx="75" cy="40" r="34" fill="var(--gold)" opacity=".35"/><path d="M60 50l15-30 15 30z" fill="var(--accent-2)"/><path d="M45 56l12-18 10 18z" fill="var(--accent)"/><path d="M85 56l10-18 12 18z" fill="var(--mint)"/></g><path d="M20 30l110 0-8 30H28z" fill="#B5651D" transform="rotate(-18 20 60)"/>`:`<path d="M18 44q57-34 114 0v18H18z" fill="#C8752A" stroke="#7A3E0E" stroke-width="4"/>`}<rect x="18" y="60" width="114" height="58" rx="8" fill="#D9853B" stroke="#7A3E0E" stroke-width="4"/><rect x="18" y="58" width="114" height="10" fill="var(--gold)" stroke="#7A3E0E" stroke-width="3"/><rect x="66" y="56" width="18" height="24" rx="4" fill="var(--gold)" stroke="#7A3E0E" stroke-width="3"/><path d="M40 68v50M110 68v50" stroke="var(--gold-deep)" stroke-width="6"/></svg>`;
const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?"star-on":"star-off"}" stroke-width="1.8"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>`;
const SPK=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>`;
const XICON=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const BACK=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>`;

/* ===================== UI plumbing ===================== */
const app=document.getElementById("app"),nav=document.getElementById("nav"),layer=document.getElementById("layer");
let view={name:"home"},quiz=null,sp=null,pendingLevel=0;
const overlays=[];
function queueOverlay(fn){overlays.push(fn);if(!layer.innerHTML)nextOverlay()}
function nextOverlay(){layer.innerHTML="";const fn=overlays.shift();if(fn)fn()}
function modal(html,bind){layer.innerHTML=`<div class="overlay" role="dialog" aria-modal="true"><div class="modal">${html}</div></div>`;bind&&bind(layer)}
function chestOverlay(title,sub){
  modal(`<h2>${esc(title)}</h2><p class="muted">${esc(sub||"הקישי על התיבה כדי לפתוח")}</p><button class="chest wiggle" id="chest" aria-label="פתיחת התיבה">${CHEST(false)}</button><button class="btn gold wide" id="openc">פתחי את התיבה</button>`,l=>{
    const open=()=>{const r=Math.random();const g=r<.06?60:r<.3?20+Math.floor(Math.random()*16):5+Math.floor(Math.random()*11);
      state.gems+=g;touch();sfx("chest");confetti(g>=60?160:90,.45);
      l.querySelector(".modal").innerHTML=`<h2>${g>=60?"JACKPOT!":"יש!"}</h2><div class="chest">${CHEST(true)}</div><div class="gemrain">${GEM}<span class="ltr">+${g}</span></div><p class="muted">יש לך עכשיו ${state.gems} יהלומים. אפשר לקנות בהם ערכות צבעים בחנות.</p><button class="btn wide" id="okc">מעולה!</button>`;
      l.querySelector("#okc").onclick=()=>{nextOverlay();if(view.name==="home"||view.name==="results")render()}};
    l.querySelector("#chest").onclick=open;l.querySelector("#openc").onclick=open;});
}
function levelOverlay(lv){
  const L=levelInfo();sfx("lvl");confetti(140,.4);
  modal(`${CROWN.replace('class="crown"','style="width:96px;height:96px"')}<h2>עלית לרמה ${lv}!</h2><p style="font-size:19px;font-weight:700;color:var(--accent)">${esc(L.title)}</p><p class="muted">${NAME}, את בדרך להיות מלכת האנגלית.</p><button class="btn wide" id="okl">ממשיכים!</button>`,
    l=>l.querySelector("#okl").onclick=nextOverlay);
}

function rich(s,fill){
  let h=esc(s).replace(/\[\[(.+?)\]\]/g,"<mark>$1</mark>");
  const parts=fill?String(fill).split(" / "):null;let i=0;
  h=h.replace(/___/g,()=>{const p=parts?(parts[i++]||parts[0]):null;return p?`<span class="blank filled">${esc(p)}</span>`:`<span class="blank">___</span>`});
  return h;
}
const plain=s=>String(s).replace(/\[\[|\]\]/g,"");
function fullSentence(item){
  if(item.qHe) return item.o[0];
  if(item.t==="order") return item.chips.join(" ")+item.end;
  if(item.t==="fill") return plain(item.q).replace("___",item.a[0]);
  if(item.t==="mc"){ if(!item.q||item.passage!=null) return item.o[0]; if(item.heOpts) return plain(item.q);
    if(item.q.includes("___")){const parts=item.o[0].split(" / ");let i=0;return plain(item.q).replace(/___/g,()=>parts[i++]||parts[0]).replace(/ '/g,"'")} }
  return plain(item.q||"");
}
const canSpeak=(()=>{try{return "speechSynthesis" in window&&typeof SpeechSynthesisUtterance!=="undefined"}catch(e){return false}})();
function speak(text){if(!canSpeak)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
function toast(msg,icon){let box=document.getElementById("toasts");if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}
  const t=document.createElement("div");t.className="toast";t.innerHTML=(icon||"")+`<span>${esc(msg)}</span>`;box.appendChild(t);setTimeout(()=>t.remove(),2800)}

function go(name,extra){if(sp&&sp.timer){clearInterval(sp.timer);sp.timer=0}view={name,...(extra||{})};render();window.scrollTo(0,0)}
nav.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go)});

function render(){
  ensureQuests();
  nav.hidden=["quiz","speed","talk","talksum","write","who"].includes(view.name)||isParentDevice();
  if(isParentDevice()&&!["pdash","settings","parent","homework","exams"].includes(view.name)){view={name:"pdash"}}
  const map={home:"home",awards:"awards",mistakes:"mist",parent:"parent",pdash:"parent",settings:"parent"};
  ["home","awards","mist","parent"].forEach(n=>document.getElementById("nav-"+n).classList.toggle("on",map[view.name]===n));
  document.getElementById("mbadge").innerHTML=state.mistakes.length?`<span class="nbadge">${state.mistakes.length}</span>`:"";
  ({home:renderHome,topic:renderTopic,quiz:renderQuiz,results:renderResults,mistakes:renderMistakes,parent:renderParent,awards:renderAwards,speed:renderSpeed,
    exams:renderExams,homework:renderHomework,settings:renderSettings,pdash:renderParentDash,
    talk:renderTalk,talksum:renderTalkSum,missions:renderMissions,write:renderWrite,who:renderWho})[view.name]();
}
function renderWho(){
  const last=profileChosen()?PROFILE.id:null;
  app.innerHTML=`<div class="stack" style="padding-top:28px;text-align:center;align-items:center">${miloSvg()}<h1>Hi! I'm Milo</h1><p>מי לומדת ומתרגלת עכשיו?</p>
    ${Object.values(PROFILES).map(p=>`<button class="btn wide${last&&p.id!==last?" ghost":""}" data-who="${p.id}">${esc(p.name)}</button>`).join("")}</div>`;
  app.querySelectorAll("[data-who]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.who;
    try{sessionStorage.setItem("eng-asked","1")}catch(e){}
    if(id!==PROFILE.id){setProfile(id);return}
    try{localStorage.setItem(PROFILE_KEY,id)}catch(e){}
    go("home");
    if(paired()&&!cloud.push)askPush();
  });
}

/* ---- home ---- */
function mascotLine(){
  const d=state.days[today()]||{q:0,xp:0},st=streakDays();
  if(!state.xp) return `היי ${NAME}! אני מילו. נדבר, נקרא ונכתוב באנגלית, קצת בכל יום.`;
  if(minutesToday()>=MAX_MIN) return `תרגלת ${minutesToday()} דקות. מספיק להיום, נתראה מחר!`;
  if(d.xp>=state.goal) return `היעד של היום הושג! כל הכבוד ${NAME}.`;
  if(st>=2&&!d.q) return `יש לך ${st} ימים ברצף. סבב אחד קטן היום ושומרים עליו!`;
  if(state.mistakes.length>=5) return `${state.mistakes.length} טעויות מחכות לתיקון. כל תיקון מקרב אותך למשימה היומית.`;
  return pick([`עוד ${state.goal-d.xp} XP ליעד של היום. את יכולה!`,`${NAME}, מה דעתך לנסות לשבור את השיא שלך באתגר המהירות?`,`כל סבב שמסתיים פותח תיבת אוצר. מה יהיה בה הפעם?`]);
}
const NODE_X=[0,62,92,62,0,-62,-92,-62];
const NODE_C=["var(--accent)","var(--accent-2)","var(--mint)","var(--flame)","#1E9BFF"];
function renderHome(){
  const d=state.days[today()]||{q:0,c:0,xp:0},rec=recommended(),rt=topicById(rec),streak=streakDays(),L=levelInfo();
  const gp=Math.min(1,d.xp/state.goal),R=34,C=2*Math.PI*R;
  const qs=state.quests.ids.map(id=>{const q=QDEF[id],p=qprog(id),done=state.quests.claimed.includes(id);
    return `<div class="quest${done?" done":""}"><span>${q.he}</span><span class="rw">${done?"✓":`<span class="ltr">${p}/${q.goal}</span>`} ${GEM}${QREWARD}</span><div class="qb"><i style="width:${Math.round(p/q.goal*100)}%"></i></div></div>`}).join("");
  app.innerHTML=`
  <div class="top">
    <div class="brand">${CROWN}<div><h1><b>${NAME}</b></h1><small>${PROFILE.app}</small></div></div>
    <div class="pills"><span class="pill" title="ימים ברצף">${FLAME}<span class="ltr">${streak}</span></span><span class="pill" title="יהלומים">${GEM}<span class="ltr">${state.gems}</span></span></div>
  </div>
  <div class="stack">
    <div class="talkhead">${miloSvg()}<div class="bubble">${esc(mascotLine())}</div></div>
    <button class="btn wide talkcta" data-act="talk">🦊 לדבר עם מילו<small>${esc(missionOfTheDay().pic+" "+missionOfTheDay().title)}</small></button>
    <div class="hero">
      <div class="lv"><div class="lvbadge">${L.lvl}</div><div><div class="sub">רמה ${L.lvl}</div><div class="title">${esc(L.title)}</div></div></div>
      <div class="xpbar"><i style="width:${Math.round(L.cur/L.span*100)}%"></i></div>
      <div class="xpnums"><span>עוד ${L.span-L.cur} XP לרמה ${L.lvl+1}</span><span class="ltr">${state.xp} XP</span></div>
    </div>
    ${homeTeacher()}
    <div class="card daily">
      <div class="ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="10"/><circle cx="42" cy="42" r="${R}" fill="none" stroke="var(--mint)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,minutesToday()/GOAL_MIN))}"/></svg>
        <div class="c"><div><b class="ltr">${minutesToday()}</b><br><small>מתוך ${GOAL_MIN} דק׳</small></div></div></div>
      <div class="quests"><b style="font-size:15px">המשימות של היום</b>${qs}</div>
    </div>
    <div class="tiles">
      <button class="tile" style="--c:var(--flame)" data-act="speed"><b>אתגר מהירות</b><small>60 שניות. השיא שלך: <span class="ltr">${state.best.speed}</span></small><svg class="big" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg></button>
      <button class="tile" style="--c:var(--accent)" data-act="review" ${state.mistakes.length?"":"disabled"}>${state.mistakes.length?`<span class="cnt ltr">${state.mistakes.length}</span>`:""}<b>תיקון טעויות</b><small>${state.mistakes.length?"כל תיקון = נקודות":"אין טעויות פתוחות"}</small>${REDO.replace('aria-hidden','class="big" aria-hidden')}</button>
      <button class="tile" style="--c:var(--mint)" data-act="write"><b>כתיבה</b><small>כותבים, מתקנים, משתפרים</small><span class="big" style="font-size:44px;line-height:1">✍️</span></button>
      <button class="tile" style="--c:var(--accent-2)" data-act="missions"><b>משימות שיחה</b><small>${Object.keys((state.coach||{}).done||{}).length} מתוך ${missionsFor().length}</small><span class="big" style="font-size:44px;line-height:1">💬</span></button>
      ${PROFILE.level==="A"?`<button class="tile" style="--c:#1E9BFF" data-act="phon"><b>צלילים ואיות</b><small>שומעים ובוחרים</small><span class="big" style="font-size:44px;line-height:1">🔤</span></button>`
        :`<button class="tile" style="--c:var(--mint)" data-act="ws"><b>דפי העבודה</b><small>דף 4 + דף 5 מהכיתה</small>${BOOK.replace('aria-hidden','class="big" aria-hidden')}</button>`}
      <button class="tile" style="--c:var(--accent-2)" data-act="mixed"><b>תרגול מעורב</b><small>כל הזמנים יחד, כמו במבחן</small>${MIX.replace('aria-hidden','class="big" aria-hidden')}</button>
      <button class="tile" style="--c:#1E9BFF" data-act="listen"><b>הקשבה</b><small>שומעים משפט ומשלימים</small><span class="big" style="font-size:44px;line-height:1">🎧</span></button>
      <button class="tile" style="--c:#10B98A" data-act="speak"><b>דיבור</b><small>אומרים בקול, האפליקציה בודקת</small><span class="big" style="font-size:44px;line-height:1">🎤</span></button>
      <button class="tile" style="--c:var(--gold-deep)" data-act="exam"><b>יש לי מבחן!</b><small>${nextExam()?`${esc(nextExam().title)} · עוד ${daysUntil(nextExam().date)} ימים`:"הכניסי תאריך, ואבנה תוכנית"}</small><span class="big" style="font-size:44px;line-height:1">📅</span></button>
      <button class="tile" style="--c:var(--flame)" data-act="hw"><b>שיעורי בית</b><small>${openHw().length?`${openHw().length} פתוחים`:"אין משימות פתוחות"}</small><span class="big" style="font-size:44px;line-height:1">📝</span></button>
    </div>
    <div class="sec-title"><h3>המסע שלך</h3><small>3 כוכבים = כתר זהב</small></div>
    <div class="path">
      ${TOPICS.filter(t=>t.id!=="ws").map((t,i)=>{const m=mastery(t.id),isRec=t.id===rec,cls=m.stars===3?" mastered":(m.n||isRec)?"":" fresh";
        return `<button class="node${cls}${isRec?" rec":""}" data-topic="${t.id}" style="transform:translateX(${NODE_X[i%NODE_X.length]}px);--c:${NODE_C[i%NODE_C.length]}">
          ${isRec?`<span class="here">כאן!</span>`:`<span class="stars">${[1,2,3].map(s=>STAR(m.stars>=s)).join("")}</span>`}
          <span class="disc">${m.stars===3?CROWN.replace('class="crown"','style="width:46px;height:46px"'):i+1}</span>
          <span class="lbl">${esc(t.he)}<small>${esc(t.en)}</small></span></button>`}).join("")}
    </div>
  </div>`;
  app.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>go("topic",{k:b.dataset.topic}));
  app.querySelectorAll("[data-start]").forEach(b=>b.onclick=()=>startQuiz(b.dataset.start));
  app.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{const a=b.dataset.act;
    if(a==="review")startReview();else if(a==="mixed")startQuiz("mixed");else if(a==="ws")go("topic",{k:"ws"});else if(a==="speed")go("speed",{phase:"intro"});
    else if(a==="listen")startQuiz("listen");else if(a==="speak")startQuiz("speak");else if(a==="exam")go("exams");else if(a==="hw")go("homework");
    else if(a==="talk")startTalk(null,"talk");else if(a==="write")startWriting("write");else if(a==="missions")go("missions");else if(a==="phon")startQuiz("phon",{n:10})});
  bindTeacher();
}

/* ---- topic / lesson ---- */
function renderTopic(){
  const t=topicById(view.k),L=t.lesson,m=mastery(t.id);
  app.innerHTML=`
  <div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button><span class="stars" style="display:flex">${[1,2,3].map(s=>STAR(m.stars>=s)).join("")}</span></div>
  <div class="stack lesson">
    <div><h1>${esc(t.he)}</h1><div class="en muted" style="text-align:right;font-size:18px">${esc(t.en)}</div></div>
    <p>${L.when}</p>
    <div class="formula"><span class="lbl">FORMULA</span>
      ${L.f.map(([s,f])=>`<div class="frow"><span class="sym">${esc(s)}</span><span class="${/[א-ת]/.test(f)?"":"en"}">${esc(f)}</span></div>`).join("")}
    </div>
    ${L.sig.length?`<div class="stack" style="gap:6px"><b>מילות סימן: כשרואים אותן, חושבים על הזמן הזה</b><div class="sigs">${L.sig.map(s=>`<mark>${esc(s)}</mark>`).join("")}</div></div>`:""}
    ${L.rules.length?`<div class="card"><ul>${L.rules.map(r=>`<li>${bidi(r)}</li>`).join("")}</ul></div>`:""}
    ${L.ex.length?`<b>דוגמאות: לחצי על הרמקול כדי לשמוע</b>`:""}
    ${L.ex.map(([en,he])=>`<div class="ex"><div class="row" style="justify-content:space-between"><span class="en">${esc(en)}</span>${canSpeak?`<button class="iconbtn" data-say="${esc(en)}" aria-label="השמעה">${SPK}</button>`:""}</div><span class="he">${esc(he)}</span></div>`).join("")}
    ${L.mist?`<div class="card stack" style="gap:8px"><b>טעויות נפוצות: שימי לב!</b><div class="mistbox">${L.mist.map(([w,r,why])=>`<div class="mrow"><span class="x en">✗ ${esc(w)}</span><span class="v en">✓ ${esc(r)}</span><small>${bidi(why)}</small></div>`).join("")}</div></div>`:""}
    ${GRAMMAR.includes(t.id)?`<div class="card" style="font-size:15px">${m.mastered?`👑 <b>שלטת בנושא!</b> הוא יחזור מדי פעם בחזרות כדי שלא יישכח.`:`<b>איך מגיעים לכתר בנושא?</b> לא מספיק לענות נכון פעם אחת. צריך להראות שהבנת:${Object.entries(evidence(t.id)).map(([k,v])=>`<div>${v?"✅":"⬜"} ${EVIDENCE_HE[k]}</div>`).join("")}`}</div>`:""}
  </div>
  <div class="actions"><button class="btn" id="go">${t.id==="ws"?`פתרי את הדפים (${HAND.filter(h=>h.k==="ws").length} שאלות)`:t.id==="read"?"יאללה! (8 שאלות)":"יאללה, לתרגל! (10 שאלות)"}</button></div>`;
  document.getElementById("back").onclick=()=>go("home");
  document.getElementById("go").onclick=()=>startQuiz(t.id,{step:view.step||null});
  app.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>speak(b.dataset.say));
}

/* ---- quiz ---- */
function startQuiz(k,opts){
  opts=opts||{};let items;
  if(k==="mixed")items=mixedItems(opts.n||12);
  else if(k==="placement")items=placementItems();
  else if(k==="listen")items=listenItems(opts.n||8);
  else if(k==="speak")items=speakItems(opts.n||6);
  else if(k.startsWith("exam:"))items=examItems(k.slice(5),opts.n||15);
  else if(k==="topics")items=topicsItems(opts.topics||[],opts.n||10);
  else items=itemsFor(k,opts.n||10);
  /* one "how did you know?" question, after a few answers of the same topic */
  if(GRAMMAR.includes(k)&&!opts.hw&&WHY[k])items.splice(Math.min(5,items.length),0,whyItem(k));
  const learn=GRAMMAR.includes(k)&&mastery(k).n<10;
  quiz={k,items,i:0,res:[],xp:0,combo:0,review:false,hw:opts.hw||null,step:opts.step||null,place:k==="placement",learn,retries:0,wrongRun:0,t0:Date.now(),fast:0};prepItem();go("quiz");
}
function startReview(opts){
  opts=opts||{};
  const due=state.mistakes.filter(isDue),pool=due.length?due:state.mistakes;
  const items=shuffle(pool).slice(0,opts.n||10).map(m=>m.item);
  if(!items.length)return;
  quiz={k:"review",items,i:0,res:[],xp:0,combo:0,review:true,step:opts.step||null,hw:opts.hw||null,retries:0,wrongRun:0,t0:Date.now(),fast:0};prepItem();go("quiz");
}
function prepItem(){
  const it=quiz.items[quiz.i];quiz.tries=0;quiz.done=false;quiz.given="";quiz.fb=null;quiz.shake=false;quiz.hint=false;quiz.qt=Date.now();quiz.heard="";
  if(it.t==="mc") quiz.opts=shuffle(it.o);
  if(it.t==="order"){let b;do{b=shuffle(it.chips.map((c,i)=>i))}while(it.chips.length>2&&b.every((x,i)=>x===i));quiz.bank=b;quiz.built=[]}
}
const PRAISE=["Amazing!","Nailed it!","Queen!","Brilliant!","Perfect!","You got it!","Wow!"];
function renderQuiz(){
  const it=quiz.items[quiz.i],n=quiz.items.length;
  const label=quiz.hw?"שיעורי בית":quiz.k==="phon"?"צלילים ואיות":quiz.k==="review"?"חזרה על טעויות":quiz.k==="mixed"?"תרגול מעורב":quiz.k==="placement"?"מבחן מיון":quiz.k==="listen"?"הקשבה":quiz.k==="speak"?"דיבור":quiz.k.startsWith("exam:")?"הכנה למבחן":quiz.k==="topics"?"תרגול נושאים":topicById(quiz.k).he;
  if(it.t==="teach"){renderTeach(it,label);return}
  let body="";
  if(it.aud) body+=`<button class="btn wide" id="play" style="--c:var(--accent-2)">${SPK} השמעה (אפשר שוב ושוב)</button>`;
  if(it.passage!=null){const P=PASSAGES[it.passage];body+=`<div class="passage"><h3>${esc(P.title)}</h3>${esc(P.text)}</div>`}
  body+=`<div class="ask">${esc(it.ask||(it.aud?"הקשיבי והשלימי את מה ששמעת":it.t==="say"?"הקשיבי, ואז אמרי את המשפט בקול":it.t==="fill"?"השלימי את הפועל בצורה הנכונה":it.t==="order"?"סדרי את המילים":"בחרי את התשובה הנכונה"))}</div>`;
  if(it.t==="say"){
    body+=`<div class="sentence">${E(it.say)}</div>${it.he?`<div class="muted" style="font-size:15px">${esc(it.he)}</div>`:""}
    <div class="row wrap" style="gap:8px"><button class="btn ghost" id="hear">${SPK} איך זה נשמע</button>${canListen?`<button class="btn" id="mic" ${quiz.done?"disabled":""}>🎤 ${quiz.listening?"מקשיבה…":"לחצי ודברי"}</button>`:""}</div>
    ${quiz.heard?`<div class="hint">שמעתי: <bdi class="en">${esc(quiz.heard)}</bdi></div>`:""}
    ${canListen?"":`<p class="muted">הדפדפן הזה לא תומך בזיהוי דיבור. אפשר לתרגל בקול ולהמשיך.</p>`}`;
  }
  if(it.t!=="order"&&it.t!=="say"&&it.q) body+=`<div class="sentence${it.qHe?" he":""}">${rich(it.q,quiz.done&&it.t==="fill"?it.a[0]:quiz.done&&it.t==="mc"&&it.q.includes("___")&&!it.heOpts?it.o[0]:null)}</div>`;
  if(quiz.learn&&!quiz.done&&(it.t==="fill"||it.t==="order")){
    const L=topicById(it.k)&&topicById(it.k).lesson;
    if(L&&L.f.length) body+=quiz.hint?`<div class="hintbox">${L.f.map(([s,x])=>`<div><b>${esc(s)}</b> <span class="${/[א-ת]/.test(x)?"":"en"}">${esc(x)}</span></div>`).join("")}</div>`:`<button class="linkbtn" id="hintbtn">💡 רמז: להזכיר לי את הנוסחה</button>`;
  }
  if(it.t==="fill"){
    body+=(it.aud?"":`<div class="hint">${esc(it.hl||"verb")}: <b>${esc(it.h)}</b></div>`)+`
    <input id="ans" class="ans${quiz.fb?(quiz.fb.cls==="ok"?" ok":quiz.fb.cls==="no"?" no":""):""}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="type here…" value="${esc(quiz.given)}" ${quiz.done?"disabled":""}>`;
  }
  if(it.t==="mc"){
    body+=`<div class="opts">${quiz.opts.map((o,i)=>{let c="";if(quiz.done){if(o===it.o[0])c=" ok";else if(o===quiz.given)c=" no"}
      return `<button class="opt${it.heOpts?" he":""}${c}" data-o="${i}" ${quiz.done?"disabled":""}>${it.heOpts?bidi(o):esc(o)}</button>`}).join("")}</div>`;
  }
  if(it.t==="order"){
    const bcls=quiz.fb?(quiz.fb.cls==="ok"?" ok":quiz.fb.cls==="no"?" no":""):"";
    body+=`<div class="build${bcls}" id="build">${quiz.built.map((ci,pos)=>`<button class="wchip" data-b="${pos}" ${quiz.done?"disabled":""}>${esc(it.chips[ci])}</button>`).join("")}${quiz.built.length===it.chips.length?`<span class="endmark">${esc(it.end)}</span>`:""}</div>
    <div class="bank">${quiz.bank.map(ci=>`<button class="wchip${quiz.built.includes(ci)?" used":""}" data-c="${ci}" ${quiz.done?"disabled":""}>${esc(it.chips[ci])}</button>`).join("")}</div>`;
  }
  let fb="";
  if(quiz.fb){
    const f=quiz.fb;
    fb=`<div class="feedback ${f.cls}" role="status"><span class="head">${f.head}</span>
      ${f.cls!=="retry"?`<div class="full">${esc(fullSentence(it))}</div>`:""}
      ${f.cls==="no"&&quiz.given?`<div style="font-size:15px">התשובה שלך: <bdi class="en" style="font-weight:400">${esc(quiz.given)}</bdi></div>`:""}
      <div>${f.msg}</div>
      ${f.cls!=="retry"&&canSpeak&&!it.qHe&&!(it.heOpts&&!it.q)?`<button class="speak" id="say">${SPK} השמעה</button>`:""}
    </div>`;
  }
  const btn=quiz.done?`<button class="btn${quiz.fb&&quiz.fb.cls==="ok"?" good":""}" id="next">${quiz.i+1<n?"המשך":"לסיכום ולתיבה"}</button>`
    :it.t==="mc"?"":it.t==="say"?`<button class="btn ghost" id="skip">${canListen?"דלגי על המשפט":"אמרתי בקול, המשך"}</button>`
    :`<button class="btn" id="check" ${it.t==="order"&&quiz.built.length!==it.chips.length?"disabled":""}>${quiz.tries?"בדיקה שוב":"בדיקה"}</button>`;
  app.innerHTML=`
  <div class="qhead"><button class="iconbtn" id="quit" aria-label="יציאה">${XICON}</button>
    <div class="prog" aria-label="התקדמות"><i style="width:${Math.round((quiz.i+(quiz.done?1:0))/n*100)}%"></i></div>
    <span class="combo${quiz.combo>=3?" hot":""}">${quiz.combo>=2?FLAME+`<span>${quiz.combo}</span>`:""}</span></div>
  <div class="muted" style="font-size:14px;margin-bottom:8px">${esc(label)} · ${quiz.i+1} מתוך ${n}</div>
  <div class="stack"><div class="qcard${quiz.shake?" shake":""}">${body}</div>${fb}</div>
  ${btn?`<div class="actions">${btn}</div>`:""}`;
  quiz.shake=false;
  document.getElementById("quit").onclick=()=>{if(quiz.res.length)go("results");else go("home")};
  const inp=document.getElementById("ans");
  if(inp&&!quiz.done){inp.focus({preventScroll:true});inp.oninput=()=>{quiz.given=inp.value};inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();submit()}}}
  app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{quiz.given=quiz.opts[+b.dataset.o];submit()});
  app.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const ci=+b.dataset.c;if(!quiz.built.includes(ci)){quiz.built.push(ci);quiz.fb=quiz.fb&&quiz.fb.cls==="retry"?quiz.fb:null;renderQuiz()}});
  app.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{quiz.built.splice(+b.dataset.b,1);renderQuiz()});
  const ch=document.getElementById("check");if(ch)ch.onclick=submit;
  const nx=document.getElementById("next");if(nx){nx.onclick=next;nx.focus({preventScroll:true})}
  const sy=document.getElementById("say");if(sy)sy.onclick=()=>speak(fullSentence(it));
  const hb=document.getElementById("hintbtn");if(hb)hb.onclick=()=>{quiz.hint=true;quiz.usedHint=(quiz.usedHint||0)+1;renderQuiz()};
  const pl=document.getElementById("play");if(pl){pl.onclick=()=>speak(fullSentence(it));if(quiz.played!==quiz.i){quiz.played=quiz.i;setTimeout(()=>speak(fullSentence(it)),350)}}
  const hr=document.getElementById("hear");if(hr)hr.onclick=()=>speak(it.say);
  const mc=document.getElementById("mic");if(mc)mc.onclick=()=>listenOnce(txt=>{quiz.heard=txt;quiz.given=txt;submit()});
  const sk=document.getElementById("skip");if(sk)sk.onclick=()=>{quiz.skipSay=true;quiz.given="";submit()};
}
function retryHint(it){
  const t=topicById(it.k);const f=t&&t.lesson.f.length?t.lesson.f.map(([s,x])=>`<div class="en" style="font-size:15px;text-align:left">${esc(s)}  ${esc(x)}</div>`).join(""):"";
  return f?`רמז, הנוסחה:${f}`:"קראי שוב את המשפט וחפשי את מילת הסימן.";
}
function submit(){
  const it=quiz.items[quiz.i];if(quiz.done)return;
  let ok=false,close=false;
  if(it.t==="say"){
    if(quiz.skipSay){quiz.skipSay=false;quiz.done=true;quiz.res.push({item:it,ok:true,given:"",skip:true});quiz.fb={cls:"ok",head:"ממשיכים",msg:it.ex||""};renderQuiz();return}
    const sc=sayScore(it.say,quiz.given);ok=sc>=.8;close=sc>=.55;
  }
  else if(it.t==="fill"){const r=checkFill(it,quiz.given);if(r.empty){toast("כתבי תשובה קודם");return}ok=r.ok;close=r.close}
  else if(it.t==="mc") ok=quiz.given===it.o[0];
  else {quiz.given=quiz.built.map(ci=>it.chips[ci]).join(" ");ok=norm(quiz.given)===norm(it.a[0])}
  quiz.tries++;
  const diag=ok?"":diagnose(it,quiz.given);
  if(!ok&&it.t!=="mc"&&quiz.tries===1&&!quiz.place){
    quiz.combo=0;quiz.shake=true;sfx("no");
    quiz.fb={cls:"retry",head:it.t==="say"?(close?"כמעט! נסי שוב":"עוד ניסיון"):close?"כמעט! בדקי את האיות":"עוד ניסיון אחד",
      msg:it.t==="say"?"הקשיבי שוב לדוגמה ואמרי לאט וברור.":diag?`<div class="diag">💡 ${diag}</div>`:close?"התשובה קרובה מאוד, יש טעות קטנה באיות או בסדר.":retryHint(it)};
    renderQuiz();return;
  }
  quiz.done=true;
  const secs=(Date.now()-quiz.qt)/1000;
  if(quiz.tries===1&&(it.t!=="mc"&&secs<2.5||it.t==="mc"&&secs<1.2&&String(it.q||"").length>35)){quiz.fast++;const dd=dayRec();dd.fast=(dd.fast||0)+1}
  {const dd=dayRec();dd.sec=Math.round((dd.sec||0)+Math.min(secs,90))}
  const firstTry=quiz.tries===1,okFirst=ok&&firstTry;
  let xp=0;
  if(okFirst){quiz.combo++;xp=10+(quiz.combo>=3?2:0)+(quiz.combo>=5?3:0)}else if(ok){xp=4;quiz.combo=0}else quiz.combo=0;
  quiz.xp+=xp;
  quiz.res.push({item:it,ok:okFirst,given:quiz.given,second:ok&&!firstTry});
  if(okFirst){state.best.combo=Math.max(state.best.combo||0,quiz.combo);bump("combo",quiz.combo,"max")}
  record(it,okFirst,xp,quiz.given,quiz.review);
  const milestone=okFirst&&(quiz.combo===3||quiz.combo===5||quiz.combo===10||quiz.combo===15);
  if(ok){sfx(milestone?"combo":"ok");confetti(milestone?70:24,.55)}else{sfx("no");quiz.shake=true}
  const comboTxt=milestone?` · רצף ${quiz.combo}!`:"";
  quiz.fb=ok?{cls:"ok",head:firstTry?`<span class="enw">${pick(PRAISE)}</span> <span class="ltr">+${xp}</span>${comboTxt}`:`נכון בניסיון השני <span class="ltr">+${xp}</span>`,msg:it.ex}
            :{cls:"no",head:"לא נורא, ככה זה נכון:",msg:(diag?`<div class="diag">💡 ${diag}</div>`:"")+(it.ex||"")};
  /* the teacher loop: a wrong answer comes back later in this round, in a new version; two wrong in a row → re-teach */
  if(!okFirst&&!quiz.place&&it.t!=="say"){
    quiz.wrongRun++;
    if(quiz.retries<4){
      const twin=twinOf(it);if(twin){quiz.retries++;quiz.items.splice(Math.min(quiz.i+3,quiz.items.length),0,twin)}
      if(ok===false&&quiz.wrongRun>=2&&topicById(it.k)&&!quiz.items.slice(quiz.i+1,quiz.i+2).some(x=>x.t==="teach")){quiz.items.splice(quiz.i+1,0,{t:"teach",k:it.k,id:"teach"+quiz.i});quiz.wrongRun=0}
    }
  } else if(okFirst) quiz.wrongRun=0;
  renderQuiz();
}
/* a fresh version of the same skill: a newly generated item of the same topic, or the same hand-written item reshuffled */
function twinOf(it){
  if(it.passage!=null||it.why)return null;
  let t=null;
  if(it.k==="voc"&&it.w){const w=VOCAB.find(x=>x[0]===it.w);if(w)t=genVocabItem(w,shuffle(VOCAB.filter(x=>x!==w)).slice(0,3),Math.random());if(t)t.w=it.w}
  else if(GEN[it.k]&&!HAND.includes(it)&&it.k!=="ws"){for(let g=0;g<6;g++){const c=normItem(GEN[it.k]());if(c.id!==it.id){t=c;break}}}
  if(!t){t={...it};}
  t=normItem(t);t.retry=1;t.noSrs=1;if(it.aud)t.aud=1;return t;
}
function renderTeach(it,label){
  const t=topicById(it.k),L=t.lesson;
  app.innerHTML=`
  <div class="qhead"><button class="iconbtn" id="quit" aria-label="יציאה">${XICON}</button><div class="prog"><i style="width:${Math.round(quiz.i/quiz.items.length*100)}%"></i></div><span class="combo"></span></div>
  <div class="muted" style="font-size:14px;margin-bottom:8px">${esc(label)}</div>
  <div class="stack lesson">
    <div class="card stack" style="gap:10px"><b style="font-size:18px">רגע, בואי נחזור על הכלל 👑</b>
      <p style="margin:0">${L.when}</p>
      <div class="formula"><span class="lbl">FORMULA</span>${L.f.map(([s,f])=>`<div class="frow"><span class="sym">${esc(s)}</span><span class="${/[א-ת]/.test(f)?"":"en"}">${esc(f)}</span></div>`).join("")}</div>
      ${L.mist?`<div class="mistbox">${L.mist.map(([w,r,why])=>`<div class="mrow"><span class="x en">✗ ${esc(w)}</span><span class="v en">✓ ${esc(r)}</span><small>${bidi(why)}</small></div>`).join("")}</div>`:""}
      ${L.ex[0]?`<div class="ex"><span class="en">${esc(L.ex[0][0])}</span><span class="he">${esc(L.ex[0][1])}</span></div>`:""}
    </div>
  </div>
  <div class="actions"><button class="btn" id="next">הבנתי, ממשיכים</button></div>`;
  document.getElementById("quit").onclick=()=>{if(quiz.res.length)go("results");else go("home")};
  document.getElementById("next").onclick=()=>{quiz.i++;if(quiz.i>=quiz.items.length){finishRound();return}prepItem();renderQuiz();window.scrollTo(0,0)};
}
function next(){
  /* at 15 minutes no new question is opened (homework and placement may finish) */
  if(minutesToday()>=MAX_MIN&&!quiz.place&&!quiz.hw&&quiz.i+1<quiz.items.length){quiz.items.length=quiz.i+1;toast("תרגלת "+MAX_MIN+" דקות. מסיימים להיום 👏")}
  quiz.i++;if(quiz.i>=quiz.items.length){finishRound();return}prepItem();renderQuiz();window.scrollTo(0,0)}
function finishRound(){
  const scored=quiz.res.filter(r=>!r.item.retry&&!r.skip),n=scored.length,c=scored.filter(r=>r.ok).length;
  quiz.pct=n?Math.round(c/n*100):0;
  if(quiz.i>=quiz.items.length&&n>0){
    roundHooks(quiz);
    state.rounds=(state.rounds||0)+1;
    if(c/n>=.8)bump("round80",1);
    if(c===n)state.flags.perfect=1;
    if(quiz.k==="ws")state.flags.ws=1;
    if(quiz.k==="read")state.flags.read=1;
    quiz.chest=true;checkBadges();touch();
  }
  go("results");
}

/* ---- results ---- */
function renderResults(){
  const scored=quiz.res.filter(r=>!r.item.retry&&!r.skip),n=scored.length,c=scored.filter(r=>r.ok).length,pct=n?Math.round(c/n*100):0;
  const wrong=quiz.res.filter(r=>!r.ok&&!r.item.retry&&!r.skip);
  const hwMsg=resultsNote(quiz,pct);
  const stamp=pct===100?["מושלם!","var(--gold-deep)"]:pct>=80?["מלכה!","var(--good)"]:pct>=60?["יפה מאוד","var(--accent)"]:pct>=40?["בדרך הנכונה","var(--warn)"]:["עוד סבב וזה שלך","var(--bad)"];
  app.innerHTML=`
  <div class="stack" style="padding-top:12px">
    <div class="card stack" style="align-items:center;text-align:center;gap:12px">
      ${CROWN.replace('class="crown"','style="width:70px;height:70px"')}
      <span class="stamp" style="color:${stamp[1]}">${stamp[0]}</span>
      <div class="score ltr">${c}/${n}</div>
      <div class="rewards"><span class="reward" style="color:var(--accent)">XP <span class="ltr">+${quiz.xp}</span></span><span class="reward">${FLAME}<span class="ltr">${streakDays()}</span></span></div>
      ${quiz.chest?`<button class="btn gold wide" id="chestbtn">פתחי את תיבת האוצר</button>`:""}
    </div>
    ${hwMsg}
    <div class="card" id="feel" style="text-align:center"><b>איך היה הסבב?</b><div class="row" style="justify-content:center;gap:10px;margin-top:8px">${[["easy","😎 קל"],["ok","🙂 בסדר"],["hard","😵 קשה"]].map(([v,l])=>`<button class="btn ghost" data-feel="${v}">${l}</button>`).join("")}</div></div>
    ${wrong.length?`<h3>מה לחזור עליו</h3><p class="muted" style="font-size:15px">השאלות האלה נכנסו לחזרה. הן יחזרו מחר, אחרי 3 ימים, אחרי שבוע ואחרי שבועיים, עד שהן יושבות בזיכרון.</p>
    <div class="mlist">${wrong.map(r=>mistakeCard(r.item,r.given)).join("")}</div>`:`<p style="text-align:center;font-weight:700">כל התשובות נכונות בניסיון הראשון!</p>`}
  </div>
  <div class="actions"><button class="btn" id="again">${quiz.review?"עוד תיקונים":"עוד סבב"}</button><button class="btn ghost" id="home">למסע</button></div>`;
  app.querySelectorAll("[data-feel]").forEach(b=>b.onclick=()=>{const d=dayRec();(d.feel||(d.feel={}))[b.dataset.feel]=(d.feel[b.dataset.feel]||0)+1;touch();document.getElementById("feel").innerHTML=b.dataset.feel==="hard"?"<b>תודה שסיפרת. בפעם הבאה נלך צעד-צעד 💪</b>":"<b>תודה!</b>"});
  if(pct>=70)confetti(pct===100?160:100,.3);
  const cb=document.getElementById("chestbtn");
  if(cb)cb.onclick=()=>{quiz.chest=false;cb.remove();queueOverlay(()=>chestOverlay("תיבת אוצר!","הרווחת אותה כשסיימת את הסבב"))};
  if(pendingLevel){const lv=pendingLevel;pendingLevel=0;queueOverlay(()=>levelOverlay(lv))}
  document.getElementById("again").onclick=()=>quiz.review?(state.mistakes.length?startReview({hw:quiz.hw}):go("home")):startQuiz(quiz.k,{hw:quiz.hw,n:quiz.hwN});
  document.getElementById("home").onclick=()=>go("home");
}
function mistakeCard(it,given){
  const q=it.t==="order"?`<span class="muted">(${it.chips.length} מילים לסידור)</span>`:rich(it.q||"",null);
  return `<div class="mitem"><div class="q${it.qHe?" he":""}">${q}</div>
    ${given?`<div class="yours">ענית: <bdi class="en">${esc(given)}</bdi></div>`:""}
    <div class="right">נכון: <bdi class="en">${esc(fullSentence(it))}</bdi></div>
    <div style="font-size:15px">${it.ex}</div></div>`;
}

/* ---- speed challenge ---- */
function speedItem(){
  for(let g=0;g<50;g++){
    const k=pick(GRAMMAR);let it=null;
    if(Math.random()<.45){const h=HAND.filter(x=>x.k===k&&x.t==="mc");if(h.length)it=pick(h)}
    if(!it&&GEN[k]){const x=GEN[k]();if(x.t==="mc")it=x}
    if(!it&&Math.random()<.25)it=genVocab();
    if(it)return normItem(it);
  }
  return normItem(genVocab());
}
const SPEED_SECS=60;
function renderSpeed(){
  if(view.phase==="intro"){
    app.innerHTML=`<div class="top"><button class="iconbtn" id="back" aria-label="חזרה">${BACK}</button></div>
    <div class="card stack" style="align-items:center;text-align:center;gap:14px;padding-block:28px">
      <div style="width:84px;height:84px;color:var(--flame)">${BOLT}</div>
      <h1>אתגר מהירות</h1>
      <p>${SPEED_SECS} שניות. כמה תשובות נכונות תספיקי?<br>כל תשובה נכונה = <span class="ltr">3 XP</span> ויהלום אחד.</p>
      <div class="rewards"><span class="reward">השיא שלך: <span class="ltr">${state.best.speed}</span></span></div>
      <button class="btn wide" id="startsp" style="--c:var(--flame)">צאי לדרך!</button>
    </div>`;
    document.getElementById("back").onclick=()=>go("home");
    document.getElementById("startsp").onclick=()=>{sp={score:0,start:Date.now(),it:speedItem(),lock:false,wrong:0,timer:0};
      sp.opts=shuffle(sp.it.o);view={name:"speed",phase:"play"};render();
      sp.timer=setInterval(()=>{const left=SPEED_SECS-(Date.now()-sp.start)/1000;const bar=document.getElementById("tbar");
        if(bar)bar.style.width=Math.max(0,left/SPEED_SECS*100)+"%";const tl=document.getElementById("tleft");if(tl)tl.textContent=Math.max(0,Math.ceil(left));
        if(left<=0){clearInterval(sp.timer);sp.timer=0;endSpeed()}},200)};
    return;
  }
  if(view.phase==="play"){
    const it=sp.it;
    app.innerHTML=`<div class="qhead"><button class="iconbtn" id="quit" aria-label="יציאה">${XICON}</button><div class="timer" style="flex:1"><i id="tbar" style="width:${Math.max(0,(SPEED_SECS-(Date.now()-sp.start)/1000)/SPEED_SECS*100)}%"></i></div>
      <span class="combo"><span id="tleft" class="ltr">${Math.ceil(SPEED_SECS-(Date.now()-sp.start)/1000)}</span></span></div>
      <div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="muted">אתגר מהירות</span><span class="scorebig ltr">${sp.score}</span></div>
      <div class="qcard" id="spcard"><div class="ask">${esc(it.ask||"בחרי מהר!")}</div>
        ${it.q?`<div class="sentence${it.qHe?" he":""}">${rich(it.q,null)}</div>`:""}
        <div class="opts">${sp.opts.map((o,i)=>`<button class="opt${it.heOpts?" he":""}" data-o="${i}">${esc(o)}</button>`).join("")}</div></div>`;
    document.getElementById("quit").onclick=()=>{clearInterval(sp.timer);sp.timer=0;go("home")};
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{
      if(sp.lock||!sp.timer)return;sp.lock=true;
      const given=sp.opts[+b.dataset.o],ok=given===it.o[0];
      b.classList.add(ok?"ok":"no");if(!ok){const r=[...app.querySelectorAll("[data-o]")].find(x=>sp.opts[+x.dataset.o]===it.o[0]);if(r)r.classList.add("ok");document.getElementById("spcard").classList.add("flash-no")}
      if(ok){sp.score++;sfx("ok")}else{sp.wrong++;sfx("no")}
      record(it,ok,ok?3:0,given,false);
      setTimeout(()=>{if(!sp.timer)return;sp.it=speedItem();sp.opts=shuffle(sp.it.o);sp.lock=false;renderSpeed()},ok?350:1100);
    });
    return;
  }
  // done
  const best=sp.newBest;
  app.innerHTML=`<div class="card stack" style="align-items:center;text-align:center;gap:14px;padding-block:28px;margin-top:12px">
    <div style="width:70px;height:70px;color:var(--flame)">${BOLT}</div>
    ${best?`<span class="stamp" style="color:var(--gold-deep)">שיא חדש!</span>`:`<h2>הזמן נגמר!</h2>`}
    <div class="score ltr">${sp.score}</div>
    <p class="muted">תשובות נכונות ב־${SPEED_SECS} שניות · השיא: <span class="ltr">${state.best.speed}</span></p>
    <div class="rewards"><span class="reward" style="color:var(--accent)">XP <span class="ltr">+${sp.score*3}</span></span><span class="reward">${GEM}<span class="ltr">+${sp.score}</span></span></div>
    ${sp.wrong?`<p style="font-size:15px">הטעויות מהאתגר נשמרו ב"תיקון טעויות".</p>`:""}
  </div>
  <div class="actions"><button class="btn" id="again" style="--c:var(--flame)">שוב! לשבור את השיא</button><button class="btn ghost" id="home">למסע</button></div>`;
  if(best||sp.score>=10)confetti(best?160:80,.3);
  document.getElementById("again").onclick=()=>go("speed",{phase:"intro"});
  document.getElementById("home").onclick=()=>go("home");
  if(pendingLevel){const lv=pendingLevel;pendingLevel=0;queueOverlay(()=>levelOverlay(lv))}
}
function endSpeed(){
  sp.newBest=sp.score>(state.best.speed||0)&&sp.score>0;
  if(sp.newBest)state.best.speed=sp.score;
  state.gems+=sp.score;bump("speed",1);checkBadges();touch();
  if(sp.newBest)sfx("badge");
  view={name:"speed",phase:"done"};render();
}

/* ---- mistakes ---- */
function renderMistakes(){
  const ms=state.mistakes.slice().reverse();
  app.innerHTML=`
  <div class="top"><h1>תיקון טעויות</h1></div>
  <div class="stack">
    <p class="muted">כל שאלה שטעית בה נשמרת כאן. היא יוצאת מהרשימה אחרי שתי תשובות נכונות, וכל תיקון נספר במשימות היומיות.</p>
    ${ms.length?`<button class="btn wide" id="rv">התחילי תיקון (${Math.min(10,ms.length)} שאלות)</button>
      <div class="mlist">${ms.map(m=>`<div>${mistakeCard(m.item,m.given)}<div class="muted" style="font-size:13px;margin-top:4px">${esc(topicById(m.item.k).he)} · ${m.n}/2 תשובות נכונות</div></div>`).join("")}</div>`
      :`<div class="card" style="text-align:center">אין טעויות פתוחות. כל שאלה שתטעי בה תופיע כאן לתיקון.</div>`}
  </div>`;
  const rv=document.getElementById("rv");if(rv)rv.onclick=startReview;
}

/* ---- awards & shop ---- */
function renderAwards(){
  const L=levelInfo(),got=BADGES.filter(b=>state.badges[b.id]).length;
  app.innerHTML=`
  <div class="top"><h1>פרסים וחנות</h1><span class="pill">${GEM}<span class="ltr">${state.gems}</span></span></div>
  <div class="stack">
    <div class="stats">
      <div class="stat"><small>רמה</small><b>${L.lvl}</b><small>${esc(L.title)}</small></div>
      <div class="stat"><small>פרסים</small><b class="ltr">${got}/${BADGES.length}</b></div>
      <div class="stat"><small>שיא מהירות</small><b>${state.best.speed}</b></div>
    </div>
    <h3>הפרסים שלי</h3>
    <div class="badges">${BADGES.map(b=>`<div class="badge-c${state.badges[b.id]?"":" locked"}">${MEDAL(b.c)}<b>${esc(b.he)}</b><small>${esc(b.d)}</small></div>`).join("")}</div>
    <h3>חנות ערכות צבעים</h3>
    <p class="muted" style="font-size:15px">יהלומים מרוויחים מתיבות אוצר, ממשימות יומיות ומאתגר המהירות.</p>
    <div class="skins">${SKINS.map(s=>{const own=state.skins.includes(s.id),on=state.skin===s.id;
      return `<div class="skin${on?" on":""}"><div class="sw" style="background:linear-gradient(135deg,${s.c[0]},${s.c[1]})"></div><b>${esc(s.he)}</b>
        ${on?`<span class="muted" style="font-size:14px">בשימוש</span>`:own?`<button class="btn ghost" data-use="${s.id}" style="min-height:40px;font-size:15px;padding:6px">להפעיל</button>`
          :`<button class="btn" data-buy="${s.id}" style="min-height:40px;font-size:15px;padding:6px" ${state.gems<s.price?"disabled":""}><span class="pr">${GEM}${s.price}</span></button>`}</div>`}).join("")}</div>
    <div class="card row" style="justify-content:space-between"><b>מחליפים לומדת</b><button class="btn ghost" id="swp" style="min-height:40px;font-size:15px;padding:6px 14px">${esc(Object.values(PROFILES).find(p=>p.id!==PROFILE.id).name)}</button></div>
    <div class="card row" style="justify-content:space-between"><b>צלילים</b><button class="btn ghost" id="snd" style="min-height:40px;font-size:15px;padding:6px 14px">${soundOn?"פועלים":"כבויים"}</button></div>
  </div>`;
  app.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const s=SKINS.find(x=>x.id===b.dataset.buy);if(state.gems<s.price)return;
    state.gems-=s.price;state.skins.push(s.id);state.skin=s.id;applySkin();sfx("badge");confetti(90,.4);checkBadges();touch();toast(`ערכת "${s.he}" נפתחה!`);renderAwards()});
  app.querySelectorAll("[data-use]").forEach(b=>b.onclick=()=>{state.skin=b.dataset.use;applySkin();touch();renderAwards()});
  document.getElementById("swp").onclick=()=>setProfile(Object.keys(PROFILES).find(id=>id!==PROFILE.id));
  document.getElementById("snd").onclick=()=>{soundOn=!soundOn;try{localStorage.setItem("lily-sound",soundOn?"1":"0")}catch(e){}if(soundOn)sfx("ok");renderAwards()};
}

/* ---- parent ---- */
function syncLine(){
  const m={ok:["ok","נשמר בחשבון: אפשר לפתוח את הדוח מכל מכשיר"],warn:["warn","שמירה בענן לא זמינה כרגע; נשמר במכשיר הזה"],readonly:["warn","אין הרשאת כתיבה; נשמר רק במכשיר הזה"],local:["","נשמר במכשיר הזה בלבד"]}[sync]||["",""];
  return `<div class="sync" id="syncline"><span class="dot ${m[0]}"></span>${m[1]}</div>`;
}
function renderParent(){
  const days=[];const d0=new Date();for(let i=13;i>=0;i--){const d=new Date(d0);d.setDate(d0.getDate()-i);const key=dkey(d);days.push({key,day:d.getDate(),...(state.days[key]||{q:0,c:0,xp:0})})}
  const maxQ=Math.max(10,...days.map(x=>x.q));
  const week=days.slice(7),wq=week.reduce((a,b)=>a+b.q,0),wc=week.reduce((a,b)=>a+b.c,0),active=week.filter(x=>x.q).length;
  const rows=TOPICS.map(t=>({t,m:mastery(t.id),s:tstat(t.id)}));
  const weak=rows.filter(r=>r.m.n>=5).sort((a,b)=>a.m.acc-b.m.acc).slice(0,3).filter(r=>r.m.acc<.8);
  const col=a=>a>=.85?"var(--good)":a>=.6?"var(--warn)":"var(--bad)";
  const L=levelInfo();
  app.innerHTML=`
  <div class="top"><h1>דוח להורה</h1><button class="iconbtn" id="refresh" aria-label="רענון"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg></button></div>
  <div class="stack">
    ${isParentDevice()?"":cloudCard()}
    ${paired()?"":syncLine()}
    <div class="stats">
      <div class="stat"><small>7 ימים אחרונים</small><b class="ltr">${active}/7</b><small>ימי תרגול</small></div>
      <div class="stat"><small>שאלות השבוע</small><b>${wq}</b><small>${wq?Math.round(wc/wq*100)+"% נכון":"אין עדיין"}</small></div>
      <div class="stat"><small>רמה</small><b>${L.lvl}</b><small>${state.mistakes.length} טעויות פתוחות</small></div>
    </div>
    <div class="card stack"><h3>פעילות ב־14 ימים</h3>
      <div class="days">${days.map(x=>`<div title="${x.key}: ${x.q} שאלות, ${x.c} נכונות"><i class="${x.q?"":"zero"}" style="height:${Math.round(x.q/maxQ*80)}%"></i><span>${x.day}</span></div>`).join("")}</div>
      <small class="muted">גובה העמודה = מספר השאלות שנענו באותו יום</small>
    </div>
    <div class="card stack"><h3>איפה היא מתקשה</h3>
      ${weak.length?`<ul style="margin:0;padding-inline-start:20px">${weak.map(r=>`<li><b>${esc(r.t.he)}</b> (<span class="en">${esc(r.t.en)}</span>): ${Math.round(r.m.acc*100)}% נכון ב־${r.m.n} התשובות האחרונות</li>`).join("")}</ul>`
        :`<p class="muted">${rows.some(r=>r.m.n>=5)?"אין נושא מתחת ל־80% דיוק. מצוין.":"עוד אין מספיק נתונים (צריך לפחות 5 תשובות בנושא)."}</p>`}
    </div>
    <div class="card stack"><h3>שליטה לפי נושא</h3>
      <div style="overflow-x:auto"><table class="ptable"><thead><tr><th>נושא</th><th>דיוק (30 אחרונות)</th><th style="text-align:center">סה"כ</th><th style="text-align:center">כוכבים</th></tr></thead><tbody>
      ${rows.map(r=>`<tr><td>${esc(r.t.he)}</td><td>${r.m.n?`<div class="row" style="gap:6px"><div class="pbar" style="flex:1"><i style="width:${Math.round(r.m.acc*100)}%;background:${col(r.m.acc)}"></i></div><span class="num" style="font-variant-numeric:tabular-nums;font-size:13px">${Math.round(r.m.acc*100)}%</span></div>`:`<span class="muted">אין</span>`}</td><td class="num">${r.s.total}</td><td class="num"><span class="stars" style="display:flex;justify-content:center">${[1,2,3].map(s=>STAR(r.m.stars>=s)).join("")}</span></td></tr>`).join("")}
      </tbody></table></div>
    </div>
    <div class="card stack"><h3>טעויות אחרונות</h3>
      ${state.mistakes.length?`<div class="mlist">${state.mistakes.slice(-6).reverse().map(m=>mistakeCard(m.item,m.given)).join("")}</div>`:`<p class="muted">אין טעויות פתוחות.</p>`}
    </div>
    <div class="row wrap"><button class="btn ghost" id="copy">העתקת סיכום</button><button class="btn ghost" id="reset">איפוס התקדמות</button></div>
    <div id="confirm"></div>
  </div>`;
  bindCloudCard();
  document.getElementById("refresh").onclick=async()=>{const ch=paired()?await cloudPull():await pullRemote();renderParent();toast(ch?"עודכן":"הנתונים מעודכנים")};
  document.getElementById("copy").onclick=()=>{
    const txt=`סיכום תרגול אנגלית של ${NAME} (${today()})\nרמה: ${L.lvl} (${L.title})\nימי תרגול ב־7 ימים: ${active}/7\nשאלות השבוע: ${wq}${wq?` (${Math.round(wc/wq*100)}% נכון)`:""}\nטעויות פתוחות: ${state.mistakes.length}\n`+
      rows.filter(r=>r.m.n).map(r=>`${r.t.he}: ${Math.round(r.m.acc*100)}% (${r.m.stars} כוכבים)`).join("\n");
    try{navigator.clipboard.writeText(txt).then(()=>toast("הסיכום הועתק"),()=>fallbackCopy(txt))}catch(e){fallbackCopy(txt)}
  };
  document.getElementById("reset").onclick=()=>{
    document.getElementById("confirm").innerHTML=`<div class="confirm"><b>למחוק את כל ההתקדמות, ה־XP, היהלומים והטעויות?</b><span>אי אפשר לבטל את זה.</span><div class="row"><button class="btn" id="yes" style="--c:var(--bad)">כן, למחוק</button><button class="btn ghost" id="no">ביטול</button></div></div>`;
    document.getElementById("no").onclick=()=>document.getElementById("confirm").innerHTML="";
    document.getElementById("yes").onclick=()=>{state=fresh();applySkin();touch();toast("ההתקדמות אופסה");go("home")};
  };
}
function fallbackCopy(txt){const ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");toast("הסיכום הועתק")}catch(e){toast("סמני והעתיקי ידנית")}ta.remove()}

