{
const DAY=864e5,PAY=100,NAME="Карьер";
s.world=s.world||Array(9).fill(0); // 0 = пусто, иначе время последней выплаты

document.head.insertAdjacentHTML("beforeend",`<style>
#world{position:fixed;inset:0;z-index:56;overflow:auto;padding:16px;background:linear-gradient(#0b1e3d,#3d6f9f)}
#wView{height:330px;perspective:900px;display:flex;align-items:center;justify-content:center;touch-action:pan-y;user-select:none}
#wField{display:grid;grid-template-columns:repeat(3,92px);gap:6px;padding:10px;background:#cfe6f7;border-radius:12px;transform-style:preserve-3d;box-shadow:0 0 0 8px #7fa8c9}
.plot{height:92px;position:relative;transform-style:preserve-3d;background:#eef8ff;border:2px dashed #7fa8c9;border-radius:8px;color:#4a7aa0;font:32px/88px system-ui}
.plot.busy{background:#8a7458;border:2px solid #5c4a35;color:transparent}
.cube{position:absolute;transform-style:preserve-3d;pointer-events:none}
.cube i{position:absolute;border:1px solid #0006}
.wheel{position:absolute;left:22px;top:38px;width:44px;height:44px;border-radius:50%;border:6px dashed #ffb300;transform-style:preserve-3d;pointer-events:none;animation:spin 3s linear infinite}
@keyframes spin{from{transform:translateZ(58px) rotateX(-90deg) rotate(0)}to{transform:translateZ(58px) rotateX(-90deg) rotate(360deg)}}
</style>`);

document.body.insertAdjacentHTML("beforeend",`<div id="world" hidden>
<button id="wClose" class="alt">← Назад</button><h2>Мой мир</h2>
<p>Монеты: <b id="wCoins"></b></p>
<div id="wView"><div id="wField"></div></div>
<p id="wInfo" aria-live="polite"></p>
<small>Нажми на пустой участок, чтобы поставить карьер. Один карьер даёт ${PAY} монет в сутки. Крути поле пальцем.</small>
</div>`);

// объёмный блок: x, y на участке, ширина, глубина, высота, цвет
const cube=(x,y,w,d,h,c)=>{
const f=(W,H,L,T,tr,shade)=>`<i style="width:${W}px;height:${H}px;left:${L}px;top:${T}px;background:${c};filter:brightness(${shade});transform:${tr}"></i>`;
return `<div class="cube" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px">`+
f(w,d,0,0,`translateZ(${h}px)`,1.2)+
f(w,h,0,d-h/2,`translateZ(${h/2}px) rotateX(90deg)`,.8)+
f(w,h,0,-h/2,`translateZ(${h/2}px) rotateX(90deg)`,.8)+
f(h,d,-h/2,0,`translateZ(${h/2}px) rotateY(90deg)`,.6)+
f(h,d,w-h/2,0,`translateZ(${h/2}px) rotateY(90deg)`,.6)+`</div>`;
};
const quarry=cube(8,8,72,72,10,"#6b7280")+cube(14,38,10,14,54,"#b91c1c")+cube(66,38,10,14,54,"#b91c1c")+cube(14,40,62,8,62,"#991b1b")+'<div class="wheel"></div>'+cube(58,62,22,20,18,"#d9a441");

const render=()=>{
$("wField").innerHTML=s.world.map((t,i)=>`<div class="plot${t?" busy":""}" data-p="${i}">${t?quarry:"+"}</div>`).join("");
info();
};
const info=(text)=>{
const n=s.world.filter(Boolean).length;
$("wCoins").textContent=s.coins;
$("wInfo").textContent=text||`Стоит карьеров: ${n}, в инвентаре: ${s.inv[NAME]||0}. Доход: ${n*PAY} в сутки.`;
};
// начисляет монеты за все полные прошедшие сутки
const collect=()=>{
let got=0;
s.world.forEach((t,i)=>{
if(!t)return;
const days=Math.floor((Date.now()-t)/DAY);
if(days>0){got+=days*PAY;s.world[i]=t+days*DAY}
});
if(got){s.coins+=got;save();draw()}
return got;
};

let angle=45,x0=null,moved=0;
const turn=()=>$("wField").style.transform=`rotateX(55deg) rotateZ(${angle}deg)`;
const view=$("wView");
view.onpointerdown=e=>{x0=e.clientX;moved=0};
view.onpointermove=e=>{if(x0===null)return;const dx=e.clientX-x0;x0=e.clientX;moved+=Math.abs(dx);angle+=dx*.5;turn()};
view.onpointerup=view.onpointerleave=view.onpointercancel=()=>{x0=null};

$("wField").onclick=e=>{
const el=e.target.closest("[data-p]");
if(!el||moved>8)return;
const i=+el.dataset.p;
if(s.world[i]){
const left=Math.ceil((s.world[i]+DAY-Date.now())/36e5);
if(!confirm(`До выплаты ${left} ч. Убрать карьер в инвентарь? Отсчёт начнётся заново.`))return;
s.world[i]=0;s.inv[NAME]=(s.inv[NAME]||0)+1;s.sold=(s.sold||0)-1;
}else{
if(!s.inv[NAME])return info("Карьера нет в инвентаре. Выбей его в Raid Case.");
if(!--s.inv[NAME])delete s.inv[NAME];
s.world[i]=Date.now();s.sold=(s.sold||0)+1;
}
save();draw();render();
};

document.querySelector("#sheet nav").insertAdjacentHTML("beforeend",'<button id="wOpen">🌍 Мир</button>');
$("wOpen").onclick=()=>{
sheet(false);const got=collect();
$("world").hidden=false;document.body.style.overflow="hidden";
turn();render();
if(got)info(`Карьеры принесли ${got} монет!`);
};
$("wClose").onclick=()=>{$("world").hidden=true;document.body.style.overflow=""};
collect();
}
