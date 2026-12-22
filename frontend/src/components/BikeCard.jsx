import Pic from "./Pic.jsx";
import { rupee, load, save } from "../utils.js";

export default function BikeCard({ bike, onOpen, saved, onSave, cmp, onCmp, inCart, onCart }) {
  return (
    <div className="card" onClick={() => onOpen(bike)}>
      <div className="imgwrap">
        <Pic bike={bike} />
        <span className="tag">{bike.type}</span>
        {bike.rare && <span className="rarebadge">RARE FIND</span>}
        <button className={saved ? "heart on" : "heart"} onClick={(e) => { e.stopPropagation(); onSave(bike.id); }}>{saved ? "\u2665" : "\u2661"}</button>
      </div>
      <h3>{bike.name}</h3>
      <p className="muted">{bike.year} · {bike.km.toLocaleString()} km · {bike.owner} owner</p>
      <p className="price">{rupee(bike.price)}</p>
      <p className="place">&#128205; {bike.spot}, {bike.city}</p>
      <label className="cmp" onClick={(e) => e.stopPropagation()}>
        <input type="checkbox" checked={cmp} onChange={() => onCmp(bike.id)} /> Compare
      </label>
      <button className={inCart ? "btn cartbtn in" : "btn cartbtn"} onClick={(e) => { e.stopPropagation(); onCart(bike.id); }}>
        {inCart ? "\u2713 In Cart" : "\u{1F6D2} Add to Cart"}
      </button>
    </div>
  );
}
