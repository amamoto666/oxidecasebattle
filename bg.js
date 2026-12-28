// Анимированный фон: северное сияние, горы, лес, костёр и снег
(()=>{
const c=document.createElement("canvas");
c.setAttribute("aria-hidden","true");
c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100lvh;z-index:-1;pointer-events:none";
document.body.prepend(c);
const g=c.getContext("2d"),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let w,h,flakes;
function size(){
if(c.clientWidth===w&&Math.abs(c.clientHeight-h)<100)return;
w=c.width=c.clientWidth;h=c.height=c.clientHeight;
flakes=Array.from({length:110},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2+.5}));
}
function ridge(base,amp,step,color){
g.fillStyle=color;g.beginPath();g.moveTo(0,h);
for(let i=0,x=0;x<=w+step;i++,x+=step)g.lineTo(x,h*base-(i%2?amp:amp*.2)-(i*37%23));
g.lineTo(w+step,h);g.fill();
}
function pine(x,y,s){
g.fillStyle="#04101a";g.beginPath();
for(let i=0;i<3;i++){const t=y-s+i*s*.25;g.moveTo(x,t);g.lineTo(x-s*(.18+i*.07),t+s*.45);g.lineTo(x+s*(.18+i*.07),t+s*.45)}
g.fill();g.fillRect(x-2,y-s*.1,4,s*.15);
}
function frame(t){
size();
const sky=g.createLinearGradient(0,0,0,h);
sky.addColorStop(0,"#040814");sky.addColorStop(1,"#10253f");
g.fillStyle=sky;g.fillRect(0,0,w,h);
[["60,255,190",.16,0],["80,160,255",.26,2],["160,100,255",.36,4]].forEach(([rgb,y,p])=>{
for(let x=0;x<w;x+=8){
const top=h*y+Math.sin(x/90+t/2200+p)*30+Math.sin(x/37-t/1700)*10;
const a=g.createLinearGradient(0,top-70,0,top+70);
a.addColorStop(0,`rgba(${rgb},0)`);a.addColorStop(.5,`rgba(${rgb},.13)`);a.addColorStop(1,`rgba(${rgb},0)`);
g.fillStyle=a;g.fillRect(x,top-70,8,140);
}});
ridge(.82,h*.17,90,"#163252");ridge(.9,h*.1,60,"#0c2036");
g.fillStyle="#071524";g.fillRect(0,h*.92,w,h*.08);
for(let x=10,i=0;x<w;x+=34,i++)pine(x,h*.93+(i*13%17),45+(i*29%40));
const fx=w*.78,fy=h*.96,f=Math.sin(t/110)*3+Math.sin(t/57)*2;
const glow=g.createRadialGradient(fx,fy,2,fx,fy,70+f*3);
glow.addColorStop(0,"rgba(255,150,40,.7)");glow.addColorStop(1,"rgba(255,120,20,0)");
g.fillStyle=glow;g.fillRect(fx-90,fy-90,180,180);
g.fillStyle="#ffb03a";g.beginPath();g.moveTo(fx-8,fy);g.quadraticCurveTo(fx-4,fy-12,fx+f,fy-24-f);g.quadraticCurveTo(fx+6,fy-10,fx+8,fy);g.fill();
g.fillStyle="rgba(235,246,255,.8)";
for(const s of flakes){
if(!still){s.y+=s.r*.5;s.x+=Math.sin(t/900+s.r*7)*.4;if(s.y>h){s.y=-3;s.x=Math.random()*w}}
g.beginPath();g.arc(s.x,s.y,s.r,0,7);g.fill();
}
if(!still)requestAnimationFrame(frame);
}
addEventListener("resize",()=>still&&frame(0));
requestAnimationFrame(frame);
})();
// Снежинки поверх сайта (нажатиям не мешают)
(()=>{
if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
const css=document.createElement("style");
css.textContent=".flake{position:fixed;top:-20px;z-index:20;pointer-events:none;color:#fff;animation:fall linear infinite}@keyframes fall{to{transform:translate(30px,110vh) rotate(360deg)}}";
document.head.append(css);
for(let i=0;i<30;i++){
const f=document.createElement("span"),t=6+Math.random()*8;
f.className="flake";f.textContent="❄";f.setAttribute("aria-hidden","true");
f.style.cssText=`left:${Math.random()*95}%;font-size:${8+Math.random()*12}px;opacity:${.35+Math.random()*.5};animation-duration:${t}s;animation-delay:-${Math.random()*t}s`;
document.body.append(f);
}
})();
