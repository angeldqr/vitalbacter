// Textos del sitio. Producto de uso externo: sin afirmaciones de salud ni promesas de resultados.

export const PRECAUCIONES = [
  "Es de uso externo.",
  "Evite el contacto con los ojos.",
  "Si está en embarazo o lactancia, toma medicamentos o lo va a usar en un niño, consulte antes a su médico.",
  "No reemplaza la consulta médica. Si la molestia continúa o empeora, consulte a un profesional.",
  "Suspenda el uso si aparece irritación.",
  "Manténgase fuera del alcance de los niños. Guárdese en un lugar fresco.",
] as const;

export const FAQ = [
  {
    pregunta: "¿Qué es Vital Bacter H₂O?",
    respuesta:
      "Es una solución acuosa de plata coloidal, de uso externo, para acompañar su rutina diaria de cuidado personal. Se aplica en spray sobre la piel, el cabello y las uñas. No sustituye la consulta con un profesional de la salud.",
  },
  {
    pregunta: "¿Cómo se usa?",
    respuesta:
      "Siga las indicaciones de la etiqueta del envase. Agite antes de usar, evite el contacto con los ojos y no lo ingiera. Si tiene dudas, escríbanos por WhatsApp antes de comprar.",
  },
  {
    pregunta: "¿Puedo tomarla?",
    respuesta: "No. Es un producto de uso externo y no debe ingerirse.",
  },
  {
    pregunta: "¿Cómo pago?",
    respuesta:
      "Al confirmar el pedido se abre la pasarela segura de Wompi, donde puede pagar con Nequi, Daviplata, PSE (cuentas bancarias) o tarjeta.",
  },
  {
    pregunta: "¿Cuánto cuesta el envío?",
    respuesta:
      "El valor del envío va por cuenta del cliente. Se paga contra entrega a InterRapidísimo, al recibir el paquete, y depende de la ciudad de destino.",
  },
  { pregunta: "¿A dónde envían?", respuesta: "A toda Colombia, desde Barranquilla." },
  {
    pregunta: "¿Cómo sé que mi pedido salió?",
    respuesta:
      "Cuando el pedido se despacha, le enviamos el número de guía para que pueda rastrearlo en InterRapidísimo.",
  },
] as const;

const NCCIH = "https://www.nccih.nih.gov/health/colloidal-silver-what-you-need-to-know";
const CFR = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-D/part-310/subpart-E/section-310.548";
const CHOP = "https://www.chop.edu/pediatric-health-chat/colloidal-silver-many-risks-no-health-benefits";
const FRONTIERS = "https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2024.1440065/full";
const IJMS = "https://www.mdpi.com/1422-0067/22/13/7202";
const COCHRANE_HERIDAS = "https://www.cochrane.org/evidence/CD005486_topical-silver-treating-infected-wounds";
const COCHRANE_PIE = "https://www.cochrane.org/evidence/CD005082_silver-based-wound-dressings-and-topical-agents-containing-silver-treating-diabetic-foot-ulcers";
const LEAPER = "https://pmc.ncbi.nlm.nih.gov/articles/PMC7950978/";
const KWON = "https://pmc.ncbi.nlm.nih.gov/articles/PMC2861249/";
const PARK = "https://pmc.ncbi.nlm.nih.gov/articles/PMC3582910/";
const JAMA = "https://jamanetwork.com/journals/jamadermatology/fullarticle/2214158";

export const ENLACES = { NCCIH, CFR, CHOP, FRONTIERS, IJMS, COCHRANE_HERIDAS, COCHRANE_PIE, LEAPER, KWON, PARK, JAMA } as const;

export const FUENTES = [
  { autor: "NCCIH (NIH).", titulo: "Colloidal Silver: What You Need To Know", url: NCCIH },
  { autor: "FDA / eCFR.", titulo: "21 CFR 310.548", url: CFR },
  { autor: "Children's Hospital of Philadelphia.", titulo: "Colloidal silver: Many risks, no health benefits", url: CHOP },
  { autor: "Rodrigues AS et al. Front. Microbiol. 2024.", titulo: "Advances in silver nanoparticles", url: FRONTIERS },
  { autor: "Bruna T et al. Int. J. Mol. Sci. 2021.", titulo: "Silver Nanoparticles and Their Antibacterial Applications", url: IJMS },
  { autor: "Cochrane.", titulo: "Topical silver for treating infected wounds", url: COCHRANE_HERIDAS },
  { autor: "Cochrane.", titulo: "Silver based dressings for diabetic foot ulcers", url: COCHRANE_PIE },
  { autor: "Leaper D. Int Wound J. 2012.", titulo: "Appropriate use of silver dressings in wounds", url: LEAPER },
  { autor: "Kwon HB et al. Ann Dermatol. 2009.", titulo: "A Case of Argyria Following Colloidal Silver Ingestion", url: KWON },
  { autor: "Park SW et al. Ann Dermatol. 2013.", titulo: "Argyria of the Nail and Face", url: PARK },
  { autor: "Griffith RD et al. JAMA Dermatol. 2015.", titulo: "Colloidal Silver: Dangerous and Readily Available", url: JAMA },
] as const;
