import { useState } from "react";
import { ArrowRight, ArrowUpRight, Braces, Database, KeyRound, Layers3, Radio } from "lucide-react";
import { apiCatalog, requestExample } from "@/content/developerExperience";
import { V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Callout, V3Card } from "@/components/v3/ds/V3Surface";
import { CodeExample } from "./CodeExample";

const paths = [
  { label: "Construir un dashboard", icon: Layers3, title: "Del total de la factura al costo de cada insumo.", text: "Cruza el detalle de compras con tu modelo de negocio. Ruka entrega cantidades, importes, clasificaciones y centros de costo; tú eliges cómo analizarlos.", nodes: ["Compras en Ruka", "Líneas y repartos", "Tu modelo de costos"], operation: "v1-purchase-lines", guide: "dashboard-costos", takeaway: "Recibes las líneas que coinciden con tus filtros, sin multiplicarlas por centro de costo.", boundary: "Conserva la precisión decimal y las unidades. Una caja y un kilo no se suman como si fueran lo mismo.", ownership: "Tu integración normaliza unidades, guarda los datos y construye las métricas." },
  { label: "Conectar un ERP", icon: Database, title: "Las compras revisadas, listas para tu integración.", text: "Consulta el libro de compras con revisión interna y recupera el documento en JSON, XML o PDF. Evita volver a transcribir lo que ya está en Ruka.", nodes: ["Revisión en Ruka", "Libro y documentos", "Registro en tu ERP"], operation: "v1-purchase-book", guide: "compras-revisadas-erp", takeaway: "Usa el cursor para recorrer documentos y date_basis=updated para consultar modificaciones.", boundary: "Revisión interna, recepción de mercadería y acuse SII son estados distintos. El libro no sustituye una declaración tributaria.", ownership: "Tu integración mapea las identidades, escribe en el ERP y comprueba el resultado." },
  { label: "Recibir cambios", icon: Radio, title: "Que un cambio en Ruka ponga tu flujo en marcha.", text: "Recibe avisos de facturas y pagos registrados. Suscribe los eventos que necesita tu sistema y procesa cada entrega con su contexto.", nodes: ["Cambio en Ruka", "Webhook firmado", "Tu receptor y cola"], operation: "v1-webhooks-create", guide: "recibir-webhooks", takeaway: "Verifica la firma, guarda el evento y responde. Después procesa el trabajo fuera de la petición.", boundary: "Las entregas pueden repetirse o llegar fuera de orden. Un pago registrado no confirma una transferencia bancaria.", ownership: "Tu receptor mantiene persistencia, deduplicación, reintentos y reconciliación histórica." },
];

export function ApiPaths({ onSelect }: { onSelect: (id: string) => void }) {
  const [selected, setSelected] = useState(0);
  return <section id="guias-api" className="mt-16 lg:mt-24" aria-labelledby="tasks-title">
    <h2 id="tasks-title" className="v3-h2">Empieza por lo que quieres construir.</h2>
    <p className="v3-body mt-5">Elige tu caso. Te mostramos qué entrega Ruka, qué construyes tú y por dónde partir.</p>
    <V3Card variant="panel" flush className="mt-8 lg:grid lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="flex flex-col gap-1 border-b border-v3-line bg-v3-sunk p-3 lg:border-b-0 lg:border-r lg:p-4" role="group" aria-label="Qué quieres construir">{paths.map((path, index) => <button key={path.operation} type="button" aria-pressed={selected === index} aria-controls={`api-path-${index}`} onClick={() => setSelected(index)} className="v3-seg__item w-full !justify-start !gap-3 !px-4 !text-left !min-h-14"><path.icon size={19} className="shrink-0" aria-hidden="true" /><span className="flex-1">{path.label}</span><ArrowRight size={16} aria-hidden="true" /></button>)}</div>
      <div className="min-w-0 p-5 sm:p-8 lg:p-10">{paths.map((path, index) => <article key={path.operation} id={`api-path-${index}`} hidden={selected !== index}>
        <h3 className="v3-h3 max-w-xl">{path.title}</h3>
        <p className="mt-3 max-w-2xl leading-7 text-v3-soft">{path.text}</p>
        <ol aria-label={`Flujo: ${path.label}`} className="my-7 grid divide-y divide-v3-line overflow-clip rounded-v3-md border border-v3-line bg-v3-sunk sm:grid-cols-3 sm:divide-x sm:divide-y-0">{path.nodes.map((node, step) => <li key={node} className="flex items-baseline gap-3 p-4 sm:block sm:p-5"><span className="font-mono text-[13px] text-v3-accent">0{step + 1}</span><span className="font-semibold sm:mt-2 sm:block">{node}</span></li>)}</ol>
        <V3Callout><p className="text-[0.9375rem] leading-7 text-v3-fg">{path.takeaway}</p></V3Callout>
        <p className="mt-5 max-w-2xl text-[0.9375rem] leading-7 text-v3-soft"><strong className="font-semibold text-v3-fg">De tu lado. </strong>{path.ownership}</p>
        <div className="mt-4 flex flex-wrap gap-x-7"><a href="#explorar-api" onClick={() => onSelect(path.operation)} className="v3-text-link">Ver esta operación <ArrowRight size={16} aria-hidden="true" /></a><V3TextLink arrow={false} to={`/desarrolladores/guias/${path.guide}`}>Guía paso a paso <ArrowUpRight size={16} aria-hidden="true" /></V3TextLink></div>
        <p className="v3-small mt-5 max-w-2xl border-t border-v3-line pt-5 text-v3-muted">{path.boundary}</p>
      </article>)}</div>
    </V3Card>
  </section>;
}

const startSteps = [
  { title: "Habilita el acceso", text: "Revisa con tu cuenta qué credenciales, empresas y permisos tienes disponibles. No necesitas pegar una clave aquí.", icon: KeyRound },
  { title: "Comprueba la clave", text: "Ejecuta esta petición desde tu servidor. HTTP 200 valida la clave; no concede permisos de reportes.", icon: Braces },
  { title: "Consulta tus datos", text: "Elige una operación, confirma sus permisos y adapta el ejemplo a una cuenta autorizada. Guarda la clave solo en tu servidor.", icon: Database },
];

export function ApiStart() {
  const [step, setStep] = useState(1);
  return <V3Card as="section" variant="panel" flush id="primer-request" aria-labelledby="first-request-title">
    <div className="border-b border-v3-line p-5 sm:px-6"><div className="flex items-center justify-between gap-3"><h2 id="first-request-title" className="font-semibold">Tu primera conexión</h2><span className="font-mono text-[13px] text-v3-muted">HTTP / v1</span></div>
      <div className="v3-seg v3-seg--block mt-4" role="group" aria-label="Pasos de la primera conexión">{startSteps.map((item, i) => <button key={item.title} type="button" aria-pressed={step === i} aria-label={`${i + 1}. ${item.title}`} onClick={() => setStep(i)} className="v3-seg__item !px-2">{i + 1}. {i === 0 ? "Acceso" : i === 1 ? "Petición" : "Datos"}</button>)}</div>
    </div>
    <div className="p-5 sm:p-6"><div className="mb-5 sm:min-h-28"><h3 className="text-xl font-semibold tracking-tight">{startSteps[step].title}</h3><p className="mt-2 text-[0.9375rem] leading-7 text-v3-soft">{startSteps[step].text}</p></div>
      {step === 1 ? <CodeExample label="Comprobar la clave · cURL" code={requestExample(apiCatalog.entries[0], "curl")} /> : step === 0 ? <a href={`${apiCatalog.reference}/login`} className="v3-text-link">Revisar acceso con mi cuenta <ArrowUpRight size={17} aria-hidden="true" /></a> : <a href="#explorar-api" className="v3-text-link">Elegir una operación <ArrowRight size={17} aria-hidden="true" /></a>}
      <p className="v3-hint flex items-start gap-2 !mt-4"><KeyRound size={14} className="mt-0.5 shrink-0" aria-hidden="true" />Ejemplos locales. Sin peticiones, credenciales ni datos de clientes.</p>
    </div>
  </V3Card>;
}
