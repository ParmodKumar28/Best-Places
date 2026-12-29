import { createStore } from "./createStore.js";

const SHOWN_FOR = 4000;
let nextId = 0;

export const toasts = createStore([]);

export const toast = (text, tone = "ok") => {
  const id = ++nextId;
  toasts.set((list) => [...list.slice(-2), { id, text, tone }]);
  setTimeout(() => toasts.set((list) => list.filter((item) => item.id !== id)), SHOWN_FOR);
};
