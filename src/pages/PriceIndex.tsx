import { MarketingSeo } from "@/components/seo/MarketingSeo";
import { V3PageHead, V3Trail } from "@/components/v3/ds/V3PageHead";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { V3CtaBlock } from "@/components/v3/ui/V3Button";
import index from "@/content/priceIndex.json";
import { priceIndexMedia, priceIndexVideos, priceIndexVideosDate, priceIndexVideosPath } from "@/content/priceIndexVideos";
import { trackV3 } from "@/utils/v3Onboarding";

/**
 * Public price index for restaurants. Every figure comes from src/content/priceIndex.json, written by
 * scripts/price-index/compute.mjs from ODEPA's open data. The copy about Ruka is the one checked in
 * SupplierPriceInvite: change both together.
 */
export const priceIndexPath = "/indice-precios-restaurantes";
export const priceIndexTitle = "Índice de precios para restaurantes: qué subió en 2026 | Ruka";
export const priceIndexHeading = "Lo que más les subió a los restaurantes en 2026.";
const campaign = "indice-precios";
const origin = "https://www.ruka.ai";
const csvPath = "/datos/indice-precios-restaurantes.csv";

const { ranking, pesos, channels, period, source } = index;
const [first, second] = ranking;
const fallers = ranking.filter((item) => item.change < 0).reverse();
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}` : names.join(""));
const withArticle = (item: { article: string; name: string }) => `${item.article} ${item.name.toLowerCase()}`;
const signed = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}%`;
const clp = (value: number) => `$${String(value).replace(/\B(?=(\d{3})+$)/g, ".")}`;
const day = (iso: string, year = true) =>
  new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" }).format(new Date(iso));

export const priceIndexDescription = `La papa subió ${ranking.find((item) => item.name === "Papa")!.change}% y la cebolla ${ranking.find((item) => item.name === "Cebolla")!.change}% en un año. Compara ${ranking.length} productos en mercados mayoristas de Chile, con datos de ODEPA.`;

const sack = pesos[0];
const tomato = channels[0];
const lowest = Math.min(0, ...ranking.map((item) => item.change));
const span = Math.max(...ranking.map((item) => item.change)) - lowest;
const zero = (-lowest / span) * 100;

const questions = [
  {
    question: "¿Cuánto cuesta un saco de papas de 25 kilos?",
    answer: `En el mercado mayorista Lo Valledor, el saco de papa Asterix de 25 kilos promedió ${clp(sack.after)} entre el ${day(period.from, false)} y el ${day(period.to)}. En las mismas fechas del año anterior costaba ${clp(sack.before)}.`,
  },
  {
    question: "¿Qué productos bajaron de precio?",
    answer: `De los ${ranking.length} productos que comparamos, bajaron ${fallers.length}: ${list(fallers.map((item) => `${withArticle(item)} (${signed(item.change)})`))}.`,
  },
  {
    question: "¿Cómo se calcula el cambio?",
    answer: "Cada precio se compara sólo consigo mismo: el mismo mercado, variedad, calidad y unidad, en las mismas fechas de ambos años. El cambio de un producto es la mediana de todas esas comparaciones.",
  },
  {
    question: "¿Son los precios que paga mi restaurante?",
    answer: "No. Son promedios de mercados mayoristas y sirven como referencia. Lo que pagas depende de tu proveedor, tu volumen y tu ciudad: eso está en tus facturas.",
  },
];

const dataset = {
  "@type": "Dataset",
  "@id": `${origin}${priceIndexPath}#dataset`,
  name: "Índice de precios para restaurantes",
  description: priceIndexDescription,
  url: `${origin}${priceIndexPath}`,
  inLanguage: "es-CL",
  isAccessibleForFree: true,
  license: "https://opendefinition.org/licenses/cc-by/",
  creator: { "@id": `${origin}/#organization` },
  isBasedOn: [source.wholesale, source.consumer],
  spatialCoverage: { "@type": "Place", name: "Chile" },
  temporalCoverage: `${period.previousFrom}/${period.to}`,
  variableMeasured: "Cambio en un año del precio mayorista, en porcentaje",
  distribution: { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${origin}${csvPath}` },
  video: priceIndexVideos.map((video) => ({
    "@type": "VideoObject",
    name: video.title,
    description: video.transcript,
    thumbnailUrl: `${origin}${priceIndexVideosPath}/${video.slug}.webp`,
    contentUrl: `${origin}${priceIndexVideosPath}/${video.slug}.mp4`,
    uploadDate: priceIndexVideosDate,
    duration: `PT${video.seconds}S`,
    inLanguage: "es-CL",
  })),
};

/** A row's bar grows from the zero line: to the right when the price rose, to the left when it fell. */
function ChangeBar({ change }: { change: number }) {
  const width = (Math.abs(change) / span) * 100;
  return (
    <span aria-hidden="true" className="relative block h-3 w-full">
      <span className="absolute inset-y-[-6px] w-px bg-v3-control" style={{ left: `${zero}%` }} />
      <span
        className={`absolute inset-y-0 ${change < 0 ? "rounded-l-[4px] bg-v3-ok" : "rounded-r-[4px] bg-v3-danger"}`}
        style={{ left: `${change < 0 ? zero - width : zero}%`, width: `${width}%` }}
      />
    </span>
  );
}

const sourceLink = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="v3-text-link">
    {label}
  </a>
);

export default function PriceIndex() {
  return (
    <V3PageShell
      objective="prices"
      pageLinks={[
        { id: "ranking", label: "Ranking" },
        { id: "videos", label: "Videos" },
        { id: "metodo", label: "Cómo se calcula" },
      ]}
      seo={
        <MarketingSeo path={priceIndexPath} title={priceIndexTitle} description={priceIndexDescription} name={priceIndexHeading} faqs={questions} primaryEntity={dataset} />
      }
    >
      <div className="v3-page">
        <div className="v3-container">
          <V3PageHead
            trail={<V3Trail parents={[{ label: "Ruka", to: "/" }]} current="Índice de precios" />}
            title={<>Lo que más les subió a los restaurantes <em className="v3-accent">en 2026.</em></>}
            lead={`En los mercados mayoristas, ${withArticle(first)} subió ${first.change}% en un año y ${withArticle(second)}, ${second.change}%. Sólo ${fallers.length > 1 ? "bajaron" : "bajó"} ${list(fallers.map(withArticle))}.`}
            actions={<V3CtaBlock location="price_index_hero" size="lg" objective="prices" campaign={campaign} note="Revisa cuánto te subió a ti, con tus propias facturas." />}
            aside={
              <figure className="relative mx-auto w-full max-w-[400px]">
                <img src={`${priceIndexMedia}/saco-de-papas.webp`} width={640} height={795} alt="" {...{ fetchpriority: "high" }} className="mx-auto h-auto w-[92%]" />
                <figcaption className="relative -mt-14">
                  <V3Card variant="panel" className="!p-5">
                    <p className="v3-small text-v3-soft">{sack.name}, en Lo Valledor</p>
                    <dl className="mt-3 grid grid-cols-2 gap-4">
                      <div>
                        <dt className="v3-micro text-v3-muted">Hace un año</dt>
                        <dd className="v3-h3 tabular-nums">{clp(sack.before)}</dd>
                      </div>
                      <div>
                        <dt className="v3-micro text-v3-muted">Ahora</dt>
                        <dd className="v3-h3 tabular-nums">{clp(sack.after)}</dd>
                      </div>
                    </dl>
                  </V3Card>
                  <p className="v3-hint">Imagen creada con IA.</p>
                </figcaption>
              </figure>
            }
          />

          <section id="ranking" data-v3-section="price_index_ranking" className="v3-block" aria-labelledby="ranking-titulo">
            <h2 id="ranking-titulo" className="v3-h2">Cuánto cambió cada producto.</h2>
            <p className="v3-body mt-4 max-w-2xl">
              Precios mayoristas del {day(period.from, false)} al {day(period.to)}, comparados con las mismas fechas de {period.previousTo.slice(0, 4)}.
            </p>
            <div className="v3-table-wrap mt-8">
              <table className="v3-table">
                <caption className="sr-only">Cambio en un año del precio mayorista de {ranking.length} productos frescos</caption>
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className="w-full"><span className="sr-only">Barra del cambio</span></th>
                    <th scope="col" className="!text-right">Cambio</th>
                    <th scope="col" className="hidden whitespace-nowrap !text-right md:table-cell">Mercados</th>
                  </tr>
                </thead>
                <tbody>
                  {ranking.map((item) => (
                    <tr key={item.name}>
                      <th scope="row">{item.name}</th>
                      <td className="!align-middle"><ChangeBar change={item.change} /></td>
                      <td className="whitespace-nowrap !text-right font-semibold tabular-nums text-v3-fg">{signed(item.change)}</td>
                      <td className="hidden !text-right tabular-nums md:table-cell">{item.markets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="v3-hint">
              Fuente: ODEPA, con cálculo de Ruka. <a href={csvPath} download className="v3-text-link">Descargar los datos en CSV</a>
            </p>
          </section>

          <section className="v3-block" aria-labelledby="pesos-titulo">
            <h2 id="pesos-titulo" className="v3-h2">En pesos, en Lo Valledor.</h2>
            <p className="v3-body mt-4 max-w-2xl">Promedio de las mismas fechas en ese mercado mayorista de Santiago.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3 lg:gap-6">
              {pesos.map((item) => (
                <V3Card key={item.name} as="article">
                  <h3 className="v3-body font-semibold text-v3-fg">{item.name}</h3>
                  <p className="v3-h2 mt-5 tabular-nums">{clp(item.after)}</p>
                  <p className="v3-small mt-2 text-v3-soft">
                    Hace un año costaba {clp(item.before)}. Subió {item.change}%.
                  </p>
                </V3Card>
              ))}
            </div>
          </section>

          <section className="v3-block grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16" aria-labelledby="cliente-titulo">
            <div>
              <h2 id="cliente-titulo" className="v3-h2">Tu cliente no ve la misma alza que tú.</h2>
              <p className="v3-body mt-5">
                En el supermercado, el tomate subió {tomato.supermarket}%. En los mercados mayoristas, donde compran muchos restaurantes, subió {tomato.wholesale}%. Por eso cuesta explicar un ajuste en la carta.
              </p>
            </div>
            <div className="v3-table-wrap">
              <table className="v3-table">
                <caption className="sr-only">Cambio en un año según el lugar de compra</caption>
                <thead>
                  <tr>
                    <th scope="col">Dónde se compra</th>
                    {channels.map((item) => <th key={item.name} scope="col" className="!text-right">{item.name}</th>)}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {([["Supermercado", "supermarket"], ["Feria libre", "fair"], ["Mercado mayorista", "wholesale"]] as const).map(([label, key]) => (
                    <tr key={key}>
                      <th scope="row">{label}</th>
                      {channels.map((item) => <td key={item.name} className="!text-right text-v3-fg">{signed(item[key])}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="videos" data-v3-section="price_index_videos" className="v3-block" aria-labelledby="videos-titulo">
            <h2 id="videos-titulo" className="v3-h2">Los datos, en veinte segundos.</h2>
            <p className="v3-body mt-4 max-w-2xl">Mándale uno a quien decide las compras. Los precios del mercado son de ODEPA. Las pantallas de Ruka usan datos de ejemplo, y las imágenes y voces están creadas con IA.</p>
            <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
              {priceIndexVideos.map((video) => (
                <li key={video.slug} className="w-[68vw] max-w-[260px] shrink-0 snap-center lg:w-auto lg:max-w-none">
                  <video
                    controls
                    playsInline
                    preload="none"
                    width={1080}
                    height={1920}
                    poster={`${priceIndexVideosPath}/${video.slug}.webp`}
                    aria-label={video.title}
                    className="aspect-[9/16] h-auto w-full rounded-v3-md border border-v3-line bg-v3-sunk"
                    onPlay={(event) => {
                      if (event.currentTarget.currentTime < 1) trackV3("v3_video_play", { video: video.slug });
                    }}
                  >
                    <source src={`${priceIndexVideosPath}/${video.slug}.mp4`} type="video/mp4" />
                  </video>
                  <h3 className="v3-small mt-4 font-semibold text-v3-fg">{video.title}</h3>
                  <details className="mt-1">
                    <summary className="v3-text-link cursor-pointer">Leer el texto</summary>
                    <p className="v3-small mt-2 text-v3-soft">{video.transcript}</p>
                  </details>
                </li>
              ))}
            </ul>
          </section>

          <V3Card as="section" variant="panel" data-v3-section="price_index_offer" aria-labelledby="tus-precios" className="mt-16 grid gap-6 lg:mt-24 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16">
            <div className="min-w-0">
              <h2 id="tus-precios" className="v3-h2">¿Y a ti, cuánto te subió?</h2>
              <p className="v3-body mt-4 max-w-2xl">Ruka trae tus facturas de los últimos 3 meses desde el SII y te muestra qué productos subieron sobre lo habitual.</p>
              <p className="v3-hint">Para comparar producto por producto necesitas la clave del representante legal en el SII o un certificado digital.</p>
            </div>
            <V3CtaBlock location="price_index_offer" objective="prices" campaign={campaign} />
          </V3Card>

          <section id="metodo" className="v3-block grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16" aria-labelledby="metodo-titulo">
            <div>
              <h2 id="metodo-titulo" className="v3-h2">De dónde salen los números.</h2>
              <p className="v3-body mt-5">De los precios que publica la Oficina de Estudios y Políticas Agrarias (ODEPA), del Ministerio de Agricultura.</p>
              <p className="mt-4 flex flex-col items-start gap-1">
                {sourceLink(source.wholesale, "Precios mayoristas de ODEPA")}
                {sourceLink(source.consumer, "Precios al consumidor de ODEPA")}
              </p>
              <p className="v3-small mt-4 text-v3-soft">Puedes usar esta tabla citando a ODEPA y a Ruka.</p>
              <p className="mt-4"><a href="/precios-mayoristas" className="v3-text-link">Ver los precios de hoy</a></p>
              <p className="v3-hint mt-2">Este índice resume cuatro semanas de todos los mercados. El precio de un día en un solo mercado puede ir distinto.</p>
            </div>
            <div className="v3-disclosures self-start">
              {questions.map((item, position) => (
                <V3Disclosure key={item.question} heading="h3" open={position === 0} summary={item.question}>
                  <p>{item.answer}</p>
                </V3Disclosure>
              ))}
            </div>
          </section>
        </div>
      </div>
    </V3PageShell>
  );
}
