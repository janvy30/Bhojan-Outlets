export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: number;
  text: string;
  title?: string;
  type: ToastType;
  duration?: number;
}

type ToastListener = (toast: ToastMessage) => void;

const listeners: ToastListener[] = [];
let nextId = 1;

export function onToast(listener: ToastListener): () => void {
  listeners.push(listener);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx >= 0) listeners.splice(idx, 1);
  };
}

export function emitToast(text: string, type: ToastType = 'success', duration = 2500, title?: string): void {
  const toast: ToastMessage = { id: nextId++, text, title, type, duration };
  listeners.forEach((fn) => fn(toast));
}
