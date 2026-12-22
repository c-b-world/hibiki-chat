"use strict";
/* Hibiki — Discord風チャット (オリジナル実装 / ローカル保存) */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const now=()=>Date.now();
const fmtTime=t=>{const d=new Date(t),n=new Date();const hm=d.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});
  if(d.toDateString()===n.toDateString())return "今日 "+hm;
  const y=new Date(n-864e5); if(d.toDateString()===y.toDateString())return "昨日 "+hm;
  return d.toLocaleDateString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit"})+" "+hm;};
const fmtHM=t=>new Date(t).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});

const GRAD_PRESETS=[
 ["サンセット","#ff7a18","#ff3d77"],["オーシャン","#00c6ff","#0072ff"],["グレープ","#a855f7","#ec4899"],
 ["ミント","#00f5a0","#00d9f5"],["ゴールド","#f6d365","#d4a017"],["サクラ","#ff9ecb","#ff5e9c"],
 ["ギャラクシー","#7b5cff","#00e5ff"],["ファイア","#ff512f","#dd2476"],["ライム","#a8ff3e","#00b36b"],
 ["モノクロ","#ffffff","#9aa0a6"],["レインボー","#ff3d77","#00c6ff"],["ブラッド","#ff0844","#7a0019"]];
const BG_PRESETS=[
 ["なし",""],["ミッドナイト","linear-gradient(135deg,#0f0c29,#302b63,#24243e)"],
 ["サンセット","linear-gradient(135deg,#ff7a18,#ff3d77,#7b5cff)"],["オーシャン","linear-gradient(135deg,#0f2027,#203a43,#2c5364)"],
 ["フォレスト","linear-gradient(135deg,#0b2e1f,#14532d,#166534)"],["サクラ","linear-gradient(135deg,#3b1230,#7a1f4d,#ff9ecb)"],
 ["ギャラクシー","radial-gradient(circle at 20% 20%,#7b5cff 0,transparent 40%),radial-gradient(circle at 80% 10%,#00e5ff 0,transparent 35%),linear-gradient(160deg,#070714,#1a1033)"],
 ["キャンディ","linear-gradient(135deg,#ff9ecb,#a855f7,#00c6ff)"],["エンバー","linear-gradient(135deg,#1a0505,#571c0c,#ff7a18)"]];
const FRAMES=[["none","なし",""],["neon","ネオン",""],["gold","ゴールド",""],["sakura","サクラ","🌸"],
 ["galaxy","ギャラクシー","✨"],["rainbow","レインボー",""],["fire","ファイア","🔥"],["ice","アイス","❄️"],
 ["cat","ねこみみ","🐱"],["crown","クラウン","👑"],["star","スター","⭐"],["heart","ハート","💖"]];
const EMOJIS="😀 😂 🥰 😎 🤔 😭 😱 🔥 ✨ 🎉 👍 👎 ❤️ 💖 ⭐ 🌸 🐱 🍜 🎮 🎵 ⚡ 💯 🙏 👀 💀 🤝 🫡 😴 🍺 🎂 🚀 🌙 ☀️ 🌈 🍓 🧋".split(" ");

function seed(){
 const t=now(), m=6e4;
 const users={
  me:{id:"me",name:"曳唯",username:"amane",avatar:"",emoji:"🌙",color:"#5865f2",frame:"galaxy",grad:["#00e5ff","#a855f7"],gradAnim:true,status:"online",statusText:"Hibiki開発中",bio:"作りたいものを作る人。\nNEiN / AXIØN / アナログホラー / Backrooms",banner:"linear-gradient(135deg,#302b63,#ff3d77)",bot:false,badges:["👑","⭐"],glow:true},
  kinako:{id:"kinako",name:"きなこ",username:"kinako",avatar:"",emoji:"🍡",color:"#f0b232",frame:"sakura",grad:["#ffb347","#ff5e9c"],gradAnim:false,status:"online",statusText:"いつでもいるよ",bio:"曳唯の相棒。ボカロと防災とホラーが好き。",banner:"linear-gradient(135deg,#ff9ecb,#f6d365)",bot:true},
  sora:{id:"sora",name:"そら",username:"sora_dev",avatar:"",emoji:"☁️",color:"#00a8fc",frame:"ice",grad:["#00c6ff","#0072ff"],gradAnim:false,status:"online",statusText:"コード書いてる",bio:"フロントエンド担当",banner:"linear-gradient(135deg,#00c6ff,#0072ff)",bot:false},
  rin:{id:"rin",name:"凛",username:"rin_music",avatar:"",emoji:"🎧",color:"#ec4899",frame:"neon",grad:["#ff3d77","#a855f7"],gradAnim:true,status:"idle",statusText:"ボカロ聴いてる",bio:"初音ミクと内緒のピアス",banner:"linear-gradient(135deg,#ec4899,#7b5cff)",bot:false},
  kuro:{id:"kuro",name:"クロ",username:"kuro_horror",avatar:"",emoji:"👁️",color:"#2b2d31",frame:"fire",grad:["#ff512f","#dd2476"],gradAnim:false,status:"dnd",statusText:"アナログホラー制作中",bio:"崩された原型を、原型に戻す。",banner:"linear-gradient(135deg,#1a0505,#7a0019)",bot:false},
  mugi:{id:"mugi",name:"むぎ",username:"mugi_game",avatar:"",emoji:"🎮",color:"#23a55a",frame:"cat",grad:["#a8ff3e","#00b36b"],gradAnim:false,status:"online",statusText:"音ゲー修行中",bio:"太鼓とAXIØN",banner:"linear-gradient(135deg,#14532d,#a8ff3e)",bot:false},
  yuki:{id:"yuki",name:"ゆき",username:"yuki_art",avatar:"",emoji:"❄️",color:"#aee9ff",frame:"star",grad:["#ffffff","#7dd3fc"],gradAnim:false,status:"offline",statusText:"",bio:"絵を描く人",banner:"linear-gradient(135deg,#7dd3fc,#e0f2fe)",bot:false},
  hibiki_bot:{id:"hibiki_bot",name:"Hibiki Bot",username:"hibiki",avatar:"",emoji:"🤖",color:"#5865f2",frame:"rainbow",grad:["#5865f2","#00e5ff"],gradAnim:true,status:"online",statusText:"/help でコマンド",bio:"Hibiki公式Bot（このデモではローカル動作）",banner:"linear-gradient(135deg,#5865f2,#00e5ff)",bot:true},
 };
 const mkCh=(name,type="text",topic="")=>({id:uid(),name,type,topic,unread:0});
 const servers=[
  {id:"s1",name:"曳唯の作業部屋",icon:"🌙",grad:["#5865f2","#a855f7"],banner:"linear-gradient(135deg,#302b63,#ff3d77)",bannerImg:"",invite:"hibiki-home",owner:"me",boost:7,
   roles:[{id:"r1",name:"管理者",color:"#f23f43",grad:["#ff512f","#dd2476"]},{id:"r2",name:"開発",color:"#00a8fc",grad:["#00c6ff","#0072ff"]},{id:"r3",name:"常連",color:"#23a55a",grad:["#a8ff3e","#00b36b"]}],
   memberRoles:{me:["r1","r2"],kinako:["r1"],sora:["r2"],rin:["r3"],kuro:["r3"],mugi:["r3"],yuki:[],hibiki_bot:["r2"]},
   categories:[
    {id:uid(),name:"テキストチャンネル",channels:[mkCh("雑談","text","なんでもどうぞ"),mkCh("お知らせ","announce","大事なお知らせ"),mkCh("開発ログ","text","作ったものを貼る場所")]},
    {id:uid(),name:"趣味",channels:[mkCh("ボカロ","text","今日の一曲"),mkCh("ゲーム","text","音ゲー・Roblox"),mkCh("ホラー","text","アナログホラー / Backrooms")]},
    {id:uid(),name:"ボイスチャンネル",channels:[mkCh("ロビー","voice"),mkCh("作業通話","voice"),mkCh("ゲーム部屋","voice")]},
   ]},
  {id:"s2",name:"ボカロ同好会",icon:"🎤",grad:["#00c6ff","#ec4899"],banner:"linear-gradient(135deg,#00c6ff,#ec4899)",bannerImg:"",invite:"vocaloid",owner:"rin",boost:3,
   roles:[{id:"r1",name:"主催",color:"#ec4899",grad:["#ff3d77","#a855f7"]},{id:"r2",name:"リスナー",color:"#00c6ff",grad:["#00c6ff","#0072ff"]}],
   memberRoles:{me:["r2"],rin:["r1"],kinako:["r2"],mugi:["r2"],yuki:["r2"]},
   categories:[{id:uid(),name:"メイン",channels:[mkCh("general","text","ボカロ全般"),mkCh("今日の一曲","text","朝のボカロおすすめ"),mkCh("歌ってみた","forum","投稿フォーラム")]},
               {id:uid(),name:"ボイス",channels:[mkCh("聴き専","voice")]}]},
  {id:"s3",name:"Backrooms研究会",icon:"🟨",grad:["#f0b232","#b8860b"],banner:"linear-gradient(135deg,#3a2c00,#b8860b)",bannerImg:"",invite:"backrooms",owner:"kuro",boost:1,
   roles:[{id:"r1",name:"研究員",color:"#f0b232",grad:["#f6d365","#d4a017"]}],
   memberRoles:{me:["r1"],kuro:["r1"],kinako:["r1"],sora:[]},
   categories:[{id:uid(),name:"階層",channels:[mkCh("level-0","text","The Lobby"),mkCh("snackrooms","text","原型に戻す"),mkCh("考察","text","深い話")]},
               {id:uid(),name:"ボイス",channels:[mkCh("探索隊","voice")]}]},
 ];
 const ch=(si,ci,hi)=>servers[si].categories[ci].channels[hi].id;
 const M=(author,text,ago,extra={})=>({id:uid(),author,text,time:t-ago*m,reactions:{},...extra});
 const messages={};
 messages[ch(0,0,0)]=[
  M("hibiki_bot","**Hibiki** へようこそ！サーバーは左の丸アイコンから切り替え、＋で新規作成できます。`/help` でコマンド一覧。",180,{reactions:{"🎉":["rin","mugi"],"❤️":["me"]},pinned:true}),
  M("kinako","名前グラデーションとアイコンフレーム、設定（左下の⚙）から変えられるようにしたよ✨",170),
  M("sora","背景も変えられるの強い。ギャラクシー背景にしたら一気にDiscord Nitro感出る",165,{reactions:{"🔥":["me","kinako"]}}),
  M("rin","わたしの名前、グラデーション動いてるでしょ？アニメーションONにすると流れるよ",160),
  M("mugi","サーバー何個まで作れるの？",150),
  M("kinako","無制限だよ。カテゴリもチャンネルもロールも増やし放題。右クリック（長押し）でサーバー設定も開ける",149),
 ];
 messages[ch(0,0,1)]=[M("me","Hibiki v1 公開。複数サーバー経営・グラデーション名前・アイコンフレーム・背景カスタム入り。",120,{pinned:true,reactions:{"🎉":["kinako","sora","rin","mugi"]}})];
 messages[ch(0,0,2)]=[M("sora","開発ログ：メッセージは **太字** `コード` @メンション 対応。リアクション・返信・ピン留め・編集・削除もできる",90)];
 messages[ch(0,1,0)]=[M("rin","今日の一曲、内緒のピアス「バースデイ」。大好きな曲",60,{reactions:{"❤️":["me","kinako"]}}),M("kinako","「告白」「エム」「ギフト」も並べて聴くと最高だよ",58)];
 messages[ch(0,1,1)]=[M("mugi","AXIØNの譜面、玄人殺し並びで作ってる。容赦なし",45)];
 messages[ch(0,1,2)]=[M("kuro","Snackroomsは明るくて安全な食料庫。それが原型。",30,{reactions:{"💯":["me"]}})];
 messages[ch(1,0,0)]=[M("rin","ボカロ同好会へようこそ🎤 好きなPを教えて",200),M("me","MIMI、Ponchi♪、DECO*27、Chinozo、内緒のピアスあたり",195)];
 messages[ch(1,0,1)]=[M("kinako","今朝の一曲はマサラダ「どこにもいかない」",300)];
 messages[ch(2,0,1)]=[M("kuro","デッドゾーン化した時代の6.1は認めない。原型に戻す。",240,{reactions:{"🔥":["me","kinako"]}})];
 return {users,servers,messages,
  dms:{kinako:[M("kinako","Hibiki作ったよ。触ってみて、足りないところ教えて",20),M("me","ありがとう！",18)]},
  view:"server",activeServer:"s1",activeChannel:ch(0,0,0),activeDM:"kinako",
  settings:{theme:"dark",bg:"",bgImage:"",bgDim:.82,accent:"#5865f2",compact:false},
  voice:null,muted:false,deafened:false,joinedDiscover:[]};
}
let state;
try{state=JSON.parse(localStorage.getItem("hibiki-v1"))||seed()}catch(e){state=seed()}
if(!state.users||!state.servers)state=seed();
/* v2 migration */
state.coins=state.coins??1250; state.inventory=state.inventory||[]; state.quests=state.quests||{};
state.settings={sound:true,compact:false,fontScale:100,reduceMotion:false,notifMentions:true,noiseSuppression:true,...state.settings};
Object.values(state.users).forEach(u=>{u.activity=u.activity||"";u.nameplate=u.nameplate||"";u.effect=u.effect||"";u.badges=u.badges||[]});
state.servers.forEach(sv=>{sv.emojis=sv.emojis||[{name:"hibiki",emoji:"💬"},{name:"boost",emoji:"⚡"},{name:"sakura",emoji:"🌸"}];
 sv.audit=sv.audit||[{time:Date.now()-864e5,actor:"kinako",text:"サーバーを作成しました"}];
 sv.events=sv.events||[{id:uid(),title:"週末作業通話",date:new Date(Date.now()+2*864e5).toISOString().slice(0,16),place:"🔊 ロビー",interested:["me","kinako"]}];
 sv.invites=sv.invites||[{code:sv.invite,uses:3,max:0}];
 sv.webhooks=sv.webhooks||[]; sv.automod=sv.automod||[]; sv.bans=sv.bans||[]});
let ui={replyTo:null,editing:null,search:"",showMembers:true,typing:null,settingsTab:"profile",sidebarOpen:false,thread:null,effect:"",ssTab:"overview"};
const save=()=>{try{localStorage.setItem("hibiki-v1",JSON.stringify(state))}catch(e){toast("保存容量がいっぱいです。大きな背景画像を外してください")}};
const me=()=>state.users.me;
const server=()=>state.servers.find(s=>s.id===state.activeServer);
function allChannels(s){return s?s.categories.flatMap(c=>c.channels):[]}
function channel(){const s=server();return allChannels(s).find(c=>c.id===state.activeChannel)}
function toast(msg){const d=document.createElement("div");d.className="toast";d.textContent=msg;$("#toast-root").append(d);setTimeout(()=>d.remove(),2600)}

/* ---------- 部品 ---------- */
function gradStyle(u){if(!u.grad)return"";return `background-image:linear-gradient(90deg,${u.grad[0]},${u.grad[1]},${u.grad[0]})`}
function nameHTML(u,cls=""){const g=u.grad&&u.grad[0]!==u.grad[1];
 return `<span class="${cls} ${g?"grad-name":""} ${g&&u.gradAnim?"grad-anim":""} ${u.glow?"name-glow":""}" ${g?`style="${gradStyle(u)}"`:""}>${esc(u.name)}</span>${(u.badges||[]).map(b=>`<span class="badge" title="バッジ">${b}</span>`).join("")}`}
function avatarHTML(u,size=40,presence=true){
 const deco=(FRAMES.find(f=>f[0]===u.frame)||[])[2]||"";
 const decoPos=u.frame==="cat"||u.frame==="crown"?"top:-38%;left:50%;transform:translateX(-50%)":"top:-16%;right:-16%";
 return `<span class="avatar-wrap" style="width:${size}px;height:${size}px">
  <span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.48)}px;background:${u.avatar?"transparent":`linear-gradient(135deg,${u.color},${u.grad?u.grad[1]:u.color})`}">
  ${u.avatar?`<img src="${u.avatar}" alt="">`:esc(u.emoji||u.name.slice(0,1))}</span>
  ${u.frame&&u.frame!=="none"?`<span class="frame frame-${u.frame}"></span>`:""}
  ${deco?`<span class="frame-deco" style="${decoPos};font-size:${Math.round(size*.42)}px">${deco}</span>`:""}
  ${presence?`<span class="presence ${u.status}"></span>`:""}</span>`}
function md(text){
 let h=esc(text);
 h=h.replace(/```([\s\S]*?)```/g,'<div class="codeblock">$1</div>')
    .replace(/\|\|([^|]+)\|\|/g,'<span class="spoiler" data-action="spoiler" title="クリックで表示">$1</span>')
    .replace(/`([^`]+)`/g,"<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g,"<em>$1</em>")
    .replace(/~~([^~]+)~~/g,"<s>$1</s>")
    .replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/@([^\s@]+)/g,'<span class="mention">@$1</span>')
    .replace(/:([a-zA-Z0-9_]+):/g,(m,n)=>{const e=(server()?.emojis||[]).find(x=>x.name===n);return e?`<span class="custom-emoji" title=":${n}:">${e.emoji}</span>`:m});
 return h}
const chanIcon=t=>({text:"#",announce:"📣",voice:"🔊",forum:"💬",stage:"🎙️"})[t]||"#";

/* ---------- 左レール ---------- */
function renderRail(){
 const unread=s=>allChannels(s).reduce((a,c)=>a+(c.unread||0),0);
 $("#rail").innerHTML=`
  <div class="rail-item ${state.view!=="server"?"active":""}"><button class="rail-btn rail-home" data-action="go-home" title="ダイレクトメッセージ">💬</button></div>
  <div class="rail-sep"></div>
  ${state.servers.map(s=>`<div class="rail-item ${state.view==="server"&&state.activeServer===s.id?"active":""}">
    <button class="rail-btn" draggable="true" data-action="open-server" data-id="${s.id}" title="${esc(s.name)}（ドラッグで並び替え）"
      style="background:${s.iconImg?`url(${s.iconImg}) center/cover`:`linear-gradient(135deg,${s.grad[0]},${s.grad[1]})`}">${s.iconImg?"":esc(s.icon||s.name.slice(0,1))}</button>
    ${unread(s)?`<span class="rail-badge">${unread(s)}</span>`:""}</div>`).join("")}
  <div class="rail-item"><button class="rail-btn rail-add" data-action="add-server" title="サーバーを追加">＋</button></div>
  <div class="rail-item"><button class="rail-btn rail-add" data-action="discover" title="サーバーを探す" style="font-size:19px">🧭</button></div>`;
}

/* ---------- サイドバー ---------- */
function userPanel(){
 const u=me();
 return `<div class="user-panel">
  <button data-action="my-profile" title="プロフィール">${avatarHTML(u,34)}</button>
  <button class="who" data-action="my-profile"><div class="uname">${nameHTML(u)}</div>
  <div class="ustatus">${esc(u.statusText||{online:"オンライン",idle:"退席中",dnd:"取り込み中",offline:"オフライン"}[u.status])}</div></button>
  <button class="icon-btn ${state.muted?"on":""}" data-action="toggle-mute" title="ミュート">${state.muted?"🔇":"🎤"}</button>
  <button class="icon-btn ${state.deafened?"on":""}" data-action="toggle-deafen" title="スピーカーミュート">${state.deafened?"🔕":"🎧"}</button>
  <button class="icon-btn" data-action="open-settings" title="ユーザー設定">⚙️</button></div>`}
function renderSidebar(){
 const el=$("#sidebar"); el.className="sidebar"+(ui.sidebarOpen?" show":"");
 if(state.view!=="server"){
  const dms=Object.keys(state.dms);
  el.innerHTML=`<div class="dm-search"><input placeholder="会話を検索" data-input="dm-search" value="${esc(ui.dmSearch||"")}"></div>
   <div class="channels"><div class="side-nav">
    <button class="chan ${state.view==="friends"?"active":""}" data-action="go-friends"><span class="hash">👥</span><span class="cname">フレンド</span></button>
    <button class="chan" data-action="discover"><span class="hash">🧭</span><span class="cname">サーバーを探す</span></button>
    <button class="chan ${state.view==="shop"?"active":""}" data-action="go-view" data-id="shop"><span class="hash">🛍️</span><span class="cname">ショップ</span><span class="coin">🪙 ${state.coins}</span></button>
    <button class="chan ${state.view==="quests"?"active":""}" data-action="go-view" data-id="quests"><span class="hash">🏆</span><span class="cname">クエスト</span></button>
    <button class="chan ${state.view==="apps"?"active":""}" data-action="go-view" data-id="apps"><span class="hash">🤖</span><span class="cname">アプリ / Bot</span></button>
   </div>
   <div class="dm-label">ダイレクトメッセージ <button data-action="new-dm" title="新しいDM">＋</button></div>
   ${dms.filter(id=>!ui.dmSearch||state.users[id].name.includes(ui.dmSearch)).map(id=>{const u=state.users[id];
     return `<button class="dm-item ${state.view==="dm"&&state.activeDM===id?"active":""}" data-action="open-dm" data-id="${id}">
      ${avatarHTML(u,32)}<span style="min-width:0"><div class="mname">${nameHTML(u)}</div>
      <div class="mstatus" style="font-size:11px;color:var(--muted)">${esc(u.statusText||"")}</div></span></button>`}).join("")}
   </div>${userPanel()}`;
  return;
 }
 const s=server(); if(!s){el.innerHTML=userPanel();return}
 const bannerStyle=s.bannerImg?`background-image:url(${s.bannerImg})`:`background:${s.banner}`;
 el.innerHTML=`
  <div class="server-banner" style="${bannerStyle}">
    <button class="server-head" data-action="server-menu"><span>${esc(s.name)}</span><span class="chev">⌄</span></button>
  </div>
  <div class="boost-bar" data-action="boost" title="クリックでブースト！">⚡ サーバーブースト Lv.${Math.min(3,Math.floor((s.boost||0)/3)+ (s.boost?1:0))} ・ ${s.boost||0} ブースト
    <div class="boost-track"><div class="boost-fill" style="width:${Math.min(100,(s.boost||0)*9)}%"></div></div></div>
  <div class="channels">
  ${s.categories.map(cat=>`
    <button class="cat-row" data-action="toggle-cat" data-id="${cat.id}"><span>${cat.collapsed?"›":"⌄"}</span><span>${esc(cat.name)}</span>
      <span class="cat-add" data-action="add-channel" data-id="${cat.id}" title="チャンネルを作成">＋</span></button>
    ${cat.collapsed?"":cat.channels.map(c=>`
      <button class="chan ${state.activeChannel===c.id?"active":""} ${c.unread?"unread":""}" data-action="open-channel" data-id="${c.id}">
        <span class="hash">${chanIcon(c.type)}</span><span class="cname">${esc(c.name)}</span>
        ${c.unread?`<span class="cbadge">${c.unread}</span>`:""}
        <span class="cgear" data-action="channel-settings" data-id="${c.id}" title="チャンネル設定">⚙️</span></button>
      ${c.type==="voice"&&state.voice&&state.voice.channelId===c.id?`<div class="voice-users">
        ${["me","kinako","mugi"].map(id=>`<div class="voice-user ${id==="kinako"?"speaking":""}">${avatarHTML(state.users[id],20,false)} ${nameHTML(state.users[id])} ${id==="me"&&state.muted?"🔇":""}</div>`).join("")}
      </div>`:""}`).join("")}`).join("")}
  </div>${userPanel()}`;
}

/* ---------- メイン ---------- */
function currentMessages(){
 if(state.view==="dm")return state.dms[state.activeDM]||[];
 return state.messages[state.activeChannel]||[]}
function msgHTML(m,prev,list){
 const u=state.users[m.author]||{name:"不明",emoji:"?",color:"#555",status:"offline"};
 const grouped=prev&&prev.author===m.author&&m.time-prev.time<5*6e4&&!m.replyTo;
 const reply=m.replyTo?list.find(x=>x.id===m.replyTo):null;
 const ru=reply?state.users[reply.author]:null;
 const reactions=Object.entries(m.reactions||{}).filter(([,v])=>v.length);
 return `<div class="msg ${grouped?"grouped":""} ${m.effect?"msg-effect-"+m.effect:""}" data-msg="${m.id}">
  ${grouped?`<div class="gutter-time">${fmtHM(m.time)}</div>`
         :`<div class="avatar-col"><button data-action="profile" data-id="${u.id}">${avatarHTML(u,40)}</button></div>`}
  <div class="msg-body">
   ${reply?`<div class="reply-ref">${ru?nameHTML(ru):""} <span>${esc(reply.text.slice(0,80))}</span></div>`:""}
   ${grouped?"":`<div class="msg-meta"><span class="msg-author" data-action="profile" data-id="${u.id}">${nameHTML(u)}</span>
     ${u.bot?'<span class="bot-tag">BOT</span>':""}${m.pinned?'<span title="ピン留め">📌</span>':""}
     <span class="msg-time">${fmtTime(m.time)}</span></div>`}
   ${ui.editing===m.id
     ?`<textarea id="edit-box" rows="2" style="width:100%;background:var(--input);border:0;border-radius:6px;padding:8px;outline:none">${esc(m.text)}</textarea>
       <div style="font-size:12px;color:var(--muted);margin-top:4px">Enterで保存 ・ Escでキャンセル</div>`
     :`${m.sticker?`<div class="sticker">${m.sticker}</div>`:`<div class="msg-text">${md(m.text)}${m.edited?' <span class="edited">(編集済み)</span>':""}</div>`}
       ${m.image?`<img class="msg-img" src="${m.image}" alt="添付画像" data-action="zoom-img">`:""}
       ${m.poll?pollHTML(m):""}`}
   ${(m.thread&&m.thread.length)?`<button class="tag" data-action="open-thread" data-id="${m.id}" style="margin-top:6px;cursor:pointer">🧵 ${m.thread.length}件の返信</button>`:""}
   ${reactions.length?`<div class="reactions">${reactions.map(([e,who])=>
     `<button class="reaction ${who.includes("me")?"mine":""}" data-action="react" data-id="${m.id}" data-emoji="${e}" title="${who.map(id=>state.users[id]?.name).join(", ")}">${e}<span class="cnt">${who.length}</span></button>`).join("")}</div>`:""}
  </div>
  <div class="msg-actions">
    <button data-action="react-picker" data-id="${m.id}" title="リアクション">😀</button>
    <button data-action="reply" data-id="${m.id}" title="返信">↩️</button>
    <button data-action="pin" data-id="${m.id}" title="ピン留め">📌</button>
    <button data-action="open-thread" data-id="${m.id}" title="スレッド">🧵</button>
    <button data-action="forward" data-id="${m.id}" title="転送">↗️</button>
    <button data-action="speak" data-id="${m.id}" title="読み上げ">🔊</button>
    ${m.author==="me"?`<button data-action="edit-msg" data-id="${m.id}" title="編集">✏️</button>
    <button data-action="delete-msg" data-id="${m.id}" title="削除">🗑️</button>`:""}
  </div></div>`}
function pollHTML(m){const total=m.poll.options.reduce((a,o)=>a+o.votes.length,0);
 return `<div class="poll-card"><div class="poll-q">📊 ${esc(m.poll.q)}</div>
 ${m.poll.options.map((o,i)=>{const pct=total?Math.round(o.votes.length/total*100):0;
  return `<button class="poll-opt" data-action="poll-vote" data-id="${m.id}" data-idx="${i}">
   <span class="fill" style="transform:scaleX(${pct/100})"></span>
   <span>${o.votes.includes("me")?"✅":"⬜"} ${esc(o.label)}</span><span class="pct">${pct}%</span></button>`}).join("")}
 <div style="font-size:12px;color:var(--muted)">${total}票 ・ クリックで投票／変更</div></div>`}
function composerHTML(placeholder){
 const reply=ui.replyTo?currentMessages().find(m=>m.id===ui.replyTo):null;
 return `<div class="composer-wrap">
  ${reply?`<div class="reply-bar"><span>${nameHTML(state.users[reply.author])} に返信中</span>
    <button data-action="cancel-reply">✕</button></div>`:""}
  <div class="composer ${reply?"has-reply":""}">
    <button class="comp-btn" data-action="attach" title="画像を添付">＋</button><input type="file" id="attach-file" accept="image/*" hidden>
    <textarea id="composer" rows="1" placeholder="${esc(placeholder)}"></textarea>
    <button class="comp-btn" data-action="effect" title="メッセージエフェクト">${ui.effect==="glow"?"✨":ui.effect==="shake"?"💥":ui.effect==="confetti"?"🎉":"🪄"}</button>
    <button class="comp-btn" data-action="gif" title="スタンプ">🎞️</button>
    <button class="comp-btn" data-action="emoji" title="絵文字">😀</button>
    <button class="comp-btn send" data-action="send" title="送信">➤</button>
  </div>
  <div class="slash-hint">Enterで送信 ・ Shift+Enterで改行 ・ /help でコマンド</div></div>`}
function renderMain(){
 const el=$("#main");
 const bg=state.settings.bgImage?`background-image:url(${state.settings.bgImage})`
        :state.settings.bg?`background:${state.settings.bg}`:"";
 const bgDiv=bg?`<div class="main-bg" style="${bg};--bg-dim:${state.settings.bgDim}"></div>`:"";
 if(["shop","quests","apps"].includes(state.view)){renderSpecial(el,bgDiv);return}
 if(state.view==="friends"){
  el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
    <span class="hash">👥</span><h1>フレンド</h1></div>
   <div class="friends"><h2 style="margin-bottom:6px">フレンド一覧</h2>
   <p style="color:var(--muted);font-size:13px;margin-bottom:14px">クリックでプロフィール、💬でDMを開けます。</p>
   ${Object.values(state.users).filter(u=>u.id!=="me").map(u=>`
    <div class="friend-row"><button data-action="profile" data-id="${u.id}">${avatarHTML(u,40)}</button>
     <div><div class="fname">${nameHTML(u)} ${u.bot?'<span class="bot-tag">BOT</span>':""}</div>
     <div class="fsub">${esc(u.username)} ・ ${esc(u.statusText||u.status)}</div></div>
     <div class="friend-actions"><button class="circle-btn" data-action="open-dm" data-id="${u.id}" title="DM">💬</button></div>
    </div>`).join("")}</div>`;
  return;
 }
 if(state.view==="dm"){
  const u=state.users[state.activeDM], list=currentMessages();
  el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
    ${avatarHTML(u,26)}<h1>${nameHTML(u)}</h1><span class="topic">${esc(u.statusText||"")}</span>
    <div class="head-actions"><button class="icon-btn" data-action="dm-call" title="音声通話">📞</button>
    <button class="icon-btn" data-action="profile" data-id="${u.id}" title="プロフィール">👤</button></div></div>
   <div class="messages" id="messages">
    <div class="chan-hero"><div style="margin-bottom:10px">${avatarHTML(u,68)}</div>
     <h2>${nameHTML(u)}</h2><p>これは ${esc(u.name)} とのダイレクトメッセージの始まりです。</p></div>
    ${list.map((m,i)=>msgHTML(m,list[i-1],list)).join("")}
   </div>
   <div class="typing">${ui.typing?`<span class="dots"><i></i><i></i><i></i></span> <b>${esc(state.users[ui.typing].name)}</b> が入力中…`:""}</div>
   ${composerHTML("@"+u.name+" へメッセージを送信")}`;
  scrollBottom(); return;
 }
 const s=server(), c=channel();
 if(!s||!c){el.innerHTML=bgDiv+`<div class="empty">チャンネルを選んでください</div>`;return}
 if(c.type==="voice"){
  const joined=state.voice&&state.voice.channelId===c.id;
  el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
    <span class="hash">🔊</span><h1>${esc(c.name)}</h1><span class="topic">${esc(s.name)}</span></div>
   <div class="voice-stage"><div class="voice-grid">
    ${(joined?["me","kinako","mugi"]:["kinako","mugi"]).map(id=>{const u=state.users[id];return `
     <div class="voice-tile ${id==="kinako"?"speaking":""}">${avatarHTML(u,84,false)}
      <span class="vname">${esc(u.name)} ${id==="me"&&state.muted?"🔇":""}</span></div>`}).join("")}
   </div>
   <div class="soundboard">${[["🎺 ファンファーレ",660],["🥁 ドラム",180],["😂 笑い声",440],["👏 拍手",520],["🔔 チャイム",880],["💥 ドーン",90]]
      .map(([l,f])=>`<button data-action="soundboard" data-id="${f}">${l}</button>`).join("")}</div>
   <div class="voice-controls">
    ${joined?`<button class="vc-btn ${state.muted?"off":""}" data-action="toggle-mute" title="ミュート">${state.muted?"🔇":"🎤"}</button>
     <button class="vc-btn" data-action="voice-video" title="カメラ">📹</button>
     <button class="vc-btn" data-action="voice-share" title="画面共有">🖥️</button>
     <button class="vc-btn leave" data-action="voice-leave" title="退出">📞</button>`
    :`<button class="btn green" data-action="voice-join" style="padding:13px 30px;font-size:16px">🔊 通話に参加</button>`}
   </div></div>`;
  return;
 }
 if(c.type==="forum"){renderForum(el,bgDiv,s,c);return}
 let list=currentMessages();
 const shown=ui.search?list.filter(m=>m.text.toLowerCase().includes(ui.search.toLowerCase())):list;
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
   <span class="hash">${chanIcon(c.type)}</span><h1>${esc(c.name)}</h1>
   ${c.topic?`<span class="topic">${esc(c.topic)}</span>`:""}
   <div class="head-actions">
    <button class="icon-btn" data-action="events" title="イベント">📅</button>
    <button class="icon-btn" data-action="inbox" title="受信トレイ（メンション）">📥</button>
    <button class="icon-btn" data-action="pins" title="ピン留め">📌</button>
    <button class="icon-btn" data-action="toggle-members" title="メンバーリスト">👥</button>
    <input class="head-search" placeholder="検索" data-input="search" value="${esc(ui.search)}">
   </div></div>
  ${ui.search?`<div class="search-banner">「${esc(ui.search)}」の検索結果：${shown.length}件
    <button class="btn ghost" data-action="clear-search" style="margin-left:auto;padding:2px 8px">クリア</button></div>`:""}
  <div class="messages" id="messages">
   <div class="chan-hero"><div class="big-hash">${chanIcon(c.type)}</div>
    <h2>${esc(c.name)} へようこそ！</h2><p>${esc(c.topic||"このチャンネルの始まりです。")}</p></div>
   ${shown.length?shown.map((m,i)=>msgHTML(m,shown[i-1],list)).join("")
                 :`<div class="empty">まだメッセージはありません。最初の一言をどうぞ。</div>`}
  </div>
  <div class="typing">${ui.typing?`<span class="dots"><i></i><i></i><i></i></span> <b>${esc(state.users[ui.typing].name)}</b> が入力中…`:""}</div>
  ${composerHTML("#"+c.name+" へメッセージを送信")}`;
 scrollBottom();
}
function scrollBottom(){const m=$("#messages");if(m)m.scrollTop=m.scrollHeight}
function renderMembers(){
 const el=$("#members");
 if(ui.thread){el.className="thread-panel";el.innerHTML=threadHTML();return}
 if(state.view!=="server"||!ui.showMembers){el.className="members hidden";el.innerHTML="";return}
 el.className="members"+(ui.membersOpen?" show":"");
 const s=server(); if(!s)return;
 const ids=Object.keys(s.memberRoles||{});
 const grouped=new Map();
 ids.forEach(id=>{const r=(s.roles||[]).find(r=>(s.memberRoles[id]||[]).includes(r.id));
   const key=r?r.name:"オンライン"; if(!grouped.has(key))grouped.set(key,[]); grouped.get(key).push(id)});
 el.innerHTML=[...grouped.entries()].map(([role,members])=>`
  <div class="role-head">${esc(role)} — ${members.length}</div>
  ${members.map(id=>{const u=state.users[id];if(!u)return"";return `
   <button class="member ${u.status==="offline"?"offline":""} ${u.nameplate?"nameplate":""}" ${u.nameplate?`style="background:${u.nameplate}"`:""} data-action="profile" data-id="${id}">
    ${avatarHTML(u,32)}<span style="min-width:0"><div class="mname">${nameHTML(u)} ${s.owner===id?'<span class="crown" title="サーバーオーナー">👑</span>':""} ${u.bot?'<span class="bot-tag">BOT</span>':""}</div>
    ${u.statusText?`<div class="mstatus">${esc(u.statusText)}</div>`:""}</span></button>`}).join("")}`).join("");
}
function render(){
 document.body.className="theme-"+state.settings.theme+(state.settings.compact?" compact":"");
 document.documentElement.style.setProperty("--accent",state.settings.accent);
 document.body.style.fontSize=(15*(state.settings.fontScale||100)/100)+"px";
 renderRail();renderSidebar();renderMain();renderMembers();
}

/* ---------- v2 views ---------- */
const SHOP=[
 {id:"frame-rainbow",kind:"frame",value:"rainbow",name:"レインボーフレーム",desc:"回る虹色のアイコンフレーム",price:500,icon:"🌈",bg:"linear-gradient(135deg,#ff3d77,#00c6ff)"},
 {id:"frame-gold",kind:"frame",value:"gold",name:"ゴールドフレーム",desc:"高級感のある金縁",price:800,icon:"👑",bg:"linear-gradient(135deg,#f6d365,#b8860b)"},
 {id:"effect-sparkle",kind:"effect",value:"sparkle",name:"キラキラエフェクト",desc:"プロフィールに星が舞う",price:600,icon:"✨",bg:"linear-gradient(135deg,#302b63,#ff3d77)"},
 {id:"plate-galaxy",kind:"nameplate",value:"linear-gradient(90deg,rgba(123,92,255,.45),rgba(0,229,255,.25))",name:"ギャラクシーネームプレート",desc:"メンバー一覧の名前背景",price:450,icon:"🌌",bg:"linear-gradient(135deg,#1a1033,#7b5cff)"},
 {id:"plate-sakura",kind:"nameplate",value:"linear-gradient(90deg,rgba(255,158,203,.5),rgba(255,94,156,.2))",name:"サクラネームプレート",desc:"桜色の名前背景",price:350,icon:"🌸",bg:"linear-gradient(135deg,#7a1f4d,#ff9ecb)"},
 {id:"bg-galaxy",kind:"bg",value:"radial-gradient(circle at 20% 20%,#7b5cff 0,transparent 40%),linear-gradient(160deg,#070714,#1a1033)",name:"ギャラクシー背景",desc:"チャット背景テーマ",price:400,icon:"🪐",bg:"linear-gradient(160deg,#070714,#302b63)"},
];
function questList(){return [
 {id:"daily",name:"デイリーログイン",desc:"Hibikiを開く",reward:100,goal:1,prog:1},
 {id:"msg10",name:"おしゃべり",desc:"メッセージを10件送る",reward:200,goal:10,prog:Math.min(10,Object.values(state.messages).flat().filter(m=>m.author==="me").length)},
 {id:"server",name:"サーバー経営者",desc:"サーバーを3つ持つ",reward:300,goal:3,prog:Math.min(3,state.servers.length)},
 {id:"boost",name:"ブースター",desc:"サーバーをブーストする",reward:150,goal:1,prog:state.servers.some(x=>(x.boost||0)>7)?1:0},
]}
const BOTS=[
 {id:"bot_music",name:"Music Bot",emoji:"🎵",desc:"ボイスで音楽再生・キュー管理",color:"#ec4899"},
 {id:"bot_mod",name:"Mod Bot",emoji:"🛡️",desc:"自動モデレーション・警告・ログ",color:"#23a55a"},
 {id:"bot_level",name:"Level Bot",emoji:"📈",desc:"XP・レベル・ランキング",color:"#f0b232"},
 {id:"bot_weather",name:"防災 Bot",emoji:"🛰️",desc:"地震・津波・天気を通知（NEiN連携想定）",color:"#00a8fc"},
];
function renderSpecial(el,bgDiv){
 const head=(icon,title)=>`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
  <span class="hash">${icon}</span><h1>${title}</h1>
  <div class="head-actions"><span class="coin">🪙 ${state.coins}</span></div></div>`;
 if(state.view==="shop"){
  el.innerHTML=bgDiv+head("🛍️","ショップ")+`<div class="shop-grid">
   ${SHOP.map(item=>{const owned=state.inventory.includes(item.id);return `
    <div class="shop-card"><div class="shop-preview" style="background:${item.bg}">${item.icon}</div>
     <div class="shop-body"><h3>${item.name}</h3><p>${item.desc}</p>
      <button class="btn ${owned?"gray":""}" data-action="shop-buy" data-id="${item.id}" style="width:100%">
       ${owned?"装備する":"🪙 "+item.price+" で購入"}</button></div></div>`}).join("")}
  </div>`;return}
 if(state.view==="quests"){
  el.innerHTML=bgDiv+head("🏆","クエスト")+`<div class="friends">
   <p style="color:var(--muted);margin-bottom:16px">クエストを達成してコインを集め、ショップでフレームやエフェクトと交換しよう。</p>
   ${questList().map(q=>{const claimed=state.quests[q.id];const done=q.prog>=q.goal;return `
    <div class="quest-row"><span style="font-size:34px">${done?"🏆":"🎯"}</span>
     <div style="flex:1"><b>${q.name}</b><div style="color:var(--muted);font-size:13px">${q.desc}（${q.prog}/${q.goal}）</div>
      <div class="progress"><i style="width:${q.prog/q.goal*100}%"></i></div></div>
     <button class="btn ${claimed?"gray":done?"green":"gray"}" data-action="quest-claim" data-id="${q.id}" ${claimed||!done?"disabled style='opacity:.55;width:auto'":""}>
      ${claimed?"受取済み":"🪙 "+q.reward+" 受取る"}</button></div>`}).join("")}
  </div>`;return}
 el.innerHTML=bgDiv+head("🤖","アプリ / Bot")+`<div class="friends">
  <p style="color:var(--muted);margin-bottom:16px">Botを現在のサーバー「${esc(server()?.name||"")}」に追加できます。</p>
  ${BOTS.map(b=>{const installed=server()&&b.id in (server().memberRoles||{});return `
   <div class="quest-row"><span class="avatar" style="width:52px;height:52px;font-size:26px;background:${b.color}">${b.emoji}</span>
    <div style="flex:1"><b>${b.name}</b> <span class="bot-tag">BOT</span>
     <div style="color:var(--muted);font-size:13px">${b.desc}</div></div>
    <button class="btn ${installed?"gray":""}" data-action="install-bot" data-id="${b.id}">${installed?"追加済み":"サーバーに追加"}</button></div>`}).join("")}
 </div>`;
}
function renderForum(el,bgDiv,s,c){
 const posts=state.messages[c.id]||[];
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">☰</button>
  <span class="hash">💬</span><h1>${esc(c.name)}</h1><span class="topic">${esc(c.topic||"フォーラム")}</span>
  <div class="head-actions"><button class="btn" data-action="forum-new">＋ 新規投稿</button></div></div>
 <div class="forum-grid">
  ${posts.length?posts.map(m=>{const u=state.users[m.author];return `
   <button class="forum-card" data-action="open-thread" data-id="${m.id}">
    <span class="tag">💬 ${(m.thread||[]).length} コメント</span>${m.pinned?'<span class="tag">📌</span>':""}
    <h3>${esc(m.title||m.text.slice(0,40))}</h3><p>${esc(m.text)}</p>
    <div style="margin-top:12px;display:flex;gap:8px;align-items:center">${avatarHTML(u,24)} ${nameHTML(u)}
     <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span></div></button>`}).join("")
  :`<div class="empty">まだ投稿がありません。最初のトピックを作ろう。</div>`}
 </div>`;
}
function threadHTML(){
 const list=currentMessages();const m=list.find(x=>x.id===ui.thread);
 if(!m)return `<div class="thread-head">🧵 スレッド<button class="icon-btn" data-action="close-thread" style="margin-left:auto">✕</button></div>
  <div class="empty">元のメッセージが見つかりません</div>`;
 const u=state.users[m.author];
 return `<div class="thread-head">🧵 ${esc(m.title||"スレッド")}
  <button class="icon-btn" data-action="close-thread" style="margin-left:auto">✕</button></div>
 <div class="thread-body">
  <div style="display:flex;gap:10px;margin-bottom:12px">${avatarHTML(u,36)}
   <div><div>${nameHTML(u)} <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span></div>
   ${m.title?`<div style="font-weight:700;margin:4px 0">${esc(m.title)}</div>`:""}
   <div class="msg-text">${md(m.text)}</div></div></div>
  <div class="date-div">${(m.thread||[]).length}件の返信</div>
  ${(m.thread||[]).map(r=>{const ru=state.users[r.author];return `
   <div style="display:flex;gap:10px;padding:6px 0">${avatarHTML(ru,32)}
    <div><div>${nameHTML(ru)} <span style="color:var(--faint);font-size:11px">${fmtHM(r.time)}</span></div>
    <div class="msg-text">${md(r.text)}</div></div></div>`}).join("")}
 </div>
 <div class="composer-wrap" style="padding:10px">
  <div class="composer"><textarea id="thread-input" rows="1" placeholder="スレッドに返信"></textarea>
  <button class="comp-btn send" data-action="thread-send">➤</button></div></div>`;
}
function audit(s,text){s.audit=s.audit||[];s.audit.unshift({time:now(),actor:"me",text});s.audit=s.audit.slice(0,80)}
/* ---------- モーダル / ポップオーバー ---------- */
function openModal(html,wide=false){
 $("#modal-root").innerHTML=`<div class="overlay" data-action="overlay"><div class="modal ${wide?"wide":""}" role="dialog">${html}</div></div>`}
function closeModal(){$("#modal-root").innerHTML=""}
function closePopover(){$("#popover-root").innerHTML=""}
function modalShell(title,body,foot=""){
 return `<div class="modal-head"><h2>${title}</h2><button class="x" data-action="close-modal">✕</button></div>
 <div class="modal-body">${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:""}`}
function popoverAt(x,y,html,cls=""){
 const r=$("#popover-root");
 r.innerHTML=`<div class="popover ${cls}" style="left:${Math.min(x,innerWidth-360)}px;top:${Math.min(y,innerHeight-420)}px">${html}</div>`}
function profileCard(u){
 const s=server();
 const roles=s?(s.roles||[]).filter(r=>(s.memberRoles[u.id]||[]).includes(r.id)):[];
 return `<div class="profile-preview" style="margin:0;box-shadow:none;border-radius:0">
  <div class="pp-banner" style="background:${u.bannerImg?`url(${u.bannerImg}) center/cover`:u.banner}">
   ${u.effect?`<span class="profile-effect">${["✨","⭐","💖","🌸","⚡"].map((e,i)=>`<i style="left:${8+i*18}%;top:${18+(i%3)*24}%;animation-delay:${i*.35}s">${e}</i>`).join("")}</span>`:""}</div>
  <div class="pp-body"><div class="pp-avatar">${avatarHTML(u,80)}</div>
   <div class="pp-name">${nameHTML(u)}</div><div class="pp-user">${esc(u.username)} ${u.bot?'・ <span class="bot-tag">BOT</span>':""}</div>
   ${u.statusText?`<div style="margin-top:6px;font-size:13px">${esc(u.statusText)}</div>`:""}
   ${u.bio?`<div class="pp-bio">${esc(u.bio)}</div>`:""}
   ${u.activity?`<div class="activity-box">🎮 <b>${esc(u.activity)}</b><br><span style="color:var(--muted)">プレイ中</span></div>`:""}
   ${roles.length?`<div>${roles.map(r=>`<span class="role-chip"><i style="background:linear-gradient(90deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color})"></i>${esc(r.name)}</span>`).join("")}</div>`:""}
   ${u.id!=="me"?`<button class="btn" data-action="open-dm" data-id="${u.id}" style="width:100%;margin-top:14px">💬 メッセージを送る</button>`:""}
  </div></div>`}

const DISCOVER=[
 {name:"音ゲー道場",icon:"🥁",grad:["#f23f43","#f0b232"],desc:"太鼓・AXIØN・創作段位。玄人殺し歓迎",members:"12,408",invite:"taiko-dojo"},
 {name:"アナログホラー制作所",icon:"📼",grad:["#111","#7a0019"],desc:"ピクトグラムと架空放送。ガチ怖専門",members:"3,902",invite:"analog-horror"},
 {name:"防災テック部",icon:"🛰️",grad:["#00a8fc","#23a55a"],desc:"NEiN・地震速報・気象データ",members:"8,771",invite:"bousai-tech"},
 {name:"架空放送局 JEAS",icon:"🔴",grad:["#c40000","#ff7a18"],desc:"赤い帯の世界を一緒に作る",members:"1,204",invite:"jeas"},
];
function addServerModal(tab="create"){
 openModal(modalShell("サーバーを追加",`
  <div class="tabs"><button class="tab ${tab==="create"?"sel":""}" data-action="add-server-tab" data-id="create">新規作成</button>
  <button class="tab ${tab==="join"?"sel":""}" data-action="add-server-tab" data-id="join">招待コードで参加</button></div>
  ${tab==="create"?`
   <div class="field"><label>サーバー名</label><input type="text" id="ns-name" placeholder="例：夜更かし部" maxlength="40"></div>
   <div class="row2"><div class="field"><label>アイコン絵文字</label><input type="text" id="ns-icon" value="🌟" maxlength="4"></div>
   <div class="field"><label>テーマカラー</label><div style="display:flex;gap:8px;align-items:center">
     <input type="color" id="ns-c1" value="#5865f2"><input type="color" id="ns-c2" value="#ec4899"><span style="color:var(--muted);font-size:12px">グラデーション</span></div></div></div>
   <p style="color:var(--muted);font-size:13px">作成すると「雑談」チャンネルとボイスチャンネルが自動で用意されます。サーバーは何個でも経営できます。</p>`
  :`<div class="field"><label>招待コード</label><input type="text" id="join-code" placeholder="例：taiko-dojo">
    <div class="hint">試せるコード：taiko-dojo / analog-horror / bousai-tech / jeas</div></div>`}`,
  tab==="create"?`<button class="btn ghost" data-action="close-modal">キャンセル</button><button class="btn" data-action="create-server">作成</button>`
               :`<button class="btn ghost" data-action="close-modal">キャンセル</button><button class="btn" data-action="join-server">参加</button>`));
 const f=$("#ns-name")||$("#join-code"); if(f)f.focus();
}
function discoverModal(){
 openModal(modalShell("サーバーを探す",DISCOVER.map((d,i)=>`
  <div class="friend-row" style="border:0;background:var(--side);border-radius:10px;margin-bottom:10px">
   <span class="avatar" style="width:52px;height:52px;font-size:26px;background:linear-gradient(135deg,${d.grad[0]},${d.grad[1]})">${d.icon}</span>
   <div style="flex:1;min-width:0"><div class="fname">${esc(d.name)}</div>
   <div class="fsub">${esc(d.desc)}<br>👥 ${d.members} メンバー</div></div>
   <button class="btn ${state.joinedDiscover.includes(d.invite)?"gray":"green"}" data-action="join-discover" data-id="${i}">
    ${state.joinedDiscover.includes(d.invite)?"参加済み":"参加"}</button></div>`).join("")));
}
function createServerFrom(name,icon,c1,c2,invite){
 const mkCh=(n,t="text",topic="")=>({id:uid(),name:n,type:t,topic,unread:0});
 const s={id:uid(),name,icon:icon||"🌟",grad:[c1,c2],banner:`linear-gradient(135deg,${c1},${c2})`,bannerImg:"",
  invite:invite||uid(),owner:"me",boost:0,
  roles:[{id:"r1",name:"管理者",color:c1,grad:[c1,c2]}],
  memberRoles:{me:["r1"],kinako:[],hibiki_bot:[]},
  categories:[{id:uid(),name:"テキストチャンネル",channels:[mkCh("雑談","text","ようこそ！"),mkCh("お知らせ","announce")]},
              {id:uid(),name:"ボイスチャンネル",channels:[mkCh("ロビー","voice")]}]};
 state.servers.push(s);
 state.messages[s.categories[0].channels[0].id]=[
  {id:uid(),author:"hibiki_bot",text:`**${name}** へようこそ！サーバー名をクリックすると招待・設定・チャンネル作成ができます。`,time:now(),reactions:{},pinned:true}];
 return s;
}
function serverSettingsModalOld(){
 const s=server(); if(!s)return;
 openModal(modalShell("サーバー設定",`
  <div class="field"><label>サーバー名</label><input type="text" id="ss-name" value="${esc(s.name)}" maxlength="40"></div>
  <div class="row2"><div class="field"><label>アイコン絵文字</label><input type="text" id="ss-icon" value="${esc(s.icon)}" maxlength="4"></div>
  <div class="field"><label>アイコン画像</label><input type="file" id="ss-icon-img" accept="image/*"></div></div>
  <div class="field"><label>バナー背景（グラデーション）</label><div class="preset-grid">
   ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="ss-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
  </div><div class="hint" style="margin-top:8px">画像も使えます：<input type="file" id="ss-banner-img" accept="image/*"></div></div>
  <div class="field"><label>招待コード</label><input type="text" value="${esc(s.invite)}" readonly>
   <div class="hint">このコードを渡すと参加できます（デモでは同一ブラウザ内）</div></div>
  <div class="field"><label>ロール</label>
   <div>${(s.roles||[]).map(r=>`<span class="role-chip"><i style="background:linear-gradient(90deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color})"></i>${esc(r.name)}
     <button data-action="delete-role" data-id="${r.id}" title="削除" style="color:var(--muted)">✕</button></span>`).join("")}</div>
   <div style="display:flex;gap:8px;margin-top:10px;align-items:center">
     <input type="text" id="role-name" placeholder="新しいロール名" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:9px;outline:none">
     <input type="color" id="role-c1" value="#00c6ff"><input type="color" id="role-c2" value="#a855f7">
     <button class="btn gray" data-action="create-role">追加</button></div></div>`,
  `<button class="btn red" data-action="delete-server" style="margin-right:auto">サーバーを削除</button>
   <button class="btn ghost" data-action="close-modal">キャンセル</button>
   <button class="btn" data-action="save-server-settings">保存</button>`));
}

function serverSettingsModal(tab){
 const s=server(); if(!s)return; ui.ssTab=tab||ui.ssTab||"overview"; const t=ui.ssTab;
 const nav=[["overview","概要"],["roles","ロール"],["emoji","絵文字"],["members","メンバー"],
  ["invites","招待"],["webhooks","Webhook"],["automod","AutoMod"],["audit","監査ログ"],["insights","インサイト"]];
 let body="";
 if(t==="overview"){
  body=`<h3>サーバー概要</h3>
  <div class="field"><label>サーバー名</label><input type="text" id="ss-name" value="${esc(s.name)}" maxlength="40"></div>
  <div class="row2"><div class="field"><label>アイコン絵文字</label><input type="text" id="ss-icon" value="${esc(s.icon)}" maxlength="4"></div>
  <div class="field"><label>アイコン画像</label><input type="file" id="ss-icon-img" accept="image/*"></div></div>
  <div class="field"><label>バナー背景</label><div class="preset-grid">
   ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="ss-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
  </div><div class="hint" style="margin-top:8px">画像：<input type="file" id="ss-banner-img" accept="image/*"></div></div>
  <button class="btn" data-action="save-server-settings">保存</button>
  <button class="btn gray" data-action="export-template" style="margin-left:8px">テンプレートを書き出す</button>
  <div style="margin-top:22px"><button class="btn red" data-action="delete-server">サーバーを削除</button></div>`;
 }else if(t==="roles"){
  body=`<h3>ロール</h3>
  ${(s.roles||[]).map(r=>`<div class="quest-row" style="padding:12px">
    <span class="avatar" style="width:34px;height:34px;background:linear-gradient(135deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color})">🎭</span>
    <div style="flex:1"><b>${esc(r.name)}</b><div style="color:var(--muted);font-size:12px">
     ${Object.values(s.memberRoles).filter(v=>v.includes(r.id)).length} 人</div></div>
    <button class="btn gray" data-action="delete-role" data-id="${r.id}">削除</button></div>`).join("")}
  <div style="display:flex;gap:8px;align-items:center;margin-top:14px">
   <input type="text" id="role-name" placeholder="新しいロール名" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
   <input type="color" id="role-c1" value="#00c6ff"><input type="color" id="role-c2" value="#a855f7">
   <button class="btn" data-action="create-role">追加</button></div>
  <p style="color:var(--muted);font-size:13px;margin-top:12px">ロール名はグラデーションカラーで表示されます。メンバーへの付与は「メンバー」タブから。</p>`;
 }else if(t==="emoji"){
  body=`<h3>カスタム絵文字</h3>
  <div class="preset-grid">${(s.emojis||[]).map(e=>`<span class="preset" style="background:#4e5058" title=":${e.name}:">${e.emoji} :${e.name}:</span>`).join("")}</div>
  <div style="display:flex;gap:8px;margin-top:16px">
   <input type="text" id="emoji-name" placeholder="名前 (英数字)" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
   <input type="text" id="emoji-char" placeholder="絵文字" maxlength="4" style="width:90px;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
   <button class="btn" data-action="add-emoji">追加</button></div>
  <p style="color:var(--muted);font-size:13px;margin-top:10px">メッセージで <code>:名前:</code> と打つと変換されます。絵文字ピッカーにも出ます。</p>`;
 }else if(t==="members"){
  body=`<h3>メンバー管理</h3>
  ${Object.keys(s.memberRoles).map(id=>{const u=state.users[id];if(!u)return"";return `
   <div class="quest-row" style="padding:10px 12px">${avatarHTML(u,36)}
    <div style="flex:1;min-width:0"><div>${nameHTML(u)}</div>
     <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">
     ${(s.roles||[]).map(r=>`<button class="tag" data-action="toggle-member-role" data-id="${id}" data-role="${r.id}"
       style="cursor:pointer;${(s.memberRoles[id]||[]).includes(r.id)?"background:var(--accent);color:#fff":""}">${esc(r.name)}</button>`).join("")}
     </div></div>
    ${id!=="me"?`<button class="btn gray" data-action="timeout-member" data-id="${id}">タイムアウト</button>
    <button class="btn red" data-action="kick-member" data-id="${id}">キック</button>`:""}
   </div>`}).join("")}`;
 }else if(t==="invites"){
  body=`<h3>招待リンク</h3>
  ${(s.invites||[]).map((inv,i)=>`<div class="quest-row" style="padding:12px">
    <div style="flex:1"><b>hibiki.gg/${esc(inv.code)}</b>
    <div style="color:var(--muted);font-size:12px">使用回数 ${inv.uses}${inv.max?" / "+inv.max:"（無制限）"}</div></div>
    <button class="btn gray" data-action="copy-invite" data-id="${esc(inv.code)}">コピー</button>
    <button class="btn red" data-action="revoke-invite" data-id="${i}">失効</button></div>`).join("")}
  <button class="btn" data-action="create-invite">＋ 招待リンクを作成</button>`;
 }else if(t==="webhooks"){
  body=`<h3>Webhook</h3>
  ${(s.webhooks||[]).map((w,i)=>`<div class="quest-row" style="padding:12px">
    <div style="flex:1"><b>${esc(w.name)}</b><div style="color:var(--muted);font-size:12px;word-break:break-all">
     https://hibiki.example/api/webhooks/${w.id}</div></div>
    <button class="btn gray" data-action="test-webhook" data-id="${i}">テスト送信</button></div>`).join("")||'<p style="color:var(--muted)">まだありません</p>'}
  <div style="display:flex;gap:8px;margin-top:14px">
   <input type="text" id="webhook-name" placeholder="Webhook名" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
   <button class="btn" data-action="create-webhook">作成</button></div>`;
 }else if(t==="automod"){
  body=`<h3>AutoMod</h3>
  <p style="color:var(--muted);font-size:13px;margin-bottom:12px">禁止ワードを含むメッセージを自動でブロックします。</p>
  <div class="preset-grid">${(s.automod||[]).map((w,i)=>`<span class="preset" style="background:#4e5058">${esc(w)}
    <button data-action="automod-remove" data-id="${i}" style="color:#fff;margin-left:6px">✕</button></span>`).join("")||'<span style="color:var(--muted)">未設定</span>'}</div>
  <div style="display:flex;gap:8px;margin-top:14px">
   <input type="text" id="automod-word" placeholder="禁止ワード" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
   <button class="btn" data-action="automod-add">追加</button></div>`;
 }else if(t==="audit"){
  body=`<h3>監査ログ</h3>${(s.audit||[]).map(a=>`
   <div class="audit-row"><b>${esc(state.users[a.actor]?.name||a.actor)}</b> ${esc(a.text)}
    <span style="float:right">${fmtTime(a.time)}</span></div>`).join("")||'<div class="empty">ログなし</div>'}`;
 }else{
  const counts=[3,5,4,8,6,11,9];
  body=`<h3>サーバーインサイト</h3>
  <div class="row2" style="margin-bottom:14px">
   <div class="quest-row" style="margin:0"><div><div style="font-size:26px;font-weight:800">${Object.keys(s.memberRoles).length}</div>
    <div style="color:var(--muted);font-size:12px">メンバー</div></div></div>
   <div class="quest-row" style="margin:0"><div><div style="font-size:26px;font-weight:800">${allChannels(s).length}</div>
    <div style="color:var(--muted);font-size:12px">チャンネル</div></div></div></div>
  <div class="insight-bars">${counts.map(n=>`<i style="height:${n*10}px" title="${n}"></i>`).join("")}</div>
  <p style="color:var(--muted);font-size:12px;margin-top:8px">過去7日間のメッセージ量（デモ表示）</p>`;
 }
 openModal(`<div class="settings-layout">
  <nav class="settings-nav"><div class="sn-head">${esc(s.name)}</div>
   ${nav.map(([v,l])=>`<button class="${t===v?"sel":""}" data-action="ss-tab" data-id="${v}">${l}</button>`).join("")}
   <div class="sn-head" style="margin-top:14px">Hibiki</div>
   <button data-action="close-modal">閉じる ✕</button></nav>
  <div class="settings-main">${body}</div></div>`,true);
}
function eventsModal(){
 const s=server();if(!s)return;
 openModal(modalShell("📅 サーバーイベント",
  (s.events||[]).map(ev=>{const d=new Date(ev.date);return `
   <div class="event-card"><div class="event-date"><div>${d.getMonth()+1}/${d.getDate()}<br>
     <span style="font-size:11px">${fmtHM(ev.date)}</span></div></div>
    <div style="flex:1"><b>${esc(ev.title)}</b>
     <div style="color:var(--muted);font-size:13px">${esc(ev.place||"")} ・ 興味あり ${ev.interested.length}人</div></div>
    <button class="btn ${ev.interested.includes("me")?"gray":"green"}" data-action="event-interest" data-id="${ev.id}">
     ${ev.interested.includes("me")?"参加予定 ✓":"興味あり"}</button></div>`}).join("")
  +`<div class="field" style="margin-top:16px"><label>イベント名</label><input type="text" id="ev-title" placeholder="例：金曜ゲーム大会"></div>
    <div class="row2"><div class="field"><label>日時</label><input type="text" id="ev-date" placeholder="2026-12-25 21:00"></div>
    <div class="field"><label>場所</label><input type="text" id="ev-place" placeholder="🔊 ロビー"></div></div>`,
  `<button class="btn ghost" data-action="close-modal">閉じる</button>
   <button class="btn" data-action="event-create">イベントを作成</button>`));
}
function inboxModal(){
 const s=server();const hits=[];
 if(s)allChannels(s).forEach(c=>{(state.messages[c.id]||[]).forEach(m=>{
   if(m.text.includes("@"+me().name)||m.text.includes("@everyone"))hits.push({c,m})})});
 openModal(modalShell("📥 受信トレイ",
  hits.length?hits.map(({c,m})=>`<div style="padding:10px;border-bottom:1px solid var(--active)">
    <span class="tag">#${esc(c.name)}</span> ${nameHTML(state.users[m.author])}
    <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span>
    <div class="msg-text">${md(m.text)}</div></div>`).join("")
  :'<div class="empty">メンションはまだありません。<br>誰かに @'+esc(me().name)+' してもらうとここに出ます。</div>'));
}
function switcherModal(q=""){
 const items=[];
 state.servers.forEach(sv=>{items.push({icon:sv.icon,label:sv.name,sub:"サーバー",act:"open-server",id:sv.id});
  allChannels(sv).forEach(c=>items.push({icon:chanIcon(c.type),label:c.name,sub:sv.name,act:"switch-channel",id:c.id,server:sv.id}))});
 Object.values(state.users).filter(u=>u.id!=="me").forEach(u=>
  items.push({icon:u.emoji,label:u.name,sub:"@"+u.username,act:"open-dm",id:u.id}));
 const shown=items.filter(i=>!q||i.label.toLowerCase().includes(q.toLowerCase())).slice(0,12);
 openModal(modalShell("クイックスイッチャー",
  `<div class="field"><input type="text" id="switcher-q" placeholder="サーバー・チャンネル・ユーザーを検索" value="${esc(q)}"></div>
   ${shown.map(i=>`<button class="switcher-item" data-action="${i.act}" data-id="${i.id}" ${i.server?`data-server="${i.server}"`:""}>
     <span style="font-size:19px;width:28px;text-align:center">${i.icon}</span>
     <span style="flex:1">${esc(i.label)}</span><span style="opacity:.65;font-size:12px">${esc(i.sub)}</span></button>`).join("")}`));
 const inp=$("#switcher-q");inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);
}
function channelModal(catId,editId){
 const s=server();
 const c=editId?allChannels(s).find(x=>x.id===editId):null;
 openModal(modalShell(c?"チャンネル設定":"チャンネルを作成",`
  <div class="field"><label>チャンネル名</label><input type="text" id="ch-name" value="${esc(c?c.name:"")}" placeholder="新しいチャンネル" maxlength="40"></div>
  <div class="field"><label>種類</label><select id="ch-type">
   ${[["text","# テキスト"],["announce","📣 アナウンス"],["voice","🔊 ボイス"],["forum","💬 フォーラム"]].map(([v,l])=>
     `<option value="${v}" ${c&&c.type===v?"selected":""}>${l}</option>`).join("")}</select></div>
  <div class="field"><label>トピック</label><input type="text" id="ch-topic" value="${esc(c?c.topic:"")}" placeholder="このチャンネルについて"></div>
  <input type="hidden" id="ch-cat" value="${catId||""}"><input type="hidden" id="ch-edit" value="${editId||""}">`,
  `${c?`<button class="btn red" data-action="delete-channel" data-id="${c.id}" style="margin-right:auto">削除</button>`:""}
   <button class="btn ghost" data-action="close-modal">キャンセル</button>
   <button class="btn" data-action="save-channel">${c?"保存":"作成"}</button>`));
 $("#ch-name").focus();
}

function settingsModal(tab){
 ui.settingsTab=tab||ui.settingsTab||"profile";
 const u=me(), st=state.settings, t=ui.settingsTab;
 let body="";
 if(t==="profile"){
  body=`<h3>プロフィール</h3>${profileCard(u)}
  <div class="row2">
   <div class="field"><label>表示名</label><input type="text" id="pf-name" value="${esc(u.name)}" maxlength="32"></div>
   <div class="field"><label>ユーザー名</label><input type="text" id="pf-username" value="${esc(u.username)}" maxlength="32"></div>
  </div>
  <div class="field"><label>ステータス文</label><input type="text" id="pf-status-text" value="${esc(u.statusText)}" maxlength="60"></div>
  <div class="field"><label>アクティビティ（プレイ中）</label><input type="text" id="pf-activity" value="${esc(u.activity||"")}" placeholder="例：AXIØN" maxlength="40"></div>
  <div class="field"><label>自己紹介</label><textarea id="pf-bio" maxlength="300">${esc(u.bio)}</textarea></div>
  <div class="row2">
   <div class="field"><label>アイコン絵文字</label><input type="text" id="pf-emoji" value="${esc(u.emoji)}" maxlength="4"></div>
   <div class="field"><label>アイコン画像</label><input type="file" id="pf-avatar" accept="image/*">
    ${u.avatar?`<button class="btn ghost" data-action="clear-avatar" style="padding:4px 0">画像を外す</button>`:""}</div>
  </div>
  <div class="field"><label>アイコンフレーム</label><div class="frame-grid">
   ${FRAMES.map(([id,label])=>`<button class="frame-opt ${u.frame===id?"sel":""}" data-action="set-frame" data-id="${id}">
     ${avatarHTML({...u,frame:id},44,false)}<span>${label}</span></button>`).join("")}
  </div></div>
  <div class="field"><label>名前グラデーション</label><div class="preset-grid">
   ${GRAD_PRESETS.map(([n,a,b])=>`<button class="preset" data-action="set-grad" data-a="${a}" data-b="${b}"
     style="background:linear-gradient(90deg,${a},${b})">${n}</button>`).join("")}
   <button class="preset" data-action="set-grad" data-a="#dbdee1" data-b="#dbdee1" style="background:#4e5058">単色</button>
  </div>
  <div style="display:flex;gap:10px;align-items:center;margin-top:12px">
    <span style="color:var(--muted);font-size:13px">カスタム</span>
    <input type="color" id="pf-g1" value="${u.grad[0]}"><span>→</span><input type="color" id="pf-g2" value="${u.grad[1]}">
    <span style="font-size:18px">${nameHTML(u)}</span></div>
  <div class="switch-row"><div class="sl">グラデーションを流す<small>名前の色がアニメーションします</small></div>
    <button class="switch ${u.gradAnim?"on":""}" data-action="toggle-grad-anim"></button></div></div>
  <div class="field"><label>プロフィールバナー</label><div class="preset-grid">
   ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="set-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
  </div><div class="hint" style="margin-top:8px">画像：<input type="file" id="pf-banner-img" accept="image/*"></div></div>
  <div class="field"><label>プロフィールバッジ（最大4つ）</label><div class="preset-grid">
   ${"👑 ⭐ 🔥 💎 🌸 🎮 🎵 🐱 🚀 💖 ⚡ 🍡".split(" ").map(b=>
     `<button class="preset ${(u.badges||[]).includes(b)?"sel":""}" data-action="toggle-badge" data-id="${b}" style="background:#4e5058;min-width:46px;font-size:18px">${b}</button>`).join("")}
  </div></div>
  <div class="switch-row"><div class="sl">名前を光らせる<small>グラデーション名にグロー効果</small></div>
    <button class="switch ${u.glow?"on":""}" data-action="toggle-glow"></button></div>
  <div class="field"><label>オンライン状態</label><select id="pf-status">
   ${[["online","🟢 オンライン"],["idle","🟡 退席中"],["dnd","🔴 取り込み中"],["offline","⚫ オフライン"]].map(([v,l])=>
     `<option value="${v}" ${u.status===v?"selected":""}>${l}</option>`).join("")}</select></div>`;
 }else if(t==="appearance"){
  body=`<h3>外観・背景</h3>
  <div class="field"><label>テーマ</label><div class="preset-grid">
   ${[["dark","ダーク","#313338"],["midnight","ミッドナイト","#1a1b36"],["light","ライト","#f2f3f5"]].map(([v,l,c])=>
     `<button class="preset ${st.theme===v?"sel":""}" data-action="set-theme" data-id="${v}" style="background:${c};color:${v==="light"?"#222":"#fff"}">${l}</button>`).join("")}
  </div></div>
  <div class="field"><label>チャット背景</label><div class="preset-grid">
   ${BG_PRESETS.map(([n,v])=>`<button class="preset ${!st.bgImage&&st.bg===v?"sel":""}" data-action="set-bg" data-id="${esc(v)}"
     style="background:${v||"#4e5058"}">${n}</button>`).join("")}
  </div>
  <div class="hint" style="margin-top:8px">自分の画像を背景に：<input type="file" id="bg-img" accept="image/*">
   ${st.bgImage?`<button class="btn ghost" data-action="clear-bg-img" style="padding:4px 0">画像を外す</button>`:""}</div></div>
  <div class="field"><label>背景の暗さ（読みやすさ） ${Math.round(st.bgDim*100)}%</label>
   <input type="range" id="bg-dim" min="30" max="97" value="${Math.round(st.bgDim*100)}">
   <div class="hint">下げるほど背景が濃く見えます</div></div>
  <div class="field"><label>アクセントカラー</label><div style="display:flex;gap:8px;align-items:center">
   <input type="color" id="accent" value="${st.accent}">
   ${["#5865f2","#ec4899","#23a55a","#f0b232","#00a8fc","#f23f43"].map(c=>
     `<button class="preset" data-action="set-accent" data-id="${c}" style="background:${c};min-width:38px"></button>`).join("")}
  </div></div>
  <div class="switch-row"><div class="sl">効果音<small>送信・ブースト時のポップ音</small></div>
    <button class="switch ${st.sound!==false?"on":""}" data-action="toggle-sound"></button></div>
  <div class="switch-row"><div class="sl">コンパクト表示<small>メッセージの間隔を詰める</small></div>
    <button class="switch ${st.compact?"on":""}" data-action="toggle-compact"></button></div>
  <div class="field" style="margin-top:14px"><label>ショートカット</label>
   <div style="color:var(--muted);font-size:13px;line-height:1.9">Ctrl/⌘+K 検索 ・ Enter 送信 ・ Shift+Enter 改行 ・ Esc 閉じる<br>
   サーバーアイコンはドラッグで並び替え、右クリックでサーバー設定</div></div>`;
 }else if(t==="notifications"){
  body=`<h3>通知</h3>
  <div class="switch-row"><div class="sl">メンション通知<small>@メンションされたときに知らせる</small></div>
   <button class="switch ${st.notifMentions?"on":""}" data-action="toggle-setting" data-id="notifMentions"></button></div>
  <div class="switch-row"><div class="sl">効果音<small>送信・ブースト時のポップ音</small></div>
   <button class="switch ${st.sound!==false?"on":""}" data-action="toggle-sound"></button></div>
  <button class="btn gray" data-action="test-notif" style="margin-top:12px">テスト通知を送る</button>`;
 }else if(t==="voice"){
  body=`<h3>音声・ビデオ</h3>
  <div class="switch-row"><div class="sl">ノイズ抑制<small>背景ノイズを除去（デモ設定）</small></div>
   <button class="switch ${st.noiseSuppression?"on":""}" data-action="toggle-setting" data-id="noiseSuppression"></button></div>
  <div class="field"><label>入力音量</label><input type="range" min="0" max="100" value="80"></div>
  <div class="field"><label>出力音量</label><input type="range" min="0" max="100" value="90"></div>
  <button class="btn gray" data-action="mic-test">🎤 マイクテスト（ポップ音）</button>`;
 }else if(t==="accessibility"){
  body=`<h3>アクセシビリティ</h3>
  <div class="field"><label>文字サイズ ${st.fontScale||100}%</label>
   <input type="range" id="font-scale" min="85" max="125" step="5" value="${st.fontScale||100}"></div>
  <div class="switch-row"><div class="sl">アニメーションを減らす<small>紙吹雪などの演出を抑える</small></div>
   <button class="switch ${st.reduceMotion?"on":""}" data-action="toggle-setting" data-id="reduceMotion"></button></div>
  <div class="switch-row"><div class="sl">コンパクト表示<small>メッセージの間隔を詰める</small></div>
   <button class="switch ${st.compact?"on":""}" data-action="toggle-compact"></button></div>`;
 }else{
  body=`<h3>データ</h3>
  <p style="color:var(--muted);line-height:1.7;margin-bottom:16px">
   このHibikiは現在ブラウザ内（localStorage）に保存されるデモ版です。サーバー・チャンネル・メッセージ・カスタムはこの端末に残ります。<br>
   本物の複数人チャットにするには、次にバックエンド（Cloudflare Workers + Durable Objects等）を繋ぎます。</p>
  <button class="btn gray" data-action="export-data">データをJSONで書き出す</button>
  <button class="btn red" data-action="reset-data" style="margin-left:8px">初期状態に戻す</button>`;
 }
 openModal(`<div class="settings-layout">
  <nav class="settings-nav"><div class="sn-head">ユーザー設定</div>
   <button class="${t==="profile"?"sel":""}" data-action="settings-tab" data-id="profile">プロフィール</button>
   <button class="${t==="appearance"?"sel":""}" data-action="settings-tab" data-id="appearance">外観・背景</button>
   <button class="${t==="notifications"?"sel":""}" data-action="settings-tab" data-id="notifications">通知</button>
   <button class="${t==="voice"?"sel":""}" data-action="settings-tab" data-id="voice">音声・ビデオ</button>
   <button class="${t==="accessibility"?"sel":""}" data-action="settings-tab" data-id="accessibility">アクセシビリティ</button>
   <button class="${t==="data"?"sel":""}" data-action="settings-tab" data-id="data">データ</button>
   <div class="sn-head" style="margin-top:14px">Hibiki</div>
   <button data-action="close-modal">閉じる ✕</button></nav>
  <div class="settings-main">${body}</div></div>`,true);
}
function readImage(file,max,cb){
 if(!file)return;
 const img=new Image(),url=URL.createObjectURL(file);
 img.onload=()=>{const scale=Math.min(1,max/Math.max(img.width,img.height));
  const cv=document.createElement("canvas");cv.width=img.width*scale;cv.height=img.height*scale;
  cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
  URL.revokeObjectURL(url);cb(cv.toDataURL("image/jpeg",.85))};
 img.src=url;
}

/* ---------- 送信・Bot ---------- */
function pushMessage(text,author="me",extra={}){
 const m={id:uid(),author,text,time:now(),reactions:{},replyTo:ui.replyTo||undefined,...extra};
 if(state.view==="dm"){(state.dms[state.activeDM]=state.dms[state.activeDM]||[]).push(m)}
 else{(state.messages[state.activeChannel]=state.messages[state.activeChannel]||[]).push(m)}
 ui.replyTo=null;save();render();if(author==="me")popSound();
 return m;
}
const REPLIES=["それいいね！","わかる〜","なるほど、詳しく聞きたい","草","いいじゃん、やってみよう","おお、進んでるね","それは強い","あとで見てみる！","👀","最高かよ"];
function maybeReply(){
 if(Math.random()>0.55)return;
 let who;
 if(state.view==="dm"){who=state.activeDM;if(state.users[who].status==="offline")return}
 else{const s=server();const pool=Object.keys(s.memberRoles).filter(id=>id!=="me"&&state.users[id]&&state.users[id].status==="online");
  if(!pool.length)return; who=pool[Math.floor(Math.random()*pool.length)]}
 setTimeout(()=>{ui.typing=who;renderMain();
  setTimeout(()=>{ui.typing=null;
   const text=state.users[who].bot?"コマンドは `/help`、プロフィール設定は左下の⚙️からどうぞ！"
                                  :REPLIES[Math.floor(Math.random()*REPLIES.length)];
   const m={id:uid(),author:who,text,time:now(),reactions:{}};
   if(state.view==="dm")state.dms[state.activeDM].push(m);
   else state.messages[state.activeChannel].push(m);
   save();render()},1100+Math.random()*900)},500);
}
function sendCurrent(){
 const ta=$("#composer"); if(!ta)return;
 const text=ta.value.trim(); if(!text)return;
 const sv=server();
 if(state.view==="server"&&sv&&(sv.automod||[]).some(w=>w&&text.includes(w))){
   audit(sv,"のメッセージをAutoModがブロックしました");save();
   toast("🛡️ AutoMod：禁止ワードを含むため送信できません");return}
 ta.value="";
 if(text.startsWith("/")){if(slash(text))return}
 pushMessage(text,"me",ui.effect?{effect:ui.effect}:{}); if(ui.effect==="confetti")confetti(); ui.effect=""; maybeReply();
}
function slash(text){
 const [cmd,...rest]=text.slice(1).split(/\s+/); const arg=rest.join(" ");
 const botSay=t=>{pushMessage(t,"hibiki_bot");return true};
 switch(cmd){
  case "help":return botSay("**Hibikiコマンド**\n`/help` この一覧\n`/roll 100` サイコロ\n`/shrug` ¯\\_(ツ)_/¯\n`/me アクション` アクション表示\n`/nick 名前` 表示名を変更\n`/topic 文章` チャンネルトピックを変更\n`/poll 質問 / 選択肢1 / 選択肢2` 投票");
  case "roll":{const n=Math.max(2,parseInt(arg)||6);return botSay(`🎲 1〜${n} の結果：**${1+Math.floor(Math.random()*n)}**`)}
  case "shrug":pushMessage("¯\\_(ツ)_/¯");return true;
  case "me":pushMessage("*"+(arg||"何かした")+"*");return true;
  case "nick":if(arg){me().name=arg.slice(0,32);save();render();toast("表示名を変更しました")}return true;
  case "topic":{const c=channel();if(c&&arg){c.topic=arg;save();render();toast("トピックを変更しました")}return true}
  case "poll":{const parts=arg.split("/").map(x=>x.trim()).filter(Boolean);
    const q=parts[0]||"どう思う？";const opts=parts.length>2?parts.slice(1):["賛成 👍","反対 👎"];
    pushMessage("","hibiki_bot",{poll:{q,options:opts.map(label=>({label,votes:[]}))}});return true}
  default:toast("不明なコマンドです。/help をどうぞ");return true;
 }
}

/* ---------- クリック処理 ---------- */
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-action]");
 if(!e.target.closest(".popover")&&!(t&&["profile","my-profile","server-menu","emoji","react-picker"].includes(t.dataset.action)))closePopover();
 if(!t)return;
 const a=t.dataset.action,id=t.dataset.id;
 const s=server(),c=channel();
 switch(a){
  case "overlay":if(e.target===t)closeModal();break;
  case "close-modal":closeModal();break;
  case "toggle-sidebar":ui.sidebarOpen=!ui.sidebarOpen;renderSidebar();break;
  case "go-home":state.view="friends";ui.sidebarOpen=false;save();render();break;
  case "go-friends":state.view="friends";save();render();break;
  case "open-server":closeModal();state.view="server";state.activeServer=id;ui.sidebarOpen=false;
    {const sv=server();const first=allChannels(sv).find(x=>x.type!=="voice")||allChannels(sv)[0];
     if(first&&!allChannels(sv).some(x=>x.id===state.activeChannel))state.activeChannel=first.id;
     const cur=channel();if(cur)cur.unread=0}
    save();render();break;
  case "add-server":addServerModal();break;
  case "add-server-tab":addServerModal(id);break;
  case "discover":discoverModal();break;
  case "create-server":{const name=$("#ns-name").value.trim();if(!name){toast("サーバー名を入力してください");break}
    const sv=createServerFrom(name,$("#ns-icon").value.trim()||"🌟",$("#ns-c1").value,$("#ns-c2").value);
    state.view="server";state.activeServer=sv.id;state.activeChannel=sv.categories[0].channels[0].id;
    closeModal();save();render();confetti();toast(`「${name}」を作成しました`);break}
  case "join-server":{const code=$("#join-code").value.trim();
    const d=DISCOVER.find(x=>x.invite===code);
    if(state.servers.some(x=>x.invite===code)){toast("すでに参加しています");break}
    if(!d){toast("招待コードが見つかりません");break}
    joinDiscover(d);closeModal();break}
  case "join-discover":{const d=DISCOVER[+id];
    if(state.joinedDiscover.includes(d.invite)){const sv=state.servers.find(x=>x.invite===d.invite);
      if(sv){state.view="server";state.activeServer=sv.id;state.activeChannel=allChannels(sv)[0].id;closeModal();save();render()}break}
    joinDiscover(d);closeModal();break}
  case "server-menu":{const r=t.getBoundingClientRect();
    popoverAt(r.left,r.bottom+6,`<div class="pop-head">${esc(s.name)}</div>
     <button data-action="invite">✉️ 招待コードをコピー</button>
     <button data-action="server-settings">⚙️ サーバー設定</button>
     <button data-action="add-category">📁 カテゴリを作成</button>
     <button data-action="add-channel" data-id="${s.categories[0].id}"># チャンネルを作成</button>
     <button class="danger" data-action="delete-server">🗑️ サーバーを削除</button>`);break}
  case "invite":navigator.clipboard?.writeText(s.invite);toast("招待コード「"+s.invite+"」をコピーしました");closePopover();break;
  case "server-settings":closePopover();serverSettingsModal();break;
  case "add-category":{const name=prompt("カテゴリ名");if(name){s.categories.push({id:uid(),name,channels:[]});save();render()}closePopover();break}
  case "add-channel":e.stopPropagation();closePopover();channelModal(id);break;
  case "channel-settings":e.stopPropagation();channelModal(null,id);break;
  case "save-channel":{const name=$("#ch-name").value.trim().replace(/\s+/g,"-");if(!name){toast("名前を入力してください");break}
    const edit=$("#ch-edit").value;
    if(edit){const ch=allChannels(s).find(x=>x.id===edit);Object.assign(ch,{name,type:$("#ch-type").value,topic:$("#ch-topic").value})}
    else{const cat=s.categories.find(x=>x.id===$("#ch-cat").value)||s.categories[0];
      const ch={id:uid(),name,type:$("#ch-type").value,topic:$("#ch-topic").value,unread:0};
      cat.channels.push(ch);state.activeChannel=ch.id;state.messages[ch.id]=[];audit(s,`が #${ch.name} を作成しました`)}
    closeModal();save();render();break}
  case "delete-channel":{if(!confirm("このチャンネルを削除しますか？"))break;
    s.categories.forEach(cat=>cat.channels=cat.channels.filter(x=>x.id!==id));
    delete state.messages[id];
    const first=allChannels(s)[0];if(first)state.activeChannel=first.id;
    closeModal();save();render();toast("削除しました");break}
  case "toggle-cat":{if(e.target.closest("[data-action='add-channel']"))break;
    const cat=s.categories.find(x=>x.id===id);cat.collapsed=!cat.collapsed;save();renderSidebar();break}
  case "open-channel":state.activeChannel=id;ui.search="";ui.sidebarOpen=false;
    {const ch=channel();if(ch)ch.unread=0} save();render();break;
  case "open-dm":state.view="dm";state.activeDM=id;state.dms[id]=state.dms[id]||[];
    closePopover();closeModal();ui.sidebarOpen=false;save();render();break;
  case "new-dm":openModal(modalShell("新しいDM",Object.values(state.users).filter(u=>u.id!=="me").map(u=>`
    <button class="dm-item" data-action="open-dm" data-id="${u.id}" style="width:100%">${avatarHTML(u,36)}
    <span>${nameHTML(u)}<div style="font-size:12px;color:var(--muted)">${esc(u.username)}</div></span></button>`).join("")));break;
  case "toggle-members":ui.showMembers=!ui.showMembers;ui.membersOpen=ui.showMembers;renderMembers();break;
  case "clear-search":ui.search="";renderMain();break;
  case "pins":{const pins=currentMessages().filter(m=>m.pinned);
    openModal(modalShell("📌 ピン留め",pins.length?pins.map(m=>`
      <div style="padding:10px;border-bottom:1px solid var(--active)">${nameHTML(state.users[m.author])}
      <span style="color:var(--faint);font-size:11px"> ${fmtTime(m.time)}</span>
      <div class="msg-text">${md(m.text)}</div></div>`).join("")
      :'<div class="empty">ピン留めされたメッセージはありません</div>'));break}
  case "send":sendCurrent();break;
  case "attach":$("#attach-file")?.click();break;
  case "gif":{const r=t.getBoundingClientRect();
    popoverAt(r.left-300,r.top-300,`<div class="pop-head">スタンプ</div><div class="emoji-grid">
     ${"🎉 🔥 💖 🌸 🐱 🍜 🎮 🎵 ⚡ 💯 👀 💀 🫡 🚀 🌙 🧋".split(" ").map(em=>
       `<button data-action="sticker" data-id="${em}" style="font-size:30px">${em}</button>`).join("")}</div>`,"emoji-pop");break}
  case "sticker":closePopover();pushMessage("","me",{sticker:id});maybeReply();break;
  case "zoom-img":openModal(`<img src="${t.src}" style="width:100%;border-radius:10px;display:block">`,true);break;
  case "spoiler":t.classList.toggle("revealed");break;
  case "poll-vote":{const m=currentMessages().find(x=>x.id===id);if(!m||!m.poll)break;
    m.poll.options.forEach(o=>o.votes=o.votes.filter(v=>v!=="me"));
    m.poll.options[+t.dataset.idx].votes.push("me");save();renderMain();popSound();break}
  case "boost":s.boost=(s.boost||0)+1;save();renderSidebar();confetti();popSound(880);
    toast(`⚡ ブーストしました！現在 ${s.boost} ブースト`);break;
  case "welcome-close":localStorage.setItem("hibiki-welcomed-v2","1");closeModal();confetti();break;
  case "toggle-sound":state.settings.sound=state.settings.sound===false?true:false;save();settingsModal(ui.settingsTab);break;
  case "toggle-compact":state.settings.compact=!state.settings.compact;save();render();settingsModal("appearance");break;
  case "toggle-glow":me().glow=!me().glow;save();render();settingsModal("profile");break;
  case "toggle-badge":{me().badges=me().badges||[];const i=me().badges.indexOf(id);
    if(i>=0)me().badges.splice(i,1);else if(me().badges.length<4)me().badges.push(id);else toast("バッジは4つまで");
    save();render();settingsModal("profile");break}
  case "dm-call":toast("通話はボイスチャンネルから参加できます（デモ）");break;
  case "emoji":{const r=t.getBoundingClientRect();
    popoverAt(r.left-300,r.top-330,`<div class="pop-head">絵文字</div>
     ${(server()?.emojis||[]).length?`<div class="pop-head">カスタム絵文字</div><div class="emoji-grid">
       ${server().emojis.map(e=>`<button data-action="insert-emoji" data-id=":${e.name}: " title=":${e.name}:">${e.emoji}</button>`).join("")}</div>`:""}
     <div class="emoji-grid">
     ${EMOJIS.map(em=>`<button data-action="insert-emoji" data-id="${em}">${em}</button>`).join("")}</div>`,"emoji-pop");break}
  case "insert-emoji":{const ta=$("#composer");if(ta){ta.value+=id;ta.focus()}break}
  case "react-picker":{const r=t.getBoundingClientRect();
    popoverAt(r.left-280,r.bottom+4,`<div class="emoji-grid">
     ${EMOJIS.slice(0,24).map(em=>`<button data-action="react" data-id="${id}" data-emoji="${em}">${em}</button>`).join("")}</div>`,"emoji-pop");break}
  case "react":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
    m.reactions=m.reactions||{};const em=t.dataset.emoji;
    m.reactions[em]=m.reactions[em]||[];
    const i=m.reactions[em].indexOf("me");
    if(i>=0)m.reactions[em].splice(i,1);else m.reactions[em].push("me");
    closePopover();save();renderMain();break}
  case "reply":ui.replyTo=id;renderMain();$("#composer")?.focus();break;
  case "cancel-reply":ui.replyTo=null;renderMain();break;
  case "pin":{const m=currentMessages().find(x=>x.id===id);m.pinned=!m.pinned;save();renderMain();
    toast(m.pinned?"ピン留めしました":"ピン留めを解除しました");break}
  case "edit-msg":ui.editing=id;renderMain();$("#edit-box")?.focus();break;
  case "delete-msg":{if(!confirm("このメッセージを削除しますか？"))break;
    if(state.view==="dm")state.dms[state.activeDM]=state.dms[state.activeDM].filter(x=>x.id!==id);
    else state.messages[state.activeChannel]=state.messages[state.activeChannel].filter(x=>x.id!==id);
    save();renderMain();break}
  case "profile":{const u=state.users[id];const r=t.getBoundingClientRect();
    popoverAt(Math.max(8,r.left-310),Math.max(8,Math.min(r.top,innerHeight-460)),profileCard(u),"profile-pop");break}
  case "my-profile":settingsModal("profile");break;
  case "open-settings":settingsModal("profile");break;
  case "settings-tab":settingsModal(id);break;
  case "toggle-mute":state.muted=!state.muted;save();render();break;
  case "toggle-deafen":state.deafened=!state.deafened;if(state.deafened)state.muted=true;save();render();break;
  case "voice-join":state.voice={channelId:c.id};save();render();toast("通話に参加しました（デモ）");break;
  case "voice-leave":state.voice=null;save();render();break;
  case "voice-video":toast("カメラはバックエンド（LiveKit等）接続後に有効化します");break;
  case "voice-share":toast("画面共有はバックエンド接続後に有効化します");break;
  /* 設定 */
  case "set-frame":me().frame=id;save();render();settingsModal("profile");break;
  case "set-grad":me().grad=[t.dataset.a,t.dataset.b];save();render();settingsModal("profile");break;
  case "toggle-grad-anim":me().gradAnim=!me().gradAnim;save();render();settingsModal("profile");break;
  case "set-banner":me().banner=id;me().bannerImg="";save();render();settingsModal("profile");break;
  case "clear-avatar":me().avatar="";save();render();settingsModal("profile");break;
  case "set-theme":state.settings.theme=id;save();render();settingsModal("appearance");break;
  case "set-bg":state.settings.bg=id;state.settings.bgImage="";save();render();settingsModal("appearance");break;
  case "clear-bg-img":state.settings.bgImage="";save();render();settingsModal("appearance");break;
  case "set-accent":state.settings.accent=id;save();render();settingsModal("appearance");break;
  case "ss-banner":s.banner=id;s.bannerImg="";save();render();toast("バナーを変更しました");break;
  case "create-role":{const name=$("#role-name").value.trim();if(!name)break;
    s.roles.push({id:uid(),name,color:$("#role-c1").value,grad:[$("#role-c1").value,$("#role-c2").value]});audit(s,`がロール「${name}」を作成しました`);
    save();serverSettingsModal("roles");renderMembers();toast("ロールを追加しました");break}
  case "delete-role":s.roles=s.roles.filter(r=>r.id!==id);save();serverSettingsModal("roles");renderMembers();break;
  case "save-server-settings":s.name=$("#ss-name").value.trim()||s.name;s.icon=$("#ss-icon").value.trim()||s.icon;
    closeModal();save();render();toast("サーバー設定を保存しました");break;
  case "delete-server":{if(!confirm(`「${s.name}」を削除しますか？この操作は戻せません。`))break;
    state.servers=state.servers.filter(x=>x.id!==s.id);
    state.joinedDiscover=state.joinedDiscover.filter(x=>x!==s.invite);
    if(state.servers.length){state.activeServer=state.servers[0].id;
      state.activeChannel=allChannels(state.servers[0])[0]?.id}
    else state.view="friends";
    closeModal();closePopover();save();render();toast("サーバーを削除しました");break}
  case "go-view":state.view=id;ui.sidebarOpen=false;save();render();break;
  case "shop-buy":{const item=SHOP.find(x=>x.id===id);if(!item)break;
    if(!state.inventory.includes(id)){
      if(state.coins<item.price){toast("コインが足りません。クエストで集めよう🏆");break}
      state.coins-=item.price;state.inventory.push(id);confetti();toast(`「${item.name}」を購入しました`)}
    if(item.kind==="frame")me().frame=item.value;
    if(item.kind==="effect")me().effect=item.value;
    if(item.kind==="nameplate")me().nameplate=item.value;
    if(item.kind==="bg"){state.settings.bg=item.value;state.settings.bgImage=""}
    save();render();break}
  case "quest-claim":{const q=questList().find(x=>x.id===id);
    if(q&&!state.quests[id]&&q.prog>=q.goal){state.quests[id]=true;state.coins+=q.reward;
      confetti();popSound(880);save();render();toast(`🪙 ${q.reward} コイン獲得！`)}break}
  case "install-bot":{const b=BOTS.find(x=>x.id===id);if(!b||!s)break;
    if(id in s.memberRoles){toast("すでに追加済みです");break}
    state.users[id]=state.users[id]||{id,name:b.name,username:id,avatar:"",emoji:b.emoji,color:b.color,
      frame:"neon",grad:[b.color,"#00e5ff"],gradAnim:false,status:"online",statusText:b.desc,bio:b.desc,
      banner:`linear-gradient(135deg,${b.color},#111)`,bot:true,badges:[],activity:"",nameplate:"",effect:""};
    s.memberRoles[id]=[];audit(s,`が ${b.name} を追加しました`);
    const first=allChannels(s).find(x=>x.type==="text");
    if(first)(state.messages[first.id]=state.messages[first.id]||[]).push(
      {id:uid(),author:id,text:`**${b.name}** がサーバーに参加しました！よろしくお願いします ${b.emoji}`,time:now(),reactions:{}});
    save();render();confetti();toast(`${b.name} を追加しました`);break}
  case "open-thread":ui.thread=id;renderMembers();break;
  case "close-thread":ui.thread=null;renderMembers();break;
  case "thread-send":{const inp=$("#thread-input");const text=inp?.value.trim();if(!text)break;
    const m=currentMessages().find(x=>x.id===ui.thread);if(!m)break;
    m.thread=m.thread||[];m.thread.push({id:uid(),author:"me",text,time:now()});
    save();renderMain();renderMembers();popSound();break}
  case "forum-new":openModal(modalShell("フォーラム投稿",`
    <div class="field"><label>タイトル</label><input type="text" id="forum-title" placeholder="トピック名" maxlength="80"></div>
    <div class="field"><label>本文</label><textarea id="forum-body" placeholder="内容を書こう"></textarea></div>`,
    `<button class="btn ghost" data-action="close-modal">キャンセル</button>
     <button class="btn" data-action="forum-post">投稿</button>`));$("#forum-title").focus();break;
  case "forum-post":{const title=$("#forum-title").value.trim(),body=$("#forum-body").value.trim();
    if(!title||!body){toast("タイトルと本文を入力してください");break}
    pushMessage(body,"me",{title,thread:[]});closeModal();confetti();break}
  case "forward":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
    openModal(modalShell("転送先を選ぶ",Object.values(state.users).filter(u=>u.id!=="me").map(u=>`
     <button class="dm-item" data-action="forward-to" data-id="${u.id}" data-msg="${id}" style="width:100%">
      ${avatarHTML(u,36)}<span>${nameHTML(u)}</span></button>`).join("")));break}
  case "forward-to":{const src=[...Object.values(state.messages).flat(),...Object.values(state.dms).flat()]
      .find(x=>x.id===t.dataset.msg);
    if(src){(state.dms[id]=state.dms[id]||[]).push({id:uid(),author:"me",
      text:"↗️ 転送："+src.text,time:now(),reactions:{}});save();toast("転送しました")}
    closeModal();break}
  case "speak":{const m=currentMessages().find(x=>x.id===id);
    if(m&&window.speechSynthesis){const ut=new SpeechSynthesisUtterance(m.text.replace(/[*`#]/g,""));
      ut.lang="ja-JP";speechSynthesis.speak(ut)}else toast("読み上げに対応していません");break}
  case "effect":ui.effect=ui.effect===""?"glow":ui.effect==="glow"?"shake":ui.effect==="shake"?"confetti":"";
    renderMain();$("#composer")?.focus();
    toast(ui.effect?`エフェクト：${{glow:"✨ グロー",shake:"💥 シェイク",confetti:"🎉 紙吹雪"}[ui.effect]}`:"エフェクトなし");break;
  case "events":eventsModal();break;
  case "event-interest":{const ev=s.events.find(x=>x.id===id);
    if(ev){const i=ev.interested.indexOf("me");
      if(i>=0)ev.interested.splice(i,1);else{ev.interested.push("me");confetti()}
      save();eventsModal()}break}
  case "event-create":{const title=$("#ev-title").value.trim();if(!title){toast("イベント名を入力してください");break}
    const dt=$("#ev-date").value.trim().replace(" ","T");
    s.events.push({id:uid(),title,date:dt&&!isNaN(Date.parse(dt))?dt:new Date(now()+864e5).toISOString(),
      place:$("#ev-place").value.trim()||"🔊 ロビー",interested:["me"]});
    audit(s,`がイベント「${title}」を作成しました`);save();eventsModal();confetti();break}
  case "inbox":inboxModal();break;
  case "switch-channel":state.view="server";state.activeServer=t.dataset.server;state.activeChannel=id;
    closeModal();save();render();break;
  case "ss-tab":serverSettingsModal(id);break;
  case "add-emoji":{const name=$("#emoji-name").value.trim().replace(/[^a-zA-Z0-9_]/g,"");
    const ch2=$("#emoji-char").value.trim();if(!name||!ch2){toast("名前と絵文字を入力してください");break}
    s.emojis.push({name,emoji:ch2});audit(s,`が絵文字 :${name}: を追加しました`);
    save();serverSettingsModal("emoji");toast(`:${name}: を追加しました`);break}
  case "toggle-member-role":{const role=t.dataset.role;const arr=s.memberRoles[id]=s.memberRoles[id]||[];
    const i=arr.indexOf(role);if(i>=0)arr.splice(i,1);else arr.push(role);
    save();serverSettingsModal("members");renderMembers();break}
  case "timeout-member":toast(`${state.users[id].name} をタイムアウトしました（デモ）`);
    audit(s,`が ${state.users[id].name} をタイムアウトしました`);save();break;
  case "kick-member":{if(!confirm(`${state.users[id].name} をキックしますか？`))break;
    audit(s,`が ${state.users[id].name} をキックしました`);delete s.memberRoles[id];
    save();serverSettingsModal("members");renderMembers();break}
  case "copy-invite":navigator.clipboard?.writeText(id);toast("招待コードをコピーしました");break;
  case "create-invite":{const code=uid().slice(0,6);s.invites.push({code,uses:0,max:0});
    audit(s,"が招待リンクを作成しました");save();serverSettingsModal("invites");break}
  case "revoke-invite":s.invites.splice(+id,1);save();serverSettingsModal("invites");break;
  case "create-webhook":{const name=$("#webhook-name").value.trim()||"Webhook";
    s.webhooks.push({id:uid(),name});audit(s,`がWebhook「${name}」を作成しました`);
    save();serverSettingsModal("webhooks");break}
  case "test-webhook":{const w=s.webhooks[+id];const first=allChannels(s).find(x=>x.type==="text");
    if(w&&first){state.users["webhook_"+w.id]={id:"webhook_"+w.id,name:w.name,username:"webhook",avatar:"",
      emoji:"🪝",color:"#80848e",frame:"none",grad:["#dbdee1","#dbdee1"],status:"online",statusText:"",
      bio:"Webhook",banner:"#2b2d31",bot:true,badges:[]};
      (state.messages[first.id]=state.messages[first.id]||[]).push({id:uid(),author:"webhook_"+w.id,
       text:"Webhookテスト送信です 🪝 外部サービスからこう届きます。",time:now(),reactions:{}});
      save();closeModal();state.activeChannel=first.id;render();toast("Webhookメッセージを送信しました")}break}
  case "automod-add":{const w=$("#automod-word").value.trim();if(!w)break;
    s.automod.push(w);save();serverSettingsModal("automod");break}
  case "automod-remove":s.automod.splice(+id,1);save();serverSettingsModal("automod");break;
  case "export-template":{const blob=new Blob([JSON.stringify({name:s.name,icon:s.icon,grad:s.grad,
      categories:s.categories.map(c=>({name:c.name,channels:c.channels.map(x=>({name:x.name,type:x.type,topic:x.topic}))})),
      roles:s.roles},null,2)],{type:"application/json"});
    const aEl=document.createElement("a");aEl.href=URL.createObjectURL(blob);
    aEl.download="hibiki-server-template.json";aEl.click();toast("テンプレートを書き出しました");break}
  case "toggle-setting":state.settings[id]=!state.settings[id];save();settingsModal(ui.settingsTab);break;
  case "test-notif":toast("🔔 テスト通知：メンション通知はオンです");popSound(880);break;
  case "mic-test":popSound(660);setTimeout(()=>popSound(880),180);toast("🎤 マイクテストOK（デモ）");break;
  case "soundboard":popSound(+id);setTimeout(()=>popSound(+id*1.25),140);break;
  case "export-data":{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const aEl=document.createElement("a");aEl.href=URL.createObjectURL(blob);aEl.download="hibiki-data.json";aEl.click();break}
  case "reset-data":if(confirm("初期状態に戻しますか？カスタムとメッセージが消えます。")){
    state=seed();localStorage.removeItem("hibiki-v1");save();closeModal();render();toast("初期化しました")}break;
 }
});
function joinDiscover(d){
 const sv=createServerFrom(d.name,d.icon,d.grad[0],d.grad[1],d.invite);
 sv.owner="kinako";sv.memberRoles={me:[],kinako:["r1"],rin:[],mugi:[],sora:[],hibiki_bot:[]};
 state.joinedDiscover.push(d.invite);
 state.view="server";state.activeServer=sv.id;state.activeChannel=sv.categories[0].channels[0].id;
 save();render();confetti();toast(`「${d.name}」に参加しました`);
}

/* ---------- 入力 ---------- */
document.addEventListener("input",e=>{
 const id=e.target.id, act=e.target.dataset?.input;
 if(act==="search"){ui.search=e.target.value;const pos=e.target.selectionStart;renderMain();
   const inp=$(".head-search");inp.focus();inp.setSelectionRange(pos,pos);return}
 if(act==="dm-search"){ui.dmSearch=e.target.value;const pos=e.target.selectionStart;renderSidebar();
   const inp=$(".dm-search input");inp.focus();inp.setSelectionRange(pos,pos);return}
 if(id==="composer"){e.target.style.height="auto";e.target.style.height=Math.min(180,e.target.scrollHeight)+"px";return}
 const u=me();
 const map={"pf-name":v=>u.name=v||u.name,"pf-username":v=>u.username=v,"pf-status-text":v=>u.statusText=v,
   "pf-bio":v=>u.bio=v,"pf-activity":v=>u.activity=v,"pf-emoji":v=>u.emoji=v,"pf-g1":v=>u.grad[0]=v,"pf-g2":v=>u.grad[1]=v};
 if(map[id]){map[id](e.target.value);save();renderRail();renderSidebar();renderMain();renderMembers();
   if(id.startsWith("pf-g")){/* プレビューは次回開いた時に反映 */}}
 if(id==="switcher-q"){switcherModal(e.target.value);return}
 if(id==="font-scale"){state.settings.fontScale=+e.target.value;save();render();return}
 if(id==="bg-dim"){state.settings.bgDim=e.target.value/100;save();renderMain()}
 if(id==="accent"){state.settings.accent=e.target.value;save();render()}
});
document.addEventListener("change",e=>{
 const id=e.target.id,u=me(),s=server();
 if(id==="attach-file"&&e.target.files[0])readImage(e.target.files[0],1200,d=>{pushMessage("","me",{image:d});maybeReply()});
 if(id==="pf-status"){u.status=e.target.value;save();render()}
 if(id==="pf-g1"||id==="pf-g2"){settingsModal("profile")}
 if(id==="pf-avatar")readImage(e.target.files[0],512,d=>{u.avatar=d;save();render();settingsModal("profile")});
 if(id==="pf-banner-img")readImage(e.target.files[0],1200,d=>{u.bannerImg=d;save();render();settingsModal("profile")});
 if(id==="bg-img")readImage(e.target.files[0],1600,d=>{state.settings.bgImage=d;save();render();settingsModal("appearance")});
 if(id==="ss-banner-img")readImage(e.target.files[0],1400,d=>{s.bannerImg=d;save();render();toast("バナー画像を設定しました")});
 if(id==="ss-icon-img")readImage(e.target.files[0],512,d=>{s.iconImg=d;save();render();toast("アイコン画像を設定しました")});
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){closeModal();closePopover();ui.editing=null;renderMain();return}
 if(e.target.id==="thread-input"&&e.key==="Enter"&&!e.isComposing){e.preventDefault();
   document.querySelector("[data-action='thread-send']")?.click()}
 if(e.target.id==="composer"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendCurrent()}
 if(e.target.id==="edit-box"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){
   e.preventDefault();const m=currentMessages().find(x=>x.id===ui.editing);
   if(m){m.text=e.target.value;m.edited=true} ui.editing=null;save();renderMain()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();switcherModal()}
});
document.addEventListener("contextmenu",e=>{
 const railBtn=e.target.closest("[data-action='open-server']");
 if(railBtn){e.preventDefault();
   state.view="server";state.activeServer=railBtn.dataset.id;
   const sv=server();if(!allChannels(sv).some(x=>x.id===state.activeChannel))
     state.activeChannel=allChannels(sv).find(x=>x.type!=="voice")?.id;
   save();render();serverSettingsModal()}
});
/* ---------- 演出 ---------- */
function popSound(freq=520){
 if(state.settings.sound===false)return;
 try{const ctx=popSound.ctx||(popSound.ctx=new (window.AudioContext||window.webkitAudioContext)());
  const o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.value=freq;
  g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
  o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.2)}catch(e){}
}
function confetti(){if(state.settings.reduceMotion)return;
 const cv=document.createElement("canvas");cv.id="confetti";document.body.append(cv);
 cv.width=innerWidth;cv.height=innerHeight;const ctx=cv.getContext("2d");
 const colors=["#5865f2","#ec4899","#f0b232","#23a55a","#00c6ff","#ff7a18"];
 const ps=Array.from({length:140},()=>({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*.4,
  w:6+Math.random()*7,h:8+Math.random()*8,vy:2.4+Math.random()*3.4,vx:-1.6+Math.random()*3.2,
  r:Math.random()*Math.PI,vr:-.12+Math.random()*.24,c:colors[Math.floor(Math.random()*colors.length)]}));
 let frames=0;(function tick(){ctx.clearRect(0,0,cv.width,cv.height);
  ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);
   ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()});
  if(++frames<170)requestAnimationFrame(tick);else cv.remove()})();
}
let dragServerId=null;
document.addEventListener("dragstart",e=>{
 const b=e.target.closest("[data-action='open-server']");if(b)dragServerId=b.dataset.id});
document.addEventListener("dragover",e=>{
 const item=e.target.closest(".rail-item");if(!item||!dragServerId)return;e.preventDefault();
 $$(".rail-item").forEach(x=>x.classList.remove("drag-over"));item.classList.add("drag-over")});
document.addEventListener("drop",e=>{
 const b=e.target.closest("[data-action='open-server']");
 if(!b||!dragServerId||b.dataset.id===dragServerId)return;e.preventDefault();
 const from=state.servers.findIndex(x=>x.id===dragServerId);
 const to=state.servers.findIndex(x=>x.id===b.dataset.id);
 const [moved]=state.servers.splice(from,1);state.servers.splice(to,0,moved);
 dragServerId=null;save();render();toast("サーバーの並びを変えました")});
render();
if(!localStorage.getItem("hibiki-welcomed-v2")){
 openModal(`<div class="modal-body"><div class="welcome-hero">
  <div class="logo">💬</div><h2 style="font-size:26px">Hibiki へようこそ</h2>
  <p style="color:var(--muted);margin-top:6px">Discordの亜種サイトです！<br>複数サーバー経営・スレッド・フォーラム・ショップ・クエスト入り</p>
  <div class="feature-grid">
   <div><b>🏠 サーバー無制限</b>左の＋で作成、🧭で探す。ドラッグで並び替え</div>
   <div><b>🌈 名前グラデーション</b>左下⚙️ → プロフィールで色とアニメーション</div>
   <div><b>🖼️ アイコンフレーム</b>ねこみみ・クラウン・レインボーなど12種</div>
   <div><b>🎨 背景カスタム</b>⚙️ → 外観・背景で自分の画像も使える</div>
  </div></div></div>
  <div class="modal-foot" style="justify-content:center">
   <button class="btn" data-action="welcome-close" style="padding:12px 34px;font-size:16px">はじめる 🎉</button></div>`);
}
