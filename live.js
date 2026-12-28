// Онлайн и лента дропов через Supabase Realtime
(()=>{
const feed=$("feed");
function add(d){
const x=d&&items[d.item];if(!x)return;
const el=document.createElement("div");el.className="drop";el.style.borderColor=x.c;
const pic=document.createElement(x.i?"img":"b");
if(x.i){pic.src=x.i;pic.alt=""}else pic.textContent=x.e;
const nick=document.createElement("span");nick.textContent=String(d.nick||"Игрок").slice(0,20);
const name=document.createElement("span");name.textContent=x.n;
const price=document.createElement("small");price.textContent=x.gold?"🏆 приз":x.v+" монет";
el.append(pic,nick,name,price);
$("noDrops").hidden=true;feed.prepend(el);
while(feed.children.length>20)feed.lastChild.remove();
}
let ch,ready=false;
window.onDrop=win=>{
const d={nick:s.nick,item:items.indexOf(win)};
add(d);
if(ready)ch.send({type:"broadcast",event:"drop",payload:d});
if(window.db)window.db.from("drops").insert({nick:String(d.nick||"Игрок").slice(0,20),item:d.item}).then(({error})=>{if(error)console.warn(error.message)});
};
const db=window.db;if(!db)return;
// история: последние 20 дропов для тех, кто только зашёл
db.from("drops").select("nick,item").order("id",{ascending:false}).limit(20)
.then(({data,error})=>{if(error)return console.warn(error.message);
const mine=[...feed.children];data.reverse().forEach(add);mine.forEach(el=>feed.prepend(el));});
ch=db.channel("icecase",{config:{presence:{key:Math.random().toString(36).slice(2)}}});
ch.on("broadcast",{event:"drop"},m=>add(m.payload))
.on("presence",{event:"sync"},()=>$("online").textContent=Object.keys(ch.presenceState()).length)
.subscribe(status=>{
ready=status==="SUBSCRIBED";
if(ready)ch.track({});else $("online").textContent="—";
});
})();
