# Week 8 — Checkpoint record

- ผู้เรียน: น้ำเหมย
- Branch: `week8-orders`
- สภาพแวดล้อม: Bun v1.4.2 บน Linux

## คำสั่งที่ใช้ตรวจสอบ

- `bun test test/orders.test.ts`
- `bun test test/orders.test.ts src/db/schema.test.ts`
- `bun run check`

## ผลการทดสอบจริง

- Order Service ผ่านครบ 16 tests
- Schema tests ผ่านครบ 4 tests
- การตรวจทั้งโปรเจกต์ผ่านครบ 39 tests
- ไม่พบ Tests ที่ไม่ผ่าน

- จำนวน Tests ทั้งโปรเจกต์: 39
- ผ่าน: 39
- ไม่ผ่าน: 0

## กรณีที่ตรวจ

| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | B ขอให้ยกเลิก Order ของ A ที่มีสถานะ pending | ปฏิเสธและสถานะไม่เปลี่ยน | ระบบปฏิเสธด้วย Order not found และสถานะยังเป็น pending | ผ่าน |

## ข้อจำกัด

ผลตรวจครอบคลุม Service และฐานข้อมูลด้วยข้อมูลจำลอง
ยังไม่ได้ยืนยัน API หรือการเข้าสู่ระบบจริง

## Test ที่เกี่ยวข้อง

ไฟล์ `test/orders.test.ts`

Test: `8: คนอื่นยกเลิกไม่ได้`