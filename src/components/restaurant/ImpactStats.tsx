const stats = [
  { stat: "90%", text: "Menos tiempo en papeleo" },
  { stat: "100%", text: "Control de food cost" },
  { stat: "15%", text: "Ahorro en insumos" },
];

export default function ImpactStats() {
  return (
    <section>
      <h2 className="v3-h2">El impacto en tu restaurante</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {stats.map((item) => (
          <div key={item.text} className="border-t border-v3-line-strong pt-5">
            <p className="v3-figure">{item.stat}</p>
            <p className="mt-2 text-sm text-v3-soft">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
