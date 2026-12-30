import { json } from "@sveltejs/kit";
import { findMockProduct } from "../../../../lib/week8/mockCatalog";

export async function POST({ request }) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return json(
      { message: "ข้อมูลที่ส่งมาไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("productId" in body) ||
    !("quantity" in body)
  ) {
    return json(
      { message: "กรุณาระบุสินค้าและจำนวน" },
      { status: 422 },
    );
  }

  const { productId, quantity } = body;

  if (
    typeof productId !== "string" ||
    !Number.isInteger(quantity) ||
    typeof quantity !== "number" ||
    quantity < 1 ||
    quantity > 99
  ) {
    return json(
      { message: "สินค้า หรือจำนวนไม่ถูกต้อง" },
      { status: 422 },
    );
  }

  const product = findMockProduct(productId);

  if (!product) {
    return json(
      { message: "ไม่พบสินค้าที่เลือก" },
      { status: 422 },
    );
  }

  const total = product.price * quantity;

  return json(
    {
      orderId: `mock-${Date.now()}`,
      orderStatus: "pending",
      paymentStatus: "unpaid",
      product: {
        id: product.id,
        name: product.name,
        price: product.price,
      },
      quantity,
      lineTotal: total,
      total,
    },
    { status: 201 },
  );
}
