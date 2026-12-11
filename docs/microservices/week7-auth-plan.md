
# Week 7: Authentication & Authorization Plan

## 1. Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/week7/demo/products` | ดูรายการสินค้า |
| GET | `/api/v1/week7/demo/admin/audit` | ดูข้อมูลสำหรับ Admin |

## 2. Authentication & Authorization Cases

| Endpoint | Case | Expected Status | Response Body | Data Forbidden to Return |
|---|---|---:|---|---|
| Products | No cookie | 401 | `UNAUTHENTICATED` | Product data |
| Products | Unknown session | 401 | `UNAUTHENTICATED` | Product data |
| Products | Buyer | 200 | รายการสินค้า | Admin Audit data |
| Products | Admin | 200 | รายการสินค้า | Admin Audit data |
| Admin Audit | No cookie | 401 | `UNAUTHENTICATED` | Audit data |
| Admin Audit | Unknown session | 401 | `UNAUTHENTICATED` | Audit data |
| Admin Audit | Buyer | 403 | `FORBIDDEN` | Audit data |
| Admin Audit | Admin | 200 | `{ "data": { "allowed": true } }` | ข้อมูลอื่นที่ไม่ได้รับอนุญาต |

## 3. Individual Explanation

Buyer ที่มี Session ถูกต้องจะผ่าน Authentication เพราะระบบตรวจสอบได้ว่าเป็นใคร แต่เมื่อขอเข้าดู Admin Audit ระบบจะตรวจสอบสิทธิ์อีกครั้ง และพบว่า Buyer มี Role เป็น buyer ไม่ใช่ admin จึงไม่มีสิทธิ์ดูข้อมูลส่วนนี้ ระบบจึงตอบกลับเป็น `403 Forbidden`

## 4. Mock Session

| Session ID | User ID | Role |
|---|---|---|
| `week7-test-buyer` | `buyer-01` | `buyer` |
| `week7-test-admin` | `admin-01` | `admin` |
