# Auth Register API (`POST /auth/register`)

สร้างบัญชีผู้ใช้ใหม่ในระบบ โดยตรวจสอบข้อมูลขาเข้าด้วย Zod (`StandardSchemaValidationPipe`) และเข้ารหัสรหัสผ่านด้วย `bcrypt` (10 salt rounds) ก่อนบันทึกลงตาราง `users`

---

## Endpoint

- **Method:** `POST`
- **Path:** `/auth/register`
- **Full URL (Local):** `http://localhost:8000/auth/register`
- **Auth Required:** No
- **Status:** `Implemented`
- **Architecture Flow:** `AuthController` → `AuthService` → `UserService` (`HashService`) → `UserRepository` (`PrismaService`)

---

## Headers

| Header | Value | Required |
| --- | --- | --- |
| `Content-Type` | `application/json` | Yes |

---

## Request Body

| Field | Type | Required | Validation / Rules |
| --- | --- | --- | --- |
| `email` | `string` | Yes | จำเป็นต้องระบุ และต้องเป็นรูปแบบอีเมลที่ถูกต้อง (ระบบจะ `trim()` และแปลงเป็นตัวพิมพ์เล็กอัตโนมัติ) |
| `password` | `string` | Yes | จำเป็นต้องระบุ, ตัดช่องว่างหัว-ท้าย (`trim()`), ความยาว `8` – `128` ตัวอักษร และใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข หรืออักขระพิเศษ (ห้ามเว้นวรรค) |

> [!NOTE]
> ฟิลด์อื่น ๆ ที่ไม่ได้กำหนดใน schema จะถูกตัดออกอัตโนมัติ

### Example Request

```json
{
  "email": "anya@example.com",
  "password": "Password123!"
}
```

```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "anya@example.com",
    "password": "Password123!"
  }'
```

---

## Responses

### `201 Created` — สมัครสมาชิกสำเร็จ

คืนค่าข้อมูลผู้ใช้ที่สร้างใหม่ภายใต้ key `data` (โดยไม่คืน `passwordHash`)

```json
{
  "data": {
    "id": "01937f4b-8c12-7a34-9b10-123456789abc",
    "email": "anya@example.com",
    "displayName": null,
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:20:00.000Z",
    "updatedAt": "2026-12-01T05:20:00.000Z"
  }
}
```

| Field | Type | Description |
| --- | --- | --- |
| `data` | `object` | ข้อมูลผู้ใช้ที่สร้างใหม่ |
| `data.id` | `string (UUID v7)` | รหัสผู้ใช้ (Primary Key) |
| `data.email` | `string` | อีเมลที่ใช้สมัคร (Unique) |
| `data.displayName` | `string \| null` | ชื่อที่แสดงผล |
| `data.bio` | `string \| null` | คำแนะนำตัว |
| `data.profileImageUrl` | `string \| null` | URL รูปโปรไฟล์ |
| `data.coverImageUrl` | `string \| null` | URL รูปหน้าปก |
| `data.createdAt` | `string (ISO 8601)` | เวลาที่สร้าง |
| `data.updatedAt` | `string (ISO 8601)` | เวลาที่อัปเดตล่าสุด |

---

### `400 Bad Request` — ข้อมูล Request Body ไม่ผ่าน Validation

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "detail": [
      { "field": "email", "message": "Invalid email address" },
      { "field": "password", "message": "Password must be at least 8 characters" }
    ]
  }
}
```

---

### `400 Bad Request` — Invalid JSON (รูปแบบ JSON ไม่ถูกต้อง)

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Invalid JSON payload"
  }
}
```

---

### `409 Conflict` — อีเมลซ้ำในระบบ

```json
{
  "error": {
    "code": "EMAIL_ALREADY_EXISTS",
    "message": "Email already exists"
  }
}
```

---

### `500 Internal Server Error` — เกิดข้อผิดพลาดที่ไม่คาดคิดในระบบ

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred"
  }
}
```
