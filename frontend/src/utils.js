export const rupee = (n) => "Rs. " + Math.round(n).toLocaleString("en-IN");
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const share = async (bike) => {
  const text = bike.name + " - " + rupee(bike.price) + " at Bike Hub - FAH Motors";
  try {
    if (navigator.share) await navigator.share({ title: bike.name, text, url: location.href });
    else { await navigator.clipboard.writeText(text + " " + location.href); alert("Link copied to clipboard"); }
  } catch {}
};
