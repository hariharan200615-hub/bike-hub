import Pic from "./Pic.jsx";
import { rupee, load, save } from "../utils.js";

export default function CompareModal({ bikes, onClose }) {
  const rows = [["Price", (b) => rupee(b.price)], ["Brand", (b) => b.brand], ["Type", (b) => b.type], ["Year", (b) => b.year], ["Kilometres", (b) => b.km.toLocaleString()], ["Owner", (b) => b.owner], ["Location", (b) => b.spot + ", " + b.city]];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>×</button>
        <h2>Compare Bikes</h2>
        <div className="tablewrap">
          <table className="cmptable">
            <thead><tr><th></th>{bikes.map((b) => <th key={b.id}><Pic bike={b} />{b.name}</th>)}</tr></thead>
            <tbody>{rows.map(([label, fn]) => <tr key={label}><td>{label}</td>{bikes.map((b) => <td key={b.id}>{fn(b)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
