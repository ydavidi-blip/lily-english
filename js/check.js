/* ===================== rule-based English checker =====================
   The common mistakes of Hebrew speakers. Deterministic: it only reports what a rule is sure about.
   Each finding: {wrong, right, why}  — `wrong` is always a piece of the child's own text. */
const CHECK = (() => {
  const S3 = { like:"likes", love:"loves", play:"plays", go:"goes", want:"wants", eat:"eats", watch:"watches", live:"lives", have:"has", do:"does", need:"needs", know:"knows", drink:"drinks", sleep:"sleeps", make:"makes", study:"studies", work:"works", run:"runs", swim:"swims", draw:"draws", sing:"sings", think:"thinks", help:"helps", cook:"cooks", write:"writes", dance:"dances", visit:"visits" };
  const AUX = /^(does|did|do|can|can't|will|won't|would|should|could|may|might|must|to|doesn't|didn't|don't|let|make|makes|made|help|see|saw|watch|watched|hear|heard|and)$/i;
  const HELPER = /\b(does|doesn't|did|didn't|do|don't|can|can't|will|won't|would|should|could|may|might|must|has|have|had|to)\b/i;
  const tidy = s => String(s || "").replace(/[’‘]/g, "'").trim();
  const NUM = "(?:\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen)";
  const PAST = () => { const o = {}; Object.values(V).forEach(v => { if (v.past !== v.b && v.b !== "be") o[v.past.toLowerCase()] = v.b; }); return o; };
  const keepCase = (src, out) => src[0] === src[0].toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out;

  const RULES = [
    [new RegExp(`\\bI\\s+have\\s+(${NUM})\\s+years?(?:\\s+old)?\\b`, "i"), m => `I am ${m[1]} years old`, "גיל אומרים עם am: ‏I am … years old (לא have)."],
    [/(?<!\band\s)\b(I)\s+(is|are)\b/i, () => "I am", "אחרי I בא am."],
    [/\b(he|she|it)\s+(are|am)\b/i, m => `${m[1]} is`, "he / she / it ← is."],
    [/\b(they|we|you)\s+is\b/i, m => `${m[1]} are`, "they / we / you ← are."],
    [/\b(they|we|you)\s+was\b/i, m => `${m[1]} were`, "they / we / you ← were."],
    [/\b(they|we|you|I)\s+has\b/i, m => `${m[1]} have`, "has רק עם he / she / it."],
    [/\b(he|she|it)\s+don'?t\b/i, m => `${m[1]} doesn't`, "he / she / it ← doesn't."],
    /* "I am like my sister" is correct, so "like" before a determiner or a person is left alone */
    [/\b(I|he|she|it|we|they|you)\s+am\s+(agree|like(?!\s+(?:a|an|the|my|your|his|her|our|their|me|him|you|them|us)\b)|love|want|know|have|need|think)\b/i, m => `${m[1]} ${m[2]}`, "כאן לא צריך am: הפועל כבר עומד לבד."],
    [/\bI'm\s+(agree|like(?!\s+(?:a|an|the|my|your|his|her|our|their|me|him|you|them|us)\b)|love|want|know|have|need|think)\b/i, m => `I ${m[1]}`, "כאן לא צריך am: הפועל כבר עומד לבד."],
    [/\bcan\s+to\s+(\w+)/i, m => `can ${m[1]}`, "אחרי can לא שמים to."],
    [/\bthere\s+is\s+(two|three|four|five|six|seven|eight|nine|ten|many|a lot of \w+s)\b/i, m => `there are ${m[1]}`, "הרבה דברים ← there are."],
    [/\bmore\s+(bigger|smaller|taller|better|worse|faster|older|younger|easier|nicer|happier|cheaper|longer|shorter)\b/i, m => m[1], "או more או er, לא שניהם."],
    [/\b(childs|childrens)\b/i, () => "children", "הרבים של child הוא children."],
    [/\bpeoples\b/i, () => "people", "people כבר רבים."],
    [/\b(mans|womans)\b/i, m => m[1].toLowerCase() === "mans" ? "men" : "women", "צורת רבים מיוחדת."],
    [/\b(foots|tooths|mouses)\b/i, m => ({ foots:"feet", tooths:"teeth", mouses:"mice" })[m[1].toLowerCase()], "צורת רבים מיוחדת."],
    [/\b(informations|homeworks|advices|furnitures|moneys)\b/i, m => m[1].slice(0, -1), "מילה שאין לה רבים באנגלית."],
    [/\ba\s+(?!uni|use|usual|one\b|once\b|eu)([aeio][a-z]*)\b/i, m => `an ${m[1]}`, "לפני צליל של תנועה ← an."],
    [/\ban\s+(?!hour|honest|honor|x|mp3|mri|sms|fbi)([bcdfgjklmnpqrstvwxyz][a-z]*)\b/i, m => `a ${m[1]}`, "לפני צליל של עיצור ← a."],
  ];

  /* one sentence or several; `strict` adds the writing rules (capital letter, full stop) */
  function run(text, strict) {
    const t = tidy(text), out = [];
    if (!t) return out;
    const add = (wrong, right, why) => { if (wrong !== right && !out.some(f => f.wrong.toLowerCase() === wrong.toLowerCase())) out.push({ wrong, right: keepCase(wrong, right), why }); };
    for (const [re, fix, why] of RULES) { const m = re.exec(t); if (m) add(m[0], fix(m), why); }
    /* he/she/it + base verb, unless a helper verb comes before */
    const re3 = /(\S+\s+)?\b(he|she|it)\s+([a-z']+)\b/gi; let m;
    while ((m = re3.exec(t))) { const prev = (m[1] || "").trim().replace(/[^a-z']/gi, ""), verb = m[3].toLowerCase();
      if (S3[verb] && !AUX.test(prev)) add(`${m[2]} ${m[3]}`, `${m[2]} ${S3[verb]}`, "he / she / it ← מוסיפים s לפועל."); }
    /* "she playing" without am / is / are; not after a question ("where are you going") or "I saw you playing" */
    const BEFORE = /^(am|is|are|was|were|aren't|isn't|wasn't|weren't|see|saw|seen|hear|heard|watch|watched|find|found|keep|kept|like|love|hate|enjoy|remember|mind)$/i;
    const reI = /(\S+\s+)?\b(I|he|she|they|we|you)\s+([a-z]{2,}ing)\b/gi;
    while ((m = reI.exec(t))) { const prev = (m[1] || "").trim().replace(/[^a-z']/gi, "");
      if (!BEFORE.test(prev) && !/'(s|re|m)$/i.test(prev) && !/^(sing|bring|ring|swing|spring|king|thing|nothing|something|anything|everything|during|morning|evening)$/i.test(m[3]))
        add(`${m[2]} ${m[3]}`, `${m[2]} ${{ i: "am", he: "is", she: "is" }[m[2].toLowerCase()] || "are"} ${m[3]}`, "לפני פועל עם ing צריך am / is / are."); }
    /* past form after did / don't / can ... */
    const past = PAST(), reP = /\b(did|didn't|doesn't|don't|can|can't|will|won't|to)\s+(?:(you|he|she|they|we|I)\s+)?([a-z]+)\b/gi;
    while ((m = reP.exec(t))) { const w = m[3].toLowerCase(); if (past[w] && !["read","put","cut","saw","left","found","felt"].includes(w)) add(m[0], m[0].slice(0, -m[3].length) + past[w], `אחרי ${m[1]} הפועל בצורת הבסיס.`); }
    /* yesterday / last ... with a base verb */
    if (/\b(yesterday|last (night|week|weekend|year|summer)|ago)\b/i.test(t)) {
      const reY = /\b(I|we|they|he|she)\s+(go|goes|eat|eats|play|plays|see|sees|watch|watches|visit|visits|make|makes|buy|buys)\b/i, y = reY.exec(t);
      /* "did she go ... yesterday" is right: leave sentences with a helper verb before the match alone */
      if (y && !HELPER.test(t.slice(0, y.index).split(/[.!?]/).pop())) { const base = Object.values(V).find(v => v.b === y[2].toLowerCase() || v.s === y[2].toLowerCase()); if (base) add(y[0], `${y[1]} ${base.past}`, "מדובר בעבר ← צריך את צורת העבר."); }
    }
    if (strict) {
      const sents = t.match(/[^.!?]+[.!?]*/g) || [t];
      for (const s0 of sents) { const s = s0.trim(); if (/^[a-z]/.test(s)) { const w = s.split(/\s+/)[0]; add(w, w[0].toUpperCase() + w.slice(1), "משפט מתחיל באות גדולה."); break; } }
      if (/(^|\s)i(\s|'|$)/.test(t)) out.push({ wrong: "i", right: "I", why: "I (אני) תמיד באות גדולה." });
      if (!/[.!?]$/.test(t)) out.push({ wrong: t.split(/\s+/).slice(-1)[0], right: t.split(/\s+/).slice(-1)[0] + ".", why: "בסוף משפט שמים נקודה." });
    }
    return out;
  }
  /* the server matches the AI's words ignoring capitals and punctuation, so the replacement does too */
  const loose = w => new RegExp(w.replace(/[.,!?;:"]/g, "").trim().split(/\s+/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s,.!?;:\"]+"), "i");
  const apply = (text, fixes) => fixes.reduce((s, f) => f.wrong === "i" ? s.replace(/(^|\s)i(?=\s|'|$)/g, "$1I") : s.includes(f.wrong) ? s.replace(f.wrong, f.right) : s.replace(loose(f.wrong), f.right), tidy(text));
  return { run, apply };
})();
