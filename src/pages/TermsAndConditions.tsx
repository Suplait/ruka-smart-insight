import { useEffect } from "react";
import { LegalDocument, type LegalSection } from "@/components/company/LegalDocument";
import { MarketingSeo } from "@/components/seo/MarketingSeo";

const sections: readonly LegalSection[] = [
  {
    id: "introduccion",
    title: "1. Introducción",
    body: (
      <>
        <p>
          Bienvenido a Ruka.ai ("nosotros", "nuestra" o "Ruka"), operado por Suplait LLC (Estados Unidos) y Suplait SpA (Chile). Al acceder o utilizar nuestros servicios, sitio web y aplicación (colectivamente, los "Servicios"), usted acepta estos Términos y Condiciones ("Términos").
        </p>
      </>
    ),
  },
  {
    id: "servicios",
    title: "2. Servicios",
    body: (
      <>
        <p>
          Ruka.ai ofrece una plataforma de gestión de costos para restaurantes que incluye, entre otros:
        </p>
        <ul>
          <li>Digitalización automática de facturas</li>
          <li>Control de costos de insumos en tiempo real</li>
          <li>Monitoreo de precios y alertas</li>
          <li>Generación de reportes de food-cost</li>
          <li>Gestión de proveedores e inventario</li>
        </ul>
        <p>
          Podremos modificar, suspender o descontinuar total o parcialmente los Servicios, con o sin previo aviso.
        </p>
      </>
    ),
  },
  {
    id: "registro-de-cuenta",
    title: "3. Registro de Cuenta",
    body: (
      <>
        <p>
          Para utilizar determinadas características de nuestros Servicios, es posible que deba registrarse para una cuenta. Al registrarse, usted acepta proporcionar información precisa, actualizada y completa. Usted es responsable de mantener la confidencialidad de su cuenta y contraseña y de restringir el acceso a su computadora o dispositivo.
        </p>
        <p>
          Usted acepta la responsabilidad por todas las actividades que ocurran bajo su cuenta o contraseña. Si cree que su cuenta ha sido comprometida, debe notificarnos inmediatamente.
        </p>
      </>
    ),
  },
  {
    id: "prueba-gratuita",
    title: "4. Prueba Gratuita",
    body: (
      <>
        <p>
          Ruka.ai puede ofrecer un período de prueba gratuito para nuevos usuarios. Las condiciones específicas de la prueba gratuita serán especificadas durante el proceso de registro. Al finalizar el período de prueba gratuita, se aplicarán las tarifas correspondientes a menos que cancele su cuenta antes de finalizar el período de prueba.
        </p>
      </>
    ),
  },
  {
    id: "tarifas-y-pagos",
    title: "5. Tarifas y Pagos",
    body: (
      <>
        <p>
          Al suscribirse a nuestros servicios de pago, usted acepta pagar todas las tarifas aplicables. Nos reservamos el derecho de cambiar nuestras tarifas en cualquier momento, con previo aviso. Los pagos no son reembolsables excepto cuando lo exija la ley o se especifique en estos Términos.
        </p>
      </>
    ),
  },
  {
    id: "propiedad-intelectual",
    title: "6. Propiedad Intelectual",
    body: (
      <>
        <p>
          Ruka.ai y su contenido, características y funcionalidad son propiedad de Suplait LLC, Suplait SPA o sus licenciantes y están protegidos por leyes de derechos de autor, marcas registradas, patentes, secretos comerciales y otras leyes de propiedad intelectual.
        </p>
        <p>
          No se permite el uso de cualquier material de Ruka.ai sin nuestro permiso previo por escrito, excepto según lo expresamente permitido en estos Términos.
        </p>
      </>
    ),
  },
  {
    id: "propiedad-de-los-datos-y-licencia-de-uso",
    title: "7. Propiedad de los datos y licencia de uso",
    body: (
      <>
        <h3>Titularidad del Cliente</h3>
        <p>
          Todos los datos identificables que ingrese o que capture la plataforma en su nombre (facturas, cantidades, precios, nombres de proveedores, etc.) son y seguirán siendo de su exclusiva propiedad.
        </p>
        <h3>Licencia limitada a Ruka</h3>
        <p>
          Usted otorga a Ruka.ai una licencia mundial, no exclusiva, revocable y libre de regalías únicamente para:
        </p>
        <ul>
          <li>custodiar sus datos,</li>
          <li>procesarlos con el fin de prestarle los Servicios, y</li>
          <li>cumplir obligaciones legales o regulatorias.</li>
        </ul>
        <h3>Derechos del Cliente</h3>
        <p>
          Puede solicitar copia, portabilidad o eliminación definitiva de sus datos identificables en cualquier momento escribiendo a <a href="mailto:privacidad@ruka.ai">privacidad@ruka.ai</a>; responderemos en un plazo máximo de 30 días naturales.
        </p>
        <h3>Datos anonimizados y agregados (D A+A)</h3>
        <p>
          Ruka.ai es titular de los datos que han sido irreversiblemente anonimizados y estadísticamente agregados (por ejemplo, "precio promedio del kilo de tomate en 200 restaurantes"). Dichos D A+A no permiten identificar a su empresa ni a ninguna otra y se usan para:
        </p>
        <ul>
          <li>elaborar informes de mercado y productos analíticos;</li>
          <li>ofrecerle comparaciones ("benchmarking") sobre si compra más caro o barato que el mercado;</li>
          <li>mejorar algoritmos y modelos estadísticos.</li>
        </ul>
      </>
    ),
  },
  {
    id: "limitacion-de-responsabilidad",
    title: "8. Limitación de Responsabilidad",
    body: (
      <>
        <p>
          En ningún caso Suplait LLC, Suplait SPA, sus directores, empleados, socios, agentes, proveedores o afiliados serán responsables por cualquier daño indirecto, incidental, especial, consecuente o punitivo, incluyendo sin limitación, pérdida de beneficios, datos, uso, buena voluntad, u otras pérdidas intangibles, resultantes de:
        </p>
        <ul>
          <li>Su acceso o uso o incapacidad para acceder o usar los Servicios</li>
          <li>Cualquier conducta o contenido de terceros en los Servicios</li>
          <li>Cualquier contenido obtenido de los Servicios</li>
          <li>Acceso no autorizado, uso o alteración de sus transmisiones o contenido</li>
        </ul>
      </>
    ),
  },
  {
    id: "privacidad",
    title: "9. Privacidad",
    body: (
      <>
        <p>
          Su uso de los Servicios se rige por nuestra Política de Privacidad (véase más abajo).
        </p>
      </>
    ),
  },
  {
    id: "modificaciones",
    title: "10. Modificaciones",
    body: (
      <>
        <p>
          Nos reservamos el derecho, a nuestra sola discreción, de modificar o reemplazar estos Términos en cualquier momento. Si una revisión es material, proporcionaremos al menos 30 días de aviso antes de que los nuevos términos entren en vigor. Lo que constituye un cambio material será determinado a nuestra sola discreción.
        </p>
      </>
    ),
  },
  {
    id: "ley-aplicable",
    title: "11. Ley Aplicable",
    body: (
      <>
        <p>
          Estos Términos se regirán e interpretarán de acuerdo con las leyes de Estados Unidos y Chile, sin tener en cuenta sus disposiciones sobre conflictos de leyes.
        </p>
        <p>
          Cualquier acción legal o procedimiento que surja de o esté relacionado con estos Términos o los Servicios será sometido exclusivamente a los tribunales federales o estatales ubicados en Delaware, Estados Unidos, y Santiago, Chile, y usted consiente a la jurisdicción personal y lugar en dichos tribunales.
        </p>
      </>
    ),
  },
  {
    id: "contacto",
    title: "12. Contacto",
    body: (
      <>
        <p>
          Si tiene alguna pregunta sobre estos Términos, póngase en contacto con nosotros en <a href="mailto:legal@ruka.ai">legal@ruka.ai</a>.
        </p>
      </>
    ),
  },
];

export default function TermsAndConditions() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <LegalDocument
      title="Términos y Condiciones"
      updated="Última actualización: 27 de junio de 2025"
      sections={sections}
      seo={
        <MarketingSeo
          path="/terms"
          name="Términos y Condiciones"
          title="Términos y Condiciones | Ruka.ai"
          description="Revisa los términos y condiciones aplicables al uso de los servicios y la plataforma de Ruka.ai."
        />
      }
    />
  );
}
