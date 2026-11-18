# Forgot Password Page — API Reference

**Route:** `/forgot-password`  
**Auth required:** No

---

## API Call

### POST `/auth/forgotPassword`

Sends a password reset link to the given email address.

**Request Body:**
```json
{
  "email": "admin@hospital.com"
}
```

**Success Response (`code: 2000`):**
```json
{
  "code": 2000,
  "messageKey": "success",
  "data": null
}
```

**Failure Response (email not found):**
```json
{
  "code": 4001,
  "messageKey": "No account found"
}
```

---

## Notes

- Only `email` field is required.
- On success, show a confirmation screen telling the user to check their inbox.
- No token is returned — user receives reset link via email.
