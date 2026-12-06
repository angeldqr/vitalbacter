import { inArray } from "drizzle-orm";
import type { CheckoutInput } from "../contracts";
import { calculateOrder } from "../domain/cart";
import { createReference } from "../domain/reference";
import { buildCheckoutUrl, checkoutConfiguration } from "../wompi/client";
import { orderItems, orders, products } from "./schema";
import { writeTransaction } from "./transaction";

export async function insertPendingOrder(input: CheckoutInput) {
  checkoutConfiguration();
  return writeTransaction(async (tx) => {
    const catalog = await tx.select().from(products).where(inArray(products.id, input.lines.map((line) => line.productId)));
    const { items, totalCop } = calculateOrder(input.lines, catalog);
    const reference = createReference();
    const checkoutUrl = buildCheckoutUrl(reference, totalCop, input);
    const [order] = await tx.insert(orders).values({
      reference, status: "pending", firstName: input.firstName, lastName: input.lastName,
      idNumber: input.idNumber, email: input.email, phone: input.phone,
      department: input.department, city: input.city, address: input.address, notes: input.notes,
      subtotalCop: totalCop, totalCop, dataConsentAt: new Date(),
    }).returning({ id: orders.id });
    await tx.insert(orderItems).values(items.map((item) => ({ ...item, orderId: order.id })));
    return { reference, checkoutUrl };
  });
}
