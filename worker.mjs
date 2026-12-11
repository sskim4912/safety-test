const cookieName = "__Host-cbt_session";
const sessionSeconds = 7 * 24 * 60 * 60;
const encoder = new TextEncoder();

function noCache(headers = {}) {
  return { "Cache-Control": "private, no-store", ...headers };
}

function loginPage(status = 401, wrongPassword = false) {
  return new Response(`<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>건설안전기사 CBT 로그인</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 1rem;
      background: #f2f5fa; color: #17243a; font: 1rem/1.6 "Malgun Gothic", "맑은 고딕", "MS Gothic", "Apple SD Gothic Neo", sans-serif; }
    main { width: min(100%, 25rem); background: white; border: 1px solid #d6dfec;
      border-radius: 1rem; padding: 1.5rem; }
    h1 { margin-top: 0; font-size: 1.4rem; }
    input, button { display: block; width: 100%; min-height: 48px; margin-top: .6rem;
      border-radius: .6rem; font: inherit; padding: .5rem .7rem; }
    input { border: 1px solid #9aaac0; }
    button { border: 0; background: #174fbd; color: white; }
    p { color: #9c2330; }
  </style>
</head>
<body>
  <main>
    <h1>건설안전기사 CBT</h1>
    <form action="/_login" method="post">
      <label for="password">비밀번호</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
      ${wrongPassword ? '<p role="alert">비밀번호가 일치하지 않습니다.</p>' : ''}
      <button>들어가기</button>
    </form>
  </main>
</body>
</html>`, {
    status,
    headers: noCache({
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"
    })
  });
}

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  return Uint8Array.from(hex.match(/.{2}/g), byte => Number.parseInt(byte, 16));
}

async function sessionKey(password) {
  return crypto.subtle.importKey("raw", encoder.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function hasSession(request, password) {
  const cookie = request.headers.get("Cookie") ?? "";
  const session = cookie.match(/(?:^|;\s*)__Host-cbt_session=(\d{1,12})\.([a-f0-9]{64})(?=;|$)/);
  if (!session) return false;
  const [, expires, signature] = session;
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  return crypto.subtle.verify("HMAC", await sessionKey(password), hexToBytes(signature), encoder.encode(expires));
}

async function login(request, password) {
  if (!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded")) {
    return new Response(null, { status: 415, headers: noCache() });
  }
  const supplied = new URLSearchParams(await request.text()).get("password") ?? "";
  const key = await sessionKey(password);
  const expected = await crypto.subtle.sign("HMAC", key, encoder.encode(password));
  if (!await crypto.subtle.verify("HMAC", key, expected, encoder.encode(supplied))) {
    return loginPage(401, true);
  }

  const expires = String(Math.floor(Date.now() / 1000) + sessionSeconds);
  const signature = bytesToHex(await crypto.subtle.sign("HMAC", key, encoder.encode(expires)));
  return new Response(null, {
    status: 303,
    headers: noCache({
      "Location": "/",
      "Set-Cookie": `${cookieName}=${expires}.${signature}; Path=/; Max-Age=${sessionSeconds}; HttpOnly; Secure; SameSite=Strict`
    })
  });
}

export default {
  async fetch(request, env) {
    const password = env.CBT_PASSWORD;
    if (!password) return new Response("로그인 설정이 필요합니다.", { status: 503, headers: noCache() });
    const url = new URL(request.url);

    if (url.pathname === "/_login" && request.method === "POST") {
      if (request.headers.get("Origin") !== url.origin) {
        return new Response(null, { status: 403, headers: noCache() });
      }
      return login(request, password);
    }

    if (!await hasSession(request, password)) {
      if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/_login") {
        return loginPage();
      }
      return new Response(null, { status: 401, headers: noCache() });
    }

    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
  }
};
