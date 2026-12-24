/* ===================== who is learning on this device ===================== */
/* Lily keeps her original storage key, so nothing she did before is lost. */
const PROFILES = {
  lily: {
    id: "lily", name: "לילי", key: "marker-english-v1", cloudKey: "lily-cloud", evKey: "lily-ev",
    level: "B", app: "מלכת האנגלית", skin: "bubblegum",
    titles: ["מתחילה","חוקרת מילים","קוסמת דקדוק","כוכבת עולה","נסיכת האנגלית","דוכסית הזמנים","מלכת האנגלית","אגדה אנגלית"],
  },
  tia: {
    id: "tia", name: "טיה", key: "marker-english-v1:tia", cloudKey: "lily-cloud:tia", evKey: "lily-ev:tia",
    level: "A", app: "חוקרת האנגלית", skin: "ocean",
    titles: ["חוקרת צעירה","מגלה מילים","בלשית צלילים","ימאית משפטים","קפטנית","מדענית אנגלית","חוקרת-על","אגדה אנגלית"],
  },
};
const PROFILE_KEY = "eng-profile";
/* a link with ?kid=tia opens (and remembers) Tia's profile, so her phone needs no setup */
const PROFILE = (() => {
  const q = new URLSearchParams(location.search).get("kid");
  let id = q && PROFILES[q] ? q : null;
  try {
    if (id) localStorage.setItem(PROFILE_KEY, id);
    else id = localStorage.getItem(PROFILE_KEY);
  } catch (e) { }
  return PROFILES[id] || PROFILES.lily;
})();
const profileChosen = () => {
  if (PROFILES[new URLSearchParams(location.search).get("kid")]) return true;
  try { return !!localStorage.getItem(PROFILE_KEY) || !!localStorage.getItem("marker-english-v1") || !!localStorage.getItem("lily-cloud"); } catch (e) { return false; }
};
/* the choice travels in the address too, so it holds even where storage is blocked */
function setProfile(id) {
  if (PROFILES[id]) location.href = location.pathname + "?kid=" + id;
}
