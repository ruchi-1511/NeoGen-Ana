# Regional Anesthesia Page — API Reference

**Route:** `/regional-anesthesia`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Captures details for Spinal, Epidural, or Nerve Block anesthesia techniques.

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

  "RA_TypeofRegionalAnesthesia": "Spinal Anesthesia",

  // Spinal Fields
  "RA_Spinal_Level": "L3-4",
  "RA_Spinal_SizeOfNeedle": "25G",
  "RA_Spinal_Bupivacaine": "2.5ml",
  "RA_Spinal_Lignocaine": "",
  "RA_Spinal_AddOnDrugs": "Fentanyl",
  "RA_Spinal_Dose": "2mcg",
  "RA_Spinal_Effect": "T10",
  "RA_Spinal_RecursivePlanOfAnesthesia": "",

  // Epidural Fields
  "RA_Epidural_Level": "",
  "RA_Epidural_SizeOfNeedle": "",
  "RA_Epidural_LOR": "",
  "RA_Epidural_Catheratorr": "",
  "RA_Epidural_ALevel": "",
  "RA_Epidural_Bupivacaine_Percent": "",
  "RA_Epidural_Bupivacaine_Ml": "",
  "RA_Epidural_Lignocaine_Percent": "",
  "RA_Epidural_Lignocaine_Ml": "",
  "RA_Epidural_Ropiracaine_Percent": "",
  "RA_Epidural_Ropiracaine_Ml": "",
  "RA_Epidural_Levobupivacaine_Percent": "",
  "RA_Epidural_Levobupivacaine_Ml": "",
  "RA_Epidural_AddOnDrugs": "",
  "RA_Epidural_Dose": "",
  "RA_Epidural_Other": "",

  // Nerve Block Fields
  "RA_Nerve_Type": "",
  "RA_Nerve_Bensorcaine_Percent": "",
  "RA_Nerve_Bensorcaine_Ml": "",
  "RA_Nerve_Lignocaine_Percent": "",
  "RA_Nerve_Lignocaine_Ml": "",
  "RA_Nerve_Ropiracaine_Percent": "",
  "RA_Nerve_Ropiracaine_Ml": "",
  "RA_Nerve_Levobupivacaine_Percent": "",
  "RA_Nerve_Levobupivacaine_Ml": "",
  "RA_Nerve_AddOnDrugs": "",
  "RA_Nerve_Dose": "",
  "RA_Nerve_Other": ""
}
```

**Success Response:**
```json
{ "code": 2000, "messageKey": "success" }
```

---

## Navigation Flow

`/intraoperative` → **`/regional-anesthesia`** → `/intra-operative-drug-given`

## Notes

- `RA_TypeofRegionalAnesthesia` values: `"Spinal Anesthesia"`, `"Epidural"`, `"Nerve Block"`
- Only fill fields relevant to the selected type. Send empty strings for unused types.
- Spinal Level options: `"L3-4"`, `"L4-5"`, `"L5-S1"`
