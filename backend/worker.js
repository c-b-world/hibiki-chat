// Hibiki backend — Cloudflare Workers + D1 + Durable Objects
// Auth / servers / channels / messages / realtime broadcast / WebRTC voice signaling
const enc = new TextEncoder();
// Public OAuth client ID (dedicated Google Cloud project hibiki-518505;
// authorized origin https://c-b-world.github.io covers this site).
const ADMIN_EMAIL = "y0h4kun0@gmail.com";
const GOOGLE_CLIENT_ID = "714773423268-lacmuq8079sqo192dtk3o7apdocpimm4.apps.googleusercontent.com";
const uid = () => crypto.randomUUID().replaceAll("-", "").slice(0, 16);
const now = () => Date.now();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const b64uDec = (s) => Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    },
  });
}
const err = (msg, status = 400) => json({ error: msg }, status);

async function hashPass(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
  return b64u(bits);
}
let cachedSecret = null;
async function getSecret(env) {
  if (cachedSecret) return cachedSecret;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT)").run();
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key='token_secret'").first();
  if (row) { cachedSecret = row.value; return cachedSecret; }
  cachedSecret = env.SECRET || uid() + uid();
  await env.DB.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES('token_secret',?)")
    .bind(cachedSecret).run();
  const stored = await env.DB.prepare("SELECT value FROM settings WHERE key='token_secret'").first();
  cachedSecret = stored.value;
  return cachedSecret;
}
async function sign(env, payload) {
  const body = b64u(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("raw", enc.encode(await getSecret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return body + "." + b64u(sig);
}
async function verify(env, token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const key = await crypto.subtle.importKey("raw", enc.encode(await getSecret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("HMAC", key, b64uDec(sig), enc.encode(body)).catch(() => false);
  if (!ok) return null;
  const payload = JSON.parse(new TextDecoder().decode(b64uDec(body)));
  if (payload.exp < now()) return null;
  return payload;
}

let jwksCache = { keys: null, expires: 0 };
async function verifyGoogleIdToken(idToken) {
  if (typeof idToken !== "string" || idToken.length > 8192) throw new Error("IDトークンが不正です");
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("IDトークンが不正です");
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64uDec(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64uDec(parts[1])));
  } catch { throw new Error("IDトークンが不正です"); }
  if (header.alg !== "RS256" || !header.kid) throw new Error("IDトークンが不正です");
  if (!jwksCache.keys || Date.now() > jwksCache.expires) {
    const res = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!res.ok) throw new Error("Googleの公開鍵を取得できませんでした");
    jwksCache = { keys: (await res.json()).keys || [], expires: Date.now() + 3600_000 };
  }
  const jwk = jwksCache.keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("IDトークンの署名鍵が見つかりません");
  const key = await crypto.subtle.importKey("jwk", jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64uDec(parts[2]),
    enc.encode(parts[0] + "." + parts[1]));
  if (!ok) throw new Error("IDトークンの署名が不正です");
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== GOOGLE_CLIENT_ID) throw new Error("IDトークンの宛先が不正です");
  if (payload.iss !== "https://accounts.google.com" && payload.iss !== "accounts.google.com")
    throw new Error("IDトークンの発行者が不正です");
  if (!payload.exp || payload.exp <= nowSec) throw new Error("IDトークンの期限が切れています");
  if (!payload.sub || !payload.email) throw new Error("IDトークンに必要な情報がありません");
  if (payload.email_verified !== true && payload.email_verified !== "true")
    throw new Error("メールアドレスが確認済みのGoogleアカウントでログインしてください");
  return { sub: String(payload.sub), email: String(payload.email),
    name: String(payload.name || "").slice(0, 32),
    avatar: typeof payload.picture === "string" && payload.picture.startsWith("https://")
      ? payload.picture.slice(0, 500) : "" };
}
async function authUser(req, env) {
  const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const payload = await verify(env, token);
  if (!payload) return null;
  return env.DB.prepare("SELECT * FROM users WHERE id=?").bind(payload.sub).first();
}
function publicUser(u) {
  let profile = {};
  try { profile = JSON.parse(u.profile || "{}"); } catch {}
  return {
    id: u.id, name: u.display_name, username: u.username,
    emoji: "", avatar: profile.avatar || ({hibiki_bot:"icons/bot-hibiki.svg",bot_music:"icons/bot-music.svg",bot_mod:"icons/bot-mod.svg",bot_level:"icons/bot-level.svg",bot_weather:"icons/bot-weather.svg"}[u.id] || ""), color: profile.color || "#5865f2",
    frame: profile.frame || "galaxy", grad: profile.grad || ["#00e5ff", "#a855f7"],
    gradAnim: profile.gradAnim !== false, glow: !!profile.glow, badges: profile.badges || [],
    status: "online", statusText: profile.statusText || "", bio: profile.bio || "",
    banner: profile.banner || "linear-gradient(135deg,#302b63,#ff3d77)",
    bannerImg: profile.bannerImg || "", activity: profile.activity || "",
    nameplate: profile.nameplate || "", effect: profile.effect || "",
    bot: u.username === "hibiki_bot", coins: u.coins || 0, admin: !!u.is_admin,
  };
}
async function ensureSeed(env) {
  const existing = await env.DB.prepare("SELECT id FROM servers LIMIT 1").first();
  if (existing) {
    const official = await env.DB.prepare("SELECT id FROM servers WHERE invite='hibiki'").first();
    if (official) {
      const rule = await env.DB.prepare(
        "SELECT id FROM channels WHERE server_id=? AND name='ルール'").bind(official.id).first();
      if (!rule) {
        const cid = uid();
        await env.DB.prepare(
          "INSERT INTO channels(id,server_id,name,type,topic,category,position) VALUES(?,?,?,?,?,?,?)")
          .bind(cid, official.id, "ルール", "text", "サーバーのルール", "テキストチャンネル", -1).run();
        await env.DB.prepare(
          "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at,pinned) VALUES(?,?,?,?,?,?,?,1)")
          .bind(uid(), cid, "hibiki_bot",
            "# Hibiki 公式サーバーのルール\n```\n楽しく話そう。相手を尊重してね\n荒らし・スパム・連投禁止\n個人情報（住所・電話番号など）は貼らない\n宣伝は許可された場所だけ\n困ったら管理人・モデレーターに相談してね\nルール違反はメッセージ削除やタイムアウトの対象になります\n```",
            "{}", "[]", now()).run();
      } else {
        await env.DB.prepare("UPDATE messages SET text=? WHERE channel_id=? AND author_id='hibiki_bot'")
          .bind("# Hibiki 公式サーバーのルール\n```\n楽しく話そう。相手を尊重してね\n荒らし・スパム・連投禁止\n個人情報（住所・電話番号など）は貼らない\n宣伝は許可された場所だけ\n困ったら管理人・モデレーターに相談してね\nルール違反はメッセージ削除やタイムアウトの対象になります\n```", rule.id).run();
      }
      const newsCh = await env.DB.prepare(
        "SELECT id FROM channels WHERE server_id=? AND name='お知らせ'").bind(official.id).first();
      if (newsCh) {
        await env.DB.prepare("UPDATE messages SET text=? WHERE channel_id=? AND author_id='hibiki_bot'").bind("# お知らせ\nHibikiへようこそ！\n- `1コメント = 1コイン`\n- ブーストは `250コイン`\n- 名前グラデーションは `最大10色`\n- `Ctrl+/` でショートカット一覧\n- `#部屋名` で部屋へリンク、`@名前` でメンション", newsCh.id).run();
        const has = await env.DB.prepare(
          "SELECT id FROM messages WHERE channel_id=? AND text LIKE '# お知らせ%'").bind(newsCh.id).first();
        if (!has) await env.DB.prepare(
          "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at,pinned) VALUES(?,?,?,?,?,?,?,1)")
          .bind(uid(), newsCh.id, "hibiki_bot", "# お知らせ\nHibikiへようこそ！\n- `1コメント = 1コイン`\n- ブーストは `250コイン`\n- 名前グラデーションは `最大10色`\n- `Ctrl+/` でショートカット一覧\n- `#部屋名` で部屋へリンク、`@名前` でメンション", "{}", "[]", now()).run();
      }
    }
    return;
  }
  const botId = "hibiki_bot";
  await env.DB.prepare(
    "INSERT OR IGNORE INTO users(id,username,display_name,pass_hash,salt,profile,created_at) VALUES(?,?,?,?,?,?,?)"
  ).bind(botId, "hibiki_bot", "Hibiki Bot", "-", "-", JSON.stringify({ frame: "rainbow", statusText: "/help" }), now()).run();
  const sid = uid();
  await env.DB.prepare("INSERT INTO servers(id,name,icon,grad,banner,owner_id,invite,created_at) VALUES(?,?,?,?,?,?,?,?)")
    .bind(sid, "Hibiki 公式", "H", JSON.stringify(["#5865f2", "#ec4899"]),
      "linear-gradient(135deg,#302b63,#ff3d77)", botId, "hibiki", now()).run();
  const chans = [["ルール", "text", "サーバーのルール", "テキストチャンネル"],
    ["雑談", "text", "なんでもどうぞ", "テキストチャンネル"],
    ["お知らせ", "announce", "大事なお知らせ", "テキストチャンネル"],
    ["開発ログ", "text", "作ったものを貼る場所", "テキストチャンネル"],
    ["ボカロ", "text", "今日の一曲", "趣味"], ["ゲーム", "text", "音ゲー・Roblox", "趣味"],
    ["ホラー", "text", "アナログホラー / Backrooms", "趣味"],
    ["ロビー", "voice", "", "ボイスチャンネル"], ["作業通話", "voice", "", "ボイスチャンネル"]];
  let firstChan = null;
  for (let i = 0; i < chans.length; i++) {
    const cid = uid(); if (!firstChan) firstChan = cid;
    await env.DB.prepare("INSERT INTO channels(id,server_id,name,type,topic,category,position) VALUES(?,?,?,?,?,?,?)")
      .bind(cid, sid, chans[i][0], chans[i][1], chans[i][2], chans[i][3], i).run();
  }
  await env.DB.prepare(
    "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at,pinned) VALUES(?,?,?,?,?,?,?,1)"
  ).bind(uid(), firstChan, botId,
    "Hibikiへようこそ。これは本物のバックエンドに接続されています。別の端末やブラウザで同じアカウントにログインすると、メッセージがリアルタイムで同期されます。ボイスチャンネルでは実際に通話できます。",
    "{}", "[]", now()).run();
}
async function broadcast(env, event) {
  const stub = env.ROOM.get(env.ROOM.idFromName("global"));
  await stub.fetch("https://room/broadcast", { method: "POST", body: JSON.stringify(event) }).catch(() => {});
}
async function canAccess(env, serverId, user) {
  if (user && user.is_admin) return true;
  return isMember(env, serverId, user.id);
}
async function isMember(env, serverId, userId) {
  return !!(await env.DB.prepare("SELECT 1 FROM members WHERE server_id=? AND user_id=?").bind(serverId, userId).first());
}
function msgRow(m) {
  return {
    id: m.id, author: m.author_id, text: m.text, time: m.created_at,
    replyTo: m.reply_to || undefined, pinned: !!m.pinned, edited: !!m.edited,
    reactions: JSON.parse(m.reactions || "{}"), thread: JSON.parse(m.thread || "[]"),
    title: m.title || undefined, sticker: m.sticker || undefined,
    image: m.image || undefined, effect: m.effect || undefined,
    poll: m.poll ? JSON.parse(m.poll) : undefined,
  };
}

export class HibikiRoom {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/broadcast") {
      const event = await req.text();
      for (const ws of this.state.getWebSockets()) { try { ws.send(event); } catch {} }
      return new Response("ok");
    }
    if (req.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const info = {
      userId: req.headers.get("x-user-id"), name: req.headers.get("x-user-name") || "",
      voiceChannel: null,
    };
    this.state.acceptWebSocket(server);
    server.serializeAttachment(info);
    this.sendPresence();
    return new Response(null, { status: 101, webSocket: client });
  }
  peers() {
    return this.state.getWebSockets().map((ws) => ({ ws, info: ws.deserializeAttachment() || {} }));
  }
  sendPresence() {
    const online = [...new Set(this.peers().map((p) => p.info.userId).filter(Boolean))];
    const voice = this.peers().filter((p) => p.info.voiceChannel)
      .map((p) => ({ userId: p.info.userId, name: p.info.name, channelId: p.info.voiceChannel }));
    const msg = JSON.stringify({ type: "presence", online, voice });
    for (const { ws } of this.peers()) { try { ws.send(msg); } catch {} }
  }
  async webSocketMessage(ws, raw) {
    let data; try { data = JSON.parse(raw); } catch { return; }
    const info = ws.deserializeAttachment() || {};
    data.from = info.userId; data.fromName = info.name;
    if (data.type === "voice-join") { info.voiceChannel = data.channelId; ws.serializeAttachment(info); this.sendPresence(); }
    if (data.type === "voice-leave") { info.voiceChannel = null; ws.serializeAttachment(info); this.sendPresence(); }
    // relay: typing + WebRTC signaling (offer/answer/ice/voice-*)
    for (const peer of this.peers()) {
      if (peer.ws === ws) continue;
      if (data.to && peer.info.userId !== data.to) continue;
      try { peer.ws.send(JSON.stringify(data)); } catch {}
    }
  }
  async webSocketClose(ws) {
    const info = ws.deserializeAttachment() || {};
    if (info.voiceChannel) {
      const msg = JSON.stringify({ type: "voice-leave", from: info.userId, channelId: info.voiceChannel });
      for (const peer of this.peers()) { if (peer.ws !== ws) { try { peer.ws.send(msg); } catch {} } }
    }
    this.sendPresence();
  }
  async webSocketError() { this.sendPresence(); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    if (req.method === "OPTIONS") return json({});
    if (path === "/" || path === "/api/health") {
      return json({ ok: true, service: "hibiki-backend", site: "https://c-b-world.github.io/hibiki-chat/" });
    }
    await ensureSeed(env);
    const body = req.method === "GET" ? {} : await req.json().catch(() => ({}));

    if (path === "/api/register" && req.method === "POST") {
      const username = String(body.username || "").trim().toLowerCase();
      const password = String(body.password || "");
      const displayName = String(body.displayName || username).trim().slice(0, 32);
      if (!/^[a-z0-9_+*-]{6,31}$/.test(username)) return err("ユーザー名は半角英数字・_・-・+・*で6〜31文字にしてください");
      if (password.length < 6) return err("パスワードは6文字以上にしてください");
      const taken = await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(username).first();
      if (taken) return err("そのユーザー名は使われています", 409);
      const id = uid(), salt = uid();
      await env.DB.prepare("INSERT INTO users(id,username,display_name,pass_hash,salt,profile,created_at) VALUES(?,?,?,?,?,?,?)")
        .bind(id, username, displayName, await hashPass(password, salt), salt, "{}", now()).run();
      // join official server automatically
      const official = await env.DB.prepare("SELECT id FROM servers WHERE invite='hibiki'").first();
      if (official) await env.DB.prepare("INSERT OR IGNORE INTO members(server_id,user_id,role) VALUES(?,?,?)")
        .bind(official.id, id, "member").run();
      const token = await sign(env, { sub: id, exp: now() + 365 * 864e5 });
      return json({ token, user: publicUser(await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(id).first()) });
    }
    if (path === "/api/login" && req.method === "POST") {
      const username = String(body.username || "").trim().toLowerCase();
      const u = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(username).first();
      if (!u || (await hashPass(String(body.password || ""), u.salt)) !== u.pass_hash) {
        return err("ユーザー名かパスワードが違います", 401);
      }
      const token = await sign(env, { sub: u.id, exp: now() + 365 * 864e5 });
      return json({ token, user: publicUser(u) });
    }


    if (path === "/api/auth/google" && req.method === "POST") {
      let profile;
      try { profile = await verifyGoogleIdToken(body.idToken); }
      catch (e) { return err(e.message, 401); }
      let user = await env.DB.prepare("SELECT * FROM users WHERE google_sub=?").bind(profile.sub).first();
      if (!user) {
        const base = (profile.email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "_")
          .replace(/^_+|_+$/g, "").slice(0, 20) || "user");
        let username = base.length >= 3 ? base : base + "_hibiki";
        for (let i = 1; await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(username).first(); i++) {
          username = base.slice(0, 18) + "_" + i;
        }
        const id = uid();
        await env.DB.prepare(
          "INSERT INTO users(id,username,display_name,pass_hash,salt,profile,created_at,google_sub) VALUES(?,?,?,?,?,?,?,?)"
        ).bind(id, username, profile.name || username, "-", "-",
          JSON.stringify({ avatar: profile.avatar }), now(), profile.sub).run();
        const official = await env.DB.prepare("SELECT id FROM servers WHERE invite='hibiki'").first();
        if (official) await env.DB.prepare("INSERT OR IGNORE INTO members(server_id,user_id,role) VALUES(?,?,?)")
          .bind(official.id, id, "member").run();
        user = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(id).first();
      }
      if (profile.email.toLowerCase() === ADMIN_EMAIL) {
        await env.DB.prepare("UPDATE users SET is_admin=1 WHERE id=?").bind(user.id).run();
        user = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
      }
      const token = await sign(env, { sub: user.id, exp: now() + 365 * 864e5 });
      return json({ token, user: publicUser(user) });
    }
    const whMatch = path.match(/^\/api\/webhooks\/([\w-]+)\/([\w-]+)$/);
    if (whMatch && req.method === "POST") {
      const srv = await env.DB.prepare("SELECT * FROM servers WHERE id=?").bind(whMatch[1]).first();
      if (!srv) return err("サーバーがありません", 404);
      const extras = JSON.parse(srv.extras || "{}");
      const hook = (extras.webhooks || []).find((w) => w.id === whMatch[2]);
      if (!hook) return err("Webhookがありません", 404);
      const first = await env.DB.prepare(
        "SELECT id FROM channels WHERE server_id=? AND type='text' ORDER BY position LIMIT 1")
        .bind(srv.id).first();
      if (!first) return err("チャンネルがありません", 404);
      const hookUserId = "webhook_" + hook.id;
      await env.DB.prepare(
        "INSERT OR IGNORE INTO users(id,username,display_name,pass_hash,salt,profile,created_at) VALUES(?,?,?,?,?,?,?)"
      ).bind(hookUserId, hookUserId, hook.name, "-", "-", JSON.stringify({ color: "#80848e" }), now()).run();
      const mid = uid();
      await env.DB.prepare(
        "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at) VALUES(?,?,?,?,?,?,?)"
      ).bind(mid, first.id, hookUserId, String(body.text || "").slice(0, 2000), "{}", "[]", now()).run();
      const row = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(mid).first();
      const hu = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(hookUserId).first();
      await broadcast(env, { type: "message", channelId: first.id, serverId: srv.id,
        message: msgRow(row), author: publicUser(hu) });
      return json({ ok: true });
    }
    const me = await authUser(req, env);
    if (!me) return err("ログインが必要です", 401);

    if (path === "/api/ws") {
      const stub = env.ROOM.get(env.ROOM.idFromName("global"));
      const headers = new Headers(req.headers);
      headers.set("x-user-id", me.id);
      headers.set("x-user-name", me.display_name);
      return stub.fetch(new Request(req.url, { headers }));
    }
    if (path === "/api/bootstrap" && req.method === "GET") {
      const serverRows = me.is_admin
        ? (await env.DB.prepare("SELECT * FROM servers ORDER BY created_at").all()).results
        : (await env.DB.prepare(
          `SELECT s.* FROM servers s JOIN members m ON m.server_id=s.id WHERE m.user_id=? ORDER BY s.created_at`
        ).bind(me.id).all()).results;
      const servers = [];
      const userIds = new Set([me.id]);
      for (const s of serverRows) {
        const chans = (await env.DB.prepare(
          "SELECT * FROM channels WHERE server_id=? ORDER BY position").bind(s.id).all()).results;
        const members = (await env.DB.prepare(
          "SELECT user_id, role FROM members WHERE server_id=?").bind(s.id).all()).results;
        members.forEach((m) => userIds.add(m.user_id));
        const cats = [];
        for (const c of chans) {
          let cat = cats.find((x) => x.name === c.category);
          if (!cat) { cat = { id: "cat-" + c.category, name: c.category, channels: [] }; cats.push(cat); }
          cat.channels.push({ id: c.id, name: c.name, type: c.type, topic: c.topic || "", unread: 0 });
        }
        const extras = JSON.parse(s.extras || "{}");
        const memberRoles = {};
        members.forEach((m) => { memberRoles[m.user_id] = m.role === "admin" ? ["r1"] : []; });
        if (extras.memberRoles) for (const [uid2, roles] of Object.entries(extras.memberRoles)) {
          if (uid2 in memberRoles) memberRoles[uid2] = roles;
        }
        if (me.is_admin) memberRoles[me.id] = [...new Set(["r-hibikicchi", ...(memberRoles[me.id] || [])])];
        for (const k in memberRoles) memberRoles[k] = [...new Set(memberRoles[k] || [])];
        servers.push({
          id: s.id, name: s.name, icon: s.icon, grad: JSON.parse(s.grad || '["#5865f2","#ec4899"]'),
          banner: s.banner || "linear-gradient(135deg,#302b63,#ff3d77)", bannerImg: s.banner_img || "",
          iconImg: s.icon_img || "", invite: s.invite, owner: s.owner_id, boost: s.boost || 0,
          roles: (() => {
            const base = extras.roles || [{ id: "r1", name: "管理者", color: "#f23f43", grad: ["#ff512f", "#dd2476"] }];
            const seen = new Set(); const deduped = [];
            for (const r of base) { if (!r || seen.has(r.id)) continue; seen.add(r.id); deduped.push(r); }
            const rest = deduped.filter((r) => r.id !== "r-hibikicchi");
            return me.is_admin
              ? [{ id: "r-hibikicchi", name: "ひびきっち", color: "#f0b232", grad: ["#f6d365", "#eb459e"], hoist: true, icon: "👑" }, ...rest]
              : rest;
          })(),
          memberRoles, categories: cats,
          emojis: extras.emojis || JSON.parse(s.emojis || "[]"),
          audit: extras.audit || [], events: extras.events || [],
          invites: extras.invites || [{ code: s.invite, uses: 0, max: 0 }],
          webhooks: extras.webhooks || [],
          automod: extras.automod || JSON.parse(s.automod || "[]"), bans: extras.bans || [],
          everyonePerms: extras.everyonePerms || {}, channelLayout: extras.channelLayout || null,
        });
      }
      const chanIds = servers.flatMap((s) => s.categories.flatMap((c) => c.channels.map((x) => x.id)));
      const messages = {};
      if (chanIds.length) {
        const rows = (await env.DB.prepare(
          `SELECT * FROM messages WHERE channel_id IN (${chanIds.map(() => "?").join(",")})
           ORDER BY created_at DESC LIMIT 800`).bind(...chanIds).all()).results.reverse();
        for (const m of rows) { (messages[m.channel_id] = messages[m.channel_id] || []).push(msgRow(m)); userIds.add(m.author_id); }
      }
      const dmRows = (await env.DB.prepare(
        "SELECT * FROM messages WHERE channel_id LIKE ? ORDER BY created_at DESC LIMIT 300"
      ).bind(`dm:%${me.id}%`).all()).results.reverse();
      const dms = {};
      for (const m of dmRows) {
        const other = m.channel_id.split(":").find((x) => x !== "dm" && x !== me.id);
        if (!other) continue;
        (dms[other] = dms[other] || []).push(msgRow(m)); userIds.add(other); userIds.add(m.author_id);
      }
      const users = {};
      if (userIds.size) {
        const rows = (await env.DB.prepare(
          `SELECT * FROM users WHERE id IN (${[...userIds].map(() => "?").join(",")})`
        ).bind(...userIds).all()).results;
        for (const u of rows) users[u.id] = publicUser(u);
      }
      users[me.id] = publicUser(me);
      // frontend expects own user under key "me" as well as real id
      return json({ me: publicUser(me), users, servers, messages, dms });
    }
    if (path === "/api/me" && req.method === "PATCH") {
      const profile = { ...(JSON.parse(me.profile || "{}")), ...(body.profile || {}) };
      let username = me.username;
      if (body.username && String(body.username).trim().toLowerCase() !== me.username) {
        username = String(body.username).trim().toLowerCase();
        if (!(me.is_admin ? /^[a-z0-9_+*-]{1,31}$/ : /^[a-z0-9_+*-]{6,31}$/).test(username)) return err(me.is_admin?"ユーザー名は半角英数字・_・-・+・*で1〜31文字にしてください":"ユーザー名は半角英数字・_・-・+・*で6〜31文字にしてください");
        const taken = await env.DB.prepare("SELECT id FROM users WHERE username=? AND id<>?")
          .bind(username, me.id).first();
        if (taken) return err("そのユーザー名は使われています", 409);
      }
      await env.DB.prepare("UPDATE users SET display_name=?, username=?, profile=? WHERE id=?")
        .bind(String(body.displayName || me.display_name).slice(0, 32), username, JSON.stringify(profile), me.id).run();
      const u = publicUser(await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(me.id).first());
      await broadcast(env, { type: "user-update", user: u });
      return json({ user: u });
    }
    if (path === "/api/servers" && req.method === "POST") {
      const name = String(body.name || "").trim().slice(0, 40);
      if (!name) return err("サーバー名が必要です");
      const sid = uid();
      const invite = uid().slice(0, 8);
      await env.DB.prepare("INSERT INTO servers(id,name,icon,grad,banner,owner_id,invite,created_at) VALUES(?,?,?,?,?,?,?,?)")
        .bind(sid, name, String(body.icon || name.slice(0, 1)).slice(0, 4),
          JSON.stringify(body.grad || ["#5865f2", "#ec4899"]),
          `linear-gradient(135deg,${(body.grad || ["#5865f2"])[0]},${(body.grad || ["", "#ec4899"])[1]})`,
          me.id, invite, now()).run();
      await env.DB.prepare("INSERT INTO members(server_id,user_id,role) VALUES(?,?,?)").bind(sid, me.id, "admin").run();
      const chans = [["ルール", "text", "サーバーのルール", "テキストチャンネル"],
        ["お知らせ", "announce", "", "テキストチャンネル"],
        ["general", "text", "ようこそ", "テキストチャンネル"],
        ["ボイスチャット", "voice", "", "ボイスチャンネル"]];
      for (let i = 0; i < chans.length; i++) {
        await env.DB.prepare("INSERT INTO channels(id,server_id,name,type,topic,category,position) VALUES(?,?,?,?,?,?,?)")
          .bind(uid(), sid, chans[i][0], chans[i][1], chans[i][2], chans[i][3], i).run();
      }
      return json({ id: sid, invite });
    }
    if (path === "/api/servers/join" && req.method === "POST") {
      const s = await env.DB.prepare("SELECT * FROM servers WHERE invite=?").bind(String(body.code || "").trim()).first();
      if (!s) return err("招待コードが見つかりません", 404);
      await env.DB.prepare("INSERT OR IGNORE INTO members(server_id,user_id,role) VALUES(?,?,?)")
        .bind(s.id, me.id, "member").run();
      await broadcast(env, { type: "member-join", serverId: s.id, user: publicUser(me) });
      return json({ id: s.id });
    }
    const serverMatch = path.match(/^\/api\/servers\/([\w-]+)$/);
    if (serverMatch && req.method === "DELETE") {
      const s = await env.DB.prepare("SELECT * FROM servers WHERE id=?").bind(serverMatch[1]).first();
      if (!s || (s.owner_id !== me.id && !me.is_admin)) return err("オーナーのみ削除できます", 403);
      const chans = (await env.DB.prepare("SELECT id FROM channels WHERE server_id=?").bind(s.id).all()).results;
      for (const c of chans) await env.DB.prepare("DELETE FROM messages WHERE channel_id=?").bind(c.id).run();
      await env.DB.prepare("DELETE FROM channels WHERE server_id=?").bind(s.id).run();
      await env.DB.prepare("DELETE FROM members WHERE server_id=?").bind(s.id).run();
      await env.DB.prepare("DELETE FROM servers WHERE id=?").bind(s.id).run();
      return json({ ok: true });
    }
    if (serverMatch && req.method === "PATCH") {
      const s = await env.DB.prepare("SELECT * FROM servers WHERE id=?").bind(serverMatch[1]).first();
      if (!s || !(await canAccess(env, s.id, me))) return err("権限がありません", 403);
      if (body.invite && body.invite !== s.invite) {
        const invite = String(body.invite).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32);
        if (invite.length < 2) return err("招待コードは2文字以上にしてください");
        const taken = await env.DB.prepare("SELECT id FROM servers WHERE invite=? AND id<>?").bind(invite, s.id).first();
        if (taken) return err("その招待コードは使われています", 409);
        await env.DB.prepare("UPDATE servers SET invite=? WHERE id=?").bind(invite, s.id).run();
      }
      await env.DB.prepare("UPDATE servers SET name=?, icon=?, banner=?, banner_img=?, icon_img=?, automod=?, emojis=?, boost=? WHERE id=?")
        .bind(String(body.name || s.name).slice(0, 40), String(body.icon || s.icon).slice(0, 4),
          body.banner ?? s.banner, body.bannerImg ?? s.banner_img, body.iconImg ?? s.icon_img,
          body.automod ? JSON.stringify(body.automod) : s.automod,
          body.emojis ? JSON.stringify(body.emojis) : s.emojis,
          body.boost ?? s.boost ?? 0, s.id).run();
      if (body.extras) {
        await env.DB.prepare("UPDATE servers SET extras=? WHERE id=?")
          .bind(JSON.stringify(body.extras).slice(0, 200000), s.id).run();
      }
      await broadcast(env, { type: "server-update", serverId: s.id, from: me.id });
      return json({ ok: true });
    }
    if (path === "/api/discover" && req.method === "GET") {
      const rows = (await env.DB.prepare(
        `SELECT s.id, s.name, s.icon, s.grad, s.invite,
          (SELECT COUNT(*) FROM members m WHERE m.server_id=s.id) AS member_count,
          EXISTS(SELECT 1 FROM members m2 WHERE m2.server_id=s.id AND m2.user_id=?) AS joined
         FROM servers s ORDER BY member_count DESC LIMIT 50`).bind(me.id).all()).results;
      return json({ servers: rows.map((r) => ({ id: r.id, name: r.name, icon: r.icon,
        grad: JSON.parse(r.grad || '["#5865f2","#ec4899"]'), invite: r.invite,
        members: r.member_count, joined: !!r.joined })) });
    }
    if (path === "/api/bots/install" && req.method === "POST") {
      const bots = {
        bot_music: ["Music Bot", "#ec4899", "ボイスで音楽再生・キュー管理"],
        bot_mod: ["Mod Bot", "#23a55a", "自動モデレーション・警告・ログ"],
        bot_level: ["Level Bot", "#f0b232", "XP・レベル・ランキング"],
        bot_weather: ["防災 Bot", "#00a8fc", "地震・津波・天気を通知"],
      };
      const bot = bots[body.botId];
      if (!bot) return err("Botが見つかりません", 404);
      if (!(await canAccess(env, body.serverId, me))) return err("権限がありません", 403);
      await env.DB.prepare(
        "INSERT OR IGNORE INTO users(id,username,display_name,pass_hash,salt,profile,created_at) VALUES(?,?,?,?,?,?,?)"
      ).bind(body.botId, body.botId, bot[0], "-", "-",
        JSON.stringify({ color: bot[1], frame: "neon", statusText: bot[2], bio: bot[2] }), now()).run();
      await env.DB.prepare("INSERT OR IGNORE INTO members(server_id,user_id,role) VALUES(?,?,?)")
        .bind(body.serverId, body.botId, "member").run();
      const first = await env.DB.prepare(
        "SELECT id FROM channels WHERE server_id=? AND type='text' ORDER BY position LIMIT 1")
        .bind(body.serverId).first();
      if (first) {
        const mid = uid();
        await env.DB.prepare(
          "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at) VALUES(?,?,?,?,?,?,?)"
        ).bind(mid, first.id, body.botId, `**${bot[0]}** がサーバーに参加しました。${bot[2]}`, "{}", "[]", now()).run();
        const row = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(mid).first();
        const botUser = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(body.botId).first();
        await broadcast(env, { type: "message", channelId: first.id, serverId: body.serverId,
          message: msgRow(row), author: publicUser(botUser) });
      }
      return json({ ok: true });
    }
    if (path === "/api/channels" && req.method === "POST") {
      if (!(await canAccess(env, body.serverId, me))) return err("権限がありません", 403);
      const cid = uid();
      const pos = await env.DB.prepare("SELECT COUNT(*) AS n FROM channels WHERE server_id=?").bind(body.serverId).first();
      await env.DB.prepare("INSERT INTO channels(id,server_id,name,type,topic,category,position,slowmode,nsfw) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(cid, body.serverId, String(body.name || "channel").slice(0, 40),
          ["text", "announce", "voice", "forum", "stage"].includes(body.type) ? body.type : "text",
          String(body.topic || "").slice(0, 200), String(body.category || "テキストチャンネル").slice(0, 40),
          pos.n, Math.min(21600, Math.max(0, +body.slowmode || 0)), body.nsfw ? 1 : 0).run();
      await broadcast(env, { type: "channel-create", serverId: body.serverId });
      return json({ id: cid });
    }
    const chanMatch = path.match(/^\/api\/channels\/([\w-]+)$/);
    if (chanMatch && (req.method === "PATCH" || req.method === "DELETE")) {
      const c = await env.DB.prepare("SELECT * FROM channels WHERE id=?").bind(chanMatch[1]).first();
      if (!c || !(await canAccess(env, c.server_id, me))) return err("権限がありません", 403);
      if (req.method === "DELETE") {
        await env.DB.prepare("DELETE FROM messages WHERE channel_id=?").bind(c.id).run();
        await env.DB.prepare("DELETE FROM channels WHERE id=?").bind(c.id).run();
      } else {
        await env.DB.prepare("UPDATE channels SET name=?, type=?, topic=?, slowmode=?, nsfw=? WHERE id=?")
          .bind(String(body.name || c.name).slice(0, 40), body.type || c.type,
            String(body.topic ?? c.topic).slice(0, 200),
            Math.min(21600, Math.max(0, +(body.slowmode ?? c.slowmode) || 0)),
            (body.nsfw ?? c.nsfw) ? 1 : 0, c.id).run();
      }
      await broadcast(env, { type: "channel-update", serverId: c.server_id });
      return json({ ok: true });
    }
    if (path === "/api/messages" && req.method === "POST") {
      const channelId = String(body.channelId || "");
      let serverId = null;
      if (channelId.startsWith("dm:")) {
        if (!channelId.split(":").includes(me.id)) return err("権限がありません", 403);
      } else {
        const c = await env.DB.prepare("SELECT * FROM channels WHERE id=?").bind(channelId).first();
        if (!c || !(await canAccess(env, c.server_id, me))) return err("権限がありません", 403);
        serverId = c.server_id;
      }
      const text = String(body.text || "").slice(0, 4000);
      if (!text && !body.sticker && !body.image && !body.poll) return err("空のメッセージです");
      const id = uid();
      const image = body.image && String(body.image).length < 900000 ? String(body.image) : null;
      await env.DB.prepare(
        `INSERT INTO messages(id,channel_id,author_id,text,reply_to,reactions,thread,title,sticker,image,effect,poll,created_at)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(id, channelId, me.id, text, body.replyTo || null, "{}", "[]",
        body.title || null, body.sticker || null, image, body.effect || null,
        body.poll ? JSON.stringify(body.poll) : null, now()).run();
      await env.DB.prepare("UPDATE users SET coins=COALESCE(coins,0)+1 WHERE id=?").bind(me.id).run();
      const coinRow = await env.DB.prepare("SELECT coins FROM users WHERE id=?").bind(me.id).first();
      const row = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(id).first();
      const message = msgRow(row);
      await broadcast(env, { type: "message", channelId, serverId, message, author: publicUser(me) });
      // Bot auto-replies for installed bots
      if (serverId && text) {
        const botRows = (await env.DB.prepare(
          "SELECT user_id FROM members WHERE server_id=? AND user_id LIKE 'bot_%'").bind(serverId).all()).results;
        for (const { user_id: botId } of botRows) {
          let reply = null;
          if (botId === "bot_music" && /^\/(music|play)\b/.test(text))
            reply = "キューに追加しました。ボイスチャンネルで再生します。";
          if (botId === "bot_level" && /^\/(level|rank)\b/.test(text)) {
            const cnt = await env.DB.prepare("SELECT COUNT(*) AS n FROM messages WHERE author_id=?").bind(me.id).first();
            reply = `${me.display_name} のレベルは ${Math.floor(Math.sqrt(cnt.n)) + 1}（メッセージ ${cnt.n} 件）です。`;
          }
          if (botId === "bot_weather" && /^\/(weather|tenki)\b/.test(text))
            reply = "防災Bot: 現在、緊急の地震・津波情報はありません。NEiNで最新情報を確認できます。";
          if (botId === "bot_mod" && /^\/(mod|warn)\b/.test(text))
            reply = "Mod Bot: モデレーションは正常に動作しています。";
          if (reply) {
            const mid = uid();
            await env.DB.prepare(
              "INSERT INTO messages(id,channel_id,author_id,text,reactions,thread,created_at) VALUES(?,?,?,?,?,?,?)"
            ).bind(mid, channelId, botId, reply, "{}", "[]", now()).run();
            const brow = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(mid).first();
            const buser = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(botId).first();
            await broadcast(env, { type: "message", channelId, serverId,
              message: msgRow(brow), author: publicUser(buser) });
          }
        }
      }
      return json({ message, coins: coinRow.coins });
    }
    if (path === "/api/coins/spend" && req.method === "POST") {
      const amount = Math.floor(Number(body.amount) || 0);
      if (amount <= 0 || amount > 100000) return err("金額が不正です");
      const u = await env.DB.prepare("SELECT coins FROM users WHERE id=?").bind(me.id).first();
      if ((u.coins || 0) < amount) return err("コインが足りません", 402);
      await env.DB.prepare("UPDATE users SET coins=coins-? WHERE id=?").bind(amount, me.id).run();
      const after = await env.DB.prepare("SELECT coins FROM users WHERE id=?").bind(me.id).first();
      return json({ coins: after.coins });
    }
    if (path === "/api/coins/earn" && req.method === "POST") {
      const amount = Math.min(500, Math.max(0, Math.floor(Number(body.amount) || 0)));
      await env.DB.prepare("UPDATE users SET coins=COALESCE(coins,0)+? WHERE id=?").bind(amount, me.id).run();
      const after = await env.DB.prepare("SELECT coins FROM users WHERE id=?").bind(me.id).first();
      return json({ coins: after.coins });
    }
    const msgMatch = path.match(/^\/api\/messages\/([\w-]+)(\/(react|thread|vote))?$/);
    if (msgMatch) {
      const m = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(msgMatch[1]).first();
      if (!m) return err("メッセージがありません", 404);
      const action = msgMatch[3];
      if (action === "react" && req.method === "POST") {
        const reactions = JSON.parse(m.reactions || "{}");
        const key = String(body.emoji || "heart").slice(0, 24);
        reactions[key] = reactions[key] || [];
        const i = reactions[key].indexOf(me.id);
        if (i >= 0) reactions[key].splice(i, 1); else reactions[key].push(me.id);
        await env.DB.prepare("UPDATE messages SET reactions=? WHERE id=?").bind(JSON.stringify(reactions), m.id).run();
        await broadcast(env, { type: "message-update", channelId: m.channel_id, message: { ...msgRow(m), reactions } });
        return json({ reactions });
      }
      if (action === "thread" && req.method === "POST") {
        const thread = JSON.parse(m.thread || "[]");
        thread.push({ id: uid(), author: me.id, text: String(body.text || "").slice(0, 2000), time: now() });
        await env.DB.prepare("UPDATE messages SET thread=? WHERE id=?").bind(JSON.stringify(thread), m.id).run();
        await broadcast(env, { type: "message-update", channelId: m.channel_id, message: { ...msgRow(m), thread }, author: publicUser(me) });
        return json({ thread });
      }
      if (action === "vote" && req.method === "POST") {
        const poll = JSON.parse(m.poll || "null");
        if (!poll) return err("投票ではありません");
        poll.options.forEach((o) => { o.votes = o.votes.filter((v) => v !== me.id); });
        if (poll.options[body.idx]) poll.options[body.idx].votes.push(me.id);
        await env.DB.prepare("UPDATE messages SET poll=? WHERE id=?").bind(JSON.stringify(poll), m.id).run();
        await broadcast(env, { type: "message-update", channelId: m.channel_id, message: { ...msgRow(m), poll } });
        return json({ poll });
      }
      if (req.method === "PATCH") {
        if (body.pinned !== undefined) {
          await env.DB.prepare("UPDATE messages SET pinned=? WHERE id=?").bind(body.pinned ? 1 : 0, m.id).run();
        } else {
          if (m.author_id !== me.id && !me.is_admin) return err("自分のメッセージのみ編集できます", 403);
          await env.DB.prepare("UPDATE messages SET text=?, edited=1 WHERE id=?")
            .bind(String(body.text || "").slice(0, 4000), m.id).run();
        }
        const row = await env.DB.prepare("SELECT * FROM messages WHERE id=?").bind(m.id).first();
        await broadcast(env, { type: "message-update", channelId: m.channel_id, message: msgRow(row) });
        return json({ message: msgRow(row) });
      }
      if (req.method === "DELETE") {
        let canDelete = m.author_id === me.id || me.is_admin;
        if (!canDelete && !m.channel_id.startsWith("dm:")) {
          const ch = await env.DB.prepare("SELECT server_id FROM channels WHERE id=?").bind(m.channel_id).first();
          if (ch) {
            const sv = await env.DB.prepare("SELECT owner_id, extras FROM servers WHERE id=?").bind(ch.server_id).first();
            const mem = await env.DB.prepare("SELECT role FROM members WHERE server_id=? AND user_id=?")
              .bind(ch.server_id, me.id).first();
            if (sv && (sv.owner_id === me.id || (mem && mem.role === "admin"))) canDelete = true;
            if (!canDelete && sv) {
              const extras = JSON.parse(sv.extras || "{}");
              const myRoles = (extras.memberRoles || {})[me.id] || [];
              canDelete = (extras.roles || []).some((r) => myRoles.includes(r.id) &&
                (["管理人", "モデレーター", "ひびきっち", "管理者"].includes(r.name) ||
                 (r.perms && (r.perms["メッセージの管理"] || r.perms["管理者"]))));
            }
          }
        }
        if (!canDelete) return err("削除権限がありません（管理人・モデレーター・ひびきっちのみ他人のメッセージを削除できます）", 403);
        await env.DB.prepare("DELETE FROM messages WHERE id=?").bind(m.id).run();
        await broadcast(env, { type: "message-delete", channelId: m.channel_id, messageId: m.id });
        return json({ ok: true });
      }
    }
    if (path === "/api/users/search" && req.method === "GET") {
      const q = "%" + (url.searchParams.get("q") || "") + "%";
      const rows = (await env.DB.prepare(
        "SELECT * FROM users WHERE username LIKE ? OR display_name LIKE ? LIMIT 20").bind(q, q).all()).results;
      return json({ users: rows.map(publicUser) });
    }
    return err("not found", 404);
  },
};
