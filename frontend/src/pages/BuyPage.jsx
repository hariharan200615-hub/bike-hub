import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { types, places } from "../data.js";
import { rupee } from "../utils.js";
import InventoryTypes from "../components/InventoryTypes.jsx";
import BikeStrip from "../components/BikeStrip.jsx";
import BikeCard from "../components/BikeCard.jsx";
import Reviews from "../components/Reviews.jsx";
import { selectAllBikes } from "../store/bikesSlice.js";
import { toggleCart, toggleSave, pushRecent } from "../store/userSlice.js";
import { setFilter, toggleShowSaved, toggleCmp, openBike } from "../store/uiSlice.js";

export default function BuyPage() {
  const dispatch = useDispatch();
  const all = useSelector(selectAllBikes);
  const { saved, cart, recent } = useSelector((s) => s.user);
  const f = useSelector((s) => s.ui.filters);
  const cmp = useSelector((s) => s.ui.cmp);
  const brands = ["All", ...new Set(all.map((b) => b.brand))];
  const set = (key) => (e) => dispatch(setFilter({ key, value: e.target.value }));

  const list = useMemo(() => {
    let r = all.filter((b) =>
      (!f.showSaved || saved.includes(b.id)) &&
      (f.brand === "All" || b.brand === f.brand) &&
      (f.type === "All" || b.type === f.type) &&
      (f.place === "All" || b.city === f.place) &&
      b.price <= f.maxPrice &&
      (b.name + b.brand + b.city + b.spot).toLowerCase().includes(f.q.toLowerCase()));
    if (f.sort === "low") r = [...r].sort((a, b) => a.price - b.price);
    if (f.sort === "high") r = [...r].sort((a, b) => b.price - a.price);
    if (f.sort === "new") r = [...r].sort((a, b) => b.year - a.year);
    return r;
  }, [all, saved, f]);

  const open = (b) => { dispatch(openBike(b.id)); dispatch(pushRecent(b.id)); };
  const onCmp = (id) => {
    if (!cmp.includes(id) && cmp.length >= 3) return alert("You can compare up to 3 bikes");
    dispatch(toggleCmp(id));
  };

  return (
    <>
      <InventoryTypes all={all} onPick={(t) => { dispatch(setFilter({ key: "type", value: t })); document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }); }} />
      <BikeStrip title="Rare finds" bikes={all.filter((b) => b.rare).slice(0, 6)} onOpen={open} />
      <BikeStrip title="Recently viewed" bikes={recent.map((id) => all.find((b) => b.id === id)).filter(Boolean)} onOpen={open} />
      <section className="places" id="results">
        {["All", ...places.map((p) => p.name)].map((n) => (
          <button key={n} className={f.place === n ? "chip on" : "chip"} onClick={() => dispatch(setFilter({ key: "place", value: n }))}>
            {n === "All" ? "All Places" : "\u{1F4CD} " + n}
          </button>
        ))}
        <button className={f.showSaved ? "chip on" : "chip"} onClick={() => dispatch(toggleShowSaved())}>{"\u2665"} Saved ({saved.length})</button>
      </section>
      <section className="filters">
        <input placeholder="Search name, brand or area" value={f.q} onChange={set("q")} />
        <select value={f.type} onChange={set("type")}>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <label>Max: {rupee(f.maxPrice)}{" "}
          <input type="range" min="20000" max="250000" step="5000" value={f.maxPrice} onChange={(e) => dispatch(setFilter({ key: "maxPrice", value: +e.target.value }))} />
        </label>
        <select value={f.brand} onChange={set("brand")}>
          {brands.map((t) => <option key={t} value={t}>{t === "All" ? "All Brands" : t}</option>)}
        </select>
        <select value={f.sort} onChange={set("sort")}>
          <option value="new">Newest</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </section>
      <p className="muted">{list.length} bikes found</p>
      <section className="grid">
        {list.map((b) => (
          <BikeCard key={b.id} bike={b} onOpen={open}
            saved={saved.includes(b.id)} onSave={(id) => dispatch(toggleSave(id))}
            cmp={cmp.includes(b.id)} onCmp={onCmp}
            inCart={cart.includes(b.id)} onCart={(id) => dispatch(toggleCart(id))} />
        ))}
      </section>
      <Reviews />
    </>
  );
}
