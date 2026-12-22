// Talks to the Python (Flask) backend. If the backend is not running, calls throw an
// error with offline = true and the site falls back to browser-only data.
const BASE = import.meta.env.VITE_API_URL || "";
const j = async (url, opts) => {
  let r;
  try { r = await fetch(BASE + url, opts); } catch { throw Object.assign(new Error("Server offline"), { offline: true }); }
  if (!(r.headers.get("content-type") || "").includes("json")) throw Object.assign(new Error("Server offline"), { offline: true });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Request failed");
  return d;
};
const post = (data) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });

export const api = {
  bikes: () => j("/api/bikes"),
  addBike: (b) => j("/api/bikes", post(b)),
  delBike: (id, token) => j("/api/bikes/" + id, { method: "DELETE", headers: { "X-Owner-Token": token || "" } }),
  emi: (d) => j("/api/emi", post(d)),
  ride: (d) => j("/api/rides", post(d)),
  apply: (d) => j("/api/loan-applications", post(d)),
};

// Same maths as the backend, used only when the backend is offline.
export function localEmi(price, down, months, rate) {
  const loan = price - down, r = rate / 1200;
  const emi = r ? (loan * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1) : loan / months;
  let bal = loan;
  const schedule = [];
  for (let m = 1; m <= months; m++) {
    const interest = bal * r, principal = emi - interest;
    bal = Math.max(0, bal - principal);
    schedule.push({ month: m, interest: Math.round(interest), principal: Math.round(principal), balance: Math.round(bal) });
  }
  return { price, down_payment: down, loan, months, rate, emi: Math.round(emi), total_payable: Math.round(emi * months), total_interest: Math.round(emi * months - loan), schedule };
}
