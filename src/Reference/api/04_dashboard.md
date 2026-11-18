# Dashboard Page — API Reference

**Route:** `/dashboard`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

---

## API Calls

### 1. GET All Patients — `POST /patient/list`

Loads all patients to calculate stat card counts (Year / Month / Week).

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
  "data": {
    "patientList": [
      {
        "ID": "P001",
        "PP_Name": "Ravi Kumar",
        "PP_Age": 45,
        "PP_Sex": "Male",
        "PP_DateOfProcedure": "2024-11-01",
        "PP_NameOfHospital": "City Hospital",
        "procedureCompleted": false
      }
    ]
  }
}
```

> The `data` field may be an object with sub-arrays keyed by hospital/doctor, or a flat array. Handle both.

---

### 2. GET Appointment List — `POST /appointment/list`

Loads upcoming appointments shown in the dashboard table.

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
      "patientName": "Amit Sharma",
      "hospitalName": "City Hospital",
      "title": "Appendectomy",
      "date": "2024-11-15",
      "from": "09:00",
      "to": "2",
      "doctorName": "Dr. Singh",
      "status": "Open"
    }
  ]
}
```

---

### 3. GET Todo List — `POST /todo/list`

Loads the user's to-do items for the dashboard.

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
      "ID": "T001",
      "todo": "Review patient records",
      "completed": false
    }
  ]
}
```

---

### 4. ADD Todo — `POST /todo/add`

Creates a new to-do item.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "todo": "Prepare surgery checklist",
  "completed": false
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": { "ID": "T002" }
}
```

---

### 5. GET User / Team List — `POST /manage/hospital/listUsers`

Loads the list of all team members (doctors, admins) in the hospital. Used to populate doctor dropdowns and show team count on the dashboard.

**Request Body:**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "email": "admin@hospital.com"
}
```

> `email` = the hospital's email (from `localStorage.getItem('userdata').hospital.email`).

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
      "userName": "johndoe"
    }
  ]
}
```

---

### 6. ADD / UPDATE Appointment — `POST /appointment/add`

Creates or updates an appointment from the dashboard Quick Add form.

**Request Body (Create):**
```json
{
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "hospitalName": "City Hospital",
  "patientName": "Ravi Patel",
  "title": "Knee Replacement",
  "date": "2024-11-20",
  "from": "10:00",
  "to": "3",
  "doctorName": "Dr. Mehta",
  "status": "Open"
}
```

**Request Body (Update — include `ID`):**
```json
{
  "ID": "APT001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  ...same fields as above...
}
```

**Success Response:**
```json
{
  "code": 2000,
  "messageKey": "success"
}
```

---

## Stat Card Logic (Client-side filtering)

The dashboard stat cards compute counts entirely on the client using the patient list:

| Card | Filter |
|------|--------|
| **Total Year** | Patients whose `PP_DateOfProcedure` year == current year |
| **Total Month** | Current calendar month OR within last 30 days |
| **Total Week** | Current calendar week OR within last 7 days |

> Patients with no parseable date are **excluded** from all counts.

---

## Notes

- Dashboard is the home screen after login.
- All 3 stat counts, appointment table, todo list, and team list load on mount.
- Appointment table supports filtering by date and status (client-side filter).
