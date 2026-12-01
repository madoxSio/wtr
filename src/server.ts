import { createApp } from "./app.js";
import { config } from "./config.js";
import { initDatabase } from "./db/database.js";
import { deliveryScheduler } from "./services/delivery.scheduler.js";

await initDatabase();
await deliveryScheduler.start();

const app = createApp();

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
