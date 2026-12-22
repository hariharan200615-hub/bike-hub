import { useDispatch, useSelector } from "react-redux";
import { types, places } from "../data.js";
import { selectAllBikes } from "../store/bikesSlice.js";
import { setFilter, setPage } from "../store/uiSlice.js";
import { rupee, load, save } from "../utils.js";

// Hero text per page. The photo for each page is set in App.css (.hero-<page>).
const HEROES = {
  buy: {
    tag: "Bike Hub \u00b7 FAH Motors", title: ["BUY YOUR DREAM BIKE", "AT"], em: "BIKE HUB",
    text: "Welcome to Bike Hub - FAH Motors. Verified second hand bikes across Puducherry, Chennai and Tamil Nadu. Easy EMI up to 48 months, free test rides and honest prices.",
    points: ["Verified papers", "Easy EMI", "Free test ride"], btn: "BROWSE ALL BIKES",
  },
  sell: {
    tag: "Sell with Bike Hub", title: ["SELL YOUR BIKE", "FAST AND"], em: "HASSLE FREE",
    text: "List your bike in minutes and reach genuine buyers across Puducherry, Chennai and Tamil Nadu. Add photos, set your price and let buyers call or WhatsApp you directly.",
    points: ["Free listing", "Genuine buyers", "You set the price"], btn: "LIST MY BIKE",
  },
  value: {
    tag: "Bike Valuation", title: ["WHAT IS YOUR", "BIKE"], em: "WORTH?",
    text: "Get an instant price estimate based on similar bikes listed on Bike Hub. Tell us the brand, year, kilometres and condition, then list it when you are ready.",
    points: ["Instant estimate", "Real market data", "No obligation"], btn: "GET ESTIMATE",
  },
  cart: {
    tag: "Your Cart", title: ["YOUR NEXT RIDE", "IS ONE STEP"], em: "AWAY",
    text: "Review the bikes you picked and place your order. Each bike is unique, so the seller will contact you to confirm availability, papers and payment.",
    points: ["Verified sellers", "Free test ride", "EMI available"], btn: "VIEW YOUR CART",
  },
  emi: {
    tag: "Easy Finance", title: ["PLAN YOUR", "BIKE"], em: "EMI",
    text: "Adjust the down payment, tenure and interest rate to see your monthly EMI, then apply for a loan in one tap. Plans up to 48 months.",
    points: ["Up to 48 months", "Low down payment", "Quick approval call"], btn: "SEE EMI PLAN",
  },
};

const toResults = () => setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 50);

export default function Hero() {
  const dispatch = useDispatch();
  const all = useSelector(selectAllBikes);
  const { q, place, type, brand, maxPrice } = useSelector((s) => s.ui.filters);
  const brands = ["All", ...new Set(all.map((b) => b.brand))];
  const set = (key) => (value) => dispatch(setFilter({ key, value }));
  const [setQ, setPlace, setType, setBrand, setMaxPrice] = ["q", "place", "type", "brand", "maxPrice"].map(set);
  const onBuy = () => { dispatch(setPage("buy")); toResults(); };
  const onSearch = onBuy;
  const lab = (t, el) => <label className="sfield"><span>{t}</span>{el}</label>;
  const page = useSelector((s) => s.ui.page);
  const h = HEROES[page] || HEROES.buy;
  const act = () => {
    if (page === "buy") return onBuy();
    document.querySelector("main")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <>
      <section className={"hero herophoto hero-" + (HEROES[page] ? page : "buy")}>
        <div className="herocontent">
          <span className="herotag">{h.tag}</span>
          <h2>{h.title[0]}<br />{h.title[1]} <em>{h.em}</em></h2>
          <p>{h.text}</p>
          <ul className="heropoints">{h.points.map((t) => <li key={t}>&#10003; {t}</li>)}</ul>
          <button className="btn solid" onClick={act}>{h.btn}</button>
        </div>
      </section>
      {page === "buy" && (
      <form className="searchstrip" onSubmit={(e) => { e.preventDefault(); onSearch(); }}>
        {lab("Search", <input placeholder="Bike, brand or area" value={q} onChange={(e) => setQ(e.target.value)} />)}
        {lab("Brand", <select value={brand} onChange={(e) => setBrand(e.target.value)}>{brands.map((t) => <option key={t} value={t}>{t === "All" ? "All Brands" : t}</option>)}</select>)}
        {lab("Type", <select value={type} onChange={(e) => setType(e.target.value)}>{types.map((t) => <option key={t} value={t}>{t === "All" ? "All Types" : t}</option>)}</select>)}
        {lab("Place", <select value={place} onChange={(e) => setPlace(e.target.value)}><option value="All">All Places</option>{places.map((p) => <option key={p.name}>{p.name}</option>)}</select>)}
        {lab("Max price", <select value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)}>{[50000, 100000, 150000, 250000].map((v) => <option key={v} value={v}>Under {rupee(v)}</option>)}</select>)}
        <button className="btn solid" type="submit">SEARCH</button>
      </form>
      )}
    </>
  );
}
