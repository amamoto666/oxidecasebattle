if(window.db){
let me=null,admin=false,peer=null,people=[];

document.head.insertAdjacentHTML("beforeend",`<style>
#chat{position:fixed;inset:0;z-index:57;overflow:auto;padding:16px;background:#08111f}
#cBody button.who{text-align:left;background:#14263a}
#cLog{height:50vh;overflow:auto;display:flex;flex-direction:column;gap:6px;text-align:left}
.msg{max-width:80%;padding:8px 12px;border-radius:14px;background:#14263a;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.my{align-self:flex-end;background:#1f6fc0}
#cText{width:100%;padding:12px;font:16px system-ui;background:#070a10;color:#fff;border:1px solid #234;border-radius:8px}
</style>`);
document.body.insertAdjacentHTML("beforeend",`<div id="chat" hidden>
<button id="cBack" class="alt">← Назад</button><h2 id="cHead"></h2>
<p id="cInfo" aria-live="polite"></p><div id="cBody"></div>
<div id="cForm" hidden><input id="cText" maxlength="500" placeholder="Сообщение" aria-label="Сообщение"><button id="cSend">Отправить</button></div>
</div>`);
document.querySelector("#sheet nav").insertAdjacentHTML("beforeend",'<button id="cOpen">💬 Сообщения</button>');

const fail=e=>{$("cInfo").textContent=e?"Ошибка: "+e.message:""};
const el=(tag,cls,text)=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};

// отправляет свой профиль на сервер
const sync=async()=>{
if(!me)return;
const m=me.user_metadata||{};
const nick=(s.nick||m.full_name||m.name||"Игрок").trim().slice(0,20)||"Игрок";
await db.from("players").upsert({id:me.id,nick,seen:new Date().toISOString()});
await db.from("stats").upsert({id:me.id,coins:s.coins,inv:s.inv});
};
const unread=async()=>{
if(!me)return;
const {data}=await db.from("messages").select("id").eq("to_id",me.id).gt("id",s.read||0).limit(1);
$("cOpen").textContent=data&&data.length?"💬 Сообщения 🔴":"💬 Сообщения";
};

const list=async()=>{
peer=null;$("cForm").hidden=true;$("cHead").textContent=admin?"Игроки (админ)":"Сообщения";$("cBody").textContent="";
if(!me)return $("cInfo").textContent="Сначала войди в аккаунт";
const [p,m]=await Promise.all([
db.from("players").select("*").neq("id",me.id).order("seen",{ascending:false}).limit(200),
db.from("messages").select("id,from_id").eq("to_id",me.id).order("id",{ascending:false}).limit(200)]);
fail(p.error||m.error);
if(peer)return;
people=p.data||[];
const fresh=new Set((m.data||[]).filter(x=>x.id>(s.read||0)).map(x=>x.from_id));
if(m.data&&m.data[0]){s.read=m.data[0].id;save()}
$("cBody").textContent="";
people.sort((a,b)=>fresh.has(b.id)-fresh.has(a.id)).forEach(x=>{
const b=el("button","who",(fresh.has(x.id)?"🔴 ":"")+x.nick);
b.onclick=()=>talk(x);$("cBody").append(b);
});
$("cOpen").textContent="💬 Сообщения";
};

const load=async()=>{
const id=peer&&peer.id;if(!id)return;
const {data,error}=await db.from("messages").select("*")
.or(`and(from_id.eq.${me.id},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me.id})`)
.order("id",{ascending:false}).limit(100);
fail(error);
const log=$("cLog");
if(!log||!peer||peer.id!==id||!data||log.childElementCount===data.length&&log.dataset.last==(data[0]&&data[0].id))return;
log.textContent="";log.dataset.last=data[0]&&data[0].id;
data.reverse().forEach(x=>log.append(el("div",x.from_id===me.id?"msg my":"msg",x.body)));
log.scrollTop=log.scrollHeight;
};

const talk=async x=>{
peer=x;$("cHead").textContent=x.nick;$("cBody").textContent="";$("cForm").hidden=false;
if(admin){
const {data}=await db.from("stats").select("*").eq("id",x.id).maybeSingle();
if(peer!==x)return;
if(data){
const inv=Object.entries(data.inv).map(([n,c])=>n+" ×"+c).join(", ")||"пусто";
$("cBody").append(el("p","",`Монеты: ${data.coins}. Инвентарь: ${inv}. Был: ${new Date(x.seen).toLocaleString("ru")}`));
}
}
const log=el("div","","");log.id="cLog";$("cBody").append(log);load();
};

$("cSend").onclick=async()=>{
const body=$("cText").value.trim();
if(!body||!peer)return;
$("cSend").disabled=true;
const {error}=await db.from("messages").insert({to_id:peer.id,body});
$("cSend").disabled=false;fail(error);
if(!error){$("cText").value="";load()}
};
$("cOpen").onclick=async()=>{sheet(false);$("chat").hidden=false;document.body.style.overflow="hidden";await sync();list()};
$("cBack").onclick=()=>{
if(peer)return list();
$("chat").hidden=true;document.body.style.overflow="";
};

db.auth.onAuthStateChange((e,session)=>setTimeout(async()=>{
me=session&&session.user;admin=false;
if(!me)return;
await sync();
const {data}=await db.rpc("is_admin");admin=!!data;
unread();
},0));
setInterval(()=>{if(!$("chat").hidden)load()},5000);
setInterval(()=>{sync();unread()},30000);
}
