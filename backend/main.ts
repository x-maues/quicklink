import { Application, Router } from "@oak/oak";

import { oakCors } from "https://deno.land/x/cors@v1.2.2/mod.ts";
import { router } from "./routes.ts";
import { connectDb } from "./db.ts";

console.log("Starting Quick-Link Service...");

const app = new Application();


app.use(oakCors({
  origin: "*",
  optionsSuccessStatus: 200,
}));

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error(err);
    ctx.response.status = err.status || 500;
    ctx.response.body = { error: err.message || "Internal Server Error" };
  }
});

app.use(router.routes());
app.use(router.allowedMethods());

const port = Number(Deno.env.get("PORT")) || 8000;

await connectDb();
console.log(`Server listening on http://localhost:${port}`);
await app.listen({ port });