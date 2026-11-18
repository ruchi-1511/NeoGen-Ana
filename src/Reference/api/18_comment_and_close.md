# Comment & Close Page — API Reference

**Route:** `/commentandclose`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

The final step of the clinical workflow. Records the anesthesiologist's comment, addendum notes, and digital signature. The procedure can be finalized and closed from this page.

---

## API Calls

### 1. LOAD — `POST /patient/open`

**Request Body:**
```json
{ "ID": "P001" }
```

---

### 2. SAVE Comment — `POST /patient/save`

**Key Fields in Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "Name": "admin",

  "comment": "Patient tolerated procedure well under general anesthesia.",
  "signatureField1": "data:image/png;base64,iVBORw0KGgo...",
  "dateTime": "2024-11-15 - 11:30AM",

  "commentListDisplay": [
    {
      "text": "Patient stable throughout the procedure.",
      "timestamp": "2024-11-15 - 10:30AM",
      "author": "Dr. Sharma"
    }
  ]
}
```

**Field Details:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `comment` | string | Yes | Main anesthesiologist comment (required to save) |
| `signatureField1` | string | No | Digital signature as base64 PNG data URL |
| `dateTime` | string | No | Timestamp of comment |
| `Name` | string | No | Author username |
| `commentListDisplay` | array | No | List of addendum comments |

**Comment List Entry:**
```json
{
  "text": "Addendum note text",
  "timestamp": "2024-11-15 - 10:30AM",
  "author": "admin"
}
```

---

### 3. PREVIEW (Read-only view) — Navigates to `/preview`

After saving, user can navigate to the Preview page to see the full procedure report.

---

## Notes

- `comment` field is **required** — save will be blocked if empty.
- `signatureField1` is a canvas-drawn signature exported as a base64 PNG data URL.
- Addendum comments (`commentListDisplay`) are added over time and preserved across saves.
- This page does NOT close the procedure — that is done from the **Preview** page.

---

## Navigation Flow

`/recovery-criteria` → **`/commentandclose`** → `/preview`
