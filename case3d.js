(()=>{
const img=document.getElementById("caseImg");
if(!img)return;

document.head.insertAdjacentHTML("beforeend",`<style>
#caseImg{display:none!important}
#c3{height:250px;perspective:800px;display:flex;align-items:center;justify-content:center;touch-action:pan-y;--a:#8fd0ff;--b:#1d5fa8;--d:#0b2442}
#c3 div{transform-style:preserve-3d}
#c3 .box{position:relative;width:200px;height:96px;margin-top:40px;transform:rotateX(-22deg) rotateY(-28deg)}
#c3 .lid{position:absolute;left:0;top:-34px;width:200px;height:34px;transform-origin:50% 100% -65px;transition:transform .55s cubic-bezier(.3,1.6,.5,1)}
#c3 i{position:absolute;box-sizing:border-box;border:5px solid var(--a);background:linear-gradient(90deg,transparent 16%,var(--a) 16% 23%,transparent 23% 77%,var(--a) 77% 84%,transparent 84%),linear-gradient(160deg,var(--b),var(--d))}
#c3 .lock{left:86px;top:-8px;width:28px;height:30px;background:#ffd34d;border:3px solid #8a6400;border-radius:5px;transform:translateZ(67px)}
#c3 .floor{background:radial-gradient(#fff,var(--a) 40%,var(--d));box-shadow:0 0 30px var(--a)}
#c3.shake .box{animation:c3shake .45s linear}
#c3.open .lid{transform:rotateX(112deg)}
@keyframes c3shake{20%,60%{translate:-8px 0;rotate:-3deg}40%,80%{translate:8px 0;rotate:3deg}}
</style>`);

img.insertAdjacentHTML("beforebegin",'<div id="c3" role="img" aria-label="3D кейс"><div class="box"><div class="lid"></div></div></div>');
const root=document.getElementById("c3"),box=root.querySelector(".box"),lid=root.querySelector(".lid");

const face=(parent,w,h,transform,cls)=>{
  const f=document.createElement("i");
  if(cls)f.className=cls;
  f.style.cssText=`width:${w}px;height:${h}px;left:${(parent.offW-w)/2}px;top:${(parent.offH-h)/2}px;transform:${transform}`;
  parent.append(f);
};
const build=(el,w,h,d)=>{
  el.offW=w;el.offH=h;
  face(el,w,h,`translateZ(${d/2}px)`);
  face(el,w,h,`rotateY(180deg) translateZ(${d/2}px)`);
  face(el,d,h,`rotateY(90deg) translateZ(${w/2}px)`);
  face(el,d,h,`rotateY(-90deg) translateZ(${w/2}px)`);
};
build(box,200,96,130);
face(box,200,130,"rotateX(-90deg) translateZ(48px)","floor");
build(lid,200,34,130);
face(lid,200,130,"rotateX(90deg) translateZ(17px)");
box.insertAdjacentHTML("beforeend",'<i class="lock"></i>');

// цвета под каждый кейс
const paint=()=>{
  const src=img.getAttribute("src")||"";
  const c=src.includes("pirate")?["#e0a93b","#7a4a22","#2e1908"]:
          src.includes("raid")?["#ff5a3c","#56603a","#1d2214"]:
          ["#8fd0ff","#1d5fa8","#0b2442"];
  ["--a","--b","--d"].forEach((k,n)=>root.style.setProperty(k,c[n]));
};

let timer,opening=false;
const close=()=>{clearTimeout(timer);root.classList.remove("shake","open")};
new MutationObserver(()=>{
  const now=img.classList.contains("opening");
  if(now&&!opening){
    close();
    void root.offsetWidth;
    root.classList.add("shake");
    root.scrollIntoView({behavior:"smooth",block:"center"});
    timer=setTimeout(()=>{
      root.classList.add("open");
      timer=setTimeout(close,7000);
    },450);
  }
  opening=now;
}).observe(img,{attributes:true,attributeFilter:["class"]});
new MutationObserver(()=>{close();paint()}).observe(img,{attributes:true,attributeFilter:["src"]});

// кейс можно крутить пальцем
let x0=null,angle=-28;
root.onpointerdown=e=>{x0=e.clientX};
root.onpointermove=e=>{
  if(x0===null)return;
  angle+=(e.clientX-x0)*.7;x0=e.clientX;
  box.style.transform=`rotateX(-22deg) rotateY(${angle}deg)`;
};
root.onpointerup=root.onpointercancel=()=>{x0=null};

paint();
})();
