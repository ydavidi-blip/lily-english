/* ===================== boot ===================== */
/* every opening asks who is learning (one tap). A ?kid= link already answers it, and a parent's device is not asked. */
const ASKED_KEY="eng-asked";
const wasAsked=()=>{if(new URLSearchParams(location.search).get("kid"))return true;try{return !!sessionStorage.getItem(ASKED_KEY)}catch(e){return false}};
applyTiaTrack();
if(!isParentDevice()&&!wasAsked())view={name:"who"};
if(profileChosen())try{localStorage.setItem(PROFILE_KEY,PROFILE.id)}catch(e){}
document.title=PROFILE.name+" "+PROFILE.app;
applySkin();
/* a parent moving to a daughter who has no family account yet: open the screen that creates it */
const setupParent=new URLSearchParams(location.search).get("setup")==="parent"&&!paired();
if(setupParent)view={name:"parent"};
render();
if(setupParent)pairOverlay("create");
initDb();
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
(async()=>{
  if(!paired())return;
  shareAuthWithSW();
  const ch=await cloudPull();
  if(ch||isParentDevice())render();
  if(!isParentDevice()&&!cloud.push&&view.name!=="who")askPush();
})();
const QUIET_VIEWS=["quiz","speed","topic","results","talk","talksum","write"];
function refreshCloud(){if(!paired()||document.visibilityState!=="visible")return;cloudPull().then(ch=>{if(ch&&!QUIET_VIEWS.includes(view.name))render()})}
setInterval(refreshCloud,90000);

/* a newer version on the site: reload once, and only between activities (progress is already saved on the phone) */
let newVersion=null;
async function checkVersion(){
  if(location.protocol==="file:")return;
  try{const j=await(await fetch("version.json",{cache:"no-store"})).json();if(j.v&&j.v!==APP_VERSION)newVersion=j.v}catch(e){}
  applyUpdate();
}
function applyUpdate(){
  if(!newVersion||QUIET_VIEWS.includes(view.name))return;
  try{if(sessionStorage.getItem("eng-reloaded")===newVersion)return;sessionStorage.setItem("eng-reloaded",newVersion)}catch(e){return}
  location.reload();
}
let hiddenAt=0;
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible"){hiddenAt=Date.now();return}
  /* back after half an hour: it may be the sister now */
  if(hiddenAt&&Date.now()-hiddenAt>18e5&&!isParentDevice()&&!QUIET_VIEWS.includes(view.name)){try{sessionStorage.removeItem(ASKED_KEY)}catch(e){}view={name:"who"};render()}
  hiddenAt=0;refreshCloud();checkVersion();
});
window.addEventListener("online",()=>{if(paired()){flushEvents();pushState()}checkVersion()});
checkVersion();
setInterval(()=>{if(document.visibilityState==="visible")checkVersion()},18e5);
