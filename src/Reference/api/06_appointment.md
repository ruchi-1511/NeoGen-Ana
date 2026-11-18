# Appointment Page — API Reference

**Route:** `/appointment`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

---

## API Calls

### 1. GET Appointment List — `POST /appointment/list`

Loads all appointments for the logged-in user.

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
    {
      "ID": "APT001",
      "patientName": "Ravi Kumar",
      "hospitalName": "City Hospital",
      "title": "Appendectomy",
      "date": "2024-11-20",
      "from": "09:00",
      "to": "2",
      "doctorName": "Dr. Mehta",
      "status": "Open"
    }
  ]
}
```

---

### 2. CREATE / UPDATE Appointment — `POST /appointment/add`

Creates a new appointment or updates an existing one (if `ID` is provided).

**Request Body (Create):**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "hospitalName": "City Hospital",
  "patientName": "Ravi Kumar",
  "title": "Appendectomy",
  "date": "2024-11-20",
  "from": "09:00",
  "to": "2",
  "doctorName": "Dr. Mehta",
  "status": "Open"
}
```

**Request Body (Update — add `ID` field):**
```json
{
  "ID": "APT001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "hospitalName": "City Hospital",
  "patientName": "Ravi Kumar",
  "title": "Appendectomy",
  "date": "2024-11-20",
  "from": "09:00",
  "to": "2",
  "doctorName": "Dr. Mehta",
  "status": "Open"
}
```

**Field Details:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `hospitalName` | string | Yes | Name of the hospital |
| `patientName` | string | Yes | Patient's full name |
| `title` | string | Yes | Procedure name |
| `date` | string | Yes | Date in `YYYY-MM-DD` format |
| `from` | string | Yes | Start time (e.g. `"09:00"`) |
| `to` | string | No | Approximate duration in hours (1–10) |
| `doctorName` | string | No | Attending doctor |
| `status` | string | No | `"Open"`, `"Closed"`, `"Cancelled"` |
| `ID` | string | Only for update | Appointment ID to update |

**Success Response:**
```json
{
  "code": 2000,
  "messageKey": "success"
}
```

---

### 3. GET Doctor / Team List — `POST /manage/hospital/listUsers`

Loads the hospital's team member list to populate the **Doctor Name** dropdown in the appointment form.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "email": "admin@hospital.com"
}
```

> `email` = hospital email from `localStorage.getItem('userdata').hospital.email`.

**Success Response:**
```json
{
  "code": 2000,
  "data": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "role": "Doctor",
      "userEmail": "john@hospital.com",
      "userName": "johndoe"
    }
  ]
}
```

---

## Notes

- `from` is a time string in `HH:MM` format (15-minute intervals: `00:00` to `23:45`).
- `to` is an approximate hours value (not a time, just duration: max 10 hours).
- After save, reload the appointment list.
- If URL has `?id=<ID>`, auto-open that appointment for edit/view on page load.
- Closed or Cancelled appointments open in read-only (view) mode.
