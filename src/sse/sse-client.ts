import type { Response } from "express";
import type { DomainEvent } from "../events/domain-events.js";

export type EventFilter = (event: DomainEvent) => boolean;

export class SseClient {
  constructor(
    private readonly res: Response,
    readonly accepts: EventFilter,
  ) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
  }

  send(event: DomainEvent): void {
    const data = "order" in event ? event.order : event.product;
    this.res.write(`event: ${event.type}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  onClose(callback: () => void): void {
    this.res.on("close", callback);
  }
}
