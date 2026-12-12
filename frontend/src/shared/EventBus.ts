export interface EventPublisher<TEvents extends object> {
  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void;
}

export interface EventSubscriber<TEvents extends object> {
  on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void;
}

/** Typed publish/subscribe. Its only job is delivering events. */
export class EventBus<TEvents extends object>
  implements EventPublisher<TEvents>, EventSubscriber<TEvents>
{
  readonly #handlers = new Map<keyof TEvents, Set<(payload: never) => void>>();

  on<K extends keyof TEvents>(event: K, handler: (payload: TEvents[K]) => void): () => void {
    const set = this.#handlers.get(event) ?? new Set();
    set.add(handler as (payload: never) => void);
    this.#handlers.set(event, set);
    return () => void set.delete(handler as (payload: never) => void);
  }

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    this.#handlers.get(event)?.forEach((handler) => (handler as (p: TEvents[K]) => void)(payload));
  }
}
