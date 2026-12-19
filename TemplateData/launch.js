"use strict";
const canvas=document.getElementById("unity-canvas");
const loading=document.getElementById("loading");
const play=document.getElementById("play");
const progress=document.getElementById("progress");
const statusText=document.getElementById("status");
const detail=document.getElementById("detail");
const fullscreen=document.getElementById("fullscreen");
const stage=document.getElementById("stage");
let started=false;
function fail(message){
  console.error("LAYANG Web",message);
  statusText.textContent="Game belum dapat dimuat / Unable to load game";
  detail.textContent="Coba browser terbaru, periksa koneksi, lalu muat ulang halaman.";
  progress.hidden=true;
  play.hidden=false;play.textContent="MUAT ULANG / RETRY";
  play.onclick=()=>location.reload();
}
function start(){
  if(started)return;
  started=true;
  play.hidden=true;progress.hidden=false;
  statusText.textContent="Memuat LAYANG… / Loading…";
  detail.textContent="Pemuatan pertama mungkin membutuhkan waktu.";
  if(location.protocol==="file:"){fail("Use a local HTTP server, not file://");detail.textContent="Buka melalui HTTP lokal atau GitHub Pages, bukan klik index.html langsung.";return;}
  const probe=document.createElement("canvas");
  const gl=probe.getContext("webgl2");
  if(!gl){fail("WebGL 2 unavailable");detail.textContent="Browser/perangkat ini tidak menyediakan WebGL 2.";return;}
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  canvas.hidden=false;
  const script=document.createElement("script");
  script.src=loaderUrl;
  script.onerror=()=>fail("Loader not found");
  script.onload=()=>{
    if(typeof createUnityInstance!=="function"){fail("Unity loader invalid");return;}
    createUnityInstance(canvas,config,value=>{
      progress.value=Math.max(0,Math.min(1,value));
      statusText.textContent="Memuat / Loading "+Math.round(progress.value*100)+"%";
    }).then(()=>{
      loading.hidden=true;
      fullscreen.hidden=!(document.fullscreenEnabled&&stage.requestFullscreen);
      canvas.focus({preventScroll:true});
    }).catch(fail);
  };
  document.body.appendChild(script);
}
play.onclick=start;
fullscreen.onclick=()=>{
  const action=document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen();
  Promise.resolve(action).then(()=>canvas.focus({preventScroll:true})).catch(error=>console.warn("Fullscreen unavailable",error));
};
canvas.addEventListener("contextmenu",event=>event.preventDefault());
canvas.addEventListener("pointerdown",()=>canvas.focus({preventScroll:true}));
canvas.addEventListener("webglcontextlost",()=>{loading.hidden=false;fail("Graphics context lost");});
