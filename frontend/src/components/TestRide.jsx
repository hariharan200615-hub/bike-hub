import { useState } from "react";
import { api } from "../api.js";
import { rupee, load, save } from "../utils.js";

export default function TestRide({ bike }) {
  const [f, setF] = useState({ name: "", phone: "", date: "" });
  const [done, setDone] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!f.name || !f.phone || !f.date) return alert("Please fill name, phone and date");
    try { await api.ride({ ...f, bike_id: bike.id }); }
    catch (err) {
      if (!err.offline) return alert(err.message);
      save("rr_rides", [...load("rr_rides", []), { ...f, bike: bike.name, at: Date.now() }]);
    }
    setDone(true);
  };
  if (done) return <div className="emi"><h4>Test ride requested</h4><p className="muted">Thank you {f.name}. The seller will call you to confirm {f.date}.</p></div>;
  return (
    <form className="emi" onSubmit={submit}>
      <h4>Book a Test Ride</h4>
      <div className="emirow">
        <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input placeholder="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      </div>
      <div className="emirow">
        <input type="date" min={new Date().toISOString().slice(0, 10)} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <button className="btn" type="submit">Book</button>
      </div>
    </form>
  );
}
