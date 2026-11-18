# Intraoperative Page — API Reference

**Route:** `/intraoperative`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

This is the second form in the clinical workflow (after Procedure/Pre-op Assessment).  
It has 5 tabs: Immediate Pre-Op → Plan of Anesthesia → Premedication → Pre-Op Procedure → Monitoring Selection.

---

## API Calls

### 1. LOAD Patient Data — `POST /patient/open`

Called on page mount to load existing patient data.

**Request Body:**
```json
{
  "ID": "P001"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": {
    "ID": "P001",
    "PP_Name": "Ravi Kumar",
    "procedureCompleted": false,
    ...all patient fields...
  }
}
```

---

### 2. SAVE Patient Data — `POST /patient/save`

Saves the intraoperative data. Called on Next/Save.

**Key Fields in Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",

  // Immediate Pre-Op
  "POA_BP": "120/80",
  "POA_Pulse": "72",
  "POA_SPO2": "98",
  "POA_RR": "16",
  "POA_Temp": "98.6",
  "POA_DOO": "2024-11-15",
  "POA_OT_Time_H": "09",
  "POA_OT_Time_M": "00",
  "POA_OT_Time_AMPM": "AM",
  "POA_SurgeryStartTime_H": "09",
  "POA_SurgeryStartTime_M": "30",
  "POA_SurgeryStartTime_AMPM": "AM",

  // Plan of Anesthesia
  "POA_Type": "General",
  "POA_Regional_Type": "",
  "POA_Combined": false,
  "POA_ASA_Grade": "II",
  "POA_ASA_Ememrgency": "No",

  // Premedication
  "PM_Atropine": "",
  "PM_Glycopyrolate": "",
  "PM_Ranitidine": "",
  "PM_Metoclopramide": "",
  "PM_Midazolam": "",
  "PM_Fentanyl": "",
  "PM_Morphine": "",
  "PM_Tramadol": "",
  "PM_Pethidine": "",
  "PM_Other": "",

  // Pre-Op Procedure
  "POP_IntracathSize": "18",
  "POP_RyleSize": "",
  "POP_ALine": false,
  "POP_CVP": false,
  "POP_Catheter": false,
  "POP_CatheterSize": "",

  // Monitoring Selection
  "MS_ECG": true,
  "MS_SPO2": true,
  "MS_NIBP": true,
  "MS_Bloodloss": true,
  "MS_Temperature": true,
  "MS_ETCO2": true,
  "MS_UrineOutput": true,
  "MS_IBP": false,
  "MS_CVP": false,
  "MS_BIS": false,
  "MS_TOF": false,
  "MS_FloTrac": false,
  "MS_EEG": false,
  "MS_TEG": false,
  "MS_Other": ""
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

## Navigation Flow

`/procedure` → **`/intraoperative`** → `/general-anesthesia` or `/regional-anesthesia`

## Notes

- `ID` is read from `localStorage.getItem('patientId')`.
- If `procedureCompleted` is `true`, block editing (read-only mode).
- Default monitoring fields (`MS_ECG`, `MS_SPO2`, `MS_NIBP`, `MS_Bloodloss`, `MS_Temperature`, `MS_ETCO2`, `MS_UrineOutput`) are `true` by default.
