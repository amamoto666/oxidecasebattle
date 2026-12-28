(function () {
  const REWARDS = [100, 150, 200, 250, 350, 500, 1000]; // монеты за дни 1–7
  const KEY = 'daily-bonus';
  const BG = ''; // своя 4K-картинка: загрузи в репозиторий и впиши, например 'bg.jpg'

  function start() {
    const css = document.createElement('style');
    css.textContent = `
html{background:#0b1830}
body{background:${BG ? `url("${BG}") center/cover fixed,` : ''}radial-gradient(120% 70% at 50% 0,#2c5b8f 0,#132a4d 45%,#08111f 100%) fixed !important}
#snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998}
#daily{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(4,10,22,.75);padding:16px;font-family:system-ui,sans-serif}
#daily .box{width:100%;max-width:380px;max-height:100%;overflow:auto;background:#12233f;color:#eef6ff;border:2px solid #8fd0ff;border-radius:18px;padding:16px;text-align:center}
#daily h2{margin:0 0 12px;font-size:22px}
#daily .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#daily .day{background:#1b3358;border:2px solid transparent;border-radius:12px;padding:12px 4px;font-size:14px}
#daily .day b{display:block;margin-top:8px;color:#ffd76a;font-size:16px}
#daily .day:last-child{grid-column:1/-1}
#daily .done{opacity:.45}
#daily .now{border-color:#ffd76a;background:#2a476f}
#daily button{width:100%;margin-top:12px;padding:14px;border:0;border-radius:12px;font-size:17px;font-weight:700;background:#ffd76a;color:#1b1400}`;
    document.head.appendChild(css);
    snow();
    calendar();
  }

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }

  function calendar() {
    const data = load();
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 864e5).toDateString();
    const claimed = data.last === today;
    // пропустил день — серия начинается заново
    let streak = claimed || data.last === yesterday ? data.streak || 0 : 0;
    if (!claimed && streak >= 7) streak = 0;

    const wrap = document.createElement('div');
    wrap.id = 'daily';
    const days = REWARDS.map((coins, i) => {
      const state = i < streak ? 'done' : i === streak && !claimed ? 'now' : '';
      return `<div class="day ${state}">${i + 1} день<b>${i < streak ? '✓ ' : ''}${coins} монет</b></div>`;
    }).join('');
    wrap.innerHTML = `<div class="box"><h2>Ежедневная награда</h2><div class="grid">${days}</div>
      <button>${claimed ? 'Закрыть (приходи завтра)' : 'Забрать ' + REWARDS[streak] + ' монет'}</button></div>`;
    document.body.appendChild(wrap);

    wrap.querySelector('button').onclick = function () {
      if (!claimed) {
        try { localStorage.setItem(KEY, JSON.stringify({ last: today, streak: streak + 1 })); } catch (e) {}
        giveCoins(REWARDS[streak]);
      }
      wrap.remove();
    };
  }

  function giveCoins(amount) {
    // сюда подключается баланс твоего сайта
    if (typeof window.addCoins === 'function') window.addCoins(amount);
  }

  function snow() {
    const c = document.createElement('canvas');
    c.id = 'snow';
    document.body.appendChild(c);
    const x = c.getContext('2d');
    const flakes = Array.from({ length: 110 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 2.5 + 1
    }));
    function draw() {
      if (c.width !== innerWidth || c.height !== innerHeight) {
        c.width = innerWidth;
        c.height = innerHeight;
      }
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = 'rgba(255,255,255,.8)';
      for (const f of flakes) {
        f.y = (f.y + f.r * 0.0006) % 1;
        f.x = (f.x + Math.sin(f.y * 12 + f.r) * 0.0004 + 1) % 1;
        x.beginPath();
        x.arc(f.x * c.width, f.y * c.height, f.r, 0, 7);
        x.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
