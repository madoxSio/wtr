import type { Response } from "express";
import type { DomainEvent } from "../events/domain-events.js";
import { eventBus } from "../events/event-bus.js";
import { type EventFilter, SseClient } from "./sse-client.js";

class SseHub {
  private readonly clients = new Set<SseClient>();

  constructor() {
    eventBus.subscribe((event) => this.broadcast(event));
  }

  get size(): number {
    return this.clients.size;
  }

  subscribe(res: Response, filter: EventFilter): SseClient {
    const client = new SseClient(res, filter);
    this.clients.add(client);
    client.onClose(() => this.clients.delete(client));
    return client;
  }

  private broadcast(event: DomainEvent): void {
    for (const client of this.clients) {
      if (client.accepts(event)) client.send(event);
    }
  }
}

export const sseHub = new SseHub();
