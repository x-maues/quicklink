import { Client } from "https://deno.land/x/postgres@v0.19.3/mod.ts";

let client: Client | null = null;

export async function connectDb() {
  if (client) return client;

  client = new Client({
    user: Deno.env.get("PG_USER") || "postgres",
    password: Deno.env.get("PG_PASSWORD") || "postgres",
    database: Deno.env.get("PG_DB") || "quicklink",
    hostname: Deno.env.get("PG_HOST") || "postgres",
    port: Number(Deno.env.get("PG_PORT")) || 5432,
  });

  await client.connect();

  await client.queryArray`
    CREATE TABLE IF NOT EXISTS links (
      code TEXT PRIMARY KEY,
      original_url TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  console.log("Database connected and table ready");
  return client;
}

export async function getDb() {
  if (!client) throw new Error("DB not connected");
  return client;
}