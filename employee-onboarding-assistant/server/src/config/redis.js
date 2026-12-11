import { createClient } from "redis";

let redis;

export async function connectRedis() {
  redis = createClient({ url: process.env.REDIS_URL });
  redis.on("error", (err) => console.error("Redis error:", err.message));
  await redis.connect();
  console.log("Redis connected");
  return redis;
}

export function getRedis() {
  return redis;
}
