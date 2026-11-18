# Preview Page — API Reference

**Route:** `/preview`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Displays the complete procedure record in a read-only report format. Contains the final action to **close/finalize** the procedure.

---

## API Calls

### 1. LOAD — `POST /patient/open`

Called on page mount to load all patient data for display.

**Request Body:**
```json
{ "ID": "P001" }
```

**Response:** Full patient object with all fields from all clinical steps.

---

### 2. CLOSE PROCEDURE — `POST /patient/save`

Finalizes the procedure by setting `procedureCompleted: true`.

**Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "procedureCompleted": true,
  ...all other patient fields (spread from loaded data)...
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

## Notes

- Once `procedureCompleted` is set to `true`, the procedure becomes **read-only** across all pages.
- After closing, the user is redirected to `/dashboard`.
- The page also has a **Print** button — triggered via `window.print()` (no API call).
- `ID` is read from `localStorage.getItem('patientId')`.

---

## Navigation Flow

`/commentandclose` → **`/preview`** → (Close → `/dashboard`)
