import type { Request, Response } from "express";
import type { DomainEvent } from "../events/domain-events.js";
import { eventBus } from "../events/event-bus.js";
import { eventRepository } from "../repositories/event.repository.js";
import { Mutex } from "../utils/mutex.js";
import { type EventFilter, SseClient } from "./sse-client.js";

function lastEventIdOf(req: Request): number | undefined {
  const header = req.get("Last-Event-ID");
  const id = Number(header);
  return header && Number.isInteger(id) && id >= 0 ? id : undefined;
}

class SseHub {
  private readonly clients = new Set<SseClient>();
  private readonly mutex = new Mutex();

  constructor() {
    eventBus.subscribe((event) => {
      this.broadcast(event).catch((error: unknown) => console.error(error));
    });
  }

  get size(): number {
    return this.clients.size;
  }

  subscribe(req: Request, res: Response, filter: EventFilter): Promise<void> {
    return this.mutex.run(async () => {
      const client = new SseClient(res, filter);
      this.clients.add(client);
      client.onClose(() => this.clients.delete(client));

      const lastEventId = lastEventIdOf(req);
      if (lastEventId === undefined) return;

      for (const event of await eventRepository.findAfter(lastEventId)) {
        if (filter(event)) client.send(event);
      }
    });
  }

  private broadcast(event: DomainEvent): Promise<void> {
    return this.mutex.run(async () => {
      const stored = await eventRepository.append(event);
      for (const client of this.clients) {
        if (client.accepts(stored)) client.send(stored);
      }
    });
  }
}

export const sseHub = new SseHub();
