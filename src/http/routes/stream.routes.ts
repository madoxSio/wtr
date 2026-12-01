import { Router } from "express";
import { sseHub } from "../../sse/sse-hub.js";

export const streamRouter = Router();

streamRouter.get("/", async (req, res) => {
  await sseHub.subscribe(req, res, () => true);
});
