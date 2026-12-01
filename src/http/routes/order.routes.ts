import { Router } from "express";
import { parseCreateOrder, parseId, parseStatusUpdate } from "../../domain/order-input.js";
import { orderService } from "../../services/order.service.js";

export const orderRouter = Router();

orderRouter.get("/", async (_req, res) => {
  res.json(await orderService.list());
});

orderRouter.get("/:id", async (req, res) => {
  res.json(await orderService.get(parseId(req.params.id)));
});

orderRouter.post("/", async (req, res) => {
  const order = await orderService.create(parseCreateOrder(req.body));
  res.status(201).location(`/api/orders/${order.id}`).json(order);
});

orderRouter.patch("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  res.json(await orderService.updateStatus(id, parseStatusUpdate(req.body)));
});
