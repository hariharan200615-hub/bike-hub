import { configureStore } from "@reduxjs/toolkit";
import bikes from "./bikesSlice.js";
import user from "./userSlice.js";
import ui from "./uiSlice.js";
import { save } from "../utils.js";

export const store = configureStore({ reducer: { bikes, user, ui } });

// Keep the same localStorage keys as the original app so existing data still loads.
let prev = {};
store.subscribe(() => {
  const { bikes, user } = store.getState();
  const next = { rr_added: bikes.added, rr_tokens: bikes.tokens, rr_saved: user.saved, rr_cart: user.cart, rr_recent: user.recent };
  for (const k in next) if (next[k] !== prev[k]) save(k, next[k]);
  prev = next;
});
