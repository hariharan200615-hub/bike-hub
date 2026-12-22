import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectBikeById } from "../store/bikesSlice.js";
import { setPage } from "../store/uiSlice.js";
import Pic from "../components/Pic.jsx";
import { api, localEmi } from "../api.js";
import { rupee, load, save } from "../utils.js";

export default function EmiPage() {
  const dispatch = useDispatch();
  const bike = useSelector((s) => selectBikeById(s.ui.emiId)(s));
  if (!bike) return null;
  return <EmiBody key={bike.id} bike={bike} onBack={() => dispatch(setPage("buy"))} />;
}

function EmiBody({ bike, onBack }) {
  const [down, setDown] = useState(Math.round((bike.price * 0.2) / 1000) * 1000);
  const [months, setMonths] = useState(24);
  const [rate, setRate] = useState(12);
  const [res, setRes] = useState(null);
  const [f, setF] = useState({ name: "", phone: "", income: "" });
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let off = false;
    api.emi({ price: bike.price, down_payment: down, months, rate })
      .then((r) => !off && setRes(r))
      .catch(() => !off && setRes(localEmi(bike.price, down, months, rate)));
    return () => { off = true; };
  }, [bike.price, down, months, rate]);
  const apply = async (e) => {
    e.preventDefault();
    if (!f.name || !f.phone) return alert("Please enter your name and phone number");
    try { await api.apply({ ...f, bike_id: bike.id, price: bike.price, down_payment: down, months, rate }); }
    catch (err) {
      if (!err.offline) return alert(err.message);
      save("rr_loans", [...load("rr_loans", []), { ...f, bike: bike.name, down, months, rate, at: Date.now() }]);
    }
    setSent(true);
  };
  return (
    <div className="emipage">
      <button className="btn" onClick={onBack}>&larr; Back to bikes</button>
      <h2>EMI Plan: {bike.name}</h2>
      <div className="emigrid">
        <div className="sell">
          <div className="imgwrap"><Pic bike={bike} /></div>
          <p className="price">{rupee(bike.price)}</p>
          <label>Down payment: {rupee(down)}
            <input type="range" min={Math.round(bike.price * 0.1)} max={Math.round(bike.price * 0.8)} step="1000" value={down} onChange={(e) => setDown(+e.target.value)} />
          </label>
          <label>Tenure
            <select value={months} onChange={(e) => setMonths(+e.target.value)}>
              {[6, 12, 18, 24, 36, 48, 60].map((m) => <option key={m} value={m}>{m} months</option>)}
            </select>
          </label>
          <label>Interest rate: {rate}% per year
            <input type="range" min="7" max="24" step="0.5" value={rate} onChange={(e) => setRate(+e.target.value)} />
          </label>
        </div>
        <div>
          {res && (
            <div className="stats">
              <div><span>Monthly EMI</span><b>{rupee(res.emi)}</b></div>
              <div><span>Loan amount</span><b>{rupee(res.loan)}</b></div>
              <div><span>Total interest</span><b>{rupee(res.total_interest)}</b></div>
              <div><span>Total payable</span><b>{rupee(res.total_payable + down)}</b></div>
            </div>
          )}
          <div className="sell">
            <h3>Apply for a loan</h3>
            {sent ? <p className="muted">Thank you {f.name}. A finance partner will call you on {f.phone}.</p> : (
              <form onSubmit={apply} className="applyform">
                <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                <input placeholder="Mobile number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
                <input type="number" placeholder="Monthly income (optional)" value={f.income} onChange={(e) => setF({ ...f, income: e.target.value })} />
                <button className="btn" type="submit">Apply</button>
              </form>
            )}
          </div>
        </div>
      </div>
      <div className="emigrid">
        <div className="sell">
          <h3>Documents needed</h3>
          <ul className="info">
            <li>Aadhaar card and PAN card</li>
            <li>Address proof (electricity bill or rent agreement)</li>
            <li>Last 3 months bank statement</li>
            <li>Income proof (salary slip or ITR)</li>
            <li>2 passport size photos</li>
          </ul>
          <h3>Good to know</h3>
          <ul className="info">
            <li>Used bike loans usually cover 70 to 90 percent of the price.</li>
            <li>Rates depend on your credit score, bike age and lender.</li>
            <li>Check for processing fees and pre-closure charges.</li>
            <li>These numbers are an estimate, not a loan offer.</li>
          </ul>
        </div>
        <div className="sell">
          <h3>Payment schedule (first 12 months)</h3>
          <div className="tablewrap schedule">
            <table className="cmptable">
              <thead><tr><th>Month</th><th>Principal</th><th>Interest</th><th>Balance</th></tr></thead>
              <tbody>
                {res && res.schedule.slice(0, 12).map((r) => (
                  <tr key={r.month}><td>{r.month}</td><td>{rupee(r.principal)}</td><td>{rupee(r.interest)}</td><td>{rupee(r.balance)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
