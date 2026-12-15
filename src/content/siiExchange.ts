export const siiExchangePath = "/herramientas/consultar-correo-intercambio-sii";
export const siiExchangeTitle = "Consultar correo de intercambio SII gratis | Directorio DTE Chile · Ruka";
export const siiExchangeDescription = "Consulta por RUT la razón social y el correo de intercambio DTE registrado en el SII. Copia la casilla para enviar facturas electrónicas en XML.";

export const siiSteps = [
  { name: "Ingresa al portal del SII", text: "En sii.cl, abre Servicios online y entra a Factura electrónica. Autentícate con las credenciales que correspondan al contribuyente o representante autorizado. Si administras varias empresas, comprueba el RUT seleccionado antes de continuar." },
  { name: "Abre la mantención del contribuyente", text: "Busca las opciones de actualización de datos del contribuyente autorizado en Factura Electrónica. El acceso y el nombre del menú pueden variar según el sistema de facturación y el perfil. Si el menú no aparece, verifica tus permisos con el administrador de la empresa." },
  { name: "Actualiza el correo de intercambio DTE", text: "Ingresa la casilla que te haya confirmado tu facturador para recibir XML. Escribe la dirección completa, verifica el dominio y guarda el cambio. Si el proveedor administra la configuración, coordina con él antes de modificar una casilla en uso." },
  { name: "Verifica el cambio y prueba la recepción", text: "Comprueba el registro en el directorio oficial del SII. Envía un XML de prueba por el canal acordado con un proveedor y confirma su ingreso en el sistema receptor. Comunica el cambio a quienes emiten documentos para tu empresa y monitorea ambas casillas durante la transición si tienes acceso." },
];

export const siiFaqs = [
  { question: "¿Dónde encuentro el correo de intercambio SII de una empresa?", answer: "Consulta el RUT completo del receptor, incluido el dígito verificador. El resultado muestra la dirección que informó el directorio DTE en la fecha indicada. Contrasta la razón social con la factura o la orden de compra antes de usar la casilla." },
  { question: "¿Sirve el correo tributario para enviar una factura electrónica?", answer: "Usa la dirección registrada para intercambio DTE cuando necesites entregar el XML. El correo de notificaciones recibe avisos del SII y la casilla de cuentas por pagar puede recibir copias para gestión interna. Cada dirección cumple un propósito distinto." },
  { question: "¿Qué significa un resultado sin correo?", answer: "El directorio puede informar que el contribuyente carece de habilitación DTE o que no registra correo de intercambio. Pide al receptor las instrucciones de envío. Un error temporal de consulta se comunica aparte y permite reintentar." },
  { question: "¿Cómo consulto un RUT terminado en K?", answer: "Pega o escribe el RUT con K o k. El formulario acepta ambas y valida el dígito con módulo 11. Comprueba el valor contra un documento del receptor si aparece un error." },
  { question: "¿El resultado confirma que llegó el XML?", answer: "El resultado confirma la dirección informada por el directorio al momento de consulta. Verifica la entrega en el sistema receptor y conserva los acuses que correspondan al documento y a tu proceso." },
  { question: "¿Por qué el SII muestra una casilla diferente?", answer: "El resultado puede venir de una consulta anterior guardada hasta 72 horas. La fecha visible indica cuándo se obtuvo el dato. Después de un cambio de facturador, verifica directamente en el SII antes de reenviar documentos." },
];

export const siiGuide = [
  {
    title: "Qué es el correo de intercambio DTE",
    paragraphs: [
      "El correo de intercambio es la dirección que un contribuyente habilitado informa para recibir documentos tributarios electrónicos de otros emisores. En una compra entre empresas, quien emite la factura necesita entregar el documento al receptor conforme al procedimiento aplicable. La consulta por RUT ayuda a elegir la casilla correcta antes de enviar el XML y a comprobar que estás usando la razón social correcta.",
      "DTE significa Documento Tributario Electrónico. La factura electrónica, la nota de crédito y la nota de débito son ejemplos de documentos que pueden intervenir en una compra y sus ajustes. El XML contiene campos estructurados que un sistema puede leer, como RUT del emisor y receptor, tipo de documento, folio, fecha, montos e impuestos. El PDF suele servir para facilitar la lectura humana del documento.",
      "Comprueba el RUT de la entidad jurídica que hizo la compra. Un grupo comercial puede operar varias sociedades con nombres parecidos y casillas distintas. Una marca, un local y el nombre del contacto ayudan a identificar la operación, pero el RUT y la razón social permiten contrastarla con la orden de compra o la factura. Si los datos difieren, confirma la entidad antes de enviar.",
    ],
  },
  {
    title: "Normativa DTE y resolución de autorización",
    paragraphs: [
      "Si ves el número 80 en los datos de autorización de un emisor, contrástalo con la fecha de la resolución que informa el SII. El número de resolución identifica un acto administrativo junto con su fecha. Para determinar las obligaciones de intercambio, revisa el texto oficial de la resolución y las instrucciones de factura electrónica del SII vigentes para el tipo de documento y el perfil del emisor y del receptor. En la práctica, distingue entre la emisión del DTE, su envío al SII, la entrega al receptor y los acuses o respuestas asociados. Son hitos diferentes y pueden ocurrir en momentos distintos.",
      "Antes de actualizar tu procedimiento, consulta además la documentación técnica del formato DTE, las instrucciones de intercambio y las preguntas frecuentes oficiales. Anota la fecha en que revisaste cada fuente y acuerda con tu área contable qué documento o acuse prueba cada etapa. Esto facilita entrenar a quien cubra el proceso durante vacaciones o en otro local.",
      "Organiza los comprobantes por RUT del emisor, tipo y folio para vincular cada acuse al documento correcto. Si tu plataforma muestra estados como aceptado, pendiente o rechazado, identifica a qué etapa corresponde cada uno. Una aceptación informada por el SII y una confirmación de recepción en el sistema del comprador responden a preguntas distintas de tu control interno.",
      "Conserva el XML original para las verificaciones que correspondan y maneja la copia legible según tu procedimiento interno. Ante discrepancias de folio o montos, compara el documento recibido con la orden y la recepción antes de programar el pago. Si el emisor debe corregir un documento, acuerda el procedimiento con su equipo de facturación y conserva la relación entre los folios vinculados.",
    ],
  },
  {
    title: "Qué hacer si un proveedor no envía los XML",
    paragraphs: [
      "Empieza por identificar el documento. Pide al proveedor el RUT emisor, el tipo de DTE, el folio y la fecha. Verifica que el RUT receptor coincida con la empresa que realizó la compra. Si recibiste únicamente una copia legible, solicita el XML original y pregunta a qué dirección se envió. Una confirmación verbal de envío aporta poco si nadie puede identificar el mensaje o el folio.",
      "Consulta el mail de intercambio SII para comprobar el dominio y los caracteres de la dirección. Revisa si hubo un rebote, si un filtro separó el adjunto o si la plataforma mantiene una cola de importación. Coordina con el administrador de correo o el facturador cuando el proveedor tenga evidencia de entrega, pero el documento siga ausente del registro interno.",
      "Si necesitas un reenvío, comunica el RUT receptor y la casilla verificada por un canal conocido. Pide identificar el folio en el asunto y evita solicitar una nueva emisión mientras solo estés intentando recuperar el archivo. Registra el incidente y revisa si ya existe un DTE con ese folio en la plataforma para prevenir duplicados en el flujo de pago.",
      "Al cambiar de facturador, acuerda qué equipo recibe incidencias, qué día se actualiza el directorio y cómo se conciliará el período de transición. Divide la revisión entre documentos emitidos antes y después del cambio. Así puedes descubrir si los faltantes siguen llegando al proveedor anterior, si la casilla nueva está registrada o si falta terminar una regla de importación.",
    ],
  },
  {
    title: "Cómo interpretar el dominio de un facturador",
    paragraphs: [
      "Algunas plataformas administran casillas para sus clientes. La herramienta puede reconocer direcciones en dominios conocidos como bsale.cl, haulmer.com, libredte.cl, facto.cl o defontana.com. La etiqueta identifica el dominio observado en el correo y puede orientar una consulta de soporte. Si la empresa usa su propio dominio, el resultado puede aparecer sin etiqueta.",
      "La casilla pertenece a la configuración informada por el contribuyente. Para confirmar qué proveedor opera la recepción, solicita el dato al receptor. Evita construir direcciones a partir de patrones vistos en otras empresas. Copia el valor completo que aparece en el directorio y vuelve a verificarlo después de un cambio de plataforma o dominio.",
      "Una dirección compartida puede actuar como puerta de entrada para muchas empresas. Cuando el facturador procesa un adjunto, los datos del XML permiten asociar el documento a su receptor. Por eso es importante comprobar tanto la casilla como el RUT que quedó en el archivo. El asunto o el nombre del correo son referencias operativas y no sustituyen la revisión de esos campos.",
    ],
  },
  {
    title: "De la recepción de XML al Registro de Compras y Ventas",
    paragraphs: [
      "El Registro de Compras y Ventas del SII y el circuito interno de recepción cumplen funciones complementarias. Usa el RCV para contrastar los documentos disponibles según el período y los estados aplicables. Usa el XML y el proceso interno para vincular cada factura a una orden, una recepción, un centro de costo o un responsable. Resolver el enrutamiento del correo ayuda a completar ese segundo trabajo.",
      "En una revisión mensual, agrupa diferencias por causa. Un documento puede estar pendiente de recepción interna, duplicado en una bandeja, asociado a otra sociedad o ajustado por una nota de crédito. Pide la evidencia apropiada para cada causa. Si todo se agrupa como factura faltante, el equipo puede terminar solicitando reenvíos para problemas que exigen una revisión de datos.",
      "Define un responsable por cada pendiente. Facturación puede confirmar el envío y la casilla de destino. Compras puede identificar la orden y el proveedor. Recepción puede validar cantidades o entregas parciales. Contabilidad puede revisar estados y ajustes en el RCV. Si el equipo usa una casilla compartida para gestionar incidencias, organiza las respuestas por folio y documenta la resolución para evitar que varias personas pidan lo mismo.",
      "Antes de cerrar una cuenta por pagar, identifica quién aprobó la compra, qué se recibió y qué se facturó. Guarda referencias comunes entre los tres registros. Si faltan campos en la recepción, confirma el estado con la persona que recibió la mercancía. Esta comprobación reduce discusiones sobre entregas y ayuda a priorizar las diferencias que exigen respuesta del proveedor.",
    ],
  },
  {
    title: "Privacidad, origen y vigencia de la consulta",
    paragraphs: [
      "Ruka procesa el RUT ingresado para consultar el directorio DTE y puede reutilizar durante 72 horas el resultado guardado en la memoria del servicio. El historial de RUT recientes queda en este navegador y se puede borrar desde el formulario. La ficha se descarga en tu equipo. El enlace para compartir incluye el RUT, por lo que conviene usarlo solo con personas que participan en la gestión del documento.",
      "Si copias el mensaje preparado para un proveedor, revisa el destinatario y conserva solo los datos necesarios para ubicar el documento. Para investigar un incidente puedes agregar el folio y el tipo de DTE por un canal acordado. Evita adjuntar otras facturas o compartir la ficha de consulta en un canal abierto cuando corresponda a una persona natural.",
      "Usa la información para coordinar la entrega de DTE y trata los datos de contribuyentes conforme a las obligaciones de privacidad que correspondan, incluida la Ley N.º 21.719 según su vigencia. Si detectas una dirección incorrecta, solicita la revisión al titular o a su facturador. Los cambios en el registro se tramitan en el portal oficial o por los canales autorizados.",
    ],
  },
];
