import type { Response } from "express";
import { config } from "../config.js";
import type { DomainEvent, StoredEvent } from "../events/domain-events.js";

export type EventFilter = (event: DomainEvent) => boolean;

export class SseClient {
  private readonly heartbeat: NodeJS.Timeout;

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
    res.write(`retry: ${config.sseRetryMs}\n\n`);

    this.heartbeat = setInterval(() => res.write(": ping\n\n"), config.sseHeartbeatMs);
    res.on("close", () => clearInterval(this.heartbeat));
  }

  send(event: StoredEvent): void {
    const data = "order" in event ? event.order : event.product;
    this.res.write(`id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify(data)}\n\n`);
  }

  onClose(callback: () => void): void {
    this.res.on("close", callback);
  }
}
