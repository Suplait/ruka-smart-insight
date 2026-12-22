import { Check } from "lucide-react";
import { ResourceLayout } from "@/components/resources/ResourceLayout";
import { V3ButtonLink, V3TextLink } from "@/components/v3/ds/V3Actions";
import { V3Disclosure } from "@/components/v3/ds/V3Reading";
import { V3Card } from "@/components/v3/ds/V3Surface";

export const accountantsPath = "/contadores";
export const accountantsTitle = "Ruka para contadores: compras y gestión contable | Ruka";
export const accountantsDescription = "Reúne documentos y clasificaciones para revisar cada empresa. Conoce compras, RukaFactura, libros, honorarios recibidos, borrador F29 y API de compras.";

const journeys = [
  {
    title: "Organizar las compras recibidas",
    text: "Ruka reúne documentos e ítems y permite trabajar su clasificación. Homologación de insumos, unidades y centros de costo ayudan a preparar información que puedas contrastar. La revisión operativa no sustituye el análisis de crédito fiscal ni los eventos del SII.",
    href: "/productos/registro-de-compras",
    label: "Conocer registro de compras",
  },
  {
    title: "Emitir y revisar información en RukaFactura",
    text: "El facturador contempla emisión y administración multiempresa. Sus módulos contables incluyen libros, diario, mayor, balances, honorarios recibidos y borrador F29 según habilitación. Emisión, permisos y tipos de documento se confirman por empresa.",
    href: "/productos/facturacion-electronica",
    label: "Conocer RukaFactura",
  },
  {
    title: "Llevar compras a tu propio sistema",
    text: "La API pública V3 permite consultar compras y sus líneas para construir una entrega al ERP o un reporte. El acceso requiere una cuenta autorizada. No se debe asumir que la API de compras expone todas las funciones contables o de emisión del facturador.",
    href: "/desarrolladores/guias/compras-revisadas-erp",
    label: "Ver la guía de integración",
  },
];

const deliverables = [
  "Documentos de compra y sus referencias",
  "Clasificación, cuenta y centro de costo cuando correspondan",
  "Diferencias y pendientes que necesitan una decisión",
  "Respaldo del origen para comprobar los importes",
];

const splitClass = "grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16";

export default function Accountants() {
  return (
    <ResourceLayout
      catalog
      path={accountantsPath}
      title={accountantsTitle}
      description={accountantsDescription}
      eyebrow="Para contadores y equipos contables"
      heading="Menos perseguir documentos. Más tiempo para revisar."
      lead="Tu criterio contable no se automatiza con un botón. Lo que sí puede cambiar es el trabajo de reunir documentos, ordenar compras y volver a escribir la misma información."
      showContact={false}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <V3ButtonLink to="/register">Agendar 30 min</V3ButtonLink>
        <a href="#trabajo-contable" className="v3-text-link">
          Ver qué podemos preparar
        </a>
      </div>

      <section className="v3-block grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="v3-h2">Una entrega que puedas seguir hasta el documento.</h2>
          <p className="v3-body mt-5">Antes del cierre, necesitas saber qué corresponde a cada empresa, qué se clasificó y qué falta revisar. Ruka ayuda a conservar ese contexto desde la compra, sin convertir una sugerencia automática en una decisión tributaria.</p>
          <V3TextLink to="/ayuda/preparar-cierre-contable" className="mt-4">
            Ver el recorrido de revisión
          </V3TextLink>
        </div>
        <V3Card variant="panel">
          <p className="v3-small font-semibold text-v3-accent">Para cada empresa y período</p>
          <ul className="mt-3 divide-y divide-v3-line">
            {deliverables.map((item) => (
              <li key={item} className="flex gap-3 py-4 leading-relaxed text-v3-fg">
                <Check size={18} className="mt-1 shrink-0 text-v3-ok" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="v3-small border-t border-v3-line pt-5 text-v3-muted">El objetivo no es ocultar excepciones: es llegar a ellas con la información necesaria.</p>
        </V3Card>
      </section>

      <section id="trabajo-contable" className={`v3-block ${splitClass}`}>
        <header>
          <p className="v3-page-head__eyebrow">Elige por el trabajo pendiente</p>
          <h2 className="v3-h2">Tres formas de quitar trabajo a la revisión.</h2>
        </header>
        <div className="v3-disclosures self-start">
          {journeys.map((item, index) => (
            <V3Disclosure key={item.href} open={index === 0} summary={<h3 className="v3-h3">{item.title}</h3>}>
              <p>{item.text}</p>
              <V3TextLink to={item.href} className="mt-3">
                {item.label}
              </V3TextLink>
            </V3Disclosure>
          ))}
        </div>
      </section>

      <section aria-label="El trabajo de Ruka y el criterio de tu equipo" className="mt-16 grid gap-4 md:grid-cols-2 lg:mt-24 lg:gap-6">
        <V3Card variant="panel">
          <p className="v3-page-head__eyebrow">Ruka prepara</p>
          <h2 className="v3-h3">Documentos, contexto y respaldo.</h2>
          <p className="v3-body mt-4">Compras identificadas, clasificaciones y pendientes para revisar. La información conserva su origen.</p>
        </V3Card>
        <V3Card>
          <p className="v3-page-head__eyebrow !text-v3-muted">Tu equipo decide</p>
          <h2 className="v3-h3">Criterio contable y validación.</h2>
          <p className="v3-body mt-4">Comprueba las excepciones, el tratamiento tributario y la entrega. Una sugerencia no reemplaza esa revisión.</p>
        </V3Card>
      </section>

      <section className="v3-block grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="v3-h2">Empieza por un cierre concreto.</h2>
          <ol className="mt-6 divide-y divide-v3-line">
            <li className="v3-body py-5"><strong className="v3-strong">1. Define el contexto.</strong> Empresa, período, sistema contable y personas que revisarán la información.</li>
            <li className="v3-body py-5"><strong className="v3-strong">2. Contrasta una muestra.</strong> Comprueba documentos, notas, unidades, cuentas y excepciones antes de ampliar el alcance.</li>
            <li className="v3-body py-5"><strong className="v3-strong">3. Acuerda la entrega.</strong> Qué se resuelve en Ruka, qué llega al otro sistema y qué validará el responsable contable.</li>
          </ol>
        </div>
        <V3Card as="aside" variant="dashed" className="self-start">
          <h2 className="v3-h3">Lo que conviene dejar claro desde el inicio</h2>
          <p className="v3-body mt-4">Un borrador F29 no es una declaración presentada o pagada. Honorarios recibidos no significa emitir BHE. Importar una cartola no habilita a operar la cuenta bancaria.</p>
          <p className="v3-body mt-4">Revisamos contigo los accesos, módulos y forma de trabajo que necesita tu equipo antes de comenzar. Si atiendes varias empresas, partamos por una y comprobemos juntos la entrega.</p>
          <V3TextLink to="/guias/compras" className="mt-4">
            Revisar guías y fuentes SII
          </V3TextLink>
        </V3Card>
      </section>

      <section className="v3-next flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
        <div>
          <h2 className="v3-h2">Muéstranos cómo preparas hoy la información.</h2>
          <p className="v3-body mt-4">Revisemos una tarea, sus fuentes y la entrega que necesita tu equipo. Sin compartir documentos de clientes en esta página.</p>
        </div>
        <V3ButtonLink to="/register" className="shrink-0">
          Agendar 30 min
        </V3ButtonLink>
      </section>
    </ResourceLayout>
  );
}
