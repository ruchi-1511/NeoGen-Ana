# Sign Up Page — API Reference

**Route:** `/signup`  
**Auth required:** No

---

## API Call

### POST `/auth/registration`

Registers a new hospital or doctor account.

**Request Body:**
```json
{
  "type": "hospital",
  "email": "admin@hospital.com",
  "password": "securepassword",
  "firstName": "John",
  "lastName": "Doe",
  "userName": "johndoe",
  "package": "basic"
}
```

**Field Details:**

| Field | Type | Values | Required |
|-------|------|--------|----------|
| `type` | string | `"hospital"` or `"doctor"` | Yes |
| `email` | string | Valid email | Yes |
| `password` | string | Min length enforced by client | Yes |
| `firstName` | string | — | Yes |
| `lastName` | string | — | Yes |
| `userName` | string | — | Yes |
| `package` | string | `"basic"` or `"advanced"` | Yes |

**Success Response (`code: 2000`):**
```json
{
  "code": 2000,
  "messageKey": "success",
  "data": { ... }
}
```

**User Already Exists (`code: 4000`):**
```json
{
  "code": 4000,
  "messageKey": "User already exists"
}
```

---

## Notes

- After successful registration, redirect to `/login` page.
- Terms and Conditions acceptance is a frontend-only validation (not sent to API).
- Package `"basic"` or `"advanced"` is selected by user at signup time.
