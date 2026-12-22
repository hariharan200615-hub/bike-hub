import Pic from "./Pic.jsx";
import Emi from "./Emi.jsx";
import TestRide from "./TestRide.jsx";
import { rupee, load, save } from "../utils.js";
import { share } from "../utils.js";

export default function Details({ bike, onClose, onEmi, inCart, onCart }) {
  if (!bike) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>×</button>
        <div className="imgwrap"><Pic bike={bike} /></div>
        <h2>{bike.name}</h2>
        <p className="price">{rupee(bike.price)}</p>
        <ul>
          <li>Brand: {bike.brand}</li>
          <li>Type: {bike.type}</li>
          <li>Year: {bike.year}</li>
          <li>Kilometres: {bike.km.toLocaleString()}</li>
          <li>Owner: {bike.owner}</li>
          <li>Location: {bike.spot}, {bike.city}</li>
        </ul>
        <p>{bike.desc}</p>
        <Emi price={bike.price} />
        <div className="actions">
          <button className={inCart ? "btn cartbtn in" : "btn cartbtn"} onClick={() => onCart(bike.id)}>{inCart ? "\u2713 In Cart" : "\u{1F6D2} Add to Cart"}</button>
          <button className="btn" onClick={() => onEmi(bike)}>Full EMI details &rarr;</button>
        </div>
        <TestRide bike={bike} />
        <div className="actions">
          <a className="btn" href={"tel:" + bike.phone}>Call Seller</a>
          <a className="btn wa" target="_blank" rel="noreferrer" href={"https://wa.me/91" + bike.phone + "?text=" + encodeURIComponent("Hi, I am interested in your " + bike.name + " (" + rupee(bike.price) + ") on Bike Hub")}>WhatsApp</a>
          <button className="btn" onClick={() => share(bike)}>Share</button>
        </div>
      </div>
    </div>
  );
}
