# API รายการสินค้า
สถานะ: PROPOSED
รุ่น: v1
เจ้าของข้อเสนอ: Microservice

คำขอ: GET /api/v1/catalog/products
Request body: ไม่ส่ง
Query: available เลือกใส่ได้ รับ true หรือ false

## Fields
- `id`: string (`"pencil"`, `"ruler"`, `"eraser"`, `"sharpener"`)
- `price`: number
- `available`: boolean


## ผล query ทั้ง 4 กรณี
1. `GET /api/v1/catalog/products?available=true` -> `200 OK` คืนเฉพาะ `pencil`, `eraser`
2. `GET /api/v1/catalog/products?available=false` -> `200 OK` คืนเฉพาะ `ruler`, `sharpener`
3. `GET /api/v1/catalog/products` (ไม่ส่ง `available`) -> `200 OK` คืนครบทั้ง 4 รายการ
4. `GET /api/v1/catalog/products?available=yes` -> `400 Bad Request`เนื่องจากค่า `available` ไม่ใช่ boolean