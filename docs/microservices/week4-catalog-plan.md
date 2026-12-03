
## 1. วิธีเรียก API
- **Method:** `GET`
- **Path:** `/api/v1/catalog/products`
- **Query:** `available` มีค่าเป็น Boolean ได้แก่ `true` หรือ `false`

## 2. Request Flow

```text
Client
  |
  | GET Request
  v
API Endpoint
/api/v1/catalog/products
  |
  v
ตรวจสอบ Query Parameter
available
  |
  v
ตรวจสอบว่าเป็น Boolean หรือไม่
  |
  +----------------------+
  |                      |
  v                      v
ถูกต้อง                 ไม่ถูกต้อง
  |                      |
  v                      v
200 OK                400 Bad Request
  |                      |
  v                      v
ส่งข้อมูลสินค้า       แจ้งข้อผิดพลาด
ตามเงื่อนไข
```

## 3. รูปแบบ Response

### 3.1 กรณีสำเร็จ (200 OK)

เมื่อเรียก API ด้วย Query ที่ถูกต้อง ระบบจะส่งข้อมูลสินค้ากลับมา ประกอบด้วย

- `id` : รหัสสินค้า
- `price` : ราคาสินค้า
- `available` : สถานะความพร้อมจำหน่าย

ผลลัพธ์ที่ได้รับ:
- `available=true` แสดงสินค้า pencil และ eraser
- `available=false` แสดงสินค้า ruler และ sharpener
- ไม่ส่ง `available` แสดงสินค้าทั้ง 4 รายการ

### 3.2 กรณีส่งค่าผิด (400 Bad Request)

เมื่อส่งค่า Query ที่ไม่ใช่ Boolean เช่น `available=yes` ระบบจะปฏิเสธคำขอและส่งสถานะ 400 Bad Request พร้อมแจ้งข้อผิดพลาดว่า ค่า available ต้องเป็น Boolean (`true` หรือ `false`) เท่านั้น

## 4. ตารางผลที่คาดหวัง

| ลำดับ | Query             | Status Code     | ผลลัพธ์ที่คาดหวัง     |
| --- | ----------------- | --------------- | ---------------- |
| 1   | `available=true`  | 200 OK          | pencil, eraser   |
| 2   | `available=false` | 200 OK          | ruler, sharpener |
| 3   | ไม่ส่ง `available`  | 200 OK          | สินค้าทั้ง 4 รายการ  |
| 4   | `available=yes`   | 400 Bad Request | แจ้งข้อผิดพลาด      |
| 5   | `available=1`     | 400 Bad Request | แจ้งข้อผิดพลาด      |
