import { rupee, load, save } from "../utils.js";

export default function MyListings({ items, onRemove }) {
  return (
    <section className="sell mylist">
      <h2>Your Listings</h2>
      {items.map((b) => (
        <div key={b.id} className="myrow">
          <span>{b.name} - {rupee(b.price)}</span>
          <button className="btn" onClick={() => onRemove(b.id)}>Delete</button>
        </div>
      ))}
    </section>
  );
}
