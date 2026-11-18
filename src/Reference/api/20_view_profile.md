# View Profile Page — API Reference

**Route:** `/view-profile`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Displays hospital profile, team members, credit history, and total procedure count.

---

## API Calls

### 1. GET User/Team List — `POST /manage/hospital/listUsers`

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "email": "admin@hospital.com"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": [
    {
      "ID": "U001",
      "firstName": "John",
      "lastName": "Doe",
      "role": "Doctor",
      "userEmail": "john@hospital.com",
      "mobileNum": "9876543210",
      "userName": "johndoe",
      "specialty": [ ... ]
    }
  ]
}
```

---

### 2. GET Credit History — `POST /manage/hospital/creditHistory`

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "email": "admin@hospital.com"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": [
    {
      "date": "2024-11-01",
      "credits": 100,
      "type": "Added",
      "note": "Package renewal"
    }
  ]
}
```

---

### 3. GET Total Procedure Count — `POST /patient/list`

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin"
}
```

> Uses the same `/patient/list` endpoint as dashboard. Counts all patients for the stat card.

---

## Notes

- Profile info (hospital name, email, phone, address, package) comes from `localStorage.getItem('userdata')` → `hospital` sub-object.
- Three tabs: **Users**, **Credit History**, **Hospital Info**.
- "Add New User" navigates to `/create-user`.
- Clicking edit on a user navigates to `/update-user` with that user's data passed via localStorage or query params.
