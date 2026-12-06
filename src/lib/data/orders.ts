import type { PublicOrderStatus } from "@/lib/contracts";

/** Estado público de un pedido. Si llega transactionId (retorno de Wompi), concilia contra la API de Wompi. */
export async function getOrderStatus(reference: string, transactionId?: string): Promise<PublicOrderStatus | null> {
  void reference;
  void transactionId;
  throw new Error("getOrderStatus: pendiente de implementar");
}
