/** One writer owns the queue, including during completion, termination and reconnect. */
export class ObservationBuffer<T extends { event_key: string }> {
  private events: T[] = [];
  private active: Promise<void> | undefined;

  push(event: T) {
    this.events.push(event);
  }

  async drain(send: (batch: T[]) => Promise<unknown>): Promise<void> {
    while (this.events.length) {
      if (!this.active) {
        const batch = this.events.slice(0, 25);
        const ids = new Set(batch.map(event => event.event_key));
        this.active = send(batch).then(() => {
          this.events = this.events.filter(event => !ids.has(event.event_key));
        }).finally(() => { this.active = undefined; });
      }
      await this.active;
    }
  }
}
