// Clases compartidas del sitio público (reemplazan a .titular, .enlace, .legal y .prosa).

export const titulo = "font-heading text-4xl leading-[1.1] text-balance text-ambar sm:text-5xl";

export const enlace =
  "font-semibold text-agua-profundo underline decoration-1 underline-offset-[0.2em] hover:decoration-2";

/** Texto largo con subtítulos, listas, enlaces y listas de definición (páginas legales y editoriales). */
export const prosa = [
  "max-w-[68ch]",
  "[&_h2]:mt-10 [&_h2]:font-heading [&_h2]:text-[1.65rem] [&_h2]:leading-tight [&_h2]:text-ambar",
  "[&_h3]:mt-6 [&_h3]:font-bold",
  "[&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li+li]:mt-2",
  "[&_a]:font-semibold [&_a]:text-agua-profundo [&_a]:underline [&_a]:underline-offset-[0.2em] [&_a:hover]:decoration-2",
  "[&_dl]:mt-4 [&_dt]:font-bold [&_dd]:mb-3",
].join(" ");
