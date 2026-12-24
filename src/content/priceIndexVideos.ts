/** Los videos de la edición de diciembre de 2026. El texto junta lo que dice la voz con las cifras en pantalla; la prueba las contrasta con el índice. */
export const priceIndexMedia = "/indice-precios/2026-12";
export const priceIndexVideosPath = `${priceIndexMedia}/videos`;
export const priceIndexVideosDate = "2026-12-24";

export const priceIndexVideos = [
  {
    slug: "saco",
    title: "Un saco hoy, dos y medio hace un año",
    seconds: 19,
    transcript:
      "Este saco de papas cuesta $16.579. Con esa plata, hace un año comprabas uno, dos… y medio. Las mismas papas. ¿Y a ti, qué te subió? En Ruka lo ves comparando tus facturas. ¿A cuánto te venden el saco?",
  },
  {
    slug: "cuenta",
    title: "La cuenta de las papas fritas",
    seconds: 19,
    transcript:
      "En un año, el saco de papas subió $10.000: de $6.283 a $16.579. Si compras uno al día, de lunes a sábado, al mes, sólo en papas, son más de $260.000. ¿Y todo lo demás que compras? En Ruka ves qué te subió, según tus facturas. ¿Cuántos sacos compras al mes?",
  },
  {
    slug: "cliente",
    title: "El tomate que ve tu cliente y el que pagas tú",
    seconds: 19,
    transcript:
      "¿Cuánto subió el tomate en un año? A tu cliente, en el supermercado, 6%. A ti, en el mayorista, 54%. «¿Y por qué subió la carta?». En Ruka ves cuánto te subió a ti. Ahí está el porqué. ¿Te reclaman por la carta?",
  },
  {
    slug: "adivina",
    title: "Sólo uno bajó de precio. ¿Cuál?",
    seconds: 19,
    transcript:
      "¿Cuál de estos bajó de precio en un año? Sólo uno. El zapallo subió 57%. El pimentón, 67%. La cebolla, 111%. ¿Y la papa? Subió 164%. Bajó el limón: 18%. Eso es en el mayorista. ¿Y a ti? Ruka te muestra qué te subió comparando tus facturas. ¿Le achuntaste?",
  },
] as const;
