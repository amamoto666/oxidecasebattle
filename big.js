{
// ЗАМЕНИ на свои ссылки
const CHANNEL = "https://t.me/oxideamamoto";
const ORDER = "https://t.me/amamoto666";

document.head.insertAdjacentHTML("beforeend", `<style>
.box{background:#ffffff0f;border-radius:16px;padding:12px;margin:10px 0;text-align:left}
.line{height:8px;background:#000;border-radius:8px;overflow:hidden;margin:6px 0}
.line i{display:block;height:100%;background:#8fd0ff}
.quest{display:flex;align-items:center;gap:8px;margin:8px 0}
.quest div{flex:1}
.quest button{width:auto;margin:0;padding:8px 12px;font-size:14px}
</style>`);

$("find").insertAdjacentHTML("beforebegin",
  '<div class="box" id="lvl"></div><button id="gift"></button><div class="box" id="quests"></div>');
$("list").insertAdjacentHTML("afterend",
  `<div class="box"><b>Поддержать проект</b>
  <button id="news" class="alt">📢 Новости и промо в Telegram</button>
  <button id="order" class="alt">⚙️ Заказать оптимизацию </button>
  <button id="ads" class="alt">🤝 Реклама на сайте</button></div>`);
$("news").onclick = () => open(CHANNEL);
$("order").onclick = $("ads").onclick = () => open(ORDER);

s.xp = s.xp || 0;
s.gift = s.gift || 0;

// задания обновляются каждый день
const day = () => new Date().toDateString();
const fresh = () => {
  if (!s.q || s.q.day !== day()) s.q = {day: day(), open: 0, rare: 0, sold: s.sold || 0, got: []};
};
const quests = [
  {t: "Открой 3 кейса", need: 3, have: () => s.q.open, win: 100},
  {t: "Открой 10 кейсов", need: 10, have: () => s.q.open, win: 300},
  {t: "Выбей предмет от 500", need: 1, have: () => s.q.rare, win: 150},
  {t: "Продай 1 предмет", need: 1, have: () => (s.sold || 0) - s.q.sold, win: 50}
];

const render = () => {
  fresh();
  const level = Math.floor(s.xp / 10) + 1, part = s.xp % 10;
  $("lvl").innerHTML = `<b>Уровень ${level}</b><div class="line"><i style="width:${part * 10}%"></i></div>
    <small>Ещё ${10 - part} кейсов до награды ${level * 50} монет</small>`;
  $("quests").innerHTML = "<b>Задания на сегодня</b>" + quests.map((q, i) => {
    const have = Math.min(q.have(), q.need), got = s.q.got.includes(i);
    return `<div class="quest"><div>${q.t}<br><small>${have}/${q.need}, награда ${q.win}</small></div>
      <button data-q="${i}" ${got || have < q.need ? "disabled" : ""}>${got ? "Получено" : "Забрать"}</button></div>`;
  }).join("");
};

const reward = n => { s.coins += n; save(); draw(); };

$("quests").onclick = e => {
  const i = e.target.dataset.q;
  if (i === undefined || busy) return;
  fresh();
  if (s.q.got.includes(+i) || quests[i].have() < quests[i].need) return;
  s.q.got.push(+i);
  reward(quests[i].win);
};

// подарок раз в 4 часа
const WAIT = 4 * 60 * 60 * 1000;
const timer = () => {
  const left = s.gift + WAIT - Date.now();
  $("gift").disabled = left > 0;
  if (left <= 0) return $("gift").textContent = "🎁 Забрать подарок";
  const m = Math.ceil(left / 60000);
  $("gift").textContent = `Подарок через ${Math.floor(m / 60)} ч ${m % 60} мин`;
};
$("gift").onclick = () => {
  if (busy || Date.now() < s.gift + WAIT) return;
  const n = 50 + Math.floor(Math.random() * 16) * 10;
  s.gift = Date.now();
  reward(n);
  timer();
  alert("В подарке " + n + " монет");
};

// каждый открытый кейс даёт опыт
const oldDrop = window.onDrop;
window.onDrop = win => {
  if (oldDrop) oldDrop(win);
  fresh();
  s.q.open++;
  if (win.v >= 500) s.q.rare++;
  s.xp++;
  if (s.xp % 10 === 0) {
    const n = (s.xp / 10) * 50;
    s.coins += n;
    $("result").textContent += `. Новый уровень, +${n} монет`;
  }
  save();
};

const oldDraw = draw;
draw = () => { oldDraw(); if (!busy) render(); };

setInterval(timer, 30000);
timer();
draw();
}
