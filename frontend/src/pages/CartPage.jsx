import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAllBikes } from "../store/bikesSlice.js";
import { toggleCart, clearCart } from "../store/userSlice.js";
import { setPage, openBike } from "../store/uiSlice.js";
import Pic from "../components/Pic.jsx";
import { rupee, load, save } from "../utils.js";

export default function CartPage() {
  const dispatch = useDispatch();
  const cartIds = useSelector((s) => s.user.cart);
  const items = useSelector(selectAllBikes).filter((b) => cartIds.includes(b.id));
  const onRemove = (id) => dispatch(toggleCart(id));
  const onClear = () => dispatch(clearCart());
  const onBrowse = () => { dispatch(setPage("buy")); window.scrollTo(0, 0); };
  const onOpen = (b) => dispatch(openBike(b.id));
  const [f, setF] = useState({ name: "", phone: "", address: "" });
  const [order, setOrder] = useState(null);
  const total = items.reduce((t, b) => t + b.price, 0);
  const place = (e) => {
    e.preventDefault();
    if (!f.name || !f.phone || !f.address) return alert("Please fill name, phone and address");
    const o = { ...f, bikes: items.map((b) => b.name), total, at: Date.now() };
    save("rr_orders", [...load("rr_orders", []), o]);
    setOrder(o);
    onClear();
  };
  if (order) {
    return (
      <div className="cartpage">
        <div className="sell">
          <h2>Order placed &#10003;</h2>
          <p className="muted">Thank you {order.name}. The seller(s) will call you on {order.phone} to confirm the following:</p>
          <ul className="info">{order.bikes.map((n) => <li key={n}>{n}</li>)}</ul>
          <p className="price">Total: {rupee(order.total)}</p>
          <button className="btn" onClick={onBrowse}>Continue browsing</button>
        </div>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <div className="cartpage">
        <div className="sell cartempty">
          <h2>Your cart is empty</h2>
          <p className="muted">Add a bike to your cart and it will show up here.</p>
          <button className="btn" onClick={onBrowse}>Browse bikes</button>
        </div>
      </div>
    );
  }
  return (
    <div className="cartpage">
      <button className="btn" onClick={onBrowse}>&larr; Continue shopping</button>
      <h2>Your Cart ({items.length})</h2>
      <div className="emigrid">
        <div className="sell cartlist">
          {items.map((b) => (
            <div key={b.id} className="cartrow">
              <div className="cartthumb" onClick={() => onOpen(b)}><Pic bike={b} /></div>
              <div className="cartinfo">
                <h3>{b.name}</h3>
                <p className="muted">{b.year} · {b.km.toLocaleString()} km · {b.owner} owner</p>
                <p className="place">&#128205; {b.spot}, {b.city}</p>
                <p className="price">{rupee(b.price)}</p>
              </div>
              <button className="btn" onClick={() => onRemove(b.id)}>Remove</button>
            </div>
          ))}
          <button className="linkbtn" onClick={onClear}>Clear cart</button>
        </div>
        <div>
          <div className="stats">
            <div><span>Bikes</span><b>{items.length}</b></div>
            <div><span>Total</span><b>{rupee(total)}</b></div>
          </div>
          <form className="sell" onSubmit={place}>
            <h3>Checkout</h3>
            <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input placeholder="Mobile number" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            <textarea placeholder="Address" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
            <button className="btn" type="submit">Place Order</button>
            <p className="muted">Each bike is unique, so the seller will contact you to confirm availability and payment.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
