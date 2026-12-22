import Pic from "./Pic.jsx";
import { rupee, load, save } from "../utils.js";

export default function BikeStrip({ title, bikes, onOpen }) {
  if (!bikes.length) return null;
  return (
    <section className="strip">
      <h3>{title}</h3>
      <div className="striprow">
        {bikes.map((b) => (
          <div key={b.id} className="stripcard" onClick={() => onOpen(b)}>
            <Pic bike={b} />
            <b>{b.name}</b>
            <span className="price">{rupee(b.price)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
