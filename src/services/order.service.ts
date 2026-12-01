import { ConflictError, NotFoundError } from "../domain/errors.js";
import type { CreateOrderInput } from "../domain/order-input.js";
import { canTransition } from "../domain/order-status.js";
import type { Order, Product, Status } from "../domain/types.js";
import { orderRepository } from "../repositories/order.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import { userRepository } from "../repositories/user.repository.js";
import { Mutex } from "../utils/mutex.js";

const mutex = new Mutex();

async function getProduct(id: number): Promise<Product> {
  const product = await productRepository.findById(id);
  if (!product) throw new NotFoundError(`Product ${id} not found`);
  return product;
}

export const orderService = {
  list(): Promise<Order[]> {
    return orderRepository.findAll();
  },

  async get(id: number): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError(`Order ${id} not found`);
    return order;
  },

  create(input: CreateOrderInput): Promise<Order> {
    return mutex.run(async () => {
      if (!(await userRepository.findById(input.userId))) {
        throw new NotFoundError(`User ${input.userId} not found`);
      }

      const product = await getProduct(input.productId);
      if (product.stock < input.quantity) {
        throw new ConflictError(`Insufficient stock for product ${product.id}`);
      }

      await productRepository.save({ ...product, stock: product.stock - input.quantity });

      return orderRepository.save({
        id: await orderRepository.nextId(),
        ...input,
        status: "preparing",
        createdAt: new Date().toISOString(),
      });
    });
  },

  updateStatus(id: number, status: Status): Promise<Order> {
    return mutex.run(async () => {
      const order = await this.get(id);
      if (!canTransition(order.status, status)) {
        throw new ConflictError(`Cannot change status from "${order.status}" to "${status}"`);
      }

      if (status === "cancelled") {
        const product = await getProduct(order.productId);
        await productRepository.save({ ...product, stock: product.stock + order.quantity });
      }

      return orderRepository.save({ ...order, status });
    });
  },
};
