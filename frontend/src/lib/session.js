import { createStore } from "./createStore.js";

// The signed-in account with its token, or null
export const session = createStore(null, "userInfo");
