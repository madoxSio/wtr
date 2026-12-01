import { createApp } from "./app.js";
import { config } from "./config.js";
import { initDatabase } from "./db/database.js";

await initDatabase();

const app = createApp();

app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
