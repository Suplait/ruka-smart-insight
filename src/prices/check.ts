/** «¿Te están cobrando caro?»: pure arithmetic, so it can be tested without a page. */
export const IVA = 1.19;

export type CheckOption = { name: string; unit: string; the: string; price: number; size: number; kind: "kilo" | "unidad" | "atado" | "mata" | "paquete" };
export type Shelf = { option: number; feria: number | null; supermercado: number | null; week: string } | null;

/** «$16.359», «16359», «1.200,50» or «1200.5» as a number; null when there is nothing to read. */
export function readAmount(text: string): number | null {
  let clean = text.replace(/[^\d.,]/g, "");
  if (!clean) return null;
  if (clean.includes(",")) clean = clean.replace(/\./g, "").replace(",", ".");
  else if (!/^\d+\.\d{1,2}$/.test(clean)) clean = clean.replace(/\./g, "");
  const value = Number(clean);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export type Reading = {
  /** Both in pesos per kilo (or piece), with IVA. */
  mine: number;
  wholesale: number;
  ratio: number;
  reading: "sobre" | "parecido" | "bajo";
  /** So far from the market that the unit is probably another one. */
  doubtful: boolean;
};

export function comparePrice({ price, per, net, option }: { price: number; per: "format" | "one"; net: boolean; option: CheckOption }): Reading {
  const mine = (price / (per === "format" ? option.size : 1)) * (net ? IVA : 1);
  const wholesale = option.price / option.size;
  const ratio = mine / wholesale - 1;
  return { mine, wholesale, ratio, reading: ratio > 0.05 ? "sobre" : ratio < -0.05 ? "bajo" : "parecido", doubtful: ratio > 4 || ratio < -0.7 };
}
