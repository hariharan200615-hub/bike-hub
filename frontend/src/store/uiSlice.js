import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "ui",
  initialState: {
    page: "buy",            // buy | sell | value | cart | emi
    filters: { q: "", type: "All", place: "All", brand: "All", maxPrice: 250000, sort: "new", showSaved: false },
    cmp: [],                // ids selected for comparison (max 3)
    showCmp: false,
    openId: null,           // bike shown in the details modal
    emiId: null,            // bike shown on the EMI page
  },
  reducers: {
    setPage: (s, a) => { s.page = a.payload; },
    setFilter: (s, a) => { s.filters[a.payload.key] = a.payload.value; },
    toggleShowSaved: (s) => { s.filters.showSaved = !s.filters.showSaved; },
    toggleCmp: (s, a) => {
      const id = a.payload;
      if (s.cmp.includes(id)) s.cmp = s.cmp.filter((x) => x !== id);
      else if (s.cmp.length < 3) s.cmp.push(id);
    },
    clearCmp: (s) => { s.cmp = []; },
    setShowCmp: (s, a) => { s.showCmp = a.payload; },
    openBike: (s, a) => { s.openId = a.payload; },
    closeBike: (s) => { s.openId = null; },
    goEmi: (s, a) => { s.emiId = a.payload; s.openId = null; s.page = "emi"; },
  },
});

export const { setPage, setFilter, toggleShowSaved, toggleCmp, clearCmp, setShowCmp, openBike, closeBike, goEmi } = slice.actions;
export default slice.reducer;
