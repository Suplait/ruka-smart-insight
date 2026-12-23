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
          Suplait LLC y Suplait SpA ("Ruka.ai", "nosotros") nos comprometemos a proteger la información personal y empresarial que tratamos. Al usar la plataforma, usted acepta las prácticas descritas a continuación.
        </p>
      </>
    ),
  },
  {
    id: "informacion-que-recopilamos",
    title: "2. Información que recopilamos",
    body: (
      <>
        <p>
          Para proporcionar nuestros servicios, recopilamos los siguientes tipos de información:
        </p>
        <h3>2.1 Información proporcionada directamente</h3>
        <ul>
          <li>Información de contacto (nombre, correo electrónico, número de teléfono)</li>
          <li>Información comercial (nombre de la empresa, dirección, RUT)</li>
          <li>Credenciales de acceso al SII y sistemas de facturación</li>
          <li>Información de facturación y pago</li>
          <li>El correo que deja para descargar nuestros archivos de precios, junto con el archivo, la fecha, la página y la campaña desde la que llegó</li>
          <li>Contenido que usted proporciona a través de nuestra plataforma</li>
        </ul>
        <h3>2.2 Información recopilada automáticamente</h3>
        <ul>
          <li>Datos de transacciones (facturas de compra y venta)</li>
          <li>Información sobre proveedores y productos</li>
          <li>Datos de uso e interacción con nuestra plataforma</li>
          <li>Información técnica (dirección IP, tipo de dispositivo, navegador)</li>
          <li>Cookies y tecnologías similares</li>
        </ul>
      </>
    ),
  },
  {
    id: "uso-de-la-informacion",
    title: "3. Uso de la información",
    body: (
      <>
        <p>
          Utilizamos la información recopilada para los siguientes propósitos:
        </p>
        <ul>
          <li>Proporcionar, mantener y mejorar nuestros servicios</li>
          <li>Procesar y digitalizar facturas</li>
          <li>Generar análisis y reportes de costos</li>
          <li>Monitoreando precios y detectando tendencias</li>
          <li>Comunicarnos con usted sobre nuestros servicios</li>
          <li>Escribirle sobre los precios que descargó y sobre Ruka, si dejó su correo para descargarlos y hasta que nos pida no recibir más mensajes</li>
          <li>Cumplir con obligaciones legales y regulatorias</li>
          <li>Prevenir fraudes y proteger la seguridad de nuestros usuarios</li>
        </ul>
      </>
    ),
  },
  {
    id: "propiedad-de-los-datos-y-limitaciones-de-uso",
    title: "4. Propiedad de los datos y limitaciones de uso",
    body: (
      <>
        <p>
          El Cliente es dueño de sus datos identificables. Ruka.ai actúa como encargado de tratamiento.
        </p>
        <p>
          <strong>Uso a nivel macro, nunca micro.</strong> Tendencias sectoriales o comparativas se calculan sobre datos anonimizados y agregados (D A+A).
        </p>
        <p>
          <strong>No comercialización de datos individuales.</strong> Nunca vendemos ni compartimos datos que permitan identificar a su empresa o revelar sus precios concretos.
        </p>
        <p>
          <strong>Anonimización irrevocable.</strong> Antes de cualquier análisis externo, los datos se transforman de modo que la re-identificación sea imposible según el estado del arte.
        </p>
        <p>
          <strong>Consentimiento adicional.</strong> Para usos distintos a los aquí descritos se solicitará su permiso expreso, sin que ello condicione la continuidad del Servicio.
        </p>
      </>
    ),
  },
  {
    id: "comparticion-de-informacion",
    title: "5. Compartición de información",
    body: (
      <>
        <p>
          Compartimos información únicamente en las siguientes circunstancias:
        </p>
        <ul>
          <li>Proveedores de servicio que operan bajo contrato de confidencialidad (hosting, procesamiento de pagos, soporte)</li>
          <li>Autoridades cuando la ley lo exija</li>
          <li>Fusiones o adquisiciones, garantizando la continuidad de las protecciones aquí establecidas</li>
          <li>Informes D A+A para investigación de mercado, nunca con datos re-identificables</li>
        </ul>
      </>
    ),
  },
  {
    id: "seguridad-de-los-datos",
    title: "6. Seguridad de los datos",
    body: (
      <>
        <p>
          Implementamos las siguientes medidas de seguridad para proteger su información:
        </p>
        <ul>
          <li>Cifrado en tránsito (TLS 1.3) y en reposo (AES-256)</li>
          <li>Control de acceso basado en roles y doble factor</li>
          <li>Copias de seguridad cifradas y segregadas</li>
          <li>Auditorías periódicas y formación interna en seguridad</li>
        </ul>
      </>
    ),
  },
  {
    id: "derechos-del-titular",
    title: "7. Derechos del titular",
    body: (
      <>
        <p>
          Dependiendo de su jurisdicción, puede ejercer: acceso, rectificación, eliminación, oposición, portabilidad y retiro de consentimiento, enviando un correo a <a href="mailto:privacidad@ruka.ai">privacidad@ruka.ai</a>.
        </p>
      </>
    ),
  },
  {
    id: "retencion",
    title: "8. Retención",
    body: (
      <>
        <p>
          Conservamos sus datos mientras mantenga una cuenta activa y por los plazos necesarios para cumplir obligaciones legales o resolver disputas. Los D A+A pueden conservarse indefinidamente por no ser datos personales.
        </p>
        <p>
          Si dejó su correo para descargar archivos de precios, lo conservamos hasta que nos pida eliminarlo. Su navegador también lo recuerda, para no volver a pedírselo, hasta que elija «Usar otro correo» o borre los datos del sitio.
        </p>
      </>
    ),
  },
  {
    id: "cambios-a-esta-politica",
    title: "9. Cambios a esta política",
    body: (
      <>
        <p>
          Podemos actualizar esta Política de Privacidad ocasionalmente. La versión más reciente estará siempre disponible en nuestro sitio web. Le notificaremos sobre cambios significativos a través de un aviso en nuestra plataforma o por correo electrónico.
        </p>
      </>
    ),
  },
  {
    id: "contacto",
    title: "10. Contacto",
    body: (
      <>
        <p>
          Si tiene preguntas o inquietudes sobre esta Política de Privacidad o el manejo de sus datos personales, contáctenos en:
        </p>
        <p>
          Email: <a href="mailto:privacidad@ruka.ai">privacidad@ruka.ai</a>
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <LegalDocument
      title="Política de Privacidad"
      updated="Última actualización: 23 de diciembre de 2026"
      sections={sections}
      seo={
        <MarketingSeo
          path="/privacy"
          name="Política de Privacidad"
          title="Política de Privacidad | Ruka.ai"
          description="Conoce cómo Ruka.ai recopila, usa, protege y conserva la información de clientes y usuarios de su plataforma."
        />
      }
    />
  );
}
