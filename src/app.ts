import express from "express";
import path from "node:path";
import { errorHandler, notFoundHandler } from "./http/error-handler.js";
import { orderRouter } from "./http/routes/order.routes.js";
import { productRouter } from "./http/routes/product.routes.js";
import { userRouter } from "./http/routes/user.routes.js";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.resolve("public")));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/users", userRouter);
  app.use("/api/products", productRouter);
  app.use("/api/orders", orderRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
