const { getStore } = require("@netlify/blobs");

const STORE_NAME = "jyb-data";

const HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: HEADERS, body: "" };
  }

  const id = event.queryStringParameters && event.queryStringParameters.id;
  if (!id) {
    return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: "missing id" }) };
  }

  const store = getStore(STORE_NAME);
  const key = "chat_" + id;

  try {
    if (event.httpMethod === "GET") {
      const msgs = (await store.get(key, { type: "json" })) || [];
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify(msgs) };
    }

    if (event.httpMethod === "POST") {
      const msg = JSON.parse(event.body || "{}");
      if (!msg.text) {
        return { statusCode: 400, headers: HEADERS, body: JSON.stringify({ error: "empty message" }) };
      }
      const msgs = (await store.get(key, { type: "json" })) || [];
      msgs.push(msg);
      await store.setJSON(key, msgs);
      return { statusCode: 200, headers: HEADERS, body: JSON.stringify(msg) };
    }

    return { statusCode: 405, headers: HEADERS, body: JSON.stringify({ error: "method not allowed" }) };
  } catch (err) {
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};
