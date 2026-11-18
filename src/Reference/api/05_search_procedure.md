# Search Procedure Page — API Reference

**Route:** `/searchprocedure`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

---

## API Call

### POST `/patient/list`

Loads all patient/procedure records for display and searching.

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
        "POA_DOO": "2024-11-01",
        "PP_NameOfHospital": "City Hospital",
        "PP_NameOfDoctor": "Dr. Sharma",
        "procedureCompleted": false
      }
    ]
  }
}
```

> `data` may be a flat array or an object keyed by group. Flatten all records into one list.

---

## Filters (Client-side)

All filtering is done client-side on the loaded list:

| Filter | Field | Description |
|--------|-------|-------------|
| Search | `PP_Name`, `PP_NameOfHospital`, `PP_NameOfDoctor` | Free text search |
| Gender | `PP_Sex` | `"Male"` or `"Female"` |
| Status | `procedureCompleted` | `false` = Open, `true` = Closed |
| Age | `PP_Age` | Exact match |
| Hospital | `PP_NameOfHospital` | Partial match |
| Doctor | `PP_NameOfDoctor` | Partial match |

---

## Navigation

- Tapping a row navigates to `/procedure?id=<ID>` to open the procedure form.
- The `+` button navigates to `/procedure` (no ID = new procedure).

---

## Notes

- Pagination is client-side (10 records per page by default).
- Date shown is `POA_DOO` → `PP_DateOfProcedure` → `dateOfOperation` → `date` → `createdAt` (first non-null).
- Status badge: `procedureCompleted: true` = Closed (green/grey), `false` = Open (blue).
