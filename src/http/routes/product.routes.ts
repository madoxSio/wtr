import { Router } from "express";
import { productRepository } from "../../repositories/product.repository.js";

export const productRouter = Router();

productRouter.get("/", async (_req, res) => {
  res.json(await productRepository.findAll());
});
