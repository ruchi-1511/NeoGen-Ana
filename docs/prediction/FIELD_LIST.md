# Field list for dose prediction

Every field a procedure record can hold, taken from the app's screens and `apiMap.js` files.
For planning only: nothing in the app or database is changed.

**Use column:** **IN** = patient or operation facts known before the dose is chosen. **DOSE** = what was given.
**OUT** = what happened afterwards. **-** = filled in the test data but not used for prediction.

Formats: dates `YYYY-MM-DD`; times are split into hour, minute and AM/PM; "Yes/No" is text unless marked true/false.

## 1. Patient Profile

| Key | Label | Values | Required | Use |
|---|---|---|---|---|
| `PP_Name` | Name | text (test data starts with `ZZ`) | Yes | - |
| `PP_Age` | Age | number; max 120 years, 60 months, 365 days | Yes | IN |
| `PP_Age_Unit` | Age unit | Years, Months, Days | Yes | IN |
| `PP_Sex` | Gender | Male, Female | Yes | IN |
| `PP_Weight` | Weight (kg) | number | Yes | IN |
| `PP_Height` | Height (cm) | number | Yes | IN |
| `PP_Id_No` | Patient ID No | text | Yes | - |
| `PP_DateOfProcedure` | Pre-op assessment date | date, not in the future | Yes | - |
| `PP_Diagnosis` | Diagnosis | text | | IN |
| `PP_NameOfProcedure` | Name of procedure | text | | IN (main grouping) |
| `PP_Dept`, `PP_Ward` | Department, ward | text | | - |
| `PP_Anesthesiologist`, `PP_Surgeon`, `PP_pre_op_done_by` | Staff | text | | - |
| `PP_NameOfHospital` | Hospital | text | | - |

BMI is worked out from weight and height and is not saved as a field.

## 2. Medical History

| Key | Values | Use |
|---|---|---|
| `PMH_PresentCondition`, `PMH_PastMedicalHistory` | text | - |
| `PMH_MajorMedicalIllness` | Yes, No | IN |
| `PMH_<illness>_Year`, `PMH_<illness>_Month` | how long | IN |
| `PMH_<illness>_Medicine` | list of `{name, Dosage, unit, Frequency}` | IN (regular drugs) |
| `PMH_Other_Medicine`, `PMH_mi_other` | list, notes | IN |
| `PMH_DrugAllergy` | Yes, No | IN |
| `PMH_Drugs` | allergic drug names, text | IN |

`<illness>`: HT, DM, CAD, Hypothyroidism, Hyperthyroidism, Cardiomyopathy, Asthma, COPD, CRF, Tuberculosis.
Units: `Gm, mG, uG, mL, Units`. Frequency such as `1-0-1`.

**Note:** there is no separate Yes/No per illness. A patient "has" an illness when its years, months or medicines are filled.

## 3. Past Operations

| Key | Values | Use |
|---|---|---|
| `PHO_PHHO` | Yes, No | IN |
| `passHostoryData` | up to 10 of `{DiagnosisName, DiagnosisDate, DiagnosisNotes}` | IN |

## 4. Personal History

| Key | Values | Use |
|---|---|---|
| `PH_Smoking`, `PH_Tobacco`, `PH_Alcohol` | Yes, No | IN |
| `<habit>_Year`, `<habit>_Month` | how long | IN |
| `<habit>_Schedule` | Daily, Weekly, Monthly | IN |
| `<habit>_Frequency` | times per schedule, up to 99 | IN |
| `PH_Remarks` | text | - |

## 5. General Examination

Values are stored in lower case unless shown otherwise.

| Key | Values | Use |
|---|---|---|
| `GE_GL` | consciousoriented, drowsy, unconscious | IN |
| `GE_Tongue`, `GE_Nail`, `GE_Conjunctiva` | pink, pale | IN |
| `GE_NeckVeins`, `GE_EdemaFeet`, `GE_Obesity` | yes, no | IN |
| `GE_Temperature` | normal, raised | IN |
| `GE_Spine` | normal, deformed | IN (spinal) |
| `GE_Sciesa` | white, discolor | - |
| `GE_Peripheral_Pulsation` | yes, no | - |
| `GE_Peripheral_Pulse` | good, feeble | - |
| `GE_Allens_Test` | positive, negative | - |
| `GE_Berl` | true, false | - |
| `GE_Lens` | yes, no | - |
| `GE_Abnormal` | text | - |
| `GE_GCS`, `GE_Pulse`, `GE_BP` (`120/80`), `GE_SPO2` | numbers | IN |
| `GE_Breath_Holding_Time` | number | IN |
| `GE_Intubation` (past difficulty), `GE_Intubation_Cause` | yes, no; text | IN |
| `GE_NeckMovement` | Normal, Restricted | IN |
| `GE_MPCGrade` | I, II, III, IV | IN |

## 6. Systemic Examination

| Key | Values | Use |
|---|---|---|
| `CVC_Cvs` | Normal, Abnormal | IN |
| `CVC_HeartSounds` | S1 S2 present, Murmur, Gallop, Muffled, Added sounds, plus note | IN |
| `RS_RespiratorySystem` | Normal, Abnormal | IN |
| `RS_Biletral_Air_Entry_equal`, `RS_AbnormalText` | text | - |
| `RS_Ronchi`, `RS_Creps`, `RS_Reduced_Air_Entry` | Yes, No | IN |
| `RS_RonchiText`, `RS_CrepsText`, `RS_Reduced_AirEntryText` | text | - |
| `AS_Abdomen` | Soft, Rigid, Tender | - |
| `AS_GI_System`, `AS_GI_AbnormalText` | Normal, Abnormal; text | - |
| `AS_Normal_Liver_Spleen` | Palpable, Non-Palpable | IN |
| `AS_Normal_Ascites` | Yes, No | IN |
| `CNS_Cns` | Conscious Oriented, Drowsy, Unconscious | IN |
| `CNS_Weakness`, `CNS_Others` | text | - |

## 7. Investigations

All numbers. The bracket is the largest value the form accepts.

| Group | Keys | Use |
|---|---|---|
| Blood count | `AS_HB` (25), `AS_Tc` (200000), `AS_Platelet_Count` (50), `AS_INR` (15) | IN |
| Blood group | `AS_Blood_Group`: A+, A-, B+, B-, O+, O-, AB+, AB- | - |
| Clotting | `AS_PT_C`, `AS_PT_T` (200), `AS_APTT_C`, `AS_APTT_T` (300), `AS_BT`, `AS_CT` (60) | IN (spinal safety) |
| Sugar and kidney | `AS_Blood_Sugar` (2000), `AS_hb1ac` (25), `AS_Blood_Urea` (500), `AS_Creatinine` (30) | IN |
| Liver | `AS_SBTotal`, `AS_SBDirect`, `AS_SBIndirect` (50), `AS_Albumin`, `AS_Globulins` (10), `AS_AGResio` (5), `AS_SGPT`, `AS_SGOT` (5000) | IN |
| Salts | `AS_Na_Plus` (200), `AS_K` (15), `AS_Cl` (150), `AS_HCO3` (60) | IN |
| ECG, X-ray | `AS_ECG`, `AS_X_Ray_Chest`: Normal, AbNormal; notes `PMH_ECG`, `PMH_XRAY` | IN |
| Other tests | `AS_Cardiac_Enzymes`, `AS_Echocardiography`, `AS_CT_Scan`, `AS_Coronary_Angiography`, `AS_MRI_Scan`, `AS_ABG`, `AS_Doppler_Study`, `AS_TMT`, `AS_Other` (text) | - |

## 8. Advice and Consent

| Key | Values | Use |
|---|---|---|
| `POA_ASA_Grade` | I to VI | IN |
| `POA_ASA_Ememrgency` | Elective, Emergency (spelling as in the app) | IN |
| `POA_NBM`, `POA_NBMText` | Yes, No; reason | IN |
| `POA_Procedure_Consent`, `POA_Blood_Transfusion_Consent`, `POA_Anaesthesia_Risk_Consent` | Yes, No | - |
| `POA_Transfusion_Name`, `POA_Transfusion_Relation`, `POA_PreOperativeAdvice` | text | - |

## 9. Intra-Operative: assessment, plan, premedication, lines, monitors

| Key | Values | Use |
|---|---|---|
| `POA_Type` | General, Regional, MAC | IN |
| `POA_Surgery_Name` | text | IN |
| `POA_DOO` | date, not before the assessment | - |
| `POA_OT_Time_H/_M/_AMPM`, `POA_SurgeryStartTime_H/_M/_AMPM` | OT in, anesthesia in | - |
| `POA_Pulse`, `POA_BP`, `POA_SPO2`, `POA_RS`, `POA_CVS` | readings on the day | IN |
| `POA_Medication`, `POA_Special_Investigation`, `POA_NRM_Hrs`, `POA_Other` | text | - |
| `PM_Atropine`, `PM_Glycopyrolate`, `PM_Ranitidine`, `PM_Pantoprazole`, `PM_Emeset`, `PM_Metoclopramide`, `PM_Midazolam`, `PM_Pentazocine` | mg | DOSE |
| `PM_Fentanyl`, `PM_Remifentanil` | micrograms | DOSE |
| `PM_Other` | text | DOSE |
| `POP_IntracathSize`, `POP_Intracath_2` | 14, 16, 18, 20, 22, 24 | - |
| `POA_Intracath_Notes`, `POA_Intracath_Notes_2` | text | - |
| `POP_RyleSize` | 8 to 20 | - |
| `POP_ALine`, `POP_CVP`, `POP_Catheter` | true, false | - |
| `POP_ArterialSl_Place`, `POP_Central_Place`, `POP_CatheterSize` | text | - |
| `MS_ECG`, `MS_SPO2`, `MS_NIBP`, `MS_Bloodloss`, `MS_Temperature`, `MS_ETCO2`, `MS_UrineOutput` | always true | - |
| `MS_IBP`, `MS_PAP`, `MS_Evoke_P`, `MS_CVP`, `MS_RIS`, `MS_CO`, `MS_N_Stimulator`, `MS_Warmer`, `MS_Doppler`, `MS_TEE`, `MS_Hotline`, `MS_BIS`, `MS_Humidifier`, `MS_Level1`, `MS_Blood_Warmer`, `MS_Blanketrol`, `MS_RTAspiration`, `MS_Other_Selected` | true, false | - |
| `MS_Routine`, `MS_Other` | Yes/No; text | - |

## 10. General Anesthesia (only when used)

Each group is one object and must be sent complete.

| Object | Keys | Use |
|---|---|---|
| `InductionAgents` | `Propofol`, `Thiopentone`, `ketamine`, `Etomidate` (mg), `Other` | **DOSE** |
| `MuscleRelaxer` | `Atracurium`, `Rocuronium`, `Suxamethonium`, `Vecuronium` (mg) | **DOSE** |
| `LaryngoscopyReflaxAttenuation` | `Lma_Ett` (ETT, LMA/IGEL), `Size`, `Kind`, `Otnt`, `Cuff`, `LMA_ETT_Note`, `OralPackBefore`, `OralPackAfterText` | - |
| same object | `LignocaineSpray`, `Lignocaine`, `RapidSeque`, `Awake`, `Difficult`, `Attempt`, `OralPack` (true/false) | `Difficult` = OUT |
| `Position` | `position1`, `Note`, `EyeProtected`, `PressurePointChecked`, `MachineEquipmentChecked` | - |
| `MaintenanceOfAnesthesia` | `O2`, `Air`, `N2O` (litre/min) | - |
| same object | `SevofluraneinPercentage`, `DesfluraneinPercentage`, `IsofluraneinPercentage`, `HalothaneinPercentage`, `PropofolInfactionPercentage` (ml/hr), `Other` | DOSE |
| same object | `IsSevoflurane`, `IsDesflurane`, `IsIsoflurane`, `IsHalothane`, `IsPropofolInfaction`, `MaintenanceOther` (true/false) | DOSE |
| `Circuit` | `IsBain`, `IsCircleAbsorber`, `IsJacksonRees` | - |
| `Ventilation` (top level) | Spontaneous, Assisted, Controlled | - |

## 11. Regional Anesthesia (only when used)

`RegionalAnesthesia` is a list of blocks.

| Key in a block | Values | Use |
|---|---|---|
| `RA_TypeofRegionalAnesthesia` | Spinal Anesthesia, Epidural Anesthesia, Nerve Blocks | IN |
| `RA_Spinal_Level` | L3-4, L4-5, L5-S1 | DOSE |
| `RA_Spinal_SizeOfNeedle` | text | - |
| `RA_Spinal_Bupivacaine`, `RA_Spinal_Lignocaine` | ml of heavy 0.5% | **DOSE** |
| `RA_Spinal_AddOnDrugs`, `RA_Spinal_Dose` | text | DOSE |
| `RA_Epidural_Level`, `_SizeOfNeedle`, `_LOR`, `_Catheratorr`, `_ALevel` | text / cm | - |
| `RA_Epidural_<drug>_Percent`, `_Ml` | Bupivacaine, Lignocaine, Ropiracaine, Levobupivacaine | DOSE |
| `RA_Nerve_Type` | text | IN |
| `RA_Nerve_<drug>_Percent`, `_Ml` | Bensorcaine, Lignocaine, Ropiracaine, Levobupivacaine | DOSE |
| `RA_Epidural_AddOnDrugs/_Dose/_Other`, `RA_Nerve_AddOnDrugs/_Dose/_Other` | text | DOSE |
| `RA_<Spinal/Epidural/Nerve>_Start_Time`, `_Meridiem` | time (also at the top of the record) | - |
| `RA_Spinal_Effect` | Yes, No (used for all three types) | **OUT** |
| `RA_Spinal_RecursivePlanOfAnesthesia` | General Anesthesia, Regional Anesthesia, Other | OUT |

## 12. Drugs Given

| Key | Values | Use |
|---|---|---|
| `AnaesthesiaDrugs` | list `{name, Dosage, unit, time, End_Time_Meridiem}`; names: Atracurium, Cis Atracurium, Dexmedetomidine, Fentanyl, Propofol, Rocuronium, Vecuronium | **DOSE** |
| `IntraoperativeMedicine` | same shape; names: Adrenaline, CaCl2/Calcium Gluconate, Carboprost, Cordarone, Ditor, Dobutamine, Dopamine, Heparin, Human Actrapid, Lasix, Labatalol, Mannitol, Methargine, NaHCO3, Noradrenaline, NSAID, NTG, Oxytocin, Paracetamol, Protamine, SNP, Steroid, Tranxemic Acid | OUT (shows a problem needed treatment) |
| `Antibiotic`, `others` | list `{name, Dosage, unit, Frequency}` | - |
| `IntraOperativerugGiven` | bag counts: `IV_Fluids`, `PCV_PRC_FFP`, `IvFlaids` | OUT (blood, fluids) |
| `IODG_TransplantCase`, `IODG_CardiacSurgery` and their times | Yes, No; times | - |
| `IODG_Intraoperative_Event_Notes`, `_Treatment` | text | OUT |

## 13. Outcomes

| Key | Values | Use |
|---|---|---|
| `IntraOperativeComplications` | Yes, No | **OUT** |
| `Cyanosis`, `Spasm`, `Arrhythmias`, `Hypertension`, `Hypotension`, `Other` | true, false | **OUT** |
| `OtherText`, `Complication_Notes`, `Treatment_Notes` | text | OUT |
| `DurationOfAnesathesia` | end times, `AT_Duration`, `OT_Duration`, fluid totals, `DOA_UrineOP`, `DOA_RtAspiration`, `DOA_Bloodloss`, `IU_Difference` | OUT |
| same object | `plantoextubate`, `ElectiveVentilation`, `InNeostigmine`, `Other` | OUT |
| `PostOperativeCompilationMonitorung` | `RespiratoryComplication` (`Spasm`, `PulmonaryEdema`, `RespiratoryOther`), `Cardiovascular` (`Arrythymus`, `Hypertension`, `Hypotension`), `CentralNS` (`DelayedRecovery`, `Seizures`, `NeurologicalDeficit`), `Motabolic` (`Hypothermia`, `Hyperthermia`), `Other`, `TreatmentOfComplication` | **OUT** |
| same object | `Score` (good recovery: Yes, No), `Reason` | **OUT** |
| `recoverycriteria` | `color`, `Respiration`, `Circulation`, `Consciousness`, `Activity`, `PainServeityAsPerVAS`, `AssociatedComplains` (each 0, 1, 2; 2 is best), `total` (of 14), `Score` (Yes only at 14) | **OUT** |
| `Drug`, `Dose`, `Parasetamol`, `OpiodsDrug`, `OpiodsDose`, `OtherDose`, `POPM_EpiduralFields` | pain relief after surgery | OUT |
| `Monitor_*` | readings `{value, edit_time, edit_time_meridiem, notes, datecur}` | OUT (blood pressure, pulse, SpO2 trend) |

## 14. Closing

`comment`, `commentListDisplay`, `dateTime`, `Name`, `signatureField1`, `signatureStrokes`, `procedureCompleted`. Not used.
Test data leaves signatures empty and marks the comment "SYNTHETIC TEST DATA".

## Gaps that affect prediction

1. **Operation name is free text**, in two places (`PP_NameOfProcedure`, `POA_Surgery_Name`). "TKR" and "Knee replacement" would count as different operations. Test data uses one fixed spelling; the app would later need a list to pick from.
2. **No pregnancy field** (weeks of pregnancy). Caesarean cases can only say it in text.
3. **No sleep apnea or snoring field.**
4. **Allergies and add-on drugs are free text**, so they are hard to compare.
5. **Induction and muscle relaxant doses have no time.**
6. **The same drug can be entered in two places** (for example Propofol in General Anesthesia and in Anesthesia drugs). The prediction must not count it twice.
7. **Recovery criteria wording** to show a doctor: "Circulation" jumps from 20-25% (score 1) to over 50% (score 0), and "Cyanotic" (0) has the same SpO2 note as "Pale or dusky" (1).

Gaps 1 to 5 would need app changes. None are needed to build the test data.
