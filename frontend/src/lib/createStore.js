import { useSyncExternalStore } from "react";

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback; // unreadable or blocked storage: start fresh
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: it still works until the tab closes
  }
};

// A small value that components can watch, kept in localStorage when it has a key
export const createStore = (initial, key) => {
  let value = key ? read(key, initial) : initial;
  const listeners = new Set();

  const get = () => value;
  const set = (next) => {
    value = typeof next === "function" ? next(value) : next;
    if (key) write(key, value);
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const use = () => useSyncExternalStore(subscribe, get);

  return { get, set, use };
};
