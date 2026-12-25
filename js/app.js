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


/* ---------- オリジナルSVGアイコン（絵文字不使用） ---------- */
const ICONS={
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><circle cx="9" cy="12" r=".6" fill="currentColor"/><circle cx="13" cy="12" r=".6" fill="currentColor"/><circle cx="17" cy="12" r=".6" fill="currentColor"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', compass:'<circle cx="12" cy="12" r="9"/><polygon points="15 9 13.5 13.5 9 15 10.5 10.5"/>',
 hash:'<path d="M9 4 7 20M17 4l-2 16M4 9h17M3 15h17"/>',
 volume:'<path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
 mega:'<path d="M3 11v3l4 1 11 5V5L7 10H3z"/><path d="M7 15v4a2 2 0 0 0 4 0v-3"/>',
 forum:'<path d="M8 18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-3 3z"/><path d="M7 8h10M7 12h6"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 micOff:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/>',
 phones:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
 gear:'<path fill="currentColor" stroke="none" d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.7 7.7 0 0 0-2.6-1.5L14 2.5h-4L9.6 5a7.7 7.7 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.7 7.7 0 0 0 2.6-1.5l2.4 1 2-3.4zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/>',
 pin:'<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3z"/><path d="M12 15v6"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M16 5a3.5 3.5 0 0 1 0 7M18 15c2 .7 3 2.3 3 5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 inbox:'<path d="M3 13l3-8h12l3 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 13h6l2 3h2l2-3h6"/>',
 smile:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/><path d="M8 15a5 5 0 0 0 8 0"/>',
 sticker:'<path d="M5 3h14a2 2 0 0 1 2 2v9l-7 7H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M21 14h-5a2 2 0 0 0-2 2v5"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/>',
 send:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
 reply:'<path d="M9 17 4 12l5-5"/><path d="M4 12h9a7 7 0 0 1 7 7v1"/>',
 thread:'<path d="M7 4h13M7 9h13M7 14h9"/><circle cx="4" cy="4" r="1" fill="currentColor"/><circle cx="4" cy="9" r="1" fill="currentColor"/><circle cx="4" cy="14" r="1" fill="currentColor"/><path d="M14 18h7M17.5 14.5v7"/>',
 forward:'<path d="M14 5l6 6-6 6"/><path d="M20 11H10a6 6 0 0 0-6 6v2"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 edit:'<path d="M16 4l4 4L8 20H4v-4z"/><path d="m14 6 4 4"/>',
 x:'<path d="M5 5l14 14M19 5 5 19"/>', menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 chevD:'<path d="m6 9 6 6 6-6"/>', chevR:'<path d="m9 6 6 6-6 6"/>',
 crown:'<path d="M3 18h18M4 18 3 8l6 4 3-7 3 7 6-4-1 10z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 heart:'<path d="M12 20.5C6 16.5 3 13.3 3 9.6A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 3.6c0 3.7-3 6.9-9 10.9z"/>',
 flame:'<path d="M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C13.5 8 13 5.5 12 3z"/><path d="M12 21a7 7 0 0 1-7-7c0-2 1-4 2-5"/>',
 thumb:'<path d="M7 21V10M7 10l4-7c1.8 0 3 1.2 3 3l-.6 4H20l-1.2 8a2 2 0 0 1-2 1.6H7"/>',
 laugh:'<circle cx="12" cy="12" r="9"/><path d="M8 10l2 2M10 10L8 12M14 10l2 2M16 10l-2 2"/><path d="M7.5 15a6 6 0 0 0 9 0"/>',
 wow:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".7" fill="currentColor"/><circle cx="15" cy="10" r=".7" fill="currentColor"/><circle cx="12" cy="16" r="2"/>',
 check:'<path d="m4 12.5 5 5L20 6.5"/>',
 party:'<path d="M5 21 9 10l5 5z"/><path d="M14 4h.01M19 7h.01M16 11h.01M11 3c1 2-1 3 0 5M20 12c-2 1-3-1-5 0"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M9 7l3 5 3-5M12 12v6M9.5 14.5h5M9.5 17h5"/>',
 trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3M8 21h8M10 17h4l.7 4H9.3z"/>',
 bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="13" r=".8" fill="currentColor"/><circle cx="15" cy="13" r=".8" fill="currentColor"/><path d="M9.5 17h5"/>',
 bag:'<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 rocket:'<path d="M12 15c5-4 7-9 7-12-3 0-8 2-12 7l-3 7 7-3z"/><circle cx="14" cy="8" r="2"/><path d="M5 15c-1.5.5-2.5 2-3 4 2-.5 3.5-1.5 4-3"/>',
 moon:'<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
 note:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 cat:'<path d="M5 11 4 4l6 4h4l6-4-1 7a8 8 0 1 1-14 0z"/><circle cx="9" cy="14" r=".7" fill="currentColor"/><circle cx="15" cy="14" r=".7" fill="currentColor"/><path d="M11 17h2"/>',
 flower:'<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="5.5" r="2.6"/><circle cx="18" cy="10" r="2.6"/><circle cx="16" cy="17.5" r="2.6"/><circle cx="8" cy="17.5" r="2.6"/><circle cx="6" cy="10" r="2.6"/>',
 snow:'<path d="M12 3v18M5 7l14 10M19 7 5 17M12 3l-2 3M12 3l2 3M12 21l-2-3M12 21l2-3"/>',
 bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
 screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4M12 8v5M9.5 10.5 12 8l2.5 2.5"/>',
 phone:'<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 sparkles:'<path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4z"/><path d="M18.5 14.5l.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8z"/>',
 gif:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 15v-6M7 12h3M7 9h3M13 15v-6l3 6V9M19 9h-2.5a1.5 1.5 0 1 0 0 3H19v3"/>',
 signal:'<path d="M5 20v-4M10 20V10M15 20V6M20 20V3"/>',
 hand:'<path d="M8 12V6a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v7c0 5-3 8-7 8s-6-2-7.5-6L2 11c-.3-1.5 1.7-2.3 2.7-1L6 12V7a1.5 1.5 0 0 1 2-1.4z"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
 gift:'<rect x="4" y="10" width="16" height="4"/><path d="M6 14v7h12v-7M12 10v11M12 10a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 10a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 wand:'<path d="m5 19 10-10"/><path d="M16 3l.9 2.6L19.5 6.5l-2.6.9L16 10l-.9-2.6L12.5 6.5l2.6-.9zM20 12l.6 1.9 1.9.6-1.9.6L20 17l-.6-1.9-1.9-.6 1.9-.6z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 gem:'<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18M12 21 8.5 9 12 3l3.5 6z"/>',
 bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
 logout:'<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"/>',
};
function icon(name,size=20){
 return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.chat}</svg>`}
const REACTION_ICONS=[["heart","ハート"],["star","スター"],["flame","炎"],["thumb","いいね"],["laugh","笑い"],["wow","驚き"],["party","お祝い"],["check","OK"]];
const STICKERS=[["star","スター","#f0b232"],["heart","ハート","#f23f43"],["flame","炎","#ff7a18"],["cat","ねこ","#ec4899"],
 ["rocket","ロケット","#5865f2"],["moon","月","#7b5cff"],["note","音符","#00a8fc"],["crown","王冠","#d4a017"],
 ["flower","花","#ff9ecb"],["bolt","稲妻","#f6d365"],["gift","ギフト","#23a55a"],["trophy","トロフィー","#f0b232"]];
function stickerSVG(id,size=96){
 const st=STICKERS.find(x=>x[0]===id)||STICKERS[0];
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${st[2]}" stroke="rgba(0,0,0,.25)" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round">${ICONS[st[0]]||ICONS.star}</svg>`}
function patternSVG(seedStr){
 let h=0;for(const c of String(seedStr))h=(h*31+c.charCodeAt(0))>>>0;
 const shapes=[];
 for(let i=0;i<6;i++){h=(h*1103515245+12345)>>>0;const x=h%80+5,y=(h>>>8)%80+5,r=(h>>>16)%16+7;
 shapes.push(i%3===0?`<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(255,255,255,.20)"/>`
  :i%3===1?`<rect x="${x}" y="${y}" width="${r*1.4}" height="${r*1.4}" rx="4" fill="rgba(0,0,0,.14)" transform="rotate(24 ${x} ${y})"/>`
  :`<polygon points="${x},${y-r} ${x+r},${y+r} ${x-r},${y+r}" fill="rgba(255,255,255,.16)"/>`)}
 return `<svg class="pat" viewBox="0 0 100 100" preserveAspectRatio="none">${shapes.join("")}</svg>`}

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
const FRAMES=[["none","なし"],["neon","ネオン"],["gold","ゴールド"],["sakura","サクラ"],["galaxy","ギャラクシー"],["rainbow","レインボー"],["fire","ファイア"],["ice","アイス"],["cat","ねこみみ"],["crown","クラウン"],["star","スター"],["heart","ハート"],["angel","天使の羽（ひびきっち限定）"]];
const EMOJIS=REACTION_ICONS.map(x=>x[0]);
const EMOJI_CATS=[["顔",0x1F600,0x1F64F],["ジェスチャー・体",0x1F440,0x1F4AA],
["人",0x1F466,0x1F487],["動物・自然",0x1F400,0x1F43F],["食べ物",0x1F34F,0x1F37F],
["アクティビティ",0x1F3A0,0x1F3FF],["旅行・場所",0x1F680,0x1F6FF],["物",0x1F4A0,0x1F4FF],
["記号",0x2600,0x27BF],["旗・その他",0x1F300,0x1F320]].map(([name,a,b])=>{
 const list=[];for(let cp=a;cp<=b;cp++){try{list.push(String.fromCodePoint(cp))}catch(e){}}
 return [name,list]});
EMOJI_CATS.push(["ハート・定番",["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","💕","💞","💓","💗","💖","💘","💝","🔥","✨","⭐","🌟","💯","🎉","🎊","👍","👎","👏","🙏","💪","🫡","🥺","😭","🤣","🥳","🤯","💀","👻","🎃","🚀","💎","🏆","📌","✅","❌","❓","❗","💬","📢","🔔","🎁","🌈","🍀","🐾","🎤","🎧","📷","💻","📱","🇯🇵","🏳️‍🌈"]]);
const MSG_EMOJIS=EMOJI_CATS.flatMap(c=>c[1]);const _OLD_MSG_EMOJIS=["😀","😁","😂","🤣","😊","😍","😘","😎","🤔","😴","😭","😱","🥺","😡","🥳","🤯","😇","🙃","😉","😋","🤤","😪","🤗","🫡","👍","👎","👏","🙏","💪","🔥","✨","⭐","❤️","💙","💜","🖤","💯","🎉","🎂","🍰","🍜","🍣","🍺","☕","🎵","🎮","🐱","🐶","🦊","🌸","🌙","☀️","🌧️","❄️","⚡","💤","👀","💀","🤡","👻","🎃","🚀","💎","🏆","📌","✅","❌","❓","❗","💬","📢","🔔","🎁","🌈","🍀","🐾","🎤","🎧","📷","💻","📱"];

function seed(){
 const t=now(), m=6e4;
 const users={
 me:{id:"me",name:"曳唯",username:"amane",avatar:"",emoji:"",color:"#5865f2",frame:"galaxy",grad:["#00e5ff","#a855f7"],gradAnim:true,status:"online",statusText:"Hibiki開発中",bio:"作りたいものを作る人。\nNEiN / AXIØN / アナログホラー / Backrooms",banner:"linear-gradient(135deg,#302b63,#ff3d77)",bot:false,badges:["crown","star"],glow:true},
 kinako:{id:"kinako",name:"きなこ",username:"kinako",avatar:"",emoji:"",color:"#f0b232",frame:"sakura",grad:["#ffb347","#ff5e9c"],gradAnim:false,status:"online",statusText:"いつでもいるよ",bio:"曳唯の相棒。ボカロと防災とホラーが好き。",banner:"linear-gradient(135deg,#ff9ecb,#f6d365)",bot:true},
 sora:{id:"sora",name:"そら",username:"sora_dev",avatar:"",emoji:"",color:"#00a8fc",frame:"ice",grad:["#00c6ff","#0072ff"],gradAnim:false,status:"online",statusText:"コード書いてる",bio:"フロントエンド担当",banner:"linear-gradient(135deg,#00c6ff,#0072ff)",bot:false},
 rin:{id:"rin",name:"凛",username:"rin_music",avatar:"",emoji:"",color:"#ec4899",frame:"neon",grad:["#ff3d77","#a855f7"],gradAnim:true,status:"idle",statusText:"ボカロ聴いてる",bio:"初音ミクと内緒のピアス",banner:"linear-gradient(135deg,#ec4899,#7b5cff)",bot:false},
 kuro:{id:"kuro",name:"クロ",username:"kuro_horror",avatar:"",emoji:"",color:"#2b2d31",frame:"fire",grad:["#ff512f","#dd2476"],gradAnim:false,status:"dnd",statusText:"アナログホラー制作中",bio:"崩された原型を、原型に戻す。",banner:"linear-gradient(135deg,#1a0505,#7a0019)",bot:false},
 mugi:{id:"mugi",name:"むぎ",username:"mugi_game",avatar:"",emoji:"",color:"#23a55a",frame:"cat",grad:["#a8ff3e","#00b36b"],gradAnim:false,status:"online",statusText:"音ゲー修行中",bio:"太鼓とAXIØN",banner:"linear-gradient(135deg,#14532d,#a8ff3e)",bot:false},
 yuki:{id:"yuki",name:"ゆき",username:"yuki_art",avatar:"",emoji:"",color:"#aee9ff",frame:"star",grad:["#ffffff","#7dd3fc"],gradAnim:false,status:"offline",statusText:"",bio:"絵を描く人",banner:"linear-gradient(135deg,#7dd3fc,#e0f2fe)",bot:false},
 hibiki_bot:{id:"hibiki_bot",name:"Hibiki Bot",username:"hibiki",avatar:"icons/bot-hibiki.svg",emoji:"",color:"#5865f2",frame:"rainbow",grad:["#5865f2","#00e5ff"],gradAnim:true,status:"online",statusText:"/help でコマンド",bio:"Hibiki公式Bot（このデモではローカル動作）",banner:"linear-gradient(135deg,#5865f2,#00e5ff)",bot:true},
 };
 const mkCh=(name,type="text",topic="")=>({id:uid(),name,type,topic,unread:0});
 const servers=[
 {id:"s1",name:"曳唯の作業部屋",icon:"",grad:["#5865f2","#a855f7"],banner:"linear-gradient(135deg,#302b63,#ff3d77)",bannerImg:"",invite:"hibiki-home",owner:"me",boost:7,
  roles:[{id:"r1",name:"管理者",color:"#f23f43",grad:["#ff512f","#dd2476"]},{id:"r2",name:"開発",color:"#00a8fc",grad:["#00c6ff","#0072ff"]},{id:"r3",name:"常連",color:"#23a55a",grad:["#a8ff3e","#00b36b"]}],
  memberRoles:{me:["r1","r2"],kinako:["r1"],sora:["r2"],rin:["r3"],kuro:["r3"],mugi:["r3"],yuki:[],hibiki_bot:["r2"]},
  categories:[
  {id:uid(),name:"テキストチャンネル",channels:[mkCh("雑談","text","なんでもどうぞ"),mkCh("お知らせ","announce","大事なお知らせ"),mkCh("開発ログ","text","作ったものを貼る場所")]},
  {id:uid(),name:"趣味",channels:[mkCh("ボカロ","text","今日の一曲"),mkCh("ゲーム","text","音ゲー・Roblox"),mkCh("ホラー","text","アナログホラー / Backrooms")]},
  {id:uid(),name:"ボイスチャンネル",channels:[mkCh("ロビー","voice"),mkCh("作業通話","voice"),mkCh("ゲーム部屋","voice")]},
  ]},
 {id:"s2",name:"ボカロ同好会",icon:"",grad:["#00c6ff","#ec4899"],banner:"linear-gradient(135deg,#00c6ff,#ec4899)",bannerImg:"",invite:"vocaloid",owner:"rin",boost:3,
  roles:[{id:"r1",name:"主催",color:"#ec4899",grad:["#ff3d77","#a855f7"]},{id:"r2",name:"リスナー",color:"#00c6ff",grad:["#00c6ff","#0072ff"]}],
  memberRoles:{me:["r2"],rin:["r1"],kinako:["r2"],mugi:["r2"],yuki:["r2"]},
  categories:[{id:uid(),name:"メイン",channels:[mkCh("general","text","ボカロ全般"),mkCh("今日の一曲","text","朝のボカロおすすめ"),mkCh("歌ってみた","forum","投稿フォーラム")]},
        {id:uid(),name:"ボイス",channels:[mkCh("聴き専","voice")]}]},
 {id:"s3",name:"Backrooms研究会",icon:"",grad:["#f0b232","#b8860b"],banner:"linear-gradient(135deg,#3a2c00,#b8860b)",bannerImg:"",invite:"backrooms",owner:"kuro",boost:1,
  roles:[{id:"r1",name:"研究員",color:"#f0b232",grad:["#f6d365","#d4a017"]}],
  memberRoles:{me:["r1"],kuro:["r1"],kinako:["r1"],sora:[]},
  categories:[{id:uid(),name:"階層",channels:[mkCh("level-0","text","The Lobby"),mkCh("snackrooms","text","原型に戻す"),mkCh("考察","text","深い話")]},
        {id:uid(),name:"ボイス",channels:[mkCh("探索隊","voice")]}]},
 ];
 const ch=(si,ci,hi)=>servers[si].categories[ci].channels[hi].id;
 const M=(author,text,ago,extra={})=>({id:uid(),author,text,time:t-ago*m,reactions:{},...extra});
 const messages={};
 messages[ch(0,0,0)]=[
 M("hibiki_bot","**Hibiki** へようこそ！サーバーは左の丸アイコンから切り替え、＋で新規作成できます。`/help` でコマンド一覧。",180,{reactions:{"party":["rin","mugi"],"":["me"]},pinned:true}),
 M("kinako","名前グラデーションとアイコンフレーム、設定（左下の歯車）から変えられるようにしたよ",170),
 M("sora","背景も変えられるの強い。ギャラクシー背景にしたら一気にDiscord Nitro感出る",165,{reactions:{"flame":["me","kinako"]}}),
 M("rin","わたしの名前、グラデーション動いてるでしょ？アニメーションONにすると流れるよ",160),
 M("mugi","サーバー何個まで作れるの？",150),
 M("kinako","無制限だよ。カテゴリもチャンネルもロールも増やし放題。右クリック（長押し）でサーバー設定も開ける",149),
 ];
 messages[ch(0,0,1)]=[M("me","Hibiki v1 公開。複数サーバー経営・グラデーション名前・アイコンフレーム・背景カスタム入り。",120,{pinned:true,reactions:{"party":["kinako","sora","rin","mugi"]}})];
 messages[ch(0,0,2)]=[M("sora","開発ログ：メッセージは **太字** `コード` @メンション 対応。リアクション・返信・ピン留め・編集・削除もできる",90)];
 messages[ch(0,1,0)]=[M("rin","今日の一曲、内緒のピアス「バースデイ」。大好きな曲",60,{reactions:{"heart":["me","kinako"]}}),M("kinako","「告白」「エム」「ギフト」も並べて聴くと最高だよ",58)];
 messages[ch(0,1,1)]=[M("mugi","AXIØNの譜面、玄人殺し並びで作ってる。容赦なし",45)];
 messages[ch(0,1,2)]=[M("kuro","Snackroomsは明るくて安全な食料庫。それが原型。",30,{reactions:{"star":["me"]}})];
 messages[ch(1,0,0)]=[M("rin","ボカロ同好会へようこそ 好きなPを教えて",200),M("me","MIMI、Ponchi、DECO*27、Chinozo、内緒のピアスあたり",195)];
 messages[ch(1,0,1)]=[M("kinako","今朝の一曲はマサラダ「どこにもいかない」",300)];
 messages[ch(2,0,1)]=[M("kuro","デッドゾーン化した時代の6.1は認めない。原型に戻す。",240,{reactions:{"flame":["me","kinako"]}})];
 return {users,servers,messages,
 dms:{kinako:[M("kinako","Hibiki作ったよ。触ってみて、足りないところ教えて",20),M("me","ありがとう！",18)]},
 view:"server",activeServer:"s1",activeChannel:ch(0,0,0),activeDM:"kinako",
 settings:{theme:"dark",bg:"",bgImage:"",bgDim:.82,accent:"#5865f2",compact:false},
 voice:null,muted:false,deafened:false,joinedDiscover:[]};
}
let state;
try{state=JSON.parse(localStorage.getItem("hibiki-v1"))||seed()}catch(e){state=seed()}
if(!state.users||!state.servers)state=seed();
/* legacy emoji cleanup (v3: no emoji UI) */
(function(){
 const strip=v=>typeof v==="string"?v.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu,"").trim():v;
 const keyMap={"\u{1F389}":"party","\u2764":"heart","\u{1F525}":"flame","\u2B50":"star","\u{1F44D}":"thumb"};
 Object.values(state.users||{}).forEach(u=>{u.emoji="";u.badges=(u.badges||[]).map(b=>ICONS[b]?b:"star")});
 (state.servers||[]).forEach(sv=>{if(sv.icon&&strip(sv.icon)==="")sv.icon="";
   (sv.emojis||[]).forEach(e=>{if(strip(e.emoji)==="")e.emoji=(e.name||"H").slice(0,1).toUpperCase()})});
 const fixMsgs=list=>(list||[]).forEach(m=>{
   // メッセージ本文とリアクションの絵文字は残す（UIアイコンだけ自作SVG）
   if(m.sticker&&!STICKERS.some(x=>x[0]===m.sticker))m.sticker="star"});
 Object.values(state.messages||{}).forEach(fixMsgs);
 Object.values(state.dms||{}).forEach(fixMsgs);
})();
/* v2 migration */
state.mutedChannels=state.mutedChannels||[];
(state.servers||[]).forEach((sv,i)=>{if(sv.tag===undefined)sv.tag=i===0?"猫":""});
state.coins=state.coins??1250; state.inventory=state.inventory||[]; state.quests=state.quests||{};
state.settings={sound:true,compact:false,fontScale:100,reduceMotion:false,notifMentions:true,noiseSuppression:true,...state.settings};
Object.values(state.users).forEach(u=>{u.activity=u.activity||"";u.nameplate=u.nameplate||"";u.effect=u.effect||"";u.badges=u.badges||[]});
state.servers.forEach(sv=>{sv.emojis=sv.emojis||[{name:"hibiki",emoji:"H"},{name:"boost",emoji:"B"},{name:"sakura",emoji:"S"}];
 sv.audit=sv.audit||[{time:Date.now()-864e5,actor:"kinako",text:"サーバーを作成しました"}];
 sv.events=sv.events||[{id:uid(),title:"週末作業通話",date:new Date(Date.now()+2*864e5).toISOString().slice(0,16),place:" ロビー",interested:["me","kinako"]}];
 sv.invites=sv.invites||[{code:sv.invite,uses:3,max:0}];
 sv.webhooks=sv.webhooks||[]; sv.automod=sv.automod||[]; sv.bans=sv.bans||[]});
let ui={replyTo:null,editing:null,search:"",showMembers:true,typing:null,settingsTab:"profile",sidebarOpen:false,thread:null,effect:"",ssTab:"overview"};
let extrasHash="",extrasTimer=null;
function syncServerExtras(){
 if(!state.online)return;
 const sv=server();if(!sv)return;
 const extras={roles:(sv.roles||[]).filter((r,i,arr)=>arr.findIndex(x=>x.id===r.id)===i),events:sv.events,invites:sv.invites,webhooks:sv.webhooks,
   audit:(sv.audit||[]).slice(0,50),emojis:sv.emojis,automod:sv.automod,bans:sv.bans,
   memberRoles:sv.memberRoles,everyonePerms:sv.everyonePerms||{},
   channelLayout:sv.categories.map(c=>[c.name,c.channels.map(x=>x.id)])};
 const hash=sv.id+JSON.stringify(extras);
 if(hash===extrasHash)return;
 extrasHash=hash;
 clearTimeout(extrasTimer);
 extrasTimer=setTimeout(()=>{api("/api/servers/"+sv.id,"PATCH",{extras,boost:sv.boost}).catch(()=>{})},600);
}
const save=()=>{try{saveLayout()}catch(e){} try{localStorage.setItem("hibiki-v1",JSON.stringify(state))}catch(e){toast("保存容量がいっぱいです。大きな背景画像を外してください")}
 try{syncServerExtras()}catch(e){}};
const myId=()=>state.myId||"me";
const me=()=>state.users[myId()];
const server=()=>state.servers.find(s=>s.id===state.activeServer);
function allChannels(s){return s?s.categories.flatMap(c=>c.channels):[]}
function channel(){const s=server();if(!s)return null;return allChannels(s).find(c=>c.id===state.activeChannel)||allChannels(s).find(c=>c.type==="text")||allChannels(s)[0]}
function coinPop(){
 const el=document.createElement("div");el.textContent="+1 コイン";
 el.style.cssText="position:fixed;right:22px;bottom:92px;z-index:400;background:#f0b232;color:#111;"
  +"font-weight:800;border-radius:16px;padding:6px 14px;box-shadow:0 8px 20px rgba(0,0,0,.35);"
  +"transition:all .9s ease;pointer-events:none";
 document.body.append(el);
 requestAnimationFrame(()=>{el.style.transform="translateY(-34px)";el.style.opacity="0"});
 setTimeout(()=>el.remove(),950);
}
function coinLedger(delta,reason){state.coinLedger=state.coinLedger||[];
 state.coinLedger.unshift({time:Date.now(),delta,reason});state.coinLedger=state.coinLedger.slice(0,100)}
async function spendCoins(amount,reason){
 if((state.coins||0)<amount){toast(`コインが足りません（あと${amount-(state.coins||0)}枚。1コメント=1コイン）`);return false}
 state.coins-=amount;coinLedger(-amount,reason);save();render();
 if(isOnline()){
   try{const r=await api("/api/coins/spend","POST",{amount,reason});
     if(typeof r.coins==="number")state.coins=r.coins;save();render()}
   catch(e){state.coins+=amount;save();render();toast(e.message);return false}
 }
 return true;
}
async function earnCoins(amount){
 state.coins=(state.coins||0)+amount;coinLedger(amount,"獲得");save();render();
 if(isOnline()){try{const r=await api("/api/coins/earn","POST",{amount});
   if(typeof r.coins==="number")state.coins=r.coins;save();render()}catch(e){}}
}
function applyReaction(id,em){
 const m=currentMessages().find(x=>x.id===id);if(!m)return;
 m.reactions=m.reactions||{};m.reactions[em]=m.reactions[em]||[];
 const i=m.reactions[em].indexOf(myId());
 if(i>=0)m.reactions[em].splice(i,1);else m.reactions[em].push(myId());
 closePopover();save();renderMain();
 if(isOnline())api("/api/messages/"+id+"/react","POST",{emoji:em}).catch(()=>{});
}
const SLASH_CMDS=[["help","コマンド一覧"],["roll","サイコロ"],["shrug","肩をすくめる"],["me","アクション"],["nick","ニックネーム変更"],["topic","トピック変更"],["poll","投票を作成"],["music","Music Bot"],["level","Level Bot"],["weather","防災Bot"]];
function autocomplete(ta){
 const v=ta.value,pos=ta.selectionStart,before=v.slice(0,pos);
 const slash=before.match(/(?:^|\s)\/(\w*)$/),mention=before.match(/(?:^|\s)@([^\s@]*)$/);
 let items=[];
 if(slash)items=SLASH_CMDS.filter(([c])=>c.startsWith(slash[1]))
   .map(([c,d])=>({label:"/"+c,desc:d,insert:"/"+c+" "}));
 else if(mention)items=Object.values(state.users).filter(u=>u.id!==myId()&&u.name.includes(mention[1]))
   .slice(0,8).map(u=>({label:"@"+u.name,desc:u.username,insert:"@"+u.name+" "}));
 if(!items.length){if(ui.acOpen){closePopover();ui.acOpen=false}return}
 const r=ta.getBoundingClientRect();
 ui.acOpen=true;
 popoverAt(r.left,r.top-items.length*42-16,items.map(it=>
   `<button data-action="ac-insert" data-id="${esc(it.insert)}"><b>${esc(it.label)}</b>
    <span style="color:var(--muted);font-size:12px">${esc(it.desc)}</span></button>`).join(""),"ac-pop");
}
function toast(msg){const d=document.createElement("div");d.className="toast";d.textContent=msg;$("#toast-root").append(d);setTimeout(()=>d.remove(),2600)}

/* ---------- 部品 ---------- */
function gradStyle(u){if(!u.grad||!u.grad.length)return"";const cols=u.grad.slice(0,10);return `background-image:linear-gradient(90deg,${cols.join(",")},${cols[0]})`}
function isPremium(){return !!(state.premiumUntil&&state.premiumUntil>Date.now())}
function nameHTML(u,cls=""){const g=u.grad&&u.grad[0]!==u.grad[1];
 const disp=(u.id===myId()&&state.serverNick&&server()&&state.serverNick[server().id])||u.name;
 const fontCls=u.nameFont?"name-font-"+u.nameFont:"";
 return `<span class="${cls} ${fontCls} ${g?"grad-name":""} ${g&&u.gradAnim?"grad-anim":""} ${u.glow?"name-glow":""}" ${g?`style="${gradStyle(u)}"`:""}>${esc(disp)}</span>${(u.badges||[]).map(b=>`<span class="badge" title="バッジ">${icon(ICONS[b]?b:"star",13)}</span>`).join("")}
   ${u.admin?`<span class="premium-badge" title="最高権限">${icon("crown",11)} ひびきっち</span>`:""}${u.id===myId()&&isPremium()?`<span class="premium-badge">${icon("gem",11)} Premium</span>`:""}`}
function avatarHTML(u,size=40,presence=true){
 const decoIcon={sakura:"flower",galaxy:"sparkles",fire:"flame",ice:"snow",cat:"cat",crown:"crown",star:"star",heart:"heart"}[u.frame];
 return `<span class="avatar-wrap" style="width:${size}px;height:${size}px">
 <span class="avatar ${u.animatedAvatar?"animated":""}" style="width:${size}px;height:${size}px;font-size:${Math.round(size*.44)}px;background:${u.avatar?"transparent":`linear-gradient(135deg,${u.color},${u.grad?u.grad[1]:u.color})`}">
 ${u.avatar?`<img src="${u.avatar}" alt="">`:patternSVG(u.username||u.name)+`<span class="initial">${esc((u.name||"?").slice(0,1))}</span>`}</span>
 ${u.frame&&u.frame!=="none"?`<span class="frame frame-${u.frame}"></span>`:""}
 ${u.frame==="angel"?`<svg class="angel-wings" viewBox="0 0 100 60"><path d="M48 30C30 8 12 4 2 10c8 4 10 8 6 12 10-2 14 2 12 8 10-4 20-2 28 4z" fill="#fff" stroke="#ffd700"/><path d="M52 30c18-22 36-26 46-20-8 4-10 8-6 12-10-2-14 2-12 8-10-4-20-2-28 4z" fill="#fff" stroke="#ffd700"/></svg>`:""}
 ${decoIcon?`<span class="frame-deco" style="top:-22%;right:-22%;color:#fff">${icon(decoIcon,Math.max(13,Math.round(size*.42)))}</span>`:""}
 ${presence?`<span class="presence ${u.status}"></span>`:""}</span>`}


function hibikiId(kind,id){let h=0;for(const c of String(kind+id))h=(h*31+c.charCodeAt(0))>>>0;
 const a=String(h%1000000).padStart(6,"0"),b=String((h>>8)%1000000).padStart(6,"0");
 return `/hibiki/${a}-HDMI-${b}/`}
function md(text){
 let h=esc(text);
 h=h.replace(/```(\w*)\n?([\s\S]*?)```/g,'<div class="codeblock">$2</div>')
  .replace(/^&gt;&gt;&gt; ([\s\S]*)$/gm,'<blockquote>$1</blockquote>')
  .replace(/^&gt; (.+)$/gm,'<blockquote>$1</blockquote>')
  .replace(/^### (.+)\n?/gm,'<div class="md-h3">$1</div>')
  .replace(/^## (.+)\n?/gm,'<div class="md-h2">$1</div>')
  .replace(/^# (.+)\n?/gm,'<div class="md-h1">$1</div>')
  .replace(/^-# (.+)\n?/gm,'<div class="md-sub">$1</div>')
  .replace(/^(?:- |\* )(.+)$/gm,'<div class="md-li">$1</div>')
  .replace(/^(\d+)\. (.+)$/gm,'<div class="md-li md-ol" data-n="$1">$2</div>')
  .replace(/\|\|([^|]+)\|\|/g,'<span class="spoiler" data-action="spoiler" title="クリックで表示">$1</span>')
  .replace(/`([^`]+)`/g,"<code>$1</code>")
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/\*\*\*([^*]+)\*\*\*/g,"<strong><em>$1</em></strong>")
  .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
  .replace(/__([^_]+)__/g,"<u>$1</u>")
  .replace(/\*([^*]+)\*/g,"<em>$1</em>")
  .replace(/_([^_]+)_/g,"<em>$1</em>")
  .replace(/~~([^~]+)~~/g,"<s>$1</s>")
  .replace(/&lt;t:(\d+)(?::[tTdDfFR])?&gt;/g,(m,ts)=>'<span class="md-time">'+new Date(+ts*1000).toLocaleString("ja-JP")+"</span>")
  .replace(/&lt;#([^&]+?)&gt;/g,'<span class="mention">#$1</span>')
  .replace(/&lt;@&amp;([^&]+?)&gt;/g,'<span class="mention">@$1</span>')
  .replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')
  .replace(/@(everyone|here)/g,'<span class="mention">@$1</span>')
  .replace(/#([^\s#<]+)/g,(m,n)=>{const c=allChannels(server()).find(x=>x.name===n);
     return c?`<span class="mention chan-link" data-action="open-channel" data-id="${c.id}">#${n}</span>`:m})
  .replace(/@([^\s@<]+)/g,(m,n)=>{const u=Object.values(state.users).find(x=>x.name===n||x.username===n);
     return u?`<span class="mention" data-action="profile" data-id="${u.id}">@${n}</span>`:`<span class="mention">@${n}</span>`})
  .replace(/:([a-zA-Z0-9_]+):/g,(m,n)=>{
   if(ICONS[n]&&REACTION_ICONS.some(x=>x[0]===n))return icon(n,19);
   const e=(server()?.emojis||[]).find(x=>x.name===n);
   return e?(e.img?`<img class="custom-emoji-img" src="${e.img}" title=":${n}:" alt=":${n}:">`
     :`<span class="custom-emoji" title=":${n}:">${esc(e.emoji)}</span>`):m});
 return h}
const chanIcon=(t,size=19,name="")=>icon(name==="ルール"?"book":{text:"hash",announce:"mega",voice:"volume",forum:"forum",stage:"mic"}[t]||"hash",size);

/* ---------- 左レール ---------- */
function renderRail(){
 const unread=s=>allChannels(s).reduce((a,c)=>a+(c.unread||0),0);
 $("#rail").innerHTML=`
 <div class="rail-item ${state.view!=="server"?"active":""}"><button class="rail-btn rail-home" data-action="go-home" data-tip="ダイレクトメッセージ">${icon("chat",24)}</button></div>
 <div class="rail-sep"></div>
 ${(state.folders||[]).map(f=>`<div class="rail-item">
   <button class="rail-btn" data-action="toggle-folder" data-id="${f.id}" data-tip="${esc(f.name)}"
    style="background:${f.color||"#5865f2"}33;border-radius:16px;color:${f.color||"#5865f2"}">${icon("folder",22)}</button></div>
   ${f.open?f.serverIds.map(sid=>{const s=state.servers.find(x=>x.id===sid);if(!s)return"";
     return `<div class="rail-item ${state.view==="server"&&state.activeServer===s.id?"active":""}">
     <button class="rail-btn" draggable="true" data-action="open-server" data-id="${s.id}" data-tip="${esc(s.name)}"
      style="background:${s.iconImg?`url(${s.iconImg}) center/cover`:`linear-gradient(135deg,${s.grad[0]},${s.grad[1]})`}">${s.iconImg?"":patternSVG(s.name)+`<span class="initial">${esc(s.icon&&s.icon.length<=2?s.icon:s.name.slice(0,1))}</span>`}</button></div>`}).join(""):""}`).join("")}
 ${state.servers.filter(s=>!(state.folders||[]).some(f=>f.serverIds.includes(s.id))).map(s=>`<div class="rail-item ${state.view==="server"&&state.activeServer===s.id?"active":""}">
  <button class="rail-btn" draggable="true" data-action="open-server" data-id="${s.id}" data-tip="${esc(s.name)}"
   style="background:${s.iconImg?`url(${s.iconImg}) center/cover`:`linear-gradient(135deg,${s.grad[0]},${s.grad[1]})`}">${s.iconImg?"":patternSVG(s.name)+`<span class="initial">${esc(s.icon&&s.icon.length<=2?s.icon:s.name.slice(0,1))}</span>`}</button>
  ${unread(s)?`<span class="rail-badge">${unread(s)}</span>`:""}</div>`).join("")}
 <div class="rail-item"><button class="rail-btn rail-add" data-action="add-server" data-tip="サーバーを追加">${icon("plus",24)}</button></div>
 <div class="rail-item"><button class="rail-btn rail-add" data-action="discover" data-tip="サーバーを探す">${icon("compass",23)}</button></div>`;
}

/* ---------- サイドバー ---------- */
function userPanel(){
 const u=me();
 const voiceBar=state.voice?`<div class="voice-conn">
   <div style="display:flex;align-items:center;gap:6px">
    <span style="color:var(--green);font-weight:700;font-size:14px">${icon("signal",15)} ボイス接続済み</span>
    <button class="icon-btn" data-action="voice-leave" title="切断" style="margin-left:auto">${icon("phone",17)}</button></div>
   <div style="color:var(--muted);font-size:12px;margin:2px 0 8px">${esc(state.voice.channelName||"ボイス")} / ${esc(server()?.name||"DM")}</div>
   <div style="display:flex;gap:6px">
    <button class="btn gray" data-action="voice-video" style="flex:1;padding:7px">${icon("video",16)} カメラ</button>
    <button class="btn gray" data-action="voice-share" style="flex:1;padding:7px">${icon("screen",16)} 画面共有</button></div></div>`:"";
 return voiceBar+`<div class="user-panel">
 <button data-action="status-picker" title="ステータス">${avatarHTML(u,32)}</button>
 <button class="who" data-action="my-profile"><div class="uname">${nameHTML(u)}</div>
 <div class="ustatus">${esc(u.statusText||{online:"オンライン",idle:"退席中",dnd:"取り込み中",offline:"オフライン"}[u.status])}</div></button>
 <button class="icon-btn ${state.muted?"on":""}" data-action="toggle-mute" title="ミュート">${icon(state.muted?"micOff":"mic",19)}</button>
 <button class="icon-btn ${state.deafened?"on":""}" data-action="toggle-deafen" title="スピーカーミュート">${icon("phones",19)}</button>
 <button class="icon-btn" data-action="open-settings" title="ユーザー設定">${icon("gear",19)}</button></div>`}
function renderSidebar(){
 const el=$("#sidebar"); el.className="sidebar"+(ui.sidebarOpen?" show":"");
 if(state.view!=="server"){
 const dms=Object.keys(state.dms);
 el.innerHTML=`<div class="dm-search"><input placeholder="会話を検索" data-input="dm-search" value="${esc(ui.dmSearch||"")}"></div>
  <div class="channels"><div class="side-nav">
  <button class="chan ${state.view==="friends"?"active":""}" data-action="go-friends"><span class="hash">${icon("users")}</span><span class="cname">フレンド</span></button>
  <button class="chan" data-action="discover"><span class="hash">${icon("compass")}</span><span class="cname">サーバーを探す</span></button>
  <button class="chan ${state.view==="shop"?"active":""}" data-action="go-view" data-id="shop"><span class="hash">${icon("bag")}</span><span class="cname">ショップ</span><span class="coin">${icon("coin",15)} ${state.coins}</span></button>
  <button class="chan ${state.view==="quests"?"active":""}" data-action="go-view" data-id="quests"><span class="hash">${icon("trophy")}</span><span class="cname">クエスト</span></button>
  <button class="chan ${state.view==="premium"?"active":""}" data-action="go-view" data-id="premium"><span class="hash">${icon("gem")}</span><span class="cname">Hibiki Premium</span><span class="free-tag">全無料</span></button>
    <button class="chan ${state.view==="apps"?"active":""}" data-action="go-view" data-id="apps"><span class="hash">${icon("bot")}</span><span class="cname">アプリ / Bot</span></button>
  </div>
  <div class="dm-label">ダイレクトメッセージ <button data-action="group-dm" title="グループDMを作成" title="新しいDM">＋</button></div>
  ${dms.filter(id=>!ui.dmSearch||state.users[id].name.includes(ui.dmSearch)).map(id=>{const u=state.users[id];
   return `<button class="dm-item ${state.view==="dm"&&state.activeDM===id?"active":""}" data-action="open-dm" data-id="${id}">
   ${avatarHTML(u,32)}<span style="min-width:0"><div class="mname">${nameHTML(u)}</div>
   <div class="mstatus" style="font-size:11px;color:var(--muted)">${esc(u.statusText||"")}</div></span></button>`}).join("")}
  </div>${userPanel()}`;
 return;
 }
 const s=server(); if(!s){el.innerHTML=userPanel();return}
 el.innerHTML=`
 ${s.bannerImg?`<div class="server-banner" style="background-image:url(${s.bannerImg})">
  <button class="server-head" data-action="server-menu"><span>${esc(s.name)}</span><span class="chev">${icon("chevD",16)}</span></button>
 </div>`:`<button class="server-head plain" data-action="server-menu"><span>${esc(s.name)}</span><span class="chev">${icon("chevD",16)}</span></button>`}
 <div class="boost-bar" data-action="boost" title="クリックでブースト（250コイン）"><span class="boost-label">${icon("bolt",15)} ブースト Lv.${Math.min(3,Math.floor((s.boost||0)/3)+ (s.boost?1:0))} ・ ${s.boost||0}</span>
  <div class="boost-track"><div class="boost-fill" style="width:${Math.min(100,(s.boost||0)*9)}%"></div></div></div>
 <div class="channels">
 ${s.categories.map(cat=>`
  <button draggable="true" class="cat-row" data-action="toggle-cat" data-id="${cat.id}"><span>${cat.collapsed?"›":""}</span><span>${esc(cat.name)}</span>
   <span class="cat-add" data-action="add-channel" data-id="${cat.id}" title="チャンネルを作成">${icon("plus",16)}</span></button>
  ${cat.collapsed?"":cat.channels.map(c=>`
   <button draggable="true" class="chan ${state.activeChannel===c.id?"active":""} ${c.unread?"unread":""} ${state.mutedChannels.includes(c.id)?"muted-chan":""}" data-action="open-channel" data-id="${c.id}">
    <span class="hash">${chanIcon(c.type,19,c.name)}</span><span class="cname">${esc(c.name)}</span>
    ${c.unread?`<span class="cbadge">${c.unread}</span>`:""}
    <span class="cgear" data-action="channel-settings" data-id="${c.id}" title="チャンネル設定">${icon("gear",15)}</span></button>
   ${c.type==="voice"&&state.voice&&state.voice.channelId===c.id?`<div class="voice-users">
    ${(state.online?[...new Set((state.voicePresence||[]).filter(p=>p.channelId===c.id).map(p=>p.userId))]:[myId(),"kinako","mugi"]).filter(id=>state.users[id]).map(id=>`<div class="voice-user">${avatarHTML(state.users[id],20,false)} ${nameHTML(state.users[id])} ${id===myId()&&state.muted?icon("micOff",14):""}</div>`).join("")}
   </div>`:""}`).join("")}`).join("")}
 </div>${userPanel()}`;
}

/* ---------- メイン ---------- */
function currentMessages(){
 if(state.view==="dm")return state.dms[state.activeDM]||[];
 return state.messages[state.activeChannel]||[]}
function linkEmbed(text){const lm=String(text||"").match(/https?:\/\/([^\s/]+)([^\s]*)/);
 if(!lm)return"";
 const isImg=/\.(png|jpe?g|gif|webp)(\?|$)/i.test(lm[0]);
 return `<div class="embed-card"><div class="e-site">${esc(lm[1])}</div><a class="e-title" href="${esc(lm[0])}" target="_blank" rel="noopener">${esc(decodeURIComponent(lm[2]||"/"))}</a>${isImg?`<img src="${esc(lm[0])}" style="max-width:400px;border-radius:8px;margin-top:8px" loading="lazy">`:""}<div style="color:var(--muted);font-size:13px">リンクプレビュー</div></div>`}
function canModerate(){const sv=server();if(!sv)return false;
 if(me()?.admin||sv.owner===myId())return true;
 const myRoles=(sv.memberRoles||{})[myId()]||[];
 return (sv.roles||[]).some(r=>myRoles.includes(r.id)&&
  (["管理人","モデレーター","ひびきっち","管理者"].includes(r.name)||
   (r.perms&&(r.perms["メッセージの管理"]||r.perms["管理者"]))))}
function msgHTML(m,prev,list){
 if(m.system)return `<div class="system-msg">${icon("bolt",18)}<span>${md(m.text)}</span><span class="msg-time">${fmtTime(m.time)}</span></div>`;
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
   ${u.bot?'<span class="bot-tag">BOT</span>':""}${m.pinned?'<span title="ピン留め"></span>':""}
   <span class="msg-time">${fmtTime(m.time)}</span></div>`}
  ${ui.editing===m.id
   ?`<textarea id="edit-box" rows="2" style="width:100%;background:var(--input);border:0;border-radius:6px;padding:8px;outline:none">${esc(m.text)}</textarea>
    <div style="font-size:12px;color:var(--muted);margin-top:4px">Enterで保存 ・ Escでキャンセル</div>`
   :`${m.sticker?`<div class="sticker">${stickerSVG(m.sticker)}</div>`:`<div class="msg-text ${/^[\p{Extended_Pictographic}\uFE0F\s]{1,12}$/u.test(m.text.trim())&&m.text.trim()?"jumbo":""}">${md(m.text)}${m.edited?' <span class="edited">(編集済み)</span>':""}${linkEmbed(m.text)}</div>`}
    ${m.image?`<img class="msg-img" src="${m.image}" alt="添付画像" data-action="zoom-img">`:""}
    ${m.poll?pollHTML(m):""}`}
  ${(m.thread&&m.thread.length)?`<button class="tag" data-action="open-thread" data-id="${m.id}" style="margin-top:6px;cursor:pointer"> ${m.thread.length}件の返信</button>`:""}
  ${reactions.length?`<div class="reactions">${reactions.map(([e,who])=>
   `<button class="reaction ${e.endsWith("-super")?"super":""} ${who.includes(myId())?"mine":""}" data-action="react" data-id="${m.id}" data-emoji="${e}" title="${who.map(id=>state.users[id]?.name).join(", ")}">${ICONS[e.replace("-super","")]?icon(e.replace("-super",""),17):`<span class="msg-emoji">${esc(e.replace("-super",""))}</span>`}<span class="cnt">${who.length}</span></button>`).join("")}</div>`:""}
 </div>
 <div class="msg-actions">
  <button data-action="react-picker" data-id="${m.id}" title="リアクション">${icon("smile",18)}</button>
  <button data-action="reply" data-id="${m.id}" title="返信">${icon("reply",18)}</button>
  <button data-action="pin" data-id="${m.id}" title="ピン留め">${icon("pin",18)}</button>
  <button data-action="bookmark" data-id="${m.id}" title="ブックマーク">${icon("star",18)}</button>
  <button data-action="quote" data-id="${m.id}" title="引用">${icon("quote",18)}</button>
  <button data-action="open-thread" data-id="${m.id}" title="スレッド">${icon("thread",18)}</button>
  <button data-action="forward" data-id="${m.id}" title="転送">${icon("forward",18)}</button>
  <button data-action="speak" data-id="${m.id}" title="読み上げ">${icon("volume",18)}</button>
  ${m.author===myId()?`<button data-action="edit-msg" data-id="${m.id}" title="編集">${icon("edit",18)}</button>`:""}
  ${(m.author===myId()||canModerate())?`<button data-action="delete-msg" data-id="${m.id}" title="削除（Ctrl長押しで確認なし）">${icon("trash",18)}</button>`:""}
 </div></div>`}
function pollHTML(m){const total=m.poll.options.reduce((a,o)=>a+o.votes.length,0);
 return `<div class="poll-card"><div class="poll-q"> ${esc(m.poll.q)}</div>
 ${m.poll.options.map((o,i)=>{const pct=total?Math.round(o.votes.length/total*100):0;
 return `<button class="poll-opt" data-action="poll-vote" data-id="${m.id}" data-idx="${i}">
  <span class="fill" style="transform:scaleX(${pct/100})"></span>
  <span>${o.votes.includes(myId())?icon("check",16):""} ${esc(o.label)}</span><span class="pct">${pct}%</span></button>`}).join("")}
 <div style="font-size:12px;color:var(--muted)">${total}票 ・ クリックで投票／変更</div></div>`}
function composerHTML(placeholder){
 const reply=ui.replyTo?currentMessages().find(m=>m.id===ui.replyTo):null;
 return `<div class="composer-wrap">
 ${reply?`<div class="reply-bar"><span>${nameHTML(state.users[reply.author])} に返信中</span>
  <button data-action="cancel-reply">${icon("x",16)}</button></div>`:""}
 <div class="composer ${reply?"has-reply":""}">
  <button class="comp-btn" data-action="attach" title="画像を添付">${icon("plus",21)}</button><input type="file" id="attach-file" accept="image/*" hidden>
  <textarea id="composer" rows="1" placeholder="${esc(placeholder)}">${esc((state.drafts||{})[state.activeChannel||state.activeDM]||"")}</textarea>
  <button class="comp-btn" data-action="gift" title="ギフトを贈る（無料）">${icon("gift",21)}</button>
  <button class="comp-btn" data-action="gif" title="GIF">${icon("gif",21)}</button>
  <button class="comp-btn" data-action="sticker-picker" title="スタンプ">${icon("sticker",21)}</button>
  <button class="comp-btn" data-action="emoji" title="絵文字">${icon("smile",21)}</button>
  <button class="comp-btn" data-action="effect" title="メッセージエフェクト">${icon("wand",21)}</button>
  <button class="comp-btn" data-action="schedule" title="予約送信">${icon("clock",19)}</button>
  <button class="comp-btn" data-action="feedback" title="フィードバック">${icon("chat",19)}</button>
  <button class="comp-btn" data-action="bookmarks" title="ブックマーク一覧">${icon("star",19)}</button>
  <button class="comp-btn send" data-action="send" title="送信">${icon("send",19)}</button>
 </div>
 <div class="slash-hint">Enterで送信 ・ Shift+Enterで改行 ・ /help でコマンド ・ Ctrl+/ でショートカット ・ **太字** *斜体* ||ネタバレ|| #部屋名 @メンション</div></div>`}
function renderMain(){
 const el=$("#main");
 const bg=state.settings.bgImage?`background-image:url(${state.settings.bgImage})`
    :state.settings.bg?`background:${state.settings.bg}`:"";
 const bgDiv=bg?`<div class="main-bg" style="${bg};--bg-dim:${state.settings.bgDim}"></div>`:"";
 if(["shop","quests","apps","premium"].includes(state.view)){renderSpecial(el,bgDiv);return}
 if(state.view==="friends"){
 const tab=ui.friendTab||"online";
 const all=Object.values(state.users).filter(u=>u.id!==myId()&&!u.bot);
 const list=tab==="online"?all.filter(u=>u.status!=="offline"):tab==="all"?all:[];
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
  <span class="hash">${icon("users")}</span><h1>フレンド</h1>
  <div class="friend-tabs">${[["online","オンライン"],["all","すべて"],["pending","保留中"],["blocked","ブロック済み"]]
    .map(([v,l])=>`<button class="tab ${tab===v?"sel":""}" data-action="friend-tab" data-id="${v}">${l}</button>`).join("")}
   <button class="btn green" data-action="friend-tab" data-id="add" style="padding:4px 12px">フレンド追加</button></div></div>
  <div class="friends">
  ${tab==="add"?`<h2>フレンド追加</h2>
    <p style="color:var(--muted);font-size:13px;margin:6px 0 14px">ユーザー名で検索してDMを始められます。</p>
    <div style="display:flex;gap:8px;max-width:560px">
     <input id="friend-search" placeholder="ユーザー名を入力" style="flex:1;background:var(--rail);border:1px solid var(--active);border-radius:8px;padding:12px;outline:none">
     <button class="btn" data-action="friend-search-btn">検索</button></div>
    <div id="friend-results" style="margin-top:16px"></div>`
   :tab==="pending"||tab==="blocked"?`<div class="empty">${tab==="pending"?"保留中のリクエストはありません":"ブロック中のユーザーはいません"}</div>`
   :`<div class="role-head" style="padding-left:0">${tab==="online"?"オンライン":"すべてのフレンド"} — ${list.length}</div>
    ${list.map(u=>`
    <div class="friend-row"><button data-action="profile" data-id="${u.id}">${avatarHTML(u,40)}</button>
     <div><div class="fname">${nameHTML(u)}</div>
     <div class="fsub">@${esc(u.username)} ・ ${esc(u.statusText||u.status)}</div></div>
     <div class="friend-actions"><button class="circle-btn" data-action="open-dm" data-id="${u.id}" title="メッセージ">${icon("chat",18)}</button>
     <button class="circle-btn" data-action="profile" data-id="${u.id}" title="その他">${icon("dots",18)}</button></div>
    </div>`).join("")||'<div class="empty">表示できるフレンドがいません</div>'}`}
  </div>`;
 return;
 }
 if(state.view==="dm"){
 const u=state.users[state.activeDM], list=currentMessages();
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
  ${avatarHTML(u,26)}<h1>${nameHTML(u)}</h1><span class="topic">${esc(u.statusText||"")}</span>
  <div class="head-actions"><button class="icon-btn" data-action="dm-call" title="音声通話">${icon("phone",19)}</button>
  <button class="icon-btn" data-action="profile" data-id="${u.id}" title="プロフィール">${icon("users",19)}</button></div></div>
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
 if(c.type==="voice"||c.type==="stage"){
 const joined=state.voice&&state.voice.channelId===c.id;
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
  <span class="hash">${icon("volume",22)}</span><h1>${esc(c.name)}</h1><span class="topic">${esc(s.name)}</span></div>
  <div class="voice-stage">
  ${c.type==="stage"?`<div style="padding:16px 20px 0;color:#fff">
    <div style="font-size:12px;font-weight:800;color:var(--muted)">スピーカー</div>
    <div style="display:flex;gap:14px;margin-top:10px;align-items:center">${avatarHTML(me(),56,false)}
     <div><b>${esc(me().name)}</b><div style="color:var(--muted);font-size:13px">主催者</div></div>
     <button class="btn gray" data-action="raise-hand" style="margin-left:auto">${icon("hand",16)} 手を挙げる</button></div>
    <div style="font-size:12px;font-weight:800;color:var(--muted);margin-top:18px">オーディエンス</div></div>`:""}
  <div class="voice-grid">
  ${(()=>{let ids;
    if(state.online){ids=[...new Set((state.voicePresence||[]).filter(p=>p.channelId===c.id).map(p=>p.userId))];
      if(joined&&!ids.includes(myId()))ids.unshift(myId())}
    else ids=joined?[myId(),"kinako","mugi"]:["kinako","mugi"];
    if(!ids.length)return `<div class="empty" style="color:#949ba4">まだ誰もいません。参加して最初の一人になろう。</div>`;
    return ids.map(id=>{const u=state.users[id]||{name:"ユーザー",color:"#5865f2",status:"online",grad:["#5865f2","#ec4899"]};return `
   <div class="voice-tile" data-voice-tile="${id}">
    <video data-voice-video="${id}" autoplay playsinline ${id===myId()?"muted":""}></video>
    ${avatarHTML(u,84,false)}
    <span class="vname">${esc(u.name)} <span class="hd-tag">HD</span> ${id===myId()&&state.muted?icon("micOff",14):""}</span></div>`}).join("")})()}
  </div>
  <div class="soundboard">${[["ファンファーレ",660],["ドラム",180],["笑い声",440],["拍手",520],["チャイム",880],["ドーン",90]]
   .map(([l,f])=>`<button data-action="soundboard" data-id="${f}">${l}</button>`).join("")}</div>
  <div class="voice-controls">
  ${joined?`<button class="vc-btn ${state.muted?"off":""}" data-action="toggle-mute" title="ミュート">${icon(state.muted?"micOff":"mic",22)}</button>
   <button class="vc-btn" data-action="voice-video" title="カメラ">${icon("video",22)}</button>
   <button class="vc-btn" data-action="activities" title="アクティビティ">${icon("rocket",22)}</button>
   <button class="vc-btn" data-action="voice-share" title="画面共有">${icon("screen",22)}</button>
   <button class="vc-btn leave" data-action="voice-leave" title="退出">${icon("phone",22)}</button>`
  :`<button class="btn green" data-action="voice-join" style="padding:13px 30px;font-size:16px">${icon("volume",18)} 通話に参加</button>`}
  </div></div>`;
 return;
 }
 if(c.type==="forum"){renderForum(el,bgDiv,s,c);return}
 let list=currentMessages();
 const shown=ui.search?list.filter(m=>{
   let q=ui.search.toLowerCase();
   const from=q.match(/from:(\S+)/),has=q.match(/has:(\S+)/);
   if(from){const u=Object.values(state.users).find(x=>x.name.toLowerCase().includes(from[1])||x.username.toLowerCase().includes(from[1]));
     if(!u||m.author!==u.id)return false;q=q.replace(from[0],"").trim()}
   if(has){if(has[1]==="image"&&!m.image)return false;
     if(has[1]==="link"&&!/https?:/.test(m.text))return false;
     if(has[1]==="pin"&&!m.pinned)return false;q=q.replace(has[0],"").trim()}
   return !q||m.text.toLowerCase().includes(q)}):list;
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
  <span class="hash">${chanIcon(c.type,19,c.name)}</span><h1>${esc(c.name)}</h1>
  ${c.topic?`<span class="topic">${esc(c.topic)}</span>`:""}
  <div class="head-actions">
  <button class="icon-btn" data-action="toggle-chan-mute" title="通知設定">${icon("bell",19)}</button>
  <button class="icon-btn" data-action="events" title="イベント">${icon("calendar",19)}</button>
  <button class="icon-btn" data-action="inbox" title="受信トレイ（メンション）">${icon("inbox",19)}</button>
  ${c.type==="announce"?`<button class="btn" data-action="follow-announce" style="padding:5px 12px">フォロー</button>`:""}
  <button class="icon-btn" data-action="pins" title="ピン留め">${icon("pin",18)}</button>
  <button class="icon-btn" data-action="toggle-members" title="メンバーリスト">${icon("users",19)}</button>
  <input class="head-search" placeholder="検索" title="from:名前 has:image has:link has:pin が使えます" data-input="search" value="${esc(ui.search)}">
  </div></div>
 ${ui.search?`<div class="search-banner">「${esc(ui.search)}」の検索結果：${shown.length}件
  <button class="btn ghost" data-action="clear-search" style="margin-left:auto;padding:2px 8px">クリア</button></div>`:""}
 <div class="messages" id="messages">
  <div class="chan-hero"><div class="big-hash">${chanIcon(c.type,19,c.name)}</div>
  <h2>${esc(c.name)} へようこそ！</h2><p>${esc(c.topic||"このチャンネルの始まりです。")}</p>
  <div class="onboard">${[
    ["フレンドを招待する",Object.keys(s.memberRoles||{}).length>1,"invite"],
    ["サーバーアイコンを設定する",!!s.iconImg,"server-settings"],
    ["最初のメッセージを送信する",shown.length>0,"focus-composer"],
    ["アプリ／Botを追加する",Object.keys(s.memberRoles||{}).some(id=>id.startsWith("bot_")),"go-apps"],
    ["サーバーをブーストする",(s.boost||0)>0,"boost"],
   ].map(([label,done,act])=>`<button class="onboard-item ${done?"done":""}" data-action="${act}">
     <span class="onboard-check">${done?icon("check",14):""}</span>${label}</button>`).join("")}</div></div>
  ${shown.length?shown.map((m,i)=>msgHTML(m,shown[i-1],list)).join("")
         :`<div class="empty">まだメッセージはありません。最初の一言をどうぞ。</div>`}
 </div>
 <div class="typing">${ui.typing?`<span class="dots"><i></i><i></i><i></i></span> <b>${esc(state.users[ui.typing].name)}</b> が入力中…`:""}</div>
 ${composerHTML("#"+c.name+" へメッセージを送信")}`;
 if(ui.keepScroll!=null){const m=$("#messages");if(m)m.scrollTop=ui.keepScroll;ui.keepScroll=null}else scrollBottom();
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
 ids.forEach(id=>{const u=state.users[id];
  const r=(s.roles||[]).find(r=>(r.hoist||r.id==='r-hibikicchi')&&(s.memberRoles[id]||[]).includes(r.id));
  const key=r?((r.icon?r.icon+" ":"")+r.name):(u&&u.status==="offline"?"オフライン":"オンライン");
  if(!grouped.has(key))grouped.set(key,[]); grouped.get(key).push(id)});
 el.innerHTML=[...grouped.entries()].sort((a,b)=>(a[0].includes('ひびきっち')?-1:b[0].includes('ひびきっち')?1:0)).map(([role,members])=>`
 <div class="role-head">${esc(role)} — ${members.length}</div>
 ${members.map(id=>{const u=state.users[id];if(!u)return"";return `
  <button class="member ${u.status==="offline"?"offline":""} ${u.nameplate?"nameplate":""}" ${u.nameplate?`style="background:${u.nameplate}"`:""} data-action="profile" data-id="${id}">
  ${avatarHTML(u,32)}<span style="min-width:0"><div class="mname">${nameHTML(u)}${s.tag?` <span class="server-tag">${icon("cat",11)} ${esc(s.tag)}</span>`:""} ${s.owner===id?'<span class="crown" title="サーバーオーナー"></span>':""} ${u.bot?'<span class="bot-tag">BOT</span>':""}</div>
  ${u.statusText?`<div class="mstatus">${esc(u.statusText)}</div>`:""}</span></button>`}).join("")}`).join("");
}
function syncUrlId(){try{const sv=server(),ch=channel();
  const target=ch?hibikiId("channel",ch.id):sv?hibikiId("server",sv.id):"";
  if(target&&location.hash!=="#"+target)history.replaceState(null,"","#"+target)}catch(e){}}
function render(){syncUrlId();
 document.querySelector(".ac-pop")?.remove();
 document.body.className="theme-"+state.settings.theme+(state.settings.compact?" compact":"");
 document.documentElement.style.setProperty("--accent",state.settings.accent);
 document.body.style.fontSize=(15*(state.settings.fontScale||100)/100)+"px";
 document.getElementById("app").style.filter=`saturate(${state.settings.saturation||100}%)`;
 document.documentElement.style.setProperty("--msg-spacing",(state.settings.msgSpacing||100)/100);
 document.body.classList.toggle("underline-links",!!state.settings.underlineLinks);
 renderRail();renderSidebar();renderMain();renderMembers();try{attachVoiceMedia()}catch(e){}
}

/* ---------- v2 views ---------- */
const SHOP=[
 {id:"frame-rainbow",kind:"frame",value:"rainbow",name:"レインボーフレーム",desc:"回る虹色のアイコンフレーム",price:120,icon:"party",bg:"linear-gradient(135deg,#ff3d77,#00c6ff)"},
 {id:"frame-gold",kind:"frame",value:"gold",name:"ゴールドフレーム",desc:"高級感のある金縁",price:200,icon:"crown",bg:"linear-gradient(135deg,#f6d365,#b8860b)"},
 {id:"effect-sparkle",kind:"effect",value:"sparkle",name:"キラキラエフェクト",desc:"プロフィールに星が舞う",price:150,icon:"sparkles",bg:"linear-gradient(135deg,#302b63,#ff3d77)"},
 {id:"plate-galaxy",kind:"nameplate",value:"linear-gradient(90deg,rgba(123,92,255,.45),rgba(0,229,255,.25))",name:"ギャラクシーネームプレート",desc:"メンバー一覧の名前背景",price:100,icon:"moon",bg:"linear-gradient(135deg,#1a1033,#7b5cff)"},
 {id:"plate-sakura",kind:"nameplate",value:"linear-gradient(90deg,rgba(255,158,203,.5),rgba(255,94,156,.2))",name:"サクラネームプレート",desc:"桜色の名前背景",price:80,icon:"flower",bg:"linear-gradient(135deg,#7a1f4d,#ff9ecb)"},
 {id:"bg-galaxy",kind:"bg",value:"radial-gradient(circle at 20% 20%,#7b5cff 0,transparent 40%),linear-gradient(160deg,#070714,#1a1033)",name:"ギャラクシー背景",desc:"チャット背景テーマ",price:90,icon:"rocket",bg:"linear-gradient(160deg,#070714,#302b63)"},
];
function questList(){return [
 {id:"daily",name:"デイリーログイン",desc:"Hibikiを開く",reward:100,goal:1,prog:1},
 {id:"msg10",name:"おしゃべり",desc:"メッセージを10件送る",reward:200,goal:10,prog:Math.min(10,Object.values(state.messages).flat().filter(m=>m.author===myId()).length)},
 {id:"server",name:"サーバー経営者",desc:"サーバーを3つ持つ",reward:300,goal:3,prog:Math.min(3,state.servers.length)},
 {id:"boost",name:"ブースター",desc:"サーバーをブーストする",reward:150,goal:1,prog:state.servers.some(x=>(x.boost||0)>7)?1:0},
]}
const BOTS=[
 {id:"bot_music",icon:"icons/bot-music.svg",name:"Music Bot",emoji:"note",desc:"ボイスで音楽再生・キュー管理",color:"#ec4899"},
 {id:"bot_mod",icon:"icons/bot-mod.svg",name:"Mod Bot",emoji:"shield",desc:"自動モデレーション・警告・ログ",color:"#23a55a"},
 {id:"bot_level",icon:"icons/bot-level.svg",name:"Level Bot",emoji:"chart",desc:"XP・レベル・ランキング",color:"#f0b232"},
 {id:"bot_weather",icon:"icons/bot-weather.svg",name:"防災 Bot",emoji:"bolt",desc:"地震・津波・天気を通知（NEiN連携想定）",color:"#00a8fc"},
];
function renderSpecial(el,bgDiv){
 const head=(ic,title)=>`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
 <span class="hash">${icon(ic,22)}</span><h1>${title}</h1>
 <div class="head-actions"><span class="coin">${icon("coin",15)} ${state.coins}</span></div></div>`;
 if(state.view==="premium"){
  const rows=[
   ["Nitro（月額）","カスタム絵文字・スタンプ・プロフィール装飾が全部使える"],
   ["サーバーブースト","ブースト無制限。レベルもバナーも即解放"],
   ["アバターフレーム / 装飾","全フレーム・ネームプレート・エフェクトが無料"],
   ["プロフィールテーマ","プロフィールカードの色を自由に設定"],
   ["アニメーションアバター / バナー","動くアイコンとバナー画像"],
   ["スーパーリアクション","光る特別リアクション"],
   ["HD画面共有","高画質ストリーミング表示"],
   ["大容量アップロード","画像添付の上限を大幅緩和"],
   ["長いメッセージ","最大4000文字まで送信可能"],
   ["カスタム招待URL","サーバーの招待コードを自由に設定"],
   ["クライアントテーマ","アプリ全体のテーマカラー変更"],
   ["DMチャットテーマ","相手ごとに会話の背景テーマ"],
  ];
  el.innerHTML=bgDiv+head("gem","Hibiki Premium")+`<div class="friends">
   <div class="premium-hero"><div style="display:flex;justify-content:center">${icon("gem",54)}</div>
    <h2>課金要素、全部無料。</h2>
    <p>本家では有料のNitro・ブースト・装飾・テーマを、Hibikiでは最初から全開放。<br>
    ボタン1つで全アイテムを受け取れます。</p>
    <button class="btn" data-action="claim-premium" style="background:#fff;color:#5865f2;font-size:16px;padding:13px 34px;margin-top:16px">
     全特典を受け取る（初回無料・30日間）</button></div>
   ${rows.map(([name,desc])=>`<div class="compare-row">
     <span style="color:var(--accent)">${icon("gem",26)}</span>
     <div style="flex:1"><b>${name}</b><div style="color:var(--muted);font-size:13px">${desc}</div></div>
     <span class="paid">本家: 有料</span><span class="free-tag">Hibiki: 無料</span></div>`).join("")}
  </div>`;return}
 if(state.view==="shop"){
 el.innerHTML=bgDiv+head("bag","ショップ")+`<div style="padding:18px 22px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
   <span class="coin">${icon("coin",16)} ${state.coins||0} コイン</span>
   <span style="color:var(--muted);font-size:13px">1コメント = 1コイン。クエストでも稼げます。</span>
   <button class="btn" data-action="gacha" style="margin-left:auto">ガチャを引く（30コイン）</button></div>
  <div class="shop-grid">
  ${SHOP.map(item=>{const owned=state.inventory.includes(item.id);return `
  <div class="shop-card"><div class="shop-preview" style="background:${item.bg};color:#fff">${icon(item.icon,56)}</div>
   <div class="shop-body"><h3>${item.name}</h3><p>${item.desc}</p>
   <button class="btn ${owned?"gray":""}" data-action="shop-buy" data-id="${item.id}" style="width:100%">
    ${owned?"装備する":item.price+" コイン"}</button></div></div>`}).join("")}
 </div>`;return}
 if(state.view==="quests"){
 el.innerHTML=bgDiv+head("trophy","クエスト")+`<div class="friends">
  <p style="color:var(--muted);margin-bottom:16px">クエストを達成してコインを集め、ショップでフレームやエフェクトと交換しよう。</p>
  ${questList().map(q=>{const claimed=state.quests[q.id];const done=q.prog>=q.goal;return `
  <div class="quest-row"><span style="color:var(--accent)">${icon(done?"trophy":"star",34)}</span>
   <div style="flex:1"><b>${q.name}</b><div style="color:var(--muted);font-size:13px">${q.desc}（${q.prog}/${q.goal}）</div>
   <div class="progress"><i style="width:${q.prog/q.goal*100}%"></i></div></div>
   <button class="btn ${claimed?"gray":done?"green":"gray"}" data-action="quest-claim" data-id="${q.id}" ${claimed||!done?"disabled style='opacity:.55;width:auto'":""}>
   ${claimed?"受取済み":" "+q.reward+" 受取る"}</button></div>`}).join("")}
 </div>`;return}
 el.innerHTML=bgDiv+head("bot","アプリ / Bot")+`<div class="friends">
 <p style="color:var(--muted);margin-bottom:16px">Botを現在のサーバー「${esc(server()?.name||"")}」に追加できます。</p>
 ${BOTS.map(b=>{const installed=server()&&b.id in (server().memberRoles||{});return `
  <div class="quest-row"><img src="${b.icon}" alt="${b.name}" style="width:52px;height:52px;border-radius:50%">
  <div style="flex:1"><b>${b.name}</b> <span class="bot-tag">BOT</span>
   <div style="color:var(--muted);font-size:13px">${b.desc}</div></div>
  <button class="btn ${installed?"gray":""}" data-action="install-bot" data-id="${b.id}">${installed?"追加済み":"サーバーに追加"}</button></div>`}).join("")}
 </div>`;
}
function renderForum(el,bgDiv,s,c){
 let posts=[...(state.messages[c.id]||[])];
 const tags=[...new Set(posts.map(m=>m.tag).filter(Boolean))];
 if(ui.forumTag)posts=posts.filter(m=>m.tag===ui.forumTag);
 if(ui.forumSort==="comments")posts.sort((a,b)=>(b.thread||[]).length-(a.thread||[]).length);
 else posts.sort((a,b)=>b.time-a.time);
 el.innerHTML=bgDiv+`<div class="chat-head"><button class="icon-btn menu-btn" data-action="toggle-sidebar">${icon("menu",20)}</button>
 <span class="hash">${icon("forum",22)}</span><h1>${esc(c.name)}</h1><span class="topic">${esc(c.topic||"フォーラム")}</span>
 <div class="head-actions"><button class="btn" data-action="forum-new">＋ 新規投稿</button></div></div>
 <div class="forum-tools">
  <button class="tag-chip ${!ui.forumTag?"sel":""}" data-action="forum-tag" data-id="">すべて</button>
  ${tags.map(tg=>`<button class="tag-chip ${ui.forumTag===tg?"sel":""}" data-action="forum-tag" data-id="${esc(tg)}">${esc(tg)}</button>`).join("")}
  <select id="forum-sort" style="margin-left:auto;background:var(--side);border:0;border-radius:4px;padding:7px">
   <option value="new" ${ui.forumSort!=="comments"?"selected":""}>新着順</option>
   <option value="comments" ${ui.forumSort==="comments"?"selected":""}>コメント順</option></select>
 </div>
 <div class="forum-grid">
 ${posts.length?posts.map(m=>{const u=state.users[m.author];return `
  <button class="forum-card" data-action="open-thread" data-id="${m.id}">
  <span class="tag"> ${(m.thread||[]).length} コメント</span>${m.tag?`<span class="tag">${esc(m.tag)}</span>`:""}${m.pinned?'<span class="tag"></span>':""}
  <h3>${esc(m.title||m.text.slice(0,40))}</h3><p>${esc(m.text)}</p>
  <div style="margin-top:12px;display:flex;gap:8px;align-items:center">${avatarHTML(u,24)} ${nameHTML(u)}
   <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span></div></button>`}).join("")
 :`<div class="empty">まだ投稿がありません。最初のトピックを作ろう。</div>`}
 </div>`;
}
function threadHTML(){
 const list=currentMessages();const m=list.find(x=>x.id===ui.thread);
 if(!m)return `<div class="thread-head"> スレッド<button class="icon-btn" data-action="close-thread" style="margin-left:auto">${icon("x",18)}</button></div>
 <div class="empty">元のメッセージが見つかりません</div>`;
 const u=state.users[m.author];
 return `<div class="thread-head"> ${esc(m.title||"スレッド")}
 <button class="icon-btn" data-action="thread-rename" data-id="${m.id}" title="名前を変更">${icon("edit",16)}</button>
 <button class="icon-btn" data-action="thread-archive" data-id="${m.id}" title="アーカイブ">${icon("check",16)}</button>
 <button class="icon-btn" data-action="close-thread" style="margin-left:auto">${icon("x",18)}</button></div>
 <div class="thread-body">
 <div style="display:flex;gap:10px;margin-bottom:12px">${avatarHTML(u,36)}
  <div><div>${nameHTML(u)} <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span></div>
  ${m.title?`<div style="font-weight:700;margin:4px 0">${esc(m.title)}</div>`:""}
  <div class="msg-text">${md(m.text)}${(()=>{const lm=m.text.match(/https?:\/\/([^\s/]+)([^\s]*)/);
   return lm?`<div class="embed-card"><div class="e-site">${esc(lm[1])}</div><a class="e-title" href="${esc(lm[0])}" target="_blank" rel="noopener">${esc(decodeURIComponent(lm[2]||"/"))}</a><div style="color:var(--muted);font-size:14px">リンクプレビュー</div></div>`:""})()}</div></div></div>
 <div class="date-div">${(m.thread||[]).length}件の返信</div>
 ${(m.thread||[]).map(r=>{const ru=state.users[r.author];return `
  <div style="display:flex;gap:10px;padding:6px 0">${avatarHTML(ru,32)}
  <div><div>${nameHTML(ru)} <span style="color:var(--faint);font-size:11px">${fmtHM(r.time)}</span></div>
  <div class="msg-text">${md(r.text)}</div></div></div>`}).join("")}
 </div>
 <div class="composer-wrap" style="padding:10px">
 <div class="composer"><textarea id="thread-input" rows="1" placeholder="スレッドに返信"></textarea>
 <button class="comp-btn send" data-action="thread-send">${icon("send",19)}</button></div></div>`;
}
function audit(s,text){s.audit=s.audit||[];s.audit.unshift({time:now(),actor:myId(),text});s.audit=s.audit.slice(0,80)}
/* ---------- モーダル / ポップオーバー ---------- */
function openModal(html,wide=false,cls=""){
 $("#modal-root").innerHTML=`<div class="overlay ${cls}" data-action="overlay"><div class="modal ${wide?"wide":""} ${cls}" role="dialog">${html}</div></div>`}
function closeModal(){$("#modal-root").innerHTML=""}
function closePopover(){$("#popover-root").innerHTML=""}
function modalShell(title,body,foot=""){
 return `<div class="modal-head"><h2>${title}</h2><button class="x" data-action="close-modal">${icon("x",20)}</button></div>
 <div class="modal-body">${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:""}`}
function popoverAt(x,y,html,cls=""){
 const r=$("#popover-root");
 r.innerHTML=`<div class="popover ${cls}" style="left:0;top:0;visibility:hidden">${html}</div>`;
 const el=r.firstElementChild;
 const w=el.offsetWidth,h=el.offsetHeight;
 el.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+"px";
 el.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+"px";
 el.style.visibility="visible"}
function profileCard(u){
 const s=server();
 const roles=s?(s.roles||[]).filter(r=>(s.memberRoles[u.id]||[]).includes(r.id)):[];
 return `<div class="profile-preview" style="margin:0;box-shadow:none;border-radius:0;${u.theme1?`background:linear-gradient(160deg,${u.theme1}33,${u.theme2||u.theme1}33),var(--side)`:""}">
 <div class="pp-banner" style="background:${u.bannerImg?`url(${u.bannerImg}) center/cover`:u.banner}">
  ${u.effect?`<span class="profile-effect">${["","","","",""].map((e,i)=>`<i style="left:${8+i*18}%;top:${18+(i%3)*24}%;animation-delay:${i*.35}s">${e}</i>`).join("")}</span>`:""}</div>
 <div class="pp-body"><div class="pp-avatar">${avatarHTML(u,80)}</div>
  <div class="pp-name">${nameHTML(u)}</div><div class="pp-user">@${esc(u.username)}${u.pronouns?` ・ ${esc(u.pronouns)}`:""} ${u.bot?'・ <span class="bot-tag">BOT</span>':""}</div>
  ${u.statusText?`<div style="margin-top:6px;font-size:13px">${esc(u.statusText)}</div>`:""}
  ${u.bio?`<div class="pp-bio">${esc(u.bio)}</div>`:""}
  ${u.activity?`<div class="activity-box">${icon("rocket",15)} <b>${esc(u.activity)}</b><br><span style="color:var(--muted)">プレイ中</span></div>`:""}
  ${roles.length?`<div>${roles.map(r=>`<span class="role-chip"><i style="background:linear-gradient(90deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color})"></i>${esc(r.name)}</span>`).join("")}</div>`:""}
  ${(()=>{const mutual=state.servers.filter(sv=>u.id in (sv.memberRoles||{}));
    return mutual.length?`<div class="pp-section">共通のサーバー — ${mutual.length}</div>
     ${mutual.map(sv=>`<div style="display:flex;gap:8px;align-items:center;padding:4px 0">
       <span class="avatar" style="width:28px;height:28px;background:linear-gradient(135deg,${sv.grad[0]},${sv.grad[1]});color:#fff">${patternSVG(sv.name)}<span class="initial">${esc(sv.name.slice(0,1))}</span></span>
       ${esc(sv.name)}</div>`).join("")}`:""})()}
  <div class="pp-section">メンバー登録日</div>
  <div style="font-size:13px;color:var(--muted)">Hibiki：2026年12月22日${s?`<br>${esc(s.name)}：2026年12月22日`:""}</div>
  ${u.id!==myId()?`<div class="pp-section">メモ</div>
   <textarea id="profile-note" data-note-for="${u.id}" placeholder="メモを追加（自分だけ表示）"
    style="width:100%;background:rgba(0,0,0,.25);border:0;border-radius:6px;padding:9px;outline:none;resize:none" rows="2">${esc((state.notes||{})[u.id]||"")}</textarea>
   <input id="profile-dm-input" data-dm-for="${u.id}" placeholder="@${esc(u.name)} へメッセージを送信"
    style="width:100%;background:rgba(0,0,0,.25);border:0;border-radius:8px;padding:11px;outline:none;margin-top:12px">`:""}
 </div></div>`}

const DISCOVER=[
 {name:"音ゲー道場",icon:"note",grad:["#f23f43","#f0b232"],desc:"太鼓・AXIØN・創作段位。玄人殺し歓迎",members:"12,408",invite:"taiko-dojo"},
 {name:"アナログホラー制作所",icon:"eye",grad:["#111","#7a0019"],desc:"ピクトグラムと架空放送。ガチ怖専門",members:"3,902",invite:"analog-horror"},
 {name:"防災テック部",icon:"shield",grad:["#00a8fc","#23a55a"],desc:"NEiN・地震速報・気象データ",members:"8,771",invite:"bousai-tech"},
 {name:"架空放送局 JEAS",icon:"mega",grad:["#c40000","#ff7a18"],desc:"赤い帯の世界を一緒に作る",members:"1,204",invite:"jeas"},
];
function addServerModal(tab="create"){
 openModal(modalShell("サーバーを追加",`
 <div class="tabs"><button class="tab ${tab==="create"?"sel":""}" data-action="add-server-tab" data-id="create">新規作成</button>
 <button class="tab ${tab==="join"?"sel":""}" data-action="add-server-tab" data-id="join">招待コードで参加</button></div>
 ${tab==="create"?`
  <div class="field"><label>サーバー名</label><input type="text" id="ns-name" placeholder="例：夜更かし部" maxlength="40"></div>
  <div class="row2"><div class="field"><label>アイコン文字（1〜2文字）</label><input type="text" id="ns-icon" value="" maxlength="4"></div>
  <div class="field"><label>テーマカラー</label><div style="display:flex;gap:8px;align-items:center">
   <input type="color" id="ns-c1" value="#5865f2"><input type="color" id="ns-c2" value="#ec4899"><span style="color:var(--muted);font-size:12px">グラデーション</span></div></div></div>
  <p style="color:var(--muted);font-size:13px">作成すると「雑談」チャンネルとボイスチャンネルが自動で用意されます。サーバーは何個でも経営できます。</p>`
 :`<div class="field"><label>招待コード</label><input type="text" id="join-code" placeholder="例：taiko-dojo">
  <div class="hint">試せるコード：taiko-dojo / analog-horror / bousai-tech / jeas</div></div>`}`,
 tab==="create"?`<button class="btn ghost" data-action="close-modal">キャンセル</button><button class="btn" data-action="create-server">作成</button>`
        :`<button class="btn ghost" data-action="close-modal">キャンセル</button><button class="btn" data-action="join-server">参加</button>`));
 const f=$("#ns-name")||$("#join-code"); if(f)f.focus();
}
async function discoverModalOnline(){
 openModal(modalShell("サーバーを探す",'<div class="empty">読み込み中...</div>'));
 try{
   const data=await api("/api/discover");
   openModal(modalShell("サーバーを探す",
     data.servers.map(sv=>`<div class="quest-row">
       <span class="avatar" style="width:52px;height:52px;background:linear-gradient(135deg,${sv.grad[0]},${sv.grad[1]});color:#fff">
        ${patternSVG(sv.name)}<span class="initial">${esc((sv.icon&&sv.icon.length<=2?sv.icon:sv.name.slice(0,1)))}</span></span>
       <div style="flex:1"><b>${esc(sv.name)}</b>
        <div style="color:var(--muted);font-size:13px">メンバー ${sv.members}人 ・ 招待コード ${esc(sv.invite)}</div></div>
       <button class="btn ${sv.joined?"gray":""}" data-action="join-discover-online" data-id="${esc(sv.invite)}">
        ${sv.joined?"開く":"参加"}</button></div>`).join("")
     ||'<div class="empty">公開サーバーはまだありません</div>'));
 }catch(e){toast(e.message)}
}
function discoverModal(){
 if(state.online){discoverModalOnline();return}
 openModal(modalShell("サーバーを探す",DISCOVER.map((d,i)=>`
 <div class="friend-row" style="border:0;background:var(--side);border-radius:10px;margin-bottom:10px">
  <span class="avatar" style="width:52px;height:52px;background:linear-gradient(135deg,${d.grad[0]},${d.grad[1]});color:#fff">${patternSVG(d.name)}<span class="initial">${icon(d.icon,27)}</span></span>
  <div style="flex:1;min-width:0"><div class="fname">${esc(d.name)}</div>
  <div class="fsub">${esc(d.desc)}<br> ${d.members} メンバー</div></div>
  <button class="btn ${state.joinedDiscover.includes(d.invite)?"gray":"green"}" data-action="join-discover" data-id="${i}">
  ${state.joinedDiscover.includes(d.invite)?"参加済み":"参加"}</button></div>`).join("")));
}
function createServerFrom(name,icon,c1,c2,invite){
 const mkCh=(n,t="text",topic="")=>({id:uid(),name:n,type:t,topic,unread:0});
 const s={id:uid(),name,icon:icon||"",grad:[c1,c2],banner:`linear-gradient(135deg,${c1},${c2})`,bannerImg:"",
 invite:invite||uid(),owner:myId(),boost:0,
 roles:[{id:"r1",name:"管理者",color:c1,grad:[c1,c2]}],
 memberRoles:{me:["r1"],kinako:[],hibiki_bot:[]},
 categories:[{id:uid(),name:"テキストチャンネル",channels:[mkCh("ルール","text","サーバーのルール"),mkCh("お知らせ","announce"),mkCh("general","text","ようこそ！")]},
       {id:uid(),name:"ボイスチャンネル",channels:[mkCh("ボイスチャット","voice")]}]};
 state.servers.push(s);
 state.messages[s.categories[0].channels[0].id]=[
 {id:uid(),author:"hibiki_bot",text:`**${name}** へようこそ！サーバー名をクリックすると招待・設定・チャンネル作成ができます。`,time:now(),reactions:{},pinned:true}];
 return s;
}
function serverSettingsModalOld(){
 const s=server(); if(!s)return;
 openModal(modalShell("サーバー設定",`
 <div class="field"><label>サーバー名</label><input type="text" id="ss-name" value="${esc(s.name)}" maxlength="40"></div>
  <div class="field"><label>カスタム招待URL（Premium・無料）</label><input type="text" id="ss-invite" value="${esc(s.invite)}" maxlength="32"><div class="hint">hibiki.gg/コード で参加できます</div></div>
 <div class="row2"><div class="field"><label>アイコン文字（1〜2文字）</label><input type="text" id="ss-icon" value="${esc(s.icon)}" maxlength="4"></div>
 <div class="field"><label>アイコン画像</label><input type="file" id="ss-icon-img" accept="image/*"></div></div>
 <div class="field"><label>バナー背景（グラデーション）</label><div class="preset-grid">
  ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="ss-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
 </div><div class="hint" style="margin-top:8px">画像も使えます：<input type="file" id="ss-banner-img" accept="image/*"></div></div>
 <div class="field"><label>招待コード</label><input type="text" value="${esc(s.invite)}" readonly>
  <div class="hint">このコードを渡すと参加できます（デモでは同一ブラウザ内）</div></div>
 <div class="field"><label>ロール</label>
  <div>${(s.roles||[]).map(r=>`<span class="role-chip"><i style="background:linear-gradient(90deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color})"></i>${esc(r.name)}
   <button data-action="delete-role" data-id="${r.id}" title="削除" style="color:var(--muted)">${icon("x",14)}</button></span>`).join("")}</div>
  <div style="display:flex;gap:8px;margin-top:10px;align-items:center">
   <input type="text" id="role-name" placeholder="新しいロール名" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:9px;outline:none">
   <input type="color" id="role-c1" value="#00c6ff"><input type="color" id="role-c2" value="#a855f7">
   <button class="btn gray" data-action="create-role">追加</button></div></div>`,
 `<button class="btn red" data-action="delete-server" style="margin-right:auto">サーバーを削除</button>
  <button class="btn ghost" data-action="close-modal">キャンセル</button>
  <button class="btn" data-action="save-server-settings">保存</button>`));
}

function serverExtraBody(t,s){
 if(t==="servertag")return `<h3>サーバータグ</h3>
   <div class="field"><label>タグ名</label><input type="text" id="ss-tag" value="${esc(s.tag||"")}" maxlength="8" placeholder="例：猫">
   <div class="hint">メンバー一覧の名前横に表示されます</div></div>
   <button class="btn" data-action="save-server-tag">保存</button>`;
 if(t==="boostperks")return `<h3>ブースト特典</h3>
   ${[[1,"絵文字スロット増加・音質向上"],[2,"バナー・1080p配信"],[3,"カスタム招待URL・最高音質"]]
     .map(([lv,d])=>`<div class="quest-row" style="padding:14px"><div style="flex:1">
       <b>レベル${lv}</b><div style="color:var(--muted);font-size:13px">${d}</div></div>
       <span class="tag">${(s.boost||0)>=lv*3?"解放済み":"ブースト "+(s.boost||0)+"/"+(lv*3)}</span></div>`).join("")}
   <p style="color:var(--muted);margin-top:10px">Hibikiでは全特典が無料で使えます。</p>`;
 if(t==="stickers")return `<h3>スタンプ</h3>
   <p style="color:var(--muted);line-height:1.7">スタンプスロット ${(s.boost||0)>=9?60:(s.boost||0)>=6?45:(s.boost||0)>=3?30:15} 個（ブーストで増加・無料）</p>
   <div class="sticker-admin-grid">
    ${STICKERS.map(([sid,label])=>`<div class="sticker-admin">${stickerSVG(sid,44)}<span>${label}</span></div>`).join("")}</div>`;
 if(t==="soundboard")return `<h3>サウンドボード</h3>
   <p style="color:var(--muted);line-height:1.7">サウンドスロット 8 個。ボイスチャンネルで再生できます。</p>
   <div class="preset-grid" style="margin-top:14px">
    ${[["ファンファーレ",660],["ドラム",180],["笑い声",440],["拍手",520],["チャイム",880],["ドーン",90]]
      .map(([l,f])=>`<button class="preset" data-action="soundboard" data-id="${f}" style="background:#4e5058">${l}</button>`).join("")}</div>`;
 if(t==="apps")return `<h3>Appディレクトリ</h3>
   ${BOTS.map(b=>`<div class="quest-row" style="padding:14px"><div style="flex:1">
     <b>${esc(b.name)}</b><div style="color:var(--muted);font-size:13px">${esc(b.desc)}</div></div>
     <button class="btn ${b.id in s.memberRoles?"gray":""}" data-action="install-bot" data-id="${b.id}">
      ${b.id in s.memberRoles?"追加済み":"サーバーに追加"}</button></div>`).join("")}`;
 if(t==="safety")return `<h3>安全設定</h3>
   ${[["認証レベル","メール認証済みアカウントのみ"],["明示的コンテンツフィルター","全メンバーをスキャン"],
      ["DMスパムフィルター","自動でフィルタ"]]
     .map(([l,d])=>`<div class="quest-row" style="padding:14px"><div style="flex:1"><b>${l}</b>
       <div style="color:var(--muted);font-size:13px">${d}</div></div><span class="tag">有効</span></div>`).join("")}`;
 if(t==="community")return `<h3>コミュニティ</h3>
   <p style="color:var(--muted);line-height:1.8">アナウンスチャンネル、ルールチャンネル、サーバーインサイト、ディスカバリー掲載が使えます。</p>
   <button class="btn" data-action="enable-community" style="margin-top:12px">${s.community?"コミュニティ有効":"コミュニティを有効にする"}</button>`;
 if(t==="template")return `<h3>サーバーテンプレート</h3>
   <p style="color:var(--muted);line-height:1.7">チャンネル・カテゴリ・ロール構成をテンプレートとして書き出せます。</p>
   <button class="btn" data-action="export-template" style="margin-top:12px">テンプレートを書き出す</button>`;
 return "";
}
const PERMISSIONS=[
 ["一般的なサーバー権限",["チャンネルの表示","チャンネルの管理","ロールの管理","絵文字の作成","絵文字の管理","スタンプの作成","スタンプの管理","サウンドボードの作成","サウンドボードの管理","サーバーインサイトを見る","監査ログを表示","Webhookの管理","サーバー管理"]],
 ["メンバーシップ権限",["招待を作成","メンバーを変更","メンバーをタイムアウト","メンバーをキック","メンバーをBAN"]],
 ["テキストチャンネル権限",["メッセージを送信","スレッドでメッセージを送信","埋め込みリンク","ファイルを添付","リアクションの追加","カスタム絵文字の使用","カスタムスタンプの使用","@everyone、@here、全てのロールにメンション","外部の絵文字を使用する","外部のスタンプを使用する","メッセージの管理","スレッドの管理","メッセージ履歴を読む","テキスト読み上げメッセージを送信する","アンケートの作成","メッセージをピン留めする"]],
 ["ボイスチャンネル権限",["接続","発言","カメラ","外部のサウンドを使用","サウンドボードを使用","音声検出機能を使用","優先スピーカー","メンバーをミュート","メンバーのスピーカーミュート","メンバーを移動","ボイスチャンネルのステータスを設定"]],
 ["ステージチャンネル権限",["ステージチャンネルに話すことをリクエスト","イベントの作成・編集・キャンセル"]],
 ["高度な権限",["管理者"]]];
const DEFAULT_PERMS=["チャンネルの表示","招待を作成","メッセージを送信","スレッドでメッセージを送信","埋め込みリンク","ファイルを添付","リアクションの追加","カスタム絵文字の使用","カスタムスタンプの使用","外部の絵文字を使用する","外部のスタンプを使用する","メッセージ履歴を読む","アンケートの作成","接続","発言","カメラ","外部のサウンドを使用","サウンドボードを使用","音声検出機能を使用","ステージチャンネルに話すことをリクエスト","ボイスチャンネルのステータスを設定"];
const ROLE_COLORS=[["デフォルト","#99aab5"],["ティール","#1abc9c"],["グリーン","#2ecc71"],["ブルー","#3498db"],["パープル","#9b59b6"],["マゼンタ","#e91e63"],["イエロー","#f1c40f"],["オレンジ","#e67e22"],["レッド","#e74c3c"],["グレーブルー","#607d8b"],["アクア","#11806a"],["ダークグリーン","#1f8b4c"],["ダークブルー","#206694"],["ダークパープル","#71368a"],["ダークマゼンタ","#ad1457"],["ゴールド","#c27c0e"],["ダークオレンジ","#a84300"],["ダークレッド","#992d22"],["ダークグレー","#979c9f"],["ライトグレー","#b3b8bb"]];
function everyonePermsOf(s){
 s.everyonePerms=s.everyonePerms||{};
 DEFAULT_PERMS.forEach(k=>{if(s.everyonePerms[k]===undefined)s.everyonePerms[k]=true});
 return s.everyonePerms;
}
function permsEditorHTML(perms,action,roleId){
 return `<div class="field"><input type="text" id="perm-search" placeholder="権限を検索"></div>
  ${PERMISSIONS.map(([cat,list])=>`<div class="perm-cat">
    <div class="pop-head" style="padding-left:0">${cat}</div>
    ${list.map(name=>`<div class="switch-row perm-row" data-name="${name}">
      <div class="sl">${name}${name==="管理者"?'<small style="color:var(--red)">この権限を持つメンバーは全ての権限を持ち、チャンネル固有の権限を回避できます</small>':""}</div>
      <button class="switch ${perms[name]?"on":""}" data-action="${action}" data-id="${roleId}" data-perm="${name}"></button>
     </div>`).join("")}</div>`).join("")}`;
}
function roleEditModal(roleId,tab="display"){
 const s=server();if(!s)return;
 if(roleId==="everyone"){
  const perms=everyonePermsOf(s);
  openModal(`<div class="settings-layout" style="height:100%">
   <nav class="settings-nav">
    <button data-action="ss-tab" data-id="roles">← ロール一覧</button>
    <div class="sn-head">ロール</div>
    ${(s.roles||[]).map(x=>`<button data-action="role-edit" data-id="${x.id}">
      <i style="width:12px;height:12px;border-radius:50%;background:${x.color};display:inline-block"></i> ${x.icon?esc(x.icon)+" ":""}${esc(x.name)}</button>`).join("")}
    <button class="sel" data-action="role-edit" data-id="everyone">デフォルトの権限 @everyone</button>
   </nav>
   <div class="settings-main">
    <h3>デフォルトの権限 — @everyone</h3>
    <p style="color:var(--muted);margin:0 0 18px;line-height:1.6">サーバーの全メンバーに適用される基本権限です。ロールで追加の権限を上乗せできます。</p>
    ${permsEditorHTML(perms,"everyone-perm","everyone")}
   </div>
   <button class="settings-close" data-action="close-modal" title="閉じる (Esc)">${icon("x",20)}<span>ESC</span></button>
  </div>`,true,"settings-full");
  return;
 }
 const r=(s.roles||[]).find(x=>x.id===roleId);if(!r)return;
 r.perms=r.perms||{};DEFAULT_PERMS.forEach(k=>{if(r.perms[k]===undefined)r.perms[k]=true});
 const members=Object.keys(s.memberRoles).filter(id=>(s.memberRoles[id]||[]).includes(r.id));
 let body="";
 if(tab==="display")body=`
  <div class="field"><label>ロールの名前</label>
   <input type="text" id="re-name" value="${esc(r.name)}" maxlength="100"></div>
  <div class="field"><label>ロールの色</label>
   <div style="display:flex;gap:6px;flex-wrap:wrap">
    ${ROLE_COLORS.map(([n,c])=>`<button title="${n}" data-action="role-color" data-id="${r.id}" data-color="${c}"
      style="width:28px;height:28px;border-radius:4px;background:${c};${r.color===c?"outline:2px solid #fff":""}"></button>`).join("")}
    <input type="color" id="re-color" value="${r.color||"#99aab5"}">
    <input type="color" id="re-color2" value="${r.grad?r.grad[1]:r.color||"#99aab5"}" title="グラデーション終点">
   </div><div class="hint">2色選ぶとグラデーション名になります</div></div>
  <div class="field"><label>ロールアイコン（絵文字・1文字）</label>
   <input type="text" id="re-icon" value="${esc(r.icon||"")}" maxlength="4" placeholder="例：⭐">
   <div class="hint">ロール一覧とメンバー一覧のグループ見出しに表示されます</div></div>
  <div class="switch-row"><div class="sl">オンラインメンバーとは別にロールメンバーを表示する</div>
   <button class="switch ${r.hoist?"on":""}" data-action="role-flag" data-id="${r.id}" data-perm="hoist"></button></div>
  <div class="switch-row"><div class="sl">誰でもこのロールにメンションできるようにする</div>
   <button class="switch ${r.mentionable?"on":""}" data-action="role-flag" data-id="${r.id}" data-perm="mentionable"></button></div>
  <div class="field" style="margin-top:16px"><label>プレビュー</label>
   <div style="background:var(--chat);border:1px solid #3f4147;border-radius:8px;padding:14px">
    <b style="background:linear-gradient(90deg,${r.grad?r.grad[0]:r.color},${r.grad?r.grad[1]:r.color});
     -webkit-background-clip:text;background-clip:text;color:transparent">${esc(me().name)}</b>
    <span style="color:var(--faint);font-size:12px"> 今日 12:00</span>
    <div>ロールカラーのプレビューです</div></div></div>
  <button class="btn" data-action="role-save" data-id="${r.id}">変更を保存</button>
  <button class="btn red" data-action="delete-role" data-id="${r.id}" style="margin-left:8px">ロールを削除</button>`;
 else if(tab==="perms")body=permsEditorHTML(r.perms,"role-perm2",r.id);
 else body=`
  <div class="field"><input type="text" placeholder="メンバーを検索"></div>
  <div class="role-head" style="padding-left:0">メンバー — ${members.length}</div>
  ${members.map(id=>{const u=state.users[id];return u?`<div class="quest-row" style="padding:10px 12px">
    ${avatarHTML(u,32)}<div style="flex:1">${nameHTML(u)}</div>
    <button class="btn gray" data-action="toggle-member-role" data-id="${id}" data-role="${r.id}">外す</button></div>`:""}).join("")
    ||'<div class="empty">ロールにメンバーがいません</div>'}
  <div class="role-head" style="padding-left:0">メンバーを追加</div>
  ${Object.keys(s.memberRoles).filter(id=>!members.includes(id)).map(id=>{const u=state.users[id];
    return u?`<div class="quest-row" style="padding:10px 12px">${avatarHTML(u,32)}
    <div style="flex:1">${nameHTML(u)}</div>
    <button class="btn" data-action="toggle-member-role" data-id="${id}" data-role="${r.id}">追加</button></div>`:""}).join("")}`;
 openModal(`<div class="settings-layout" style="height:100%">
  <nav class="settings-nav">
   <button data-action="ss-tab" data-id="roles">← ロール一覧</button>
   <div class="sn-head">ロール</div>
   ${(s.roles||[]).map(x=>`<button class="${x.id===r.id?"sel":""}" data-action="role-edit" data-id="${x.id}">
     <i style="width:12px;height:12px;border-radius:50%;background:${x.color};display:inline-block"></i> ${x.icon?esc(x.icon)+" ":""}${esc(x.name)}</button>`).join("")}
   <button data-action="role-edit" data-id="everyone">デフォルトの権限 @everyone</button>
  </nav>
  <div class="settings-main">
   <h3>ロールを編集 — ${esc(r.name)}</h3>
   <div class="tabs" style="margin-bottom:20px">
    ${[["display","表示"],["perms","権限"],["members","メンバーの管理"]]
      .map(([v,l])=>`<button class="tab ${tab===v?"sel":""}" data-action="role-edit-tab" data-id="${r.id}" data-tab="${v}">${l}</button>`).join("")}
   </div>${body}
  </div>
  <button class="settings-close" data-action="close-modal" title="閉じる (Esc)">${icon("x",20)}<span>ESC</span></button>
 </div>`,true,"settings-full");
}
function serverSettingsModal(tab){
 const s=server(); if(!s)return; ui.ssTab=tab||ui.ssTab||"overview"; const t=ui.ssTab;
 const nav=[[s.name,[["overview","サーバープロフィール"],["servertag","サーバータグ"],["boostperks","ブースト特典"]]],
  ["エクスプレッション",[["emoji","絵文字"],["stickers","スタンプ"],["soundboard","サウンドボード"]]],
  ["人物",[["members","メンバー"],["roles","ロール"],["invites","招待"]]],
  ["アプリ",[["webhooks","連携サービス"],["apps","Appディレクトリ"]]],
  ["管理",[["safety","安全設定"],["audit","監査ログ"],["automod","AutoMod"],["community","コミュニティ"],["template","サーバーテンプレート"],["insights","インサイト"]]]];
 let body="";
 if(t==="overview"){
 body=`<h3>サーバー概要</h3><div class="field"><label>識別ID</label><div style="display:flex;gap:8px;align-items:center"><code>${hibikiId("server",s.id)}</code><button class="btn gray" data-action="copy-hibiki-id" data-id="${s.id}" data-kind="server">コピー</button></div></div>
 <div class="field"><label>サーバー名</label><input type="text" id="ss-name" value="${esc(s.name)}" maxlength="40"></div>
 <div class="row2"><div class="field"><label>アイコン文字（1〜2文字）</label><input type="text" id="ss-icon" value="${esc(s.icon)}" maxlength="4"></div>
 <div class="field"><label>アイコン画像</label><input type="file" id="ss-icon-img" accept="image/*"></div></div>
 <div class="field"><label>バナー背景</label><div class="preset-grid">
  ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="ss-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
 </div><div class="hint" style="margin-top:8px">画像：<input type="file" id="ss-banner-img" accept="image/*"></div></div>
 <button class="btn" data-action="save-server-settings">保存</button>
 <button class="btn gray" data-action="export-template" style="margin-left:8px">テンプレートを書き出す</button>
 <div style="margin-top:22px"><button class="btn red" data-action="delete-server">サーバーを削除</button></div>`;
 }else if(t==="roles"){
 body=`<div style="display:flex;align-items:center;gap:12px">
   <h3 style="flex:1;margin:0">ロール</h3>
   <button class="btn" data-action="create-role">ロールを作成</button></div>
  <p style="color:var(--muted);margin:12px 0 16px;line-height:1.6">ロールを使ってメンバーをグループ化し、権限を割り当てられます。ドラッグで並び替えでき、上にあるロールが優先されます。</p>
  <div class="field"><input type="text" id="role-search" placeholder="検索"></div>
  <div class="role-head" style="padding-left:0">ロール — ${(s.roles||[]).length+1}</div>
  ${(s.roles||[]).map(r=>`<div class="quest-row role-row" draggable="true" data-role-row="${r.id}" style="padding:12px;cursor:grab">
    <span style="color:var(--faint);flex:none" title="ドラッグで並び替え">⠿</span>
    <i style="width:16px;height:16px;border-radius:50%;background:${r.color};flex:none"></i>
    <div style="flex:1"><b>${r.icon?esc(r.icon)+" ":""}${esc(r.name)}</b>
     <div style="color:var(--muted);font-size:12px">メンバー ${Object.values(s.memberRoles).filter(v=>v.includes(r.id)).length}</div></div>
    <button class="icon-btn" data-action="role-edit" data-id="${r.id}" title="編集">${icon("edit",17)}</button>
   </div>`).join("")}
  <div class="quest-row" style="padding:12px">
    <i style="width:16px;height:16px;border-radius:50%;background:#99aab5;flex:none"></i>
    <div style="flex:1"><b>デフォルトの権限</b>
     <div style="color:var(--muted);font-size:12px">@everyone ・ メンバー ${Object.keys(s.memberRoles).length}</div></div>
    <button class="icon-btn" data-action="role-edit" data-id="everyone" title="編集">${icon("edit",17)}</button>
  </div>`;
 }else if(t==="emoji"){ }else if(t==="emoji"){
 body=`<h3>カスタムアイコン</h3>
 <div class="preset-grid">${(s.emojis||[]).map(e=>`<span class="preset" style="background:#4e5058" title=":${e.name}:">${e.emoji} :${e.name}:</span>`).join("")}</div>
 <div style="display:flex;gap:8px;margin-top:16px">
  <input type="text" id="emoji-name" placeholder="名前 (英数字)" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
  <input type="text" id="emoji-char" placeholder="表示文字" maxlength="4" style="width:90px;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
  <button class="btn" data-action="add-emoji">追加</button></div>
 <div class="field" style="margin-top:14px"><label>絵文字画像をアップロード</label>
  <input type="file" id="emoji-img" accept="image/*">
  <div class="hint">名前欄に入力した名前で登録されます（256KB以下目安）</div></div>
 <p style="color:var(--muted);font-size:13px;margin-top:10px">メッセージで <code>:名前:</code> と打つと変換されます。リアクションピッカーにも出ます。</p>`;
 }else if(t==="members"){
 body=`<h3>メンバー管理</h3>
 ${Object.keys(s.memberRoles).map(id=>{const u=state.users[id];if(!u)return"";return `
  <div class="quest-row" style="padding:10px 12px">${avatarHTML(u,36)}
  <div style="flex:1;min-width:0"><div>${nameHTML(u)}</div>
   <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">
   ${(s.roles||[]).map(r=>`<button class="tag" data-action="toggle-member-role" data-id="${id}" data-role="${r.id}"
    style="cursor:pointer;${(s.memberRoles[id]||[]).includes(r.id)?"background:var(--accent);color:#fff":""}">${esc(r.name)}</button>`).join("")}
   </div></div>
  ${id!==myId()?`<button class="btn gray" data-action="timeout-member" data-id="${id}">タイムアウト</button>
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
  <button data-action="automod-remove" data-id="${i}" style="color:#fff;margin-left:6px">${icon("x",14)}</button></span>`).join("")||'<span style="color:var(--muted)">未設定</span>'}</div>
 <div style="display:flex;gap:8px;margin-top:14px">
  <input type="text" id="automod-word" placeholder="禁止ワード" style="flex:1;background:var(--rail);border:0;border-radius:4px;padding:10px;outline:none">
  <button class="btn" data-action="automod-add">追加</button></div>`;
 }else if(t==="audit"){
 body=`<h3>監査ログ</h3>${(s.audit||[]).map(a=>`
  <div class="audit-row"><b>${esc(state.users[a.actor]?.name||a.actor)}</b> ${esc(a.text)}
  <span style="float:right">${fmtTime(a.time)}</span></div>`).join("")||'<div class="empty">ログなし</div>'}`;
 }else if(["servertag","boostperks","stickers","soundboard","apps","safety","community","template"].includes(t)){
  body=serverExtraBody(t,s);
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
 <nav class="settings-nav">
  ${nav.map(([head,items])=>`<div class="sn-head">${esc(head)}</div>`+items.map(([v,l])=>
    `<button class="${t===v?"sel":""}" data-action="ss-tab" data-id="${v}">${l}</button>`).join("")).join("")}
  <div class="sn-sep"></div>
  <button class="danger" data-action="delete-server">サーバーを削除</button></nav>
 <div class="settings-main">${body}</div>
 <button class="settings-close" data-action="close-modal" title="閉じる (Esc)">${icon("x",20)}<span>ESC</span></button></div>`,true,"settings-full");
}
function eventsModal(){
 const s=server();if(!s)return;
 openModal(modalShell(" サーバーイベント",
 (s.events||[]).map(ev=>{const d=new Date(ev.date);return `
  <div class="event-card"><div class="event-date"><div>${d.getMonth()+1}/${d.getDate()}<br>
   <span style="font-size:11px">${fmtHM(ev.date)}</span></div></div>
  <div style="flex:1"><b>${esc(ev.title)}</b>
   <div style="color:var(--muted);font-size:13px">${esc(ev.place||"")} ・ 興味あり ${ev.interested.length}人</div></div>
  <button class="btn ${ev.interested.includes(myId())?"gray":"green"}" data-action="event-interest" data-id="${ev.id}">
   ${ev.interested.includes(myId())?"参加予定 ":"興味あり"}</button></div>`}).join("")
 +`<div class="field" style="margin-top:16px"><label>イベント名</label><input type="text" id="ev-title" placeholder="例：金曜ゲーム大会"></div>
  <div class="row2"><div class="field"><label>日時</label><input type="text" id="ev-date" placeholder="2026-12-25 21:00"></div>
  <div class="field"><label>場所</label><input type="text" id="ev-place" placeholder=" ロビー"></div></div>`,
 `<button class="btn ghost" data-action="close-modal">閉じる</button>
  <button class="btn" data-action="event-create">イベントを作成</button>`));
}
function inboxModal(){
 const s=server();const hits=[];
 if(s)allChannels(s).forEach(c=>{(state.messages[c.id]||[]).forEach(m=>{
  if(m.text.includes("@"+me().name)||m.text.includes("@everyone"))hits.push({c,m})})});
 openModal(modalShell(" 受信トレイ",
 hits.length?hits.map(({c,m})=>`<div style="padding:10px;border-bottom:1px solid var(--active)">
  <span class="tag">#${esc(c.name)}</span> ${nameHTML(state.users[m.author])}
  <span style="color:var(--faint);font-size:11px">${fmtTime(m.time)}</span>
  <div class="msg-text">${md(m.text)}</div></div>`).join("")
 :'<div class="empty">メンションはまだありません。<br>誰かに @'+esc(me().name)+' してもらうとここに出ます。</div>'));
}
function switcherModal(q=""){
 const items=[];
 state.servers.forEach(sv=>{items.push({icon:icon("chat",20),label:sv.name,sub:"サーバー",act:"open-server",id:sv.id});
 allChannels(sv).forEach(c=>items.push({icon:chanIcon(c.type),label:c.name,sub:sv.name,act:"switch-channel",id:c.id,server:sv.id}))});
 Object.values(state.users).filter(u=>u.id!==myId()).forEach(u=>
 items.push({icon:icon("users",20),label:u.name,sub:"@"+u.username,act:"open-dm",id:u.id}));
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
  ${[["text","# テキスト"],["announce"," アナウンス"],["voice"," ボイス"],["stage"," ステージ"],["forum"," フォーラム"]].map(([v,l])=>
   `<option value="${v}" ${c&&c.type===v?"selected":""}>${l}</option>`).join("")}</select></div>
 <div class="field"><label>トピック</label><input type="text" id="ch-topic" value="${esc(c?c.topic:"")}" placeholder="このチャンネルについて"></div>
 <div class="field"><label>低速モード（秒）</label>
  <input type="range" id="ch-slow" min="0" max="120" step="5" value="${c?.slowmode||0}">
  <div class="hint"><span id="ch-slow-val">${c?.slowmode||0}</span>秒に1回まで送信可能（0で無効）</div></div>
 <div class="switch-row"><div class="sl">年齢制限チャンネル<small>NSFWコンテンツを含む</small></div>
  <button class="switch ${c?.nsfw?"on":""}" id="ch-nsfw" data-action="toggle-nsfw"></button></div>
 ${c?`<div class="field"><label>チャンネル権限（ロール別）</label>
  ${(s.roles||[]).map(r=>`<div class="quest-row" style="padding:10px 12px">
    <span style="flex:1"><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${r.color}"></i> ${esc(r.name)}</span>
    ${[["view","閲覧"],["send","送信"],["react","リアクション"]].map(([k,l])=>{const v=c.perms?.[r.id]?.[k];
      const mark=v===true?"✓":v===false?"✕":"−";
      const bg=v===true?"background:#23a55a;color:#fff":v===false?"background:#f23f43;color:#fff":"";
      return `<button class="tag" data-action="chan-perm" data-id="${c.id}" data-role="${r.id}" data-perm="${k}"
        title="クリックで 許可→中立→拒否" style="cursor:pointer;${bg}">${mark} ${l}</button>`}).join("")}
   </div>`).join("")}</div>`:""}
 <input type="hidden" id="ch-cat" value="${catId||""}"><input type="hidden" id="ch-edit" value="${editId||""}">`,
 `${c?`<button class="btn red" data-action="delete-channel" data-id="${c.id}" style="margin-right:auto">削除</button>`:""}
  <button class="btn ghost" data-action="close-modal">キャンセル</button>
  <button class="btn" data-action="save-channel">${c?"保存":"作成"}</button>`));
 $("#ch-name").focus();
}

function settingsExtraBody(t,u,st){
 const sw=(label,sub,key)=>`<div class="switch-row"><div class="sl">${label}<small>${sub}</small></div>
   <button class="switch ${st[key]?"on":""}" data-action="toggle-setting" data-id="${key}"></button></div>`;
 if(t==="account")return `<h3>マイアカウント</h3>
   <div class="quest-row" style="padding:16px">${avatarHTML(u,64)}
    <div style="flex:1"><b style="font-size:18px">${esc(u.name)}</b>
     <div style="color:var(--muted)">${esc(u.username)}</div></div>
    <button class="btn" data-action="settings-tab" data-id="profile">プロフィールを編集</button></div>
   <div class="field" style="margin-top:18px"><label>ユーザー名</label>
    <input type="text" value="${esc(u.username)}" disabled></div>
   <div class="field"><label>接続状態</label>
    <input type="text" value="${isOnline()?"オンライン（バックエンド接続中）":"デモモード"}" disabled></div>`;
 if(t==="security")return `<h3>セキュリティ</h3>
   ${sw("二要素認証","ログイン時に追加の確認を求める","twoFactor")}
   ${sw("ログイン通知","新しい端末からのログインを知らせる","loginNotif")}
   <p style="color:var(--muted);margin-top:14px;line-height:1.7">パスワードはハッシュ化して保存され、GoogleログインはIDトークンを検証しています。</p>`;
 if(t==="devices")return `<h3>デバイス</h3>
   <div class="quest-row" style="padding:14px"><div style="flex:1"><b>このブラウザ</b>
    <div style="color:var(--muted);font-size:13px">現在ログイン中</div></div>
    <span class="tag" style="background:var(--green);color:#fff">現在のセッション</span></div>`;
 if(t==="connections")return `<h3>接続</h3>
   ${[["Google","ログインに使用中"],["Spotify","ボカロおすすめ連携"],["GitHub","開発連携"]]
     .map(([n,d])=>`<div class="quest-row" style="padding:14px"><div style="flex:1"><b>${n}</b>
       <div style="color:var(--muted);font-size:13px">${d}</div></div>
       <span class="tag">接続済み</span></div>`).join("")}`;
 if(t==="status")return `<h3>ステータス</h3>
   <div class="field"><label>オンラインステータス</label>
    <select id="pf-status">${[["online","オンライン"],["idle","退席中"],["dnd","取り込み中"],["offline","オフライン"]]
      .map(([v,l])=>`<option value="${v}" ${u.status===v?"selected":""}>${l}</option>`).join("")}</select></div>
   <div class="field"><label>カスタムステータス</label>
    <input type="text" id="pf-status-text" value="${esc(u.statusText||"")}" maxlength="60"></div>
   <div class="field"><label>アクティビティ（プレイ中）</label>
    <input type="text" id="pf-activity" value="${esc(u.activity||"")}" maxlength="40"></div>`;
 if(t==="widgets")return `<h3>ウィジェット</h3>
   ${sw("ゲームコレクション","プロフィールにプレイ中のゲームを表示","widgetGames")}
   ${sw("音楽ウィジェット","最近聴いた曲を表示","widgetMusic")}`;
 if(t==="tags")return `<h3>タグ</h3>
   <p style="color:var(--muted);line-height:1.7">サーバータグはサーバー設定から変更できます。メンバー一覧の名前横に表示されます。</p>`;
 if(t==="premium")return `<h3>Hibiki Premium</h3>
   <p style="line-height:1.8">課金要素はすべて無料です。${isPremium()?"Premium利用中（残り"+Math.ceil((state.premiumUntil-Date.now())/86400000)+"日）。":"Premiumページから全特典を受け取れます（初回無料・30日、更新300コイン）。"}</p>
   <button class="btn" data-action="go-premium" style="margin-top:12px">Premiumページを開く</button>`;
 if(t==="boosts")return `<h3>サーバーブースト</h3>
   <p style="color:var(--muted);line-height:1.7">ブーストは10コインで何回でもできます（1コメント=1コイン）。</p>
   <div class="quest-row" style="padding:14px;margin-top:12px"><div style="flex:1">
    <b>保有コイン</b></div><span class="coin">${icon("coin",15)} ${state.coins||0}</span></div>
   <h3 style="margin-top:20px">コイン履歴</h3>
   ${(state.coinLedger||[]).slice(0,20).map(l=>`<div class="quest-row" style="padding:10px 14px">
     <div style="flex:1">${esc(l.reason)}<div style="color:var(--muted);font-size:12px">${fmtTime(l.time)}</div></div>
     <b style="color:${l.delta>=0?"var(--green)":"var(--red)"}">${l.delta>=0?"+":""}${l.delta}</b></div>`).join("")
     ||'<div class="empty">履歴はまだありません。1コメント=1コイン稼げます</div>'}`;
 if(t==="gifts")return `<h3>ギフトインベントリ</h3><div class="empty">ギフトはまだありません</div>`;
 if(t==="chat")return `<h3>チャット</h3>
   ${sw("コンパクト表示","メッセージの間隔を詰める","compact")}
   ${sw("リンクプレビュー","URLの埋め込みカードを表示","linkPreview")}
   ${sw("絵文字を大きく表示","絵文字だけのメッセージを拡大","jumboEmoji")}`;
 if(t==="keybinds")return `<h3>キーバインド</h3>
   ${[["Ctrl/⌘ + K","クイックスイッチャー"],["Ctrl + /","ショートカット一覧"],["Enter","送信"],
      ["Shift + Enter","改行"],["Esc","閉じる"],["↑","直前の自分のメッセージを編集"]]
     .map(([k,d])=>`<div class="quest-row" style="padding:12px"><div style="flex:1">${d}</div>
       <kbd class="kbd">${k}</kbd></div>`).join("")}`;
 if(t==="language")return `<h3>言語・時間</h3>
   <div class="field"><label>言語</label><select><option selected>日本語</option><option>English</option></select></div>
   <div class="field"><label>時刻形式</label><select><option selected>24時間</option><option>12時間</option></select></div>`;
 if(t==="textimage")return `<h3>テキスト＆画像</h3>
   ${sw("画像プレビュー","添付画像をそのまま表示","imgPreview")}
   ${sw("GIF自動再生","アニメーションを自動で再生","gifAutoplay")}
   ${sw("リンクプレビュー","URLの埋め込みカードを表示","linkPreview")}`;
 if(t==="advanced")return `<h3>詳細設定</h3>
   ${sw("ハードウェアアクセラレーション","描画をGPUに任せる","hwAccel")}
   ${sw("開発者モード","IDコピー等の開発者向け表示","devMode")}
   <button class="btn gray" data-action="export-data" style="margin-top:14px">データをJSONで書き出す</button>`;
 return "";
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
 <div class="field"><label>代名詞</label><input type="text" id="pf-pronouns" value="${esc(u.pronouns||"")}" placeholder="例：she/her" maxlength="40"></div>
 <div class="field"><label>自己紹介</label><textarea id="pf-bio" maxlength="300">${esc(u.bio)}</textarea></div>
 <div class="row2">
  <div class="field"><label>アイコン文字（1〜2文字）</label><input type="text" id="pf-emoji" value="" placeholder="自動（名前の頭文字）" maxlength="4"></div>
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
  ${u.grad.map((c,i)=>`<input type="color" id="pf-g${i}" value="${c}">`).join("")}
  ${u.grad.length<10?`<button class="btn gray" data-action="grad-add">＋色追加</button>`:""}
  ${u.grad.length>2?`<button class="btn gray" data-action="grad-remove">−色削除</button>`:""}
  <span style="color:var(--muted);font-size:12px">${u.grad.length}/10色</span>
  <span style="font-size:18px">${nameHTML(u)}</span></div>
 <div class="switch-row"><div class="sl">グラデーションを流す<small>名前の色がアニメーションします</small></div>
  <button class="switch ${u.gradAnim?"on":""}" data-action="toggle-grad-anim"></button></div></div>
 <div class="field"><label>プロフィールバナー</label><div class="preset-grid">
  ${BG_PRESETS.slice(1).map(([n,v])=>`<button class="preset" data-action="set-banner" data-id="${esc(v)}" style="background:${v}">${n}</button>`).join("")}
 </div><div class="hint" style="margin-top:8px">画像：<input type="file" id="pf-banner-img" accept="image/*"></div></div>
 <div class="switch-row"><div class="sl">アニメーションアバター<small>Premium特典（無料）</small></div>
   <button class="switch ${u.animatedAvatar?"on":""}" data-action="toggle-animated-avatar"></button></div>
 <div class="field"><label>表示名フォント（Premium・無料）</label><div class="preset-grid">
   ${[["","標準"],["round","丸ゴシック"],["serif","明朝"],["mono","等幅"],["pop","ポップ"]]
     .map(([v,l])=>`<button class="preset ${(u.nameFont||"")===v?"sel":""}" data-action="set-name-font" data-id="${v}" style="background:#4e5058">${l}</button>`).join("")}
  </div></div>
  <div class="row2"><div class="field"><label>プロフィールテーマ色1</label>
   <input type="color" id="pf-theme1" value="${u.theme1||"#5865f2"}"></div>
  <div class="field"><label>プロフィールテーマ色2</label>
   <input type="color" id="pf-theme2" value="${u.theme2||"#eb459e"}"></div></div>
  <div class="field"><label>プロフィールバッジ（最大4つ）</label><div class="preset-grid">
  ${"      ".split(" ").map(b=>
   `<button class="preset ${(u.badges||[]).includes(b)?"sel":""}" data-action="toggle-badge" data-id="${b}" style="background:#4e5058;min-width:46px" title="${b}">${icon(b,20)}</button>`).join("")}
 </div></div>
 <div class="switch-row"><div class="sl">名前を光らせる<small>グラデーション名にグロー効果</small></div>
  <button class="switch ${u.glow?"on":""}" data-action="toggle-glow"></button></div>
 <div class="field"><label>オンライン状態</label><select id="pf-status">
  ${[["online"," オンライン"],["idle"," 退席中"],["dnd"," 取り込み中"],["offline"," オフライン"]].map(([v,l])=>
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
 <div class="field"><label>クライアントテーマ（Premium・無料）</label><div class="preset-grid">
   ${[["クリムゾン","#f23f43","linear-gradient(160deg,#1a0505,#3a0a12)"],["フォレスト","#23a55a","linear-gradient(160deg,#04150c,#0d2b1a)"],
      ["オーシャン","#00a8fc","linear-gradient(160deg,#02121f,#07304d)"],["サンセット","#ff7a18","linear-gradient(160deg,#1f0d02,#4d2407)"],
      ["ラベンダー","#a855f7","linear-gradient(160deg,#150826,#2e1065)"],["ミッドナイト","#5865f2",""],["ミント","#57f287","linear-gradient(160deg,#04150c,#0d2b1a)"]]
     .map(([n,c,bg])=>`<button class="preset" data-action="client-theme" data-id="${c}" data-bg="${esc(bg)}" style="background:linear-gradient(135deg,${c},#111)">${n}</button>`).join("")}
  </div></div>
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
  <div style="color:var(--muted);font-size:13px;line-height:1.9">Ctrl/+K 検索 ・ Enter 送信 ・ Shift+Enter 改行 ・ Esc 閉じる<br>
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
 <div class="field"><label>画面共有の画質（Premium・無料）</label>
  <select id="voice-quality">${["720p 30fps","1080p 60fps","1440p 60fps","4K 60fps"]
    .map(q=>`<option ${st.voiceQuality===q?"selected":""}>${q}</option>`).join("")}</select></div>
 <div class="switch-row"><div class="sl">プッシュトゥトーク<small>キーを押している間だけ送信</small></div>
  <button class="switch ${st.pushToTalk?"on":""}" data-action="toggle-setting" data-id="pushToTalk"></button></div>
 <div class="switch-row"><div class="sl">エコーキャンセル<small>スピーカーの回り込みを除去</small></div>
  <button class="switch ${st.echoCancel!==false?"on":""}" data-action="toggle-setting" data-id="echoCancel"></button></div>
 <button class="btn gray" data-action="mic-test"> マイクテスト（ポップ音）</button>`;
 }else if(t==="accessibility"){
 body=`<h3>アクセシビリティ</h3>
 <div class="field"><label>文字サイズ ${st.fontScale||100}%</label>
  <input type="range" id="font-scale" min="85" max="125" step="5" value="${st.fontScale||100}"></div>
 <div class="field"><label>彩度 ${st.saturation||100}%</label>
  <input type="range" id="saturation" min="0" max="150" step="5" value="${st.saturation||100}"></div>
 <div class="field"><label>メッセージ間隔 ${st.msgSpacing||100}%</label>
  <input type="range" id="msg-spacing" min="50" max="150" step="10" value="${st.msgSpacing||100}"></div>
 <div class="switch-row"><div class="sl">リンクに下線<small>リンクを見分けやすくする</small></div>
  <button class="switch ${st.underlineLinks?"on":""}" data-action="toggle-setting" data-id="underlineLinks"></button></div>
 <div class="switch-row"><div class="sl">アニメーションを減らす<small>紙吹雪などの演出を抑える</small></div>
  <button class="switch ${st.reduceMotion?"on":""}" data-action="toggle-setting" data-id="reduceMotion"></button></div>
 <div class="switch-row"><div class="sl">コンパクト表示<small>メッセージの間隔を詰める</small></div>
  <button class="switch ${st.compact?"on":""}" data-action="toggle-compact"></button></div>`;
 }else if(["account","security","devices","connections","status","widgets","tags","premium","boosts","gifts","chat","keybinds","language","textimage","advanced"].includes(t)){
  body=settingsExtraBody(t,u,st);
 }else{
 body=`<h3>データ</h3>
 <p style="color:var(--muted);line-height:1.7;margin-bottom:16px">
  オンライン時はCloudflareバックエンドに保存され、別端末でも同じサーバー・メッセージ・コインが使えます。
  デモモードのデータはこの端末のブラウザ内に保存されます。</p>
 <p style="margin-bottom:14px"><span class="online-dot" style="background:${isOnline()?"var(--green)":"#80848e"}"></span>
  ${isOnline()?"オンライン接続中（"+esc(me().username)+"）":"デモモード（ローカル保存）"}</p>
 ${isOnline()?`<button class="btn red" data-action="logout">ログアウト</button>`
            :`<button class="btn" data-action="login-open">ログイン / 新規登録</button>`}
 <div style="height:14px"></div>
 <button class="btn gray" data-action="export-data">データをJSONで書き出す</button>
 <button class="btn red" data-action="reset-data" style="margin-left:8px">初期状態に戻す</button>`;
 }
 openModal(`<div class="settings-layout">
 <nav class="settings-nav">
  ${[["ユーザー設定",[["account","マイアカウント"],["security","セキュリティ"],["devices","デバイス"],["connections","接続"]]],
     ["プロフィール",[["profile","プロフィール"],["status","ステータス"],["widgets","ウィジェット"],["tags","タグ"]]],
     ["課金設定",[["premium","Hibiki Premium"],["boosts","サーバーブースト"],["gifts","ギフトインベントリ"]]],
     ["アプリ設定",[["appearance","テーマ"],["accessibility","ユーザー補助"],["chat","チャット"],["notifications","通知"],
       ["keybinds","キーバインド"],["language","言語・時間"],["voice","音声・ビデオ"],["textimage","テキスト＆画像"],["advanced","詳細設定"]]],
     ["Hibiki",[["data","データ"]]]]
    .map(([head,items])=>`<div class="sn-head">${head}</div>`+items.map(([v,l])=>
      `<button class="${t===v?"sel":""}" data-action="settings-tab" data-id="${v}">${l}</button>`).join("")).join("")}
  <div class="sn-sep"></div>
  <button class="danger" data-action="logout">ログアウト</button>
  <div class="sn-version">Hibiki v8 ・ 課金要素全無料</div></nav>
 <div class="settings-main">${body}</div>
 <button class="settings-close" data-action="close-modal" title="閉じる (Esc)">${icon("x",20)}<span>ESC</span></button></div>`,true,"settings-full");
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
function pushMessage(text,author,extra={}){author=author||myId();
 const m={id:uid(),author,text,time:now(),reactions:{},replyTo:ui.replyTo||undefined,...extra};
 if(state.view==="dm"){(state.dms[state.activeDM]=state.dms[state.activeDM]||[]).push(m)}
 else{(state.messages[state.activeChannel]=state.messages[state.activeChannel]||[]).push(m)}
 ui.replyTo=null;
 if(author===myId()&&(m.text||m.sticker||m.image)){state.coins=(state.coins||0)+1;coinPop()}
 save();render();if(author===myId())popSound();
 if(isOnline()&&author===myId()){
   const channelId=state.view==="dm"?["dm",myId(),state.activeDM].sort().join(":").replace(/^dm:/,"dm:")
     :state.activeChannel;
   const dmId=state.view==="dm"?"dm:"+[myId(),state.activeDM].sort().join(":"):channelId;
   api("/api/messages","POST",{channelId:dmId,text:m.text,replyTo:m.replyTo,
     title:m.title,sticker:m.sticker,image:m.image&&m.image.length<900000?m.image:undefined,
     effect:m.effect,poll:m.poll})
     .then(r=>{m.id=r.message.id;m.time=r.message.time;
       if(typeof r.coins==="number")state.coins=r.coins;save();render()})
     .catch(e=>toast("送信に失敗しました: "+e.message));
 }
 return m;
}
const REPLIES=["それいいね！","わかる〜","なるほど、詳しく聞きたい","草","いいじゃん、やってみよう","おお、進んでるね","それは強い","あとで見てみる！","","最高かよ"];
function maybeReply(){
 if(isOnline())return;
 if(Math.random()>0.55)return;
 let who;
 if(state.view==="dm"){who=state.activeDM;if(state.users[who].status==="offline")return}
 else{const s=server();const pool=Object.keys(s.memberRoles).filter(id=>id!==myId()&&state.users[id]&&state.users[id].status==="online");
 if(!pool.length)return; who=pool[Math.floor(Math.random()*pool.length)]}
 setTimeout(()=>{ui.typing=who;renderMain();
 setTimeout(()=>{ui.typing=null;
  const text=state.users[who].bot?"コマンドは `/help`、プロフィール設定は左下の歯車からどうぞ！"
                 :REPLIES[Math.floor(Math.random()*REPLIES.length)];
  const m={id:uid(),author:who,text,time:now(),reactions:{}};
  if(state.view==="dm")state.dms[state.activeDM].push(m);
  else state.messages[state.activeChannel].push(m);
  save();render()},1100+Math.random()*900)},500);
}
setInterval(()=>{const due=(state.scheduled||[]).filter(x=>x.at<=Date.now());
 if(!due.length)return;
 state.scheduled=state.scheduled.filter(x=>x.at>Date.now());
 due.forEach(x=>{const prev={view:state.view,ch:state.activeChannel,dm:state.activeDM};
   state.view=x.view;state.activeChannel=x.channelId;state.activeDM=x.dm;
   pushMessage(x.text,myId(),{});
   state.view=prev.view;state.activeChannel=prev.ch;state.activeDM=prev.dm});
 save();renderMain();toast("予約メッセージを送信しました")},15000);
function sendCurrent(){
 const ta=$("#composer"); if(!ta)return;
 const text=ta.value.trim(); if(!text)return;
 const sv=server();
 {const ch=channel();if(ch?.slowmode&&state.view==="server"){
   const last=ui.lastSend?.[ch.id]||0,wait=ch.slowmode*1000-(Date.now()-last);
   if(wait>0){toast(`低速モード中です。あと${Math.ceil(wait/1000)}秒待ってください`);return}
   ui.lastSend=ui.lastSend||{};ui.lastSend[ch.id]=Date.now()}}
 if(state.view==="server"&&sv&&(sv.automod||[]).some(w=>w&&text.includes(w))){
  audit(sv,"のメッセージをAutoModがブロックしました");save();
  toast(" AutoMod：禁止ワードを含むため送信できません");return}
 ta.value="";if(state.drafts)delete state.drafts[state.activeChannel||state.activeDM];
 if(text.startsWith("/")){if(slash(text))return}
 pushMessage(text,myId(),ui.effect?{effect:ui.effect}:{}); if(ui.effect==="confetti")confetti(); ui.effect=""; maybeReply();
 requestAnimationFrame(()=>$("#composer")?.focus());
}
function slash(text){
 const [cmd,...rest]=text.slice(1).split(/\s+/); const arg=rest.join(" ");
 const botSay=t=>{pushMessage(t,"hibiki_bot");return true};
 switch(cmd){
 case "help":return botSay("**Hibikiコマンド**\n`/help` この一覧\n`/roll 100` サイコロ\n`/shrug` ¯\\_(ツ)_/¯\n`/me アクション` アクション表示\n`/nick 名前` 表示名を変更\n`/topic 文章` チャンネルトピックを変更\n`/poll 質問 / 選択肢1 / 選択肢2` 投票");
 case "roll":{const n=Math.max(2,parseInt(arg)||6);return botSay(` 1〜${n} の結果：**${1+Math.floor(Math.random()*n)}**`)}
 case "shrug":pushMessage("¯\\_(ツ)_/¯");return true;
 case "me":pushMessage("*"+(arg||"何かした")+"*");return true;
 case "nick":if(arg){me().name=arg.slice(0,32);save();render();toast("表示名を変更しました")}return true;
 case "topic":{const c=channel();if(c&&arg){c.topic=arg;save();render();toast("トピックを変更しました")}return true}
 case "poll":{const parts=arg.split("/").map(x=>x.trim()).filter(Boolean);
  const q=parts[0]||"どう思う？";const opts=parts.length>2?parts.slice(1):["賛成 ","反対 "];
  pushMessage("","hibiki_bot",{poll:{q,options:opts.map(label=>({label,votes:[]}))}});return true}
 default:toast("不明なコマンドです。/help をどうぞ");return true;
 }
}

/* ---------- クリック処理 ---------- */
document.addEventListener("click",e=>{
 const t=e.target.closest("[data-action]");
 if(e.target.closest(".popover")&&t&&t.tagName==="BUTTON"&&!["spoiler"].includes(t.dataset.action))
   setTimeout(closePopover,0);
 else if(!e.target.closest(".popover")&&!(t&&["profile","my-profile","server-menu","emoji","react-picker"].includes(t.dataset.action)))closePopover();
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
  if(isOnline()){const grad=[$("#ns-c1").value,$("#ns-c2").value],iconTxt=$("#ns-icon").value.trim();
   closeModal();api("/api/servers","POST",{name,icon:iconTxt||name.slice(0,1),grad})
    .then(r=>bootstrapOnline(r.id)).then(()=>{confetti();toast("サーバーを作成しました")})
    .catch(e=>toast(e.message));break}
  const sv=createServerFrom(name,$("#ns-icon").value.trim()||"",$("#ns-c1").value,$("#ns-c2").value);
  state.view="server";state.activeServer=sv.id;state.activeChannel=sv.categories[0].channels[0].id;
  closeModal();save();render();confetti();toast(`「${name}」を作成しました`);break}
 case "join-server":{const code=$("#join-code").value.trim();
  if(isOnline()){closeModal();api("/api/servers/join","POST",{code})
   .then(r=>bootstrapOnline(r.id)).then(()=>{confetti();toast("サーバーに参加しました")})
   .catch(e=>toast(e.message));break}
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
   <button data-action="invite"> 招待コードをコピー</button>
   <button data-action="server-settings"> サーバー設定</button>
   <button data-action="add-category"> カテゴリを作成</button>
   <button data-action="add-channel" data-id="${s.categories[0].id}"># チャンネルを作成</button>
   <button data-action="server-guide"> サーバーガイド</button>
   <button data-action="server-nick"> サーバープロフィール（ニックネーム）</button>
   <button data-action="make-folder" data-id="${s.id}"> フォルダに入れる</button>
   <button data-action="copy-hibiki-id" data-id="${s.id}" data-kind="server"> 識別IDをコピー</button>
   <button data-action="move-server" data-id="${s.id}" data-dir="-1"> サーバーを上へ</button>
   <button data-action="move-server" data-id="${s.id}" data-dir="1"> サーバーを下へ</button>
   <button class="danger" data-action="delete-server"> サーバーを削除</button>`);break}
 case "invite":closePopover();navigator.clipboard?.writeText(s.invite);toast("招待コード「"+s.invite+"」をコピーしました");closePopover();break;
 case "server-settings":closePopover();serverSettingsModal();break;
 case "add-category":{const name=prompt("カテゴリ名");if(name){s.categories.push({id:uid(),name,channels:[]});save();render()}closePopover();break}
 case "add-channel":e.stopPropagation();closePopover();channelModal(id);break;
 case "channel-settings":e.stopPropagation();channelModal(null,id);break;
 case "save-channel":{const name=$("#ch-name").value.trim().replace(/\s+/g,"-");if(!name){toast("名前を入力してください");break}
  if(isOnline()){const editId=$("#ch-edit").value;
   const payload={serverId:s.id,name,type:$("#ch-type").value,topic:$("#ch-topic").value,slowmode:+$("#ch-slow").value,nsfw:$("#ch-nsfw").classList.contains("on"),
     category:(s.categories.find(x=>x.id===$("#ch-cat").value)||{}).name};
   closeModal();
   (editId?api("/api/channels/"+editId,"PATCH",payload):api("/api/channels","POST",payload))
    .then(r=>{if(r.id)state.activeChannel=r.id;return bootstrapOnline()})
    .then(()=>toast("チャンネルを保存しました")).catch(e=>toast(e.message));break}
  const edit=$("#ch-edit").value;
  if(edit){const ch=allChannels(s).find(x=>x.id===edit);Object.assign(ch,{name,type:$("#ch-type").value,topic:$("#ch-topic").value,slowmode:+$("#ch-slow").value,nsfw:$("#ch-nsfw").classList.contains("on")})}
  else{const cat=s.categories.find(x=>x.id===$("#ch-cat").value)||s.categories[0];
   const ch={id:uid(),name,type:$("#ch-type").value,topic:$("#ch-topic").value,slowmode:+$("#ch-slow").value,nsfw:$("#ch-nsfw").classList.contains("on"),unread:0};
   cat.channels.push(ch);state.activeChannel=ch.id;state.messages[ch.id]=[];audit(s,`が #${ch.name} を作成しました`)}
  closeModal();save();render();break}
 case "delete-channel":{if(!confirm("このチャンネルを削除しますか？"))break;
  if(isOnline()){closeModal();api("/api/channels/"+id,"DELETE")
   .then(()=>bootstrapOnline()).then(()=>toast("削除しました")).catch(e=>toast(e.message));break}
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
 case "new-dm":openModal(modalShell("新しいDM",Object.values(state.users).filter(u=>u.id!==myId()).map(u=>`
  <button class="dm-item" data-action="open-dm" data-id="${u.id}" style="width:100%">${avatarHTML(u,36)}
  <span>${nameHTML(u)}<div style="font-size:12px;color:var(--muted)">${esc(u.username)}${u.pronouns?` ・ ${esc(u.pronouns)}`:""}</div></span></button>`).join("")));break;
 case "toggle-members":ui.showMembers=!ui.showMembers;ui.membersOpen=ui.showMembers;renderMembers();break;
 case "clear-search":ui.search="";renderMain();break;
 case "pins":{const pins=currentMessages().filter(m=>m.pinned);
  openModal(modalShell(" ピン留め",pins.length?pins.map(m=>`
   <div style="padding:10px;border-bottom:1px solid var(--active)">${nameHTML(state.users[m.author])}
   <span style="color:var(--faint);font-size:11px"> ${fmtTime(m.time)}</span>
   <div class="msg-text">${md(m.text)}</div></div>`).join("")
   :'<div class="empty">ピン留めされたメッセージはありません</div>'));break}
 case "send":sendCurrent();break;
 case "attach":$("#attach-file")?.click();break;
 case "gift":{earnCoins(0);confetti();pushMessage("ギフトを贈りました（Hibiki Premium・無料）",myId(),{effect:"confetti"});maybeReply();break}
 case "gif":{const r=t.getBoundingClientRect();
  popoverAt(r.right-424,r.top-440,`<div class="picker-tabs"><span class="sel">GIF</span><span data-action="sticker-picker">スタンプ</span><span data-action="emoji">絵文字</span></div>
   <input id="gif-search" placeholder="GIFを検索" style="width:100%;background:var(--rail);border:0;border-radius:4px;padding:9px 10px;outline:none;margin:8px 0">
   <div class="gif-grid">${["お祝い","笑い","驚き","ハート","拍手","ダンス","猫","ボカロ"]
     .map(l=>`<button data-action="gif-send" data-id="${l}">${l}</button>`).join("")}</div>`,"emoji-pop");break}
 case "gif-send":closePopover();pushMessage("GIF: "+id,myId(),{effect:"confetti"});maybeReply();break;
 case "sticker-picker":{const r=t.getBoundingClientRect();
  popoverAt(r.right-424,r.top-440,`<div class="picker-tabs"><span data-action="gif">GIF</span><span class="sel">スタンプ</span><span data-action="emoji">絵文字</span></div>
   <div class="pop-head">スタンプ</div><div class="emoji-grid" style="grid-template-columns:repeat(6,1fr)">
   ${STICKERS.map(([sid,label])=>`<button data-action="sticker" data-id="${sid}" title="${label}">${stickerSVG(sid,44)}</button>`).join("")}</div>`,"emoji-pop");break}
 case "sticker":closePopover();pushMessage("",myId(),{sticker:id});maybeReply();break;
 case "zoom-img":openModal(`<img src="${t.src}" style="width:100%;border-radius:10px;display:block">`,true);break;
 case "spoiler":t.classList.toggle("revealed");break;
 case "poll-vote":{const m=currentMessages().find(x=>x.id===id);if(!m||!m.poll)break;
  m.poll.options.forEach(o=>o.votes=o.votes.filter(v=>v!==myId()));
  m.poll.options[+t.dataset.idx].votes.push(myId());save();renderMain();popSound();
  if(isOnline())api("/api/messages/"+id+"/vote","POST",{idx:+t.dataset.idx}).catch(()=>{});break}
 case "boost":(async()=>{if(!(await spendCoins(250,"boost")))return;
   s.boost=(s.boost||0)+1;
   {const first=allChannels(s).find(x=>x.type==="text");
    if(first&&!isOnline()){(state.messages[first.id]=state.messages[first.id]||[]).push(
      {id:uid(),author:myId(),text:`**${me().name}** がサーバーをブーストしました！`,time:Date.now(),reactions:{},system:"boost"})}}
   save();render();confetti();popSound(880);syncServerExtras();
   toast(`ブーストしました！現在 ${s.boost} ブースト`)})();break;
 case "boost-old":s.boost=(s.boost||0)+1;save();renderSidebar();confetti();popSound(880);
  break;
 case "welcome-close":localStorage.setItem("hibiki-welcomed-v2","1");closeModal();confetti();break;
 case "toggle-sound":state.settings.sound=state.settings.sound===false?true:false;save();settingsModal(ui.settingsTab);break;
 case "toggle-compact":state.settings.compact=!state.settings.compact;save();render();settingsModal("appearance");break;
 case "toggle-glow":me().glow=!me().glow;save();render();syncProfile();settingsModal("profile");break;
 case "toggle-badge":{me().badges=me().badges||[];const i=me().badges.indexOf(id);
  if(i>=0)me().badges.splice(i,1);else if(me().badges.length<4)me().badges.push(id);else toast("バッジは4つまで");
  save();render();syncProfile();settingsModal("profile");break}
 case "dm-call":{const cid="dm:"+[myId(),state.activeDM].sort().join(":");
   if(state.voice&&state.voice.channelId===cid){leaveVoice()}
   else joinVoice(cid);break}
 case "emoji":{const r=t.getBoundingClientRect();
  popoverAt(r.right-424,r.top-496,`<div class="picker-tabs"><span data-action="gif">GIF</span><span data-action="sticker-picker">スタンプ</span><span class="sel">絵文字</span></div><input id="emoji-search" placeholder="絵文字を検索" style="width:100%;background:var(--rail);border:0;border-radius:4px;padding:9px 10px;outline:none;margin-bottom:8px">
   <div class="pop-head">絵文字</div>
   <div class="emoji-scroll">${EMOJI_CATS.map(([name,list])=>`
     <div class="pop-head">${name}</div>
     <div class="emoji-grid msg-emoji-grid">${list.map(e=>`<button data-action="insert-emoji" data-id="${e}">${e}</button>`).join("")}</div>`).join("")}</div>
   <div class="pop-head">オリジナルアイコン</div>
   <div class="emoji-grid">${REACTION_ICONS.map(([id2,label])=>`<button data-action="insert-emoji" data-id=":${id2}: " title="${label}">${icon(id2,26)}</button>`).join("")}</div>
   ${(()=>{const all=state.servers.flatMap(sv=>(sv.emojis||[]).map(e=>({...e,server:sv.name})));
     return all.length?`<div class="pop-head">カスタム絵文字（全サーバー）</div><div class="emoji-grid">
      ${all.map(e=>`<button data-action="insert-emoji" data-id=":${e.name}: " title=":${e.name}:（${esc(e.server)}）">${e.img?`<img src="${e.img}" style="width:28px;height:28px;object-fit:contain">`:esc(e.emoji)}</button>`).join("")}</div>`:""})()}`,"emoji-pop");break}
 case "insert-emoji":{const ta=$("#composer");if(ta){ta.value+=id;ta.focus()}break}
 case "react-picker":{const r=t.getBoundingClientRect();
  popoverAt(r.right-424,r.bottom+4,`<div class="pop-head">リアクション</div><div class="emoji-grid">
   ${REACTION_ICONS.map(([em,label])=>`<button data-action="react" data-id="${id}" data-emoji="${em}" title="${label}">${icon(em,26)}</button>`).join("")}</div>
   <div class="pop-head">絵文字</div><div class="emoji-grid msg-emoji-grid">
   ${MSG_EMOJIS.slice(0,24).map(e=>`<button data-action="react" data-id="${id}" data-emoji="${e}">${e}</button>`).join("")}</div>
   <div class="pop-head">スーパーリアクション（5コイン）</div><div class="emoji-grid">
   ${REACTION_ICONS.map(([em,label])=>`<button data-action="react" data-id="${id}" data-emoji="${em}-super" title="スーパー${label}" style="color:#f0b232">${icon(em,26)}</button>`).join("")}</div>`,"emoji-pop");break}
 case "react":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
  const em=t.dataset.emoji;
  if(em.endsWith("-super")&&!(m.reactions?.[em]||[]).includes(myId())){
    spendCoins(5,"super-reaction").then(ok=>{if(ok)applyReaction(id,em)});break}
  applyReaction(id,em);break}
 case "react-apply":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
  m.reactions=m.reactions||{};const em=t.dataset.emoji;
  m.reactions[em]=m.reactions[em]||[];
  const i=m.reactions[em].indexOf(myId());
  if(i>=0)m.reactions[em].splice(i,1);else m.reactions[em].push(myId());
  closePopover();save();renderMain();
  if(isOnline())api("/api/messages/"+id+"/react","POST",{emoji:em}).catch(()=>{});
  break}
 case "reply":ui.replyTo=id;renderMain();$("#composer")?.focus();break;
 case "cancel-reply":ui.replyTo=null;renderMain();break;
 case "feedback":{openModal(modalShell("フィードバック",`
   <div class="field"><label>種類</label><select id="fb-kind" class="text-input">
     <option>不具合</option><option>要望</option><option>質問</option><option>その他</option></select></div>
   <div class="field"><label>内容</label><textarea id="fb-text" class="text-input" rows="5" placeholder="気づいたこと・ほしい機能・質問を書いてね"></textarea></div>
   <button class="btn blurple" data-action="feedback-send">送信する</button>
   <div class="hint" style="margin-top:8px">送信内容は公式サーバーの #お知らせ ではなく、開発用に記録されます（この端末に保存）</div>`));break}
 case "feedback-send":{const kind=$("#fb-kind")?.value,text=$("#fb-text")?.value.trim();
   if(!text){toast("内容を入力してね");break}
   state.feedback=state.feedback||[];state.feedback.unshift({kind,text,time:Date.now(),by:myId()});
   const off=state.servers.find(sv=>sv.name==="Hibiki 公式");
   const fch=off?.channels.find(c=>c.name==="フィードバック"||c.name==="開発ログ");
   if(off&&fch&&state.online){const prev={view:state.view,sv:state.activeServer,ch:state.activeChannel};
     state.view="server";state.activeServer=off.id;state.activeChannel=fch.id;
     pushMessage(`【フィードバック：${kind}】\n${text}`,myId(),{});
     state.view=prev.view;state.activeServer=prev.sv;state.activeChannel=prev.ch}
   save();closeModal();toast("フィードバックありがとう！");break}
 case "quote":{const m=currentMessages().find(x=>x.id===id);const ta=$("#composer");
   if(m&&ta){ta.value=`> ${m.text.split("\n")[0]}\n`+ta.value;ta.focus();
     state.drafts=state.drafts||{};state.drafts[state.activeChannel||state.activeDM]=ta.value;save()}break}
 case "bookmark":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
   state.bookmarks=state.bookmarks||[];
   if(state.bookmarks.some(b=>b.id===id)){state.bookmarks=state.bookmarks.filter(b=>b.id!==id);toast("ブックマークを外しました")}
   else{state.bookmarks.unshift({id,text:m.text,author:m.author,time:m.time,channel:channel()?.name||"DM"});toast("ブックマークしました")}
   save();break}
 case "bookmarks":{const list=state.bookmarks||[];
   openModal(modalShell("ブックマーク",(state.scheduled||[]).length?`<div class="quest-row" style="padding:10px 12px"><div style="flex:1"><b>予約送信中</b><div>${state.scheduled.map(x=>esc(x.text)+"（"+fmtTime(x.at)+"）").join("<br>")}</div></div></div>`:"")+(list.length?list.map(b=>`<div class="quest-row" style="padding:10px 12px">
     <div style="flex:1"><b>${esc(state.users[b.author]?.name||"")}</b> <span style="color:var(--faint);font-size:12px">#${esc(b.channel)} ${fmtTime(b.time)}</span>
     <div>${md(b.text)}</div></div>
     <button class="btn gray" data-action="bookmark" data-id="${b.id}">外す</button></div>`).join("")
     :'<div class="empty">ブックマークはまだありません</div>'));break}
 case "schedule":{const ta=$("#composer");const text=ta?.value.trim();
   if(!text){toast("先にメッセージを入力してね");break}
   const mins=prompt("何分後に送信する？（分）","5");if(mins===null)break;
   const at=Date.now()+Math.max(1,+mins||5)*60000;
   state.scheduled=state.scheduled||[];
   state.scheduled.push({id:uid(),text,at,channelId:state.activeChannel,dm:state.activeDM,view:state.view});
   ta.value="";if(state.drafts)delete state.drafts[state.activeChannel||state.activeDM];
   save();toast(`${mins}分後に予約しました`);break}
 case "pin":{const m=currentMessages().find(x=>x.id===id);m.pinned=!m.pinned;save();renderMain();
  if(isOnline())api("/api/messages/"+id,"PATCH",{pinned:m.pinned}).catch(()=>{});
  toast(m.pinned?"ピン留めしました":"ピン留めを解除しました");break}
 case "edit-msg":ui.editing=id;renderMain();$("#edit-box")?.focus();break;
 case "delete-msg":{ui.keepScroll=$("#messages")?.scrollTop;if(!e.ctrlKey&&!confirm("このメッセージを削除しますか？（Ctrlを押しながらだと確認なし）"))break;
  if(state.view==="dm")state.dms[state.activeDM]=state.dms[state.activeDM].filter(x=>x.id!==id);
  else state.messages[state.activeChannel]=state.messages[state.activeChannel].filter(x=>x.id!==id);
  save();renderMain();
  if(isOnline())api("/api/messages/"+id,"DELETE").catch(()=>{});
  break}
 case "profile":{const u=state.users[id];const r=t.getBoundingClientRect();
  popoverAt(r.right+12<innerWidth-320?r.right+12:r.left-312,r.top,profileCard(u),"profile-pop");break}
 case "my-profile":settingsModal("profile");break;
 case "open-settings":settingsModal("profile");break;
 case "settings-tab":settingsModal(id);break;
 case "toggle-mute":state.muted=!state.muted;
    if(localStream)localStream.getAudioTracks().forEach(t=>t.enabled=!state.muted);
    save();render();break;
 case "toggle-deafen":state.deafened=!state.deafened;if(state.deafened)state.muted=true;
    if(localStream)localStream.getAudioTracks().forEach(t=>t.enabled=!state.muted);
    save();render();attachVoiceMedia();break;
 case "voice-join":joinVoice(c.id);break;
 case "voice-leave":leaveVoice();break;
 case "voice-video":toggleVideo();break;
 case "voice-share":toggleScreen();break;
 /* 設定 */
 case "set-frame":if(id==="angel"&&!me()?.admin){toast("天使の羽フレームはひびきっち限定です");break}me().frame=id;save();render();syncProfile();settingsModal("profile");break;
 case "set-grad":me().grad=[t.dataset.a,t.dataset.b];save();render();syncProfile();settingsModal("profile");break;
 case "grad-add":{const u=me();if(u.grad.length<10)u.grad.push(u.grad[u.grad.length-1]);
   save();syncProfile();settingsModal("profile");break}
 case "grad-remove":{const u=me();if(u.grad.length>2)u.grad.pop();
   save();syncProfile();settingsModal("profile");break}
 case "toggle-grad-anim":me().gradAnim=!me().gradAnim;save();render();syncProfile();settingsModal("profile");break;
 case "set-banner":me().banner=id;me().bannerImg="";save();render();syncProfile();settingsModal("profile");break;
 case "clear-avatar":me().avatar="";save();render();syncProfile();settingsModal("profile");break;
 case "set-theme":state.settings.theme=id;save();render();settingsModal("appearance");break;
 case "set-bg":state.settings.bg=id;state.settings.bgImage="";save();render();settingsModal("appearance");break;
 case "clear-bg-img":state.settings.bgImage="";save();render();settingsModal("appearance");break;
 case "set-accent":state.settings.accent=id;save();render();settingsModal("appearance");break;
 case "ss-banner":s.banner=id;s.bannerImg="";save();render();toast("バナーを変更しました");break;
 case "create-role":{const r={id:uid(),name:"新しいロール",color:"#99aab5",grad:null,perms:{}};
  DEFAULT_PERMS.forEach(k=>r.perms[k]=true);
  s.roles.unshift(r);audit(s,"がロール「新しいロール」を作成しました");
  save();syncServerExtras();renderMembers();roleEditModal(r.id);break}
 case "delete-role":s.roles=s.roles.filter(r=>r.id!==id);save();serverSettingsModal("roles");renderMembers();break;
 case "save-server-settings":s.name=$("#ss-name").value.trim()||s.name;s.icon=$("#ss-icon").value.trim()||s.icon;
  if($("#ss-invite"))s.invite=$("#ss-invite").value.trim().toLowerCase().replace(/[^a-z0-9-]/g,"")||s.invite;
  closeModal();save();render();toast("サーバー設定を保存しました");
  if(isOnline())api("/api/servers/"+s.id,"PATCH",{name:s.name,icon:s.icon,banner:s.banner,
   bannerImg:s.bannerImg&&s.bannerImg.length<400000?s.bannerImg:"",
   iconImg:s.iconImg&&s.iconImg.length<400000?s.iconImg:"",
   automod:s.automod,emojis:s.emojis,boost:s.boost,invite:s.invite}).catch(e=>toast(e.message));
  break;
 case "delete-server":closePopover();{if(!confirm(`「${s.name}」を削除しますか？この操作は戻せません。`))break;
  const deletedId=s.id;
  state.servers=state.servers.filter(x=>x.id!==s.id);
  state.joinedDiscover=state.joinedDiscover.filter(x=>x!==s.invite);
  if(state.servers.length){state.activeServer=state.servers[0].id;
   state.activeChannel=allChannels(state.servers[0])[0]?.id}
  else state.view="friends";
  closeModal();closePopover();save();render();toast("サーバーを削除しました");
  if(isOnline())api("/api/servers/"+deletedId,"DELETE").then(()=>bootstrapOnline()).catch(e=>toast(e.message));
  break}
 case "go-view":state.view=id;ui.sidebarOpen=false;save();render();break;
 case "shop-buy":{(async()=>{const item=SHOP.find(x=>x.id===id);if(!item)return;
  if(!state.inventory.includes(id)){
   if(!(await spendCoins(item.price,"shop:"+id)))return;
   state.inventory.push(id);confetti();toast(`「${item.name}」を購入しました`)}
  if(item.kind==="frame")me().frame=item.value;
  if(item.kind==="effect")me().effect=item.value;
  if(item.kind==="nameplate")me().nameplate=item.value;
  if(item.kind==="bg"){state.settings.bg=item.value;state.settings.bgImage=""}
  save();render();syncProfile()})();break}
 case "quest-claim":{const q=questList().find(x=>x.id===id);
  if(q&&!state.quests[id]&&q.prog>=q.goal){state.quests[id]=true;earnCoins(q.reward);
   confetti();popSound(880);save();render();toast(` ${q.reward} コイン獲得！`)}break}
 case "install-bot":{const b=BOTS.find(x=>x.id===id);if(!b||!s)break;
  if(isOnline()){if(id in s.memberRoles){toast("すでに追加済みです");break}
   api("/api/bots/install","POST",{serverId:s.id,botId:id})
    .then(()=>bootstrapOnline()).then(()=>{confetti();toast(b.name+" を追加しました")})
    .catch(e=>toast(e.message));break}
  if(id in s.memberRoles){toast("すでに追加済みです");break}
  state.users[id]={...(state.users[id]||{}),id,name:b.name,username:id,avatar:b.icon,emoji:b.emoji,color:b.color,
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
  m.thread=m.thread||[];m.thread.push({id:uid(),author:myId(),text,time:now()});
  save();renderMain();renderMembers();popSound();
  if(isOnline())api("/api/messages/"+ui.thread+"/thread","POST",{text}).catch(()=>{});break}
 case "forum-new":openModal(modalShell("フォーラム投稿",`
  <div class="field"><label>タイトル</label><input type="text" id="forum-title" placeholder="トピック名" maxlength="80"></div>
  <div class="field"><label>本文</label><textarea id="forum-body" placeholder="内容を書こう"></textarea></div>
  <div class="field"><label>タグ</label><input type="text" id="forum-tag-input" placeholder="例：質問" maxlength="20"></div>`,
  `<button class="btn ghost" data-action="close-modal">キャンセル</button>
   <button class="btn" data-action="forum-post">投稿</button>`));$("#forum-title").focus();break;
 case "forum-post":{const title=$("#forum-title").value.trim(),body=$("#forum-body").value.trim();
  if(!title||!body){toast("タイトルと本文を入力してください");break}
  pushMessage(body,myId(),{title,thread:[]});closeModal();confetti();break}
 case "forward":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
  openModal(modalShell("転送先を選ぶ",Object.values(state.users).filter(u=>u.id!==myId()).map(u=>`
   <button class="dm-item" data-action="forward-to" data-id="${u.id}" data-msg="${id}" style="width:100%">
   ${avatarHTML(u,36)}<span>${nameHTML(u)}</span></button>`).join("")));break}
 case "forward-to":{const src=[...Object.values(state.messages).flat(),...Object.values(state.dms).flat()]
   .find(x=>x.id===t.dataset.msg);
  if(src){(state.dms[id]=state.dms[id]||[]).push({id:uid(),author:myId(),
   text:" 転送："+src.text,time:now(),reactions:{}});save();toast("転送しました")}
  closeModal();break}
 case "speak":{const m=currentMessages().find(x=>x.id===id);
  if(m&&window.speechSynthesis){const ut=new SpeechSynthesisUtterance(m.text.replace(/[*`#]/g,""));
   ut.lang="ja-JP";speechSynthesis.speak(ut)}else toast("読み上げに対応していません");break}
 case "effect":ui.effect=ui.effect===""?"glow":ui.effect==="glow"?"shake":ui.effect==="shake"?"confetti":"";
  renderMain();$("#composer")?.focus();
  toast(ui.effect?`エフェクト：${{glow:" グロー",shake:" シェイク",confetti:" 紙吹雪"}[ui.effect]}`:"エフェクトなし");break;
 case "events":closePopover();eventsModal();break;
 case "event-interest":{const ev=s.events.find(x=>x.id===id);
  if(ev){const i=ev.interested.indexOf(myId());
   if(i>=0)ev.interested.splice(i,1);else{ev.interested.push(myId());confetti()}
   save();eventsModal()}break}
 case "event-create":{const title=$("#ev-title").value.trim();if(!title){toast("イベント名を入力してください");break}
  const dt=$("#ev-date").value.trim().replace(" ","T");
  s.events.push({id:uid(),title,date:dt&&!isNaN(Date.parse(dt))?dt:new Date(now()+864e5).toISOString(),
   place:$("#ev-place").value.trim()||" ロビー",interested:[myId()]});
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
 case "test-webhook":{const w=s.webhooks[+id];
  if(isOnline()&&w){syncServerExtras();
   setTimeout(()=>{fetch(API_BASE+"/api/webhooks/"+s.id+"/"+w.id,{method:"POST",
     headers:{"Content-Type":"application/json"},
     body:JSON.stringify({text:"Webhookテスト送信です。外部サービスからこう届きます。"})})
     .then(r=>r.json()).then(d=>{if(d.error)toast(d.error);else{closeModal();toast("Webhookメッセージを送信しました")}})
     .catch(e=>toast(e.message))},800);break}
  const first=allChannels(s).find(x=>x.type==="text");
  if(w&&first){state.users["webhook_"+w.id]={id:"webhook_"+w.id,name:w.name,username:"webhook",avatar:"",
   emoji:"",color:"#80848e",frame:"none",grad:["#dbdee1","#dbdee1"],status:"online",statusText:"",
   bio:"Webhook",banner:"#2b2d31",bot:true,badges:[]};
   (state.messages[first.id]=state.messages[first.id]||[]).push({id:uid(),author:"webhook_"+w.id,
    text:"Webhookテスト送信です 外部サービスからこう届きます。",time:now(),reactions:{}});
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
 case "test-notif":toast(" テスト通知：メンション通知はオンです");popSound(880);break;
 case "mic-test":popSound(660);setTimeout(()=>popSound(880),180);toast(" マイクテストOK（デモ）");break;
 case "soundboard":popSound(+id);setTimeout(()=>popSound(+id*1.25),140);break;
 case "auth-tab":authModal(id);break;
 case "auth-submit":authSubmit(id);break;
 case "auth-demo":sessionStorage.setItem("hibiki-demo","1");closeModal();
   if(!localStorage.getItem("hibiki-welcomed-v2"))showWelcome();break;
 case "logout":closeModal();logout();break;
 case "login-open":closeModal();authModal("login");break;
 case "toggle-chan-mute":{const cid=state.activeChannel;
   const i=state.mutedChannels.indexOf(cid);
   if(i>=0){state.mutedChannels.splice(i,1);toast("このチャンネルの通知をオンにしました")}
   else{state.mutedChannels.push(cid);toast("このチャンネルをミュートしました")}
   save();render();break}
 case "status-picker":{const r=t.getBoundingClientRect();const u=me();
   popoverAt(r.left,Math.max(8,r.top-330),`
    <div style="display:flex;gap:10px;align-items:center;padding:6px">${avatarHTML(u,40)}
     <div><div>${nameHTML(u)}</div><div style="color:var(--muted);font-size:12px">@${esc(u.username)}</div></div></div>
    <div class="pop-head">ステータス</div>
    ${[["online","オンライン","#23a55a"],["idle","退席中","#f0b232"],["dnd","取り込み中","#f23f43"],["offline","オフライン","#80848e"]]
      .map(([v,l,c])=>`<button data-action="set-status" data-id="${v}">
       <span class="status-dot" style="background:${c}"></span> ${l} ${u.status===v?icon("check",15):""}</button>`).join("")}
    <button data-action="custom-status">${icon("edit",15)} カスタムステータスを設定</button>
    <button data-action="open-settings">${icon("gear",15)} ユーザー設定</button>
    ${isOnline()?`<button class="danger" data-action="logout">${icon("logout",15)} ログアウト</button>`:""}`);break}
 case "set-status":me().status=id;closePopover();save();render();syncProfile();break;
 case "custom-status":{closePopover();const v=prompt("カスタムステータス",me().statusText||"");
   if(v!==null){me().statusText=v.slice(0,60);save();render();syncProfile()}break}
 case "server-guide":closePopover();openModal(modalShell(esc(s.name)+" サーバーガイド",`
   <div class="quest-row"><span style="color:var(--accent)">${icon("compass",30)}</span>
    <div><b>ようこそ！</b><div style="color:var(--muted);font-size:13px">まずはこのチャンネルを見てみよう</div></div></div>
   ${allChannels(s).filter(c=>c.type!=="voice").slice(0,6).map(c=>`
    <button class="dm-item" data-action="open-channel" data-id="${c.id}" style="width:100%">
     <span class="hash">${chanIcon(c.type,19,c.name)}</span><span style="text-align:left"><b>${esc(c.name)}</b>
     <div style="color:var(--muted);font-size:12px">${esc(c.topic||"")}</div></span></button>`).join("")}
   <div class="quest-row" style="margin-top:12px"><span style="color:var(--accent)">${icon("users",30)}</span>
    <div><b>メンバー ${Object.keys(s.memberRoles).length}人</b>
    <div style="color:var(--muted);font-size:13px">招待コード: ${esc(s.invite)}</div></div></div>`));break;
 case "activities":openModal(modalShell("アクティビティ",`
   <div class="shop-grid" style="padding:0">
    ${[["dice","サイコロ","1〜6を振る","linear-gradient(135deg,#5865f2,#00a8fc)"],
       ["coin-flip","コイントス","表か裏か","linear-gradient(135deg,#f0b232,#ff7a18)"],
       ["guess","数字当て","1〜10を当てる","linear-gradient(135deg,#23a55a,#00c6ff)"],
       ["janken","じゃんけん","Botと対戦","linear-gradient(135deg,#ec4899,#7b5cff)"]]
      .map(([aid,name,desc,bg])=>`<div class="shop-card">
       <div class="shop-preview" style="background:${bg};color:#fff">${icon("rocket",48)}</div>
       <div class="shop-body"><h3>${name}</h3><p>${desc}</p>
       <button class="btn" data-action="activity-play" data-id="${aid}" style="width:100%">プレイ</button></div></div>`).join("")}
   </div><div id="activity-result" style="text-align:center;font-size:20px;font-weight:800;padding:14px"></div>`));break;
 case "activity-play":{const el=$("#activity-result");let text="";
   if(id==="dice")text="サイコロ: "+(1+Math.floor(Math.random()*6));
   if(id==="coin-flip")text=Math.random()<.5?"表！":"裏！";
   if(id==="guess"){const n=1+Math.floor(Math.random()*10);const g=prompt("1〜10の数字を入力");
     text=g===null?"":(+g===n?"正解！ "+n:"残念、正解は "+n)}
   if(id==="janken"){const hands=["グー","チョキ","パー"];const bot=hands[Math.floor(Math.random()*3)];
     const g=prompt("グー / チョキ / パー");text=g?"あなた: "+g+" / Bot: "+bot:""}
   if(el)el.textContent=text;popSound(760);break}
 case "shortcuts":openModal(modalShell("キーボードショートカット",`
   ${[["Ctrl / Cmd + K","クイックスイッチャー"],["Ctrl / Cmd + /","この一覧"],
      ["Enter","メッセージ送信"],["Shift + Enter","改行"],["Esc","モーダルを閉じる"]]
     .map(([k,v])=>`<div class="quest-row" style="padding:10px 14px"><code>${k}</code>
      <span style="color:var(--muted)">${v}</span></div>`).join("")}`));break;
 case "claim-premium":{
   if(isPremium()){const days=Math.ceil((state.premiumUntil-Date.now())/86400000);
     toast("Premium利用中です（残り"+days+"日）。期限が切れてから更新できます");break}
   const first=!state.premiumClaimed;
   const renew=async()=>{
     if(!first){const ok=await spendCoins(300,"Premium更新（30日）");if(!ok)return}
     if(first){earnCoins(100);state.premiumClaimed=true}
     me().badges=[...new Set([...(me().badges||[]),"gem","crown","star"])].slice(0,4);
     me().frame="rainbow";me().effect="sparkle";
     state.premium=true;state.premiumUntil=Date.now()+30*86400000;
     save();render();syncProfile();confetti();
     toast(first?"Premium全特典を受け取りました（30日間）":"Premiumを30日更新しました")};
   renew();break}
 case "toggle-animated-avatar":me().animatedAvatar=!me().animatedAvatar;
   save();render();syncProfile();settingsModal("profile");break;
 case "client-theme":state.settings.accent=id;state.settings.bg=t.dataset.bg||"";
   state.settings.bgImage="";save();render();settingsModal("appearance");
   toast("クライアントテーマを変更しました（無料）");break;
 case "gacha":(async()=>{
   if(!(await spendCoins(30,"gacha")))return;
   const pool=[...SHOP.filter(x=>!state.inventory.includes(x.id)).map(x=>({type:"item",item:x})),
     {type:"coins",amount:50},{type:"coins",amount:20},{type:"coins",amount:100},
     {type:"badge",badge:"gem"},{type:"badge",badge:"flame"}];
   const prize=pool[Math.floor(Math.random()*pool.length)];
   confetti();
   if(prize.type==="item"){state.inventory.push(prize.item.id);toast("ガチャ: 「"+prize.item.name+"」獲得！")}
   else if(prize.type==="coins"){await earnCoins(prize.amount);toast("ガチャ: "+prize.amount+"コイン獲得！")}
   else{me().badges=[...new Set([...(me().badges||[]),prize.badge])].slice(0,4);syncProfile();toast("ガチャ: バッジ獲得！")}
   save();render()})();break;
 case "join-discover-online":closeModal();
   api("/api/servers/join","POST",{code:id}).then(r=>bootstrapOnline(r.id))
    .then(()=>toast("サーバーに参加しました")).catch(e=>toast(e.message));break;
 case "focus-composer":$("#composer")?.focus();break;
 case "go-apps":state.view="apps";save();render();break;
 case "forum-tag":ui.forumTag=id;renderMain();break;
 case "server-nick":{closePopover();state.serverNick=state.serverNick||{};
   const cur=state.serverNick[s.id]||"";
   openModal(modalShell("サーバープロフィール",`
    <div class="field"><label>このサーバーでのニックネーム</label>
     <input type="text" id="server-nick-input" value="${esc(cur)}" placeholder="${esc(me().name)}" maxlength="32">
     <div class="hint">このサーバー内だけ表示名が変わります（Premium・無料）</div></div>`,
    `<button class="btn ghost" data-action="close-modal">キャンセル</button>
     <button class="btn" data-action="server-nick-save">保存</button>`));
   $("#server-nick-input")?.focus();break}
 case "server-nick-save":{state.serverNick=state.serverNick||{};
   const v=$("#server-nick-input").value.trim();
   if(v)state.serverNick[s.id]=v;else delete state.serverNick[s.id];
   save();closeModal();render();toast("サーバープロフィールを保存しました");break}
 case "set-name-font":me().nameFont=id;save();render();syncProfile();settingsModal("profile");break;
 case "friend-tab":ui.friendTab=id;renderMain();break;
 case "friend-search-btn":{(async()=>{
   const q=$("#friend-search").value.trim();const box=$("#friend-results");
   if(!q||!box)return;
   let users=[];
   if(isOnline()){try{users=(await api("/api/users/search?q="+encodeURIComponent(q))).users||[]}catch(e){toast(e.message)}}
   else users=Object.values(state.users).filter(u=>u.id!==myId()&&(u.name.includes(q)||u.username.includes(q)));
   box.innerHTML=users.length?users.map(u=>`<div class="friend-row">
     <div><div class="fname">${esc(u.name)}</div><div class="fsub">${esc(u.username)}</div></div>
     <div class="friend-actions"><button class="btn" data-action="friend-dm-online" data-id="${u.id}"
      data-name="${esc(u.name)}" data-username="${esc(u.username)}">DMを開く</button></div></div>`).join("")
    :'<div class="empty">見つかりませんでした</div>'})();break}
 case "friend-dm-online":{if(!state.users[id])state.users[id]={id,name:t.dataset.name,username:t.dataset.username,
    color:"#5865f2",status:"online",statusText:"",bio:"",badges:[],frame:"none"};
   state.dms[id]=state.dms[id]||[];state.view="dm";state.activeDM=id;save();render();break}
 case "ac-insert":{const ta=$("#composer");if(ta){const pos=ta.selectionStart;
   const before=ta.value.slice(0,pos).replace(/([/@])[^\s/@]*$/,id);
   ta.value=before+ta.value.slice(pos);ta.focus();
   ta.setSelectionRange(before.length,before.length)}
  closePopover();ui.acOpen=false;break}
 case "go-premium":closeModal();state.view="premium";save();render();break;
 case "save-server-tag":s.tag=$("#ss-tag").value.trim();save();render();syncServerExtras();toast("サーバータグを保存しました");break;
 case "enable-community":s.community=true;save();syncServerExtras();serverSettingsModal("community");toast("コミュニティを有効にしました");break;
 case "toggle-nsfw":t.classList.toggle("on");break;
 case "chan-perm":{const ch=allChannels(s).find(x=>x.id===id);if(!ch)break;
   ch.perms=ch.perms||{};ch.perms[t.dataset.role]=ch.perms[t.dataset.role]||{};
   const k=t.dataset.perm;const cur=ch.perms[t.dataset.role][k];
   ch.perms[t.dataset.role][k]=cur===undefined?true:cur===true?false:undefined;
   save();channelModal(null,id);toast("チャンネル権限を更新しました");break}
 case "role-perm":{const r=(s.roles||[]).find(x=>x.id===id);if(!r)break;
   r.perms=r.perms||{};r.perms[t.dataset.perm]=!r.perms[t.dataset.perm];
   save();syncServerExtras();serverSettingsModal("roles");break}
 case "thread-rename":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
   const name=prompt("スレッド名",m.title||"");if(name){m.title=name;save();render()}break}
 case "thread-archive":{const m=currentMessages().find(x=>x.id===id);if(!m)break;
   m.archived=true;ui.thread=null;save();render();toast("スレッドをアーカイブしました");break}
 case "group-dm":{const names=Object.values(state.users).filter(u=>u.id!==myId()&&!u.bot).slice(0,3);
   const gid="group:"+uid();state.users[gid]={id:gid,name:names.map(u=>u.name).join(", "),
     username:"group",color:"#5865f2",status:"online",statusText:"グループDM",bio:"",badges:[],frame:"none"};
   state.dms[gid]=[{id:uid(),author:"hibiki_bot",text:"グループDMを作成しました。",time:Date.now(),reactions:{}}];
   state.view="dm";state.activeDM=gid;save();render();toast("グループDMを作成しました");break}
 case "raise-hand":toast("手を挙げました。主催者の承認待ちです");popSound(660);break;
 case "follow-announce":toast("アナウンスチャンネルをフォローしました");break;
 case "role-edit":roleEditModal(id);break;
 case "everyone-perm":{const perms=everyonePermsOf(s);perms[t.dataset.perm]=!perms[t.dataset.perm];
   save();syncServerExtras();t.classList.toggle("on");break}
 case "role-edit-tab":roleEditModal(id,t.dataset.tab);break;
 case "role-color":{const r=(s.roles||[]).find(x=>x.id===id);if(r){r.color=t.dataset.color;r.grad=null;save();syncServerExtras();roleEditModal(id)}break}
 case "role-flag":{const r=(s.roles||[]).find(x=>x.id===id);if(r){r[t.dataset.perm]=!r[t.dataset.perm];save();syncServerExtras();roleEditModal(id)}break}
 case "role-perm2":{const r=(s.roles||[]).find(x=>x.id===id);if(r){r.perms=r.perms||{};r.perms[t.dataset.perm]=!r.perms[t.dataset.perm];save();syncServerExtras();t.classList.toggle("on")}break}
 case "role-save":{const r=(s.roles||[]).find(x=>x.id===id);if(!r)break;
   r.name=$("#re-name").value.trim()||r.name;
   r.icon=($("#re-icon")?.value||"").trim().slice(0,4);
   const c1=$("#re-color").value,c2=$("#re-color2").value;
   r.color=c1;r.grad=c1!==c2?[c1,c2]:null;
   save();syncServerExtras();render();roleEditModal(id);toast("ロールを保存しました");break}
 case "toggle-folder":{const f=(state.folders||[]).find(x=>x.id===id);
   if(f){f.open=!f.open;save();renderRail()}break}
 case "make-folder":{state.folders=state.folders||[];
   const name=prompt("フォルダ名","新しいフォルダ");if(!name)break;
   state.folders.push({id:uid(),name,color:"#5865f2",serverIds:[id],open:true});
   closePopover();save();render();toast("フォルダを作成しました");break}
 case "copy-msg":{const m=currentMessages().find(x=>x.id===id);
   navigator.clipboard?.writeText(m?m.text:"");closePopover();toast("コピーしました");break}
 case "copy-id":navigator.clipboard?.writeText(id);closePopover();toast("IDをコピーしました");break;
 case "mark-unread":{const c=channel();if(c)c.unread=(c.unread||0)+1;closePopover();save();render();break}
 case "move-server":{const i=state.servers.findIndex(x=>x.id===id);
   const j=i+(+t.dataset.dir);if(i<0||j<0||j>=state.servers.length)break;
   [state.servers[i],state.servers[j]]=[state.servers[j],state.servers[i]];
   state.serverOrder=state.servers.map(x=>x.id);closePopover();save();render();break}
 case "move-channel":{const sv=server();if(!sv)break;
   for(const cat of sv.categories){const i=cat.channels.findIndex(x=>x.id===id);
     if(i>=0){const j=i+(+t.dataset.dir);
       if(j>=0&&j<cat.channels.length)[cat.channels[i],cat.channels[j]]=[cat.channels[j],cat.channels[i]];
       break}}
   closePopover();save();render();break}
 case "copy-hibiki-id":navigator.clipboard?.writeText(hibikiId(t.dataset.kind||"server",id));
   closePopover();toast("識別IDをコピーしました: "+hibikiId(t.dataset.kind||"server",id));break;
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
 if(id==="profile-note"){state.notes=state.notes||{};state.notes[e.target.dataset.noteFor]=e.target.value;save();return}
 if(id==="perm-search"){const q=e.target.value.trim();
   document.querySelectorAll(".perm-row").forEach(row=>{
     row.style.display=!q||row.dataset.name.includes(q)?"":"none"});return}
 if(id==="gif-search"){const q=e.target.value.trim();
   document.querySelectorAll(".gif-grid button").forEach(b=>{
     b.style.display=!q||b.textContent.includes(q)?"":"none"});return}
 if(id==="emoji-search"){const q=e.target.value.trim();
   document.querySelectorAll(".emoji-pop .msg-emoji-grid button").forEach(b=>{
     b.style.display=!q||b.textContent.includes(q)?"":"none"});return}
 if(id==="composer"){if(isOnline())wsSend({type:"typing",channelId:state.activeChannel});
   e.target.style.height="auto";e.target.style.height=Math.min(180,e.target.scrollHeight)+"px";
   state.drafts=state.drafts||{};state.drafts[state.activeChannel||state.activeDM]=e.target.value;save();
   autocomplete(e.target);return}
 const u=me();
 const map={"pf-name":v=>u.name=v||u.name,"pf-username":v=>u.username=v,"pf-status-text":v=>u.statusText=v,
  "pf-bio":v=>u.bio=v,"pf-pronouns":v=>u.pronouns=v,"pf-activity":v=>u.activity=v,"pf-theme1":v=>u.theme1=v,"pf-theme2":v=>u.theme2=v,"pf-emoji":v=>u.emoji=v,"pf-g0":v=>u.grad[0]=v,"pf-g1":v=>u.grad[1]=v,"pf-g2":v=>u.grad[2]=v,"pf-g3":v=>u.grad[3]=v,"pf-g4":v=>u.grad[4]=v,"pf-g5":v=>u.grad[5]=v,"pf-g6":v=>u.grad[6]=v,"pf-g7":v=>u.grad[7]=v,"pf-g8":v=>u.grad[8]=v,"pf-g9":v=>u.grad[9]=v};
 if(map[id]){map[id](e.target.value);save();syncProfile();renderRail();renderSidebar();renderMain();renderMembers();
  if(id.startsWith("pf-g")){/* プレビューは次回開いた時に反映 */}}
 if(id==="switcher-q"){switcherModal(e.target.value);return}
 if(id==="saturation"){state.settings.saturation=+e.target.value;save();render();return}
 if(id==="msg-spacing"){state.settings.msgSpacing=+e.target.value;save();render();return}
 if(id==="font-scale"){state.settings.fontScale=+e.target.value;save();render();return}
 if(id==="bg-dim"){state.settings.bgDim=e.target.value/100;save();renderMain()}
 if(id==="accent"){state.settings.accent=e.target.value;save();render()}
});
document.addEventListener("change",e=>{
 const id=e.target.id,u=me(),s=server();
 if(id==="emoji-img"&&e.target.files[0]){const name=($("#emoji-name")?.value.trim()||"emoji").replace(/[^a-zA-Z0-9_]/g,"");
   readImage(e.target.files[0],128,d=>{const sv=server();sv.emojis=sv.emojis||[];
     sv.emojis.push({name,emoji:name.slice(0,1).toUpperCase(),img:d});
     save();syncServerExtras();serverSettingsModal("emoji");toast("絵文字 :"+name+": を追加しました")});return}
 if(id==="attach-file"&&e.target.files[0])readImage(e.target.files[0],1200,d=>{pushMessage("",myId(),{image:d});maybeReply()});
 if(id==="voice-quality"){state.settings.voiceQuality=e.target.value;save();toast("画質を設定しました")}
 if(id==="forum-sort"){ui.forumSort=e.target.value;renderMain()}
 if(id==="pf-status"){u.status=e.target.value;save();render()}
 if(/^pf-g\d$/.test(id)){settingsModal("profile")}
 if(id==="pf-avatar")readImage(e.target.files[0],512,d=>{u.avatar=d;save();render();syncProfile();settingsModal("profile")});
 if(id==="pf-banner-img")readImage(e.target.files[0],1200,d=>{u.bannerImg=d;save();render();syncProfile();settingsModal("profile")});
 if(id==="bg-img")readImage(e.target.files[0],1600,d=>{state.settings.bgImage=d;save();render();settingsModal("appearance")});
 if(id==="ss-banner-img")readImage(e.target.files[0],1400,d=>{s.bannerImg=d;save();render();toast("バナー画像を設定しました")});
 if(id==="ss-icon-img")readImage(e.target.files[0],512,d=>{s.iconImg=d;save();render();toast("アイコン画像を設定しました")});
});
document.addEventListener("contextmenu",e=>{
 const msgEl=e.target.closest("[data-msg]");
 const serverEl=e.target.closest("[data-action='open-server']");
 const chanEl=e.target.closest("[data-action='open-channel']");
 if(msgEl){e.preventDefault();const id=msgEl.dataset.msg;
   popoverAt(e.clientX,e.clientY,`
    <button data-action="react-picker" data-id="${id}">リアクションを追加</button>
    <button data-action="reply" data-id="${id}">返信</button>
    <button data-action="open-thread" data-id="${id}">スレッドを作成</button>
    <button data-action="forward" data-id="${id}">転送</button>
    <button data-action="pin" data-id="${id}">ピン留め</button>
    <button data-action="speak" data-id="${id}">読み上げ</button>
    <button data-action="copy-msg" data-id="${id}">テキストをコピー</button>
    <button data-action="mark-unread" data-id="${id}">未読にする</button>
    <button data-action="copy-id" data-id="${id}">メッセージIDをコピー</button>
    <button class="danger" data-action="delete-msg" data-id="${id}">メッセージを削除</button>`);return}
 if(serverEl){e.preventDefault();state.activeServer=serverEl.dataset.id;state.view="server";render();
   popoverAt(e.clientX,e.clientY,`
    <button data-action="invite">招待コードをコピー</button>
    <button data-action="server-settings">サーバー設定</button>
    <button data-action="server-guide">サーバーガイド</button>
    <button data-action="events">イベント</button>
    <button class="danger" data-action="delete-server">サーバーを削除</button>`);return}
 if(chanEl){e.preventDefault();const id=chanEl.dataset.id;
   popoverAt(e.clientX,e.clientY,`
    <button data-action="open-channel" data-id="${id}">チャンネルを開く</button>
    <button data-action="channel-settings" data-id="${id}">チャンネル設定</button>
    <button data-action="toggle-chan-mute">通知をミュート切替</button>
    <button data-action="move-channel" data-id="${id}" data-dir="-1">チャンネルを上へ</button>
    <button data-action="move-channel" data-id="${id}" data-dir="1">チャンネルを下へ</button>
    <button data-action="copy-hibiki-id" data-id="${id}" data-kind="channel">識別IDをコピー</button>`);return}
});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){closeModal();closePopover();ui.editing=null;renderMain();return}
 if(e.target.id==="thread-input"&&e.key==="Enter"&&!e.isComposing){e.preventDefault();
  document.querySelector("[data-action='thread-send']")?.click()}
 if(e.target.id==="profile-dm-input"&&e.key==="Enter"&&!e.isComposing){
   const uid2=e.target.dataset.dmFor,text=e.target.value.trim();if(!text)return;
   state.dms[uid2]=state.dms[uid2]||[];state.view="dm";state.activeDM=uid2;closePopover();
   pushMessage(text,myId());maybeReply();return}
 if(e.target.id==="composer"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();sendCurrent()}
 if(e.target.id==="edit-box"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){
  e.preventDefault();const m=currentMessages().find(x=>x.id===ui.editing);
  if(m){m.text=e.target.value;m.edited=true;
   if(isOnline())api("/api/messages/"+m.id,"PATCH",{text:m.text}).catch(()=>{})}
  ui.editing=null;save();renderMain()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();switcherModal()}
 if((e.ctrlKey||e.metaKey)&&e.key==="/"){e.preventDefault();
   document.querySelector("[data-action='shortcuts']")?.click()||openModal(modalShell("キーボードショートカット",
   "<p>Ctrl / Cmd + K: クイックスイッチャー<br>Enter: 送信 / Shift + Enter: 改行<br>Esc: 閉じる</p>"))}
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
let dragServerId=null,dragChannelId=null,dragCatId=null,dragRoleId=null;
document.addEventListener("dragstart",e=>{
 const b=e.target.closest("[data-action='open-server']");if(b)dragServerId=b.dataset.id;
 const ch=e.target.closest("[data-action='open-channel']");if(ch)dragChannelId=ch.dataset.id;
 const cat=e.target.closest("[data-action='toggle-cat']");if(cat)dragCatId=cat.dataset.id;
 const role=e.target.closest("[data-role-row]");if(role)dragRoleId=role.dataset.roleRow});
document.addEventListener("dragover",e=>{
 const dropTarget=e.target.closest("[data-action='open-server'],[data-action='open-channel'],[data-action='toggle-cat'],[data-role-row]");
 if(dropTarget&&(dragServerId||dragChannelId||dragCatId||dragRoleId)){e.preventDefault();
   $$(".drop-before,.drop-after").forEach(x=>x.classList.remove("drop-before","drop-after"));
   const r=dropTarget.getBoundingClientRect();
   dropTarget.classList.add(e.clientY<r.top+r.height/2?"drop-before":"drop-after")};
 if(dragRoleId&&e.target.closest("[data-role-row]")){e.preventDefault();return}
 if(dragChannelId&&e.target.closest("[data-action='open-channel']")){e.preventDefault();return}
 const item=e.target.closest(".rail-item");if(!item||!dragServerId)return;e.preventDefault();
 $$(".rail-item").forEach(x=>x.classList.remove("drag-over"));item.classList.add("drag-over")});
document.addEventListener("dragend",()=>{$$(".drop-before,.drop-after,.drag-over").forEach(x=>x.classList.remove("drop-before","drop-after","drag-over"))});
document.addEventListener("drop",e=>{
 $$(".drop-before,.drop-after").forEach(x=>x.classList.remove("drop-before","drop-after"));
 if(dragRoleId){const target=e.target.closest("[data-role-row]");const sv=server();
   if(target&&sv&&target.dataset.roleRow!==dragRoleId){e.preventDefault();
     const from=(sv.roles||[]).findIndex(x=>x.id===dragRoleId);
     const to=(sv.roles||[]).findIndex(x=>x.id===target.dataset.roleRow);
     if(from>=0&&to>=0){const [moved]=sv.roles.splice(from,1);sv.roles.splice(to,0,moved);
       save();syncServerExtras();renderMembers();serverSettingsModal("roles");
       toast("ロールの並びを変えました")}}
   dragRoleId=null;return}
 if(dragCatId){const target=e.target.closest("[data-action='toggle-cat']");const sv=server();
   if(target&&sv&&target.dataset.id!==dragCatId){e.preventDefault();
     const from=sv.categories.findIndex(x=>x.id===dragCatId);
     const to=sv.categories.findIndex(x=>x.id===target.dataset.id);
     const [moved]=sv.categories.splice(from,1);sv.categories.splice(to,0,moved);
     save();render();toast("カテゴリの並びを変えました")}
   dragCatId=null;return}
 if(dragChannelId){const target=e.target.closest("[data-action='open-channel']");
   const sv=server();
   if(target&&sv&&target.dataset.id!==dragChannelId){e.preventDefault();
     let moved=null,fromCat=null;
     sv.categories.forEach(cat=>{const i=cat.channels.findIndex(x=>x.id===dragChannelId);
       if(i>=0){moved=cat.channels.splice(i,1)[0];fromCat=cat}});
     if(moved){let done=false;
       sv.categories.forEach(cat=>{const i=cat.channels.findIndex(x=>x.id===target.dataset.id);
         if(i>=0&&!done){cat.channels.splice(i,0,moved);done=true}});
       if(!done)fromCat.channels.push(moved);
       save();render();toast("チャンネルの並びを変えました")}}
   dragChannelId=null;return}
 const b=e.target.closest("[data-action='open-server']");
 if(!b||!dragServerId||b.dataset.id===dragServerId)return;e.preventDefault();
 const from=state.servers.findIndex(x=>x.id===dragServerId);
 const to=state.servers.findIndex(x=>x.id===b.dataset.id);
 const [moved]=state.servers.splice(from,1);state.servers.splice(to,0,moved);
 state.serverOrder=state.servers.map(x=>x.id);dragServerId=null;save();render();toast("サーバーの並びを変えました")});
function showWelcome(){
 openModal(`<div class="modal-body"><div class="welcome-hero">
 <div class="logo" style="color:#fff">${icon("chat",44)}</div><h2 style="font-size:26px">Hibiki へようこそ</h2>
 <p style="color:var(--muted);margin-top:6px">Discordの亜種サイトです！<br>複数サーバー経営・スレッド・フォーラム・ショップ・クエスト入り</p>
 <div class="feature-grid">
  <div><b> サーバー無制限</b>左の＋で作成、で探す。ドラッグで並び替え</div>
  <div><b> 名前グラデーション</b>左下 プロフィールで色とアニメーション</div>
  <div><b> アイコンフレーム</b>ねこみみ・クラウン・レインボーなど12種</div>
  <div><b> 背景カスタム</b> 外観・背景で自分の画像も使える</div>
 </div></div></div>
 <div class="modal-foot" style="justify-content:center">
  <button class="btn" data-action="welcome-close" style="padding:12px 34px;font-size:16px">はじめる </button></div>`);
}

/* ---------- オンライン（バックエンド接続） ---------- */
const API_BASE="https://hibiki.c-b-world.workers.dev";
let authToken=localStorage.getItem("hibiki-token")||"";
let ws=null, wsRetry=null, typingTimer=null, profileSyncTimer=null;
const isOnline=()=>!!state.online;
async function api(path,method="GET",body){
 const res=await fetch(API_BASE+path,{method,headers:{
   "Content-Type":"application/json",...(authToken?{Authorization:"Bearer "+authToken}:{})},
  body:body!==undefined?JSON.stringify(body):undefined});
 const data=await res.json().catch(()=>({}));
 if(!res.ok){const e=new Error(data.error||("HTTP "+res.status));e.status=res.status;throw e}
 return data;
}
function saveLayout(){try{const layout={serverOrder:state.serverOrder||state.servers.map(x=>x.id),
  channels:{},boosts:{}};
  state.servers.forEach(sv=>{layout.channels[sv.id]=sv.categories.map(c=>[c.name,c.channels.map(x=>x.id)]);
    layout.boosts[sv.id]=sv.boost||0});
  localStorage.setItem("hibiki-layout",JSON.stringify(layout))}catch(e){}}
function applyBootstrap(data,selectServerId){
 const prevView=state.view,prevServer=state.activeServer,prevChannel=state.activeChannel;
 state.online=true;state.myId=data.me.id;state.coins=data.me.coins||0;extrasHash="";
 state.users=data.users;state.servers=data.servers;
 try{state.servers.forEach(sv=>{const saved=sv.channelLayout;if(!saved)return;
    const byId={};sv.categories.forEach(c=>c.channels.forEach(ch=>byId[ch.id]=ch));
    const used=new Set();const cats=[];
    saved.forEach(([name,ids])=>{const chans=ids.map(id=>byId[id]).filter(Boolean);
      chans.forEach(ch=>used.add(ch.id));cats.push({id:"cat-"+name,name,channels:chans})});
    sv.categories.forEach(c=>{const rest=c.channels.filter(ch=>!used.has(ch.id));
      if(rest.length){const ex=cats.find(x=>x.name===c.name);
        if(ex)ex.channels.push(...rest);else cats.push({id:c.id,name:c.name,channels:rest})}});
    if(cats.length)sv.categories=cats})}catch(e){}
 try{const layout=JSON.parse(localStorage.getItem("hibiki-layout")||"{}");
  if(layout.serverOrder)state.serverOrder=layout.serverOrder;
  state.servers.forEach(sv=>{
    if(layout.boosts&&layout.boosts[sv.id]!=null)sv.boost=Math.max(sv.boost||0,layout.boosts[sv.id]);
    const saved=sv.channelLayout?null:(layout.channels||{})[sv.id];
    if(saved){const byId={};sv.categories.forEach(c=>c.channels.forEach(ch=>byId[ch.id]=ch));
      const used=new Set();const cats=[];
      saved.forEach(([name,ids])=>{const chans=ids.map(id=>byId[id]).filter(Boolean);
        chans.forEach(ch=>used.add(ch.id));
        cats.push({id:"cat-"+name,name,channels:chans})});
      sv.categories.forEach(c=>{const rest=c.channels.filter(ch=>!used.has(ch.id));
        if(rest.length){const ex=cats.find(x=>x.name===c.name);
          if(ex)ex.channels.push(...rest);else cats.push({id:c.id,name:c.name,channels:rest})}});
      if(cats.length)sv.categories=cats}})}catch(e){}
 if(state.serverOrder)data.servers.sort((a,b)=>{const ia=state.serverOrder.indexOf(a.id),ib=state.serverOrder.indexOf(b.id);return (ia<0?999:ia)-(ib<0?999:ib)});state.messages=data.messages;state.dms=data.dms;
 // preserve local-only server extras defaults
 state.servers.forEach(sv=>{const seen=new Set();
   sv.roles=(sv.roles||[]).filter(r=>r&&!seen.has(r.id)&&seen.add(r.id));
   if(sv.memberRoles)for(const k in sv.memberRoles)sv.memberRoles[k]=[...new Set(sv.memberRoles[k]||[])];
   if(sv.name==='Hibiki 公式'&&!sv.iconImg)sv.iconImg='icons/hibiki-server.svg';sv.emojis=sv.emojis||[];sv.audit=sv.audit||[];sv.events=sv.events||[];
   sv.invites=sv.invites||[{code:sv.invite,uses:0,max:0}];sv.webhooks=[];sv.automod=sv.automod||[];sv.bans=[]});
 if(selectServerId&&state.servers.some(s=>s.id===selectServerId))state.activeServer=selectServerId;
 else if(!state.servers.some(s=>s.id===prevServer))state.activeServer=state.servers[0]?.id;
 const sv=server();
 if(sv&&!allChannels(sv).some(c=>c.id===prevChannel))
   state.activeChannel=(allChannels(sv).find(c=>c.type!=="voice")||allChannels(sv)[0])?.id;
 else state.activeChannel=prevChannel;
 if(prevView==="dm"&&!state.users[state.activeDM])state.view="server";
 save();
 {const sv=server();if(sv)extrasHash=sv.id+JSON.stringify({roles:sv.roles,events:sv.events,
   invites:sv.invites,webhooks:sv.webhooks,audit:(sv.audit||[]).slice(0,50),emojis:sv.emojis,
   automod:sv.automod,bans:sv.bans,memberRoles:sv.memberRoles,everyonePerms:sv.everyonePerms||{}})}
 render();
}
async function bootstrapOnline(selectServerId){
 const data=await api("/api/bootstrap");
 applyBootstrap(data,selectServerId);
 connectWS();
}
function connectWS(){
 if(!authToken)return;
 if(ws&&(ws.readyState===0||ws.readyState===1))return;
 ws=new WebSocket(API_BASE.replace("https:","wss:")+"/api/ws?token="+encodeURIComponent(authToken));
 ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return} handleWS(d)};
 ws.onclose=()=>{ws=null;if(authToken&&state.online){clearTimeout(wsRetry);
   wsRetry=setTimeout(connectWS,2500)}};
 ws.onerror=()=>{try{ws.close()}catch{}};
}
function wsSend(obj){if(ws&&ws.readyState===1)ws.send(JSON.stringify(obj))}
function handleWS(d){
 if(d.type==="presence"){
   Object.values(state.users).forEach(u=>{if(u.id!==myId())u.status=d.online.includes(u.id)?"online":"offline"});
   state.voicePresence=d.voice||[];renderSidebar();renderMembers();
   if(channel()?.type==="voice")renderMain();
   return}
 if(d.type==="typing"&&d.from!==myId()&&d.channelId===state.activeChannel){
   ui.typing=d.from;if(!state.users[d.from])state.users[d.from]={id:d.from,name:d.fromName||"ユーザー",username:"",color:"#5865f2",status:"online",grad:["#5865f2","#ec4899"]};
   renderMain();clearTimeout(typingTimer);typingTimer=setTimeout(()=>{ui.typing=null;renderMain()},2600);return}
 if(d.type&&d.type.startsWith("voice-")||["offer","answer","ice"].includes(d.type)){handleVoiceSignal(d);return}
 if(d.type==="message"){
   if(d.author)state.users[d.author.id]=d.author;
   const list=d.channelId.startsWith("dm:")
     ?(state.dms[d.channelId.split(":").find(x=>x!=="dm"&&x!==myId())]=state.dms[d.channelId.split(":").find(x=>x!=="dm"&&x!==myId())]||[])
     :(state.messages[d.channelId]=state.messages[d.channelId]||[]);
   if(!list.some(m=>m.id===d.message.id))list.push(d.message);
   if(d.message.author!==myId()){
     if(d.channelId!==state.activeChannel||state.view!=="server"){
       const ch=allChannels(server()).find(c=>c.id===d.channelId);
       if(ch&&!state.mutedChannels.includes(ch.id))ch.unread=(ch.unread||0)+1}
     if(state.settings.notifMentions&&d.message.text.includes("@"+me().name))popSound(880);
   }
   save();render();return}
 if(d.type==="message-update"){
   const lists=[...Object.values(state.messages),...Object.values(state.dms)];
   for(const list of lists){const i=list.findIndex(m=>m.id===d.message.id);
     if(i>=0){list[i]={...list[i],...d.message};break}}
   if(d.author)state.users[d.author.id]=d.author;
   save();renderMain();if(ui.thread)renderMembers();return}
 if(d.type==="message-delete"){
   for(const k in state.messages)state.messages[k]=state.messages[k].filter(m=>m.id!==d.messageId);
   for(const k in state.dms)state.dms[k]=state.dms[k].filter(m=>m.id!==d.messageId);
   save();renderMain();return}
 if(d.type==="user-update"){state.users[d.user.id]=d.user;render();return}
 if(d.type==="server-update"&&d.from===myId())return;
 if(["channel-create","channel-update","server-update","member-join"].includes(d.type)){
   bootstrapOnline().catch(()=>{});return}
}
function syncProfile(){
 if(!isOnline())return;
 clearTimeout(profileSyncTimer);
 profileSyncTimer=setTimeout(async()=>{
   const u=me();
   try{const r=await api("/api/me","PATCH",{displayName:u.name,username:u.username,profile:{
     avatar:u.avatar&&u.avatar.length<400000?u.avatar:"",color:u.color,frame:u.frame,grad:u.grad,
     gradAnim:u.gradAnim,glow:u.glow,badges:u.badges,statusText:u.statusText,bio:u.bio,
     banner:u.banner,bannerImg:u.bannerImg&&u.bannerImg.length<400000?u.bannerImg:"",
     activity:u.activity,nameplate:u.nameplate,effect:u.effect}});if(r.user)u.username=r.user.username}catch(e){toast(e.message);bootstrapOnline().catch(()=>{})}
 },700);
}
function authModal(tab="login"){
 openModal(`<div class="modal-body"><div class="auth-hero">
  <div class="auth-logo">${icon("chat",40)}</div>
  <h2 style="font-size:24px">Hibiki</h2>
  <p style="color:var(--muted);margin:6px 0 16px">本物のバックエンドに接続中<br>アカウントを作ると、別の端末でも同じサーバー・メッセージ・ボイスが使えます</p></div>
  <div class="tabs" style="justify-content:center">
   <button class="tab ${tab==="login"?"sel":""}" data-action="auth-tab" data-id="login">ログイン</button>
   <button class="tab ${tab==="register"?"sel":""}" data-action="auth-tab" data-id="register">新規登録</button></div>
  ${tab==="register"?`<div class="field"><label>表示名</label><input type="text" id="auth-display" placeholder="例：曳唯" maxlength="32"></div>`:""}
  <div class="field"><label>ユーザー名（英数字と_）</label><input type="text" id="auth-user" autocomplete="username"></div>
  <div class="field"><label>パスワード</label><input type="text" id="auth-pass" autocomplete="current-password" style="-webkit-text-security:disc"></div>
  <div id="auth-error" style="color:var(--red);font-size:13px;min-height:18px"></div>
  <button class="btn" data-action="auth-submit" data-id="${tab}" style="width:100%;padding:12px">
   ${tab==="login"?"ログイン":"登録してはじめる"}</button>
  <div style="display:flex;align-items:center;gap:10px;margin:16px 0 12px;color:var(--faint);font-size:12px">
   <span style="flex:1;height:1px;background:var(--border)"></span>または<span style="flex:1;height:1px;background:var(--border)"></span></div>
  <div id="google-btn" style="display:flex;justify-content:center;min-height:44px"></div>
  <button class="btn ghost" data-action="auth-demo" style="width:100%;margin-top:10px">デモモードで触る（ローカル保存）</button>
 </div>`);
 $("#auth-user")?.focus();
 initGoogleButton();
}
const GOOGLE_CLIENT_ID="714773423268-lacmuq8079sqo192dtk3o7apdocpimm4.apps.googleusercontent.com";
function initGoogleButton(tries=0){
 const el=$("#google-btn");if(!el)return;
 if(!window.google?.accounts?.id){
   if(tries<20)setTimeout(()=>initGoogleButton(tries+1),300);
   else el.innerHTML='<span style="color:var(--muted);font-size:13px">Googleログインを読み込めませんでした</span>';
   return}
 google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,callback:async resp=>{
   try{
     const data=await api("/api/auth/google","POST",{idToken:resp.credential});
     authToken=data.token;localStorage.setItem("hibiki-token",authToken);
     sessionStorage.removeItem("hibiki-demo");
     closeModal();await bootstrapOnline();
     confetti();toast("Googleアカウントでログインしました");
   }catch(e){const errEl=$("#auth-error");if(errEl)errEl.textContent=e.message;else toast(e.message)}
 }});
 google.accounts.id.renderButton(el,{theme:"filled_blue",size:"large",shape:"pill",
   text:"continue_with",locale:"ja",width:300});
}
async function authSubmit(tab){
 const username=$("#auth-user").value.trim(),password=$("#auth-pass").value;
 try{
   const data=await api(tab==="login"?"/api/login":"/api/register","POST",
     {username,password,displayName:$("#auth-display")?.value.trim()||username});
   authToken=data.token;localStorage.setItem("hibiki-token",authToken);
   sessionStorage.removeItem("hibiki-demo");
   closeModal();await bootstrapOnline();
   confetti();toast("オンラインに接続しました");
 }catch(e){$("#auth-error").textContent=e.message}
}
function logout(){
 authToken="";localStorage.removeItem("hibiki-token");
 try{ws?.close()}catch{} ws=null;leaveVoice(true);
 state.online=false;state.myId="me";
 const fresh=seed();state.users=fresh.users;state.servers=fresh.servers;
 state.messages=fresh.messages;state.dms=fresh.dms;state.view="server";
 state.activeServer="s1";state.activeChannel=allChannels(state.servers[0])[0].id;
 save();render();authModal("login");
}

/* ---------- WebRTCボイス ---------- */
let localStream=null,screenStream=null;
const peerConns=new Map(); // userId -> {pc, stream}
let speakingTimer=null;
async function joinVoice(channelId){
 const chName=allChannels(server()||{categories:[]}).find(c=>c.id===channelId)?.name||"ボイス";
 if(!isOnline()){state.voice={channelId,channelName:chName};save();render();toast("デモ通話に参加しました");return}
 try{
   localStream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
 }catch(e){toast("マイクの許可が必要です");return}
 state.voice={channelId,channelName:chName};save();render();
 wsSend({type:"voice-join",channelId});
 // offer to existing peers in channel
 const peers=(state.voicePresence||[]).filter(p=>p.channelId===channelId&&p.userId!==myId());
 for(const p of peers)await createPeer(p.userId,true);
 startSpeakingMeter();
 toast("ボイスチャンネルに参加しました");
}
function newPC(userId){
 const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});
 const entry={pc,stream:null};peerConns.set(userId,entry);
 if(localStream)localStream.getTracks().forEach(t=>pc.addTrack(t,localStream));
 if(screenStream)screenStream.getTracks().forEach(t=>pc.addTrack(t,screenStream));
 pc.onicecandidate=e=>{if(e.candidate)wsSend({type:"ice",to:userId,candidate:e.candidate})};
 pc.ontrack=e=>{entry.stream=e.streams[0];attachVoiceMedia();renderMain()};
 pc.onconnectionstatechange=()=>{if(["failed","closed","disconnected"].includes(pc.connectionState)){
   peerConns.delete(userId);attachVoiceMedia()}};
 return entry;
}
async function createPeer(userId,initiator){
 if(peerConns.has(userId))return peerConns.get(userId);
 const entry=newPC(userId);
 if(initiator){
   const offer=await entry.pc.createOffer();
   await entry.pc.setLocalDescription(offer);
   wsSend({type:"offer",to:userId,sdp:offer,channelId:state.voice?.channelId});
 }
 return entry;
}
async function handleVoiceSignal(d){
 if(d.from===myId())return;
 if(d.type==="voice-join"){
   if(state.voice&&d.channelId===state.voice.channelId&&localStream){
     // existing member waits for offer from newcomer (newcomer offers to existing)
   }
   return}
 if(d.type==="voice-leave"){
   const e=peerConns.get(d.from);if(e){e.pc.close();peerConns.delete(d.from);attachVoiceMedia();renderMain()}
   return}
 if(!state.voice||!localStream)return;
 if(d.type==="offer"){
   const entry=peerConns.get(d.from)||newPC(d.from);
   await entry.pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
   const answer=await entry.pc.createAnswer();
   await entry.pc.setLocalDescription(answer);
   wsSend({type:"answer",to:d.from,sdp:answer});
 }else if(d.type==="answer"){
   const entry=peerConns.get(d.from);
   if(entry)await entry.pc.setRemoteDescription(new RTCSessionDescription(d.sdp)).catch(()=>{});
 }else if(d.type==="ice"){
   const entry=peerConns.get(d.from);
   if(entry&&d.candidate)await entry.pc.addIceCandidate(new RTCIceCandidate(d.candidate)).catch(()=>{});
 }
}
function leaveVoice(silent){
 if(state.voice&&isOnline())wsSend({type:"voice-leave",channelId:state.voice.channelId});
 peerConns.forEach(e=>e.pc.close());peerConns.clear();
 localStream?.getTracks().forEach(t=>t.stop());localStream=null;
 screenStream?.getTracks().forEach(t=>t.stop());screenStream=null;
 clearInterval(speakingTimer);
 state.voice=null;save();
 document.querySelectorAll(".remote-audio").forEach(a=>a.remove());
 if(!silent)render();
}
async function toggleVideo(){
 if(!isOnline()||!localStream){toast("カメラはオンライン通話で使えます");return}
 const existing=localStream.getVideoTracks()[0];
 if(existing){existing.stop();localStream.removeTrack(existing);renderMain();return}
 try{
   const vs=await navigator.mediaDevices.getUserMedia({video:true});
   const track=vs.getVideoTracks()[0];localStream.addTrack(track);
   for(const [uid2,entry] of peerConns){
     entry.pc.addTrack(track,localStream);
     const offer=await entry.pc.createOffer();await entry.pc.setLocalDescription(offer);
     wsSend({type:"offer",to:uid2,sdp:offer,channelId:state.voice?.channelId});
   }
   renderMain();
 }catch(e){toast("カメラの許可が必要です")}
}
async function toggleScreen(){
 if(!isOnline()||!localStream){toast("画面共有はオンライン通話で使えます");return}
 if(screenStream){screenStream.getTracks().forEach(t=>t.stop());screenStream=null;renderMain();return}
 try{
   screenStream=await navigator.mediaDevices.getDisplayMedia({video:true});
   const track=screenStream.getVideoTracks()[0];
   track.onended=()=>{screenStream=null;renderMain()};
   for(const [uid2,entry] of peerConns){
     entry.pc.addTrack(track,screenStream);
     const offer=await entry.pc.createOffer();await entry.pc.setLocalDescription(offer);
     wsSend({type:"offer",to:uid2,sdp:offer,channelId:state.voice?.channelId});
   }
   renderMain();toast("画面共有を開始しました");
 }catch(e){}
}
function attachVoiceMedia(){
 // remote audio elements
 peerConns.forEach((entry,userId)=>{
   if(!entry.stream)return;
   let audio=document.querySelector(`audio.remote-audio[data-uid="${userId}"]`);
   if(!audio){audio=document.createElement("audio");audio.className="remote-audio";
     audio.dataset.uid=userId;audio.autoplay=true;document.body.append(audio)}
   if(audio.srcObject!==entry.stream)audio.srcObject=entry.stream;
   audio.muted=!!state.deafened;
   const video=document.querySelector(`video[data-voice-video="${userId}"]`);
   if(video&&video.srcObject!==entry.stream)video.srcObject=entry.stream;
 });
 const myVideo=document.querySelector(`video[data-voice-video="${myId()}"]`);
 const myStream=screenStream||localStream;
 if(myVideo&&myStream&&myVideo.srcObject!==myStream)myVideo.srcObject=myStream;
}
function startSpeakingMeter(){
 clearInterval(speakingTimer);
 if(!localStream)return;
 try{
   const ctx=new (window.AudioContext||window.webkitAudioContext)();
   const src=ctx.createMediaStreamSource(localStream);
   const analyser=ctx.createAnalyser();analyser.fftSize=512;src.connect(analyser);
   const data=new Uint8Array(analyser.frequencyBinCount);
   speakingTimer=setInterval(()=>{
     analyser.getByteFrequencyData(data);
     const level=data.reduce((a,b)=>a+b,0)/data.length;
     const tile=document.querySelector(`[data-voice-tile="${myId()}"]`);
     if(tile)tile.classList.toggle("speaking",level>18&&!state.muted);
   },180);
 }catch(e){}
}

/* ---------- 起動 ---------- */
render();
if(authToken){
 (async()=>{for(let i=0;i<3;i++){try{await bootstrapOnline();return}
   catch(e){if(e.status===401){authToken="";localStorage.removeItem("hibiki-token");authModal("login");return}
     await new Promise(r=>setTimeout(r,1500*(i+1)))}}
  toast("サーバーに接続できませんでした。ログイン状態は保持しています")})();
}else if(!sessionStorage.getItem("hibiki-demo")){
 authModal("register");
}else if(!localStorage.getItem("hibiki-welcomed-v2")){
 showWelcome();
}
