/* ===================== "how did you know?" — proof of understanding, not only a right answer =====================
   [sentence, the real reason, a tempting wrong reason, another wrong reason] */
const WHY = {
  ps: ["She plays tennis every Friday.", "זה קורה תמיד, ועם she מוסיפים s", "כי זה קורה ממש עכשיו", "כי המשפט מסתיים ביום בשבוע"],
  pp: ["Look! They are running.", "Look אומר שזה קורה עכשיו, אז be + ing", "כי זה קורה כל יום", "כי they תמיד לוקח are, גם בלי ing"],
  qn: ["Where does he live?", "בשאלה צריך פועל עוזר, ואחרי does הפועל בבסיס", "כי he מוסיף s לפועל live", "כי where תמיד בא עם is"],
  st: ["I want a new phone now.", "want הוא פועל מצב, ולכן בלי ing", "כי now תמיד דורש ing", "כי זה קרה בעבר"],
  pa: ["We visited Eilat last summer.", "last summer הוא זמן שנגמר, אז עבר", "כי יש s בסוף summer", "כי זה יקרה בקיץ"],
  nf: ["I'm going to study tonight.", "תוכנית לעתיד: am going to + בסיס", "כי אני בדרך ללכת למקום", "כי tonight הוא עבר"],
  fw: ["I think it will rain.", "ניחוש על העתיד: will + בסיס", "כי זה קורה עכשיו", "כי think תמיד בא עם ing"],
  mod: ["You should sleep more.", "should = עצה, ואחריו פועל בבסיס", "should = חובה מוחלטת", "אחרי should מוסיפים to"],
  cmp: ["A plane is faster than a train.", "משווים שניים: er + than", "כי זה הכי מהיר בעולם", "כי plane ארוך יותר"],
  qty: ["There isn't much water.", "water לא נספר, אז much", "כי יש רק מים אחדים שאפשר לספור", "כי much בא תמיד אחרי isn't"],
  adv: ["She sings beautifully.", "מתארים איך היא שרה, אז ly", "מתארים איך היא נראית", "כי she מקבל ly"],
  rep: ["He said that he was tired.", "מדווחים מה נאמר, אז הזמן זז אחורה", "כי הוא עייף רק אתמול", "כי said תמיד בא עם will"],
  pg: ["I was sleeping when you called.", "פעולה שנמשכה ונקטעה: was + ing", "כי זה קורה עכשיו", "כי זה קורה תמיד"],
  pf: ["I have just finished.", "just: קרה הרגע וזה חשוב עכשיו, אז have + V3", "כי זה קרה אתמול בשמונה", "כי I תמיד לוקח have"],
  pfd: ["She has lived here since 2020.", "התחיל בעבר ועדיין נמשך, אז have/has + V3", "זה נגמר ב־2020", "since אומר עתיד"],
  ger: ["I enjoy swimming.", "אחרי enjoy הפועל מקבל ing", "כי אני שוחה ברגע זה", "כי אחרי I תמיד בא ing"],
  pas: ["The house was built in 1990.", "חשוב מה קרה לבית, לא מי בנה: was + V3", "הבית בנה משהו", "כי 1990 הוא מספר"],
  rel: ["The girl who lives here is nice.", "who מדבר על אדם", "who מדבר על מקום", "who הוא שאלה במשפט הזה"],
  be: ["They are happy.", "they בא עם are", "they בא עם is", "happy בא תמיד עם are"],
  hv: ["He has a bike.", "he בא עם has", "כי יש רק אופניים אחדים", "he בא עם have"],
  there: ["There are three cats.", "שלושה זה הרבה, אז are", "כי cats מתחיל ב־c", "there תמיד בא עם are"],
  plur: ["two boxes", "אחרי x מוסיפים es", "כל מילה מקבלת es", "כי two ארוך"],
  prep: ["The ball is under the table.", "under = מתחת", "under = על", "under = ליד"],
  poss: ["Her name is Dana.", "her כי מדובר בבת", "her כי Dana זה שם ארוך", "her כי זה שלי"],
  can: ["He can swim.", "אחרי can הפועל לא משתנה", "he מוסיף s ל־can", "אחרי can בא to"],
  ing: ["I am eating now.", "now: קורה עכשיו, אז am + ing", "זה קורה כל יום", "am בא תמיד בלי ing"],
  simple: ["Dan likes pizza.", "Dan הוא he, אז מוסיפים s", "כי pizza ביחיד", "כי זה קורה עכשיו"],
};
function whyItem(k) {
  const w = WHY[k]; if (!w) return null;
  const [s, right, a, b] = w;
  return normItem({ k, t: "mc", why: 1, heOpts: 1, ask: "🤔 איך ידעת? למה כתוב כך?", q: s, o: [right, a, b], ex: bidi(right) + "." });
}
