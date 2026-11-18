# Procedure Page (Patient Form) — API Reference

**Route:** `/procedure` or `/procedure?id=<patientId>`  
**Auth required:** Yes (`Authorization: Bearer <token>`)

This is the main multi-tab patient form with 8 tabs:
1. Patient Profile
2. Medical History
3. Past Operations
4. Personal History
5. General Examination
6. Systemic Examination
7. Investigation
8. Pre-op Advice

---

## API Call

### POST `/patient/save`

Saves or updates the patient procedure record. Called on every "Next" / "Save" action.

**Request Body (all fields):**

```json
{
  "ID": "P001",
  "loginEmail": "admin@hospital.com",
  "loginUserName": "admin",
  "procedureCompleted": false,

  // TAB 1 — Patient Profile
  "PP_Name": "Ravi Kumar",
  "PP_Age": "45",
  "PP_Age_Unit": "Years",
  "PP_Sex": "Male",
  "PP_Weight": "70",
  "PP_Height": "170",
  "PP_Id_No": "MRN001",
  "PP_Dept": "Surgery",
  "PP_Ward": "Ward 2",
  "PP_NameOfProcedure": "Appendectomy",
  "PP_NameOfHospital": "City Hospital",
  "PP_Anesthesiologist": "Dr. Sharma",
  "PP_Surgeon": "Dr. Mehta",
  "PP_Diagnosis": "Acute Appendicitis",
  "PP_pre_op_done_by": "Dr. Kumar",
  "PP_DateOfProcedure": "2024-11-15",

  // TAB 2 — Medical History
  "PMH_PresentCondition": "Severe abdominal pain",
  "PMH_PastMedicalHistory": "",
  "PMH_MajorMedicalIllness": "No",
  "PMH_HT_Year": "",
  "PMH_HT_Month": "",
  "PMH_DM_Year": "",
  "PMH_DM_Month": "",
  "PMH_CAD_Year": "",
  "PMH_CAD_Month": "",
  "PMH_Hypothyroidism_Year": "",
  "PMH_Hypothyroidism_Month": "",
  "PMH_Hyperthyroidism_Year": "",
  "PMH_Hyperthyroidism_Month": "",
  "PMH_Cardiomyopathy_Year": "",
  "PMH_Cardiomyopathy_Month": "",
  "PMH_Asthma_Year": "",
  "PMH_Asthma_Month": "",
  "PMH_COPD_Year": "",
  "PMH_COPD_Month": "",
  "PMH_CRF_Year": "",
  "PMH_CRF_Month": "",
  "PMH_Tuberculosis_Year": "",
  "PMH_Tuberculosis_Month": "",
  "PMH_mi_other": "",
  "PMH_DrugAllergy": "No",
  "PMH_Drugs": "",
  "PMH_ECG": "",
  "PMH_XRAY": "",

  // Medicines for each condition (array)
  "PMH_HT_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_DM_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_CAD_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Hypothyroidism_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Hyperthyroidism_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Cardiomyopathy_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Asthma_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_COPD_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_CRF_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Tuberculosis_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],
  "PMH_Other_Medicine": [{ "name": "", "Dosage": "", "unit": "", "Frequency": "" }],

  // TAB 3 — Past Operations
  "PHO_PHHO": "No",
  "passHostoryData": [
    { "DiagnosisName": "", "DiagnosisDate": "", "DiagnosisNotes": "" }
  ],

  // TAB 4 — Personal History
  "PH_Smoking": "No",
  "PH_Smoking_Year": "",
  "PH_Smoking_Month": "",
  "PH_Smoking_Schedule": "Daily",
  "PH_Smoking_Frequency": "",
  "PH_Tobacco": "No",
  "PH_Tobacco_Year": "",
  "PH_Tobacco_Month": "",
  "PH_Tobacco_Schedule": "Daily",
  "PH_Tobacco_Frequency": "",
  "PH_Alcohol": "No",
  "PH_Alcohol_Year": "",
  "PH_Alcohol_Month": "",
  "PH_Alcohol_Schedule": "Daily",
  "PH_Alcohol_Frequency": "",
  "PH_Remarks": "",

  // TAB 5 — General Examination
  "GE_GL": "",
  "GE_Tongue": "",
  "GE_Nail": "",
  "GE_Conjunctiva": "",
  "GE_Temperature": "",
  "GE_NeckVeins": "",
  "GE_EdemaFeet": "",
  "GE_Spine": "",
  "GE_Sciesa": "",
  "GE_Obesity": "",
  "GE_Peripheral_Pulsation": "",
  "GE_Peripheral_Pulse": "",
  "GE_Allens_Test": "",
  "GE_Berl": false,
  "GE_Abnormal": "",
  "GE_Lens": "",
  "GE_GCS": "",
  "GE_Pulse": "",
  "GE_BP": "",
  "GE_SPO2": "",
  "GE_Breath_Holding_Time": "",
  "GE_Intubation": "",
  "GE_Intubation_Cause": "",
  "GE_NeckMovement": "",
  "GE_MPCGrade": "",

  // TAB 6 — Systemic Examination
  "CVC_Cvs": "",
  "CVC_HeartSounds": "S1;s2 present",
  "RS_RespiratorySystem": "",
  "RS_Biletral_Air_Entry_equal": "",
  "RS_AbnormalText": "",
  "RS_Ronchi": "",
  "RS_RonchiText": "",
  "RS_Creps": "",
  "RS_CrepsText": "",
  "RS_Reduced_Air_Entry": "",
  "RS_Reduced_AirEntryText": "",
  "AS_Abdomen": "",
  "AS_GI_System": "",
  "AS_Normal_Liver_Spleen": "",
  "AS_Normal_Ascites": "",
  "CNS_Cns": "",
  "CNS_Weakness": "",
  "CNS_Others": "",

  // TAB 7 — Investigation (Lab values)
  "AS_HB": "",
  "AS_Tc": "",
  "AS_Platelet_Count": "",
  "AS_PT_C": "",
  "AS_PT_T": "",
  "AS_APTT_C": "",
  "AS_APTT_T": "",
  "AS_INR": "",
  "AS_Blood_Group": "",
  "AS_BT": "",
  "AS_CT": "",
  "AS_Blood_Sugar": "",
  "AS_Blood_Urea": "",
  "AS_Creatinine": "",
  "AS_hb1ac": "",
  "AS_Cardiac_Enzymes": "",
  "AS_SBTotal": "",
  "AS_SBDirect": "",
  "AS_SBIndirect": "",
  "AS_Albumin": "",
  "AS_Globulins": "",
  "AS_AGResio": "",
  "AS_SGPT": "",
  "AS_SGOT": "",
  "AS_Na_Plus": "",
  "AS_K": "",
  "AS_Cl": "",
  "AS_HCO3": "",
  "AS_ECG": "",
  "AS_X_Ray_Chest": "",
  "AS_Echocardiography": "",
  "AS_CT_Scan": "",
  "AS_Coronary_Angiography": "",
  "AS_MRI_Scan": "",
  "AS_ABG": "",
  "AS_Doppler_Study": "",
  "AS_TMT": "",
  "AS_Other": "",

  // TAB 8 — Pre-op Advice
  "POA_NBM": "",
  "POA_NBMText": "",
  "POA_ASA_Grade": "",
  "POA_ASA_Ememrgency": "",
  "POA_Procedure_Consent": "",
  "POA_Blood_Transfusion_Consent": "",
  "POA_Transfusion_Name": "",
  "POA_Transfusion_Relation": "",
  "POA_Anaesthesia_Risk_Consent": "",
  "POA_PreOperativeAdvice": "",
  "POA_DOO": "2024-11-15"
}
```

**Success Response:**
```json
{
  "code": 2000,
  "data": "P001"
}
```

> `data` contains the patient `ID` (new or existing). Store this as `patientId` for subsequent saves.

---

## Notes

- `ID` is omitted on first save (creates new). After first save, the returned ID is stored and included in all subsequent saves.
- All fields are strings unless noted.
- Month values (e.g. `PMH_HT_Month`) are stored as month index `"0"` = January, `"11"` = December.
- `passHostoryData` is an array of past operation records.
- If `procedureCompleted` is `true`, all tabs become read-only — do not allow further edits.
- Navigate to `/intraoperative` after completing the last tab.
