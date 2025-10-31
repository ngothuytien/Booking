type Listeners<T> = {
  [P in keyof T]?: Set<
    (...params: T[P] extends [...any[]] ? T[P] : any[]) => void
  >;
};

type Listener<E> = (...param: E extends [...any[]] ? E : any[]) => void;

class EventListenersManager<ListEvents extends { [key: string]: any[] }> {
  private listeners: Listeners<ListEvents>;

  constructor() {
    this.listeners = {} as Listeners<ListEvents>;
  }

  trigger<K extends keyof ListEvents>(event: K, ...params: ListEvents[K]) {
    this.listeners[event]?.forEach((listener) => listener(...params));
  }

  on<K extends keyof ListEvents>(event: K, listener: Listener<ListEvents[K]>) {
    if (this.listeners[event]) {
      this.listeners[event]?.add(listener);
    } else {
      this.listeners[event] = new Set([listener]);
    }

    return () => {
      this.off(event, listener);
    };
  }

  off<K extends keyof ListEvents>(event: K, listener: Listener<ListEvents[K]>) {
    if (this.listeners[event]) {
      this.listeners[event]?.delete(listener);
    } else {
      throw new Error(`${this} is doesn't have event "${String(event)}"`);
    }
  }
}

export default EventListenersManager;
