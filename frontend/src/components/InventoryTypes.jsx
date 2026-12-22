import { types } from "../data.js";

export default function InventoryTypes({ all, onPick }) {
  return (
    <section className="strip invtypes">
      <span className="herotag">Inventory</span>
      <h3>INVENTORY TYPES</h3>
      <div className="invgrid">
        {types.slice(1).map((t) => {
          const list = all.filter((b) => b.type === t);
          const bike = list.find((b) => b.img) || list[0];
          return (
            <div key={t} className="invtile" onClick={() => onPick(t)}>
              {bike && bike.img ? <img src={bike.img} alt={t} loading="lazy" /> : <div className="invph" />}
              <div className="invlabel"><b>{t}</b><span>{list.length} bikes</span></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
