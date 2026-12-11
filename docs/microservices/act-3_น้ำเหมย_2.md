#  Act 3: Authentication and Authorization

> **ชื่อเล่น:** น้ำเหมย  
> **เลขที่:** 2  
> **Branch:** `week7-microservice`

---

## 1. Test Authentication

**คำสั่งที่ใช้**

```bash
bun test test/auth.test.ts
```

**ผลลัพธ์:** ผ่านทั้งหมด 4 Tests

---

## 2. Check Project

**คำสั่งที่ใช้**

```bash
bun run check
```

**ผลลัพธ์:** ผ่านทั้งหมด ไม่มีข้อผิดพลาด

---

## 3. HTTP API Testing

### Case 1: ไม่ส่ง Cookie

- **Expected:** `401 Unauthorized`
- **Actual:** `401 Unauthorized`
- **Status:**  PASS

```http
HTTP/1.1 401 Unauthorized

{"error":{"code":"UNAUTHENTICATED"}}
```

### Case 2: Buyer เข้าถึง Products

- **Expected:** `200 OK`
- **Actual:** `200 OK`
- **Status:**  PASS

```http
HTTP/1.1 200 OK

{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}
```

### Case 3: Buyer เข้าถึง Admin Audit

- **Expected:** `403 Forbidden`
- **Actual:** `403 Forbidden`
- **Status:**  PASS

```http
HTTP/1.1 403 Forbidden

{"error":{"code":"FORBIDDEN"}}
```

### Case 4: Admin เข้าถึง Admin Audit

- **Expected:** `200 OK`
- **Actual:** `200 OK`
- **Status:**  PASS

```http
HTTP/1.1 200 OK

{"data":{"allowed":true}}
```

---

## 4. สรุปผลการทดสอบ

| รายการ | ผลลัพธ์ | สถานะ |
|---|---|---|
| ไม่ส่ง Cookie | 401 | PASS |
| Buyer → Products | 200 | PASS |
| Buyer → Admin Audit | 403 | PASS |
| Admin → Admin Audit | 200 | PASS |

**สรุป:** การทดสอบ Authentication และ Authorization ผ่านครบทั้ง 4 กรณี

- ระบบตรวจสอบ Session ก่อนอนุญาตให้เข้าถึง API
- Buyer เข้าถึง Products ได้
- Buyer ไม่มีสิทธิ์เข้าถึง Admin Audit
- Admin สามารถเข้าถึง Admin Audit ได้

> **ผลการทดสอบ Act 3: PASS**