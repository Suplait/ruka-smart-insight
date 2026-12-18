/**
 * Copy of the integrations map. Only systems the product already connects with (ruka_v3 sources, exports and
 * connectors) and that src/pages/Integraciones.tsx may name. What enters Ruka on the left (top on phones), the Ruka
 * core where the six agents work, what leaves it on the right (bottom on phones). Banks receive a payroll file that
 * the customer uploads and approves: Ruka never transfers money nor connects to a bank.
 *
 * Each system is an app tile in its brand colour; `hue` tints the fibre that carries it to Ruka. The one line of each
 * group and system (`note`, `says`) is read by assistive technology and crawlers, not printed on the map.
 */

/** What sits on a tile: a crop of the brand's artwork, a monogram, or an icon of the page. */
export type V3IntegrationMark =
  | {
      kind: "image";
      src: string;
      /** Intrinsic size of the file. */
      width: number;
      height: number;
      /** Visible part of the artwork, as fractions of the file: [left, top, right, bottom]. Default: all of it. */
      crop?: readonly [number, number, number, number];
      /** Largest side of the visible part, as a fraction of the tile. */
      fit: number;
      /** Draw the artwork in white (one-ink marks on a brand tile). Default: its own colours. */
      white?: boolean;
    }
  | { kind: "text"; text: string; /** Second part of the monogram, in the brand's second colour. */ accent?: string; accentColor?: string }
  | { kind: "icon"; icon: "bank" | "api" }
  /** Ruka's own glyph. */
  | { kind: "ruka" };

export type V3IntegrationTile = {
  /** Tile gradient, from the lit top-left to the bottom-right. */
  from: string;
  to: string;
  /** Colour the fibre starts with. */
  hue: string;
  mark: V3IntegrationMark;
};

export type V3IntegrationSystem = {
  /** Unique key: names the focus event. */
  id: string;
  name: string;
  /** Caption under the tile. Without it the group's label names the tile. */
  caption?: string;
  tile: V3IntegrationTile;
  /** One line of what travels through this connection (assistive technology). */
  says?: string;
  /** Internal route the system opens. */
  to?: string;
};

export type V3AgentId = "facturas" | "insumos" | "precios" | "recepcion" | "costos" | "pagos";

export type V3IntegrationGroup = {
  id: string;
  title: string;
  /** The one short line of the group (assistive technology). */
  note: string;
  systems: readonly V3IntegrationSystem[];
  /** The agents that work with what travels through this connection: they light up with it. */
  agents: readonly V3AgentId[];
};

const image = (src: string, width: number, height: number, fit: number, white = false, crop?: readonly [number, number, number, number]): V3IntegrationMark => ({
  kind: "image",
  src,
  width,
  height,
  fit,
  white,
  crop,
});

const toteat: V3IntegrationTile = {
  from: "#ff6a52",
  to: "#e8291c",
  hue: "#ff5a45",
  mark: image("/integrations/toteat.svg", 71, 18, 0.74, true),
};

export const v3Integrations = {
  id: "integraciones",
  title: "Se conecta con lo que ya usas.",
  lead: "Tus documentos entran solos desde el SII, tu facturador y tu punto de venta. Sale el trabajo listo para tu banco y tu contabilidad.",
  link: { label: "Ver integraciones", to: "/integraciones" },
  inputsLabel: "Entra solo",
  outputsLabel: "Sale listo",
  agentsLabel: "6 agentes",
  /** One quiet row under the map. */
  facts: ["Sin digitar", "No cambias de sistema"],
  agents: [
    { id: "facturas", label: "Facturas" },
    { id: "insumos", label: "Insumos" },
    { id: "precios", label: "Precios" },
    { id: "recepcion", label: "Recepción" },
    { id: "costos", label: "Costos" },
    { id: "pagos", label: "Pagos" },
  ] satisfies readonly { id: V3AgentId; label: string }[],
  inputs: [
    {
      id: "sii",
      title: "SII",
      note: "Facturas, boletas, notas, honorarios y sus XML.",
      agents: ["facturas", "pagos"],
      systems: [
        {
          id: "sii",
          name: "SII",
          tile: { from: "#ffffff", to: "#e6ecf6", hue: "#2f86d6", mark: image("/logosii.png", 904, 769, 0.6) },
          says: "Trae tus facturas de compra y venta, boletas, notas y honorarios, con su XML.",
        },
      ],
    },
    {
      id: "facturadores",
      title: "Facturadores",
      note: "Ingefactura, eBill, iDTECloud, DTEiGlobal y Facturacion.cl traen el detalle por línea. O emite tus facturas con Ruka.",
      agents: ["insumos", "precios", "recepcion"],
      systems: [
        {
          id: "ruka-facturador",
          name: "Ruka",
          caption: "Ruka",
          tile: { from: "#7088ff", to: "#3148c4", hue: "#7d92ff", mark: { kind: "ruka" } },
          says: "Ruka también es facturador de mercado del SII: puedes emitir tus facturas con Ruka.",
        },
        {
          id: "ingefactura",
          name: "Ingefactura",
          caption: "Ingefactura",
          tile: { from: "#2b64b3", to: "#163f7c", hue: "#3d7fd8", mark: { kind: "text", text: "I", accent: "f", accentColor: "#ffa04a" } },
        },
        {
          id: "ebill",
          name: "eBill",
          caption: "eBill",
          tile: { from: "#3ee0b0", to: "#0f9f7c", hue: "#2fd6a6", mark: image("/integrations/ebill.png", 128, 128, 0.56, true) },
        },
        {
          id: "idtecloud",
          name: "iDTECloud",
          caption: "iDTECloud",
          tile: { from: "#2cc6ff", to: "#0086d1", hue: "#22b8f5", mark: image("/integrations/idtecloud.png", 998, 264, 0.66, true, [0.075, 0.25, 0.405, 0.63]) },
        },
        {
          id: "dteiglobal",
          name: "DTEiGlobal",
          caption: "DTEiGlobal",
          tile: { from: "#5585c2", to: "#264c84", hue: "#5c8fd0", mark: image("/integrations/dteiglobal.png", 180, 180, 0.8) },
        },
        {
          id: "facturacion-cl",
          name: "Facturacion.cl",
          caption: "Facturacion.cl",
          tile: { from: "#ffffff", to: "#e7f2de", hue: "#86cc52", mark: image("/integrations/facturacion.png", 467, 93, 0.62, false, [0, 0, 0.175, 0.74]) },
        },
      ],
    },
    {
      id: "puntos-de-venta",
      title: "Puntos de venta",
      note: "Tus órdenes de venta. Lo conecta el equipo de Ruka.",
      agents: ["costos"],
      systems: [
        { id: "toteat-ventas", name: "Toteat", caption: "Toteat", tile: toteat },
        {
          id: "fudo",
          name: "Fudo",
          caption: "Fudo",
          tile: { from: "#ff8a3d", to: "#f0480f", hue: "#ff7a2e", mark: image("/integrations/fudo.svg", 185, 47, 0.7, true) },
        },
        {
          id: "justo",
          name: "Justo",
          caption: "Justo",
          tile: { from: "#2c2f38", to: "#111318", hue: "#c9cfdd", mark: image("/integrations/justo.svg", 86, 25, 0.5, true, [0, 0, 0.3, 1]) },
        },
      ],
    },
  ] satisfies readonly V3IntegrationGroup[],
  outputs: [
    {
      id: "bancos",
      title: "Bancos",
      note: "Arma la nómina en el formato de tu banco. Tú la subes y apruebas el pago en tu banco.",
      agents: ["pagos"],
      systems: [
        {
          id: "bancos",
          name: "Nómina de pago",
          caption: "8 bancos",
          tile: { from: "#3a4672", to: "#1b2244", hue: "#9fb0ea", mark: { kind: "icon", icon: "bank" } },
          says: "Arma la nómina en el formato de tu banco. Tú la subes y apruebas.",
        },
      ],
    },
    {
      id: "contabilidad",
      title: "Contabilidad",
      note: "Tus compras, listas para tu contabilidad.",
      agents: ["facturas"],
      systems: [
        {
          id: "kame",
          name: "Kame",
          caption: "Kame",
          tile: { from: "#ffad3b", to: "#ee7d0c", hue: "#ffa030", mark: image("/integrations/kame.png", 178, 42, 0.7, true, [0.535, 0.28, 0.99, 0.76]) },
          says: "Lleva tus compras a Kame por integración.",
        },
        {
          id: "laudus",
          name: "Laudus",
          caption: "Laudus",
          tile: { from: "#5a6bd8", to: "#2f3a9a", hue: "#8090f0", mark: { kind: "text", text: "L" } },
          says: "Exporta tus compras para Laudus.",
        },
        {
          id: "chipax",
          name: "Chipax",
          caption: "Chipax",
          tile: { from: "#3fe8bd", to: "#0daf86", hue: "#36e0b4", mark: image("/integrations/chipax.png", 309, 64, 0.56, true, [0, 0, 0.207, 1]) },
          says: "Exporta para conciliar en Chipax.",
        },
      ],
    },
    {
      id: "operacion",
      title: "Tu operación",
      note: "Envía tus compras a Toteat y Rokeat.",
      agents: ["insumos", "recepcion"],
      systems: [
        { id: "toteat-compras", name: "Toteat", caption: "Toteat", tile: toteat, says: "Envía tus compras a Toteat." },
        {
          id: "rokeat",
          name: "Rokeat",
          caption: "Rokeat",
          tile: { from: "#b061e8", to: "#6c2bb0", hue: "#b36cf0", mark: { kind: "text", text: "R" } },
          says: "Envía tus compras a Rokeat.",
        },
      ],
    },
    {
      id: "desarrolladores",
      title: "API",
      note: "Consulta tus datos y recibe avisos por webhook.",
      agents: [],
      systems: [
        {
          id: "api",
          name: "API y webhooks",
          tile: { from: "#1c2340", to: "#0b0f1f", hue: "#a9b8ff", mark: { kind: "icon", icon: "api" } },
          says: "Consulta tus datos y recibe avisos por webhook.",
          to: "/desarrolladores",
        },
      ],
    },
  ] satisfies readonly V3IntegrationGroup[],
} as const;
