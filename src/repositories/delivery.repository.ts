import type { Delivery } from "../db/schema.js";
import { CollectionRepository } from "./collection.repository.js";

export const deliveryRepository = new CollectionRepository<Delivery>("/deliveries");
