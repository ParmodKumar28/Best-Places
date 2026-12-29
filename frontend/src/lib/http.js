import { session } from "./session.js";

const buildRequest = (method, body) => {
  const headers = {};
  const token = session.get()?.token;
  if (token) headers["auth-token"] = token;
  if (!body || body instanceof FormData) return { method, headers, body };
  headers["Content-Type"] = "application/json";
  return { method, headers, body: JSON.stringify(body) };
};

const send = async (method, path, body) => {
  let response;
  try {
    response = await fetch(`/api${path}`, buildRequest(method, body));
  } catch {
    throw new Error("We could not reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401) session.set(null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "The server is not answering. Please try again.");
  }
  return data;
};

export const http = {
  get: (path) => send("GET", path),
  post: (path, body) => send("POST", path, body),
  put: (path, body) => send("PUT", path, body),
  delete: (path) => send("DELETE", path),
};
