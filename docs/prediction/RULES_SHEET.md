# Rules sheet for test data

> **NOT CHECKED BY A DOCTOR.** These numbers come from Claude's general knowledge. They exist only to make
> believable test data. Never use them to dose a real patient.

For planning only: nothing in the app or database is changed.

## 1. Operations (400 cases)

Each operation uses one fixed name, the same in `PP_NameOfProcedure` and `POA_Surgery_Name`.

| Fixed name | Cases | Age | Gender | Anesthesia | Usual duration |
|---|---|---|---|---|---|
| Total Knee Replacement | 60 | 50-80 | 65% female | Spinal 85%, General 15% | 90-150 min |
| Hip Fracture Fixation | 40 | 55-88 | 55% female | Spinal 90%, General 10% | 60-120 min |
| Laparoscopic Cholecystectomy | 60 | 25-70 | 70% female | General 100% | 45-100 min |
| Appendicectomy | 40 | 14-50 | 55% male | General 60%, Spinal 40% | 40-80 min |
| Inguinal Hernia Repair | 50 | 20-75 | 92% male | Spinal 80%, General 20% | 45-90 min |
| Caesarean Section | 60 | 19-40 | female only | Spinal 95%, General 5% | 40-75 min |
| Hysterectomy | 40 | 35-65 | female only | Spinal 60%, General 40% | 75-150 min |
| Tonsillectomy | 30 | 3-12 | 50% each | General 100% | 30-60 min |
| Cataract Surgery | 20 | 55-85 | 50% each | MAC 100% | 15-40 min |

## 2. Patients

- **Adult height:** male 158-180 cm, female 145-168 cm. **BMI:** mostly 20-30, about 8% over 32.
- **Children:** weight and height that fit the age.
- **ASA grade:** I = healthy; II = one controlled illness; III = serious or several illnesses; IV rare.
- **Emergency:** all appendix and hip cases may be emergency, caesarean about 40%, others planned.

| Fact | How often | Goes with |
|---|---|---|
| HT | 30% over age 45 | Amlodipine 5 mg 1-0-0 or Telmisartan 40 mg 1-0-0 |
| DM | 22% over age 45 | Metformin 500 mg 1-0-1; HbA1c and sugar raised |
| CAD | 7% over age 55 | Aspirin 75 mg, Atorvastatin 20 mg; ECG often abnormal |
| Hypothyroidism | 12% of adult women | Thyroxine 50 uG 1-0-0 |
| Asthma / COPD | 7% / 5% (COPD mostly smokers) | Salbutamol inhaler |
| CRF | 3% over age 55 | Creatinine raised, HB low |
| Smoking, tobacco, alcohol | 25%, 20%, 22% of adult men; rare in women | Never in children |
| Drug allergy | 4% | Penicillin or NSAID; that drug is never given |
| Past operation | 25% of adults | Dated before this operation; caesarean mothers often had one |
| Difficult airway (MPC III-IV) | 10%, higher if obese | |

Investigations follow the patient: HB 11-15 (lower in women, pregnancy, kidney disease), platelets
1.5-4.5 lakh (form value 1.5-4.5), INR 0.9-1.2, creatinine 0.6-1.2 unless CRF.

## 3. General Anesthesia doses

| Drug | Usual adult | Older than 65, or ASA III-IV | Child |
|---|---|---|---|
| Propofol (induction) | 1.5-2.5 mg/kg | 1-1.5 mg/kg | 2.5-3.5 mg/kg |
| Etomidate (heart patients) | 0.2-0.3 mg/kg | 0.2 mg/kg | not used |
| Ketamine (low BP, asthma) | 1-2 mg/kg | 1 mg/kg | not used |
| Thiopentone | 3-5 mg/kg | 2-3 mg/kg | not used |
| Atracurium | 0.5 mg/kg | same (preferred in CRF) | 0.5 mg/kg |
| Rocuronium | 0.6 mg/kg (1-1.2 if emergency) | 0.6 mg/kg | 0.6 mg/kg |
| Vecuronium | 0.08-0.1 mg/kg | 0.08 mg/kg | not used |
| Suxamethonium (emergency) | 1-1.5 mg/kg | 1 mg/kg | not used |
| Fentanyl | 1-2 uG/kg | 1 uG/kg | 1-2 uG/kg |
| Midazolam | 0.02-0.04 mg/kg, up to 2 mg | half, or none | not used |

- Maintenance: O2 with air, Sevoflurane 1.5-2.5% (or Isoflurane 0.8-1.5%). Controlled ventilation.
- Airway: ETT for gall bladder, appendix, tonsil; ETT or LMA/IGEL for others.
- Induction dose is stored in `InductionAgents` only, not repeated in `AnaesthesiaDrugs`.

## 4. Spinal doses (Bupivacaine heavy 0.5%, level L3-4 mostly)

| Operation | Usual ml | Older, short or obese |
|---|---|---|
| Total Knee Replacement | 2.8-3.4 | 2.4-2.8 |
| Hip Fracture Fixation | 2.4-3.0 | 2.0-2.5 |
| Appendicectomy | 3.0-3.4 | 2.6-3.0 |
| Inguinal Hernia Repair | 2.6-3.2 | 2.2-2.8 |
| Caesarean Section | 1.8-2.2 | 1.6-2.0 |
| Hysterectomy | 3.0-3.5 | 2.6-3.0 |

Add-on: Fentanyl 10-25 uG in about 50% of spinal cases. Platelets under 0.8 or INR over 1.4 means **no spinal**.

## 5. MAC (cataract)

Midazolam 0.5-1.5 mg and/or Fentanyl 25-50 uG. Local eye block noted in `PM_Other`.

## 6. Other drugs

- Premedication: Pantoprazole 40 mg, Emeset 4 mg (0.1 mg/kg in children), Glycopyrrolate 0.2 mg for some.
- Antibiotic: Cefuroxime 1.5 g (child 30 mg/kg); another drug if penicillin allergy.
- Pain relief after: Paracetamol 15 mg/kg up to 1 g. No NSAID in CRF, asthma or NSAID allergy.
- Caesarean: Oxytocin after delivery. Reversal after GA: Neostigmine with Glycopyrrolate.

## 7. Outcomes (invented rates, so the report has something to find)

| Problem | Base rate | More often when |
|---|---|---|
| Low BP during surgery | spinal 18%, general 10% | dose above the table (about double), age over 65, caesarean (30%) |
| Nausea / vomiting | 15% | female, gall bladder, no Emeset |
| Spinal did not work | 4% | dose below the table (15%), obese, deformed spine |
| Delayed recovery | 5% | dose above the table, age over 70, CRF, liver disease |
| Airway spasm | 3% | smoker, asthma, child tonsil |
| High BP during surgery | 6% | HT, low dose |
| Hypothermia | 5% | operation over 2 hours, age over 70 |
| High pain after | 10% | knee, no opioid |

- About 75% of cases are fully smooth: recovery 13-14 of 14 and "Good Recovery: Yes".
- A low-BP case also records treatment (IV fluid, Noradrenaline), a note and low monitor readings.
- About 15% of doses fall just outside the table, so "high dose" and "low dose" groups exist.

## 8. Checks every case must pass

1. All required fields filled; name starts with `ZZ`; comment says "SYNTHETIC TEST DATA".
2. Only the sections for its anesthesia type are filled (spinal that failed also has General).
3. Dates and times in order: assessment, operation, anesthesia start, drugs, end.
4. Recovery total equals its seven criteria.
5. No drug the patient is allergic to; no adult-only drug for a child; female-only operations are female.
6. Monitor readings agree with the recorded complications.

## What to check when you read this

- Are these the operations you see most? Add or remove any.
- Are any drugs missing that your doctors use?
- Do you want more cases of one operation?

**Also show a doctor:** the Regional screen labels a field "Lignocaine Heavy 0.5% (ml)". Spinal lignocaine
heavy is normally a much stronger solution, so the label may be wrong. Test data does not use that field.
