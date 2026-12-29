import { and, eq } from "drizzle-orm";
import { db } from "./db/client";
import { orderItems, orders, products } from "./db/schema";

export function createOrder(
  actorId: string,
  productId: string,
  quantity: number,
  database = db,
) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
    throw new Error("Quantity must be an integer between 1 and 5");
  }

  return database.transaction((tx) => {
    const product = tx
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .get();

    if (!product) {
      throw new Error("Product not found");
    }

    const orderId = crypto.randomUUID();

    tx.insert(orders)
      .values({
        id: orderId,
        ownerId: actorId,
        status: "pending",
        createdAt: new Date(),
      })
      .run();

    tx.insert(orderItems)
      .values({
        id: crypto.randomUUID(),
        orderId,
        productId: product.id,
        productNameSnapshot: product.name,
        unitPriceCents: product.priceCents,
        quantity,
      })
      .run();

    return {
      orderId,
      ownerId: actorId,
      status: "pending",
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity,
      totalCents: product.priceCents * quantity,
    };
  });
}

export function getOrder(actorId: string, orderId: string, database = db) {
  const order = database
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
    .get();

  if (!order) {
    throw new Error("Order not found");
  }

  const items = database
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .all();

  const totalCents = items.reduce(
    (total, item) => total + item.unitPriceCents * item.quantity,
    0,
  );

  return {
    ...order,
    items,
    totalCents,
  };
}

export function cancelOrder(actorId: string, orderId: string, database = db) {
  const order = database
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
    .get();

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status !== "pending") {
    throw new Error("Only pending orders can be cancelled");
  }

  database.update(orders)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.ownerId, actorId),
        eq(orders.status, "pending"),
      ),
    )
    .run();

  return {
    ...order,
    status: "cancelled",
  };
}
