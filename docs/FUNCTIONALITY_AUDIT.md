# NeoGenAna vs old admin panel: functionality audit

Compared against `D:\suriya\Anesthesia` (Angular `neogenana`, Node `patientMgtAPI`). UI is ignored; only functionality and data points count. **Status: audit only, nothing in the code was changed.** Use this file as the checklist when the code changes are made later.

**Out of scope (decided):** the old `superAdmin` app (hospital list, create hospital, hospital information, activate/deactivate, add credits, speciality management) is **not** part of the mobile app. Because of that, the speciality list in Create User stays a fixed list.

**Source notes**
- The old pre-op tabs are all in `procedure.component.html`. The `customerprofile/tabs` and `profile/tabs` folders are empty.
- The old `intraoperative` and `medicine-entry` components are orphans that no template uses.
- The old "5 intra-op tabs" are in `immediate-pre-ope-assesment`.
- The old backend has no patient schema, so the patient document is free-form.

## Overall verdict
1. **Field coverage is very good.** Pre-op (8 tabs), intra-op (5 tabs), Regional, General, Complication, Post-Op Complications, Post-Op Pain and Recovery Criteria match the old fields, options and conditional sections.
2. **The main gap is that screens do not share data.** Each screen has its own `useState`, so the patient name never reaches the wizard header, Duration and Preview show sample numbers, and the Graph cannot know the selected monitors.
3. **Some old modules have no screen:** Signup, Terms, Change Password, Signature, the to-do list, the credit rules and role-based behavior.
4. **Some flow rules differ:** anesthesia-type routing, Open/Closed handling and the appointment form.

## Step-by-step findings

### 1. Auth
| Old function | New | Status |
|---|---|---|
| Login: account email, user name, password, forgot link | `LoginScreen.js` | OK |
| "Create an account" link to Signup | Commented out | Missing |
| Signup: Hospital/Doctor type, first/last name, email, password, user name fixed to "Admin", Basic/Advanced package, accept-Terms checkbox; a new account starts inactive with 0 credits | No screen | Missing |
| Terms, Privacy Policy, End-User Agreement | No screen | Missing |
| Forgot password + "mail sent" confirmation | `ForgotPasswordScreen.js` (plus Resend) | OK; error state missing |
| Change password (old, new password) | Commented out in `UpdateUserScreen.js:179` | Missing |
| Login returns role (Admin/Doctor), hospital, credits, package, which drive the app | Not passed on (`LoginScreen.js:41`) | Missing |

Do not copy: the old hardcoded dev login (`admin@admin.com` / `123456`).

### 2. Shell and navigation
- Old menu is role-based. Doctor: Dashboard, Procedure. Admin: also View Profile, Create User, Search Procedure (`neogenana/src/app/core/components/navigation/navigation.component.ts`).
- Ours shows every item to everyone.
- The drawer header is invented ("ID: #AN-408", "OT Complex", fixed name and role). It should come from the logged-in user and hospital.
- `GeneralAnesthesia` is in the drawer but not in `FLOW` (`src/navigation/flow.js`).

### 3. Dashboard (`HomeScreen.js`)
- Present: Procedures / Open / Closed counts, Start New Procedure, text search, status filter.
- Credits: old value = hospital credits minus procedures used. Ours is a hardcoded 997.
- Missing: credit gate (block a new procedure at 0 credits, "Credits Over").
- Missing: Start Date / End Date search (old filters on the procedure date).
- Missing: to-do widget (add and list).
- Missing: ID column, sort, pagination.
- Opening a row: old opens that patient's procedure; ours expands to buttons carrying no patient.
- Upcoming Procedures:
  - Statuses are wrong: ours "Scheduled / Pre-Op Ready"; old Active / Close / Cancel.
  - Subtitle says "Today's…", old lists all Active appointments.
  - Missing: Close action (old Edit and Close only for Active rows).
- Open/Closed colors differ from Search Procedure.

### 4. Appointment (`AppointmentScreen.js`)
- Present: add/edit form, list, status filter, month calendar.
- Missing form fields:
  - **Date.** Saves always use today (`:266`), not the selected day.
  - **Approx Hours** (1-10) with To Time computed (start + hours). We have a free End Time.
  - **Account ID** (associated doctor).
- Doctor is free text; old is a dropdown for Admin and read-only for Doctor.
- Status is chosen on create; old fixes it to Active, and only edit offers Active/Cancel/Close.
- Edit and delete show on every status; old: only Active can change, "Cancel" is a status, not a hard delete.
- Calendar: no Day/Week views, no drag to reschedule.

### 5. Team, Create User, Update User
- Present: hospital block, user list (edit hidden for the `Admin` account), credit history.
- Missing: sort/pagination, the doctor's own "user information" view, role gate (a Doctor must not reach Create User).
- Create User: date of birth is plain text (old: date picker, max today); speciality is a fixed list (stays fixed, see out of scope).
- Update User: Change Password missing.

### 6. Search Procedure (`SearchProcedureScreen.js`)
- Present: Start New Procedure, status and gender filters.
- Age is a range (<18, 18-40…); old is an exact number.
- Hospital Name and Surgeon Name were separate inputs; ours are merged into one search box.
- Missing: ID, sort, pagination. Old menu shows it to Admin only.
- Rows open Pre-Operative without any patient context.

### 7. Pre-Operative (8 tabs): mostly complete
- Present: every old field on all 8 tabs plus the medicine sheet.
- Gaps:
  1. Systemic Exam: **GI System = Abnormal** should show an "Abnormal GI System" text box (`SystemicExamTab.js:55`).
  2. Defaults: Date of Procedure = today, Surgeon and Pre-Op-by = "Dr.", anesthesiologist from the logged-in doctor (ours hardcodes "Dr. Suriya").
  3. Dates are plain text; old uses a date picker (Date of Procedure, Past Operation date).
  4. Minor: no 10-row cap on medicine lists.
- Old required fields (UI only): Name, Age, Age unit, Height, Sex, Weight, Id No. No validation by decision.

### 8. Intra-Operative (5 tabs)
- Present: Assessment, Plan, Premedication, Pre-Op Procedure, Monitoring Selection fields.
- Gaps:
  1. **Plan-based routing.** Old: General goes to General Anesthesia; Regional/MAC goes to Regional. Ours always goes to Regional (`IntraOperativeScreen.js:37`).
  2. **General Anesthesia Prev** from the drawer lands on Pre-Operative instead of Intra-Op tab 4 (not in `FLOW`).
  3. Date of Operation is plain text with no today default.
  4. Monitoring is stored as three arrays; old uses one flag per monitor (`MS_IBP`, `MS_CVP`…). The seven routine monitors are never set, so the Graph cannot read them.
  5. The patient name never reaches the wizard header (always "New patient").

### 9. Regional and General Anesthesia: complete
All types, drugs, blocks, effect and conditional fields match. Only the routing above needs fixing.

### 10. Drugs Given
- Present: antibiotics, intra-op drugs (23-name list), anesthesia drugs, other drugs, Transplant and Cardiac details, blood products, IV fluids.
- Gaps:
  1. Frequency is free text; old is a number per day.
  2. No 10-row cap; first row can be removed.
  3. Two fluid blocks (500/1000 ml and full range). Only the full-range one fed old totals. Pick the rule for Duration.

### 11. Complication, Post-Op Complications, Post-Op Pain, Recovery Criteria: complete
- All sections, options and the 7 recovery criteria (2/1/0) match.
- Recovery result (Good / Needs review) is only on screen; it must be stored for Preview.

### 12. Duration of Anesthesia: fields present, numbers fake
- Formulas are right (input minus urine, RT aspiration, blood loss; OT and anesthesia duration).
- Hardcoded inputs: IV total 1500 and blood total 350 (`DurationOfAnesthesiaScreen.js:72`); OT start 09:00 and anesthesia start 09:15 (`:16`).
- They should come from Drugs Given and the Plan tab's OT In / Anesthesia In times.

### 13. Comment & Close: weakest page
- Present: final comment, add comment, comment history.
- Missing:
  1. **Signature pad** with "Signed by / Signed on". Old showed the history only after signing.
  2. **Save** action (old: save and return to dashboard).
  3. Doctor name is hardcoded.
  4. Old refused an empty comment on Preview & Finish (only if you want validation parity).

### 14. Preview: a sample, not a real aggregate
- Every value is a literal ("Rahul Sharma"); status always "Open".
- Old Preview combined 19 sections; ours covers about 8.
  - Missing sections: medical / past / personal history, General and Systemic Exam, Investigations, Pre-Op Advice, Immediate Assessment, Premedication and Procedure, Regional, Drugs Given (transplant, cardiac, blood, fluids), Graph Monitoring, Comment & Close (comment, signature, history).
  - Thin sections: Post-Op Complications (2 of 4 systems), Pain (no opioids / epidural rows), Recovery (no per-criterion lines), Duration (no urine, RT aspiration, blood products, extubation detail).
- Print has no action (old: save as PDF).
- Close only navigates. Old Finish: export PDF, email it, mark the procedure Closed.
- No Graph button on Preview.
- Do not copy: inverted recovery labels and never-filled fields in the old Preview.

### 15. Monitoring Graph
- Present: chart per monitor (2 or more readings), NIBP as two series, cumulative series for urine and blood loss.
- Missing:
  1. The **18 special monitors** (IBP, CVP, PAP, BIS, TEE…), shown only when selected in Monitoring Selection.
  2. Manual reading time (old: HH:MM + AM/PM, default now).
  3. Per-reading notes (low value; the old save was a stub).
  4. Sample readings are hardcoded; the axis labels drop AM/PM.

### 16. Open/Closed lifecycle
- Old: `procedureCompleted` shows "Closed" in every header, blocks all edits ("Procedure is closed…"), and Preview > Finish sets it.
- Ours: always "Open", no read-only mode; Search Procedure opens Closed and Open rows the same way.

## Prioritized gaps
**P0: flow correctness**
1. Shared procedure state (patient, pre-op, intra-op, drugs, recovery, comments, status).
2. Plan-based routing (General vs Regional/MAC), `GeneralAnesthesia` in `FLOW`, GA Prev fix.
3. Preview built from real data with all sections, working Close (status Closed, confirmation, back to Search), Print/PDF stub.
4. Comment & Close: signature, Save, real doctor name.

**P1: functional parity**
5. Duration totals and times from Drugs Given and the Plan tab.
6. Graph: 18 special monitors from Monitoring Selection (per-monitor flags), manual time, AM/PM on the axis.
7. Open/Closed behavior: header status, read-only when Closed.
8. Appointment form: Date, Approx Hours with computed End, Account ID, create status fixed to Active, edit/Close only for Active, save on the selected day.
9. Dashboard: credits and the "Credits Over" gate, date-range search, Active/Close/Cancel statuses, to-do widget.
10. Role awareness (Admin vs Doctor menu, Create User gate, real drawer header).
11. GI System = Abnormal field, today and "Dr." defaults, date pickers.

**P2: new screens and polish**
12. Signup + Terms, Change Password (Update User).
13. Search Procedure: separate Hospital/Surgeon filters, exact age, sort/pagination, consistent status colors, rows carry the patient.
14. Row caps (10) on repeating lists, numeric Frequency/Day.

## Signup, Terms and role-based menu: proposal (same as old)
Follow the old panel exactly; no new behavior.
- **Signup** (`neogenana/src/app/main/content/signup`): Type (Hospital / Doctor, default Hospital), Email, Password, First Name, Last Name, User Name (read-only "Admin"), Package (Basic / Advanced), accept-Terms checkbox linking to Terms, Create button, "Already have an account? Login". Enable the commented "Create an Account" link on Login.
- **Terms** (`.../term-and-condition`): three sections (Terms and Conditions, Privacy Policy, End User Agreement), an acceptance checkbox and a Continue button to Login.
- **Role-based menu** (`neogenana/src/app/core/components/navigation/navigation.component.ts`): Doctor sees Dashboard and Procedure. Admin also sees Team (View Profile), Create User and Search Procedure. Drawer header shows the logged-in name and role. Design only: a fixed role value drives the menu until login is wired.
- Hospital account lifecycle from signup: new account is inactive with 0 credits (old `patientMgtAPI/models/hospital.js`). In the app this is only a message ("contact admin"); there is no activation screen because super admin is out of scope.

## Suggested build order (later, on your go-ahead)
- Phase A: `src/context/ProcedureContext.js` provider around the Drawer. Every screen uses `useProcedure()` instead of local state. Also holds status (Open/Closed) and the patient summary.
- Phase B: routing and `FLOW`, then Duration and Graph, then Preview aggregation.
- Phase C: Comment & Close signature (SVG pad, no native module), appointment form, Dashboard credits / to-do / date range.
- Phase D: Signup, Terms, Change Password, role-based drawer.
- Rules kept throughout: theme-only colors, shared components, no validation, no `android/` changes, no Metro or builds, no commits.

## Verification (per phase, later)
1. `npx eslint src` clean, hex/rgb scan clean, `npm test` passes.
2. Walk the flow (you run Metro): Pre-Op, pick General, Intra-Op, General, Drugs, Duration, Recovery, Comment, Preview; check values appear in Preview.
3. Check Back/Prev and Android back on each step, and that Closed procedures are read-only.

## Open decision
- Which IV total rule Duration should use: the full-range block only (as in the old app) or both blocks.
