# Create User Page — API Reference

**Route:** `/create-user`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Allows hospital admins to add new team members (Admin or Doctor roles).

---

## API Calls

### 1. GET Speciality List — `POST /speciality/list`

Loads available specializations for the specialty selector.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": [
    "Cardiology",
    "Neurology",
    "Orthopedics"
  ]
}
```

> `data` may be an array of strings or objects with `key`/`name`/`label`/`title` properties.

---

### 2. GET Existing Users — `POST /manage/hospital/listUsers`

Loads existing team to show current team count.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "email": "admin@hospital.com"
}
```

---

### 3. CREATE User — `POST /manage/user/create`

Creates a new team member account.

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
  "password": "securepassword",
  "DOB": "1990-05-15",
  "specialty": [
    { "key": "Cardiology", "value": 0, "checked": true }
  ]
}
```

**Field Details:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `firstName` | string | Yes | First name |
| `lastName` | string | Yes | Last name |
| `role` | string | Yes | `"01"` = Admin, `"02"` = Doctor |
| `userEmail` | string | Yes | User's email address |
| `mobileNum` | string | No | Mobile number |
| `userName` | string | Yes | Username for login |
| `password` | string | Yes | Initial password |
| `DOB` | string | No | Date of birth `YYYY-MM-DD` |
| `specialty` | array | No | List of selected specialties |

**Success Response:**
```json
{
  "code": 2000,
  "messageKey": "success"
}
```

---

## Notes

- After successful creation, navigates to `/view-profile`.
- Role `"01"` = Admin, `"02"` = Doctor.
