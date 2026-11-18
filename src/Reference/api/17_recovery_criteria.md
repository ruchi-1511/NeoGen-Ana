# Recovery Criteria Page — API Reference

**Route:** `/recovery-criteria`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

Records the Modified Aldrete Recovery Score — 7 criteria each scored 0, 1, or 2. Used to determine if the patient is fit for discharge from PACU.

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

  "recoverycriteria": {
    "color": "2",
    "Respiration": "2",
    "Circulation": "1",
    "Consciousness": "2",
    "Activity": "2",
    "PainServeityAsPerVAS": "2",
    "AssociatedComplains": "1",
    "total": 12,
    "Score": "Yes"
  }
}
```

**Scoring Criteria:**

| Criterion | Field | Score 2 | Score 1 | Score 0 |
|-----------|-------|---------|---------|---------|
| Color | `color` | Pink (SPO2 >92%) | Pale/Dusky (SPO2 >90% with O2) | Cyanotic (SPO2 <90%) |
| Respiration | `Respiration` | Breathes deeply, coughs freely | Shallow but adequate | Apnea/obstruction |
| Circulation | `Circulation` | BP within ±20% of normal | BP within ±20–25% | BP deviates >50% |
| Consciousness | `Consciousness` | Awake, alert, oriented | Arousable on calling | No response |
| Activity | `Activity` | Moves all extremities | Moves 2 extremities | No movement |
| Pain (VAS) | `PainServeityAsPerVAS` | VAS 1–5 (mild) | VAS 6–8 (moderate) | VAS 9–10 (severe) |
| Associated Complaints | `AssociatedComplains` | Mild/none | Moderate (nursing care needed) | Severe distress |

**Field Details:**

| Field | Type | Description |
|-------|------|-------------|
| All criteria | string | `"0"`, `"1"`, or `"2"` |
| `total` | number | Sum of all 7 scores (auto-calculated, max 14) |
| `Score` | string | `"Yes"` = all criteria scored 2 (perfect discharge score), `"No"` otherwise |

---

## Notes

- `total` is auto-calculated client-side: sum of all 7 criteria values.
- `Score` = `"Yes"` only if ALL 7 criteria equal `"2"` (total 14).
- Maximum possible score is 14.

---

## Navigation Flow

`/post-op-comp-management` → **`/recovery-criteria`** → `/commentandclose`
