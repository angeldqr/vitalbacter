// Capturas de comentarios de clientes con nombres y fotos ocultos. Se usan mientras el panel no tenga reseñas publicadas.
export type ResenaEstatica = { src: string; width: number; height: number; alt: string };

export const RESENAS_ESTATICAS: ResenaEstatica[] = [
  { src: "/images/resenas/resena-03.webp", width: 319, height: 405, alt: "Dos comentarios de clientes en Facebook: uno agradece el envío puntual y otro cuenta que recibió el pedido a tiempo." },
  { src: "/images/resenas/resena-05.webp", width: 526, height: 150, alt: "Comentario de un cliente en Facebook que agradece la seriedad y la puntualidad en la entrega." },
  { src: "/images/resenas/resena-06.webp", width: 528, height: 231, alt: "Publicación de un cliente en Facebook que confirma que recibió el pedido y agradece la puntualidad." },
  { src: "/images/resenas/resena-01.webp", width: 536, height: 222, alt: "Comentario de un cliente en Facebook que felicita al vendedor y recomienda el producto." },
  { src: "/images/resenas/resena-02.webp", width: 529, height: 207, alt: "Comentario de un cliente en Facebook que felicita al vendedor por la calidad del producto." },
  { src: "/images/resenas/resena-04.webp", width: 515, height: 66, alt: "Comentario de un cliente en Facebook: «Buen producto»." },
  { src: "/images/resenas/resena-07.webp", width: 760, height: 365, alt: "Grupo cerrado de clientes en Facebook, con 841 miembros, y un comentario de un cliente sobre el producto." },
];
