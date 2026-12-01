import { config } from "../config.js";
import { nextSequence } from "../db/sequence.js";
import type { DomainEvent, StoredEvent } from "../events/domain-events.js";
import { CollectionRepository } from "./collection.repository.js";

class EventRepository extends CollectionRepository<StoredEvent> {
  constructor() {
    super("/events");
  }

  async append(event: DomainEvent): Promise<StoredEvent> {
    const id = await nextSequence("events");
    const stored = await this.save({ ...event, id });
    await this.remove(id - config.eventHistorySize);
    return stored;
  }

  async findAfter(lastEventId: number): Promise<StoredEvent[]> {
    return (await this.findAll()).filter((event) => event.id > lastEventId);
  }
}

export const eventRepository = new EventRepository();
