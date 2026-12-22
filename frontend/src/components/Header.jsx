import { useDispatch, useSelector } from "react-redux";
import { setPage } from "../store/uiSlice.js";

export default function Header() {
  const dispatch = useDispatch();
  const page = useSelector((s) => s.ui.page);
  const cartCount = useSelector((s) => s.user.cart.length);
  const go = (p) => () => { dispatch(setPage(p)); window.scrollTo(0, 0); };
  return (
    <header>
      <h1 className="brand" onClick={go("buy")}><img src="/logo.jpg" alt="Bike Hub - FAH Motors" /></h1>
      <nav>
        <button onClick={() => dispatch(setPage("buy"))} className={page === "buy" ? "on" : ""}>Buy</button>
        <button onClick={() => dispatch(setPage("sell"))} className={page === "sell" ? "on" : ""}>Sell</button>
        <button onClick={go("value")} className={page === "value" ? "on" : ""}>Valuation</button>
        <button onClick={go("cart")} className={page === "cart" ? "on cartnav" : "cartnav"}>
          &#128722; Cart{cartCount > 0 && <span className="badge">{cartCount}</span>}
        </button>
      </nav>
    </header>
  );
}
