# Login Page — API Reference

**Route:** `/login`  
**Auth required:** No

---

## API Call

### POST `/auth/login`

Authenticates the user and returns a session token.

**Request Body:**
```json
{
  "email": "admin@hospital.com",
  "userName": "admin",
  "password": "yourpassword"
}
```

**Success Response (`code: 2000`):**
```json
{
  "code": 2000,
  "messageKey": "success",
  "data": {
    "token": "<jwt_token>",
    "email": "admin@hospital.com",
    "userName": "admin",
    "role": "admin",
    "hospital": {
      "name": "City Hospital",
      "email": "admin@hospital.com"
    }
  }
}
```

**Error Response:**
```json
{
  "code": 4001,
  "messageKey": "Invalid Credential"
}
```

---

## Notes

- All 3 fields (`email`, `userName`, `password`) are required.
- If `role` is `"superadmin"`, the login is rejected on the web app — handle similarly on mobile.
- On success, store the `data` object as `userdata` in persistent local storage.
- The `token` from `data` is used as `Authorization: Bearer <token>` for all subsequent API calls.
- Redirect to Dashboard after successful login.
