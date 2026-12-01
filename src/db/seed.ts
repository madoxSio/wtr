import type { Product, User } from "../domain/types.js";

export const seedUsers: User[] = [
  { id: 1, name: "Alice Martin", username: "alice", email: "alice@example.com" },
  { id: 2, name: "Bruno Leroy", username: "bruno", email: "bruno@example.com" },
];

export const seedProducts: Product[] = [
  { id: 1, name: "Clavier mécanique", stock: 10 },
  { id: 2, name: "Souris sans fil", stock: 5 },
  { id: 3, name: "Écran 27 pouces", stock: 3 },
];
