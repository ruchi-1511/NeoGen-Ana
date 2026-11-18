# Intra-Operative Complication Page — API Reference

**Route:** `/intra-operative-complication`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records intraoperative complications that occurred during surgery.

---

## API Calls

### 1. LOAD — `POST /patient/open`

**Request Body:**
```json
{ "ID": "P001" }
```

---

### 2. SAVE — `POST /patient/save`

**Key Fields in Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",

  "IntraOperativeComplications": "Yes",
  "Cyanosis": true,
  "Spasm": false,
  "Arrhythmias": false,
  "Hypertension": false,
  "Hypotension": false,
  "Other": false,
  "OtherText": "",
  "Complication_Notes": "Patient developed cyanosis at 09:45",
  "Treatment_Notes": "O2 supplementation given"
}
```

**Field Details:**

| Field | Type | Description |
|-------|------|-------------|
| `IntraOperativeComplications` | string | `"Yes"` or `"No"` |
| `Cyanosis` | boolean | Hypoxemia / central blueness |
| `Spasm` | boolean | Bronchospasm / Laryngospasm |
| `Arrhythmias` | boolean | Cardiac arrhythmias |
| `Hypertension` | boolean | Severe BP elevation |
| `Hypotension` | boolean | Blood pressure drop |
| `Other` | boolean | Other complication |
| `OtherText` | string | Description if `Other` is true |
| `Complication_Notes` | string | Detailed complication notes |
| `Treatment_Notes` | string | Treatment given |

---

## Navigation Flow

`/intra-operative-drug-given` → **`/intra-operative-complication`** → `/duration-of-anesthesia`
