import { useState } from "react";
import { types, places } from "../data.js";

export default function SellForm({ onAdd }) {
  const empty = { name: "", brand: "", type: "Commuter", year: 2020, km: 0, price: 0, city: places[0].name, spot: "", color: "#c62828", img: "", owner: "1st", phone: "", desc: "" };
  const [f, setF] = useState(empty);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 700 / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = im.width * k; c.height = im.height * k;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        setF((old) => ({ ...old, img: c.toDataURL("image/jpeg", 0.75) }));
      };
      im.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  const submit = (e) => {
    e.preventDefault();
    if (!f.name || !f.price || !f.phone) return alert("Name, price and phone are required");
    onAdd({ ...f, id: Date.now(), year: +f.year, km: +f.km, price: +f.price });
    setF(empty);
  };
  return (
    <form className="sell" onSubmit={submit}>
      <h2>Sell Your Bike</h2>
      <input placeholder="Bike name" value={f.name} onChange={set("name")} />
      <input placeholder="Brand" value={f.brand} onChange={set("brand")} />
      <select value={f.type} onChange={set("type")}>
        {types.slice(1).map((t) => <option key={t}>{t}</option>)}
      </select>
      <input type="number" placeholder="Year" value={f.year} onChange={set("year")} />
      <input type="number" placeholder="Kilometres" value={f.km} onChange={set("km")} />
      <input type="number" placeholder="Price (Rs.)" value={f.price} onChange={set("price")} />
      <select value={f.city} onChange={set("city")}>
        {places.map((p) => <option key={p.name}>{p.name}</option>)}
      </select>
      <input placeholder="Area / Locality" value={f.spot} onChange={set("spot")} />
      <label className="muted">Bike photo <input type="file" accept="image/*" onChange={onFile} /></label>
      {f.img && <img className="preview" src={f.img} alt="preview" />}
      <label className="muted">Bike colour <input type="color" value={f.color} onChange={set("color")} /></label>
      <select value={f.owner} onChange={set("owner")}>
        <option>1st</option><option>2nd</option><option>3rd</option>
      </select>
      <input placeholder="Phone number" value={f.phone} onChange={set("phone")} />
      <textarea placeholder="Description" value={f.desc} onChange={set("desc")} />
      <button className="btn" type="submit">Post Listing</button>
    </form>
  );
}
