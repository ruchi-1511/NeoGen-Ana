# Post-Op Pain Management Page — API Reference

**Route:** `/post-op-pain-management`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records post-operative pain management drugs including NSAIDs, opioids, epidural analgesia, and other medications.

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

  "Drug": "Diclofenac",
  "Dose": "75mg",
  "Parasetamol": "1g",
  "OpiodsDrug": "Morphine",
  "OpiodsDose": "5mg",
  "OtherDose": "",

  "POPM_EpiduralFields": [
    {
      "EpiduralDrug": "Bupivacaine",
      "EpiduralDilution": "0.1%",
      "EpiduralRate": "5",
      "Unit": "mL"
    }
  ]
}
```

**Field Details:**

| Field | Type | Description |
|-------|------|-------------|
| `Drug` | string | NSAID drug name |
| `Dose` | string | NSAID dose |
| `Parasetamol` | string | Paracetamol dose |
| `OpiodsDrug` | string | Opioid drug name |
| `OpiodsDose` | string | Opioid dose |
| `OtherDose` | string | Other pain medication |
| `POPM_EpiduralFields` | array | Epidural analgesia entries |

**Epidural Entry:**
| Field | Type | Description |
|-------|------|-------------|
| `EpiduralDrug` | string | Drug name |
| `EpiduralDilution` | string | Concentration |
| `EpiduralRate` | string | Rate |
| `Unit` | string | `"Gm"`, `"mG"`, `"uG"`, `"mL"` |

---

## Navigation Flow

`/graphMonitoring` → **`/post-op-pain-management`** → `/post-op-comp-management`
