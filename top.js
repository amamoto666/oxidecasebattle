// Топ игроков и список посетителей (только ники и счёт)
(()=>{
if(!s.pid&&crypto.randomUUID)s.pid=crypto.randomUUID();
if(!s.nick)s.nick="Игрок"+Math.floor(1000+Math.random()*9000);
save();$("nick").value=s.nick;$("miniNick").textContent=s.nick;
function fill(id,rows,text){
const box=$(id);box.textContent="";
if(!rows.length){box.textContent="Пока никого";return}
rows.forEach((p,i)=>{
const row=document.createElement("button");row.className="stat alt";row.onclick=()=>profile(p);
const a=document.createElement("span"),b=document.createElement("small");
a.textContent=(i+1)+". "+(p.registered?"✅ ":"")+p.nick;b.textContent=text(p);
row.append(a,b);box.append(row);
});
}
const time=sec=>sec>=3600?Math.floor(sec/3600)+" ч "+Math.floor(sec%3600/60)+" мин":Math.floor((sec||0)/60)+" мин";
function profile(p){
const who=$("who");who.textContent="";
const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;who.append(e);return e};
if(/^data:image\/jpeg;base64,/.test(p.avatar||"")){const im=add("img","");im.src=p.avatar;im.alt="";im.style.cssText="width:96px;height:96px;border-radius:50%;mix-blend-mode:normal"}
else add("div","👤").style.fontSize="64px";
add("h3",(p.registered?"✅ ":"")+p.nick);
add("p","⏱ На сайте: "+time(p.seconds));
add("p","🎁 Открыто кейсов: "+p.opened);
add("p","💰 Стоимость дропа: "+p.score+" монет");
$("modal").hidden=false;
}
$("whoClose").onclick=()=>$("modal").hidden=true;
$("modal").onclick=e=>{if(e.target===$("modal"))$("modal").hidden=true};
// время на сайте: считаем, только пока вкладка открыта на экране
setInterval(()=>{if(document.hidden)return;s.sec=(s.sec||0)+1;if(s.sec%5===0)save();if(s.sec%60===0)savePlayer()},1000);
// маленькая копия загруженной аватарки для топа
const thumb=()=>new Promise(done=>{
if(!/^data:/.test(s.ava||""))return done("");
const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=c.height=64;c.getContext("2d").drawImage(im,0,0,64,64);done(c.toDataURL("image/jpeg",.7))};
im.onerror=()=>done("");im.src=s.ava;
});
async function load(){
const db=window.db;if(!db)return;
const get=(col,more)=>db.from("players").select("nick,registered,opened,score,seen"+more).order(col,{ascending:false}).limit(20);
const both=more=>Promise.all([get("score",more),get("seen",more)]);
let [top,last]=await both(",avatar,seconds");
if(top.error)[top,last]=await both(""); // пока новый SQL не выполнен
if(top.error||last.error)return console.warn((top.error||last.error).message);
fill("top",top.data,p=>p.score+" монет · "+p.opened+" кейс.");
fill("visitors",last.data,p=>new Date(p.seen).toLocaleString("ru",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}));
}
// тип устройства значком в конце ника
const ua=navigator.userAgent,dev=/iPhone|iPad/.test(ua)?"🍏":/Android/.test(ua)?"🤖":"💻";
const askNick=()=>$("askNick").hidden=!/^Игрок\d{4}$/.test(s.nick);
$("askNick").onclick=()=>{$("me").click();setTimeout(()=>$("nick").select(),350)};
$("nick").addEventListener("input",askNick);askNick();
window.savePlayer=async()=>{
const db=window.db;if(!db||!s.pid)return;
let opened=0,score=0;
items.forEach(x=>{const n=s.inv[x.n]||0;opened+=n;score+=n*x.v});
const {error}=await db.rpc("save_player",{p_pid:s.pid,p_nick:[...(s.nick||"Игрок")].slice(0,18).join("")+" "+dev,p_opened:opened,p_score:score});
if(error)return console.warn(error.message);
const extra=await db.rpc("save_profile",{p_pid:s.pid,p_avatar:await thumb(),p_seconds:s.sec||0});
if(extra&&extra.error)console.warn(extra.error.message);
load();
};
const feedDrop=window.onDrop;
window.onDrop=win=>{if(feedDrop)feedDrop(win);savePlayer()};
let timer;$("nick").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(savePlayer,1000)});
if(window.db)window.db.auth.onAuthStateChange(()=>setTimeout(savePlayer,0));
$("file").addEventListener("change",()=>setTimeout(savePlayer,1500));
savePlayer();
})();
