import type { Product } from "../domain/types.js";
import { CollectionRepository } from "./collection.repository.js";

export const productRepository = new CollectionRepository<Product>("/products");
