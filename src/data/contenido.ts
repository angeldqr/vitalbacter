// Textos del sitio. Fuente: docs/contenido.md. Tono prudente: sin promesas de cura.

export const USOS = [
  {
    clave: "garganta",
    pestana: "Garganta",
    titulo: "Gárgaras y buches",
    texto:
      "Dos aplicaciones del spray en la garganta, o 5 ml diluidos en 20 ml de agua para hacer gárgaras, hasta 3 veces al día. Escupa después; no la trague.",
  },
  { clave: "piel", pestana: "Piel", titulo: "Piel (uso externo)", texto: "Rociar 2 o 3 veces al día sobre la zona, o aplicar con una gasa humedecida." },
  { clave: "cabello", pestana: "Cabello", titulo: "Cabello", texto: "Añadir de 5 a 10 ml al shampoo en cada lavado." },
  {
    clave: "unas",
    pestana: "Uñas",
    titulo: "Uñas",
    texto: "Tras lavar y secar bien la uña, aplicar con gotero o atomizador y dejar secar, a diario.",
  },
  { clave: "frutas", pestana: "Frutas y verduras", titulo: "Frutas y verduras", texto: "5 ml por litro de agua; dejar en remojo 2 minutos." },
] as const;

export const PRECAUCIONES = [
  "No reemplaza la consulta médica. Si los síntomas continúan o empeoran, consulte a un profesional de la salud.",
  "No ingerir.",
  "El consumo de plata por vía oral puede causar argiria: una coloración gris azulada de la piel que suele ser permanente.",
  "La plata puede reducir la absorción de algunos medicamentos (por ejemplo, ciertos antibióticos y la levotiroxina). Si toma medicamentos, consulte a su médico antes de usarlo.",
  "Embarazo, lactancia y niños: consultar al médico antes de usarlo.",
  "Suspender el uso si aparece irritación.",
  "Manténgase fuera del alcance de los niños. No requiere refrigeración.",
] as const;

export const FAQ = [
  {
    pregunta: "¿La plata coloidal cura infecciones?",
    respuesta:
      "No hay estudios suficientes que demuestren que la plata coloidal cure enfermedades, y las autoridades sanitarias de Estados Unidos (FDA) no la reconocen como tratamiento. Úsela como producto de uso externo y de higiene, y consulte al médico ante cualquier infección.",
  },
  {
    pregunta: "¿Puedo tomarla?",
    respuesta:
      "No. El fabricante indica uso externo y gárgaras sin tragar. Tomar plata de forma repetida puede causar argiria.",
  },
  {
    pregunta: "¿Cómo pago?",
    respuesta:
      "Al confirmar el pedido se abre la pasarela segura de Wompi, donde puede pagar con Nequi, Daviplata, PSE (cuentas bancarias) o tarjeta.",
  },
  {
    pregunta: "¿Cuánto cuesta el envío?",
    respuesta:
      "El envío se hace por InterRapidísimo y el flete se paga contra entrega, al recibir el paquete. El valor depende de la ciudad de destino.",
  },
  { pregunta: "¿A dónde envían?", respuesta: "A toda Colombia, desde Barranquilla." },
  {
    pregunta: "¿Cómo sé que mi pedido salió?",
    respuesta:
      "Cuando el pedido se despacha, le enviamos el número de guía para que pueda rastrearlo en InterRapidísimo.",
  },
] as const;

export const FUENTES = [
  {
    titulo: "NCCIH (Institutos Nacionales de Salud de EE. UU.): Colloidal Silver: What You Need To Know",
    url: "https://www.nccih.nih.gov/health/colloidal-silver",
  },
  {
    titulo: "Mayo Clinic: Colloidal silver supplements: Are they safe?",
    url: "https://www.mayoclinic.org/healthy-lifestyle/consumer-health/expert-answers/antibiotics/faq-20058061",
  },
  {
    titulo: "FDA: regla final de 1999 sobre productos de venta libre con plata coloidal (21 CFR 310.548)",
    url: "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-D/part-310/subpart-E/section-310.548",
  },
  {
    titulo: "INVIMA: alerta sanitaria por producto fraudulento con plata coloidal",
    url: "https://www.invima.gov.co/alertas-sanitarias/producto-fraudulento-yaku-plata-coloidal",
  },
  {
    titulo: "INVIMA: productos fraudulentos promocionados para prevenir o tratar COVID-19",
    url: "https://www.invima.gov.co/alertas-sanitarias/productos-fraudulentos-promocionados-para-prevenir-o-tratar-covid-19",
  },
] as const;
