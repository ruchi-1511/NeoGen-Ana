# Intra-Operative Drug Given Page — API Reference

**Route:** `/intra-operative-drug-given`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records all drugs given during the operation: antibiotics, intraoperative medicines, anaesthesia drugs, IV fluids, blood products, and other drugs.

---

## API Calls

### 1. LOAD — `POST /patient/open`

**Request Body:**
```json
{ "ID": "P001" }
```

---

### 2. SAVE (Full) — `POST /patient/save`

Called on Next/Save button. Sends all drug data together.

**Key Fields in Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",

  "Antibiotic": [
    { "name": "Cefazolin", "Dosage": "1", "unit": "Gm", "time": "09:00", "End_Time_Meridiem": "AM" }
  ],

  "IntraoperativeMedicine": [
    { "name": "Dexamethasone", "Dosage": "8", "unit": "mG", "time": "09:30", "End_Time_Meridiem": "AM" }
  ],

  "AnaesthesiaDrugs": [
    { "name": "Fentanyl", "Dosage": "50", "unit": "uG", "time": "09:00", "End_Time_Meridiem": "AM" }
  ],

  "others": [
    { "name": "Adrenaline", "Dosage": "1", "unit": "mG", "time": "10:00", "End_Time_Meridiem": "AM" }
  ],

  "IntraOperativerugGiven": {
    "IV_Fluids": {
      "RL0500": "1", "RL1000": "",
      "NS0500": "", "NS1000": "",
      "DNS0500": "", "DNS1000": "",
      "ISOMGP0500": "", "ISOMGP1000": "",
      "Plasmalite0500": "", "Plasmalite1000": "",
      "Isomaliatic0500": "", "Isomaliatic1000": "",
      "Colloids0500": "", "Colloids1000": ""
    },
    "PCV_PRC_FFP": {
      "PCV0250": "", "PRC0250": "", "FFP0250": "", "CRYO0250": ""
    },
    "IvFlaids": {
      "RL500": "", "RL1000": "",
      "Plasmalite500": "", "Plasmalite1000": "",
      "NS500": "", "NS1000": ""
    }
  }
}
```

### 3. SAVE Antibiotics Only — `POST /patient/save`

A partial save triggered by "Add Antibiotic" button:
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "Antibiotic": [ ... ]
}
```

### 4. SAVE Intraoperative Medicines Only — `POST /patient/save`

```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "IntraoperativeMedicine": [ ... ]
}
```

### 5. SAVE Anaesthesia Drugs Only — `POST /patient/save`

```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "AnaesthesiaDrugs": [ ... ]
}
```

### 6. SAVE Other Drugs Only — `POST /patient/save`

```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "others": [ ... ]
}
```

---

## Drug Object Structure

Each drug entry follows this pattern:
```json
{
  "name": "Drug Name",
  "Dosage": "50",
  "unit": "uG",
  "time": "09:00",
  "End_Time_Meridiem": "AM"
}
```

| Field | Values |
|-------|--------|
| `name` | From predefined list or free text |
| `Dosage` | Numeric string |
| `unit` | `"Gm"`, `"mG"`, `"uG"`, `"mL"`, `"Units"` |
| `time` | Time string `"HH:MM"` |
| `End_Time_Meridiem` | `"AM"` or `"PM"` |

---

## IV Fluid Keys Format

Keys are formed as `{fluidType}{sizeCode}`:
- Fluid types: `RL`, `NS`, `DNS`, `ISOMGP`, `Plasmalite`, `Isomaliatic`, `Colloids`
- Size codes: `0050`, `0100`, `0150`, `0200`, `0250`, `0300`, `0350`, `0500`, `1000`
- Blood products: `PCV`, `PRC`, `FFP`, `CRYO`

---

## Navigation Flow

`/general-anesthesia` or `/regional-anesthesia` → **`/intra-operative-drug-given`** → `/intra-operative-complication`
