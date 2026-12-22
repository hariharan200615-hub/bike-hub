import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAllBikes } from "../store/bikesSlice.js";
import { setPage } from "../store/uiSlice.js";
import { rupee, load, save } from "../utils.js";

export default function ValuePage() {
  const dispatch = useDispatch();
  const all = useSelector(selectAllBikes);
  const onSell = () => { dispatch(setPage("sell")); window.scrollTo(0, 0); };
  const [f, setF] = useState({ brand: "", year: 2020, km: 20000, owner: "1st", cond: "good" });
  const [res, setRes] = useState(null);
  const brands = [...new Set(all.map((b) => b.brand))];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const calc = (e) => {
    e.preventDefault();
    if (!f.brand) return alert("Please choose a brand");
    const same = all.filter((b) => b.brand === f.brand);
    const pool = same.length ? same : all;
    const avg = pool.reduce((t, b) => t + b.price, 0) / pool.length;
    const avgYear = pool.reduce((t, b) => t + b.year, 0) / pool.length;
    const avgKm = pool.reduce((t, b) => t + b.km, 0) / pool.length;
    let v = avg * (1 + 0.06 * (+f.year - avgYear));
    v *= 1 - 0.02 * ((+f.km - avgKm) / 10000);
    v *= { "1st": 1, "2nd": 0.93, "3rd": 0.86 }[f.owner];
    v *= { excellent: 1.06, good: 1, fair: 0.9 }[f.cond];
    v = Math.max(8000, v);
    setRes({ low: v * 0.92, high: v * 1.08, n: same.length });
  };
  return (
    <div className="cartpage">
      <h2>What is my bike worth?</h2>
      <form className="sell" onSubmit={calc}>
        <select value={f.brand} onChange={set("brand")}>
          <option value="">Choose brand</option>
          {brands.map((b) => <option key={b}>{b}</option>)}
        </select>
        <input type="number" placeholder="Year" min="2000" max={new Date().getFullYear()} value={f.year} onChange={set("year")} />
        <input type="number" placeholder="Kilometres driven" value={f.km} onChange={set("km")} />
        <select value={f.owner} onChange={set("owner")}><option>1st</option><option>2nd</option><option>3rd</option></select>
        <select value={f.cond} onChange={set("cond")}>
          <option value="excellent">Excellent condition</option><option value="good">Good condition</option><option value="fair">Fair condition</option>
        </select>
        <button className="btn" type="submit">Get Estimate</button>
        {res && (
          <div className="emi">
            <h4>Estimated value</h4>
            <p className="price">{rupee(res.low)} &ndash; {rupee(res.high)}</p>
            <p className="muted">Based on {res.n ? res.n + " similar listing(s) on Bike Hub" : "overall Bike Hub listings"}. Final price depends on inspection.</p>
            <button type="button" className="btn" onClick={onSell}>List my bike &rarr;</button>
          </div>
        )}
      </form>
    </div>
  );
}
