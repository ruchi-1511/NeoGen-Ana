# Post-Op Complication Management Page — API Reference

**Route:** `/post-op-comp-management`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records post-operative complications across Respiratory, Cardiovascular, Central Nervous System, Metabolic, and Other categories.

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

  "PostOperativeCompilationMonitorung": {
    "RespiratoryComplication": "Yes",
    "Spasm": "Bronchospasm",
    "PulmonaryEdema": "",
    "RespiratoryOther": "",

    "Cardiovascular": "No",
    "Arrythymus": "",
    "Hypertension": "",
    "Hypotension": "",

    "CentralNS": "No",
    "DelayedRecovery": "",
    "Seizures": "",
    "NeurologicalDeficit": "",

    "Motabolic": "No",
    "Hypothermia": "",
    "Hyperthermia": "",

    "Other": "No",
    "TreatmentOfComplication": "Nebulization given",
    "Score": "Yes",
    "Reason": ""
  }
}
```

**Field Details:**

| Field | Type | Description |
|-------|------|-------------|
| `RespiratoryComplication` | string | `"Yes"` or `"No"` |
| `Spasm` | string | Bronchospasm / Laryngospasm details |
| `PulmonaryEdema` | string | Pulmonary edema details |
| `RespiratoryOther` | string | Other respiratory |
| `Cardiovascular` | string | `"Yes"` or `"No"` |
| `Arrythymus` | string | Arrhythmia details |
| `Hypertension` | string | Hypertension details |
| `Hypotension` | string | Hypotension details |
| `CentralNS` | string | `"Yes"` or `"No"` |
| `DelayedRecovery` | string | Details |
| `Seizures` | string | Details |
| `NeurologicalDeficit` | string | Details |
| `Motabolic` | string | `"Yes"` or `"No"` (typo preserved from original) |
| `Hypothermia` | string | Details |
| `Hyperthermia` | string | Details |
| `Other` | string | `"Yes"` or `"No"` |
| `TreatmentOfComplication` | string | Treatment given |
| `Score` | string | `"Yes"` or `"No"` — Aldrete score applicable |
| `Reason` | string | Reason if score is No |

---

## Navigation Flow

`/post-op-pain-management` → **`/post-op-comp-management`** → `/recovery-criteria`
