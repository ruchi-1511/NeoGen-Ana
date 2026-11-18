# General Anesthesia Page — API Reference

**Route:** `/general-anesthesia`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Captures all details for General Anesthesia technique including induction agents, muscle relaxers, airway management, maintenance, and circuit configuration.

---

## API Calls

### 1. LOAD — `POST /patient/open`

**Request Body:**
```json
{
  "ID": "P001"
}
```

**Response:** Returns full patient data object (see [Procedure doc](07_procedure.md) for full schema).

---

### 2. SAVE — `POST /patient/save`

**Key Fields in Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "Ventilation": "Controlled",

  "InductionAgents": {
    "Propofol": "100mg",
    "Thiopentone": "",
    "ketamine": "",
    "Etomidate": "",
    "Other": ""
  },

  "MuscleRelaxer": {
    "Atracurium": "25mg",
    "Rocuronium": "",
    "Suxamethonium": "",
    "Vecuronium": ""
  },

  "LaryngoscopyReflaxAttenuation": {
    "LignocaineSpray": false,
    "Lignocaine": false,
    "Size": "7.5",
    "Kind": "Cuffed",
    "Otnt": "",
    "Cuff": "5",
    "Lma_Ett": "ETT",
    "RapidSeque": false,
    "Awake": false,
    "Difficult": false,
    "Attempt": false,
    "OralPackBefore": "",
    "OralPackAfter": ""
  },

  "Position": {
    "Supine": false,
    "Prone": false,
    "Lateral": false,
    "Lithotomy": false,
    "TrendlengBurg": false,
    "Sitting": false,
    "Other": ""
  },

  "MaintenanceOfAnesthesia": {
    "Isoflurane": false,
    "Sevoflurane": false,
    "Desflurane": false,
    "N2O": false,
    "TIVA": false,
    "O2": "",
    "Air": "",
    "N2OVal": "",
    "FiO2": ""
  },

  "Circuit": {
    "Mapleson_A": false,
    "Mapleson_B": false,
    "Mapleson_C": false,
    "Mapleson_D": false,
    "Mapleson_E": false,
    "Bain_Circuit": false,
    "Closed": false,
    "Semi_Closed": false,
    "Jackson_Rees": false
  }
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": "P001"
}
```

---

## Navigation Flow

`/intraoperative` → **`/general-anesthesia`** → `/intra-operative-drug-given`

## Notes

- `Ventilation` values: `"Controlled"` or `"Spontaneous"`.
- `Lma_Ett` values: `"ETT"` or `"LMA"`.
- All nested objects (`InductionAgents`, `MuscleRelaxer`, etc.) are sent as plain objects inside the body.
