# Update User Page — API Reference

**Route:** `/update-user`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Allows editing an existing team member's profile and changing their password.

---

## API Calls

### 1. GET Speciality List — `POST /speciality/list`

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin"
}
```

> Same as [Create User](21_create_user.md). Pre-selects user's existing specialties.

---

### 2. UPDATE User — `POST /manage/user/update`

Updates an existing user's profile information.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "02",
  "userEmail": "jane@hospital.com",
  "mobileNum": "9876543210",
  "userName": "janesmith",
  "DOB": "1990-05-15",
  "specialty": [
    { "key": "Cardiology", "value": 0, "checked": true }
  ]
}
```

> Same fields as Create User, **excluding `password`** (password is changed separately).

**Success Response:**
```json
{
  "code": 2000,
  "messageKey": "success"
}
```

---

### 3. CHANGE Password — `POST /auth/changePassword`

Changes the user's password.

**Request Body:**
```json
{
  "email": "admin@hospital.com",
  "userName": "janesmith",
  "oldPassword": "currentpassword",
  "newPassword": "newpassword"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "messageKey": "success"
}
```

**Failure Response (wrong old password):**
```json
{
  "code": 4001,
  "messageKey": "Password mismatch"
}
```

---

## Notes

- The user to edit is passed via localStorage or router state from View Profile page.
- After update or password change, redirects to `/view-profile`.
- Password change and profile update are separate forms with separate save actions.
- `role` values: `"01"` = Admin, `"02"` = Doctor.
