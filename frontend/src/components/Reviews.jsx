const reviews = [
  { n: "Karthik R.", c: "Puducherry", t: "Bought a Splendor here. Papers were clear and the test ride was arranged the same day." },
  { n: "Aarthi S.", c: "Chennai", t: "The EMI calculator helped me plan my Classic 350 purchase. Honest price, no surprises." },
  { n: "Mohammed I.", c: "Cuddalore", t: "Sold my old Pulsar within a week by listing it here. Smooth and simple." },
];

export default function Reviews() {
  return (
    <section className="strip">
      <h3>What our riders say</h3>
      <div className="reviewgrid">
        {reviews.map((r) => (
          <div key={r.n} className="review">
            <div className="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
            <p>&ldquo;{r.t}&rdquo;</p>
            <b>{r.n}</b> <span className="muted">&middot; {r.c}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
