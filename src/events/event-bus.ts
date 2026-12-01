import type { DomainEvent } from "./domain-events.js";

type Listener = (event: DomainEvent) => void;

class EventBus {
  private readonly listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  publish(event: DomainEvent): void {
    for (const listener of this.listeners) listener(event);
  }
}

export const eventBus = new EventBus();
