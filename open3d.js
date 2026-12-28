{
document.head.insertAdjacentHTML("beforeend", `<style>
#o3{position:fixed;inset:0;z-index:70;overflow:hidden;perspective:700px;background:radial-gradient(circle,#1d4f85,#03070e 75%)}
#o3 *{transform-style:preserve-3d}
#rig{position:absolute;left:50%;top:50%;width:180px;height:110px;margin:-55px 0 0 -90px}
#cube,#cube>div{position:absolute;inset:0}
#cube>.f{background:#14385f center/cover;border:3px solid #8fd0ff;box-sizing:border-box}
#cube .front{transform:translateZ(60px)}
#cube .back{transform:translateZ(-60px)}
#cube .side{left:30px;width:120px;right:auto}
#cube .l{transform:rotateY(-90deg) translateZ(90px)}
#cube .r{transform:rotateY(90deg) translateZ(90px)}
#cube .floor{top:-5px;height:120px;bottom:auto;transform:rotateX(-90deg) translateZ(55px)}
#cube .lid{top:-120px;height:120px;bottom:auto;transform-origin:bottom;transform:translateZ(-60px) rotateX(-90deg);background:#2a6fb5}
#glow{position:absolute;left:-40px;right:-40px;bottom:60px;height:320px;opacity:0;pointer-events:none;background:radial-gradient(ellipse at bottom,#fff,#8fd0ff99 30%,transparent 70%)}
.hand{position:absolute;top:45px;width:66px;height:80px;border-radius:24px;background:linear-gradient(#e8b48c,#b97a55);transform:translateZ(75px)}
.hand i{position:absolute;width:52px;height:17px;border-radius:9px;background:#d89c74;box-shadow:inset 0 -3px #0003}
.hand:after{content:"";position:absolute;top:66px;left:6px;width:54px;height:420px;background:linear-gradient(90deg,#0d1b2e,#24466f,#0d1b2e);border-top:14px solid #111}
.hl{left:-52px}.hr{right:-52px}.hl i{left:34px}.hr i{right:34px}
</style>`);

const hand = c => `<div class="hand ${c}">` +
  [4, 23, 42, 61].map(y => `<i style="top:${y}px"></i>`).join("") + "</div>";

const play = done => {
  document.body.insertAdjacentHTML("beforeend", `<div id="o3"><div id="rig">
    <div id="cube"><div class="f back"></div><div class="f floor"></div><div class="f side l"></div>
    <div class="f side r"></div><div class="f front"></div><div class="f lid"></div></div>
    <div id="glow"></div>${hand("hl")}${hand("hr")}</div></div>`);
  const q = a => document.querySelector("#o3 " + a);
  q(".front").style.backgroundImage = `url("${box.img}")`;
  const move = (el, frames, opt) => el.animate(frames, {fill: "forwards", easing: "ease-in-out", ...opt});

  // руки достают кейс и подносят к камере
  move(q("#rig"), [
    {transform: "translateY(520px) translateZ(-200px) rotateX(-40deg)"},
    {transform: "translateY(0) translateZ(0) rotateX(-22deg) rotateY(-28deg)", offset: .4},
    {transform: "translateY(20px) translateZ(90px) rotateX(-25deg)", offset: .7},
    {transform: "translateY(40px) translateZ(130px) rotateX(-28deg)"}
  ], {duration: 2600});
  // крышка открывается
  move(q(".lid"), [
    {transform: "translateZ(-60px) rotateX(-90deg)"},
    {transform: "translateZ(-60px) rotateX(25deg)"}
  ], {duration: 700, delay: 1800});
  move(q("#glow"), [{opacity: 0}, {opacity: 1}], {duration: 600, delay: 2000});
  setTimeout(() => tone(140, .15, "square", .1), 1800);
  setTimeout(() => [523, 784, 1047].forEach((f, i) => tone(f, .4, "sine", .2, i * .08)), 2000);

  move(q(""), [{opacity: 1}, {opacity: 0}], {duration: 300, delay: 2900});
  setTimeout(() => { $("o3").remove(); done(); }, 3200);
};

// сначала 3D, потом обычная крутка
const oldOpen = $("open").onclick;
let playing = false;
$("open").onclick = e => {
  if (playing || busy || (box.bonus ? !window.bonusReady() : s.coins < box.price)) return;
  playing = true;
  audio();
  play(() => { playing = false; oldOpen(e); });
};
}
