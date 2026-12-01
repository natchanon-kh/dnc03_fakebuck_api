# Auth Login API (`POST /auth/login`)

เข้าสู่ระบบด้วย `email` และ `password` เพื่อรับ JWT Access Token สำหรับยืนยันตัวตนในคำขอถัดไป

---

## Endpoint

- **Method:** `POST`
- **Path:** `/auth/login`
- **Full URL (Local):** `http://localhost:8000/auth/login`
- **Auth Required:** No
- **Status:** `Implemented`
- **Architecture Flow:** `AuthController` → `AuthService` (`JwtService`) → `UserService` (`HashService`) → `UserRepository` (`PrismaService`)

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
| `password` | `string` | Yes | จำเป็นต้องระบุ, ตัดช่องว่างหัว-ท้าย (`trim()`), และต้องไม่เป็นค่าว่าง |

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
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "anya@example.com",
    "password": "Password123!"
  }'
```

---

## Responses

### `200 OK` — เข้าสู่ระบบสำเร็จ

คืนค่า `accessToken` (JWT) และข้อมูลผู้ใช้ภายใต้ key `data` (โดยไม่คืน `passwordHash`)

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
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
}
```

| Field | Type | Description |
| --- | --- | --- |
| `data` | `object` | ผลลัพธ์การเข้าสู่ระบบ |
| `data.accessToken` | `string (JWT)` | Token สำหรับแนบใน header `Authorization: Bearer <token>` |
| `data.user` | `object` | ข้อมูลผู้ใช้ (`PublicUser`) |

---

### `400 Bad Request` — ข้อมูล Request Body ไม่ผ่าน Validation

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "detail": [
      { "field": "email", "message": "Invalid email address" },
      { "field": "password", "message": "Password is required" }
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

### `401 Unauthorized` — อีเมลหรือรหัสผ่านไม่ถูกต้อง

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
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
