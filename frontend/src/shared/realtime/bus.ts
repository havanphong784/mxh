export interface RealtimeMessage {
  event: string;
  data: unknown;
}

type RealtimeListener = (message: RealtimeMessage) => void;

const listeners = new Set<RealtimeListener>();

export function emitRealtime(event: string, data: unknown): void {
  const message: RealtimeMessage = { event, data };
  for (const listener of listeners) listener(message);
}

export function subscribeRealtime(listener: RealtimeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
