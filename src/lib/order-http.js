import { OrderInputError, prepareOrder } from "./order-contract.js";

const MAX_BODY = 16 * 1024;
const json = (body, status = 200) => Response.json(body, {
  status, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" },
});

async function readBounded(request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY) throw new RangeError();
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY) { await reader.cancel(); throw new RangeError(); }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function handleOrderRequest(request) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST", "cache-control": "no-store" } });
  const origin = request.headers.get("origin");
  if (request.headers.get("content-encoding") && request.headers.get("content-encoding") !== "identity") return json({ error: "Codificação não suportada." }, 415);
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get("sec-fetch-site") === "cross-site") {
    return json({ error: "Origem não permitida." }, 403);
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) {
    return json({ error: "Formato inválido." }, 415);
  }
  try {
    return json(prepareOrder(await readBounded(request)));
  } catch (error) {
    if (error instanceof OrderInputError) return json({ error: error.message }, 422);
    if (error instanceof RangeError) return json({ error: "Pedido demasiado grande." }, 413);
    if (error instanceof SyntaxError || error instanceof TypeError) return json({ error: "Pedido inválido." }, 400);
    return json({ error: "Não foi possível preparar o pedido." }, 500);
  }
}
