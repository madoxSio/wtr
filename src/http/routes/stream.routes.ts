import { Router } from "express";
import { sseHub } from "../../sse/sse-hub.js";

export const streamRouter = Router();

streamRouter.get("/", (_req, res) => {
  sseHub.subscribe(res, () => true);
});
