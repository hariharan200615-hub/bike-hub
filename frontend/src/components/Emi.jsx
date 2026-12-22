import { useState } from "react";
import { rupee, load, save } from "../utils.js";

export default function Emi({ price }) {
  const [months, setMonths] = useState(24);
  const [rate, setRate] = useState(12);
  const down = price * 0.2, loan = price - down, r = rate / 1200;
  const emi = r ? (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1) : loan / months;
  return (
    <div className="emi">
      <h4>EMI Calculator</h4>
      <p className="muted">Down payment (20%): {rupee(down)}</p>
      <div className="emirow">
        <select value={months} onChange={(e) => setMonths(+e.target.value)}>
          {[12, 24, 36, 48].map((m) => <option key={m} value={m}>{m} months</option>)}
        </select>
        <label className="muted">Rate % <input type="number" value={rate} min="0" max="30" onChange={(e) => setRate(+e.target.value)} /></label>
      </div>
      <p className="price">{rupee(emi)} / month</p>
    </div>
  );
}
