# Graph Monitoring Page — API Reference

**Route:** `/graphMonitoring`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records time-series vital sign readings during surgery. Each monitor can have multiple entries added over time, displayed as a graph.

---

## API Calls

### 1. LOAD — `POST /patient/open`

**Request Body:**
```json
{ "ID": "P001" }
```

**Response includes monitor data arrays like:**
```json
{
  "Monitor_Pulse": [
    { "value": "72", "edit_time": "09:30", "edit_time_meridiem": "AM", "notes": "", "datecur": "2024-11-15T..." }
  ],
  "Monitor_NIBP": [ ... ],
  ...
}
```

---

### 2. ADD Monitor Entry — `POST /patient/save`

Called each time a new reading is added to any monitor.

**Request Body:**
```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",

  "Monitor_Pulse": [
    { "value": "72", "edit_time": "09:30", "edit_time_meridiem": "AM", "notes": "", "datecur": "2024-11-15T09:30:00.000Z" },
    { "value": "78", "edit_time": "10:00", "edit_time_meridiem": "AM", "notes": "", "datecur": "2024-11-15T10:00:00.000Z" }
  ]
}
```

The full `postData` object is sent with the updated array appended.

---

## Monitor Fields

### Always Visible Monitors

| Monitor | Field Key | Unit |
|---------|-----------|------|
| Pulse Rate | `Monitor_Pulse` | bpm |
| SPO₂ | `Monitor_SPO2` | % |
| NIBP (Sys/Dia) | `Monitor_NIBP` | mmHg |
| Urine Output | `Monitor_UrineOutput` | ml |
| Temperature | `Monitor_Temperature` | °C |
| ETCO₂ | `Monitor_ETCO2` | mmHg |
| Estimated Blood Loss | `Monitor_Bloodloss` | ml |

### Conditional Monitors (shown if enabled in Monitoring Selection step)

| Monitor | Field Key | MS Flag |
|---------|-----------|---------|
| RT Aspiration | `Monitor_RTAspiration` | `MS_RTAspiration` |
| Invasive BP (IBP) | `Monitor_IBP` | `MS_IBP` |
| PAP | `Monitor_PAP` | `MS_PAP` |
| CVP | `Monitor_CVP` | `MS_CVP` |
| Cardiac Output | `Monitor_CO` | `MS_CO` |
| Nerve Stimulator | `Monitor_N_Stimulare` | `MS_N_Stimulator` |
| BIS Monitoring | `Monitor_BIS_Monitoring` | `MS_BIS_Monitoring` |
| Others | `Monitor_Other` | `MS_Other` |

---

## Entry Object Structure

```json
{
  "value": "72",
  "edit_time": "09:30",
  "edit_time_meridiem": "AM",
  "notes": "",
  "datecur": "2024-11-15T09:30:00.000Z"
}
```

---

## Navigation Flow

`/duration-of-anesthesia` → **`/graphMonitoring`** → `/post-op-pain-management`
