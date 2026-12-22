import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import Details from "./components/Details.jsx";
import CompareModal from "./components/CompareModal.jsx";
import BuyPage from "./pages/BuyPage.jsx";
import SellPage from "./pages/SellPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import EmiPage from "./pages/EmiPage.jsx";
import ValuePage from "./pages/ValuePage.jsx";
import { fetchBikes, selectAllBikes } from "./store/bikesSlice.js";
import { toggleCart } from "./store/userSlice.js";
import { clearCmp, closeBike, goEmi, setShowCmp } from "./store/uiSlice.js";

const PAGES = { buy: BuyPage, sell: SellPage, cart: CartPage, emi: EmiPage, value: ValuePage };

export default function App() {
  const dispatch = useDispatch();
  const all = useSelector(selectAllBikes);
  const { page, cmp, showCmp, openId } = useSelector((s) => s.ui);
  const cart = useSelector((s) => s.user.cart);
  useEffect(() => { dispatch(fetchBikes()); }, [dispatch]);

  const Page = PAGES[page] || BuyPage;
  const open = all.find((b) => b.id === openId) || null;

  return (
    <>
      <Header />
      <Hero />
      <section className="trust">
        <div><b>Verified</b><span>Papers checked</span></div>
        <div><b>Easy EMI</b><span>Plans up to 48 months</span></div>
        <div><b>Test Ride</b><span>Book in one tap</span></div>
        <div><b>Rare Finds</b><span>Classic and collector bikes</span></div>
      </section>
      <main><Page /></main>
      <Footer />
      {cmp.length > 0 && (
        <div className="cmpbar">
          <span>{cmp.length} selected</span>
          <button className="btn" disabled={cmp.length < 2} onClick={() => dispatch(setShowCmp(true))}>Compare</button>
          <button className="btn" onClick={() => dispatch(clearCmp())}>Clear</button>
        </div>
      )}
      {showCmp && cmp.length > 1 && <CompareModal bikes={all.filter((b) => cmp.includes(b.id))} onClose={() => dispatch(setShowCmp(false))} />}
      <Details bike={open} inCart={open ? cart.includes(open.id) : false}
        onCart={(id) => dispatch(toggleCart(id))} onClose={() => dispatch(closeBike())}
        onEmi={(b) => { dispatch(goEmi(b.id)); window.scrollTo(0, 0); }} />
    </>
  );
}
