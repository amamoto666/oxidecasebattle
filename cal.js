// Календарь наград: один день за заход, на 7-й бесплатная рулетка
(()=>{
const reward=[100,150,200,250,300,400];
if(!s.cal)s.cal={n:0,last:""};
const can=()=>s.cal.last!==today();
window.bonusReady=()=>s.cal.n===6&&can();
window.bonusUsed=()=>{s.cal={n:0,last:today()};save();paint()};
function paint(){
const n=s.cal.n;
$("cal").innerHTML=reward.map((v,i)=>`<div class="day ${i<n?"done":i===n&&can()?"now":""}">День ${i+1}<b>${i<n?"✅":"+"+v}</b></div>`).join("")
+`<div class="day big ${window.bonusReady()?"now":""}">День 7<b>👑 Рулетка</b></div>`;
$("claim").textContent=!can()?"Приходи завтра":n===6?"Крутить бесплатную рулетку":`Забрать +${reward[n]} монет`;
$("claim").disabled=!can();
}
$("claim").onclick=()=>{
if(!can())return;
if(s.cal.n===6){choose(BONUS);return}
s.coins+=reward[s.cal.n];s.cal={n:s.cal.n+1,last:today()};save();paint();draw();
};
paint();
addEventListener("visibilitychange",paint);
})();
