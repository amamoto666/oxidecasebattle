{
const LID = 40; // где линия крышки, % от верха картинки

document.head.insertAdjacentHTML("beforeend", `<style>
#o3{position:fixed;inset:0;z-index:70;overflow:hidden;display:flex;align-items:center;justify-content:center;perspective:700px;background:radial-gradient(circle,#1d4f85,#03070e 75%)}
#rig{position:relative;width:min(80vw,360px)}
#rig img{display:block;width:100%;mix-blend-mode:normal}
#rig .lid{position:absolute;left:0;top:0;clip-path:inset(0 0 ${100 - LID}% 0);transform-origin:50% ${LID}%}
#rig .body{clip-path:inset(${LID}% 0 0 0)}
#glow{position:absolute;left:5%;right:5%;bottom:${100 - LID}%;height:300px;opacity:0;background:radial-gradient(ellipse at bottom,#fff,#8fd0ff99 30%,transparent 70%)}
.hand{position:absolute;top:58%;width:62px;height:76px;border-radius:24px;background:linear-gradient(#e8b48c,#b97a55)}
.hand i{position:absolute;width:48px;height:16px;border-radius:9px;background:#d89c74;box-shadow:inset 0 -3px #0003}
.hand:after{content:"";position:absolute;top:62px;left:5px;width:52px;height:500px;background:linear-gradient(90deg,#0d1b2e,#24466f,#0d1b2e);border-top:14px solid #111}
.hl{left:-30px}.hr{right:-30px}.hl i{left:32px}.hr i{right:32px}
</style>`);

const hand = c => `<div class="hand ${c}">` +
  [4, 22, 40, 58].map(y => `<i style="top:${y}px"></i>`).join("") + "</div>";

// убираем чёрный фон вокруг кейса, чтобы осталась только его форма
const cut = src => new Promise(ok => {
  const im = new Image();
  im.onerror = () => ok(src);
  im.onload = () => {
    try {
      const c = document.createElement("canvas");
      const w = c.width = 500, h = c.height = Math.round(500 * im.height / im.width);
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h), p = d.data, todo = [];
      for (let x = 0; x < w; x++) todo.push(x, x + w * (h - 1));
      for (let y = 0; y < h; y++) todo.push(y * w, y * w + w - 1);
      while (todo.length) {
        const i = todo.pop(), k = i * 4;
        if (!p[k + 3] || Math.max(p[k], p[k + 1], p[k + 2]) > 28) continue;
        p[k + 3] = 0;
        if (i % w) todo.push(i - 1);
        if (i % w < w - 1) todo.push(i + 1);
        if (i >= w) todo.push(i - w);
        if (i < w * (h - 1)) todo.push(i + w);
      }
      g.putImageData(d, 0, 0);
      ok(c.toDataURL());
    } catch (e) { ok(src); }
  };
  im.src = src;
});

const play = (src, done) => {
  document.body.insertAdjacentHTML("beforeend", `<div id="o3"><div id="rig"><div id="glow"></div>
    <img class="body" src="${src}" alt=""><img class="lid" src="${src}" alt="">${hand("hl")}${hand("hr")}</div></div>`);
  const q = a => document.querySelector("#o3 " + a);
  const move = (el, frames, opt) => el.animate(frames, {fill: "forwards", easing: "ease-in-out", ...opt});
  move(q("#rig"), [
    {transform: "translateY(600px) rotateX(-40deg) rotateY(-30deg)"},
    {transform: "translateY(0) rotateY(14deg)", offset: .45},
    {transform: "rotateY(-6deg) scale(1.05)", offset: .65},
    {transform: "scale(1.15)"}
  ], {duration: 2600});
  move(q(".lid"), [{transform: "none"}, {transform: "translateY(-12%) rotateX(65deg)"}], {duration: 700, delay: 1800});
  move(q("#glow"), [{opacity: 0}, {opacity: 1}], {duration: 600, delay: 1900});
  setTimeout(() => tone(140, .15, "square", .1), 1800);
  setTimeout(() => [523, 784, 1047].forEach((f, i) => tone(f, .4, "sine", .2, i * .08)), 2000);
  move(q(""), [{opacity: 1}, {opacity: 0}], {duration: 300, delay: 2900});
  setTimeout(() => { $("o3").remove(); done(); }, 3200);
};

const oldOpen = $("open").onclick;
let playing = false;
$("open").onclick = async e => {
  if (playing || busy || (box.bonus ? !window.bonusReady() : s.coins < box.price)) return;
  playing = true;
  audio();
  play(await cut(box.img), () => { playing = false; oldOpen(e); });
};
}
