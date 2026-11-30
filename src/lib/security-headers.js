export const SECURITY_HEADERS = Object.freeze({
  "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "content-security-policy": "base-uri 'self'; object-src 'none'",
});
export function secureResponse(response, { denyFraming = true } = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) if (!headers.has(key)) headers.set(key, value);
  if (denyFraming) {
    headers.set("x-frame-options","DENY");
    const policy = headers.get("content-security-policy") ?? "";
    if (!/(^|;)\s*frame-ancestors\b/i.test(policy)) headers.set("content-security-policy",policy+"; frame-ancestors 'none'");
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
