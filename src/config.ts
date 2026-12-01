export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? "data/db",
  deliveryDelayMs: Number(process.env.DELIVERY_DELAY_MS ?? 20_000),
  sseRetryMs: 5_000,
  sseHeartbeatMs: 15_000,
  eventHistorySize: 500,
} as const;
