import type { User } from "../domain/types.js";
import { CollectionRepository } from "./collection.repository.js";

export const userRepository = new CollectionRepository<User>("/users");
