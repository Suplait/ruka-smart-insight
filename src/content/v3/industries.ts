/**
 * The example business of /v3, one per industry. The visitor picks the one that looks like theirs and the
 * hero invoice and the six task scenes redraw with it, so a shop never reads the page as a restaurant tool.
 * Every figure is a seed: hero.ts and tasks.ts compute totals, VAT and margins from these numbers.
 */
export type V3Industry = "retail" | "restaurantes" | "hoteles";

export const V3_INDUSTRY_ORDER: readonly V3Industry[] = ["retail", "restaurantes", "hoteles"];

/** The industry the server renders, and the one a visit without `?rubro=` opens on. */
export const V3_DEFAULT_INDUSTRY: V3Industry = "retail";

type LineSeed = {
  /** The product as the supplier writes it on the invoice. */
  name: string;
  /** The master product Ruka groups it under. */
  supply: string;
  qty: number;
  price: number;
};

/**
 * One component of a cost: a quantity in its base unit and the price of the last purchase. The one the hero
 * invoice made dearer carries its previous price and how the scene names it («la mantequilla»).
 */
type CostComponentSeed = {
  name: string;
  qty: number;
  unit: "kg" | "L" | "un";
  unitPrice: number;
  previousUnitPrice?: number;
  rise?: string;
};

/** One supplier's name for the master product, as it arrives on their invoice. */
type AliasSeed = { raw: string; vendor: string; folio: string; pack: string; unitsPerPack: number; price: number };

export type V3IndustrySeed = {
  key: V3Industry;
  /** Chip of the switch. */
  label: string;
  /** The industry page of the site that goes deeper. */
  href: string;
  /** «Para tu tienda», «Para tu restaurante»… */
  forYour: string;
  business: string;
  company: string;
  companyRut: string;
  initials: string;
  /** Subdomain the platform proposes: `<slug>.ruka.ai`. */
  slug: string;
  /** What the master product is called in this industry. */
  supplyWord: string;
  supplyWordPlural: string;
  hero: {
    issuer: string;
    issuerRut: string;
    folio: string;
    lines: readonly [LineSeed, LineSeed, LineSeed, LineSeed];
    /** Agreed unit price of line 0; it is billed 12 % above. */
    agreedPrice: number;
    /** Units of line 3 that arrived. */
    receivedUnits: number;
    payroll: readonly { supplier: string; folio: string; amount: number }[];
  };
  /** Other suppliers of the business, as they appear in its purchases and payables. */
  vendors: readonly [string, string, string];
  supplies: {
    master: string;
    unit: string;
    aliases: readonly [AliasSeed, AliasSeed, AliasSeed];
  };
  costs: {
    /** A recipe, a product or a service unit: what the business sells. */
    name: string;
    kind: string;
    /** What one unit sold is called: «cada porción te deja…». */
    per: string;
    /** The sum of `qty × unitPrice` of the components, each rounded to the peso. */
    cost: number;
    /** What goes into one unit, at the price of its last purchase. */
    components: readonly CostComponentSeed[];
    price: number;
    targetMargin: number;
    costShareLabel: string;
    basis: string;
    /** Cost axis of the chart, top to bottom. */
    axis: readonly [number, number, number];
  };
};

export const V3_INDUSTRIES: Record<V3Industry, V3IndustrySeed> = {
  retail: {
    key: "retail",
    label: "Retail",
    href: "/retail",
    forYour: "tu tienda",
    business: "Tiendas Las Lomas",
    company: "Comercial Las Lomas SpA",
    companyRut: "76482915-8",
    initials: "LL",
    slug: "tiendas-las-lomas",
    supplyWord: "Producto",
    supplyWordPlural: "Productos maestros",
    hero: {
      issuer: "Distribuidora Andina Ltda.",
      issuerRut: "77215340-6",
      folio: "48213",
      lines: [
        { name: "Detergente líquido 3 L", supply: "Detergente líquido 3 L", qty: 24, price: 4_990 },
        { name: "Papel higiénico doble hoja 4 un", supply: "Papel higiénico 4 un", qty: 30, price: 2_350 },
        { name: "Lavaloza concentrado 750 ml", supply: "Lavaloza 750 ml", qty: 48, price: 1_290 },
        { name: "Bolsa de basura 80x110 x10", supply: "Bolsa de basura 80x110", qty: 20, price: 1_650 },
      ],
      agreedPrice: 4_455,
      receivedUnits: 16,
      payroll: [
        { supplier: "Papeles del Sur S.A.", folio: "3304", amount: 531_930 },
        { supplier: "Plásticos Maipú SpA", folio: "90117", amount: 221_102 },
        { supplier: "Importadora Pacífico Ltda.", folio: "15820", amount: 181_475 },
      ],
    },
    vendors: ["Papeles del Sur S.A.", "Plásticos Maipú SpA", "Importadora Pacífico Ltda."],
    supplies: {
      master: "Detergente líquido 3 L",
      unit: "Bidón",
      aliases: [
        { raw: "DETERG LIQ 3LT BIDON", vendor: "Distribuidora Andina Ltda.", folio: "48213", pack: "Bidón 3 L", unitsPerPack: 1, price: 4_990 },
        { raw: "Detergente liquido x3L caja 6", vendor: "Importadora Pacífico Ltda.", folio: "7731", pack: "Caja de 6 bidones", unitsPerPack: 6, price: 27_600 },
        { raw: "Det. Líquido Ropa 3.000 cc x2", vendor: "Comercial Del Río SpA", folio: "2210", pack: "Pack de 2", unitsPerPack: 2, price: 9_380 },
      ],
    },
    costs: {
      name: "Detergente líquido 3 L",
      kind: "Producto",
      per: "bidón",
      cost: 5_140,
      components: [
        { name: "Detergente líquido 3 L", qty: 1, unit: "un", unitPrice: 4_990, previousUnitPrice: 4_455, rise: "del detergente" },
        { name: "Flete por bidón", qty: 1, unit: "un", unitPrice: 150 },
      ],
      price: 7_990,
      targetMargin: 20,
      costShareLabel: "Costo sobre venta",
      basis: "Calculado con tu último precio de compra · 17 puntos",
      axis: [5_400, 5_000, 4_600],
    },
  },
  restaurantes: {
    key: "restaurantes",
    label: "Restaurante",
    href: "/restaurantes",
    forYour: "tu restaurante",
    business: "Café Los Aromos",
    company: "Los Aromos SpA",
    companyRut: "76482915-8",
    initials: "LA",
    slug: "cafe-los-aromos",
    supplyWord: "Insumo",
    supplyWordPlural: "Insumos maestros",
    hero: {
      issuer: "Distribuidora Andina Ltda.",
      issuerRut: "77215340-6",
      folio: "48213",
      lines: [
        { name: "Harina panadera sin polvos 25 kg", supply: "Harina sin polvos", qty: 8, price: 18_900 },
        { name: "Azúcar granulada 25 kg", supply: "Azúcar granulada", qty: 4, price: 21_500 },
        { name: "Mantequilla sin sal 10 kg", supply: "Mantequilla sin sal", qty: 4, price: 28_900 },
        { name: "Aceite vegetal 5 L", supply: "Aceite vegetal", qty: 10, price: 9_550 },
      ],
      agreedPrice: 16_875,
      receivedUnits: 8,
      payroll: [
        { supplier: "Tostadores del Maule SpA", folio: "3304", amount: 531_930 },
        { supplier: "Lácteos del Sur S.A.", folio: "90117", amount: 221_102 },
        { supplier: "Verduras La Vega SpA", folio: "15820", amount: 181_475 },
      ],
    },
    vendors: ["Lácteos del Sur S.A.", "Verduras La Vega SpA", "Tostadores del Maule SpA"],
    supplies: {
      master: "Harina sin polvos",
      unit: "Kilogramo",
      aliases: [
        { raw: "Harina panadera sin polvos 25 kg", vendor: "Distribuidora Andina Ltda.", folio: "48213", pack: "Saco 25 kg", unitsPerPack: 25, price: 18_900 },
        { raw: "HNA S/POLVOS SACO 25K", vendor: "Molinera del Maipo SpA", folio: "7731", pack: "Saco 25 kg", unitsPerPack: 25, price: 18_500 },
        { raw: "Harina blanca s/p x 1 kg", vendor: "Almacén Mayorista Sur", folio: "2210", pack: "Bolsa 1 kg", unitsPerPack: 1, price: 890 },
      ],
    },
    costs: {
      name: "Kuchen de manzana",
      kind: "Receta",
      per: "porción",
      cost: 863,
      components: [
        { name: "Harina sin polvos", qty: 0.05, unit: "kg", unitPrice: 756 },
        { name: "Mantequilla sin sal", qty: 0.06, unit: "kg", unitPrice: 2_890, previousUnitPrice: 2_190, rise: "de la mantequilla" },
        { name: "Azúcar granulada", qty: 0.035, unit: "kg", unitPrice: 860 },
        { name: "Manzana", qty: 0.15, unit: "kg", unitPrice: 1_480 },
        { name: "Huevo", qty: 1, unit: "un", unitPrice: 190 },
        { name: "Crema", qty: 0.05, unit: "L", unitPrice: 4_200 },
      ],
      price: 4_900,
      targetMargin: 65,
      costShareLabel: "Food cost",
      basis: "Calculado con la receta actual · 17 puntos",
      axis: [950, 850, 750],
    },
  },
  hoteles: {
    key: "hoteles",
    label: "Hotel",
    href: "/hoteles",
    forYour: "tu hotel",
    business: "Hotel Bahía Azul",
    company: "Hotelera Bahía Azul SpA",
    companyRut: "76482915-8",
    initials: "BA",
    slug: "hotel-bahia-azul",
    supplyWord: "Insumo",
    supplyWordPlural: "Insumos maestros",
    hero: {
      issuer: "Distribuidora Andina Ltda.",
      issuerRut: "77215340-6",
      folio: "48213",
      lines: [
        { name: "Toalla de baño 70x140 blanca", supply: "Toalla de baño 70x140", qty: 24, price: 8_900 },
        { name: "Shampoo dispensador 5 L", supply: "Shampoo 5 L", qty: 6, price: 14_500 },
        { name: "Café en grano 1 kg", supply: "Café en grano", qty: 10, price: 16_900 },
        { name: "Papel higiénico hoja doble x48", supply: "Papel higiénico x48", qty: 10, price: 21_900 },
      ],
      agreedPrice: 7_946,
      receivedUnits: 8,
      payroll: [
        { supplier: "Lavandería Industrial Norte", folio: "3304", amount: 531_930 },
        { supplier: "Amenities Chile SpA", folio: "90117", amount: 221_102 },
        { supplier: "Frutas y Verduras del Valle", folio: "15820", amount: 181_475 },
      ],
    },
    vendors: ["Amenities Chile SpA", "Frutas y Verduras del Valle", "Lavandería Industrial Norte"],
    supplies: {
      master: "Café en grano",
      unit: "Kilogramo",
      aliases: [
        { raw: "Café en grano 1 kg", vendor: "Distribuidora Andina Ltda.", folio: "48213", pack: "Bolsa 1 kg", unitsPerPack: 1, price: 16_900 },
        { raw: "CAFE GRANO TOSTADO 250GR", vendor: "Tostadores del Maule SpA", folio: "7731", pack: "Bolsa 250 g", unitsPerPack: 0.25, price: 4_590 },
        { raw: "Cafe grano blend hotel x 5kg", vendor: "Importadora Pacífico Ltda.", folio: "2210", pack: "Bolsa 5 kg", unitsPerPack: 5, price: 79_900 },
      ],
    },
    costs: {
      name: "Desayuno por huésped",
      kind: "Servicio",
      per: "desayuno",
      cost: 3_480,
      components: [
        { name: "Café en grano", qty: 0.02, unit: "kg", unitPrice: 16_900, previousUnitPrice: 12_900, rise: "del café en grano" },
        { name: "Huevos", qty: 2, unit: "un", unitPrice: 240 },
        { name: "Pan amasado", qty: 2, unit: "un", unitPrice: 210 },
        { name: "Jamón y queso", qty: 0.08, unit: "kg", unitPrice: 12_900 },
        { name: "Fruta de estación", qty: 0.3, unit: "kg", unitPrice: 1_900 },
        { name: "Jugo natural", qty: 0.25, unit: "L", unitPrice: 2_560 },
      ],
      price: 12_000,
      targetMargin: 60,
      costShareLabel: "Costo sobre venta",
      basis: "Calculado con la receta actual · 17 puntos",
      axis: [3_700, 3_400, 3_100],
    },
  },
};

export const isV3Industry = (value: string | null | undefined): value is V3Industry =>
  value === "retail" || value === "restaurantes" || value === "hoteles";
