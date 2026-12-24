/* ===================== Tia's track: elementary school (grades 4-6), original content ===================== */
/* Loaded for every profile (cheap), applied only when PROFILE.level === "A". */
const TIA = (() => {
  const P = [["I","1s"],["You","2"],["He","3s"],["She","3s"],["We","1p"],["They","3p"],["Dan","3s"],["Noa","3s"],["My dog","3s"],["My friends","3p"],["The cat","3s"],["Mom and Dad","3p"]];
  const sj = f => { let s = pick(P); while (f && !f(s[1])) s = pick(P); return { t: s[0], p: s[1] }; };
  const BE_ADJ = ["happy","hungry","tired","at school","at home","in the park","ready","sad","big","funny"];
  const HAVE_OBJ = ["a red bike","two brothers","a new bag","green eyes","a small dog","long hair","a lot of books","a pet fish"];
  const CAN_V = ["swim","jump","dance","sing","draw","ride a bike","cook","read in English","play football","climb a tree"];
  const ING = [["read","reading"],["eat","eating"],["play","playing"],["draw","drawing"],["sleep","sleeping"],["run","running"],["swim","swimming"],["dance","dancing"],["write","writing"],["jump","jumping"]];
  const PS = [["like","likes","chocolate"],["play","plays","football"],["read","reads","books"],["eat","eats","an apple every day"],["go","goes","to school by bus"],["watch","watches","TV after school"],["drink","drinks","milk in the morning"],["live","lives","in Israel"]];
  const PLUR = [["cat","cats"],["dog","dogs"],["book","books"],["box","boxes"],["bus","buses"],["baby","babies"],["party","parties"],["child","children"],["man","men"],["woman","women"],["foot","feet"],["tooth","teeth"],["mouse","mice"],["fish","fish"],["watch","watches"],["leaf","leaves"]];
  const PREP = [["📦🐱 החתול בתוך הקופסה","in","The cat is ___ the box."],["🍎🪑 התפוח על הכיסא","on","The apple is ___ the chair."],["🛏️👟 הנעליים מתחת למיטה","under","The shoes are ___ the bed."],["🏠🌳 העץ ליד הבית","next to","The tree is ___ the house."],["🌳🧒🌳 הילדה בין שני העצים","between","The girl is ___ the two trees."],["🏠🚗 המכונית מאחורי הבית","behind","The car is ___ the house."],["🚪🪧 השלט לפני הדלת","in front of","The sign is ___ the door."]];
  const POSS = [["I","my"],["you","your"],["he","his"],["she","her"],["we","our"],["they","their"]];

  const beOf = p => p === "1s" ? "am" : p === "3s" ? "is" : "are";

  const GEN10 = {
    be() { const S = sj(), a = pick(BE_ADJ), b = beOf(S.p);
      return Math.random() < .5
        ? { k: "be", t: "mc", q: `${S.t} ___ ${a}.`, o: [b, ...["am","is","are"].filter(x => x !== b)], ex: `${E(S.t)} ← ${E(b)}. ${E("I am · he/she/it is · you/we/they are")}` }
        : { k: "be", t: "fill", q: `${S.t} ___ ${a}.`, h: "be", a: [b], subj: S.t, ex: `עם ${E(S.t)} אומרים ${E(b)}.` }; },
    hv() { const S = sj(), o = pick(HAVE_OBJ), h = S.p === "3s" ? "has" : "have";
      return { k: "hv", t: "mc", q: `${S.t} ___ ${o}.`, o: [h, h === "has" ? "have" : "has", "is", "are"], ex: `${E("he / she / it")} ← ${E("has")}. כל השאר ← ${E("have")}. כאן: ${E(S.t + " " + h)}.` }; },
    there() { const one = Math.random() < .5, thing = pick([["chair","chairs"],["pencil","pencils"],["window","windows"],["apple","apples"],["girl","girls"],["ball","balls"]]), w = one ? thing[0] : thing[1], n = one ? (thing[0] === "apple" ? "an" : "a") : pick(["two","three","five"]), v = one ? "is" : "are";
      return { k: "there", t: "mc", q: `There ___ ${n} ${w} in the room.`, o: [v, one ? "are" : "is", "am", "has"], ex: `דבר אחד ← ${E("There is")}. הרבה ← ${E("There are")}.` }; },
    plur() { const [s, p] = pick(PLUR), wrong = [s + "s", s + "es", s + "ies", s].filter(x => x !== p).slice(0, 3);
      return { k: "plur", t: Math.random() < .5 ? "mc" : "fill", ask: "מה הרבים?", q: `one ${s} → two ___`, o: [p, ...wrong], h: s, hl: "word", a: [p], ex: `${E(s)} ← ${E(p)}.` + (p === s + "s" ? "" : " שימי לב לאיות!") }; },
    can() { const S = sj(), v = pick(CAN_V), neg = Math.random() < .4;
      return Math.random() < .5
        ? { k: "can", t: "order", chips: [S.t, neg ? "can't" : "can", v.split(" ")[0], ...(v.includes(" ") ? [v.split(" ").slice(1).join(" ")] : [])], end: ".", ex: `${E("can / can't")} + פועל בסיסי. אף פעם לא ${E("cans")}.` }
        : { k: "can", t: "mc", q: `${S.t} ___ ${v} very well.`, o: ["can", "cans", "can to", "is can"], ex: `${E("can")} נשאר אותו דבר לכולם, ואחריו הפועל בלי ${E("to")} ובלי ${E("s")}.` }; },
    ing() { const S = sj(), [v, g] = pick(ING), b = beOf(S.p);
      return { k: "ing", t: "fill", q: `[[Look!]] ${S.t} ___ now.`, h: v, a: [`${b} ${g}`], subj: S.t, ex: `עכשיו ← ${E("am / is / are + ing")}: ${E(S.t + " " + b + " " + g)}.` }; },
    simple() { const S = sj(), [v, s, obj] = pick(PS), f = S.p === "3s" ? s : v;
      return { k: "simple", t: "fill", q: `${S.t} ___ ${obj}.`, h: v, a: [f], subj: S.t, ex: S.p === "3s" ? `${E("he / she / it")} ← מוסיפים ${E("s")}: ${E(s)}.` : `${E(S.t)} ← בלי ${E("s")}: ${E(v)}.` }; },
    prep() { const [pic, a, q] = pick(PREP);
      return { k: "prep", t: "mc", ask: pic, q, o: [a, ...shuffle(PREP.map(x => x[1]).filter(x => x !== a)).slice(0, 3)], ex: `${E(a)} — ${E(q.replace("___", a))}` }; },
    poss() { const [who, p] = pick(POSS), thing = pick(["bag","room","dog","teacher","bike","phone"]);
      const q = { I: `I have a ${thing}. It's ___ ${thing}.`, you: `You have a ${thing}. It's ___ ${thing}.`, he: `He has a ${thing}. It's ___ ${thing}.`, she: `She has a ${thing}. It's ___ ${thing}.`, we: `We have a ${thing}. It's ___ ${thing}.`, they: `They have a ${thing}. It's ___ ${thing}.` }[who];
      return { k: "poss", t: "mc", q, o: [p, ...shuffle(POSS.map(x => x[1]).filter(x => x !== p)).slice(0, 3)], ex: `${E(who)} ← ${E(p)}.` }; },
  };

  const L = (when, f, sig, rules, ex, mist) => ({ when, f, sig, rules, ex, mist });
  const TOPICS10 = [
    { id: "be", he: "להיות: am / is / are", en: "To be", lesson: L("כשאומרים מי אני, איך אני מרגישה ואיפה אני.", [["+","I am · He/She/It is · You/We/They are"],["−","am not · isn't · aren't"],["?","Am I…? Is she…? Are they…?"]], ["today","now"], ["בעברית אומרים 'אני שמחה' בלי פועל. באנגלית חייבים: I am happy."], [["I am ten years old.","אני בת עשר."],["She is at school.","היא בבית הספר."]], [["I happy.","I am happy.","חסר am"],["I have ten years.","I am ten years old.","גיל אומרים עם am"],["They is here.","They are here.","they ← are"]]) },
    { id: "hv", he: "יש לי: have / has", en: "Have / has", lesson: L("כשרוצים לספר מה יש לנו.", [["+","I/You/We/They have · He/She/It has"],["−","don't have · doesn't have"],["?","Do you have…?"]], [], ["has רק ל-he, she, it ולשם של אדם אחד."], [["I have a dog.","יש לי כלב."],["Dan has a red bike.","לדן יש אופניים אדומים."]], [["She have a cat.","She has a cat.","she ← has"],["There is to me a dog.","I have a dog.","'יש לי' = I have"]]) },
    { id: "there", he: "יש: there is / are", en: "There is / are", lesson: L("כשמתארים מה יש בחדר, בתמונה או בעיר.", [["1","There is a …"],["2+","There are two …"]], [], ["דבר אחד ← is. הרבה ← are."], [["There is a cat on the bed.","יש חתול על המיטה."],["There are five books.","יש חמישה ספרים."]], [["There is two chairs.","There are two chairs.","שניים ← are"]]) },
    { id: "plur", he: "אחד והרבה", en: "Plurals", lesson: L("איך כותבים הרבה מאותו דבר.", [["+","cat → cats"],["es","box → boxes"],["!","child → children"]], [], ["אחרי s, x, ch, sh מוסיפים es.","עיצור + y ← ies: baby → babies.","יש מילים מיוחדות: man → men, foot → feet."], [["I have two feet.","יש לי שתי כפות רגליים."]], [["childs","children","מילה מיוחדת"],["peoples","people","people כבר רבים"]]) },
    { id: "prep", he: "איפה זה? in / on / under", en: "Prepositions", lesson: L("מילים שאומרות איפה משהו נמצא.", [["in","בתוך"],["on","על"],["under","מתחת"],["next to","ליד"],["between","בין"],["behind","מאחורי"],["in front of","לפני"]], [], ["בבית הספר = at school."], [["The book is on the table.","הספר על השולחן."],["The ball is under the chair.","הכדור מתחת לכיסא."]], [["in the table","on the table","על = on"]]) },
    { id: "poss", he: "שלי, שלך, שלו", en: "My / your / his / her", lesson: L("למי זה שייך?", [["I","my"],["you","your"],["he","his"],["she","her"],["we","our"],["they","their"]], [], ["his לבן, her לבת."], [["This is my room.","זה החדר שלי."],["Her name is Noa.","קוראים לה נועה."]], [["He name is Dan.","His name is Dan.","שם שלו ← his"]]) },
    { id: "can", he: "אני יכולה: can", en: "Can / can't", lesson: L("מה אנחנו יודעים או לא יודעים לעשות.", [["+","can + פועל"],["−","can't + פועל"],["?","Can you…?"]], [], ["אין s אחרי he/she: she can swim.","אין to אחרי can."], [["I can swim.","אני יודעת לשחות."],["Can you draw?","את יודעת לצייר?"]], [["She cans swim.","She can swim.","בלי s"],["I can to dance.","I can dance.","בלי to"]]) },
    { id: "ing", he: "מה קורה עכשיו", en: "Present progressive", lesson: L("משהו שקורה ממש עכשיו.", [["+","am/is/are + ing"],["?","What are you doing?"]], ["now","Look!","Listen!"], ["run → running, swim → swimming (אות כפולה).","write → writing (ה-e נופלת)."], [["I am reading now.","אני קוראת עכשיו."],["He is playing.","הוא משחק."]], [["She playing.","She is playing.","חסר is"]]) },
    { id: "simple", he: "מה קורה תמיד", en: "Present simple", lesson: L("דברים שעושים בדרך כלל, כל יום או כל שבוע.", [["+","I play · She plays"],["−","don't / doesn't + פועל"],["?","Do you…? Does he…?"]], ["every day","always","usually","sometimes"], ["he, she, it ← מוסיפים s."], [["I like pizza.","אני אוהבת פיצה."],["She goes to school.","היא הולכת לבית הספר."]], [["He like milk.","He likes milk.","he ← likes"],["I am like it.","I like it.","בלי am"]]) },
  ];

  /* words by theme: [word, Hebrew, sentence, emoji] */
  const W = `cat|חתול|My ___ likes to sleep.|🐱
dog|כלב|The ___ can run fast.|🐶
horse|סוס|I can ride a ___.|🐴
bird|ציפור|A ___ can fly.|🐦
fish|דג|The ___ swims in the water.|🐟
lion|אריה|The ___ is very strong.|🦁
rabbit|ארנב|A ___ has long ears.|🐰
elephant|פיל|An ___ is very big.|🐘
monkey|קוף|The ___ eats a banana.|🐒
turtle|צב|A ___ walks slowly.|🐢
apple|תפוח|I eat an ___ every day.|🍎
banana|בננה|The ___ is yellow.|🍌
bread|לחם|We buy fresh ___.|🍞
cheese|גבינה|I like ___ on my bread.|🧀
egg|ביצה|I have an ___ for breakfast.|🥚
milk|חלב|The baby drinks ___.|🥛
water|מים|Can I have some ___?|💧
rice|אורז|We eat ___ for lunch.|🍚
chicken|עוף|Grandma makes great ___.|🍗
cake|עוגה|There is a birthday ___.|🎂
mother|אמא|My ___ is a doctor.|👩
father|אבא|My ___ reads to me.|👨
sister|אחות|My ___ is thirteen.|👧
brother|אח|My little ___ is funny.|👦
grandmother|סבתא|My ___ tells stories.|👵
grandfather|סבא|My ___ has a garden.|👴
family|משפחה|I love my ___.|👨‍👩‍👧‍👧
friend|חבר / חברה|She is my best ___.|🤝
school|בית ספר|I go to ___ by bus.|🏫
teacher|מורה|The ___ writes on the board.|🧑‍🏫
book|ספר|This ___ is interesting.|📖
pencil|עיפרון|Can I use your ___?|✏️
bag|תיק|My ___ is heavy.|🎒
chair|כיסא|Please sit on the ___.|🪑
table|שולחן|The food is on the ___.|🍽️
window|חלון|Please open the ___.|🪟
door|דלת|Close the ___, please.|🚪
bed|מיטה|I go to ___ at nine.|🛏️
house|בית|We live in a small ___.|🏠
kitchen|מטבח|Dad is cooking in the ___.|🍳
room|חדר|My ___ is blue.|🛋️
garden|גינה|There are flowers in the ___.|🌷
head|ראש|I wear a hat on my ___.|🙆
hand|יד|Wash your ___ before you eat.|✋
eye|עין|She has a blue ___.|👁️
mouth|פה|Open your ___.|👄
shirt|חולצה|He is wearing a white ___.|👕
dress|שמלה|She has a new red ___.|👗
shoes|נעליים|My ___ are under the bed.|👟
hat|כובע|Wear a ___ in the sun.|👒
red|אדום|The strawberry is ___.|🟥
blue|כחול|The sky is ___.|🟦
green|ירוק|The grass is ___.|🟩
yellow|צהוב|The sun is ___.|🟨
black|שחור|The night is ___.|⬛
white|לבן|Snow is ___.|⬜
sun|שמש|The ___ is hot today.|☀️
rain|גשם|I don't like walking in the ___.|🌧️
snow|שלג|The children play in the ___.|❄️
tree|עץ|The bird is in the ___.|🌳
flower|פרח|This ___ smells nice.|🌸
sea|ים|We swim in the ___.|🌊
car|מכונית|Our ___ is white.|🚗
bus|אוטובוס|The ___ is late.|🚌
bike|אופניים|I ride my ___ to the park.|🚲
ball|כדור|Throw me the ___.|⚽
game|משחק|This ___ is fun.|🎮
happy|שמחה|I am ___ today.|😊
sad|עצובה|Why are you ___?|😢
tired|עייפה|I am ___, I want to sleep.|😴
hungry|רעבה|I am ___, let's eat.|😋
big|גדול|An elephant is ___.|🐘
small|קטן|A mouse is ___.|🐭
fast|מהיר|The horse is very ___.|🐎
slow|איטי|The turtle is ___.|🐌
morning|בוקר|Good ___!|🌅
night|לילה|Good ___, sleep well.|🌙
today|היום|What day is it ___?|📅
breakfast|ארוחת בוקר|I eat ___ at seven.|🥣
computer|מחשב|I do my homework on the ___.|💻
phone|טלפון|Where is my ___?|📱
music|מוזיקה|I listen to ___.|🎵
swim|לשחות|I can ___ in the pool.|🏊
draw|לצייר|I like to ___ animals.|🖍️
sing|לשיר|We ___ songs at school.|🎤
jump|לקפוץ|Frogs can ___ high.|🐸
read|לקרוא|I ___ a book before bed.|📚
write|לכתוב|___ your name here.|📝
open|לפתוח|___ your books, please.|📂
help|לעזור|Can you ___ me?|🆘`.split("\n").map(l => { const [w, he, s, e] = l.split("|"); return [w, he, s, e]; });

  /* sounds: hear the word, choose how it is written — the spelling patterns Hebrew speakers mix up */
  const SOUNDS = [["ship",["sheep","chip","sip"]],["sheep",["ship","cheap","seep"]],["chair",["share","hair","cheer"]],["three",["tree","free","sree"]],["think",["sink","tink","fink"]],["this",["dis","zis","these"]],["cake",["cack","kak","caek"]],["bike",["bik","byk","beek"]],["home",["hom","hume","hoam"]],["phone",["fon","foun","phon"]],["night",["nait","nit","nigt"]],["whale",["whal","wheel","whall"]],["west",["vest","wist","vast"]],["very",["wery","veri","berry"]],["bed",["bad","bid","bet"]],["cat",["cut","cot","kat"]],["sing",["sin","sink","seng"]],["rain",["ran","rayn","rian"]],["boat",["bot","bout","boot"]],["moon",["mon","mun","moan"]]];

  const HAND10 = [];
  return { GEN10, TOPICS10, W, SOUNDS, HAND10 };
})();

const WORD_PIC = {};
function applyTiaTrack() {
  if (PROFILE.level !== "A") return;
  Object.assign(GEN, TIA.GEN10, { phon: soundItem });
  TOPICS.length = 0;
  TIA.TOPICS10.forEach(t => TOPICS.push(t));
  for (let i = BADGES.length - 1; i >= 0; i--) if (BADGES[i].id === "ws") BADGES.splice(i, 1);
  TOPICS.push(
    { id: "read", he: "הבנת הנקרא", en: "Reading", lesson: { when: "קוראים סיפור קצר ועונים.", f: [["1","קראי פעם אחת הכול"],["2","קראי את השאלה"],["3","מצאי את המשפט"]], sig: [], rules: [], ex: [] } },
    { id: "voc", he: "מילים", en: "Words", lesson: { when: "מילים עם תמונה ומשפט.", f: [["1","קראי את כל המשפט"],["2","אמרי את המילה בקול"]], sig: [], rules: [], ex: [["My dog is big.","הכלב שלי גדול."]] } },
    { id: "phon", he: "צלילים ואיות", en: "Sounds & spelling", lesson: { when: "שומעים מילה ובוחרים איך כותבים אותה.", f: [["sh","ship"],["ch","chair"],["th","three"],["a_e","cake"],["ph","phone"]], sig: [], rules: ["e בסוף מילה הופכת את התנועה שלפניה לארוכה: hop → hope."], ex: [["a ship and a sheep","אונייה וכבשה"],["three trees","שלושה עצים"]] } });
  GRAMMAR.length = 0;
  TIA.TOPICS10.forEach(t => GRAMMAR.push(t.id));
  HAND.length = 0;
  PASSAGES.length = 0;
  PASSAGES.push(
    { title: "My Dog Lucky", text: "My name is Gal. I have a dog. His name is Lucky. Lucky is small and brown. He has big ears. Every morning, Lucky runs in the garden. He likes his red ball. At night, he sleeps next to my bed.",
      qs: [["What is the dog's name?",["Lucky.","Gal.","Brown.","Max."],"His name is Lucky."],["What color is Lucky?",["Brown.","Red.","Black.","White."],"Lucky is small and brown."],["Where does he sleep?",["Next to the bed.","Under the table.","In the garden.","On the ball."],"next to my bed = ליד המיטה שלי."],["What does Lucky like?",["His red ball.","His ears.","Milk.","School."],"He likes his red ball."]] },
    { title: "At the Beach", text: "Today is Saturday. Maya is at the beach with her family. The sun is hot and the sea is blue. Her father is reading a book. Her mother is eating a watermelon. Maya can swim very well. Now she is swimming with her brother.",
      qs: [["Where is Maya?",["At the beach.","At school.","At home.","In a shop."],"Maya is at the beach."],["What is her father doing?",["Reading a book.","Eating.","Swimming.","Sleeping."],"Her father is reading a book."],["Can Maya swim?",["Yes, she can.","No, she can't.","Only a little.","We don't know."],"Maya can swim very well."],["What color is the sea?",["Blue.","Green.","Hot.","White."],"the sea is blue."]] });
  VOCAB.length = 0;
  TIA.W.forEach(([w, he, s, e]) => { VOCAB.push([w, he, s]); WORD_PIC[w] = e; });
}
function soundItem() {
  const [word, wrong] = pick(TIA.SOUNDS);
  return { k: "phon", t: "mc", ask: "הקשיבי ובחרי איך כותבים", q: "", h: word, aud: 1, o: [word, ...wrong], ex: `שמעת ${E(word)}.` };
}
