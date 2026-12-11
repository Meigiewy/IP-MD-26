
# Week 7 Auth Demo Contract

## 1. Contract Information

| Item | Detail |
|---|---|
| Contract Name | Week 7 Auth Demo |
| Version | v1 |
| Status | PROPOSED |
| Purpose | ใช้ทดลองการทำงานของ Authentication และ Authorization |
| Scope | ใช้สำหรับทดลองในชั้นเรียนเท่านั้น |

## 2. Endpoints

### 2.1 Get Products

- **Method:** `GET`
- **Path:** `/api/v1/week7/demo/products`

**Success Response (200 OK)**

```json
{
  "data": [
    {
      "id": "res-201",
      "code": "ADP-USB-C-01",
      "name": "USB-C Adapter"
    },
    {
      "id": "res-202",
      "code": "KBD-WL-02",
      "name": "Wireless Keyboard"
    }
  ]
}
```

### 2.2 Get Admin Audit

- **Method:** `GET`
- **Path:** `/api/v1/week7/demo/admin/audit`

**Success Response (200 OK)**

```json
{
  "data": {
    "allowed": true
  }
}
```

## 3. Error Responses

### 401 Unauthorized

กรณีไม่มี Cookie หรือใช้ Session ที่ระบบไม่รู้จัก

```json
{
  "error": {
    "code": "UNAUTHENTICATED"
  }
}
```

### 403 Forbidden

กรณีผู้ใช้เข้าสู่ระบบได้แล้ว แต่ไม่มีสิทธิ์เข้าดูข้อมูล Admin Audit

```json
{
  "error": {
    "code": "FORBIDDEN"
  }
}
```

## 4. Mock Sessions

| Session ID | User ID | Role |
|---|---|---|
| `week7-test-buyer` | `buyer-01` | `buyer` |
| `week7-test-admin` | `admin-01` | `admin` |

## 5. Authorization Rules

- ต้องมี Session ที่ถูกต้องก่อนจึงจะเข้าใช้งานได้
- Buyer สามารถดูรายการสินค้าได้
- Admin สามารถดูรายการสินค้าและข้อมูล Admin Audit ได้
- Buyer ไม่สามารถดูข้อมูล Admin Audit ได้

## 6. Notes

- ไม่ใช้ Role ที่ส่งมาจาก Client เป็นตัวตัดสินสิทธิ์
- ไม่ส่งข้อมูล Audit ให้ผู้ใช้ที่ไม่มีสิทธิ์
- ใช้ Mock Session สำหรับทดลองในชั้นเรียนเท่านั้น
- เอกสารนี้ยังอยู่ในสถานะ PROPOSED และยังไม่ใช่ Contract ที่ได้รับการอนุมัติ
