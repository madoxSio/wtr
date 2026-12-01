import { Router } from "express";
import { userRepository } from "../../repositories/user.repository.js";

export const userRouter = Router();

userRouter.get("/", async (_req, res) => {
  res.json(await userRepository.findAll());
});
