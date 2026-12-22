import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";

const cases = [
  { label: "Entrega nueva", steps: ["Verificar firma", "Guardar evento", "Responder 2xx", "Procesar en cola"], title: "Primero guarda. Después confirma.", copy: "Si la firma es válida, persiste el evento y el trabajo pendiente antes del 2xx. Una respuesta rápida no sirve si el proceso se cae y el evento se pierde.", active: 3 },
  { label: "Evento repetido", steps: ["Verificar firma", "Consultar identidad", "Confirmar persistencia", "No repetir efectos"], title: "Mismo evento, un solo efecto.", copy: "Deduplica por X-Ruka-Event-Id y cuenta o suscripción. Si ya está guardado, confirma su estado durable; no vuelvas a registrar la misma compra ni a aplicar el mismo movimiento.", active: 3 },
  { label: "Firma inválida", steps: ["Verificar firma", "Rechazar entrega", "No guardar negocio", "No procesar"], title: "Sin autenticidad, no hay trabajo que ejecutar.", copy: "Rechaza firmas inválidas o timestamps fuera de cinco minutos. No interpretes la factura como confiable ni apliques cambios al negocio.", active: 1 },
];

export function ApiDeliveryGuide() {
  const [selected, setSelected] = useState(0);
  return <V3Card variant="panel">
    <div className="v3-seg v3-seg--block" role="group" aria-label="Situación de entrega del webhook">{cases.map((item, i) => <button key={item.label} type="button" aria-pressed={selected === i} aria-controls={`delivery-case-${i}`} onClick={() => setSelected(i)} className="v3-seg__item !px-2 sm:!px-4">{item.label}</button>)}</div>
    {cases.map((item, i) => <article id={`delivery-case-${i}`} key={item.label} hidden={selected !== i}>
      <ol aria-label={`Tratamiento recomendado: ${item.label}`} className="my-7 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">{item.steps.map((step, index) => <li key={step} className={index <= item.active ? "text-v3-fg" : "text-v3-muted"}>
        <span className="flex items-center gap-2" aria-hidden="true"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-[13px] ${index <= item.active ? "border-v3-accent bg-v3-wash text-v3-accent" : "border-dashed border-v3-line-strong"}`}>{index + 1}</span><span className={`h-px flex-1 ${index < item.active ? "bg-v3-accent" : "bg-v3-line-strong"}`} /></span>
        <span className="mt-3 block text-sm font-semibold leading-5">{step}</span>
      </li>)}</ol>
      <h3 className="v3-h3">{item.title}</h3><p className="mt-3 text-[0.9375rem] leading-7 text-v3-soft">{item.copy}</p>
    </article>)}
    <div className="v3-disclosures mt-6"><V3Disclosure summary="Cómo verificar la firma"><p className="text-[0.9375rem]">Usa HMAC-SHA256 sobre timestamp + punto + cuerpo crudo, sin volver a serializar el JSON. Compara en tiempo constante y controla la antigüedad del timestamp. El verificador descargable muestra este paso; no incluye la cola ni la base de datos.</p></V3Disclosure></div>
    <p className="v3-hint !mt-5">Guía de diseño del receptor, no una entrega en vivo. Considera eventos fuera de orden y reconcilia el histórico.</p>
    <a href="#antes-de-produccion" className="v3-text-link mt-2 text-sm">Llevarlo a mi pauta de integración <ArrowRight size={15} aria-hidden="true" /></a>
  </V3Card>;
}
