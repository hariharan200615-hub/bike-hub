import { useDispatch } from "react-redux";
import { places } from "../data.js";
import { setFilter, setPage } from "../store/uiSlice.js";

export default function Footer() {
  const dispatch = useDispatch();
  const go = (p) => () => { dispatch(setPage(p)); window.scrollTo(0, 0); };
  const goPlace = (name) => { dispatch(setFilter({ key: "place", value: name })); go("buy")(); };
  return (
    <footer>
      <div className="foot">
        <div>
          <h4>Bike Hub</h4>
          <p>FAH Motors - premium second hand bikes. Trusted sellers, honest prices.</p>
        </div>
        <div>
          <h4>Popular Places</h4>
          {places.map((p) => (
            <a key={p.name} onClick={() => goPlace(p.name)}>{p.name} <small>{p.area}</small></a>
          ))}
        </div>
        <div>
          <h4>Quick Links</h4>
          <a onClick={() => dispatch(setPage("buy"))}>Buy a Bike</a>
          <a onClick={() => dispatch(setPage("sell"))}>Sell Your Bike</a>
          <a onClick={go("cart")}>My Cart</a>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Puducherry, India</p>
          <p>+91 98765 00000</p>
          <p>hello@bikehub.in</p>
        </div>
      </div>
      <p className="copy">&copy; 2026 Bike Hub - FAH Motors. All rights reserved.</p>
    </footer>
  );
}
