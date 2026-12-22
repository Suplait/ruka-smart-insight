export type ProductResource = { href: string; title: string; description: string; kind: "Guía" | "Herramienta" | "Integración" | "Caso" };

export const productResources: Record<string, ProductResource[]> = {
  "/productos/registro-de-compras": [
    { href: "/procesos/registrar-compras-toteat", title: "Del documento a una compra en Toteat", description: "Qué reunir, qué relacionar y qué revisar con tu equipo antes del registro.", kind: "Guía" },
    { href: "/integraciones/idtecloud", title: "Recupera documentos desde iDTECloud", description: "Cómo incorporar esta fuente al registro de compras, con sus accesos y alcance.", kind: "Integración" },
    { href: "/blog/registro-compras-excel-vs-automatizacion", title: "¿Seguir con Excel o automatizar el registro?", description: "Qué resuelve una planilla y qué trabajo sigue quedando en tu equipo.", kind: "Guía" },
    { href: "/blog/ocr-facturas-vs-registro-automatico", title: "Leer una factura no es lo mismo que registrarla", description: "La diferencia entre extraer datos y dejarlos en el sistema correcto.", kind: "Guía" },
    { href: "/integraciones/sii", title: "Qué información se puede tomar del SII", description: "Fuentes, accesos y límites que conviene revisar antes de empezar.", kind: "Integración" },
    { href: "/guias/compras/pendientes-registro-compras-fechas", title: "Facturas pendientes en el Registro de Compras del SII", description: "Qué significa el estado pendiente y qué fecha conviene revisar.", kind: "Guía" },
    { href: "/casos-de-exito/chile-nativo-travel", title: "Cómo Chile Nativo Travel ordenó sus compras", description: "Tres razones sociales y compras en terreno entre Puerto Natales y Torres del Paine.", kind: "Caso" },
  ],
  "/productos/conciliacion-automatica": [
    { href: "/herramientas/conciliar-factura-orden-recepcion", title: "Compara tus CSV y descarga las diferencias", description: "Orden de compra, factura y recepción. Sin registro; tus archivos se procesan localmente.", kind: "Herramienta" },
    { href: "/blog/conciliacion-dos-vs-tres-documentos", title: "¿Cruzar dos documentos o también la recepción?", description: "Qué puedes comprobar con cada cruce y qué todavía queda pendiente.", kind: "Guía" },
    { href: "/integraciones/chipax", title: "Trae los XML de compras desde Chipax", description: "Accesos y límites del ingreso de documentos. No es una conciliación bancaria.", kind: "Integración" },
    { href: "/guias/compras/factura-no-corresponde-reclamo", title: "Qué revisar si llega una factura que no corresponde", description: "Cómo ordenar la evidencia antes de decidir con tu proveedor.", kind: "Guía" },
  ],
  "/productos/cuentas-por-pagar": [
    { href: "/blog/nomina-pagos-proveedores-banco", title: "Prepara una nómina de proveedores para el banco", description: "Qué revisar antes de exportar el archivo y cargarlo a tu banco.", kind: "Guía" },
    { href: "/herramientas/conciliar-factura-orden-recepcion", title: "Revisa diferencias antes de preparar el pago", description: "Un cruce local de cantidades y precios, con un resultado descargable.", kind: "Herramienta" },
    { href: "/guias/compras/nota-credito-proveedor", title: "Nota de crédito de un proveedor", description: "Cómo relacionarla con su factura y no descontar dos veces el mismo saldo.", kind: "Guía" },
    { href: "/casos-de-exito/grupo-24-siete", title: "Cómo Grupo 24 Siete ordenó las compras de tres locales", description: "Vencimientos y condiciones de pago por proveedor y razón social.", kind: "Caso" },
  ],
  "/productos/panel-control": [
    { href: "/herramientas/costo-unitario", title: "Calcula tu costo por kilo, litro o unidad", description: "Convierte cajas y envases a una base comparable, con descuento e IVA separados.", kind: "Herramienta" },
    { href: "/herramientas/variacion-costos", title: "¿Subió el costo o cambió el formato?", description: "Compara dos compras del mismo insumo y descarga el resultado.", kind: "Herramienta" },
    { href: "/herramientas/margen-markup", title: "Distingue margen de markup antes de fijar un precio", description: "Prueba ambos porcentajes y calcula un precio con margen objetivo.", kind: "Herramienta" },
    { href: "/blog/actualizar-costos-precios-proveedores", title: "Cuando cambia el precio del proveedor", description: "Cómo revisar unidades, costos y reglas antes de actualizar el margen.", kind: "Guía" },
    { href: "/integraciones/toteat", title: "Lleva las compras revisadas a Toteat", description: "Productos, unidades y locales que debes relacionar antes del envío.", kind: "Integración" },
  ],
  "/productos/stock": [
    { href: "/procesos/registrar-compras-toteat", title: "Compras, unidades y recepción en Toteat", description: "Una guía para preparar el registro sin perder de vista lo que realmente llegó.", kind: "Guía" },
    { href: "/blog/actualizar-costos-precios-proveedores", title: "Caja, kilo y unidad no son intercambiables", description: "Cómo evitar que una diferencia de formato termine alterando tus costos.", kind: "Guía" },
    { href: "/blog/conciliar-facturas-ordenes-compra-recepciones", title: "El inventario parte por lo que realmente recibiste", description: "Factura, orden y recepción: los cruces que ayudan a detectar diferencias.", kind: "Guía" },
  ],
  "/productos/facturacion-electronica": [
    { href: "/herramientas/consultar-correo-intercambio-sii", title: "Consultar el correo de intercambio SII de un cliente", description: "Busca por RUT la casilla donde enviar el XML de la factura. Gratis y sin registro.", kind: "Herramienta" },
    { href: "/guias/compras/factura-compra-dte-46", title: "Factura de compra DTE 46: quién la emite", description: "En qué se diferencia de la factura que recibes de un proveedor.", kind: "Guía" },
    { href: "/guias/compras/xml-pdf-documento-compra", title: "XML y PDF de una factura electrónica", description: "Para qué sirve cada archivo y qué no acredita por sí solo.", kind: "Guía" },
  ],
};
