// Textos del sitio. Fuente: docs/contenido.md. Tono positivo, sin prometer curas de enfermedades.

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
  "Es de uso externo: no se ingiere. En gárgaras y buches, escupa después.",
  "Si está en embarazo o lactancia, toma medicamentos o lo va a usar en un niño, consulte antes a su médico.",
  "No reemplaza la consulta médica. Si una molestia continúa o empeora, consulte a un profesional.",
  "Suspenda el uso si aparece irritación.",
  "Manténgase fuera del alcance de los niños. No requiere refrigeración.",
] as const;

export const FAQ = [
  {
    pregunta: "¿Para qué sirve Vital Bacter?",
    respuesta:
      "Es agua con plata iónica y coloidal para el cuidado externo. Según el fabricante, ayuda a mantener limpia la piel con tendencia al acné, calma la irritación después de afeitarse, sirve para gárgaras y buches, para el cuero cabelludo y las uñas, y para desinfectar frutas y verduras.",
  },
  {
    pregunta: "¿En cuánto tiempo se ven resultados?",
    respuesta:
      "Depende de cada persona y de la constancia. Muchos de nuestros clientes cuentan que notaron cambios en la piel en pocos días de uso diario.",
  },
  {
    pregunta: "¿Puedo tomarla?",
    respuesta: "No. Es un producto de uso externo. En gárgaras y buches se escupe después, sin tragar.",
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
    titulo: "Revisión 2024: apósitos comerciales con plata, estudios de laboratorio y clínicos en heridas crónicas y quemaduras",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11429284/",
  },
  {
    titulo: "Revisión 2023: efecto beneficioso de los apósitos con plata y nanopartículas de plata en la cicatrización",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9864212/",
  },
  {
    titulo: "Revisión sistemática 2021: nanopartículas de oro y plata en el tratamiento del acné (Journal of Drugs in Dermatology)",
    url: "https://pubmed.ncbi.nlm.nih.gov/34076399/",
  },
] as const;
