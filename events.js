const { getStore } = require("@netlify/blobs");

const STORE_NAME = "jyb-data";
const KEY = "events";

const HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function seedEvents() {
  const now = Date.now();
  const h = (n) => new Date(now + n * 3600 * 1000).toISOString();
  return [
    { id: "evt_seed1", title: "駁二串燒小聚", category: "bbq", region: "高雄市", venue: "鼓山區駁二特區", when: h(5), maxPeople: 8,
      host: { name: "阿凱", avatar: "🔥" }, participants: [{ name: "阿凱", avatar: "🔥" }, { name: "婷婷", avatar: "🌙" }],
      desc: "下班直接衝，邊吃串燒邊喝啤酒，純聊天不尬聊。", createdAt: now - 3600000 },
    { id: "evt_seed2", title: "西門町KTV瘋狂歡唱夜", category: "sing", region: "台北市", venue: "西門町錢枙KTV", when: h(7), maxPeople: 10,
      host: { name: "小雨", avatar: "🎤" }, participants: [{ name: "小雨", avatar: "🎤" }, { name: "Leo", avatar: "😎" }, { name: "Mia", avatar: "⭐" }],
      desc: "高音擔當不嫌少，五音不全更歡迎，麥克風管夠！", createdAt: now - 7200000 },
    { id: "evt_seed3", title: "信義路啤酒巡店", category: "drink", region: "台北市", venue: "信義區百貨周邊", when: h(28), maxPeople: 6,
      host: { name: "Leo", avatar: "😎" }, participants: [{ name: "Leo", avatar: "😎" }],
      desc: "三間口袋名單酒吧連跳，微醺剛好，不勸酒。", createdAt: now - 1800000 },
    { id: "evt_seed4", title: "一中街逛街揮", category: "shop", region: "台中市", venue: "一中商圈", when: h(50), maxPeople: 6,
      host: { name: "Mia", avatar: "⭐" }, participants: [{ name: "Mia", avatar: "⭐" }, { name: "阿翔", avatar: "🐯" }],
      desc: "壓馬路尋寶+小吃，順便拍幾張街拍。", createdAt: now - 5400000 },
    { id: "evt_seed5", title: "巨城桌遊夜不熱血不歸", category: "board", region: "新竹市", venue: "巨城周邊桌遊店", when: h(6), maxPeople: 8,
      host: { name: "阿翔", avatar: "🐯" }, participants: [{ name: "阿翔", avatar: "🐯" }, { name: "小雨", avatar: "🎤" }, { name: "婷婷", avatar: "🌙" }],
      desc: "新手友善，現場教學，殺戮系桌遊準備好。", createdAt: now - 900000 },
    { id: "evt_seed6", title: "安平老街美食團", category: "other", region: "台南市", venue: "安平區老街", when: h(30), maxPeople: 7,
      host: { name: "婷婷", avatar: "🌙" }, participants: [{ name: "婷婷", avatar: "🌙" }],
      desc: "吃遍蝦餅、蜜餞、棺材板，邊走邊聊天。", createdAt: now - 600000 },
  ];
}

function seedChatFor(evt) {
  return [{ sys: true, text: `🎉 ${evt.host.name} 發起了「${evt.title}」，群聊正式開團！`, ts: evt.createdAt }];
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: HEADERS, body: "" };
  }

  const store = getStore(STORE_NAME);

  try {
    if (event.httpMethod === "GET") {
      let events = await store.get(KEY, { type: "json" });
      if (!events) {
        events = seedEvents();
        await store.setJSON(KEY, events);
        for (const ev of events) {
          await store.setJSON("chat_" + ev.id, seedChatFor(ev));
        }
      }
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify(events) };
    }

    if (event.httpMethod === "POST") {
      const newEvent = JSON.parse(event.body || "{}");
      if (!newEvent.id || !newEvent.title) {
        return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: "invalid event" }) };
      }
      const events = (await store.get(KEY, { type: "json" })) || [];
      events.unshift(newEvent);
      await store.setJSON(KEY, events);
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify(newEvent) };
    }

    if (event.httpMethod === "PUT") {
      const updated = JSON.parse(event.body || "{}");
      if (!updated.id) {
        return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: "missing id" }) };
      }
      const events = (await store.get(KEY, { type: "json" })) || [];
      const idx = events.findIndex((e) => e.id === updated.id);
      if (idx >= 0) events[idx] = updated;
      else events.unshift(updated);
      await store.setJSON(KEY, events);
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify(updated) };
    }

    if (event.httpMethod === "DELETE") {
      const { id } = JSON.parse(event.body || "{}");
      if (!id) {
        return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: "missing id" }) };
      }
      let events = (await store.get(KEY, { type: "json" })) || [];
      events = events.filter((e) => e.id !== id);
      await store.setJSON(KEY, events);
      await store.delete("chat_" + id);
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 405, headers: HEADERS, body: JSON.stringify({ error: "method not allowed" }) };
  } catch (err) {
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};
