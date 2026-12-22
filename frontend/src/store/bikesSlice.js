import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api.js";
import { initialBikes } from "../data.js";
import { load } from "../utils.js";

// Server bikes come from the Flask API. When the API is offline we fall back to
// browser-only data (initialBikes + bikes added locally).
export const fetchBikes = createAsyncThunk("bikes/fetch", async () => api.bikes());

export const addBike = createAsyncThunk("bikes/add", async (bike, { dispatch, rejectWithValue }) => {
  try {
    const r = await api.addBike(bike);
    await dispatch(fetchBikes());
    return { id: r.id, token: r.owner_token };
  } catch (e) {
    if (e.offline) return { offline: true, bike };
    return rejectWithValue(e.message);
  }
});

export const removeBike = createAsyncThunk("bikes/remove", async (id, { dispatch, getState, rejectWithValue }) => {
  const { bikes } = getState();
  if (!bikes.server) return { id, offline: true };
  try {
    await api.delBike(id, bikes.tokens[id]);
    await dispatch(fetchBikes());
    return { id };
  } catch (e) {
    return rejectWithValue(e.message);
  }
});

const slice = createSlice({
  name: "bikes",
  initialState: { server: null, added: load("rr_added", []), tokens: load("rr_tokens", {}) },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchBikes.fulfilled, (s, a) => { s.server = a.payload; })
      .addCase(fetchBikes.rejected, (s) => { s.server = null; })
      .addCase(addBike.fulfilled, (s, a) => {
        if (a.payload.offline) s.added.unshift(a.payload.bike);
        else s.tokens[a.payload.id] = a.payload.token;
      })
      .addCase(removeBike.fulfilled, (s, a) => {
        if (a.payload.offline) s.added = s.added.filter((x) => x.id !== a.payload.id);
      });
  },
});

export default slice.reducer;

export const selectAllBikes = (s) => s.bikes.server ?? [...s.bikes.added, ...initialBikes];
export const selectMyBikes = (s) => (s.bikes.server ? s.bikes.server.filter((b) => s.bikes.tokens[b.id]) : s.bikes.added);
export const selectBikeById = (id) => (s) => selectAllBikes(s).find((b) => b.id === id) || null;
