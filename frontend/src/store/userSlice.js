import { createSlice } from "@reduxjs/toolkit";
import { load } from "../utils.js";

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const slice = createSlice({
  name: "user",
  initialState: { saved: load("rr_saved", []), cart: load("rr_cart", []), recent: load("rr_recent", []) },
  reducers: {
    toggleSave: (s, a) => { s.saved = toggle(s.saved, a.payload); },
    toggleCart: (s, a) => { s.cart = toggle(s.cart, a.payload); },
    clearCart: (s) => { s.cart = []; },
    pushRecent: (s, a) => { s.recent = [a.payload, ...s.recent.filter((x) => x !== a.payload)].slice(0, 6); },
  },
});

export const { toggleSave, toggleCart, clearCart, pushRecent } = slice.actions;
export default slice.reducer;
