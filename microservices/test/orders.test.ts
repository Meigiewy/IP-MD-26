
import { afterEach, beforeEach, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/db/schema";
import { db } from "../src/db/client";
import {
  cancelOrder,
  createOrder,
  getOrder,
} from "../src/orders";
import { orders, orderItems, products } from "../src/db/schema";

let sqlite: Database;
let testDb: typeof db;

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  testDb = drizzle(sqlite, { schema });

  sqlite.exec(`
    CREATE TABLE products (
      id TEXT PRIMARY KEY NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE orders (
      id TEXT PRIMARY KEY NOT NULL,
      owner_id TEXT NOT NULL,
      status TEXT DEFAULT 'pending' NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE order_items (
      id TEXT PRIMARY KEY NOT NULL,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      product_name_snapshot TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);
});

afterEach(() => {
  sqlite.close();
});

function addProduct(
  id = "product-01",
  name = "Sample notebook",
  priceCents = 12900,
) {
  testDb.insert(products)
    .values({
      id,
      sku: id,
      name,
      priceCents,
      createdAt: new Date(),
    })
    .run();
}

// 1. สร้าง Order สำเร็จและเก็บ Snapshot
test("1: สร้างสำเร็จและชื่อกับราคาเดิมไม่เปลี่ยน", () => {
  addProduct("product-01", "Sample notebook", 12900);

  const result = createOrder("buyer-01", "product-01", 2, testDb);

  testDb.update(products)
    .set({
      name: "New notebook",
      priceCents: 14900,
    })
    .where(eq(products.id, "product-01"))
    .run();

  const order = getOrder("buyer-01", result.orderId, testDb);

  expect(order.items[0]?.productNameSnapshot).toBe("Sample notebook");
  expect(order.items[0]?.unitPriceCents).toBe(12900);
  expect(order.totalCents).toBe(25800);
});

// 2. จำนวนสินค้า 1 และ 5 สร้างได้
test("2: จำนวน 1 สร้างได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);

  expect(result.status).toBe("pending");
  expect(result.quantity).toBe(1);
  expect(result.totalCents).toBe(12900);
  expect(testDb.select().from(orders).all().length).toBe(1);
  expect(testDb.select().from(orderItems).all().length).toBe(1);
});

test("2: จำนวน 5 สร้างได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 5, testDb);

  expect(result.quantity).toBe(5);
  expect(result.totalCents).toBe(64500);
});

// 3. ปฏิเสธจำนวนสินค้าที่ไม่ถูกต้อง
test("3: จำนวน 0 ถูกปฏิเสธ", () => {
  addProduct();

  expect(() =>
    createOrder("buyer-01", "product-01", 0, testDb),
  ).toThrow("Quantity must be an integer between 1 and 5");

  expect(testDb.select().from(orders).all().length).toBe(0);
});

test("3: จำนวน 6 ถูกปฏิเสธ", () => {
  addProduct();

  expect(() =>
    createOrder("buyer-01", "product-01", 6, testDb),
  ).toThrow("Quantity must be an integer between 1 and 5");

  expect(testDb.select().from(orders).all().length).toBe(0);
});

test("3: จำนวน -1 ถูกปฏิเสธ", () => {
  addProduct();

  expect(() =>
    createOrder("buyer-01", "product-01", -1, testDb),
  ).toThrow("Quantity must be an integer between 1 and 5");

  expect(testDb.select().from(orders).all().length).toBe(0);
});

test("3: จำนวน 1.5 ถูกปฏิเสธ", () => {
  addProduct();

  expect(() =>
    createOrder("buyer-01", "product-01", 1.5, testDb),
  ).toThrow("Quantity must be an integer between 1 and 5");

  expect(testDb.select().from(orders).all().length).toBe(0);
});

// 4. ไม่พบสินค้า
test("4: ไม่พบสินค้า", () => {
  expect(() =>
    createOrder("buyer-01", "unknown-product", 1, testDb),
  ).toThrow("Product not found");

  expect(testDb.select().from(orders).all().length).toBe(0);
});

// 5. ใช้ข้อมูลสินค้าจาก Database ไม่ใช่ Client
test("5: ใช้ชื่อและราคาจาก Database ไม่ใช่ Client", () => {
  addProduct("product-01", "Sample notebook", 12900);

  const result = createOrder("buyer-01", "product-01", 2, testDb);

  const order = getOrder("buyer-01", result.orderId, testDb);

  expect(order.items[0]?.productNameSnapshot).toBe("Sample notebook");
  expect(order.items[0]?.unitPriceCents).toBe(12900);
  expect(order.totalCents).toBe(25800);
});

// 6. การอ่าน Order
test("6: เจ้าของอ่าน Order ของตัวเองได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);
  const order = getOrder("buyer-01", result.orderId, testDb);

  expect(order.ownerId).toBe("buyer-01");
  expect(order.status).toBe("pending");
});

test("6: คนอื่นอ่าน Order ไม่ได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);

  expect(() =>
    getOrder("buyer-02", result.orderId, testDb),
  ).toThrow("Order not found");
});

// 7. เจ้าของยกเลิก Pending ได้
test("7: เจ้าของยกเลิก pending ได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);
  const cancelled = cancelOrder("buyer-01", result.orderId, testDb);

  expect(cancelled.status).toBe("cancelled");

  const order = getOrder("buyer-01", result.orderId, testDb);
  expect(order.status).toBe("cancelled");
});

// 8. คนอื่นยกเลิกไม่ได้
test("8: คนอื่นยกเลิกไม่ได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);

  expect(() =>
    cancelOrder("buyer-02", result.orderId, testDb),
  ).toThrow("Order not found");

  expect(
    getOrder("buyer-01", result.orderId, testDb).status,
  ).toBe("pending");
});

// 9. สถานะ Confirmed ยกเลิกไม่ได้
test("9: สถานะ confirmed ยกเลิกไม่ได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);

  testDb.update(orders)
    .set({ status: "confirmed" })
    .where(eq(orders.id, result.orderId))
    .run();

  expect(() =>
    cancelOrder("buyer-01", result.orderId, testDb),
  ).toThrow("Only pending orders can be cancelled");
});

// 10. สถานะ Cancelled ยกเลิกซ้ำไม่ได้
test("10: สถานะ cancelled ยกเลิกซ้ำไม่ได้", () => {
  addProduct();

  const result = createOrder("buyer-01", "product-01", 1, testDb);

  cancelOrder("buyer-01", result.orderId, testDb);

  expect(() =>
    cancelOrder("buyer-01", result.orderId, testDb),
  ).toThrow("Only pending orders can be cancelled");
});

// 11. บันทึกรายการไม่สำเร็จ ต้อง Rollback
test("11: บันทึกรายการไม่สำเร็จ ต้อง rollback", () => {
  addProduct();

  sqlite.exec(`
    CREATE TRIGGER fail_order_item
    BEFORE INSERT ON order_items
    BEGIN
      SELECT RAISE(ABORT, 'Cannot insert order item');
    END;
  `);

  expect(() =>
    createOrder("buyer-01", "product-01", 1, testDb),
  ).toThrow();

  expect(testDb.select().from(orders).all().length).toBe(0);
  expect(testDb.select().from(orderItems).all().length).toBe(0);
});
