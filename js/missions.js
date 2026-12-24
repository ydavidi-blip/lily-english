/* ===================== conversation missions with Milo (original content) =====================
   turn: [question, Hebrew, pattern that accepts a fair answer, a model answer]
   The patterns are deliberately generous: offline, Milo checks the shape of the sentence, not the facts. */
const M = (id, pic, title, goal, words, turns) => ({ id, pic, title, goal, words: words.split(";").map(w => w.split("=")), turns: turns.map(([q, he, ok, say]) => ({ q, he, ok: new RegExp(ok, "i"), say })) });

const MISSIONS_A = [
  M("hello","👋","היכרות","להציג את עצמי", "name=שם;years old=בן / בת;like=אוהבת", [
    ["Hi! I'm Milo. What's your name?","היי! אני מילו. מה שמך?","\\b(my name is|i am|i'm)\\s+\\w+","My name is Tia."],
    ["How old are you?","בת כמה את?","\\b(i am|i'm)\\b.*\\b(\\d+|nine|ten|eleven)\\b","I am ten years old."],
    ["Where do you live?","איפה את גרה?","\\bi live in\\b","I live in Israel."],
    ["What do you like to do?","מה את אוהבת לעשות?","\\bi (like|love|enjoy)\\b","I like to draw."],
    ["Do you have a pet?","יש לך חיית מחמד?","\\b(yes|no)\\b.*\\b(have|don't)\\b|\\bi (have|don't have)\\b","Yes, I have a dog."]]),
  M("pets","🐶","החיה שלי","לתאר חיה", "tail=זנב;soft=רך;fast=מהיר;sleeps=ישן", [
    ["Do you like animals? Which animal do you like?","איזו חיה את אוהבת?","\\bi (like|love)\\b.*\\w+","I like cats."],
    ["What color is it?","באיזה צבע היא?","\\b(it is|it's)\\b","It is white."],
    ["Is it big or small?","היא גדולה או קטנה?","\\b(it is|it's)\\b.*(big|small|little)","It is small."],
    ["What can it do?","מה היא יודעת לעשות?","\\b(it can|she can|he can)\\b","It can jump."],
    ["What does it eat?","מה היא אוכלת?","\\b(it|she|he) eats\\b","It eats fish."]]),
  M("room","🛏️","החדר שלי","לספר מה יש בחדר", "bed=מיטה;desk=שולחן כתיבה;there is=יש;under=מתחת", [
    ["Tell me about your room. Is there a bed?","ספרי על החדר. יש מיטה?","\\b(yes|there is|there's|i have)\\b","Yes, there is a bed."],
    ["What is on your table?","מה יש על השולחן?","\\b(there is|there are|there's|a |an |my )","There is a book on my table."],
    ["How many chairs are there?","כמה כיסאות יש?","\\b(there is|there are|there's)\\b","There is one chair."],
    ["What color is your room?","באיזה צבע החדר?","\\b(it is|it's|my room is)\\b","My room is blue."],
    ["What is your favorite thing in the room?","מה הדבר האהוב עלייך בחדר?","\\b(my favorite|i like|i love)\\b","My favorite thing is my bed."]]),
  M("food","🍕","במסעדה","להזמין אוכל בנימוס", "would like=אשמח ל;please=בבקשה;menu=תפריט;delicious=טעים", [
    ["Welcome to Milo's café! What would you like to eat?","מה תרצי לאכול?","\\b(i would like|i'd like|can i (have|get))\\b","I would like a pizza, please."],
    ["Would you like something to drink?","רוצה משהו לשתות?","\\b(yes|water|juice|milk|please|no,? thank)","Yes, I would like some water."],
    ["Do you like ice cream?","את אוהבת גלידה?","\\b(yes|no)\\b.*\\b(i do|i don't|like|love)\\b|\\bi (like|love|don't like)\\b","Yes, I do. I love ice cream."],
    ["Here is your food. Is it good?","טעים?","\\b(yes|no|it is|it's)\\b","Yes, it is delicious."],
    ["That's ten shekels. Here you are!","עשרה שקלים. מה אומרים?","\\b(thank|thanks|here you)","Here you are. Thank you!"]]),
  M("family","👨‍👩‍👧‍👧","המשפחה","לדבר על המשפחה", "sister=אחות;brother=אח;parents=הורים;funny=מצחיק", [
    ["Who is in your family?","מי במשפחה שלך?","\\b(i have|there is|there are|my )","I have a mother, a father and a sister."],
    ["Tell me about your sister or brother. What is her name?","איך קוראים לה?","\\b(her|his) name is\\b","Her name is Lily."],
    ["How old is she?","בת כמה היא?","\\b(she is|she's|he is|he's)\\b","She is thirteen years old."],
    ["What does she like?","מה היא אוהבת?","\\b(she|he) likes\\b","She likes music."],
    ["What do you do together?","מה אתן עושות ביחד?","\\bwe\\b","We play games together."]]),
  M("school","🏫","בית ספר","לספר על יום בבית הספר", "subject=מקצוע;break=הפסקה;favorite=אהוב;homework=שיעורי בית", [
    ["What time do you go to school?","באיזו שעה את הולכת לבית הספר?","\\bi go\\b","I go to school at eight."],
    ["What is your favorite subject?","מה המקצוע האהוב?","\\b(my favorite subject is|i like|i love)\\b","My favorite subject is art."],
    ["Who is your best friend?","מי החברה הכי טובה?","\\b(my best friend is|her name is|his name is)\\b","My best friend is Noa."],
    ["What do you do at the break?","מה עושים בהפסקה?","\\b(i|we) \\w+","I play with my friends."],
    ["Do you have homework today?","יש לך שיעורי בית היום?","\\b(yes|no)\\b|\\bi (have|don't have)\\b","Yes, I have math homework."]]),
  M("now","👀","מה קורה עכשיו","להגיד מה אני עושה ברגע זה", "sitting=יושבת;talking=מדברת;wearing=לובשת", [
    ["What are you doing now?","מה את עושה עכשיו?","\\b(i am|i'm)\\s+\\w+ing\\b","I am talking to you."],
    ["Where are you sitting?","איפה את יושבת?","\\b(i am|i'm) (sitting|in|on|at)\\b","I am sitting on my bed."],
    ["What are you wearing?","מה את לובשת?","\\b(i am|i'm) wearing\\b","I am wearing a blue shirt."],
    ["What is your mother doing now?","מה אמא עושה עכשיו?","\\b(she is|she's|my mom is|my mother is)\\b.*ing","My mother is cooking."],
    ["Look out of the window. What can you see?","מה את רואה בחלון?","\\bi (can )?see\\b","I can see a tree."]]),
  M("zoo","🦁","טיול לגן החיות","לתאר ולהשוות", "giraffe=ג׳ירפה;tall=גבוה;strong=חזק;look=תראי", [
    ["We're at the zoo! What animal do you want to see?","איזו חיה את רוצה לראות?","\\bi want to see\\b","I want to see the lions."],
    ["Look! What is the monkey doing?","מה הקוף עושה?","\\b(it is|it's|he is|the monkey is)\\b.*ing","The monkey is eating a banana."],
    ["Is the giraffe tall or short?","הג׳ירפה גבוהה או נמוכה?","\\b(it is|it's|the giraffe is)\\b.*(tall|short)","The giraffe is tall."],
    ["Which animal is bigger, an elephant or a horse?","מה יותר גדול?","bigger|elephant","An elephant is bigger than a horse."],
    ["What was your favorite animal today?","איזו חיה הכי אהבת?","\\b(my favorite|i liked|i like)\\b","My favorite animal is the elephant."]]),
  M("day","⏰","היום שלי","לספר על שגרה", "wake up=להתעורר;breakfast=ארוחת בוקר;usually=בדרך כלל", [
    ["What time do you wake up?","מתי את מתעוררת?","\\bi (usually )?(wake|get) up\\b","I wake up at seven."],
    ["What do you eat for breakfast?","מה את אוכלת בבוקר?","\\bi (usually )?(eat|have)\\b","I usually eat bread and cheese."],
    ["What do you do after school?","מה את עושה אחרי בית הספר?","\\bi (usually )?\\w+","After school I play with my dog."],
    ["Do you read before you sleep?","את קוראת לפני השינה?","\\b(yes|no|sometimes)\\b|\\bi (read|don't read)\\b","Yes, I sometimes read before I sleep."],
    ["What time do you go to bed?","מתי את הולכת לישון?","\\bi go to (bed|sleep)\\b","I go to bed at nine."]]),
  M("weather","🌦️","מזג אוויר ובגדים","לדבר על מזג אוויר", "sunny=שמשי;rainy=גשום;coat=מעיל;hot=חם", [
    ["How is the weather today?","איך מזג האוויר?","\\b(it is|it's)\\b","It is sunny today."],
    ["What do you wear when it is cold?","מה לובשים כשקר?","\\bi (wear|put on)\\b","I wear a coat."],
    ["Do you like rain?","את אוהבת גשם?","\\b(yes|no)\\b|\\bi (like|love|don't like)\\b","No, I don't like rain."],
    ["What is your favorite season?","מה העונה האהובה?","\\b(my favorite season is|i like|i love)\\b","My favorite season is summer."],
    ["What do you do in the summer?","מה עושים בקיץ?","\\b(i|we) \\w+","In the summer we swim in the sea."]]),
  M("shop","🛍️","בחנות","לקנות משהו", "how much=כמה עולה;cheap=זול;expensive=יקר;bag=תיק", [
    ["Hello! Can I help you?","אפשר לעזור?","\\b(i want|i would like|i'd like|i am looking|can i)\\b","I am looking for a bag."],
    ["What color do you want?","איזה צבע?","\\b(red|blue|green|black|white|pink|yellow|purple)\\b","I want a red bag, please."],
    ["Do you want a big one or a small one?","גדול או קטן?","\\b(big|small)\\b","A small one, please."],
    ["Ask me the price!","שאלי אותי כמה זה עולה","\\bhow much\\b","How much is it?"],
    ["It is fifty shekels. Do you want it?","50 שקלים. רוצה?","\\b(yes|no|i'll take|i will take)\\b","Yes, I will take it. Thank you."]]),
  M("abilities","🏅","מה אני יודעת","לדבר על יכולות", "can=יכולה;can't=לא יכולה;really well=ממש טוב", [
    ["Can you swim?","את יודעת לשחות?","\\b(yes|no)\\b.*\\b(i can|i can't|i cannot)\\b|\\bi (can|can't)\\b","Yes, I can swim."],
    ["What else can you do?","מה עוד את יודעת?","\\bi can\\b","I can draw and dance."],
    ["What can't you do?","מה את לא יודעת?","\\bi (can't|cannot|can not)\\b","I can't ride a horse."],
    ["Can your father cook?","אבא יודע לבשל?","\\b(yes|no)\\b|\\bhe (can|can't)\\b","Yes, he can."],
    ["Ask me if I can fly!","שאלי אם אני יודע לעוף","\\bcan you fly\\b","Can you fly?"]]),
  M("body","🤒","אצל הרופא","להגיד איפה כואב", "head=ראש;stomach=בטן;hurts=כואב;feel=מרגישה", [
    ["Hello, I'm Doctor Milo. How do you feel?","איך את מרגישה?","\\b(i feel|i am|i'm)\\b","I feel tired."],
    ["What hurts?","מה כואב?","\\b(my \\w+ hurts|my \\w+ hurt|i have a)\\b","My head hurts."],
    ["Do you drink enough water?","את שותה מספיק מים?","\\b(yes|no)\\b|\\bi (drink|don't)\\b","No, I don't."],
    ["You need to rest. Will you go to bed early?","תלכי לישון מוקדם?","\\b(yes|ok|i will|no)\\b","Yes, I will."],
    ["Feel better! What do you say?","מה אומרים?","\\bthank","Thank you, doctor."]]),
  M("story","📖","לספר סיפור","לבנות סיפור קצר", "once=פעם;then=אחר כך;suddenly=פתאום;end=סוף", [
    ["Let's make a story! Who is the hero? Say: There is a ...","מי הגיבור?","\\bthere (is|was)\\b","There is a little girl."],
    ["Where is she?","איפה היא?","\\b(she is|she's|she was|in the|at the)\\b","She is in the forest."],
    ["What does she see?","מה היא רואה?","\\bshe (sees|saw|can see)\\b","She sees a big blue bird."],
    ["What does she do then?","מה היא עושה?","\\b(she|then)\\b","Then she follows the bird."],
    ["How does the story end?","איך זה נגמר?","\\b(she|they|the end|finally)\\b","Finally she goes home happy."]]),
];

const MISSIONS_B = [
  M("meet","🤝","חברה חדשה","להכיר מישהו חדש ולשאול בחזרה", "originally=במקור;hobby=תחביב;what about you=ומה איתך;free time=זמן פנוי", [
    ["Hi! I'm Milo, I'm new in town. What's your name and where are you from?","שם ומאיפה","\\b(my name is|i am|i'm)\\b.*\\b(from|live)\\b","My name is Lily and I'm from Israel."],
    ["What do you usually do in your free time?","מה את עושה בזמן הפנוי?","\\bi (usually |often |sometimes )?\\w+","I usually listen to music with my friends."],
    ["How long have you had that hobby?","כמה זמן יש לך את התחביב?","\\b(for|since)\\b","I've had it for two years."],
    ["Now ask me a question about my hobbies!","שאלי אותי על התחביבים שלי","\\b(what|do|how|where|are|have)\\b.*\\?|\\b(what|do you|how long)\\b","What do you like to do?"],
    ["I love playing chess. Have you ever tried it?","ניסית פעם?","\\bi (have|haven't|have never|'ve)\\b|\\b(yes|no), i\\b","Yes, I have tried it once."]]),
  M("weekend","🏕️","מה עשית בסופ״ש","לספר בעבר", "went=הלכתי;had a great time=נהניתי מאוד;afterwards=אחר כך", [
    ["How was your weekend? What did you do?","איך היה הסופ״ש?","\\bi (went|played|watched|visited|did|had|stayed|met|saw|read|ate|slept|helped)\\b","I visited my grandparents."],
    ["Who did you go with?","עם מי הלכת?","\\b(with|alone|by myself)\\b","I went with my family."],
    ["What was the best part?","מה היה הכי טוב?","\\b(the best|i liked|i enjoyed|it was)\\b","The best part was the food my grandma made."],
    ["Did you do any homework?","עשית שיעורים?","\\b(yes|no)\\b.*\\b(i did|i didn't)\\b|\\bi (did|didn't)\\b","Yes, I did my math homework."],
    ["What are you going to do next weekend?","מה תעשי בסופ״ש הבא?","\\b(i am going to|i'm going to|i will|i'll|i'm \\w+ing)\\b","I'm going to meet my friends."]]),
  M("plans","🗓️","קובעים תוכניות","להזמין ולתאם", "would you like to=את רוצה ל;what time=באיזו שעה;sounds great=נשמע מעולה", [
    ["I have two tickets for a concert. Would you like to come?","רוצה לבוא?","\\b(yes|sure|i'd love|i would love|sorry|i can't)\\b","Yes, I'd love to!"],
    ["Great! What time should we meet?","באיזו שעה ניפגש?","\\b(at|let's meet)\\b","Let's meet at seven o'clock."],
    ["Where should we meet?","איפה ניפגש?","\\b(at the|in front of|near|outside|let's)\\b","Let's meet in front of the mall."],
    ["How are you going to get there?","איך תגיעי?","\\b(by (bus|car|bike|train)|on foot|i will walk|i'll walk|my (mom|dad))\\b","My dad is going to drive me."],
    ["Oh no, it might rain. What will we do if it rains?","ואם ירד גשם?","\\bif it rains\\b.*\\b(we will|we'll|we can)\\b|\\b(we will|we'll|we can)\\b","If it rains, we'll take a taxi."]]),
  M("directions","🗺️","להסביר דרך","לתת ולבקש כיוונים", "turn left=פני שמאלה;straight=ישר;next to=ליד;excuse me=סליחה", [
    ["Excuse me, I'm lost. Where is your school?","איפה בית הספר שלך?","\\b(it is|it's|my school is)\\b","My school is near the park."],
    ["How do I get there from here?","איך מגיעים?","\\b(go|walk|turn|take)\\b","Go straight and then turn left."],
    ["Is it far?","זה רחוק?","\\b(yes|no|it is|it's|about|minutes)\\b","No, it's only five minutes."],
    ["Is there a bus stop next to it?","יש שם תחנה?","\\b(there is|there's|yes|no)\\b","Yes, there is one across the street."],
    ["You've been so helpful! Ask me where I'm going.","שאלי לאן אני הולך","\\bwhere (are you going|do you want to go)\\b","Where are you going?"]]),
  M("shopping","👟","קניות והתלבטות","להשוות ולבקש", "try on=למדוד;size=מידה;cheaper=זול יותר;fits=מתאים", [
    ["Welcome! What are you looking for?","מה את מחפשת?","\\b(i am|i'm) looking for\\b","I'm looking for new sneakers."],
    ["These are 400 shekels, and those are 250. Which do you prefer?","מה את מעדיפה ולמה?","\\b(i prefer|i'd rather|i like)\\b.*(because|cheaper|better|nicer)","I prefer those ones because they are cheaper."],
    ["What size do you wear?","איזו מידה?","\\b(size|i wear|\\d\\d)","I wear size thirty-eight."],
    ["How do they fit?","איך הן יושבות?","\\b(they are|they're|too|a bit|perfect)\\b","They are a bit too small."],
    ["Ask me for a different size, politely.","בקשי מידה אחרת בנימוס","\\b(can|could|may) i\\b","Could I try a bigger size, please?"]]),
  M("health","🩺","ייעוץ בריאות","לתת עצות עם should", "should=כדאי;stay up late=להישאר ערה;healthy=בריא", [
    ["I've been very tired lately. What do you think I should do?","מה כדאי לי לעשות?","\\byou should\\b|\\bi think you\\b","I think you should sleep more."],
    ["But I watch videos until midnight. Is that a problem?","זו בעיה?","\\b(yes|no|you shouldn't|you should)\\b","Yes, you shouldn't use your phone in bed."],
    ["What do you do to stay healthy?","מה את עושה כדי להיות בריאה?","\\bi (try to |usually )?\\w+","I try to drink water and walk every day."],
    ["How often do you exercise?","כל כמה זמן את מתאמנת?","\\b(once|twice|times|every|never|sometimes|often)\\b","I exercise twice a week."],
    ["If you had one healthy tip for your class, what would it be?","טיפ אחד לכיתה","\\b(sleep|eat|drink|you should|don't)\\b","You should eat breakfast every day."]]),
  M("environment","🌍","שומרים על הסביבה","להביע דעה ולנמק", "in my opinion=לדעתי;pollution=זיהום;recycle=למחזר;because=כי", [
    ["Do you think pollution is a big problem? Why?","זו בעיה? למה?","\\b(because|i think|in my opinion)\\b","Yes, because it hurts people and animals."],
    ["What can students do to help?","מה תלמידים יכולים לעשות?","\\b(students|we|they) (can|should|could)\\b","We can recycle and use less plastic."],
    ["What have you done recently to help the environment?","מה עשית לאחרונה?","\\bi (have|'ve|haven't)\\b","I have started using a reusable bottle."],
    ["Should plastic bags be banned? What's your opinion?","לאסור שקיות?","\\b(in my opinion|i think|i don't think|yes|no)\\b","In my opinion, they should be banned."],
    ["What do you think will happen if we don't act?","מה יקרה אם לא נפעל?","\\bwill\\b","The seas will be full of plastic."]]),
  M("interview","🎤","ראיון עם סלבריטאית","לענות בפירוט", "since=מאז;dream=חלום;proud=גאה;challenge=אתגר", [
    ["Today you're a famous singer! Since when have you been singing?","מאז מתי את שרה?","\\b(since|for)\\b","I have been singing since I was five."],
    ["What was your biggest challenge?","מה היה האתגר הכי גדול?","\\b(was|had|the biggest)\\b","The biggest challenge was singing on stage."],
    ["How did you feel the first time you performed?","איך הרגשת?","\\bi (felt|was)\\b","I was very nervous but happy."],
    ["What are you proud of?","במה את גאה?","\\b(proud of|i am|i'm)\\b","I'm proud of my new song."],
    ["What advice would you give your fans?","עצה למעריצים","\\b(never|always|don't|you should|just)\\b","Never give up on your dream."]]),
  M("problem","🤔","פתרון בעיה","להציע ולשכנע", "why don't you=למה לא;instead=במקום;agree=להסכים", [
    ["My best friend is angry with me and I don't know why. What should I do?","מה לעשות?","\\b(you should|why don't you|you could|try)\\b","Why don't you ask her what happened?"],
    ["I'm afraid she won't answer. What then?","ואם לא תענה?","\\b(you (can|should|could)|then|wait|send)\\b","Then you could send her a kind message."],
    ["Have you ever had a fight with a friend?","קרה לך ריב?","\\b(i have|i've|yes|no, i)\\b","Yes, I have. We talked and made up."],
    ["Do you agree that it's better to talk than to text?","מסכימה?","\\b(i agree|i don't agree|i think|yes|no)\\b","I agree, because texts can be confusing."],
    ["Thank you! Give me one last piece of advice.","עצה אחרונה","\\b(be|don't|just|always|try|you should)\\b","Be honest and listen to her."]]),
  M("news","📺","מדווחים חדשות","לתאר אירוע בעבר ובמתמשך", "while=בזמן ש;suddenly=פתאום;witness=עד ראייה", [
    ["You're a news reporter. There was a big storm last night. What happened?","מה קרה?","\\b(was|were|fell|broke|closed|rained|happened)\\b","A big tree fell on our street."],
    ["What were you doing when it started?","מה עשית כשזה התחיל?","\\bi was \\w+ing\\b","I was doing my homework when it started."],
    ["How did people react?","איך אנשים הגיבו?","\\b(people|they|everyone|we)\\b","People stayed inside and called for help."],
    ["Was anything damaged?","נגרם נזק?","\\b(yes|no|was|were)\\b","Yes, some windows were broken."],
    ["Finish the report: what will happen tomorrow?","מה יקרה מחר?","\\b(will|going to)\\b","Tomorrow the city will clean the streets."]]),
  M("travel","✈️","בשדה התעופה","לתקשר בנסיעה", "passport=דרכון;boarding=עלייה למטוס;delayed=מתעכב", [
    ["Good morning. May I see your passport, please?","אפשר דרכון?","\\b(here (you are|it is)|sure|of course|yes)\\b","Sure, here you are."],
    ["Where are you flying to today?","לאן טסים?","\\b(to|i am flying|i'm flying|we are)\\b","I'm flying to London with my family."],
    ["How long will you stay?","לכמה זמן?","\\b(for|days|week|month)\\b","We will stay for one week."],
    ["I'm sorry, your flight is delayed. Ask me how long.","שאלי לכמה זמן","\\bhow long\\b","How long is it delayed?"],
    ["About two hours. What will you do while you wait?","מה תעשי?","\\b(i will|i'll|i'm going to|we will)\\b","I will read a book."]]),
  M("dream","🌟","החלום שלי","לדבר על העתיד", "would like to be=רוצה להיות;university=אוניברסיטה;if=אם", [
    ["What would you like to be when you're older?","מה תרצי להיות?","\\b(i would like|i'd like|i want|i will|i'd love)\\b","I would like to be a designer."],
    ["Why does that job interest you?","למה זה מעניין?","\\bbecause\\b|\\bi (like|love|enjoy)\\b","Because I enjoy drawing and creating things."],
    ["What will you need to learn?","מה תצטרכי ללמוד?","\\b(i (will|'ll)? ?(need|have)|i'll need)\\b","I will need to learn how to use design programs."],
    ["If you could live anywhere, where would you live?","איפה היית גרה?","\\bi would\\b|\\bi'd\\b","I would live near the sea."],
    ["What can you do this year to get closer to your dream?","מה אפשר לעשות השנה?","\\b(i can|i will|i'll|i'm going to)\\b","I can take an art class."]]),
  M("movie","🎬","ממליצים על סרט","לספר עלילה ולהמליץ", "main character=דמות ראשית;recommend=להמליץ;the best=הכי טוב", [
    ["What's the best movie or series you've seen recently?","מה ראית לאחרונה?","\\b(the best|i have seen|i've seen|i watched|it is|it's)\\b","The best one I've seen is about a magic school."],
    ["Who is the main character, and what is he or she like?","מי הדמות ואיך היא?","\\b(the main|she is|he is|her name|his name)\\b","The main character is a brave girl."],
    ["What happens in the story?","מה קורה?","\\b(she|he|they)\\b","She discovers a secret and helps her friends."],
    ["Is it funnier or scarier than other movies?","מצחיק או מפחיד יותר?","(funnier|scarier|more|than)","It's funnier than most movies."],
    ["Would you recommend it to me? Why?","ממליצה? למה?","\\b(yes|i would|i'd|you should)\\b.*(because|funny|good|great)","Yes, because it's exciting."]]),
  M("food2","🧑‍🍳","שפים","להסביר איך מכינים", "first=ראשית;then=אחר כך;add=מוסיפים;ingredients=מרכיבים", [
    ["You're a chef on my TV show! What are we cooking today?","מה מבשלים?","\\b(we are|we're|today|i am|i'm|let's)\\b","Today we're making pancakes."],
    ["What ingredients do we need?","אילו מרכיבים?","\\bwe need\\b|\\b(some|a|an)\\b","We need flour, milk and some eggs."],
    ["What do we do first?","מה עושים קודם?","\\b(first|mix|put|add|cut)\\b","First, mix the flour and the eggs."],
    ["And then?","ואז?","\\b(then|next|after that|finally)\\b","Then pour the mixture into a hot pan."],
    ["Is there anything we should be careful about?","במה להיזהר?","\\b(careful|don't|you should|hot)\\b","Be careful, the pan is very hot."]]),
];

const missionsFor = () => (PROFILE.level === "A" ? MISSIONS_A : MISSIONS_B);
/* a new mission every day, without repeating until the list is done */
function missionOfTheDay() {
  const list = missionsFor(), done = (state.coach && state.coach.done) || {};
  const open = list.filter(m => !done[m.id]);
  const pool = open.length ? open : list.slice().sort((a, b) => (done[a.id] || "") < (done[b.id] || "") ? -1 : 1).slice(0, 3);
  let h = 0; for (const c of today() + PROFILE.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}
