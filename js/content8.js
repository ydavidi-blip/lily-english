/* ===================== v4 content: 8th-grade curriculum (Ministry of Education, Curriculum 2020, Table 6) ===================== */
/* Extra verbs needed by the new topics (base|s|ing|past|V3) */
`build|builds|building|built|built
sell|sells|selling|sold|sold
find|finds|finding|found|found
grow|grows|growing|grew|grown
invent|invents|inventing|invented|invented
send|sends|sending|sent|sent
give|gives|giving|gave|given
steal|steals|stealing|stole|stolen
teach|teaches|teaching|taught|taught
open|opens|opening|opened|opened
close|closes|closing|closed|closed
paint|paints|painting|painted|painted
catch|catches|catching|caught|caught
know|knows|knowing|knew|known
live|lives|living|lived|lived
be|is|being|was|been
have|has|having|had|had
work|works|working|worked|worked
wait|waits|waiting|waited|waited
learn|learns|learning|learned|learned
see|sees|seeing|saw|seen
use|uses|using|used|used
ride|rides|riding|rode|ridden
want|wants|wanting|wanted|wanted
need|needs|needing|needed|needed
like|likes|liking|liked|liked
love|loves|loving|loved|loved
hate|hates|hating|hated|hated
understand|understands|understanding|understood|understood
believe|believes|believing|believed|believed
prefer|prefers|preferring|preferred|preferred
taste|tastes|tasting|tasted|tasted
remember|remembers|remembering|remembered|remembered
belong|belongs|belonging|belonged|belonged
think|thinks|thinking|thought|thought
agree|agrees|agreeing|agreed|agreed
drink|drinks|drinking|drank|drunk
develop|develops|developing|developed|developed
create|creates|creating|created|created
land|lands|landing|landed|landed
stop|stops|stopping|stopped|stopped
smell|smells|smelling|smelled|smelled
own|owns|owning|owned|owned`.split("\n").forEach(l=>{const [b,s,ing,past,pp]=l.trim().split("|");if(!V[b])V[b]={b,s,ing,past,pp}});

/* ---- common-mistake lists for the existing topics ---- */
const MIST={
ps:[["She play tennis.","She plays tennis.","he / she / it ← מוסיפים s"],["Does she plays?","Does she play?","אחרי does הפועל בבסיס"],["He don't like fish.","He doesn't like fish.","he / she / it ← doesn't"]],
pp:[["She is play now.","She is playing now.","צריך גם ing"],["They playing now.","They are playing now.","צריך am / is / are"],["I am knowing the answer.","I know the answer.","know הוא פועל מצב, בלי ing"]],
qn:[["Where you live?","Where do you live?","בשאלה צריך פועל עוזר"],["Why they are crying?","Why are they crying?","הפועל העוזר לפני הנושא"],["Does he likes pizza?","Does he like pizza?","אחרי does פועל בסיס"]],
st:[["I am wanting a pizza.","I want a pizza.","want = רצון, פועל מצב"],["She is having a dog.","She has a dog.","have = שייכות, פועל מצב"],["I am agree.","I agree.","agree הוא פועל, בלי am"]],
nf:[["I going to visit her.","I am going to visit her.","חסר am"],["She is going to visits.","She is going to visit.","אחרי to ← פועל בסיס"]],
pa:[["I goed to the park.","I went to the park.","go לא סדיר: went"],["Did you went?","Did you go?","אחרי did ← פועל בסיס"],["She didn't called.","She didn't call.","didn't כבר מסמן עבר"]],
pg:[["I was play when...","I was playing when...","צריך ing"],["They was sleeping.","They were sleeping.","they ← were"]],
fw:[["I will to call you.","I will call you.","אחרי will בלי to"],["She wills come.","She will come.","will לא מקבל s"]],
pf:[["I have saw it.","I have seen it.","צריך צורה 3: seen"],["She have finished.","She has finished.","she ← has"],["I have seen him yesterday.","I saw him yesterday.","yesterday ← Past Simple"]],
};
TOPICS.forEach(t=>{if(MIST[t.id])t.lesson.mist=MIST[t.id]});

/* ---- past habits (8th grade: past simple for past habitual actions) ---- */
HAND.push(
{k:"pa",t:"fill",q:"[[When I was little]], I ___ with my grandfather every Saturday.",h:"play",a:["played"],ex:`הרגל בעבר (${E("When I was little")} + ${E("every Saturday")}) ← <b>Past Simple</b>: ${E("played")}.`},
{k:"pa",t:"fill",q:"[[Last year]], we ___ to school by bus every day.",h:"go",a:["went"],ex:`פעולה שחזרה על עצמה בעבר ← Past Simple. ${E("go")} לא סדיר ← ${E("went")}.`},
{k:"pa",t:"fill",q:"[[When she was in first grade]], Noa ___ milk every morning.",h:"drink",a:["drank"],ex:`הרגל בעבר ← Past Simple. ${E("drink")} ← ${E("drank")} (לא סדיר).`}
);

/* ===================== new topics ===================== */
const CMP=[["big","bigger","biggest"],["tall","taller","tallest"],["happy","happier","happiest"],["easy","easier","easiest"],["hot","hotter","hottest"],["fast","faster","fastest"],["old","older","oldest"],["young","younger","youngest"],["cheap","cheaper","cheapest"],["nice","nicer","nicest"],["funny","funnier","funniest"],["good","better","best"],["bad","worse","worst"],["expensive","more expensive","most expensive"],["beautiful","more beautiful","most beautiful"],["interesting","more interesting","most interesting"],["dangerous","more dangerous","most dangerous"],["difficult","more difficult","most difficult"],["popular","more popular","most popular"],["comfortable","more comfortable","most comfortable"]];
const CMPS=CMP.reduce((o,x)=>(o[x[0]]=x,o),{});
const CMP_T=[["An elephant is ___ than a horse.","big"],["My brother is ___ than me.","tall"],["This test was ___ than the last one.","easy"],["A plane is ___ than a train.","fast"],["Eilat is ___ than Jerusalem in the summer.","hot"],["This phone is ___ than my old one.","expensive"],["For me, math is ___ than history.","difficult"],["The book is ___ than the movie.","good"],["The weather today is ___ than yesterday.","bad"],["My grandmother is ___ than my grandfather.","old"],["Soccer is ___ than chess in my class.","popular"],["This sofa is ___ than the old chair.","comfortable"],["The new show is ___ than the old one.","funny"],["Riding a motorbike is ___ than riding a bike.","dangerous"]];
const SUP_T=[["Mount Everest is the ___ mountain in the world.","high",["higher","highest"]],["Dana is the ___ student in our class.","young"],["This is the ___ pizza in town!","good"],["The cheetah is the ___ animal on land.","fast"],["That was the ___ movie of the year.","bad"],["This is the ___ shirt in the shop.","expensive"],["It was the ___ day of my life.","happy"],["Who is the ___ singer in Israel?","popular"],["This is the ___ book I have ever read.","interesting"],["Which is the ___ subject for you?","difficult"]];

const ADV=[["quick","quickly"],["slow","slowly"],["careful","carefully"],["quiet","quietly"],["loud","loudly"],["happy","happily"],["easy","easily"],["good","well"],["fast","fast"],["hard","hard"],["beautiful","beautifully"],["bad","badly"],["polite","politely"],["angry","angrily"],["safe","safely"],["clear","clearly"]];
const ADV_T=[["My father drives very ___.","careful"],["Please speak ___. The baby is sleeping.","quiet"],["She sings ___.","beautiful"],["He finished the test very ___.","quick"],["Noa plays the piano very ___.","good"],["The old man walked ___.","slow"],["They answered the teacher ___.","polite"],["Our team played ___ and lost.","bad"],["I can't hear you. Please speak more ___.","loud"],["He shouted ___ at the dog.","angry"],["The children smiled ___.","happy"],["She studies ___ every day.","hard"],["Please cross the road ___.","safe"],["The teacher explained the rule ___.","clear"]];

const COUNT=["friends","books","apples","students","eggs","chairs","cookies","questions","shoes","tomatoes"];
const UNC=["water","money","time","milk","homework","sugar","bread","information","advice","furniture","rice","juice"];

const PASSIVE=[["English",0,"speak","in many countries","pres"],["Cheese",0,"make","from milk","pres"],["These phones",1,"make","in China","pres"],["The windows",1,"clean","every week","pres"],["Our classroom",0,"clean","every afternoon","pres"],["Rice",0,"grow","in many Asian countries","pres"],["Newspapers",1,"sell","in this shop","pres"],["The doors",1,"open","at 8 o'clock every morning","pres"],["Arabic",0,"teach","in many Israeli schools","pres"],["This house",0,"build","in 1990","past"],["The telephone",0,"invent","by Alexander Graham Bell","past"],["The thief",0,"catch","by the police","past"],["The letters",1,"send","yesterday","past"],["Harry Potter",0,"write","by J.K. Rowling","past"],["The cake",0,"eat","in five minutes","past"],["My bike",0,"steal","last night","past"],["The songs",1,"sing","by the school choir","past"],["These pictures",1,"paint","by my grandmother","past"],["The old bridge",0,"build","100 years ago","past"],["The keys",1,"find","under the sofa","past"]];

const SINCE=["2015","last summer","Monday","I was ten","8 o'clock","January","the morning","first grade","we moved here"];
const FOR=["two years","a long time","three weeks","ten minutes","five days","an hour","ages","six months"];
const PFD_T=[["We","live","in Haifa"],["She","know","Dana"],["I","have","this phone"],["They","be","friends"],["My father","work","in the same office"],["He","study","English"],["Tom","play","the guitar"],["I","wait","for the bus"]];

const GER_V=[["enjoy","נהנה"],["love","אוהב"],["hate","שונא"],["like","אוהב"],["finish","מסיים"],["stop","מפסיק"],["avoid","נמנע"],["practice","מתאמן"],["don't mind","לא אכפת לו"],["can't stand","לא סובל"]];
const GER_A=[["swim",""],["read","books"],["play","basketball"],["cook","dinner"],["watch","TV"],["dance",""],["write","stories"],["draw","pictures"],["sing","in the choir"],["run","in the park"],["do","homework"],["clean","the kitchen"],["wait","for the bus"],["ride","my bike"]];

Object.assign(GEN,{
cmp(){
  if(Math.random()<.55){const [q,a]=pick(CMP_T),f=CMPS[a];
    if(Math.random()<.65) return {k:"cmp",t:"fill",q,h:a,a:[f[1]],ex:`השוואה בין שניים (${E("than")}) ← <b>Comparative</b>: ${E(f[1])}. ${f[1].startsWith("more")?`מילה ארוכה (2+ הברות) ← ${E("more + adj")}.`:f[0]==="good"||f[0]==="bad"?`לא סדיר: ${E(f[0]+" → "+f[1])}.`:`מילה קצרה ← ${E("-er")}.`}`};
    const wrong=f[1].startsWith("more")?[f[0]+"er","most "+f[0],f[0]]:[ "more "+f[1],f[2],"more "+f[0]];
    return {k:"cmp",t:"mc",q,o:[f[1],...wrong],ex:`${E("than")} ← ${E(f[1])}. אסור לשים ${E("more")} וגם ${E("-er")} יחד (${E("more bigger")} ✗).`};}
  const [q,a]=pick(SUP_T),f=CMPS[a]||[a,a+"er",a+"est"];
  return {k:"cmp",t:"fill",q,h:a,a:[f[2]],ex:`${E("the ___ in / of")} = הכי ← <b>Superlative</b>: ${E("the "+f[2])}. ${f[2].startsWith("most")?`מילה ארוכה ← ${E("the most + adj")}.`:f[0]==="good"||f[0]==="bad"?`לא סדיר: ${E(f[0]+" → "+f[2])}.`:`מילה קצרה ← ${E("-est")}.`}`};
},
adv(){
  const [q,a]=pick(ADV_T),f=ADV.find(x=>x[0]===a);
  if(Math.random()<.6) return {k:"adv",t:"fill",q,h:a,a:[f[1]],ex:`מתארים <b>איך</b> עושים פעולה ← תואר פועל (${E("adverb")}): ${E(f[1])}. ${a==="good"?`חריג: ${E("good → well")}.`:a==="fast"||a==="hard"?`חריג: ${E(a)} נשאר אותו דבר.`:a.endsWith("y")?`${E("y")} ← ${E("ily")}.`:`מוסיפים ${E("-ly")}.`}`};
  const n=pick([["He is a ___ driver.","careful","carefully"],["She is a ___ singer.","beautiful","beautifully"],["It was an ___ test.","easy","easily"],["My dog is very ___.","quiet","quietly"],["You did a ___ job!","good","well"]]);
  return {k:"adv",t:"mc",q:n[0],o:[n[1],n[2]],ex:`לפני שם עצם (${E("driver, singer, test")}) ← שם תואר (${E(n[1])}). אחרי פועל ← תואר פועל (${E(n[2])}).`};
},
qty(){
  const r=Math.random();
  if(r<.3){const c=Math.random()<.5,n=c?pick(COUNT):pick(UNC);
    return {k:"qty",t:"mc",q:`How ___ ${n} do you have?`,o:[c?"many":"much",c?"much":"many","a lot","any"],ex:`${E(n)} ${c?"אפשר לספור (רבים) ← <b>How many</b>":"אי אפשר לספור ← <b>How much</b>"}.`};}
  if(r<.55){const c=Math.random()<.5,n=c?pick(COUNT):pick(UNC);
    return {k:"qty",t:"mc",q:`There aren't ___ ${n} left.`.replace("aren't",c?"aren't":"isn't"),o:[c?"many":"much",c?"much":"many","a few","a little"],ex:`${c?`${E(n)} נספר ← ${E("many")}`:`${E(n)} לא נספר ← ${E("much")}`}. בשלילה ובשאלה משתמשים ב־${E("much / many")}.`};}
  if(r<.8){const c=Math.random()<.5,n=c?pick(COUNT):pick(UNC);
    return {k:"qty",t:"mc",q:`I have ___ ${n}, but not enough.`,o:c?["a few","a little","much","every"]:["a little","a few","many","every"],ex:`${c?`נספר ← ${E("a few")} (כמה)`:`לא נספר ← ${E("a little")} (קצת)`}.`};}
  const c=Math.random()<.5,n=c?pick(COUNT):pick(UNC),neg=Math.random()<.5;
  return {k:"qty",t:"mc",q:neg?`We don't have ___ ${n}.`:`I bought ___ ${n} at the store.`,o:neg?["any","some","a",c?"much":"many"]:["some","any","a","an"],ex:`חיובי ← ${E("some")}. שלילה ושאלה ← ${E("any")}.`};
},
pas(){
  const [S,pl,vb,tail,tn]=pick(PASSIVE),v=V[vb],b=tn==="pres"?(pl?"are":"is"):(pl?"were":"was");
  if(Math.random()<.7) return {k:"pas",t:"fill",q:`${S} ___ ${tail}.`,h:vb,a:[`${b} ${v.pp}`],ex:`${E(S)} לא עושה את הפעולה, היא <b>נעשית לו</b> ← סביל (${E("passive")}): ${E("be + V3")}. ${tn==="pres"?"הווה":"עבר"} + ${pl?"רבים":"יחיד"} ← ${E(b)}. צורה 3 של ${E(vb)}: ${E(v.pp)}.`};
  return {k:"pas",t:"mc",q:`${S} ___ ${tail}.`,o:[`${b} ${v.pp}`,tn==="pres"?v[pl?"b":"s"]:v.past,`${b} ${v.past===v.pp?v.ing:v.past}`,`${pl?(tn==="pres"?"is":"was"):(tn==="pres"?"are":"were")} ${v.pp}`],ex:`הנושא (${E(S)}) מקבל את הפעולה ← ${E("be + V3")}: ${E(b+" "+v.pp)}.`};
},
pfd(){
  const r=Math.random();
  if(r<.45){const s=Math.random()<.5,x=s?pick(SINCE):pick(FOR),[S,vb,tail]=pick(PFD_T);
    const v=V[vb],h=S==="I"||S==="We"||S==="They"?"have":"has";
    return {k:"pfd",t:"mc",q:`${S} ${h} ${v.pp} ${tail} ___ ${x}.`,o:[s?"since":"for",s?"for":"since","ago","from"],ex:`${s?`${E(x)} = נקודת התחלה ← <b>since</b>`:`${E(x)} = משך זמן ← <b>for</b>`}. ${E("ago")} שייך ל־Past Simple.`};}
  if(r<.8){const [S,vb,tail]=pick(PFD_T),v=V[vb],h=S==="I"||S==="We"||S==="They"?"have":"has",x=Math.random()<.5?"since "+pick(SINCE):"for "+pick(FOR);
    return {k:"pfd",t:"fill",q:`${S} ___ ${tail} [[${x}]].`,h:vb,a:[`${h} ${v.pp}`],subj:S,ex:`מצב שהתחיל בעבר ועדיין נמשך (${E(x)}) ← <b>Present Perfect</b>: ${E(h+" + V3")}. ${E(vb)} ← ${E(v.pp)}. בעברית אומרים "אני גרה כאן כבר שנתיים", באנגלית: ${E("I have lived here for two years")}.`};}
  const [S,vb,tail]=pick(PFD_T.filter(x=>x[0]!=="I")),v=V[vb],h=S==="We"||S==="They"?"have":"has";
  return {k:"pfd",t:"order",chips:["How long",h,S==="Tom"?S:S.toLowerCase(),v.pp,tail],end:"?",ex:`שאלה על משך: ${E("How long + have/has + Subject + V3 ?")}`};
},
ger(){
  const r=Math.random(),[a,obj]=pick(GER_A),v=V[a];
  if(r<.5){const [g,he]=pick(GER_V),S=subj(s=>s.p!=="1s"&&s.p!=="3s");
    return {k:"ger",t:"fill",q:`${S.t} ${g} ___${obj?" "+obj:""}.`,h:a,a:[v.ing],ex:`אחרי ${E(g)} (${he}) בא <b>Gerund</b>: ${E("V-ing")} ← ${E(v.ing)}. ${ingNote(v)}`};}
  if(r<.75) return {k:"ger",t:"fill",q:`___${obj?" "+obj:""} is my favorite hobby.`,h:a,a:[v.ing],ex:`פועל בתפקיד נושא של המשפט ← <b>Gerund</b>: ${E(cap(v.ing))}. (בעברית: "לקרוא זה התחביב שלי", באנגלית: ${E("Reading is my hobby")}.)`};
  const p=pick([["I'm good at","טובה ב"],["She is interested in","מתעניינת ב"],["He is afraid of","מפחד מ"],["I'm tired of","נמאס לי מ"],["Thank you for","תודה על"],["Wash your hands before","לפני"]]);
  return {k:"ger",t:"mc",q:`${p[0]} ___${obj?" "+obj:""}.`,o:[v.ing,"to "+v.b,v.b,v.s],ex:`אחרי מילת יחס (${E(p[0].split(" ").pop())}) ← ${E("V-ing")}: ${E(v.ing)}.`};
},
});

HAND.push(
// ---- modals ----
{k:"mod",t:"mc",q:"You look tired. You ___ go to bed early.",o:["should","shouldn't","can't","don't have to"],ex:`עצה ← ${E("should")} + פועל בסיס.`},
{k:"mod",t:"mc",q:"You ___ eat so much candy. It's bad for your teeth.",o:["shouldn't","should","can","have to"],ex:`עצה שלילית (לא כדאי) ← ${E("shouldn't")}.`},
{k:"mod",t:"mc",q:"___ I open the window? It's very hot.",o:["Can","Do","Am","Did"],ex:`בקשת רשות ← ${E("Can I ...?")}`},
{k:"mod",t:"mc",q:"Students ___ use phones during the test. It's against the rules.",o:["can't","should","can","have to"],ex:`איסור ← ${E("can't")} (אסור).`},
{k:"mod",t:"mc",q:"We ___ wear a uniform at our school. It's a rule.",o:["have to","can't","shouldn't","don't have to"],ex:`חובה (חוק) ← ${E("have to / must")}.`},
{k:"mod",t:"mc",q:"She ___ swim very well. She won the competition.",o:["can","can't","should","has"],ex:`יכולת ← ${E("can")}. אחרי ${E("can")} פועל בסיס, בלי ${E("s")} ובלי ${E("to")}.`},
{k:"mod",t:"mc",q:"Does he ___ work on Saturday?",o:["have to","has to","must to","can to"],ex:`אחרי ${E("Does")} הפועל בבסיס ← ${E("have to")} (לא ${E("has to")}).`},
{k:"mod",t:"mc",q:"It's Saturday! I ___ get up early today.",o:["don't have to","have to","must","should"],ex:`${E("don't have to")} = לא חייבת (אין צורך). שבת ← אין צורך לקום מוקדם.`},
{k:"mod",t:"mc",q:"___ you help me with my homework, please?",o:["Can","Should","Have","Do"],ex:`בקשה מנומסת ← ${E("Can you ...?")}`},
{k:"mod",t:"mc",q:"My tooth hurts. What ___ I do?",o:["should","have","am","does"],ex:`בקשת עצה ← ${E("What should I do?")}`},
{k:"mod",t:"fill",q:"She ___ (have to) finish her project by Sunday.",h:"have to",a:["has to"],ex:`${E("she")} ← ${E("has to")} (חובה).`},
{k:"mod",t:"fill",q:"He can ___ three languages.",h:"speak",a:["speak"],ex:`אחרי ${E("can")} ← פועל בסיס: ${E("speak")} (לא ${E("speaks")} ולא ${E("to speak")}).`},
// ---- reported speech (say/tell, pronoun shift, no backshift) ----
{k:"rep",t:"mc",q:"She ___ me that she was tired.",o:["told","said","talked","spoke"],ex:`${E("tell")} + <b>למי</b> (${E("me")}) ← ${E("told me")}. ${E("say")} בלי "למי": ${E("She said that...")}`},
{k:"rep",t:"mc",q:"He ___ that the test is tomorrow.",o:["said","told","told us to","say"],ex:`אין "למי" אחרי הפועל ← ${E("said that")}.`},
{k:"rep",t:"mc",q:"Noa: \"I love my new school.\" → Noa said that ___ loves her new school.",o:["she","I","he","you"],ex:`בדיבור עקיף ${E("I")} הופך לגוף שלישי ← ${E("she")} (נועה).`},
{k:"rep",t:"mc",q:"Dan: \"My bike is broken.\" → Dan said that ___ bike is broken.",o:["his","my","her","your"],ex:`${E("my")} של דן ← ${E("his")}.`},
{k:"rep",t:"mc",q:"My father told me ___ my homework.",o:["to do","do","doing","did"],ex:`בקשה / הוראה: ${E("tell + someone + to + V")} ← ${E("to do")}.`},
{k:"rep",t:"mc",q:"The teacher told us ___ quiet.",o:["to be","be","being","are"],ex:`${E("told us to be")} = אמרה לנו להיות.`},
{k:"rep",t:"mc",q:"Mom: \"We are going to the beach.\" → Mom said that ___ are going to the beach.",o:["they","we","you","I"],ex:`${E("we")} של אמא ← ${E("they")} כשמספרים עליה.`},
{k:"rep",t:"mc",q:"Maya ___ that she made a cake.",o:["said","told","said me","tell"],ex:`${E("said that")}. אסור ${E("said me")} — עם ${E("me")} צריך ${E("told me")}.`},
// ---- relative clauses ----
{k:"rel",t:"mc",q:"I have a friend ___ lives in Eilat.",o:["who","which","where","what"],ex:`על <b>אדם</b> ← ${E("who")}.`},
{k:"rel",t:"mc",q:"This is the book ___ I bought yesterday.",o:["that","who","where","what"],ex:`על <b>חפץ</b> ← ${E("that / which")}.`},
{k:"rel",t:"mc",q:"The girl ___ sits next to me is from Haifa.",o:["who","which","where","whose"],ex:`${E("the girl")} = אדם ← ${E("who")}.`},
{k:"rel",t:"mc",q:"I lost the bag ___ my mother gave me.",o:["that","who","what","where"],ex:`${E("the bag")} = חפץ ← ${E("that")}.`},
{k:"rel",t:"mc",q:"He is the teacher ___ helped me with English.",o:["who","which","what","when"],ex:`מורה = אדם ← ${E("who")}.`},
{k:"rel",t:"mc",q:"Do you like the song ___ we heard on the radio?",o:["that","who","where","why"],ex:`שיר = דבר ← ${E("that")}.`},
{k:"rel",t:"mc",q:"First, we had dinner. ___, we went to the movies.",o:["After that","Because","But","Although"],ex:`סדר אירועים: ${E("First ... then / after that ...")}`},
{k:"rel",t:"mc",q:"___ I get home from school, I eat lunch.",o:["When","What","Who","Which"],ex:`${E("When")} = כאשר (זמן).`},
// ---- nouns as modifiers (vocabulary set) ----
{k:"voc",t:"mc",ask:"איזה צירוף נכון?",q:"I need a new ___ for school.",o:["school bag","bag school","school's bag","bags school"],ex:`שם עצם שמתאר שם עצם אחר בא <b>לפניו</b>: ${E("school bag")} = תיק בית ספר.`},
{k:"voc",t:"mc",ask:"איזה צירוף נכון?",q:"We watched a ___ on TV.",o:["football game","game football","footballs game","game of footballs"],ex:`${E("football game")} — המילה המתארת קודם, ונשארת ביחיד.`},
{k:"voc",t:"mc",ask:"איזה צירוף נכון?",q:"My dad works at the ___.",o:["bus station","station bus","buses station","station of bus"],ex:`${E("bus station")} = תחנת אוטובוס. בעברית הסדר הפוך!`},
{k:"voc",t:"mc",ask:"איזה צירוף נכון?",q:"Can I borrow your ___?",o:["phone charger","charger phone","phones charger","charger of phone"],ex:`${E("phone charger")} = מטען לטלפון.`},
);

TOPICS.push(
{id:"mod",he:"פעלים מודאליים",en:"Modals: can / should / have to",lesson:{
  when:"מילים שבאות לפני פועל ומוסיפות משמעות: יכולת, רשות, עצה או חובה.",
  f:[["can","יכולת / רשות: can + V · שלילה: can't"],["should","עצה: should + V · שלילה: shouldn't"],["have to","חובה: have / has to + V · לא חייב: don't / doesn't have to"]],
  sig:["Can I...?","You should...","It's a rule","It's against the rules"],
  rules:["אחרי can / should ← פועל בסיס, בלי to ובלי s: She can swim.","have to מתנהג כמו פועל רגיל: She has to go. Does she have to go?","don't have to = לא חייבים (אין צורך) ≠ can't = אסור"],
  ex:[["You should drink more water.","כדאי לך לשתות יותר מים."],["Can I borrow your pen?","אפשר לשאול את העט שלך?"],["We don't have to wear a uniform on Friday.","אנחנו לא חייבים ללבוש תלבושת ביום שישי."]],
  mist:[["She cans swim.","She can swim.","can לא מקבל s"],["You should to go.","You should go.","אחרי should בלי to"],["He have to work.","He has to work.","he ← has to"]]}},
{id:"cmp",he:"השוואה: יותר והכי",en:"Comparatives & Superlatives",lesson:{
  when:"משווים בין שני דברים (יותר) או בוחרים את הקיצוני בקבוצה (הכי).",
  f:[["יותר","short adj + er + than · more + long adj + than"],["הכי","the + short adj + est · the most + long adj"],["!","good → better → best · bad → worse → worst"]],
  sig:["than","the ... in","the ... of","ever"],
  rules:["מילה קצרה (הברה אחת): tall → taller → the tallest","y בסוף ← ier / iest: happy → happier → the happiest","עיצור־תנועה־עיצור ← מכפילים: big → bigger, hot → hotter","מילה ארוכה: more / the most: more expensive, the most beautiful","אסור לשים more וגם er יחד: more bigger ✗"],
  ex:[["An elephant is bigger than a horse.","פיל גדול יותר מסוס."],["This is the most interesting book I have ever read.","זה הספר הכי מעניין שקראתי אי פעם."],["My English is better than last year.","האנגלית שלי טובה יותר משנה שעברה."]],
  mist:[["She is more taller than me.","She is taller than me.","או more או er, לא שניהם"],["He is the most fast.","He is the fastest.","מילה קצרה ← est"],["It is gooder.","It is better.","good לא סדיר"]]}},
{id:"qty",he:"כמויות: much / many",en:"Quantifiers",lesson:{
  when:"יש שמות עצם שאפשר לספור (books) ויש שאי אפשר (water, money, homework). המילים לכמות משתנות בהתאם.",
  f:[["נספר","many · a few · How many ...?"],["לא נספר","much · a little · How much ...?"],["שניהם","some (חיובי) · any (שלילה ושאלה) · a lot of"]],
  sig:["How much","How many","a few","a little"],
  rules:["money, water, homework, information, advice, bread, furniture — לא נספרים (אין להם s).","a few / a little = קצת (חיובי). few / little בלי a = כמעט אין.","There isn't much milk. There aren't many eggs."],
  ex:[["How much money do you have?","כמה כסף יש לך?"],["I have a few friends in my new class.","יש לי כמה חברים בכיתה החדשה."],["We don't have any bread.","אין לנו לחם בכלל."]],
  mist:[["How many money?","How much money?","money לא נספר"],["I have many homework.","I have a lot of homework.","homework לא נספר"],["informations","information","אין רבים"]]}},
{id:"adv",he:"תואר הפועל: איך?",en:"Adverbs of Manner",lesson:{
  when:"תואר הפועל עונה על השאלה \"איך?\" — איך היא שרה, איך הוא נוהג.",
  f:[["+","adj + ly: quick → quickly"],["y","happy → happily · easy → easily"],["!","good → well · fast → fast · hard → hard"]],
  sig:["how?","very","more"],
  rules:["שם תואר מתאר שם עצם: a careful driver.","תואר הפועל מתאר פועל: He drives carefully.","בדרך כלל אחרי הפועל או אחרי המושא: She speaks English well."],
  ex:[["She sings beautifully.","היא שרה יפה."],["Please speak quietly.","בבקשה דברו בשקט."],["He did well on the test.","הוא הצליח במבחן."]],
  mist:[["She sings beautiful.","She sings beautifully.","איך שרה? ← ly"],["He plays good.","He plays well.","good ← well"],["He drives careful.","He drives carefully.","מתאר פועל ← ly"]]}},
{id:"rep",he:"דיבור עקיף",en:"Reported Speech",lesson:{
  when:"מספרים מה מישהו אמר, בלי ציטוט ישיר.",
  f:[["say","say + that + משפט: He said that the test is tomorrow."],["tell","tell + מישהו + that: She told me that she was tired."],["בקשה","tell + מישהו + to + V: Dad told me to clean my room."]],
  sig:["said","told","asked"],
  rules:["say ← בלי \"למי\". tell ← חייב \"למי\" (me, us, him).","מחליפים גוף: I → he/she · my → his/her · we → they.","אסור: said me ✗ · told that ✗ (חסר למי)"],
  ex:[["The teacher said that the test is on Sunday.","המורה אמרה שהמבחן ביום ראשון."],["My sister told me that she was hungry.","אחותי אמרה לי שהיא רעבה."],["Mom told us to be quiet.","אמא אמרה לנו לשתוק."]],
  mist:[["She said me that...","She told me that...","עם me ← told"],["He told that...","He said that...","בלי \"למי\" ← said"],["Dad told me clean my room.","Dad told me to clean my room.","בקשה ← to"]]}},
{id:"pfd",he:"הווה מושלם: for / since",en:"Present Perfect: for / since",lesson:{
  when:"משהו שהתחיל בעבר ו<b>עדיין</b> נמשך עכשיו. בעברית אומרים \"אני גרה כאן כבר שנתיים\" (הווה), אבל באנגלית חייבים Present Perfect.",
  f:[["+","have / has + V3 + for / since"],["for","משך זמן: for two years, for a week"],["since","נקודת התחלה: since 2015, since Monday"],["?","How long have / has + Subject + V3 ?"]],
  sig:["for","since","How long","all my life"],
  rules:["I live here for two years ✗ ← I have lived here for two years ✓","since + שנה / יום / שעה / אירוע: since I was ten","for + כמות זמן: for ten minutes","ago ← Past Simple, לא Present Perfect: I moved here two years ago."],
  ex:[["We have lived in Haifa since 2015.","אנחנו גרים בחיפה מאז 2015."],["She has known Dana for six years.","היא מכירה את דנה כבר שש שנים."],["How long have you had this phone?","כמה זמן יש לך את הטלפון הזה?"]],
  mist:[["I live here for 5 years.","I have lived here for 5 years.","עדיין נמשך ← Present Perfect"],["since two years","for two years","משך ← for"],["for 2015","since 2015","נקודת התחלה ← since"]]}},
{id:"ger",he:"Gerund: פועל עם ing כשם עצם",en:"Gerunds",lesson:{
  when:"לפעמים פועל עם ing משמש כמו שם עצם: כנושא המשפט, אחרי פעלים מסוימים, ואחרי מילות יחס.",
  f:[["נושא","Swimming is fun. · Reading helps you."],["אחרי","enjoy / love / hate / finish / stop / avoid + V-ing"],["מילת יחס","good at / interested in / afraid of / before / after + V-ing"]],
  sig:["enjoy","finish","good at","interested in","before","after"],
  rules:["I enjoy to swim ✗ ← I enjoy swimming ✓","אחרי מילת יחס תמיד ing: I'm good at drawing.","איות כמו ב־ing רגיל: swim → swimming, write → writing"],
  ex:[["I enjoy reading before bed.","אני נהנית לקרוא לפני השינה."],["Swimming is good for your health.","שחייה טובה לבריאות."],["She is interested in learning Japanese.","היא מתעניינת בלימוד יפנית."]],
  mist:[["I enjoy to dance.","I enjoy dancing.","אחרי enjoy ← ing"],["She is good at draw.","She is good at drawing.","אחרי at ← ing"],["Read is fun.","Reading is fun.","נושא ← ing"]]}},
{id:"pas",he:"סביל",en:"Passive Voice",lesson:{
  when:"כשחשוב <b>מה קרה</b> לדבר, ולא מי עשה את זה. הנושא של המשפט לא עושה את הפעולה, היא נעשית לו.",
  f:[["הווה","am / is / are + V3: English is spoken here."],["עבר","was / were + V3: The house was built in 1990."],["by","מי עשה (לא חובה): by + מבצע"]],
  sig:["by","is made","was built","in + שנה"],
  rules:["פעיל: Rowling wrote the book. ← סביל: The book was written by Rowling.","יחיד ← is / was · רבים ← are / were","אחרי be תמיד צורה 3: was built, were stolen, is made"],
  ex:[["Cheese is made from milk.","גבינה עשויה מחלב."],["The telephone was invented by Bell.","הטלפון הומצא על ידי בל."],["My bike was stolen last night.","האופניים שלי נגנבו אתמול בלילה."]],
  mist:[["The house built in 1990.","The house was built in 1990.","חסר was"],["English is speak here.","English is spoken here.","צריך צורה 3"],["The cars was washed.","The cars were washed.","רבים ← were"]]}},
{id:"rel",he:"משפטים מחוברים: who / that",en:"Relative Clauses & Linking",lesson:{
  when:"מחברים שני רעיונות למשפט אחד: מוסיפים מידע על אדם או חפץ, או מסדרים אירועים.",
  f:[["who","על אדם: I have a friend who lives in Eilat."],["that","על חפץ: This is the book that I bought."],["סדר","First, ... Then, ... After that, ..."],["זמן","When I get home, I eat lunch."]],
  sig:["who","that","which","first","then","when"],
  rules:["אדם ← who. חפץ / חיה ← that / which.","בעברית \"ש־\" אחת לכל דבר; באנגלית בוחרים who או that.","When + Past Simple: When I arrived, it was raining."],
  ex:[["I have a friend who lives in Eilat.","יש לי חברה שגרה באילת."],["I bought a hat that I need for the trip.","קניתי כובע שאני צריכה לטיול."],["First, we had dinner, and then we went to the movies.","קודם אכלנו ארוחת ערב ואז הלכנו לסרט."]],
  mist:[["The girl which sits there...","The girl who sits there...","אדם ← who"],["The book who I read...","The book that I read...","חפץ ← that"]]}},
);

/* curriculum order: grade-7 review first, then grade-8 new structures (Table 6) */
const CURRICULUM=["ps","pp","qn","st","pa","nf","fw","mod","cmp","qty","adv","rep","pg","pf","pfd","ger","pas","rel"];
GRAMMAR.length=0;CURRICULUM.forEach(k=>GRAMMAR.push(k));
/* move vocab/reading/worksheet to the end of TOPICS display order */
{const order=[...CURRICULUM,"voc","read","ws"];TOPICS.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));}

/* ===================== error diagnosis: explain WHY the answer is wrong ===================== */
const BE=["am","is","are","was","were"];
function vinfo(w){for(const b in V){const v=V[b];if(w===v.b)return {v,f:"b"};if(w===v.s)return {v,f:"s"};if(w===v.ing)return {v,f:"ing"};if(w===v.past)return {v,f:"past"};if(w===v.pp)return {v,f:"pp"}}return null}
function diagnose(item,given){
  if(!item.a||!given||item.k==="plur")return ""; /* nouns: "watch → watches" is not about he/she/it */
  const g=norm(given).split(" "),a=norm(item.a[0]).split(" ");
  const last=x=>x[x.length-1];
  const gv=vinfo(last(g)),av=vinfo(last(a));
  // be/have agreement
  const gb=g.find(w=>BE.includes(w)),ab=a.find(w=>BE.includes(w));
  if(gb&&ab&&gb!==ab&&g.length===a.length){
    if((gb==="was"||gb==="were")&&(ab==="was"||ab==="were"))return `${E("I / he / she / it")} ← ${E("was")} · ${E("you / we / they")} ← ${E("were")}. כאן צריך ${E(ab)}.`;
    if(["am","is","are"].includes(gb)&&["am","is","are"].includes(ab))return `התאמה לנושא: ${E("I")} ← ${E("am")} · ${E("he / she / it")} ← ${E("is")} · ${E("you / we / they")} ← ${E("are")}. כאן צריך ${E(ab)}.`;
    if(["am","is","are"].includes(gb)!==["am","is","are"].includes(ab))return `הזמן לא נכון: ${E(gb)} הוא ${["am","is","are"].includes(gb)?"הווה":"עבר"}, וכאן צריך ${E(ab)}. בדקי את מילת הסימן.`;
  }
  if(g.includes("has")!==a.includes("has")&&(g.includes("have")||g.includes("has"))&&(a.includes("have")||a.includes("has")))return `${E("he / she / it")} ← ${E("has")} · ${E("I / you / we / they")} ← ${E("have")}.`;
  if(g.includes("does")!==a.includes("does")&&(g.includes("do")||g.includes("does")))return `${E("he / she / it")} ← ${E("does / doesn't")} · השאר ← ${E("do / don't")}.`;
  const ah=a.find(w=>w==="have"||w==="has"),gh=g.find(w=>w==="have"||w==="has");
  if(ah&&!gh&&av&&av.f==="pp")return `<b>Present Perfect</b> צריך שני חלקים: ${E(ah+" + V3")} ← ${E(ah+" "+av.v.pp)}.`;
  if(ab&&!gb&&gv&&av&&gv.v===av.v)return `חסר הפועל העוזר ${E(ab)}. ${av.f==="ing"?`ב־${E("ing")} תמיד צריך שני חלקים: ${E(ab+" + "+av.v.ing)}.`:`בסביל: ${E(ab+" + V3")}.`}`;
  if(gv&&av&&gv.v===av.v&&gv.f!==av.f){
    const v=av.v;
    if((g.includes("did")||g.includes("not")&&a.includes("did"))&&gv.f==="past")return `אחרי ${E("did / didn't")} הפועל חוזר לבסיס: ${E(v.b)} (ה־${E("did")} כבר מסמן עבר).`;
    if(av.f==="s"&&gv.f==="b")return `חסר ${E("s")}! הנושא הוא ${E("he / she / it")} ← ${E(v.s)}.`;
    if(av.f==="b"&&gv.f==="s")return a.some(w=>["does","do","did","not","can","will","should","to"].includes(w))||g.some(w=>["does","did","can","will","should","to"].includes(w))?`אחרי ${E(a.find(w=>["does","do","did","can","will","should","to"].includes(w))||"does / can / will / to")} הפועל בבסיס, בלי ${E("s")}: ${E(v.b)}.`:`הנושא ברבים או ${E("I / you")} ← בלי ${E("s")}: ${E(v.b)}.`;
    if(av.f==="ing"&&gv.f!=="ing")return `צריך ${E("V-ing")}: ${E(v.ing)}.${ingNote(v)?" "+ingNote(v):""}`;
    if(av.f==="past"&&gv.f==="b")return `זה עבר! צריך צורה 2: ${E(v.past)}. ${regularPast(v)?"":`${E(v.b)} לא סדיר.`}`;
    if(av.f==="pp"&&gv.f==="past")return `אחרי ${E("have / has / be")} צריך צורה 3, לא צורה 2: ${E(v.b+" – "+v.past+" – "+v.pp)}.`;
    if(av.f==="pp"&&gv.f!=="pp")return `צריך צורה 3 (${E("V3")}): ${E(v.pp)}.`;
    if(av.f!=="ing"&&gv.f==="ing")return item.k==="st"||item.k==="ws"?`פועל מצב (רצון, מחשבה, חוש, שייכות) לא מקבל ${E("ing")}, גם עם ${E("right now")}.`:`כאן לא צריך ${E("ing")}.`;
  }
  if(g.includes("more")&&/(er|est)$/.test(last(g)))return `או ${E("more")} או ${E("-er")} — לא שניהם יחד.`;
  if(item.k==="adv"&&a[0].endsWith("ly")&&!g[0].endsWith("ly"))return `מתארים איך עושים פעולה ← מוסיפים ${E("ly")}: ${E(a[0])}.`;
  if(item.k==="adv"&&a[0]==="well"&&g[0]==="good")return `${E("good")} מתאר שם עצם. איך עושים משהו? ${E("well")}.`;
  if(g.includes("will")&&g.includes("to"))return `אחרי ${E("will")} בלי ${E("to")}.`;
  return "";
}
