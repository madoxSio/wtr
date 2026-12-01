export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? "data/db",
  deliveryDelayMs: Number(process.env.DELIVERY_DELAY_MS ?? 20_000),
} as const;
