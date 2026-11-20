/* ===================== boot ===================== */
applySkin();
render();
initDb();
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
(async()=>{
  if(!paired())return;
  shareAuthWithSW();
  const ch=await cloudPull();
  if(ch||isParentDevice())render();
  if(!isParentDevice()&&!cloud.push)askPush();
})();
const QUIET_VIEWS=["quiz","speed","topic","results"];
function refreshCloud(){if(!paired()||document.visibilityState!=="visible")return;cloudPull().then(ch=>{if(ch&&!QUIET_VIEWS.includes(view.name))render()})}
setInterval(refreshCloud,90000);
document.addEventListener("visibilitychange",refreshCloud);
window.addEventListener("online",()=>{if(paired()){flushEvents();pushState()}});
