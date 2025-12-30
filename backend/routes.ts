import { Router, Context } from "@oak/oak";
import { getDb } from "./db.ts";

const router = new Router();

const BLOCKED_DOMAIN = "blocked.com";
const HEADER_NAME = "X-Intern-Challenge";
const MY_NAME = "Anantabh Sahu";

// check custom header
function checkHeader(ctx: Context, next: () => Promise<unknown>) {
  const header = ctx.request.headers.get(HEADER_NAME);
  if (header !== MY_NAME) {
    ctx.response.status = 401;
    ctx.response.body = { error: "Unauthorized - missing or invalid X-Intern-Challenge header" };
    return;
  }
  return next();
}

router.post("/shorten", checkHeader, async (ctx: Context) => {
  console.log("[/shorten] Request received");

  try {

    console.log("[/shorten] Headers:", Object.fromEntries(ctx.request.headers.entries()));

    const contentType = ctx.request.headers.get("content-type");
    console.log("[/shorten] Content-Type:", contentType);

    let body;
    try {
      body = await ctx.request.body.json();
      console.log("[/shorten] Body parsed:", body);
    } catch (parseErr) {
      console.error("[/shorten] Body parse error:", parseErr);
      ctx.response.status = 400;
      ctx.response.body = { error: "Invalid JSON body" };
      return;
    }

    const { longUrl } = body || {};
    if (!longUrl || typeof longUrl !== "string") {
      ctx.response.status = 400;
      ctx.response.body = { error: "longUrl is required and must be a string" };
      return;
    }

    console.log("[/shorten] longUrl:", longUrl);


    let urlObj;
    try {
      urlObj = new URL(longUrl);
      console.log("[/shorten] Valid URL:", urlObj.href);
    } catch {
      ctx.response.status = 400;
      ctx.response.body = { error: "Invalid URL format" };
      return;
    }

    if (urlObj.hostname.toLowerCase() === BLOCKED_DOMAIN || urlObj.hostname.toLowerCase().endsWith("." + BLOCKED_DOMAIN)) {
      ctx.response.status = 403;
      ctx.response.body = { error: "Domain blocked: blocked.com" };
      return;
    }

    const db = await getDb();

    //plus-one code
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let baseCode = "";
    for (let i = 0; i < 7; i++) {
      baseCode += chars[Math.floor(Math.random() * chars.length)];
    }
    const code = baseCode + baseCode.length.toString();
    console.log("[/shorten] Generated code:", code);

    await db.queryArray`
      INSERT INTO links (code, original_url)
      VALUES (${code}, ${longUrl})
      ON CONFLICT (code) DO NOTHING;
    `;

    ctx.response.body = { shortCode: code };
  } catch (err) {
    console.error("[/shorten] Full error:", err);
    ctx.response.status = 500;
    ctx.response.body = { error: "Server error during shortening", detail: (err as Error).message };
  }
});

router.get("/:code", async (ctx: Context) => {
  const { code } = ctx.params;

  if (!code || code.length < 7) {
    ctx.response.status = 400;
    ctx.response.body = { error: "Invalid short code" };
    return;
  }

  const db = await getDb();
  const result = await db.queryArray`
    SELECT original_url FROM links WHERE code = ${code}
  `;

  if (result.rowCount === 0) {
    ctx.response.status = 404;
    ctx.response.body = { error: "Short link not found" };
    return;
  }

  const originalUrl = result.rows[0][0] as string;
  ctx.response.redirect(originalUrl);
});

export { router };