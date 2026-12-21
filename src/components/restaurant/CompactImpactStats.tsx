const stats = [
  { stat: "90%", text: "Menos tiempo en papeleo" },
  { stat: "100%", text: "Control de food cost" },
  { stat: "15%", text: "Ahorro en insumos" },
];

export default function CompactImpactStats() {
  return (
    <section className="mx-auto max-w-md">
      <h2 className="v3-h3">El impacto en tu restaurante</h2>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {stats.map((item) => (
          <div key={item.text} className="border-t border-v3-line-strong pt-5">
            <p className="v3-h3 !text-v3-accent">{item.stat}</p>
            <p className="mt-2 text-sm text-v3-soft">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
