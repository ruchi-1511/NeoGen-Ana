# Duration of Anesthesia Page — API Reference

**Route:** `/duration-of-anesthesia`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records anesthesia and OT duration, fluid input/output balance, and extubation plan.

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

  "DurationOfAnesathesia": {
    "Anaesthesia_End_Time": "11:30",
    "Anaesthesia_End_Time_Meridiem": "AM",
    "OT_End_Time": "12:00",
    "OT_End_Time_Meridiem": "PM",
    "AT_Duration": "02:30",
    "OT_Duration": "03:00",

    "ivFluidsTotal": 1500,
    "PCV_PRC_FFP_Total": 0,
    "Input_Total": 1500,
    "DOA_UrineOP": 400,
    "DOA_RtAspiration": 0,
    "DOA_Bloodloss": 100,
    "IU_Difference": 1000,

    "plantoextubate": true,
    "ElectiveVentilation": false,
    "InNeostigmine": "2.5mg",
    "Other": ""
  }
}
```

**Field Details:**

| Field | Type | Description |
|-------|------|-------------|
| `Anaesthesia_End_Time` | string | Anesthesia end time `"HH:MM"` |
| `Anaesthesia_End_Time_Meridiem` | string | `"AM"` or `"PM"` |
| `OT_End_Time` | string | OT end time `"HH:MM"` |
| `OT_End_Time_Meridiem` | string | `"AM"` or `"PM"` |
| `AT_Duration` | string | Auto-calculated: `"HH:MM"` |
| `OT_Duration` | string | Auto-calculated: `"HH:MM"` |
| `ivFluidsTotal` | number | Sum of all IV fluids (ml) |
| `PCV_PRC_FFP_Total` | number | Sum of blood products (ml) |
| `Input_Total` | number | IV fluids + blood products |
| `DOA_UrineOP` | number | Urine output (ml) |
| `DOA_RtAspiration` | number | RT aspiration (ml) |
| `DOA_Bloodloss` | number | Blood loss (ml) |
| `IU_Difference` | number | Input minus output (auto-calculated) |
| `plantoextubate` | boolean | Plan to extubate in OT |
| `ElectiveVentilation` | boolean | Elective ventilation planned |
| `InNeostigmine` | string | Neostigmine dose given |
| `Other` | string | Other notes |

---

## Notes

- `AT_Duration` and `OT_Duration` are auto-calculated on the client by comparing start/end times.
- `IU_Difference` = `Input_Total - DOA_UrineOP - DOA_RtAspiration - DOA_Bloodloss`
- Anesthesia start time comes from `postData.POA_AIT` and `postData.POA_AIT_Meridiem` (saved in Intraoperative step).
- OT start time comes from `postData.POA_OIT` and `postData.POA_OIT_Meridiem`.

---

## Navigation Flow

`/intra-operative-complication` → **`/duration-of-anesthesia`** → `/graph-monitoring`
